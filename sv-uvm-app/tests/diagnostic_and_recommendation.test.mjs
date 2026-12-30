// Diagnostic Assessment, Bootcamp, Learning Paths & Recommendation Engine Test Suite
// Covers M2-03, M2-04, M2-05, M2-06, M2-07 (Unit + Integration + Negative tests)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOTCAMP_24_WEEKS, getProfessionalDeliverablesForWeek, getBootcampWorkloadSummary } from '../src/data/bootcampPlan.js';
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
const appSource = fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'App.jsx'), 'utf8');
const appStaticRoutes = new Set([...appSource.matchAll(/path="([^"]+)"/g)].map(m => m[1]).filter(p => !p.includes(':')));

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
  const proItems = getProfessionalDeliverablesForWeek(w.week);
  assert.ok(proItems.length >= 2, `Week ${w.week}: Professional Track must provide >= 2 concrete deliverables`);
  for (const item of proItems) {
    assert.ok(['Coding Lab', 'Debug Challenge', 'Verification Plan', 'Regression', 'Coverage Closure', 'Final Project'].includes(item.category), `Invalid category ${item.category}`);
    assert.ok(['available', 'planned'].includes(item.availability), `Invalid availability ${item.availability}`);
    assert.ok(Number.isInteger(item.hours) && item.hours > 0);
    // M2.1 P1-02 honesty rule: 'available' must be backed by a shipped in-app resource; otherwise 'planned'.
    if (item.availability === 'available') {
      assert.ok(typeof item.resource === 'string' && item.resource.startsWith('/'), `Week ${w.week}: available item "${item.title}" lacks a shipped resource`);
      const chapterMatch = item.resource.match(/^\/(foundation|sv|uvm|soc)\/([^/]+)$/);
      if (chapterMatch) {
        assert.ok(validGraphIds.has(chapterMatch[2]), `Week ${w.week}: resource chapter ${chapterMatch[2]} not in curriculum graph`);
      } else {
        assert.ok(appStaticRoutes.has(item.resource), `Week ${w.week}: resource route ${item.resource} is not registered in App.jsx`);
      }
    } else {
      assert.equal(item.resource, undefined, `Week ${w.week}: planned item "${item.title}" must not claim a shipped resource`);
    }
  }
});

// P1-02: Verify Standard (~169h) and Professional (~350h) workload totals programmatically
const workload = getBootcampWorkloadSummary();
assert.equal(workload.standardTrackHours, 169, `Expected Standard Track = 169h, got ${workload.standardTrackHours}`);
assert.equal(workload.professionalTrackHours, 350, `Expected Professional Track = 350h, got ${workload.professionalTrackHours}`);
assert.ok(workload.availableExtraHours > 0 && workload.plannedExtraHours > 0, 'Must transparently distinguish available vs planned labs');
assert.equal(workload.availableExtraHours + workload.plannedExtraHours, workload.professionalExtraHours, 'available + planned must equal total Professional extension hours');
for (const cat of ['Coding Lab', 'Debug Challenge', 'Verification Plan', 'Regression', 'Coverage Closure', 'Final Project']) {
  assert.ok((workload.byCategory[cat] || 0) > 0, `Professional Track missing workload category: ${cat}`);
}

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
// 4. M2-06 / M2-07 / M2.1 P1-01: Strict 5-Dimension Evidence Separation & Negative Tests
// -------------------------------------------------------------------------
// NEGATIVE TEST A: 100% Reading + Zero Quizzes + Zero Lab Execution => Engineering Competency = 0%
{
  const foundationPath = getLearningPathById('digital-design-foundation');
  const readOnlyProgress = {
    activeLearningPath: foundationPath.id,
    completed: Object.fromEntries(foundationPath.chapterIds.map(id => [id, true])),
    quizzes: {},
    labExecutions: {},
    projectEvidence: {},
    wrongQuestions: {},
    bugHuntSolved: {},
    protocolsMastered: {},
    examHistory: [],
  };
  const layers = computeFourLayerProgress(readOnlyProgress, graph, foundationPath.id);
  assert.equal(layers.readingProgress.percent, 100, 'Reading progress should be 100%');
  assert.equal(layers.quizPerformance.score, 0, 'Quiz performance must be 0%');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.score, 0, 'Lab Execution Evidence must be 0%');
  assert.equal(layers.engineeringCompetency.score, 0, 'RED LINE: Reading alone MUST NOT inflate Engineering Competency!');
  assert.equal(layers.engineeringCompetency.tier, 'Unverified');
}

// NEGATIVE TEST B (MANDATORY M2.1 P1-01):
// 100% Reading + 100% Quiz + Zero Lab Execution => Lab Execution Evidence MUST BE EXACTLY 0!
// Textbook L3 qualification must NEVER be counted as student lab completion!
{
  const foundationPath = getLearningPathById('digital-design-foundation');
  const readAndQuizNoLab = {
    activeLearningPath: foundationPath.id,
    completed: Object.fromEntries(foundationPath.chapterIds.map(id => [id, true])),
    quizzes: Object.fromEntries(foundationPath.chapterIds.map(id => [
      id,
      { first: { score: 5, total: 5 }, latest: { score: 5, total: 5 }, best: { score: 5, total: 5 }, attempts: 1 },
    ])),
    labExecutions: {},
    projectEvidence: {},
    wrongQuestions: {},
    bugHuntSolved: {},
    protocolsMastered: {},
    examHistory: [],
  };
  const layers = computeFourLayerProgress(readAndQuizNoLab, graph, foundationPath.id);
  assert.equal(layers.fiveEvidenceModel.readingEvidence.percent, 100);
  assert.equal(layers.fiveEvidenceModel.knowledgeEvidence.score, 100);
  assert.ok(layers.fiveEvidenceModel.labExecutionEvidence.totalTextbookSimLabsInPath >= 11, 'Textbook has simulated labs');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath, 0, 'P1-01 RED LINE: Zero student lab executions must yield executedLabsInPath=0');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.score, 0, 'P1-01 RED LINE: 100% Reading + 100% Quiz + Zero Lab Execution => Lab Execution Evidence = 0!');
  assert.equal(layers.practicalEvidence.score, 0, 'Practical Evidence must stay 0 without hands-on evidence');
  assert.ok(layers.engineeringCompetency.score <= 40, 'Without hands-on evidence, Engineering Competency must be capped <= 40%');
  assert.equal(layers.engineeringCompetency.tier, 'Theoretical-Only');
}

// NEGATIVE TEST B2 (MANDATORY M3-00C):
// Knowledge = 100% + Mock Exam = Completed + Protocol Mastery = 100% + Zero Lab/Debug/Project
// Expected: Project Evidence = 0, Engineering Competency <= 40%, Tier = Theoretical-Only
{
  const foundationPath = getLearningPathById('digital-design-foundation');
  const theoryExamProtocolOnly = {
    activeLearningPath: foundationPath.id,
    completed: Object.fromEntries(foundationPath.chapterIds.map(id => [id, true])),
    quizzes: Object.fromEntries(foundationPath.chapterIds.map(id => [
      id,
      { first: { score: 5, total: 5 }, latest: { score: 5, total: 5 }, best: { score: 5, total: 5 }, attempts: 1 },
    ])),
    protocolsMastered: { apb: true, ahb: true, axi4: true, spi: true, i2c: true },
    examHistory: [
      { id: 'exam-1', score: 95, total: 100, date: '2026-12-28' },
      { id: 'exam-2', score: 92, total: 100, date: '2026-12-29' },
    ],
    diagnosticResult: { overallAccuracy: 100, domainBreakdown: [] },
    labExecutions: {},
    bugHuntSolved: {},
    projectEvidence: {},
    wrongQuestions: {},
  };
  const layers = computeFourLayerProgress(theoryExamProtocolOnly, graph, foundationPath.id);
  assert.equal(layers.fiveEvidenceModel.knowledgeEvidence.score, 100, 'Knowledge Evidence should be 100%');
  assert.equal(layers.fiveEvidenceModel.knowledgeEvidence.protocolsMasteredCount, 5);
  assert.equal(layers.fiveEvidenceModel.knowledgeEvidence.examCount, 2);
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.score, 0, 'Lab Execution must be 0');
  assert.equal(layers.fiveEvidenceModel.debugEvidence.score, 0, 'Debug Evidence must be 0');
  assert.equal(layers.fiveEvidenceModel.projectEvidence.score, 0, 'M3-00C RED LINE: Mock Exam + Protocol Mastery MUST NOT inflate Project Evidence!');
  assert.equal(layers.practicalEvidence.score, 0, 'Practical Evidence must be 0 without real hands-on labs/debug/projects');
  assert.ok(layers.engineeringCompetency.score <= 40, `Engineering Competency must be <= 40%, got ${layers.engineeringCompetency.score}`);
  assert.equal(layers.engineeringCompetency.tier, 'Theoretical-Only', 'Tier must stay Theoretical-Only');
}

// POSITIVE TEST C (P1-01): Explicit student Lab Execution Evidence increases Lab Execution score
{
  const foundationPath = getLearningPathById('digital-design-foundation');
  const withLab = {
    activeLearningPath: foundationPath.id,
    completed: { 'fnd-ch1': true },
    quizzes: { 'fnd-ch1': { first: { score: 5, total: 5 }, latest: { score: 5, total: 5 }, best: { score: 5, total: 5 }, attempts: 1 } },
    labExecutions: {
      'fnd-ch1': { status: 'PASS', provenance: 'Local Simulation Verified', simulator: 'Icarus Verilog 12.0', passLine: 'PASS: verified', executedAt: '2026-12-28T00:00:00Z' },
    },
    bugHuntSolved: { 'bug-1': true },
    protocolsMastered: { 'spi': true },
    projectEvidence: { 'apb-spi': { status: 'completed', title: 'APB-to-SPI', provenance: 'Local Simulation Verified', creditGranted: true } },
  };
  const layers = computeFourLayerProgress(withLab, graph, foundationPath.id);
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath, 1);
  assert.ok(layers.fiveEvidenceModel.labExecutionEvidence.score > 0);
  assert.ok(layers.fiveEvidenceModel.debugEvidence.score > 0);
  assert.ok(layers.fiveEvidenceModel.projectEvidence.score > 0);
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
