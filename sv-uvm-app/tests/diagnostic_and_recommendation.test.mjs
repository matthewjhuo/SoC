// Diagnostic Assessment, Bootcamp, Learning Paths & Recommendation Engine Test Suite
// Covers M2-03, M2-04, M2-05, M2-06, M2-07 (Unit + Integration + Negative tests)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOTCAMP_24_WEEKS } from '../src/data/bootcampPlan.js';
import { LEARNING_PATHS, getLearningPathById } from '../src/data/learningPaths.js';
import { DIAGNOSTIC_DOMAINS, DIAGNOSTIC_QUESTIONS } from '../src/data/diagnosticBank.js';
import { evaluateDiagnostic } from '../src/utils/diagnosticEngine.js';
import { computeFourLayerProgress, buildLearningRecommendations } from '../src/utils/recommendationEngine.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const publicDir = path.join(rootDir, 'sv-uvm-app', 'public');
const graph = JSON.parse(fs.readFileSync(path.join(publicDir, 'curriculumGraph.json'), 'utf8'));
const sv = JSON.parse(fs.readFileSync(path.join(publicDir, 'svChapters.json'), 'utf8'));
const uvm = JSON.parse(fs.readFileSync(path.join(publicDir, 'uvmChapters.json'), 'utf8'));
const soc = JSON.parse(fs.readFileSync(path.join(publicDir, 'socChapters.json'), 'utf8'));

const validGraphIds = new Set(graph.chapters.map(n => n.id));

// -------------------------------------------------------------------------
// 1. M2-03: 24-Week Bootcamp Validation
// -------------------------------------------------------------------------
assert.equal(BOOTCAMP_24_WEEKS.length, 24, 'Bootcamp must have exactly 24 weeks');
BOOTCAMP_24_WEEKS.forEach((w, idx) => {
  assert.equal(w.week, idx + 1, `Week numbering mismatch at index ${idx}`);
  assert.ok(Array.isArray(w.weeklyObjectives) && w.weeklyObjectives.length >= 2, `Week ${w.week}: missing weeklyObjectives`);
  assert.ok(Array.isArray(w.requiredChapters) && w.requiredChapters.length >= 3, `Week ${w.week}: missing requiredChapters`);
  assert.ok(Array.isArray(w.optionalChapters), `Week ${w.week}: optionalChapters must be array`);
  assert.ok(Number.isInteger(w.estimatedHours) && w.estimatedHours >= 4, `Week ${w.week}: invalid estimatedHours`);
  assert.ok(typeof w.practicalAssignment === 'string' && w.practicalAssignment.length >= 10, `Week ${w.week}: missing practicalAssignment`);
  assert.ok(w.weeklyAssessment && typeof w.weeklyAssessment.minAccuracy === 'number', `Week ${w.week}: missing weeklyAssessment`);
  assert.ok(typeof w.completionCriteria === 'string' && w.completionCriteria.length >= 10, `Week ${w.week}: missing completionCriteria`);
  assert.ok(typeof w.reviewRecommendation === 'string' && w.reviewRecommendation.length >= 10, `Week ${w.week}: missing reviewRecommendation`);
  for (const chId of [...w.requiredChapters, ...w.optionalChapters]) {
    assert.ok(validGraphIds.has(chId), `Week ${w.week} references unknown chapter ID: ${chId}`);
  }
});

// -------------------------------------------------------------------------
// 2. M2-04: 4 Learning Paths Validation
// -------------------------------------------------------------------------
assert.equal(LEARNING_PATHS.length, 4, 'Must define exactly 4 learning paths');
const expectedPathNames = [
  'Digital Design Foundation',
  'Verification Engineer Bootcamp',
  'Advanced SoC Verification',
  'DV Interview Preparation',
];
assert.deepEqual(LEARNING_PATHS.map(p => p.name), expectedPathNames);
for (const p of LEARNING_PATHS) {
  assert.ok(p.chapterIds.length >= 20, `Path ${p.id} unexpectedly short`);
  for (const chId of p.chapterIds) {
    assert.ok(validGraphIds.has(chId), `Path ${p.id} references unknown chapter ID: ${chId}`);
  }
}

// -------------------------------------------------------------------------
// 3. M2-05: 20-Question Original Diagnostic Bank & Explainable Engine
// -------------------------------------------------------------------------
assert.equal(DIAGNOSTIC_DOMAINS.length, 10, 'Diagnostic must cover exactly 10 domains');
assert.equal(DIAGNOSTIC_QUESTIONS.length, 20, 'Diagnostic must contain exactly 20 questions');

// Ensure 0 overlap with existing 1,470 chapter quiz prompts (100% original!)
const existingPrompts = new Set();
for (const ch of [...sv, ...uvm, ...soc]) {
  for (const q of (ch.quiz || [])) existingPrompts.add(String(q.question || q.q || '').trim());
}
const domainCounts = {};
let diagUniqueLongest = 0;
for (const q of DIAGNOSTIC_QUESTIONS) {
  domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
  assert.ok(!existingPrompts.has(q.q.trim()), `Diagnostic question ${q.id} reused an existing chapter quiz!`);
  assert.equal(q.options.length, 4);
  assert.ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 4);
  assert.ok(typeof q.exp === 'string' && q.exp.length >= 15);
  for (const opt of q.options) {
    assert.doesNotMatch(opt, /[（(]\s*(?:正解|正確答案|答案|錯[!！]|錯誤)/, `Hint leakage in ${q.id}`);
  }
  const lens = q.options.map(o => o.trim().length);
  const maxL = Math.max(...lens);
  if (lens[q.ans] === maxL && lens.filter(x => x === maxL).length === 1) diagUniqueLongest++;
}
for (const d of DIAGNOSTIC_DOMAINS) {
  assert.equal(domainCounts[d.id], 2, `Domain ${d.id} must have exactly 2 diagnostic questions`);
  assert.ok(validGraphIds.has(d.entryChapter), `Domain ${d.id} invalid entryChapter ${d.entryChapter}`);
  for (const pre of d.prereqChapters) {
    assert.ok(validGraphIds.has(pre), `Domain ${d.id} invalid prereqChapter ${pre}`);
  }
}
assert.ok((diagUniqueLongest / 20) * 100 <= 35, `Diagnostic bank Unique Longest too high: ${diagUniqueLongest}/20`);

// Test all placement rules deterministically
// Case A: All wrong -> R-DIAG-01 -> digital-design-foundation / fnd-ch1
{
  const wrongAll = Object.fromEntries(DIAGNOSTIC_QUESTIONS.map(q => [q.id, (q.ans + 1) % 4]));
  const res = evaluateDiagnostic(wrongAll);
  assert.equal(res.overallAccuracy, 0);
  assert.equal(res.ruleApplied, 'R-DIAG-01');
  assert.equal(res.recommendedPathId, 'digital-design-foundation');
  assert.equal(res.recommendedStartChapter, 'fnd-ch1');
  assert.equal(res.weakSkills.length, 10);
  assert.ok(res.decisionTrace.length >= 2);
}

// Case B: Foundation mastered (4/4), SV Core weak (0/6) -> R-DIAG-02 -> verification-engineer-bootcamp / sv-ch1
{
  const answers = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    answers[q.id] = ['digital-logic', 'verilog-rtl'].includes(q.domain) ? q.ans : (q.ans + 1) % 4;
  }
  const res = evaluateDiagnostic(answers);
  assert.equal(res.ruleApplied, 'R-DIAG-02');
  assert.equal(res.recommendedPathId, 'verification-engineer-bootcamp');
  assert.equal(res.recommendedStartChapter, 'sv-ch1');
}

// Case C: Foundation + SV Core mastered, UVM/SVA/AMBA/SoC weak -> R-DIAG-03 -> advanced-soc-verification
{
  const answers = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    answers[q.id] = ['digital-logic', 'verilog-rtl', 'systemverilog', 'oop', 'randomization'].includes(q.domain)
      ? q.ans : (q.ans + 1) % 4;
  }
  const res = evaluateDiagnostic(answers);
  assert.equal(res.ruleApplied, 'R-DIAG-03');
  assert.equal(res.recommendedPathId, 'advanced-soc-verification');
  assert.equal(res.recommendedStartChapter, 'sv-ch10');
}

// Case D: All 20/20 correct -> R-DIAG-05 -> dv-interview-preparation
{
  const rightAll = Object.fromEntries(DIAGNOSTIC_QUESTIONS.map(q => [q.id, q.ans]));
  const res = evaluateDiagnostic(rightAll);
  assert.equal(res.overallAccuracy, 100);
  assert.equal(res.ruleApplied, 'R-DIAG-05');
  assert.equal(res.recommendedPathId, 'dv-interview-preparation');
  assert.equal(res.weakSkills.length, 0);
  assert.equal(res.masteredSkills.length, 10);
}

// -------------------------------------------------------------------------
// 4. M2-06 & M2-07: Strict 4-Layer Competency Separation & Recommendation Rules
// -------------------------------------------------------------------------
// NEGATIVE TEST (M2-06 Red Line): Reading 100% of chapters with ZERO quizzes & ZERO practical evidence
// MUST yield Reading Progress = 100% AND Engineering Competency = 0%!
{
  const foundationPath = getLearningPathById('digital-design-foundation');
  const readOnlyProgress = {
    activeLearningPath: foundationPath.id,
    completed: Object.fromEntries(foundationPath.chapterIds.map(id => [id, true])),
    quizzes: {},
    wrongQuestions: {},
    bugHuntSolved: {},
    protocolsMastered: {},
    examHistory: [],
  };
  const layers = computeFourLayerProgress(readOnlyProgress, graph, foundationPath.id);
  assert.equal(layers.readingProgress.percent, 100, 'Reading progress should be 100%');
  assert.equal(layers.quizPerformance.score, 0, 'Quiz performance must be 0%');
  assert.equal(layers.practicalEvidence.score, 0, 'Practical evidence must be 0%');
  assert.equal(layers.engineeringCompetency.score, 0, 'RED LINE: Reading alone MUST NOT inflate Engineering Competency!');
  assert.equal(layers.engineeringCompetency.tier, 'Unverified');
}

// Recommendation Rule R-REC-01: High-priority wrong questions (>=3) surface FIRST before advancing
{
  const progressWithWrongs = {
    activeLearningPath: 'digital-design-foundation',
    completed: { 'fnd-ch1': true, 'fnd-ch2': true },
    quizzes: {
      'fnd-ch1': { first: { score: 5, total: 5 }, latest: { score: 5, total: 5 }, best: { score: 5, total: 5 }, attempts: 1 },
      'fnd-ch2': { first: { score: 2, total: 5 }, latest: { score: 2, total: 5 }, best: { score: 2, total: 5 }, attempts: 1 },
    },
    wrongQuestions: { 'fnd-ch2': [0, 1, 3] },
    bugHuntSolved: { 'bug-1': true },
    protocolsMastered: {},
    examHistory: [],
  };
  const rec = buildLearningRecommendations(progressWithWrongs, graph);
  assert.equal(rec.recommendedNextChapter.chapterId, 'fnd-ch2');
  assert.equal(rec.recommendedNextChapter.ruleId, 'R-REC-01', 'High-priority wrong questions must trigger R-REC-01');
  assert.ok(rec.reviewQueue.length >= 1);
  assert.ok(rec.estimatedRemainingHours > 0);
  assert.equal(rec.totalWeeks, 24);
}

// Recommendation Rule R-REC-04: Prerequisite blocker recommends unmet prerequisite before advanced chapter
{
  const advProgress = {
    activeLearningPath: 'advanced-soc-verification',
    completed: {},
    quizzes: {},
    wrongQuestions: {},
  };
  const rec = buildLearningRecommendations(advProgress, graph);
  assert.equal(rec.recommendedNextChapter.ruleId, 'R-REC-04', 'Unmet prerequisite must trigger R-REC-04');
  assert.ok(validGraphIds.has(rec.recommendedNextChapter.chapterId));
}

console.log(`Diagnostic, Bootcamp (24w), Learning Paths (4), and Recommendation Engine passed (diag UniqueLongest=${(diagUniqueLongest / 20 * 100).toFixed(0)}%, 0 reuse, 4-layer red line verified).`);
