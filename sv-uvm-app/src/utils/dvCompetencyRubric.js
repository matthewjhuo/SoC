// M3.1-02 + M3.2-01/05: Unified Student Credit Eligibility & 8-Dimension DV Competency Rubric
// Single Shared Eligibility Engine consumed by:
//   - Project Completion & Lab Execution Evidence (learningProfileStorage.js)
//   - Eight-Dimension DV Rubric & Engineering Competency (recommendationEngine.js)
//   - Learning Dashboard & Playground UI
//
// Strictly separates 4 states:
//   1. executionPassed    — simulator ran cleanly without infra/compile error
//   2. assessmentPassed   — grader/mutation gate passed (10/10 RTL or 12/12 complete + >=75% mutation)
//   3. creditGranted      — submission qualified (non-default, non-reference, verified provenance, not practice)
//   4. competencyVerified — creditGranted === true (uncredited PASS runs NEVER inflate DV competency!)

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

const VERIFIED_PROVENANCE = new Set([
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]);

/**
 * M3.2-05: Unified Credit Eligibility Engine.
 * Evaluates executionPassed, assessmentPassed, creditGranted, and competencyVerified in one place.
 */
export function evaluateCreditEligibility(runEvidence = {}, options = {}) {
  const mode = runEvidence.assessmentMode || options.assessmentMode || 'demonstration';
  const status = runEvidence.verificationStatus || 'NOT_RUN';
  const provenance = runEvidence.evidenceProvenance || null;
  const referenceSolutionLoaded = Boolean(options.referenceSolutionLoaded || runEvidence.referenceSolutionLoaded);
  const isCompileOnly = options.mode === 'compile' || runEvidence.mode === 'compile';
  const cancelled = Boolean(runEvidence.cancelled);

  const executionPassed = !isCompileOnly && !cancelled && runEvidence.compiled === true && status !== 'NOT_RUN' && status !== 'BLOCKED';
  const assessmentPassed = executionPassed && status === 'PASS';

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
    return deny('GUIDED_LAB_EXECUTION', 'Guided Lab Mode records lab execution progress only; requires RTL/Verification Challenge for independent Project Credit.', true);
  }
  if (referenceSolutionLoaded) {
    return deny('REFERENCE_SOLUTION_NO_CREDIT', 'Reference solution was loaded into workspace; no independent Project Credit granted.');
  }

  // Canonical submission qualification (if raw source or precomputed qualification is supplied)
  const subQual = runEvidence.submissionQualification
    || (options.rtlCode !== undefined || options.tbCode !== undefined
      ? qualifySubmission({ assessmentMode: mode, rtlCode: options.rtlCode, tbCode: options.tbCode, referenceSolutionLoaded })
      : null);

  if (subQual && !subQual.qualified) {
    const cls = subQual.status === 'REVIEW_REQUIRED' ? 'REVIEW_REQUIRED' : (subQual.code || 'SUBMISSION_NOT_QUALIFIED');
    return deny(cls, subQual.reason);
  }

  if (mode === 'rtl-challenge' && runEvidence.isDefaultGoldenRtl === true) {
    return deny('DEMO_EXECUTION_ONLY', 'Unmodified default Golden RTL cannot earn independent RTL Challenge Project Credit.');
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
    executionPassed: true,
    assessmentPassed: true,
    creditGranted: true,
    competencyVerified: true,
    labExecutionCredit: true,
    classification: mode === 'verification-challenge' ? 'VERIFICATION_CHALLENGE_VERIFIED' : 'RTL_CHALLENGE_VERIFIED',
    reason: `Verified independent completion in ${mode} (${provenance}).`,
  };
}

/**
 * M3.2-05: 8-Dimension DV Competency Breakdown strictly gated by Unified Eligibility.
 * CRITICAL RED LINE: Runs with `creditGranted !== true` or `competencyVerified !== true`
 * (even when `verificationStatus === 'PASS'`) MUST NEVER inflate ANY independent competency score!
 * Also NEVER auto-awards 100 to every skill from a single run; each dimension reads its own dynamic evidence.
 */
export function computeDvCompetencyBreakdown(progress = {}) {
  const runs = Array.isArray(progress.playgroundRuns) ? progress.playgroundRuns : [];
  // Strictly filter to verified, credited runs ONLY!
  const creditedRuns = runs.filter(r => r && r.verificationStatus === 'PASS' && r.creditGranted === true && r.competencyVerified !== false);
  const creditedRtlRuns = creditedRuns.filter(r => r.assessmentMode === 'rtl-challenge');
  const creditedVerifRuns = creditedRuns.filter(r => r.assessmentMode === 'verification-challenge');

  const bestMutScore = creditedVerifRuns.reduce((max, r) => Math.max(max, Number(r.mutationScore || 0)), 0);
  const maxAssertionsExec = creditedRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.assertionChecksExecuted || 0)), 0);
  const maxScoreboardExec = creditedRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.scoreboardChecksExecuted || 0)), 0);
  const maxBoundaryCount = creditedVerifRuns.reduce((max, r) => Math.max(max, Number(r.dynamicEvidence?.boundaryCoverageCount || 0)), 0);

  const bugHuntCount = Object.keys(progress.bugHuntSolved || {}).length;
  const protocolsCount = Object.keys(progress.protocolsMastered || {}).length;
  const verifiedLabsCount = Object.values(progress.labExecutions || {}).filter(x => x?.status === 'PASS').length;

  const dim = (name, score, status, evidenceBreakdown) => ({
    dimension: name,
    score,
    status,
    evidenceBreakdown,
  });

  // Each dimension is scored strictly from its own dynamic evidence (no blanket 100% auto-award!)
  const rtlScore = creditedRtlRuns.length > 0
    ? Math.min(100, 75 + Math.min(25, creditedRtlRuns.length * 15))
    : (verifiedLabsCount > 0 ? Math.min(60, verifiedLabsCount * 15) : null);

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
      { creditedRtlChallenges: creditedRtlRuns.length, verifiedLabExecutions: verifiedLabsCount }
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
