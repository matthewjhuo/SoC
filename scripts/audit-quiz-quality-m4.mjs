// M4-03A Comprehensive 14-Metric Quiz Quality Auditor (All 1,530 Chapter Quizzes + 20 Diagnostic)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIAGNOSTIC_QUESTIONS } from '../sv-uvm-app/src/data/diagnosticBank.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadAllQuizzes() {
  const pub = path.join(rootDir, 'sv-uvm-app', 'public');
  const sets = [
    ['foundation', JSON.parse(fs.readFileSync(path.join(pub, 'foundationChapters.json'), 'utf8'))],
    ['sv', JSON.parse(fs.readFileSync(path.join(pub, 'svChapters.json'), 'utf8'))],
    ['uvm', JSON.parse(fs.readFileSync(path.join(pub, 'uvmChapters.json'), 'utf8'))],
    ['soc', JSON.parse(fs.readFileSync(path.join(pub, 'socChapters.json'), 'utf8'))],
  ];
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

export function computeM4QuizMetrics(items, chapters) {
  let uniqueLongest = 0;
  let tiedLongest = 0;
  let shortestCorrect = 0;
  let expectedGuessSum = 0;
  let answerHintLeakage = 0;
  let explanationComplete = 0;
  let totalCorrectLen = 0;
  let totalDistractorLen = 0;
  let distractorCount = 0;
  const posDist = [0, 0, 0, 0];
  const seenPrompts = new Map();
  let duplicateQuestions = 0;

  for (const q of items) {
    const lens = q.options.map(o => o.length);
    const maxL = Math.max(...lens);
    const minL = Math.min(...lens);
    const ansL = lens[q.ans] ?? 0;
    const maxCount = lens.filter(l => l === maxL).length;
    if (ansL === maxL) {
      if (maxCount === 1) {
        uniqueLongest++;
        expectedGuessSum += 1;
      } else {
        tiedLongest++;
        expectedGuessSum += 1 / maxCount;
      }
    }
    if (ansL === minL && lens.filter(l => l === minL).length === 1) {
      shortestCorrect++;
    }
    if (q.ans >= 0 && q.ans < 4) posDist[q.ans]++;
    totalCorrectLen += ansL;
    lens.forEach((l, i) => {
      if (i !== q.ans) {
        totalDistractorLen += l;
        distractorCount++;
      }
    });
    for (const opt of q.options) {
      if (/[（(]\s*(?:正解|正確答案|答案|錯[!！]|錯誤)/.test(opt)) answerHintLeakage++;
    }
    if (q.explanation.length >= 10) explanationComplete++;
    const normPrompt = q.question.toLowerCase().replace(/\s+/g, ' ');
    if (seenPrompts.has(normPrompt)) duplicateQuestions++;
    else seenPrompts.set(normPrompt, q.chapterId);
  }

  const allLongestChapters = [];
  for (const ch of chapters) {
    if (!ch.quiz.length) continue;
    let ul = 0;
    for (const q of ch.quiz) {
      const opts = (q.options || q.opts || []).map(o => String(o).trim());
      const lens = opts.map(o => o.length);
      const maxL = Math.max(...lens);
      const ans = q.answer ?? q.ans ?? 0;
      if (lens[ans] === maxL && lens.filter(l => l === maxL).length === 1) ul++;
    }
    if (ul === ch.quiz.length) allLongestChapters.push({ id: ch.id, course: ch.course, count: ch.quiz.length });
  }

  const total = items.length || 1;
  const avgCorrectLen = Number((totalCorrectLen / total).toFixed(1));
  const avgDistractorLen = Number((totalDistractorLen / Math.max(1, distractorCount)).toFixed(1));

  return {
    totalQuestions: items.length,
    uniqueLongestCount: uniqueLongest,
    uniqueLongestRate: Number(((uniqueLongest / total) * 100).toFixed(2)),
    tiedLongestCount: tiedLongest,
    tiedLongestRate: Number(((tiedLongest / total) * 100).toFixed(2)),
    expectedLongestGuessAccuracy: Number(((expectedGuessSum / total) * 100).toFixed(2)),
    shortestCorrectRate: Number(((shortestCorrect / total) * 100).toFixed(2)),
    answerPositionDistribution: posDist.map((c, i) => ({ option: ['A', 'B', 'C', 'D'][i], count: c, pct: Number(((c / total) * 100).toFixed(2)) })),
    avgCorrectLen,
    avgDistractorLen,
    distractorToCorrectRatio: Number((avgDistractorLen / Math.max(1, avgCorrectLen)).toFixed(3)),
    duplicateQuestions,
    answerHintLeakage,
    explanationCompletenessRate: Number(((explanationComplete / total) * 100).toFixed(2)),
    allLongestChaptersCount: allLongestChapters.length,
    allLongestByCourse: {
      sv: allLongestChapters.filter(c => c.course === 'sv').length,
      uvm: allLongestChapters.filter(c => c.course === 'uvm').length,
      foundation: allLongestChapters.filter(c => c.course === 'foundation').length,
      soc: allLongestChapters.filter(c => c.course === 'soc').length,
    },
    allLongestChapters,
  };
}

export function detectTemplateLeakage(items) {
  const suffixStats = new Map();
  for (const q of items) {
    (q.options || []).forEach((opt, idx) => {
      const isAns = idx === q.ans;
      const parts = String(opt).split(/[，；]/);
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
  return { passed: suspicious.length === 0, suspiciousCount: suspicious.length, suspicious };
}

/**
 * M4.2 P0-04: Semantic & Formatting Integrity Checker (zero auto-truncation artifacts).
 */
export function auditQuizSemanticIntegrity(items) {
  const issues = [];
  for (const item of items) {
    const opts = Array.isArray(item.options) ? item.options : [];
    for (let i = 0; i < opts.length; i++) {
      const text = String(opts[i] || '');
      const openFull = (text.match(/（/g) || []).length;
      const closeFull = (text.match(/）/g) || []).length;
      if (openFull !== closeFull) {
        issues.push({ chapterId: item.chapterId, questionIndex: item.questionIndex, optionIndex: i, type: 'UNBALANCED_FULLWIDTH_PAREN', text });
      }
      // Strip valid Markdown triple/double/single code spans, then check if any stray unbalanced backticks remain
      const cleaned = text
        .replace(/```[^]*?```/g, '')
        .replace(/``"`/g, '')
        .replace(/``[^`]*`[^`]*``/g, '')
        .replace(/``[^`]*``/g, '')
        .replace(/`[^`]+`/g, '')
        .replace(/`"(?:[^"]*`")?/g, '')
        .replace(/`(?:uvm_\w+|define|include|ifdef|ifndef|endif|timescale|default_\w+)\b/g, '');
      if (cleaned.includes('`')) {
        issues.push({ chapterId: item.chapterId, questionIndex: item.questionIndex, optionIndex: i, type: 'UNBALANCED_BACKTICK', text });
      }
      if (/[（(、，：]\s*$/.test(text)) {
        issues.push({ chapterId: item.chapterId, questionIndex: item.questionIndex, optionIndex: i, type: 'DANGLING_TRUNCATION', text });
      }
    }
  }
  return { passed: issues.length === 0, issueCount: issues.length, issues };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { items, chapters } = loadAllQuizzes();
  const chapterMetrics = computeM4QuizMetrics(items, chapters);
  const diagItems = DIAGNOSTIC_QUESTIONS.map((q, idx) => ({
    course: 'diagnostic',
    chapterId: 'diagnostic',
    index: idx,
    question: q.q,
    options: q.options,
    ans: q.ans,
    explanation: q.exp,
  }));
  const diagMetrics = computeM4QuizMetrics(diagItems, []);
  console.log(JSON.stringify({
    chapterQuizzes: { ...chapterMetrics, allLongestChapters: chapterMetrics.allLongestChapters.slice(0, 10) },
    diagnosticQuizzes: { ...diagMetrics, allLongestChapters: [] },
  }, null, 2));
}
