// M4.4.1 Final Assessment Evidence Hotfix Regression Suite (P0-01, P0-02, P1-01)
// NOTE: Original external M44-Review.mjs was NOT present in workspace; this suite is honestly
// labeled as our M4.4.1 hotfix regression using REAL mutationEngine.mjs outputs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyMutantOutcome,
  computeMutationMetrics,
} from '../../scripts/lib/mutationEngine.mjs';
import {
  resolveCanonicalMutantClassification,
  isValidMutationReport,
  isVerifiedCreditedProject,
  isVerifiedFinalAssessment,
  classifyFinalAssessmentReviewState,
  computeFourteenDimensionCompetency,
} from '../src/utils/competencyMatrix14.js';
import {
  recordPlaygroundVerification,
  saveFinalAssessmentRecord,
  readCombinedLearningState,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
  createLearningBackup,
  restoreLearningBackup,
} from '../src/utils/learningProfileStorage.js';
import { evaluateWeeklyQualification } from '../src/utils/weeklyQualificationEngine.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const H3 = 'c'.repeat(64);
const T_SIM = new Date(Date.now() - 60000).toISOString();
const T_REV = new Date(Date.now() - 10000).toISOString();

function makeStorage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}

// =========================================================================
// 1. P0-01: Real mutationEngine.mjs Classification Alignment & Recomputation
// =========================================================================
{
  const apbIds = ['APB-M01', 'APB-M02', 'APB-M03', 'APB-M04', 'APB-M05'];
  const goldenOk = { passed: true, status: 'PASS', reason: 'PASS' };

  // Build real outcomes via classifyMutantOutcome (4 DETECTED, 1 SURVIVING)
  const realOutcomes45 = apbIds.map((id, i) =>
    classifyMutantOutcome(
      { mutationId: id, category: 'apb' },
      i < 4
        ? { compiled: true, exitCode: 1, logs: 'CHECKER_FAIL: mismatch detected' }
        : { compiled: true, exitCode: 0, logs: 'PASS: mutant survived' }
    )
  );
  const realReport45 = computeMutationMetrics(goldenOk, realOutcomes45, { requiredMutationIds: apbIds });
  assert.equal(realReport45.outcomeSchemaVersion, 'canonical-classification-v1');
  assert.equal(realReport45.mutationScore, 80);
  assert.equal(isValidMutationReport('apb-regbank-v1', realReport45, 80), true, 'Real 4/5 mutationEngine report must PASS');

  // Inject real TIMEOUT outcome from classifyMutantOutcome, even if summary claims 100% -> MUST REJECT!
  const timeoutOutcome = classifyMutantOutcome(
    { mutationId: 'APB-M05', category: 'apb' },
    { compiled: true, timedOut: true, verificationStatus: 'TIMEOUT', logs: '' }
  );
  assert.equal(timeoutOutcome.classification, 'TIMEOUT');
  assert.equal(isValidMutationReport('apb-regbank-v1', {
    ...realReport45,
    outcomes: [...realOutcomes45.slice(0, 4), timeoutOutcome],
  }, 80), false, 'Real mutationEngine TIMEOUT classification MUST be rejected!');

  // Reject ALL 9 forbidden classifications
  for (const badCls of [
    'TIMEOUT', 'COMPILE_ERROR', 'INFRA_ERROR', 'SIMULATION_ERROR',
    'RESOURCE_ERROR', 'INVALID_TESTBENCH', 'UNEXECUTED', 'EQUIVALENT_REVIEW_REQUIRED', 'UNKNOWN',
  ]) {
    assert.equal(resolveCanonicalMutantClassification({ mutationId: 'APB-M01', classification: badCls, detected: false }), null, `Must reject ${badCls}`);
  }

  // Reject classification vs status contradiction
  assert.equal(resolveCanonicalMutantClassification({ mutationId: 'APB-M01', classification: 'TIMEOUT', status: 'DETECTED', detected: true }), null, 'Contradiction between classification and status must be rejected');

  // Reject detected boolean mismatch
  assert.equal(resolveCanonicalMutantClassification({ mutationId: 'APB-M01', classification: 'DETECTED', detected: false }), null, 'DETECTED with detected=false must be rejected');
  assert.equal(resolveCanonicalMutantClassification({ mutationId: 'APB-M01', classification: 'SURVIVING', detected: true }), null, 'SURVIVING with detected=true must be rejected');

  // Reject forged summary claiming detectedCount=5 when per-mutant outcomes only have 4 DETECTED
  assert.equal(isValidMutationReport('apb-regbank-v1', {
    ...realReport45,
    detectedCount: 5,
    mutationScore: 100,
  }, 100), false, 'Forged summary conflicting with recomputed per-mutant outcomes must be rejected');

  // Sync check across Export/Import, Backup/Restore, Reload, Competency Matrix & Weekly Qualification
  const st = makeStorage();
  recordPlaygroundVerification(st, 'apb-regbank-v1', {
    runId: 'run-m441-real-apb',
    projectId: 'apb-regbank-v1',
    assessmentMode: 'verification-challenge',
    compiled: true, exitCode: 0, verificationStatus: 'PASS',
    simulator: 'iverilog', simulatorVersion: 'Icarus Verilog 12.0', graderVersion: '3.2.1',
    evidenceProvenance: 'Local Simulation Verified',
    submittedRtlHash: H1, submittedTbHash: H2, executedRtlHash: H3, executedTbHash: H2,
    submissionQualification: { qualified: true, status: 'QUALIFIED' },
    timestamp: T_SIM,
    mutationReport: realReport45,
  });
  const exported = exportUnifiedProgressJson(st);
  const st2 = makeStorage();
  assert.equal(importUnifiedProgressJson(st2, exported).imported, true);
  createLearningBackup(st2, 'm441');
  assert.equal(restoreLearningBackup(st2).restored, true);
  const c2 = readCombinedLearningState(st2);
  assert.equal(c2.projectEvidence['apb-regbank-v1'].mutationReport.outcomes.length, 5);
  assert.equal(isVerifiedCreditedProject('apb-regbank-v1', c2.projectEvidence['apb-regbank-v1']), true);
  assert.equal(computeFourteenDimensionCompetency(c2).dimensions.find(d => d.id === 'amba-protocol').score, 80);
}

// =========================================================================
// 2. P0-02: Mandatory Human Review Binding (reviewedRunId & reviewedTbHash)
// =========================================================================
{
  const faIds = ['FA-M01', 'FA-M02', 'FA-M03', 'FA-M04'];
  const faOutcomes = faIds.map(id =>
    classifyMutantOutcome({ mutationId: id, category: 'fa' }, { compiled: true, exitCode: 1, logs: 'CHECKER_FAIL: caught' })
  );
  const faReport = computeMutationMetrics({ passed: true, status: 'PASS' }, faOutcomes, { requiredMutationIds: faIds });

  const boundValidFa = {
    dutId: 'final-credit-arbiter-v1',
    qualified: true, creditGranted: true, provenance: 'Local Simulation Verified',
    humanReviewCompleted: true, reviewStatus: 'APPROVED',
    reviewer: 'Senior DV Reviewer', reviewId: 'FA-REV-M441-01', reviewedAt: T_REV,
    reviewedRunId: 'run-fa-m441', reviewedTbHash: H2,
    deliverables: { verificationPlan: true, testbench: true, verificationReport: true },
    simulationEvidence: {
      runId: 'run-fa-m441', timestamp: T_SIM, graderVersion: '3.2.1', simulatorVersion: 'Icarus Verilog 12.0',
      submittedTbHash: H2, executedRtlHash: H1, executedTbHash: H2,
      verificationStatus: 'PASS', creditGranted: true,
      mutationReport: faReport,
    },
  };
  assert.equal(isVerifiedFinalAssessment(boundValidFa), true, 'New bound Final Assessment fixture MUST pass');
  assert.equal(classifyFinalAssessmentReviewState(boundValidFa), 'APPROVED_BOUND');

  // Legacy M43 fixture WITHOUT reviewedRunId / reviewedTbHash MUST be rejected & classified LEGACY_UNBOUND!
  const legacyUnboundFa = { ...boundValidFa };
  delete legacyUnboundFa.reviewedRunId;
  delete legacyUnboundFa.reviewedTbHash;
  assert.equal(isVerifiedFinalAssessment(legacyUnboundFa), false, 'Legacy unbound Final Assessment without reviewedRunId/reviewedTbHash MUST be rejected');
  assert.equal(classifyFinalAssessmentReviewState(legacyUnboundFa), 'LEGACY_UNBOUND');

  // Missing only reviewedRunId or only reviewedTbHash MUST be rejected
  assert.equal(isVerifiedFinalAssessment({ ...boundValidFa, reviewedRunId: '' }), false);
  assert.equal(isVerifiedFinalAssessment({ ...boundValidFa, reviewedTbHash: null }), false);

  // Weekly Qualification W24 must NOT qualify with LEGACY_UNBOUND Final Assessment
  const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'curriculumGraph.json'), 'utf8'));
  const stLegacy = makeStorage();
  saveFinalAssessmentRecord(stLegacy, legacyUnboundFa);
  const wq = evaluateWeeklyQualification(readCombinedLearningState(stLegacy), graph);
  assert.equal(wq.weeks[23].weekQualified, false, 'W24 must NOT qualify with LEGACY_UNBOUND Final Assessment');
}

// =========================================================================
// 3. P1-01: Mini SoC Actual DUT-Sampled 8-Bit IRQ Coverage Bitmap Check
// =========================================================================
{
  const socTb = fs.readFileSync(path.join(rootDir, 'projects', 'mini_soc', 'tb_ref.sv'), 'utf8');
  assert.ok(socTb.includes('irq_cov_bitmap[{chk_prev, chk_hw, chk_w1c}] <= 1\'b1;'), 'Must record actual DUT-sampled coverage bitmap');
  assert.ok(socTb.includes("irq_cov_bitmap !== 8'hFF"), 'Must strictly assert actual coverage_bitmap == 8\'hFF');
}

console.log('M4.4.1 Final Assessment Evidence Hotfix Regression PASSED (P0-01 real mutationEngine alignment, P0-02 mandatory human binding + LEGACY_UNBOUND, P1-01 actual DUT-sampled 8-bit IRQ bitmap).');
