// Quiz Quality Metrics Auditor (M1 / P0-03)
// Tracks 6 metrics across all 1,470 questions and Core 228 Free-tier chapters
// (SV first 12 = 64, UVM first 10 = 54, SoC all 11 = 110; remaining = 1,242).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Strict, zero-false-positive patterns for Answer Hint Leakage
export const ANSWER_HINT_LEAK_PATTERNS = [
  /錯！/,
  /大錯！/,
  /對！/,
  /錯誤！/,
  /正確！/,
  /編譯錯誤！/,
  /編譯期報錯！/,
  /編譯報錯！/,
  /編譯期語法錯誤！/,
  /不行！/,
  /絕對不要/,
  /千萬不要/,
  /（(?:大)?錯[！：，]/,
  /（錯誤[！：，]/,
  /（注意：[^）]*）/,
  /（[^）]*(?:非法語法|太晚了|會汙染|順序相反|漏寫|漏了|極性接反|準位敏感|過度約束|嚴禁在|那是沒加|根本沒變|沒有此語法|必報錯|一拍都沒等)[^）]*）/,
];

export function hasAnswerHintLeak(option, isAnswer) {
  if (ANSWER_HINT_LEAK_PATTERNS.some(re => re.test(option))) return true;
  // Any distractor carrying a trailing parenthetical exclamation explanation is also a spoiler.
  if (!isAnswer && /（[^）]*！）\s*$/.test(option)) return true;
  return false;
}

export function computeQuizQualityMetrics(items, label) {
  const total = items.length;
  let uniqueLongestCount = 0;
  let tiedOnlyCount = 0;
  let tiedLongestCount = 0;
  let guessAccSum = 0;
  const posDist = [0, 0, 0, 0];
  let answerHintLeakage = 0;
  const leakLocations = [];
  let totalCorrectLen = 0;
  let totalDistractorLen = 0;
  let distinctOptionsOk = 0;
  let explanationCompleteCount = 0;
  let duplicateQuestions = 0;
  const seen = new Set();

  for (const { id, qi, q } of items) {
    const qt = String(q.question || '').trim().replace(/\s+/g, ' ');
    if (seen.has(qt)) duplicateQuestions++;
    seen.add(qt);

    const lens = q.options.map(o => o.length);
    const maxLen = Math.max(...lens);
    const maxCount = lens.filter(l => l === maxLen).length;
    if (lens[q.answer] === maxLen) {
      tiedLongestCount++;
      guessAccSum += 1 / maxCount;
      if (maxCount === 1) uniqueLongestCount++;
      else tiedOnlyCount++;
    }
    posDist[q.answer]++;

    const leakedOpts = q.options
      .map((o, oi) => ({ oi, o }))
      .filter(({ oi, o }) => hasAnswerHintLeak(o, oi === q.answer));
    if (leakedOpts.length > 0) {
      answerHintLeakage++;
      leakLocations.push({ id, qi, answer: q.answer, leakedOpts });
    }

    totalCorrectLen += lens[q.answer];
    const distLens = lens.filter((_, i) => i !== q.answer);
    totalDistractorLen += distLens.reduce((a, b) => a + b, 0) / 3;
    if (new Set(q.options.map(o => String(o || '').trim())).size === 4 && !q.options.some(o => !String(o || '').trim())) {
      distinctOptionsOk++;
    }
    if (typeof q.explanation === 'string' && q.explanation.trim().length >= 15) {
      explanationCompleteCount++;
    }
  }

  return {
    label,
    total,
    uniqueLongestCount,
    uniqueLongestRate: +(100 * uniqueLongestCount / total).toFixed(2),
    tiedOnlyCount,
    tiedOnlyRate: +(100 * tiedOnlyCount / total).toFixed(2),
    tiedLongestCount,
    tiedLongestRate: +(100 * tiedLongestCount / total).toFixed(2),
    expectedLongestGuessAccuracy: +(100 * guessAccSum / total).toFixed(2),
    answerPositionDistribution: posDist.map((count, idx) => ({
      option: ['A', 'B', 'C', 'D'][idx],
      count,
      pct: +(100 * count / total).toFixed(2),
    })),
    answerHintLeakage,
    leakLocations,
    duplicateQuestions,
    distractorQuality: {
      avgCorrectLen: +(totalCorrectLen / total).toFixed(1),
      avgDistractorLen: +(totalDistractorLen / total).toFixed(1),
      distractorToCorrectRatio: +(totalDistractorLen / totalCorrectLen).toFixed(3),
      distinctOptionsRate: +(100 * distinctOptionsOk / total).toFixed(2),
    },
    explanationCompleteness: {
      completeCount: explanationCompleteCount,
      rate: +(100 * explanationCompleteCount / total).toFixed(2),
    },
  };
}

export function auditQuizQuality(rootDir) {
  const sv = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app/public/svChapters.json'), 'utf8'));
  const uvm = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app/public/uvmChapters.json'), 'utf8'));
  const soc = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app/public/socChapters.json'), 'utf8'));

  const flatten = (chs, course) => chs.flatMap(ch => ch.quiz.map((q, qi) => ({ course, id: ch.id, qi, q })));
  const allItems = [...flatten(sv, 'sv'), ...flatten(uvm, 'uvm'), ...flatten(soc, 'soc')];
  const coreSv = flatten(sv.slice(0, 12), 'sv');
  const coreUvm = flatten(uvm.slice(0, 10), 'uvm');
  const coreSoc = flatten(soc.slice(0, 11), 'soc');
  const coreItems = [...coreSv, ...coreUvm, ...coreSoc];

  return {
    generatedAt: new Date().toISOString(),
    counts: {
      total: allItems.length,
      core: coreItems.length,
      coreSv: coreSv.length,
      coreUvm: coreUvm.length,
      coreSoc: coreSoc.length,
      remaining: allItems.length - coreItems.length,
    },
    all: computeQuizQualityMetrics(allItems, 'ALL'),
    core: computeQuizQualityMetrics(coreItems, 'CORE'),
    coreSv: computeQuizQualityMetrics(coreSv, 'CORE_SV'),
    coreUvm: computeQuizQualityMetrics(coreUvm, 'CORE_UVM'),
    coreSoc: computeQuizQualityMetrics(coreSoc, 'CORE_SOC'),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const report = auditQuizQuality(rootDir);
  const compact = {
    counts: report.counts,
    all: { ...report.all, leakLocations: report.all.leakLocations.length },
    core: { ...report.core, leakLocations: report.core.leakLocations.length },
    coreSv: { ...report.coreSv, leakLocations: report.coreSv.leakLocations.length },
    coreUvm: { ...report.coreUvm, leakLocations: report.coreUvm.leakLocations.length },
    coreSoc: { ...report.coreSoc, leakLocations: report.coreSoc.leakLocations.length },
  };
  console.log(JSON.stringify(compact, null, 2));
  if (report.all.leakLocations.length > 0) {
    console.error('Remaining leaks:', JSON.stringify(report.all.leakLocations, null, 2));
  }
  if (process.argv.includes('--strict')) {
    if (
      report.all.answerHintLeakage > 0 ||
      report.all.duplicateQuestions > 0 ||
      report.core.uniqueLongestRate > 35 ||
      report.all.uniqueLongestRate > 60 ||
      report.all.expectedLongestGuessAccuracy > 65
    ) {
      process.exitCode = 1;
    }
  }
}
