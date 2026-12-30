// M4.4 Final Evidence Integrity & Protocol Verification Closure Regression
// NOTE: Original external M43-Review.mjs was NOT present in workspace; this suite is honestly
// labeled as our M4.4 closure regression covering P0-02, P0-03, P0-04, P1-01, P1-02, P1-03.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isValidMutationReport,
  isVerifiedCreditedProject,
  isVerifiedFinalAssessment,
  computeFourteenDimensionCompetency,
} from '../src/utils/competencyMatrix14.js';
import {
  saveFinalAssessmentRecord,
  readCombinedLearningState,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
  createLearningBackup,
  restoreLearningBackup,
} from '../src/utils/learningProfileStorage.js';
import { evaluateWeeklyQualification } from '../src/utils/weeklyQualificationEngine.js';
import { TRUSTED_MUTATION_MANIFEST } from '../src/data/trustedMutationManifest.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const H3 = 'c'.repeat(64);
const T_SIM = new Date(Date.now() - 60000).toISOString();
const T_REV = new Date(Date.now() - 10000).toISOString();
const T_EARLIER = new Date(Date.now() - 120000).toISOString();

function makeStorage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}

// =========================================================================
// 1. P0-02: Trusted Mutation Manifest (FIFO=12, 5 projects=5, Final=4)
// =========================================================================
{
  assert.equal(TRUSTED_MUTATION_MANIFEST['sync-fifo-v1'].requiredCount, 12);
  assert.equal(TRUSTED_MUTATION_MANIFEST['apb-regbank-v1'].requiredCount, 5);
  assert.equal(TRUSTED_MUTATION_MANIFEST['mini-soc-v1'].requiredCount, 5);
  assert.equal(TRUSTED_MUTATION_MANIFEST['final-credit-arbiter-v1'].requiredCount, 4);

  // 1/1 MUST NOT substitute for 5/5 or 4/4 or 12/12!
  assert.equal(isValidMutationReport('apb-regbank-v1', {
    requiredMutantCount: 1, executedMutantCount: 1, detectedCount: 1,
    executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 100, passed: true,
  }), false, '1/1 must be rejected for apb-regbank-v1 (requires 5)');

  assert.equal(isValidMutationReport('final-credit-arbiter-v1', {
    requiredMutantCount: 1, executedMutantCount: 1, detectedCount: 1,
    executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 100, passed: true,
  }), false, '1/1 must be rejected for final-credit-arbiter-v1 (requires 4)');

  // Per-mutant ID set validation (rejects unexpected ID, duplicate ID, TIMEOUT/INFRA_ERROR)
  const valid5Outcomes = ['APB-M01', 'APB-M02', 'APB-M03', 'APB-M04', 'APB-M05'].map((id, i) => ({
    mutationId: id, status: i < 4 ? 'DETECTED' : 'SURVIVING',
  }));
  assert.equal(isValidMutationReport('apb-regbank-v1', {
    requiredMutantCount: 5, executedMutantCount: 5, detectedCount: 4,
    executionCompleteness: 100, goldenDutPassRate: 100, goldenPassed: true, mutationScore: 80, passed: true,
    outcomes: valid5Outcomes,
  }, 80), true, 'Valid 4/5 with exact APB-M01..M05 IDs must pass');

  // Reject TIMEOUT in per-mutant outcomes
  assert.equal(isValidMutationReport('apb-regbank-v1', {
    requiredMutantCount: 5, executedMutantCount: 5, detectedCount: 4,
    executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 80, passed: true,
    outcomes: [...valid5Outcomes.slice(0, 4), { mutationId: 'APB-M05', status: 'TIMEOUT' }],
  }, 80), false, 'TIMEOUT mutant outcome must be rejected');

  // Reject mutationScore=80 with score=100 mismatch!
  assert.equal(isVerifiedCreditedProject('apb-regbank-v1', {
    projectId: 'apb-regbank-v1', status: 'completed', provenance: 'Local Simulation Verified',
    assessmentMode: 'verification-challenge', runId: 'run-p002-mismatch', executionTimestamp: T_SIM,
    submittedRtlHash: H1, submittedTbHash: H2, executedRtlHash: H3, executedTbHash: H2,
    graderVersion: '3.2.1', simulatorVersion: 'Icarus Verilog 12.0', verificationStatus: 'PASS',
    creditGranted: true, competencyVerified: true, score: 100, mutationScore: 80,
    mutationReport: { requiredMutantCount: 5, executedMutantCount: 5, detectedCount: 4, executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 80, passed: true },
  }), false, 'mutationScore=80 with score=100 must be rejected');
}

// =========================================================================
// 2. P0-03: Final Assessment Binding (DUT ID, simMs <= revMs, re-submit invalidates approval)
// =========================================================================
{
  const validFa = {
    dutId: 'final-credit-arbiter-v1',
    qualified: true, creditGranted: true, provenance: 'Local Simulation Verified',
    humanReviewCompleted: true, reviewStatus: 'APPROVED',
    reviewer: 'Senior Reviewer', reviewId: 'FA-REV-01', reviewedAt: T_REV,
    reviewedRunId: 'run-fa-100', reviewedTbHash: H2,
    deliverables: { verificationPlan: true, testbench: true, verificationReport: true },
    simulationEvidence: {
      runId: 'run-fa-100', timestamp: T_SIM, graderVersion: '3.2.1', simulatorVersion: 'Icarus Verilog 12.0',
      submittedTbHash: H2, executedRtlHash: H1, executedTbHash: H2,
      verificationStatus: 'PASS', creditGranted: true,
      mutationReport: { requiredMutantCount: 4, executedMutantCount: 4, detectedCount: 4, executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 100, passed: true },
    },
  };
  assert.equal(isVerifiedFinalAssessment(validFa), true);
  assert.equal(isVerifiedFinalAssessment({ ...validFa, dutId: 'sync-fifo-v1' }), false, 'Wrong DUT ID must be rejected');
  assert.equal(isVerifiedFinalAssessment({ ...validFa, reviewedAt: T_EARLIER }), false, 'Review earlier than simulation must be rejected');
  assert.equal(isVerifiedFinalAssessment({ ...validFa, reviewedRunId: 'run-old-999' }), false, 'Stale reviewedRunId mismatch must be rejected');
  assert.equal(isVerifiedFinalAssessment({ ...validFa, reviewedTbHash: H3 }), false, 'Stale reviewedTbHash mismatch must be rejected');

  // Re-submitting code MUST automatically clear previous human approval!
  const st = makeStorage();
  saveFinalAssessmentRecord(st, { ...validFa, tbSource: '// v1' });
  assert.equal(readCombinedLearningState(st).finalAssessment.reviewStatus, 'APPROVED');
  saveFinalAssessmentRecord(st, { tbSource: '// v2 modified', humanReviewCompleted: true, reviewStatus: 'APPROVED' });
  const afterResubmit = readCombinedLearningState(st).finalAssessment;
  assert.equal(afterResubmit.reviewStatus, 'PENDING_REVIEW', 'Code re-submission must invalidate old human approval');
  assert.equal(afterResubmit.humanReviewCompleted, false);
  assert.equal(afterResubmit.reviewer, null);
}

// =========================================================================
// 3. P0-04: Official Export/Import & Backup/Restore Positive & Negative Tests
// =========================================================================
{
  const st1 = makeStorage();
  saveFinalAssessmentRecord(st1, {
    dutId: 'final-credit-arbiter-v1',
    tbSource: '// student independent tb',
    qualified: true, creditGranted: true, provenance: 'Local Simulation Verified',
    deliverables: { verificationPlan: true, testbench: true, verificationReport: true },
    simulationEvidence: {
      runId: 'run-exp-1', timestamp: T_SIM, graderVersion: '3.2.1', simulatorVersion: 'Icarus Verilog 12.0',
      submittedTbHash: H2, executedRtlHash: H1, executedTbHash: H2,
      verificationStatus: 'PASS', creditGranted: true,
      mutationReport: { requiredMutantCount: 4, executedMutantCount: 4, detectedCount: 4, executionCompleteness: 100, goldenDutPassRate: 100, mutationScore: 100, passed: true },
    },
  });
  const exported = exportUnifiedProgressJson(st1);
  // Import into clean storage
  const st2 = makeStorage();
  const imp = importUnifiedProgressJson(st2, exported);
  assert.equal(imp.imported, true);
  const c2 = readCombinedLearningState(st2);
  assert.equal(c2.finalAssessment.simulationEvidence.runId, 'run-exp-1');
  assert.equal(c2.finalAssessment.reviewStatus, 'PENDING_REVIEW');
  // Backup & Restore round-trip
  createLearningBackup(st2, 'm44-test');
  const rest = restoreLearningBackup(st2);
  assert.equal(rest.restored, true);
  assert.equal(readCombinedLearningState(st2).finalAssessment.simulationEvidence.runId, 'run-exp-1');

  // Negative import: contradictory Final Assessment (1/1 mutants, wrong DUT) MUST NOT grant Level 5 or W24!
  const tampered = JSON.parse(exported);
  tampered.learningProfile.finalAssessment.dutId = 'wrong-dut';
  tampered.learningProfile.finalAssessment.humanReviewCompleted = true;
  tampered.learningProfile.finalAssessment.reviewStatus = 'APPROVED';
  tampered.learningProfile.finalAssessment.simulationEvidence.mutationReport.requiredMutantCount = 1;
  const st3 = makeStorage();
  importUnifiedProgressJson(st3, JSON.stringify(tampered));
  const c3 = readCombinedLearningState(st3);
  assert.equal(isVerifiedFinalAssessment(c3.finalAssessment), false, 'Tampered imported Final Assessment must NOT qualify');
  assert.ok(computeFourteenDimensionCompetency(c3).assessmentLevel.level < 5);
  const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'curriculumGraph.json'), 'utf8'));
  const wq = evaluateWeeklyQualification(c3, graph);
  assert.equal(wq.weeks[23].weekQualified, false, 'W24 must stay unqualified on tampered import');
}

// =========================================================================
// 4. P1-01: Independent Debugging Rubric (NEVER uses Mutation Score!)
// =========================================================================
{
  const portSrc = fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'pages', 'PortfolioPage.jsx'), 'utf8');
  assert.ok(!portSrc.includes("evidenceSource: `Mutation detection"), 'Debugging rubric MUST NOT use Mutation Score');
  assert.ok(portSrc.includes('failureReproduced') && portSrc.includes('waveformAnalyzed') && portSrc.includes('rootCauseIdentified'), 'Debugging rubric must check independent debugging evidence pillars');
}

// =========================================================================
// 5. P1-02 & P1-03: Mini SoC 8/8 SPI + 8/8 IRQ & Quiz Precision
// =========================================================================
{
  const socTb = fs.readFileSync(path.join(rootDir, 'projects', 'mini_soc', 'tb_ref.sv'), 'utf8');
  assert.ok(socTb.includes('spi_cases_passed !== 8'), 'Mini SoC TB must verify 8/8 SPI cross matrix');
  assert.ok(socTb.includes("irq_cov_bitmap !== 8'hFF"), 'Mini SoC TB must verify actual 8-bit IRQ collision coverage bitmap == 8\'hFF');

  const sv = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'svChapters.json'), 'utf8'));
  const uvm = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'uvmChapters.json'), 'utf8'));
  const q127 = sv.find(c => c.id === 'sv-cv-127').quiz[0];
  assert.ok(q127.options[q127.answer].includes('IEEE 1800') && q127.options[q127.answer].includes('協作式多工'), 'sv-cv-127 Q1 must distinguish IEEE 1800 semantics & simulator implementation');
  const q104 = uvm.find(c => c.id === 'uvm-cv-104').quiz[0];
  assert.ok(q104.options[q104.answer].includes('未另外設定 arbitration mode') && q104.options[q104.answer].includes('UVM_SEQ_ARB_FIFO'), 'uvm-cv-104 Q1 must state default arbitration behavior');
  assert.ok(fs.existsSync(path.join(rootDir, 'M44_QUIZ_REVIEW.csv')), 'M44_QUIZ_REVIEW.csv must exist');
}

console.log('M4.4 Closure Regression PASSED (P0-02 Trusted Manifest, P0-03 FA Binding, P0-04 Export/Import, P1-01 Independent Debugging, P1-02 8/8 SPI+IRQ, P1-03 Quiz Precision).');
