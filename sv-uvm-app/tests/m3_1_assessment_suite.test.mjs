// M3.1-10 Comprehensive Assessment, Mutation Engine, Evidence Integrity, Isolation & Rubric Suite
import assert from 'node:assert/strict';
import {
  FIFO_PLAYGROUND_PROJECT,
  ASSESSMENT_MODES,
  GUIDED_LAB_STEPS,
} from '../src/data/fifoPlaygroundProject.js';
import {
  INDEPENDENT_STUDENT_RTL_FIXTURE,
  INDEPENDENT_STUDENT_TB_FIXTURE,
} from '../src/data/fifoAssessmentFixtures.js';
import { FIFO_MUTANTS } from '../src/data/fifoMutants.js';
import {
  evaluateCreditEligibility,
  computeDvCompetencyBreakdown,
  DV_COMPETENCY_DIMENSIONS,
  VERIFICATION_RUBRIC_WEIGHTS,
} from '../src/utils/dvCompetencyRubric.js';
import {
  PROFILE_SCHEMA_VERSION,
  PROFILE_KEY,
  readLearningProfile,
  recordPlaygroundVerification,
  createLearningBackup,
  restoreLearningBackup,
} from '../src/utils/learningProfileStorage.js';
import {
  evaluateStudentTbOnGolden,
  classifyMutantOutcome,
  computeMutationMetrics,
} from '../../scripts/lib/mutationEngine.mjs';
import {
  executeIsolatedSimulation,
  ISOLATION_CAPABILITIES,
  RUNNER_LIMITS,
  hashTextCanonical,
} from '../../scripts/local-sim-runner.mjs';

function makeMemoryStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
  };
}

// ---------------------------------------------------------------------------
// 1. M3.1-01: Assessment Modes & Guided Lab Steps
// ---------------------------------------------------------------------------
{
  assert.equal(ASSESSMENT_MODES.length, 4);
  assert.deepEqual(
    ASSESSMENT_MODES.map(m => m.id),
    ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge']
  );
  assert.equal(ASSESSMENT_MODES[0].eligibleForProjectCredit, false);
  assert.equal(ASSESSMENT_MODES[1].eligibleForProjectCredit, false);
  assert.equal(ASSESSMENT_MODES[2].eligibleForProjectCredit, true);
  assert.equal(ASSESSMENT_MODES[3].eligibleForProjectCredit, true);
  assert.ok(GUIDED_LAB_STEPS.length >= 4);
}

// ---------------------------------------------------------------------------
// 2. M3.1-02: Student Achievement Protection Negative Tests
// ---------------------------------------------------------------------------
{
  const basePass = {
    runId: 'run-protect-1',
    compiled: true,
    exitCode: 0,
    simulator: 'icarus',
    sourceHash: 'a'.repeat(64),
    verificationStatus: 'PASS',
    evidenceProvenance: 'Local Simulation Verified',
    submissionQualification: { qualified: true, status: 'QUALIFIED', code: 'INDEPENDENT_RTL_QUALIFIED' },
  };

  // Default Golden RTL + Default Starter TB => Demo Execution Only (NO Project Credit!)
  assert.equal(
    evaluateCreditEligibility({ ...basePass, assessmentMode: 'demonstration', isDefaultGoldenRtl: true, isDefaultStarterTb: true }).creditGranted,
    false
  );
  assert.equal(
    evaluateCreditEligibility({ ...basePass, assessmentMode: 'rtl-challenge', isDefaultGoldenRtl: true }).classification,
    'DEMO_EXECUTION_ONLY'
  );
  // Reference Solution Loaded => No Independent Project Credit
  assert.equal(
    evaluateCreditEligibility({ ...basePass, assessmentMode: 'rtl-challenge', isDefaultGoldenRtl: false }, { referenceSolutionLoaded: true }).classification,
    'REFERENCE_SOLUTION_NO_CREDIT'
  );
  // Compile Only => No Simulation Credit
  assert.equal(
    evaluateCreditEligibility({ ...basePass, assessmentMode: 'rtl-challenge', mode: 'compile' }).classification,
    'COMPILE_ONLY_NO_CREDIT'
  );
  // Demo NOT_RUN => No Credit
  assert.equal(
    evaluateCreditEligibility({ runId: 'r2', assessmentMode: 'demonstration', verificationStatus: 'NOT_RUN' }).creditGranted,
    false
  );
  // Simulation FAIL => No Completion Credit
  assert.equal(
    evaluateCreditEligibility({ runId: 'r3', assessmentMode: 'rtl-challenge', verificationStatus: 'FAIL', evidenceProvenance: 'Local Simulation Verified' }).creditGranted,
    false
  );
  // Genuine student RTL in rtl-challenge => Credit Granted!
  assert.equal(
    evaluateCreditEligibility({
      ...basePass,
      assessmentMode: 'rtl-challenge',
      compiled: true,
      exitCode: 0,
      simulator: 'icarus',
      sourceHash: 'a'.repeat(64),
      isDefaultGoldenRtl: false,
      submissionQualification: { qualified: true, status: 'QUALIFIED', code: 'INDEPENDENT_RTL_QUALIFIED' },
    }).creditGranted,
    true
  );
}

// ---------------------------------------------------------------------------
// 3. M3.1-03 & M3.1-04: 12 FIFO Mutants Metadata & Mutation Engine Negative Tests
// ---------------------------------------------------------------------------
{
  assert.equal(FIFO_MUTANTS.length, 12, 'Must define exactly 12 FIFO mutants');
  const reqFields = [
    'mutationId', 'description', 'affectedRequirement', 'expectedDetection',
    'referenceTest', 'severity', 'activationCondition', 'detectionEvidence', 'code',
  ];
  for (const m of FIFO_MUTANTS) {
    for (const f of reqFields) {
      assert.ok(typeof m[f] === 'string' && m[f].length > 0, `Mutant ${m.mutationId} missing ${f}`);
    }
  }

  // Anti-inflation: Compile Error & Timeout on a mutant MUST NEVER be counted as DETECTED!
  const cErr = classifyMutantOutcome(FIFO_MUTANTS[0], { compiled: false, verificationStatus: 'COMPILE_ERROR' });
  assert.equal(cErr.classification, 'COMPILE_ERROR');
  assert.equal(cErr.detected, false);

  const tOut = classifyMutantOutcome(FIFO_MUTANTS[1], { compiled: true, timedOut: true, verificationStatus: 'TIMEOUT' });
  assert.equal(tOut.classification, 'TIMEOUT');
  assert.equal(tOut.detected, false);

  // RED LINE (M3.1-03): Golden DUT FAIL MUST fail Verification Challenge even if 100% mutants are caught!
  const fakeGoldenFail = evaluateStudentTbOnGolden({ compiled: true, exitCode: 1, logs: 'FAIL: false positive on golden' });
  assert.equal(fakeGoldenFail.passed, false);
  const allDetected = FIFO_MUTANTS.map(m => ({ mutationId: m.mutationId, category: m.category, classification: 'DETECTED', detected: true }));
  const badVerif = computeMutationMetrics(fakeGoldenFail, allDetected);
  assert.equal(badVerif.passed, false, 'Golden DUT FAIL MUST NEVER pass Verification Challenge');
  assert.equal(badVerif.falsePositiveRate, 100);
  assert.equal(badVerif.normalizedScore, 0);

  // Verify rubric weights sum to 100%
  const weightSum = Object.values(VERIFICATION_RUBRIC_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.equal(weightSum, 100);
}

// ---------------------------------------------------------------------------
// 4. M3.1-05: Real Execution Evidence Integrity (RTL Challenge & Verification Challenge)
// ---------------------------------------------------------------------------
{
  const studentRtl = INDEPENDENT_STUDENT_RTL_FIXTURE;
  const rtlRes = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    assessmentMode: 'rtl-challenge',
    gradeWithReference: true,
    files: {
      'sync_fifo.sv': studentRtl,
      'tb_sync_fifo.sv': FIFO_PLAYGROUND_PROJECT.defaultFiles['tb_sync_fifo.sv'],
    },
  });
  assert.equal(rtlRes.verificationStatus, 'PASS');
  assert.equal(rtlRes.submittedRtlHash, hashTextCanonical(studentRtl));
  assert.equal(rtlRes.executedRtlHash, hashTextCanonical(studentRtl));
  assert.equal(rtlRes.submittedTbHash, hashTextCanonical(FIFO_PLAYGROUND_PROJECT.defaultFiles['tb_sync_fifo.sv']));
  assert.equal(rtlRes.executedTbHash, rtlRes.referenceGraderHash, 'RTL Challenge executedTbHash must equal referenceGraderHash');
  assert.notEqual(rtlRes.submittedTbHash, rtlRes.executedTbHash, 'Submitted TB hash and Reference Grader TB hash must be distinct');
  assert.ok(rtlRes.workspaceManifestHash && rtlRes.executionManifest['tb_sync_fifo_grader.sv']);
  assert.equal(rtlRes.isDefaultGoldenRtl, false);

  // Verification Challenge: Independent Student TB MUST NOT be replaced! (full 12/12 mandatory mutants!)
  const studentTb = INDEPENDENT_STUDENT_TB_FIXTURE;
  const verRes = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    assessmentMode: 'verification-challenge',
    topModule: 'tb_sync_fifo',
    files: {
      'sync_fifo.sv': FIFO_PLAYGROUND_PROJECT.defaultFiles['sync_fifo.sv'],
      'tb_sync_fifo.sv': studentTb,
    },
  });
  assert.equal(verRes.verificationStatus, 'PASS');
  assert.equal(verRes.referenceGraderHash, null, 'Verification Challenge MUST NOT replace student TB with reference grader');
  assert.equal(verRes.executedTbHash, hashTextCanonical(studentTb), 'Verification Challenge MUST execute the exact submitted student TB');
  assert.equal(verRes.mutationReport.goldenDutPassRate, 100);
  assert.equal(verRes.mutationReport.executionCompleteness, 100);
  assert.equal(verRes.mutationReport.mutationScore, 100);
  assert.equal(verRes.mutationReport.rubric.functionalCoverage.status, 'Not Assessed', 'Icarus lacks covergroup -> must be Not Assessed');
}

// ---------------------------------------------------------------------------
// 5. M3.1-05 & M3.1-07: Schema v5 Migration, Backup/Recovery & Runner Isolation Metadata
// ---------------------------------------------------------------------------
{
  assert.equal(PROFILE_SCHEMA_VERSION, 5);
  assert.equal(ISOLATION_CAPABILITIES.productionSandboxReady, false, 'Local runner MUST NOT claim Production Sandbox Ready without OS isolation');
  assert.equal(ISOLATION_CAPABILITIES.osLevelIsolation, 'NOT_ENABLED_LOCAL_DEV');
  assert.equal(RUNNER_LIMITS.host, '127.0.0.1');
  assert.ok(RUNNER_LIMITS.maxConcurrentJobs >= 1 && RUNNER_LIMITS.maxQueuedJobs >= 1);

  const storage = makeMemoryStorage();
  storage.setItem(PROFILE_KEY, JSON.stringify({
    schemaVersion: 4,
    activeLearningPath: 'digital-design-foundation',
    bootcampTrack: 'standard',
    labExecutions: { 'fnd-ch1': { status: 'PASS', simulator: 'Icarus 12.0', provenance: 'Local Simulation Verified' } },
    projectEvidence: {},
    playgroundRuns: [],
  }));
  const migrated = readLearningProfile(storage);
  assert.equal(migrated.schemaVersion, 5);
  assert.ok(migrated.migratedFromV4At);

  // Backup + Demo run (no credit) + Restore
  createLearningBackup(storage, 'm3.1-test');
  const demoRec = recordPlaygroundVerification(storage, 'sync-fifo-v1', {
    runId: 'demo-run-1',
    assessmentMode: 'demonstration',
    isDefaultGoldenRtl: true,
    verificationStatus: 'PASS',
    evidenceProvenance: 'Local Simulation Verified',
  });
  assert.equal(demoRec.promoted, false, 'Demonstration mode MUST NOT grant Project Completion Credit');
  assert.equal(readLearningProfile(storage).projectEvidence['sync-fifo-v1'], undefined);

  const restored = restoreLearningBackup(storage);
  assert.equal(restored.restored, true);
  assert.equal(readLearningProfile(storage).labExecutions['fnd-ch1'].status, 'PASS');
}

// ---------------------------------------------------------------------------
// 6. M3.1-08: 8-Dimension DV Competency Breakdown (Not Assessed Guard)
// ---------------------------------------------------------------------------
{
  const breakdown = computeDvCompetencyBreakdown({
    playgroundRuns: [],
    bugHuntSolved: {},
    protocolsMastered: {},
    labExecutions: {},
  });
  assert.equal(breakdown.length, DV_COMPETENCY_DIMENSIONS.length);
  const cov = breakdown.find(d => d.dimension === 'Coverage Analysis');
  assert.equal(cov.status, 'Not Assessed');
  assert.equal(cov.score, null, 'Unsupported Coverage Analysis must be null (Not Assessed), NEVER 100');
}

console.log('M3.1 Assessment, Mutation Engine (12 mutants), Evidence Integrity, Schema v5, Isolation & DV Competency tests PASSED.');
