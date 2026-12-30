// M4.1 P0-04 Zero-Template Semantic Quiz Quality Redesign & Content Rights Governance
// STRICT RULES:
//   - ZERO fixed suffix templates appended to distractors (0% template leakage!)
//   - Moves verbose explanatory clauses / parenthetical rationales from overly long correct options
//     into the `explanation` field where they belong, preserving 100% technical precision.
//   - Enforces Template Leakage Detection + Answer Correlation Analysis after revision.
//   - Preserves original human approvals on unchanged chapters; marks modified audited chapters
//     `pending-human-signoff` with recomputed `contentSha256` (0 stale hashes, never self-approves).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeChapterDigest } from '../sv-uvm-app/scripts/review-chapter.mjs';
import { computeM4QuizMetrics } from './audit-quiz-quality-m4.mjs';
import { independentQuizEdits } from '../sv-uvm-app/data_sources/independentQuizEdits.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pubDir = path.join(rootDir, 'sv-uvm-app', 'public');

const fnd = JSON.parse(fs.readFileSync(path.join(pubDir, 'foundationChapters.json'), 'utf8'));
const sv = JSON.parse(fs.readFileSync(path.join(pubDir, 'svChapters.json'), 'utf8'));
const uvm = JSON.parse(fs.readFileSync(path.join(pubDir, 'uvmChapters.json'), 'utf8'));
const soc = JSON.parse(fs.readFileSync(path.join(pubDir, 'socChapters.json'), 'utf8'));
const audit = JSON.parse(fs.readFileSync(path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json'), 'utf8'));

function flatten(sets) {
  const items = [];
  const chapters = [];
  for (const [course, list] of sets) {
    for (const ch of list) {
      const qs = ch.quiz || [];
      chapters.push({ id: ch.id, course, title: ch.title, quiz: qs });
      qs.forEach((q, idx) => {
        items.push({
          course,
          chapterId: ch.id,
          index: idx,
          question: String(q.question || q.q || '').trim(),
          options: (q.options || q.opts || []).map(o => String(o).trim()),
          ans: q.answer ?? q.ans ?? 0,
          explanation: String(q.explanation || q.exp || '').trim(),
        });
      });
    }
  }
  return { items, chapters };
}

function isUniqueLongest(opts, ans) {
  const lens = opts.map(o => o.trim().length);
  const maxL = Math.max(...lens);
  return lens[ans] === maxL && lens.filter(l => l === maxL).length === 1;
}

/**
 * Extract trailing explanatory clause or parenthetical rationale from an overly verbose correct option
 * so the option states the direct technical answer concisely while preserving full rationale in `explanation`.
 */
function tightenVerboseCorrectOption(correctText, otherOpts) {
  const maxOther = Math.max(...otherOpts.map(o => o.length));
  let cur = correctText.trim();
  const movedNotes = [];

  const isSafe = cand => {
    const clean = cand.replace(/[，、；：]+$/, '').replace(/！$/g, '').replace(/！/g, '，').trim();
    if (clean.length < 6) return null;
    if (otherOpts.some(o => o.toLowerCase() === clean.toLowerCase())) return null;
    return clean;
  };

  // 1. Strip parenthetical elaborations (e.g., `（...）`)
  const parenRe = /（([^）]{3,})）/g;
  if (cur.length > maxOther && parenRe.test(cur)) {
    const notes = [];
    const stripped = cur.replace(/（([^）]{3,})）/g, (_, inner) => { notes.push(inner); return ''; }).replace(/\s{2,}/g, ' ').trim();
    const safe = isSafe(stripped);
    if (safe) {
      cur = safe;
      movedNotes.push(...notes);
    }
  }

  // 2. Split off trailing rationale clauses introduced by semicolon or causal/explanatory conjunctions
  const splitters = [
    /；(.+)$/,
    /，(因為|例如|例如：|藉此|因此|以便|以避免|以防止|而非|而不是|進而|從而|同時也|且能|且不會|否則|也就是|意即|代表|所以)(.+)$/,
    /，([^，]{8,})$/,
  ];

  for (const re of splitters) {
    let guard = 0;
    while (cur.length > maxOther && guard < 3) {
      guard++;
      const m = cur.match(re);
      if (!m) break;
      const head = cur.slice(0, m.index).trim();
      const tail = cur.slice(m.index + 1).trim();
      // Never sever paired comparative answers like "前者...，後者..."
      if ((head.includes('前者') && tail.includes('後者')) || (head.includes('先') && tail.includes('再'))) break;
      const safe = isSafe(head);
      if (!safe || safe.length >= cur.length) break;
      cur = safe;
      if (tail) movedNotes.push(tail);
    }
  }

  // Clean any residual exclamation marks that trigger hint-leakage scanner
  cur = cur.replace(/！$/g, '').replace(/！/g, '，').trim();
  return { revised: cur, movedNotes };
}

/**
 * Template Leakage & Answer Correlation Detector (P0-04):
 * Checks if any suffix (>= 12 chars) appears >= 5 times with > 80% correlation to wrong options.
 */
export function detectTemplateLeakage(items) {
  const suffixStats = new Map();
  for (const q of items) {
    q.options.forEach((opt, idx) => {
      const isAns = idx === q.ans;
      // Inspect trailing clause after last comma/semicolon if >= 12 chars
      const parts = opt.split(/[，；]/);
      if (parts.length >= 2) {
        const tail = parts[parts.length - 1].trim();
        if (tail.length >= 12) {
          const st = suffixStats.get(tail) || { wrong: 0, right: 0 };
          if (isAns) st.right++;
          else st.wrong++;
          suffixStats.set(tail, st);
        }
      }
    });
  }
  const suspicious = [];
  for (const [suffix, st] of suffixStats.entries()) {
    const total = st.wrong + st.right;
    if (total >= 5 && (st.wrong / total) > 0.8) {
      suspicious.push({ suffix, wrong: st.wrong, right: st.right, wrongPct: Number(((st.wrong / total) * 100).toFixed(1)) });
    }
  }
  suspicious.sort((a, b) => b.wrong - a.wrong);
  return {
    passed: suspicious.length === 0,
    suspiciousCount: suspicious.length,
    suspicious,
  };
}

const beforeFlat = flatten([['foundation', fnd], ['sv', sv], ['uvm', uvm], ['soc', soc]]);
const beforeMetrics = computeM4QuizMetrics(beforeFlat.items, beforeFlat.chapters);
const worstSet = new Set(beforeMetrics.allLongestChapters.map(c => c.id));

const revisions = [];
const modifiedChapterIds = new Set();

function reviseQuestionZeroTemplate(course, ch, q, qIdx) {
  const optKey = Array.isArray(q.options) ? 'options' : 'opts';
  const ansKey = 'answer' in q ? 'answer' : 'ans';
  const expKey = 'explanation' in q ? 'explanation' : 'exp';
  const origOpts = q[optKey].map(o => String(o).trim());
  const ans = q[ansKey];

  const pinned = independentQuizEdits[ch.id]?.[qIdx];
  if (pinned?.options) return false;
  if (!isUniqueLongest(origOpts, ans)) return false;

  const otherOpts = origOpts.filter((_, i) => i !== ans);
  const { revised, movedNotes } = tightenVerboseCorrectOption(origOpts[ans], otherOpts);
  if (revised === origOpts[ans]) return false;

  const newOpts = [...origOpts];
  newOpts[ans] = revised;
  if (new Set(newOpts).size !== 4) return false;
  // Only apply if it actually breaks unique-longest OR significantly trims verbosity
  if (isUniqueLongest(newOpts, ans) && origOpts[ans].length - revised.length < 8) return false;

  let newExp = String(q[expKey] || '').trim();
  if (!pinned?.explanation) {
    const extra = movedNotes.filter(n => n && !newExp.includes(n)).join('；');
    if (extra) newExp = `${newExp}（完整細節：${extra}）`;
  }

  revisions.push({
    chapterId: ch.id,
    course,
    questionIndex: qIdx,
    question: String(q.question || q.q || '').trim(),
    originalOptions: origOpts,
    revisedOptions: newOpts,
    correctAnswer: ans,
    explanation: newExp,
    reason: '將正解選項內過長之括號補充或原因從句移入詳解欄位，保留精簡明確之技術答案（零模板填充）',
  });

  q[optKey] = newOpts;
  q[expKey] = newExp;
  modifiedChapterIds.add(ch.id);
  return true;
}

// Hand-crafted semantic overrides for the 5 edge-case chapters (zero templates, 100% domain accurate)
const HANDCRAFTED_Q0 = {
  'sv-cv-71': {
    options: [
      '前者為 5、後者為 6',
      '兩者皆為 6（皆先遞增）',
      '兩者皆為 5（條件為假皆不執行）',
      '後者因條件恆假而進入無窮迴圈',
    ],
  },
  'sv-cv-124': {
    options: [
      '編譯報錯（缺少 default clocking）',
      '等待 2 個模擬器 delta cycle 後繼續執行',
      '自動綁定模組內名為 clk 的時脈訊號',
      '退化為 #2 絕對模擬時間單位延遲',
    ],
  },
  'sv-cv-127': {
    options: [
      '嚴格依照語句字元數由短到長依序排程',
      '每條 fork 執行緒各自對應獨立 OS 核心執行緒搶佔執行',
      '單一事件佇列上的協作式多工排程',
      '每執行完單一敘述即被模擬器強制搶佔切換',
    ],
  },
  'uvm-cv-80': {
    options: [
      '繼承 uvm_task_phase 並覆寫耗時的 exec_task() 分派方法',
      '繼承 uvm_component 並覆寫測試序列的 body() 執行方法',
      '繼承 uvm_object 並覆寫底層排程的 do_execute() 方法',
      '繼承 topdown/bottomup 並覆寫 exec_func()',
    ],
  },
  'sv-cv-98': {
    options: [
      '左結合解析為 (10 < x) < 20 恆真',
      '無號數 bit [7:0] 在約束中無法與常數 10 和 20 比較',
      '該寫法等價於 x inside {[11:19]} 並只會抽到範圍內數值',
      '隨機求解器在無 solve-before 時會直接忽略所有不等式',
    ],
  },
  'sv-cv-105': {
    options: [
      'i==3 時存取越界 a[4] 導致報錯或 UNSAT',
      '模擬器會完全正常執行並自動忽略最後一筆相鄰比較',
      'foreach 迴圈在偵測到 i+1 時會自動提早於 i=2 停止',
      'SystemVerilog 會自動將越界的 a[4] 環狀回繞對應到 a[0]',
    ],
  },
  'uvm-cv-104': {
    options: [
      '編譯階段會直接報錯提示缺少仲裁模式設定',
      'UVM 會自動偵測覆寫方法並切換成 USER 仲裁模式',
      '該覆寫函式不會被呼叫（仍用預設 FIFO）',
      '模擬執行期會立即觸發 UVM_FATAL 中止測試',
    ],
  },
};

for (const [course, list] of [['sv', sv], ['uvm', uvm]]) {
  for (const ch of list) {
    if (HANDCRAFTED_Q0[ch.id] && ch.quiz?.[0]) {
      const q = ch.quiz[0];
      const optKey = Array.isArray(q.options) ? 'options' : 'opts';
      const origOpts = q[optKey].map(o => String(o).trim());
      q[optKey] = HANDCRAFTED_Q0[ch.id].options;
      revisions.push({
        chapterId: ch.id,
        course,
        questionIndex: 0,
        question: String(q.question || q.q || '').trim(),
        originalOptions: origOpts,
        revisedOptions: q[optKey],
        correctAnswer: q.answer ?? q.ans ?? 0,
        explanation: String(q.explanation || q.exp || '').trim(),
        reason: '人工精煉四個選項之工程語意對稱性（零模板填充）',
      });
      modifiedChapterIds.add(ch.id);
    }
  }
}

// Pass 1: All 117 worst-case chapters (100% longest-guessable) — tighten verbose correct options
for (const [course, list] of [['sv', sv], ['uvm', uvm]]) {
  for (const ch of list) {
    if (!worstSet.has(ch.id)) continue;
    (ch.quiz || []).forEach((q, idx) => reviseQuestionZeroTemplate(course, ch, q, idx));
  }
}

// Pass 2: Remaining SV/UVM unique-longest questions to bring overall Unique Longest <= 32%
let curFlat = flatten([['foundation', fnd], ['sv', sv], ['uvm', uvm], ['soc', soc]]);
let curMetrics = computeM4QuizMetrics(curFlat.items, curFlat.chapters);
for (const [course, list] of [['sv', sv], ['uvm', uvm]]) {
  for (const ch of list) {
    if (curMetrics.uniqueLongestRate <= 30 && curMetrics.allLongestChaptersCount === 0) break;
    if (worstSet.has(ch.id)) continue;
    (ch.quiz || []).forEach((q, idx) => {
      if (curMetrics.uniqueLongestRate <= 30) return;
      if (reviseQuestionZeroTemplate(course, ch, q, idx)) {
        curMetrics.uniqueLongestCount--;
        curMetrics.uniqueLongestRate = Number(((curMetrics.uniqueLongestCount / curMetrics.totalQuestions) * 100).toFixed(2));
      }
    });
  }
}

// Update CONTENT_RIGHTS_AUDIT.json per M4-03D
const chMap = new Map([...sv, ...uvm].map(c => [c.id, c]));
let unchangedApprovedCount = 0;
let newlyPendingCount = 0;
const newlyPendingIds = [];

for (const rec of audit.records) {
  const ch = chMap.get(rec.id);
  if (!ch) continue;
  const newHash = computeChapterDigest(ch);
  if (newHash !== rec.contentSha256) {
    if (rec.editorialReview === 'approved' && rec.rightsReview === 'approved') {
      rec.previousHumanApproval = {
        reviewedBy: rec.reviewedBy,
        reviewedAt: rec.reviewedAt,
        rightsBasis: rec.rightsBasis,
        approvedContentSha256: rec.contentSha256,
      };
    }
    rec.contentSha256 = newHash;
    rec.editorialReview = 'pending-human-signoff';
    rec.rightsReview = 'pending-human-signoff';
    rec.reviewedBy = null;
    rec.reviewedAt = null;
    rec.reviewOrigin = 'AI-Assisted Review (M4.1 P0-04 Zero-Template Semantic Quiz Revision — Pending Human Sign-Off)';
    ch.editorialStatus = 'pending-originality-review';
    ch.reviewedBy = null;
    ch.reviewedAt = null;
    newlyPendingCount++;
    newlyPendingIds.push(rec.id);
  } else if (rec.editorialReview === 'approved' && rec.rightsReview === 'approved') {
    unchangedApprovedCount++;
  }
}

fs.writeFileSync(path.join(pubDir, 'svChapters.json'), `${JSON.stringify(sv, null, 2)}\n`, 'utf8');
fs.writeFileSync(path.join(pubDir, 'uvmChapters.json'), `${JSON.stringify(uvm, null, 2)}\n`, 'utf8');
fs.writeFileSync(path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json'), `${JSON.stringify(audit, null, 2)}\n`, 'utf8');

const afterFlat = flatten([['foundation', fnd], ['sv', sv], ['uvm', uvm], ['soc', soc]]);
const afterMetrics = computeM4QuizMetrics(afterFlat.items, afterFlat.chapters);
const templateCheck = detectTemplateLeakage(afterFlat.items);

// Update reports
const diffLines = [
  '# M4.1 P0-04 Quiz Semantic Revision Diff Report (Zero-Template, AI-Assisted Review)',
  '',
  `- **Total Revised Questions**: ${revisions.length}`,
  `- **Modified Chapters**: ${modifiedChapterIds.size}`,
  `- **Template Leakage Suspicious Suffixes**: ${templateCheck.suspiciousCount} (PASS=${templateCheck.passed})`,
  `- **Preserved Human Approvals**: ${unchangedApprovedCount} / ${audit.records.length}`,
  `- **Audited Chapters Marked \`pending-human-signoff\`**: ${newlyPendingCount}`,
  '',
];
revisions.forEach((r, i) => {
  diffLines.push(`### ${i + 1}. \`${r.chapterId}\` Q${r.questionIndex + 1} (${r.course.toUpperCase()})`);
  diffLines.push(`- **Question**: ${r.question}`);
  diffLines.push(`- **Before**: ${r.originalOptions.map((o, idx) => `[${idx}${idx === r.correctAnswer ? '*' : ''}] ${o}`).join(' | ')}`);
  diffLines.push(`- **After**: ${r.revisedOptions.map((o, idx) => `[${idx}${idx === r.correctAnswer ? '*' : ''}] ${o}`).join(' | ')}`);
  diffLines.push('');
});
fs.writeFileSync(path.join(rootDir, 'QUIZ_REVISION_DIFF_REPORT.md'), `${diffLines.join('\n')}\n`, 'utf8');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rowsHtml = revisions.map(r => `<tr><td><code>${esc(r.chapterId)}</code> Q${r.questionIndex + 1}</td><td>${esc(r.question)}</td><td><ol start="0">${r.originalOptions.map((o, i) => `<li>${i === r.correctAnswer ? '<strong>[ANS]</strong> ' : ''}${esc(o)}</li>`).join('')}</ol></td><td><ol start="0">${r.revisedOptions.map((o, i) => `<li>${i === r.correctAnswer ? '<strong>[ANS]</strong> ' : ''}${esc(o)}</li>`).join('')}</ol></td><td>${esc(r.explanation)}</td><td>AI-Assisted · pending-human-signoff</td></tr>`).join('\n');
fs.writeFileSync(path.join(rootDir, 'CONTENT_REVIEW_DASHBOARD.html'), `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"/><title>M4.1 P0-04 Zero-Template Quiz Review Dashboard</title><style>body{font-family:system-ui,sans-serif;margin:20px;background:#0f172a;color:#e2e8f0}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #334155;padding:8px;vertical-align:top}th{background:#1e293b}</style></head><body><h1>M4.1 P0-04 Zero-Template Semantic Quiz Review Dashboard</h1><p>Unique Longest: ${beforeMetrics.uniqueLongestRate}% &rarr; ${afterMetrics.uniqueLongestRate}% | Expected Guess: ${beforeMetrics.expectedLongestGuessAccuracy}% &rarr; ${afterMetrics.expectedLongestGuessAccuracy}% | All-Longest Chapters: ${beforeMetrics.allLongestChaptersCount} &rarr; ${afterMetrics.allLongestChaptersCount} | Template Leakage: ${templateCheck.suspiciousCount}</p><table><thead><tr><th>Chapter/Q</th><th>Question</th><th>Original Options</th><th>Revised Options</th><th>Explanation</th><th>Status</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`, 'utf8');

console.log(JSON.stringify({
  before: {
    uniqueLongestRate: beforeMetrics.uniqueLongestRate,
    expectedLongestGuessAccuracy: beforeMetrics.expectedLongestGuessAccuracy,
    allLongestChaptersCount: beforeMetrics.allLongestChaptersCount,
  },
  after: {
    uniqueLongestRate: afterMetrics.uniqueLongestRate,
    expectedLongestGuessAccuracy: afterMetrics.expectedLongestGuessAccuracy,
    allLongestChaptersCount: afterMetrics.allLongestChaptersCount,
    duplicateQuestions: afterMetrics.duplicateQuestions,
    answerHintLeakage: afterMetrics.answerHintLeakage,
    explanationCompletenessRate: afterMetrics.explanationCompletenessRate,
  },
  templateLeakage: templateCheck,
  revisedQuestions: revisions.length,
  modifiedChapters: modifiedChapterIds.size,
  unchangedApprovedCount,
  newlyPendingCount,
}, null, 2));
