// M3.2.1 Final Assessment Integrity Fix Regression Suite
// P0-01: Guided Lab Competency Leakage (fresh, multiple, reload, export/import, mixed with Challenge)
// P0-02: Credit Eligibility Fail-Closed (compiled=false, compiled missing, missing qualification,
//        unknown mode, missing execution evidence, contradictory evidence, incomplete assessment)
import assert from 'node:assert/strict';
import {
  evaluateCreditEligibility,
  computeDvCompetencyBreakdown,
} from '../src/utils/dvCompetencyRubric.js';
import {
  readLearningProfile,
  recordPlaygroundVerification,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
} from '../src/utils/learningProfileStorage.js';
import { INDEPENDENT_STUDENT_RTL_FIXTURE } from '../src/data/fifoAssessmentFixtures.js';

function makeMemoryStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
  };
}

const VALID_RTL_PASS = {
  runId: 'run-valid-rtl-1',
  assessmentMode: 'rtl-challenge',
  compiled: true,
  exitCode: 0,
  simulator: 'icarus',
  simulatorVersion: '12.0',
  submittedRtlHash: 'a'.repeat(64),
  executedRtlHash: 'a'.repeat(64),
  referenceGraderHash: 'b'.repeat(64),
  verificationStatus: 'PASS',
  evidenceProvenance: 'Local Simulation Verified',
  isDefaultGoldenRtl: false,
  submissionQualification: { qualified: true, status: 'QUALIFIED', code: 'INDEPENDENT_RTL_QUALIFIED' },
  grade: { passed: true, verificationStatus: 'PASS', missingScenarios: [] },
};

// ===========================================================================
// P0-01: Guided Lab Competency Leakage
// ===========================================================================
{
  const storage = makeMemoryStorage();

  // 1. Fresh profile + single Guided Lab PASS
  const glRun1 = {
    runId: 'gl-run-1',
    assessmentMode: 'guided-lab',
    compiled: true,
    exitCode: 0,
    simulator: 'icarus',
    simulatorVersion: '12.0',
    submittedRtlHash: 'c'.repeat(64),
    verificationStatus: 'PASS',
    evidenceProvenance: 'Local Simulation Verified',
  };
  const r1 = recordPlaygroundVerification(storage, 'sync-fifo-v1', glRun1, { title: 'FIFO Guided Lab' });
  assert.equal(r1.promoted, false, 'Guided Lab must NOT grant Project Completion');
  assert.equal(r1.eligibility.labExecutionCredit, true, 'Guided Lab MAY record Lab Execution progress');

  const p1 = readLearningProfile(storage);
  assert.equal(p1.labExecutions['sync-fifo-v1'].status, 'PASS');
  assert.equal(p1.labExecutions['sync-fifo-v1'].assessmentMode, 'guided-lab');
  assert.equal(p1.labExecutions['sync-fifo-v1'].creditGranted, false);
  assert.equal(p1.projectEvidence['sync-fifo-v1'], undefined);

  const dims1 = computeDvCompetencyBreakdown(p1);
  for (const name of ['RTL Design', 'Testbench Development', 'Assertion Development', 'Scoreboard Design', 'Mutation Detection']) {
    const d = dims1.find(x => x.dimension === name);
    assert.equal(d.status, 'Not Assessed', `Guided Lab MUST NOT leak into ${name}`);
    assert.equal(d.score, null, `Guided Lab MUST yield score=null for ${name}`);
  }
  assert.equal(dims1.find(x => x.dimension === 'RTL Design').evidenceBreakdown.guidedLabsExcluded, 1);

  // 2. Multiple Guided Lab PASSes
  recordPlaygroundVerification(storage, 'guided-lab-2', { ...glRun1, runId: 'gl-run-2' });
  recordPlaygroundVerification(storage, 'guided-lab-3', { ...glRun1, runId: 'gl-run-3' });
  const pMulti = readLearningProfile(storage);
  const rtlMulti = computeDvCompetencyBreakdown(pMulti).find(x => x.dimension === 'RTL Design');
  assert.equal(rtlMulti.status, 'Not Assessed', 'Multiple Guided Labs MUST STILL leave RTL Design Not Assessed');
  assert.equal(rtlMulti.score, null);
  assert.equal(rtlMulti.evidenceBreakdown.guidedLabsExcluded, 3);

  // 3. Reload persisted profile
  const pReloaded = readLearningProfile(storage);
  assert.equal(computeDvCompetencyBreakdown(pReloaded).find(x => x.dimension === 'RTL Design').score, null);

  // 4. Export / Import profile into fresh storage
  const exported = exportUnifiedProgressJson(storage);
  const freshStorage = makeMemoryStorage();
  const imp = importUnifiedProgressJson(freshStorage, exported);
  assert.equal(imp.imported, true);
  const pImported = readLearningProfile(freshStorage);
  const rtlImported = computeDvCompetencyBreakdown(pImported).find(x => x.dimension === 'RTL Design');
  assert.equal(rtlImported.status, 'Not Assessed', 'Export/Import must preserve Guided Lab non-competency boundary');
  assert.equal(rtlImported.score, null);

  // 5. Mixed Guided Lab + legitimate RTL Challenge PASS -> ONLY Challenge contributes!
  const chRes = recordPlaygroundVerification(freshStorage, 'sync-fifo-v1', VALID_RTL_PASS, {
    title: 'Synchronous FIFO',
    rtlCode: INDEPENDENT_STUDENT_RTL_FIXTURE,
  });
  assert.equal(chRes.promoted, true);
  const pMixed = readLearningProfile(freshStorage);
  const rtlMixed = computeDvCompetencyBreakdown(pMixed).find(x => x.dimension === 'RTL Design');
  assert.equal(rtlMixed.status, 'Assessed');
  assert.equal(rtlMixed.score, 90, 'Legitimate RTL Challenge must retain positive scoring');
  assert.equal(rtlMixed.evidenceBreakdown.creditedRtlChallenges, 1);

  // Running another Guided Lab afterward MUST NOT inflate or overwrite the credited Challenge score
  recordPlaygroundVerification(freshStorage, 'sync-fifo-v1', { ...glRun1, runId: 'gl-run-after' });
  const pAfterGl = readLearningProfile(freshStorage);
  assert.equal(computeDvCompetencyBreakdown(pAfterGl).find(x => x.dimension === 'RTL Design').score, 90);
}

// ===========================================================================
// P0-02: Credit Eligibility Fail-Closed
// ===========================================================================
{
  // 1. compiled=false + verificationStatus=PASS -> MUST DENY & executionPassed=false!
  const cFalse = evaluateCreditEligibility({ ...VALID_RTL_PASS, compiled: false });
  assert.equal(cFalse.executionPassed, false);
  assert.equal(cFalse.assessmentPassed, false);
  assert.equal(cFalse.creditGranted, false);
  assert.equal(cFalse.classification, 'NOT_COMPILED_NO_CREDIT');

  // 2. compiled missing (undefined) + PASS -> MUST DENY & executionPassed=false!
  const noCompiled = { ...VALID_RTL_PASS };
  delete noCompiled.compiled;
  const cMissing = evaluateCreditEligibility(noCompiled);
  assert.equal(cMissing.executionPassed, false);
  assert.equal(cMissing.creditGranted, false);
  assert.equal(cMissing.classification, 'NOT_COMPILED_NO_CREDIT');

  // 3. Missing Submission Qualification -> MUST DENY (fail-closed!)
  const noQual = { ...VALID_RTL_PASS };
  delete noQual.submissionQualification;
  const qMissing = evaluateCreditEligibility(noQual);
  assert.equal(qMissing.creditGranted, false);
  assert.equal(qMissing.classification, 'MISSING_SUBMISSION_QUALIFICATION');

  // 4. Unknown assessmentMode -> MUST DENY
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, assessmentMode: 'unknown-mode' }).classification, 'UNKNOWN_ASSESSMENT_MODE');
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, assessmentMode: '' }).classification, 'UNKNOWN_ASSESSMENT_MODE');

  // 5. Missing required execution evidence (runId / simulator / sourceHash)
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, runId: '' }).classification, 'MISSING_EXECUTION_EVIDENCE');
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, simulator: '' }).classification, 'MISSING_EXECUTION_EVIDENCE');
  const noHash = { ...VALID_RTL_PASS };
  delete noHash.submittedRtlHash;
  assert.equal(evaluateCreditEligibility(noHash).classification, 'MISSING_EXECUTION_EVIDENCE');

  // 6. Contradictory execution vs grading evidence
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, exitCode: 1 }).classification, 'CONTRADICTORY_EXECUTION_EVIDENCE');
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, grade: { passed: false, verificationStatus: 'FAIL' } }).classification, 'CONTRADICTORY_EXECUTION_EVIDENCE');
  assert.equal(evaluateCreditEligibility({ ...VALID_RTL_PASS, timedOut: true }).classification, 'TIMEOUT_NO_CREDIT');

  // 7. Incomplete Assessment
  assert.equal(
    evaluateCreditEligibility({ ...VALID_RTL_PASS, grade: { passed: true, verificationStatus: 'PASS', missingScenarios: ['T10_RANDOM_STRESS'] } }).classification,
    'INCOMPLETE_ASSESSMENT'
  );
  assert.equal(
    evaluateCreditEligibility({ ...VALID_RTL_PASS, referenceGraderHash: null }).classification,
    'INCOMPLETE_ASSESSMENT'
  );

  // 8. Positive control: Complete, consistent, qualified RTL Challenge PASS -> GRANTED!
  const ok = evaluateCreditEligibility(VALID_RTL_PASS);
  assert.equal(ok.executionPassed, true);
  assert.equal(ok.assessmentPassed, true);
  assert.equal(ok.creditGranted, true);
  assert.equal(ok.competencyVerified, true);
  assert.equal(ok.classification, 'RTL_CHALLENGE_VERIFIED');
}

console.log('M3.2.1 P0-01 (Guided Lab Isolation) & P0-02 (Fail-Closed Eligibility) regression tests PASSED.');
