// M3.1-02 + M3.2-01/05 + M3.2.1 P0-01/P0-02:
// Unified Fail-Closed Student Credit Eligibility & 8-Dimension DV Competency Rubric.
//
// Strictly separates 4 states:
//   1. executionPassed    — compiled === true, exitCode === 0, not cancelled/timedOut, live simulator ran
//   2. assessmentPassed   — executionPassed && verificationStatus === 'PASS' && consistent grade evidence
//   3. creditGranted      — assessmentPassed && verified provenance && valid Challenge mode &&
//                           explicit submission qualification === QUALIFIED && complete assessment
//   4. competencyVerified — creditGranted === true (Guided Lab & uncredited PASS NEVER inflate DV competency!)

import { qualifySubmission } from './submissionQualification.js';

export const DV_COMPETENCY_DIMENSIONS = Object.freeze([
  'RTL Design',
  'Testbench Development',
  'Assertion Development',
  'Scoreboard Design',
  'Protocol Verification',
  'Debugging',
  'Coverage Analysis',
  'Mutation Detection',
]);

export const VERIFICATION_RUBRIC_WEIGHTS = Object.freeze({
  goldenDutCorrectness: 20,
  mutationDetection: 35,
  functionalCoverage: 15,
  assertionQuality: 15,
  boundaryTesting: 10,
  reproducibility: 5,
});

const VALID_ASSESSMENT_MODES = new Set([
  'demonstration',
  'guided-lab',
  'rtl-challenge',
  'verification-challenge',
]);

const VERIFIED_PROVENANCE = new Set([
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]);

/**
 * M3.2.1 P0-02: Fail-Closed Unified Credit Eligibility Engine.
 * NEVER unconditionally overwrites executionPassed/assessmentPassed, and rejects:
 *   - compiled !== true (false or missing)
 *   - unknown assessmentMode
 *   - missing required execution evidence (runId, simulator, sourceHash/submittedRtlHash, exitCode)
 *   - contradictory execution vs grading evidence (exitCode !== 0 with PASS, grade.passed === false, timedOut)
 *   - missing Submission Qualification in Challenge modes
 *   - incomplete Assessment (missing RTL scenarios or incomplete 12-mutant Verification Challenge)
 */
export function evaluateCreditEligibility(runEvidence = {}, options = {}) {
  if (!runEvidence || typeof runEvidence !== 'object' || Array.isArray(runEvidence)) {
    return {
      executionPassed: false,
      assessmentPassed: false,
      creditGranted: false,
      competencyVerified: false,
      labExecutionCredit: false,
      classification: 'MISSING_EXECUTION_EVIDENCE',
      reason: 'Missing or invalid runEvidence object.',
    };
  }

  const mode = runEvidence.assessmentMode ?? options.assessmentMode ?? null;
  const status = runEvidence.verificationStatus || 'NOT_RUN';
  const provenance = runEvidence.evidenceProvenance || null;
  const referenceSolutionLoaded = Boolean(options.referenceSolutionLoaded || runEvidence.referenceSolutionLoaded);
  const isCompileOnly = options.mode === 'compile' || runEvidence.mode === 'compile';
  const cancelled = Boolean(runEvidence.cancelled);
  const timedOut = Boolean(runEvidence.timedOut);
  const compiledExplicitTrue = runEvidence.compiled === true;
  const hasRunId = typeof runEvidence.runId === 'string' && runEvidence.runId.trim().length > 0;
  const hasSimulator = typeof runEvidence.simulator === 'string' && runEvidence.simulator.trim().length > 0 && !/^none/i.test(runEvidence.simulator);
  const hasSourceHash = typeof (runEvidence.submittedRtlHash || runEvidence.sourceHash) === 'string'
    && (runEvidence.submittedRtlHash || runEvidence.sourceHash).trim().length >= 8;
  const hasValidExitZero = runEvidence.exitCode === 0;
  const gradeContradiction = Boolean(
    runEvidence.grade
    && (
      runEvidence.grade.passed === false
      || (runEvidence.grade.verificationStatus && runEvidence.grade.verificationStatus !== status)
    )
  );

  // Strictly computed booleans — NEVER unconditionally overwritten!
  const executionPassed = !isCompileOnly
    && !cancelled
    && !timedOut
    && compiledExplicitTrue
    && hasRunId
    && hasSimulator
    && hasSourceHash
    && hasValidExitZero
    && status !== 'NOT_RUN'
    && status !== 'BLOCKED';

  const assessmentPassed = executionPassed && status === 'PASS' && !gradeContradiction;

  const deny = (classification, reason, labExecutionCredit = false) => ({
    executionPassed,
    assessmentPassed,
    creditGranted: false,
    competencyVerified: false,
    labExecutionCredit,
    classification,
    reason,
  });

  if (cancelled) {
    return deny('CANCELLED_NO_CREDIT', 'Simulation was cancelled before completion; zero credit granted.');
  }
  if (isCompileOnly) {
    return deny('COMPILE_ONLY_NO_CREDIT', 'Compile-only invocation does not execute simulation and grants zero credit.');
  }
  if (status === 'NOT_RUN' || status === 'BLOCKED') {
    return deny('DEMO_OR_BLOCKED_NO_CREDIT', `Run status is ${status} (no verified live simulation executed); zero credit granted.`);
  }
  if (!mode || !VALID_ASSESSMENT_MODES.has(mode)) {
    return deny('UNKNOWN_ASSESSMENT_MODE', `Unknown or missing assessmentMode: ${String(mode)}.`);
  }
  if (!compiledExplicitTrue) {
    return deny('NOT_COMPILED_NO_CREDIT', 'Compilation evidence is false or missing (compiled !== true); fail-closed.');
  }
  if (timedOut) {
    return deny('TIMEOUT_NO_CREDIT', 'Simulation timed out; cannot grant credit.');
  }
  if (!hasRunId || !hasSimulator || !hasSourceHash) {
    return deny('MISSING_EXECUTION_EVIDENCE', 'Missing required execution evidence (runId, simulator, or source hash).');
  }
  if (status === 'PASS' && (!hasValidExitZero || gradeContradiction)) {
    return deny('CONTRADICTORY_EXECUTION_EVIDENCE', 'Contradiction between verificationStatus=PASS and exitCode/grade evidence; fail-closed.');
  }
  if (status !== 'PASS') {
    return deny('SIMULATION_FAIL_NO_CREDIT', `Simulation did not PASS (status=${status}); zero completion credit granted.`);
  }
  if (!VERIFIED_PROVENANCE.has(provenance)) {
    return deny('UNVERIFIED_PROVENANCE_NO_CREDIT', 'Missing verified simulator provenance tier.');
  }
  if (mode === 'demonstration') {
    return deny('DEMO_EXECUTION_ONLY', 'Demonstration Mode records example execution only and NEVER grants independent Project Credit.');
  }
  if (mode === 'guided-lab') {
    // P0-01: Guided Lab may record Lab Execution Progress, NEVER Project Credit or independent DV Competency!
    return deny(
      'GUIDED_LAB_EXECUTION',
      'Guided Lab Mode records lab execution progress only and NEVER increases independent DV Competency or Project Credit.',
      true
    );
  }
  if (referenceSolutionLoaded) {
    return deny('REFERENCE_SOLUTION_NO_CREDIT', 'Reference solution was loaded into workspace; no independent Project Credit granted.');
  }

  // Fail-closed Submission Qualification requirement for Challenge modes!
  const subQual = runEvidence.submissionQualification
    || (options.rtlCode !== undefined || options.tbCode !== undefined
      ? qualifySubmission({ assessmentMode: mode, rtlCode: options.rtlCode, tbCode: options.tbCode, referenceSolutionLoaded })
      : null);

  if (!subQual || typeof subQual !== 'object') {
    return deny('MISSING_SUBMISSION_QUALIFICATION', 'Challenge credit requires explicit Submission Qualification evidence; fail-closed.');
  }
  if (subQual.qualified !== true) {
    const cls = subQual.status === 'REVIEW_REQUIRED' ? 'REVIEW_REQUIRED' : (subQual.code || 'SUBMISSION_NOT_QUALIFIED');
    return deny(cls, subQual.reason || 'Submission did not pass canonical independence qualification.');
  }

  if (mode === 'rtl-challenge') {
    if (runEvidence.isDefaultGoldenRtl === true) {
      return deny('DEMO_EXECUTION_ONLY', 'Unmodified default Golden RTL cannot earn independent RTL Challenge Project Credit.');
    }
    if (runEvidence.grade) {
      const missingSc = Array.isArray(runEvidence.grade.missingScenarios) ? runEvidence.grade.missingScenarios : [];
      if (missingSc.length > 0 || runEvidence.grade.passed !== true) {
        return deny('INCOMPLETE_ASSESSMENT', `RTL Challenge incomplete (missing scenarios: ${missingSc.join(', ') || 'grade failed'}).`);
      }
    }
    if ('referenceGraderHash' in runEvidence && !runEvidence.referenceGraderHash) {
      return deny('INCOMPLETE_ASSESSMENT', 'RTL Challenge requires trusted reference grader execution evidence (referenceGraderHash).');
    }
  }

  if (mode === 'verification-challenge') {
    if (runEvidence.isDefaultStarterTb === true) {
      return deny('DEMO_EXECUTION_ONLY', 'Unmodified default Starter Testbench cannot earn independent Verification Challenge Project Credit.');
    }
    const mut = runEvidence.mutationReport;
    if (
      !mut
      || mut.practiceMode === true
      || mut.goldenDutPassRate !== 100
      || mut.executionCompleteness !== 100
      || (mut.missingMutants && mut.missingMutants.length > 0)
      || (mut.duplicateMutants && mut.duplicateMutants.length > 0)
      || (mut.unexpectedMutants && mut.unexpectedMutants.length > 0)
      || (mut.infrastructureErrors && mut.infrastructureErrors.length > 0)
      || mut.passed !== true
    ) {
      return deny(
        mut?.practiceMode ? 'PRACTICE_ONLY_NO_CREDIT' : 'MUTATION_COMPLETENESS_OR_SCORE_NOT_MET',
        mut?.reason || 'Verification Challenge requires 100% Golden DUT pass, 100% mutant completeness (12/12), and >=75% Mutation Score.'
      );
    }
  }

  return {
    executionPassed,
    assessmentPassed,
    creditGranted: true,
    competencyVerified: true,
    labExecutionCredit: true,
    classification: mode === 'verification-challenge' ? 'VERIFICATION_CHALLENGE_VERIFIED' : 'RTL_CHALLENGE_VERIFIED',
    reason: `Verified independent completion in ${mode} (${provenance}).`,
  };
}

/**
 * M3.2-05 + M3.2.1 P0-01: 8-Dimension DV Competency Breakdown strictly gated by Unified Eligibility.
 * CRITICAL RED LINES:
 *   1. Guided Lab records (`evidenceType === 'playground-guided-lab'`, `assessmentMode === 'guided-lab'`,
 *      or `creditGranted === false` / `competencyVerified === false`) NEVER increase independent RTL Design
 *      or any other DV competency dimension!
 *   2. Uncredited PASS runs (`creditGranted !== true` or `competencyVerified !== true`) NEVER inflate competency!
 */
export function computeDvCompetencyBreakdown(progress = {}) {
  const runs = Array.isArray(progress.playgroundRuns) ? progress.playgroundRuns : [];
  const creditedRuns = runs.filter(r => r && r.verificationStatus === 'PASS' && r.creditGranted === true && r.competencyVerified === true);
  const creditedRtlRuns = creditedRuns.filter(r => r.assessmentMode === 'rtl-challenge');
  const creditedVerifRuns = creditedRuns.filter(r => r.assessmentMode === 'verification-challenge');

  const bestMutScore = creditedVerifRuns.reduce((max, r) => Math.max(max, Number(r.mutationScore || 0)), 0);
  const maxAssertionsExec = creditedRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.assertionChecksExecuted || 0)), 0);
  const maxScoreboardExec = creditedRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.scoreboardChecksExecuted || 0)), 0);
  const maxBoundaryCount = creditedVerifRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.boundaryCoverageCount || 0)), 0);

  const bugHuntCount = Object.keys(progress.bugHuntSolved || {}).length;
  const protocolsCount = Object.keys(progress.protocolsMastered || {}).length;

  // P0-01 FIX: Strictly exclude Guided Lab / uncredited lab execution entries from independent RTL Design competency!
  const allLabEntries = Object.values(progress.labExecutions || {});
  const guidedLabCount = allLabEntries.filter(
    x => x?.status === 'PASS' && (x.assessmentMode === 'guided-lab' || x.evidenceType === 'playground-guided-lab')
  ).length;
  const independentVerifiedLabsCount = allLabEntries.filter(x => {
    if (x?.status !== 'PASS') return false;
    if (x.assessmentMode === 'guided-lab' || x.evidenceType === 'playground-guided-lab') return false;
    if (x.assessmentMode === 'demonstration' || x.evidenceType === 'playground-demonstration') return false;
    if (x.creditGranted === false || x.competencyVerified === false) return false;
    return true;
  }).length;

  const dim = (name, score, status, evidenceBreakdown) => ({
    dimension: name,
    score,
    status,
    evidenceBreakdown,
  });

  const rtlScore = creditedRtlRuns.length > 0
    ? Math.min(100, 75 + Math.min(25, creditedRtlRuns.length * 15))
    : (independentVerifiedLabsCount > 0 ? Math.min(60, independentVerifiedLabsCount * 15) : null);

  const tbScore = creditedVerifRuns.length > 0
    ? Math.min(100, Math.round((bestMutScore * 0.6) + ((maxBoundaryCount / 5) * 40)))
    : null;

  const assertScore = maxAssertionsExec > 0
    ? Math.min(100, Math.round(Math.min(1, maxAssertionsExec / 100) * 100))
    : null;

  const sbScore = maxScoreboardExec > 0
    ? Math.min(100, Math.round(Math.min(1, maxScoreboardExec / 150) * 100))
    : null;

  return [
    dim(
      'RTL Design',
      rtlScore,
      rtlScore !== null ? 'Assessed' : 'Not Assessed',
      {
        creditedRtlChallenges: creditedRtlRuns.length,
        independentVerifiedLabs: independentVerifiedLabsCount,
        guidedLabsExcluded: guidedLabCount,
      }
    ),
    dim(
      'Testbench Development',
      tbScore,
      tbScore !== null ? 'Assessed' : 'Not Assessed',
      { creditedVerificationChallenges: creditedVerifRuns.length, bestMutationScore: bestMutScore, boundaryEventsObserved: maxBoundaryCount }
    ),
    dim(
      'Assertion Development',
      assertScore,
      assertScore !== null ? 'Assessed' : 'Not Assessed',
      { dynamicAssertionChecksExecuted: maxAssertionsExec, note: 'Scored strictly from dynamic assertion execution count in credited runs.' }
    ),
    dim(
      'Scoreboard Design',
      sbScore,
      sbScore !== null ? 'Assessed' : 'Not Assessed',
      { dynamicScoreboardChecksExecuted: maxScoreboardExec, note: 'Scored strictly from dynamic scoreboard comparison checks in credited runs.' }
    ),
    dim(
      'Protocol Verification',
      protocolsCount > 0 ? Math.min(100, Math.round((protocolsCount / 5) * 100)) : null,
      protocolsCount > 0 ? 'Assessed' : 'Not Assessed',
      { protocolsMastered: protocolsCount, note: 'Knowledge-level protocol mastery; RTL protocol bench execution tracked separately.' }
    ),
    dim(
      'Debugging',
      bugHuntCount > 0 ? Math.min(100, Math.round((bugHuntCount / 6) * 100)) : null,
      bugHuntCount > 0 ? 'Assessed' : 'Not Assessed',
      { bugHuntSolved: bugHuntCount }
    ),
    dim(
      'Coverage Analysis',
      null,
      'Not Assessed',
      { reason: 'Icarus Verilog 12.0 does not support IEEE 1800 covergroups; honestly reported as Not Assessed.' }
    ),
    dim(
      'Mutation Detection',
      creditedVerifRuns.length > 0 ? Math.round(bestMutScore) : null,
      creditedVerifRuns.length > 0 ? 'Assessed' : 'Not Assessed',
      { bestMutationScore: bestMutScore, creditedVerificationRuns: creditedVerifRuns.length }
    ),
  ];
}
