// M4-01E Learning Assessment Integrity Regression Suite (14 Positive & Negative Scenarios)
// Covers M4-01A (Bootcamp Completion Separation), M4-01B (Cross-Path Evidence Isolation),
// M4-01C (Diagnostic Overclaim Guard), and M4-01D (Dynamic Website Statistics).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeFourLayerProgress, buildLearningRecommendations } from '../src/utils/recommendationEngine.js';
import { evaluateDiagnostic } from '../src/utils/diagnosticEngine.js';
import { DIAGNOSTIC_QUESTIONS } from '../src/data/diagnosticBank.js';
import { LEARNING_PATHS, getLearningPathById } from '../src/data/learningPaths.js';
import { BOOTCAMP_24_WEEKS } from '../src/data/bootcampPlan.js';
import { computePlatformStats } from '../src/data/platformStats.js';
import {
  readCombinedLearningState,
  setActiveLearningPath,
  setBootcampTrack,
  recordStudentLabExecution,
  createLearningBackup,
  restoreLearningBackup,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
} from '../src/utils/learningProfileStorage.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const publicDir = path.join(rootDir, 'sv-uvm-app', 'public');
const graph = JSON.parse(fs.readFileSync(path.join(publicDir, 'curriculumGraph.json'), 'utf8'));
const fnd = JSON.parse(fs.readFileSync(path.join(publicDir, 'foundationChapters.json'), 'utf8'));
const sv = JSON.parse(fs.readFileSync(path.join(publicDir, 'svChapters.json'), 'utf8'));
const uvm = JSON.parse(fs.readFileSync(path.join(publicDir, 'uvmChapters.json'), 'utf8'));
const soc = JSON.parse(fs.readFileSync(path.join(publicDir, 'socChapters.json'), 'utf8'));

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

// All required chapters across 24 weeks
const allBootcampReqChapters = [...new Set(BOOTCAMP_24_WEEKS.flatMap(w => w.requiredChapters))];
const perfectQuizzesFor = ids => Object.fromEntries(ids.map(id => [
  id,
  { first: { score: 5, total: 5 }, latest: { score: 5, total: 5 }, best: { score: 5, total: 5 }, attempts: 1 },
]));

// 1. Zero labs + perfect quizzes across ALL 24 Bootcamp weeks => completedWeeks MUST BE 0!
{
  const progress = {
    activeLearningPath: 'verification-engineer-bootcamp',
    completed: Object.fromEntries(allBootcampReqChapters.map(id => [id, true])),
    quizzes: perfectQuizzesFor(allBootcampReqChapters),
    labExecutions: {},
    bugHuntSolved: {},
    projectEvidence: {},
    examHistory: [],
  };
  const rec = buildLearningRecommendations(progress, graph);
  assert.equal(rec.courseworkCompletedWeeks, 24, 'Coursework (reading+quiz) completed across all 24 weeks');
  assert.equal(rec.completedWeeks, 0, 'M4-01A RED LINE: Zero labs/projects MUST yield 0 formally qualified Bootcamp weeks!');
  for (const w of rec.weeklyProgress) {
    assert.equal(w.readingCompleted, true);
    assert.equal(w.quizPassed, true);
    assert.equal(w.courseworkCompleted, true);
    assert.equal(w.weekQualified, false, `Week ${w.week} must NOT qualify without practical evidence`);
    assert.ok(['MISSING_EVIDENCE', 'PENDING_REVIEW'].includes(w.qualificationStatus));
  }
}

// 2. Reading only => 0% competency, 0 qualified weeks
{
  const progress = {
    activeLearningPath: 'digital-design-foundation',
    completed: Object.fromEntries(allBootcampReqChapters.map(id => [id, true])),
    quizzes: {},
    labExecutions: {},
    bugHuntSolved: {},
    projectEvidence: {},
  };
  const rec = buildLearningRecommendations(progress, graph);
  assert.equal(rec.layers.engineeringCompetency.score, 0);
  assert.equal(rec.completedWeeks, 0);
}

// 3. Guided Lab only => must NOT qualify independent lab execution score
{
  const fndIds = ['fnd-ch1', 'fnd-ch2', 'fnd-ch3'];
  const progress = {
    activeLearningPath: 'digital-design-foundation',
    completed: Object.fromEntries(fndIds.map(id => [id, true])),
    quizzes: perfectQuizzesFor(fndIds),
    labExecutions: Object.fromEntries(fndIds.map(id => [id, {
      chapterId: id,
      status: 'PASS',
      assessmentMode: 'guided-lab',
      evidenceProvenance: 'local-simulation-verified',
    }])),
  };
  const layers = computeFourLayerProgress(progress, graph, 'digital-design-foundation');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath, 0, 'Guided Lab must NOT count as independent lab execution');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.score, 0);
}

// 4. Cross-path unrelated evidence (M4-01B RED LINE!)
// 5 Foundation PASS records on a graph/path with NO applicable labs MUST yield Not Assessed (0%), NEVER 100%!
{
  const noLabGraph = {
    chapters: graph.chapters.map(n => ({
      ...n,
      assessment: n.id.startsWith('uvm-') ? { ...n.assessment, hasSimulatedLab: false } : n.assessment,
    })),
  };
  // Build a custom path or inspect advanced-soc-verification where we strip simulated labs to simulate zero-applicable-lab path
  const strippedGraph = {
    chapters: noLabGraph.chapters.map(n => ({
      ...n,
      assessment: { ...n.assessment, hasSimulatedLab: false },
    })),
  };
  const progress = {
    activeLearningPath: 'advanced-soc-verification',
    completed: {},
    quizzes: {},
    labExecutions: {
      'fnd-ch1': { chapterId: 'fnd-ch1', status: 'PASS', assessmentMode: 'rtl-challenge', applicablePathIds: ['digital-design-foundation'], evidenceProvenance: 'local-simulation-verified' },
      'fnd-ch2': { chapterId: 'fnd-ch2', status: 'PASS', assessmentMode: 'rtl-challenge', applicablePathIds: ['digital-design-foundation'], evidenceProvenance: 'local-simulation-verified' },
      'fnd-ch3': { chapterId: 'fnd-ch3', status: 'PASS', assessmentMode: 'rtl-challenge', applicablePathIds: ['digital-design-foundation'], evidenceProvenance: 'local-simulation-verified' },
      'fnd-ch4': { chapterId: 'fnd-ch4', status: 'PASS', assessmentMode: 'rtl-challenge', applicablePathIds: ['digital-design-foundation'], evidenceProvenance: 'local-simulation-verified' },
      'fnd-ch5': { chapterId: 'fnd-ch5', status: 'PASS', assessmentMode: 'rtl-challenge', applicablePathIds: ['digital-design-foundation'], evidenceProvenance: 'local-simulation-verified' },
    },
  };
  const layers = computeFourLayerProgress(progress, strippedGraph, 'advanced-soc-verification');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.assessmentStatus, 'NOT_ASSESSED');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.displayScore, 'Not Assessed');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.score, 0, 'M4-01B RED LINE: Must NEVER fallback to 100% from unrelated path!');
  assert.equal(layers.engineeringCompetency.score, 0, 'M4-01B RED LINE: Must NEVER boost Engineering Competency from unrelated path!');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.totalExecutedLabsAll, 5, 'Site-wide history must be preserved');
}

// 5. Missing assessmentMode on demonstration record / 6. Invalid evidence provenance
{
  const progress = {
    activeLearningPath: 'digital-design-foundation',
    labExecutions: {
      'fnd-ch1': { chapterId: 'fnd-ch1', status: 'PASS', assessmentMode: 'demonstration', evidenceProvenance: 'local-simulation-verified' },
      'fnd-ch2': { chapterId: 'fnd-ch2', status: 'PASS', assessmentMode: 'rtl-challenge', evidenceProvenance: 'forged-unknown-source' },
    },
  };
  const layers = computeFourLayerProgress(progress, graph, 'digital-design-foundation');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath, 0, 'Demonstration & invalid provenance must be rejected');
}

// 7. Partial project completion => Week 23 & 24 stay unqualified
{
  const progress = {
    activeLearningPath: 'verification-engineer-bootcamp',
    completed: Object.fromEntries(allBootcampReqChapters.map(id => [id, true])),
    quizzes: perfectQuizzesFor(allBootcampReqChapters),
    projectEvidence: {
      'sync-fifo-v1': { status: 'in-progress', creditGranted: false },
    },
  };
  const rec = buildLearningRecommendations(progress, graph);
  assert.equal(rec.weeklyProgress[22].weekQualified, false, 'Week 23 must reject partial/uncredited project');
  assert.equal(rec.weeklyProgress[23].weekQualified, false, 'Week 24 must reject partial/uncredited project');
}

// 8. No applicable labs on a path => Not Assessed
{
  const emptyLabGraph = {
    chapters: graph.chapters.map(n => ({ ...n, assessment: { ...n.assessment, hasSimulatedLab: false } })),
  };
  const layers = computeFourLayerProgress({ activeLearningPath: 'dv-interview-preparation' }, emptyLabGraph, 'dv-interview-preparation');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.assessmentStatus, 'NOT_ASSESSED');
  assert.equal(layers.fiveEvidenceModel.labExecutionEvidence.displayScore, 'Not Assessed');
}

// 9. Reload persisted profile & 10. Export / Import profile & 11. Legacy profile migration
{
  const storage = makeMemoryStorage({
    soc_learning_progress_v1: JSON.stringify({
      version: 1,
      completed: { 'fnd-ch1': true, 'fnd-ch2': true },
      quizzes: perfectQuizzesFor(['fnd-ch1', 'fnd-ch2']),
    }),
  });
  const migrated = readCombinedLearningState(storage);
  assert.equal(migrated.completed['fnd-ch1'], true);
  assert.deepEqual(migrated.labExecutions, {}, 'Legacy migration must NEVER synthesize labExecutions from reading/quizzes');

  setActiveLearningPath(storage, 'digital-design-foundation');
  setBootcampTrack(storage, 'professional');
  recordStudentLabExecution(storage, 'fnd-ch1', {
    status: 'PASS',
    simulator: 'iverilog',
    assessmentMode: 'rtl-challenge',
    provenance: 'Local Simulation Verified',
    applicablePathIds: ['digital-design-foundation'],
  });
  const backup = createLearningBackup(storage, 'm4-1-test');
  assert.equal(backup.ok, true);
  const exported = exportUnifiedProgressJson(storage);
  const freshStorage = makeMemoryStorage();
  const imp = importUnifiedProgressJson(freshStorage, exported);
  assert.equal(Boolean(imp.ok || imp.imported), true);
  const reloaded = readCombinedLearningState(freshStorage);
  assert.equal(reloaded.bootcampTrack, 'professional');
  assert.equal(reloaded.labExecutions['fnd-ch1']?.status, 'PASS');
  const restored = restoreLearningBackup(storage);
  assert.equal(restored.restored, true);
}

// 12. Legitimate independent challenge => Week 1 qualifies when reading + quiz + all 3 labs PASS!
{
  const w1Ids = ['fnd-ch1', 'fnd-ch2', 'fnd-ch3'];
  const progress = {
    activeLearningPath: 'verification-engineer-bootcamp',
    completed: Object.fromEntries(w1Ids.map(id => [id, true])),
    quizzes: perfectQuizzesFor(w1Ids),
    labExecutions: Object.fromEntries(w1Ids.map(id => [id, {
      chapterId: id,
      status: 'PASS',
      creditGranted: true,
      assessmentMode: 'rtl-challenge',
      evidenceProvenance: 'Local Simulation Verified',
      applicablePathIds: ['digital-design-foundation', 'verification-engineer-bootcamp'],
    }])),
  };
  const rec = buildLearningRecommendations(progress, graph);
  assert.equal(rec.weeklyProgress[0].weekQualified, true, 'Legitimate independent Week 1 evidence MUST qualify Week 1');
  assert.equal(rec.weeklyProgress[0].qualificationStatus, 'QUALIFIED');
  assert.equal(rec.completedWeeks, 1);
}

// 13. Perfect 20/20 Diagnostic without practical evidence (M4-01C)
{
  const allRight = Object.fromEntries(DIAGNOSTIC_QUESTIONS.map(q => [q.id, q.ans]));
  const diag = evaluateDiagnostic(allRight);
  assert.equal(diag.overallAccuracy, 100);
  assert.doesNotMatch(diag.levelLabel, /高階 SoC 驗證工程師|Senior DV|Production Ready|已具備一線 DV/);
  assert.match(diag.levelLabel, /進階理論知識測驗達標/);
  assert.equal(diag.knowledgeReadiness.status, 'ADVANCED_KNOWLEDGE_PASSED');
  assert.equal(diag.practicalReadiness.status, 'NOT_ASSESSED');
  assert.equal(diag.practicalReadiness.score, null);
  assert.equal(diag.engineeringEvidence.status, 'NOT_ASSESSED');
  assert.ok(Array.isArray(diag.assessmentLimitations) && diag.assessmentLimitations.length >= 3);
}

// 14. Dynamic statistics & Standard / Professional track switching (M4-01D)
{
  const stats = computePlatformStats({ foundationChapters: fnd, svChapters: sv, uvmChapters: uvm, socChapters: soc });
  assert.equal(stats.chapters.total, 287);
  assert.equal(stats.quizzes.totalChapterQuizzes, 1530);
  assert.equal(stats.quizzes.diagnosticQuestions, 20);
  assert.equal(stats.bootcamp.standardTrackHours, 169);
  assert.equal(stats.bootcamp.professionalTrackHours, 350);
  assert.equal(stats.bootcamp.availableExtraHours, 57);
  assert.equal(stats.bootcamp.plannedExtraHours, 124);

  const bootcampPath = getLearningPathById('verification-engineer-bootcamp');
  assert.equal(bootcampPath.estimatedHours, 169, 'M4-01D: learningPaths must use dynamic 169h, not hardcoded 168h');

  const stdRec = buildLearningRecommendations({ bootcampTrack: 'standard' }, graph);
  const proRec = buildLearningRecommendations({ bootcampTrack: 'professional' }, graph);
  assert.equal(stdRec.bootcampTrack, 'standard');
  assert.equal(proRec.bootcampTrack, 'professional');
  assert.ok(proRec.weeklyProgress[0].estimatedHours > stdRec.weeklyProgress[0].estimatedHours);
}

console.log('M4-01 Assessment Integrity tests passed (14/14 positive & negative cases: Bootcamp separation, Cross-path isolation, Diagnostic guard, Dynamic 287ch/1530q/169h/350h stats).');
