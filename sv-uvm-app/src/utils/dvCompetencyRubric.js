// M3.1-02 Student Achievement Protection & M3.1-08 8-Dimension DV Competency Rubric
// Guarantees:
//   - Unmodified Golden RTL / Starter TB, loaded Reference Solutions, Demo runs, Compile-only,
//     and FAIL runs NEVER earn independent Project Completion Credit.
//   - 8 independent DV competency dimensions with inspectable evidenceBreakdown.
//   - Unsupported / unassessed dimensions return status 'Not Assessed' (score: null) — NEVER 100%!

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
 * M3.1-02: Strict Student Achievement Credit Protection Gate.
 * Determines whether a Playground execution run is eligible for independent Project Completion Credit.
 */
export function evaluateCreditEligibility(runEvidence = {}, options = {}) {
  const mode = runEvidence.assessmentMode || options.assessmentMode || 'demonstration';
  const status = runEvidence.verificationStatus || 'NOT_RUN';
  const provenance = runEvidence.evidenceProvenance || null;
  const referenceSolutionLoaded = Boolean(options.referenceSolutionLoaded || runEvidence.referenceSolutionLoaded);
  const isCompileOnly = options.mode === 'compile' || runEvidence.mode === 'compile';

  if (isCompileOnly) {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'COMPILE_ONLY_NO_CREDIT',
      reason: 'Compile-only invocation does not execute simulation and grants zero simulation/project credit.',
    };
  }
  if (status === 'NOT_RUN' || status === 'BLOCKED') {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'DEMO_OR_BLOCKED_NO_CREDIT',
      reason: `Run status is ${status} (no verified live simulation executed); zero credit granted.`,
    };
  }
  if (status !== 'PASS') {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'SIMULATION_FAIL_NO_CREDIT',
      reason: `Simulation did not PASS (status=${status}); zero completion credit granted.`,
    };
  }
  if (!VERIFIED_PROVENANCE.has(provenance)) {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'UNVERIFIED_PROVENANCE_NO_CREDIT',
      reason: 'Missing verified simulator provenance tier.',
    };
  }
  if (mode === 'demonstration') {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'DEMO_EXECUTION_ONLY',
      reason: 'Demonstration Mode records example execution only and NEVER grants independent Project Completion.',
    };
  }
  if (mode === 'guided-lab') {
    return {
      creditGranted: false,
      labExecutionCredit: true,
      classification: 'GUIDED_LAB_EXECUTION',
      reason: 'Guided Lab Mode records lab execution progress but requires RTL/Verification Challenge for independent Project Credit.',
    };
  }
  if (referenceSolutionLoaded) {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'REFERENCE_SOLUTION_NO_CREDIT',
      reason: 'Reference solution was loaded into the workspace; no independent Project Credit granted.',
    };
  }
  if (mode === 'rtl-challenge' && runEvidence.isDefaultGoldenRtl === true) {
    return {
      creditGranted: false,
      labExecutionCredit: false,
      classification: 'DEMO_EXECUTION_ONLY',
      reason: 'Unmodified default Golden RTL cannot earn independent RTL Challenge Project Credit.',
    };
  }
  if (mode === 'verification-challenge') {
    if (runEvidence.isDefaultStarterTb === true) {
      return {
        creditGranted: false,
        labExecutionCredit: false,
        classification: 'DEMO_EXECUTION_ONLY',
        reason: 'Unmodified default Starter Testbench cannot earn independent Verification Challenge Project Credit.',
      };
    }
    const mut = runEvidence.mutationReport;
    if (!mut || mut.goldenDutPassRate !== 100 || mut.passed !== true) {
      return {
        creditGranted: false,
        labExecutionCredit: false,
        classification: 'MUTATION_GATE_NOT_MET',
        reason: 'Verification Challenge requires 100% Golden DUT pass rate and meeting Mutation Score threshold.',
      };
    }
  }

  return {
    creditGranted: true,
    labExecutionCredit: true,
    classification: mode === 'verification-challenge' ? 'VERIFICATION_CHALLENGE_VERIFIED' : 'RTL_CHALLENGE_VERIFIED',
    reason: `Verified independent completion in ${mode} (${provenance}).`,
  };
}

/**
 * M3.1-08: Compute 8 independent DV competency dimensions with inspectable evidenceBreakdown.
 * Dimensions without tool support or executed evidence return `status: 'Not Assessed', score: null`.
 */
export function computeDvCompetencyBreakdown(progress = {}) {
  const runs = Array.isArray(progress.playgroundRuns) ? progress.playgroundRuns : [];
  const rtlPasses = runs.filter(r => r.assessmentMode === 'rtl-challenge' && r.verificationStatus === 'PASS' && r.creditGranted);
  const verifRuns = runs.filter(r => r.assessmentMode === 'verification-challenge');
  const verifPasses = verifRuns.filter(r => r.verificationStatus === 'PASS');
  const bestMutScore = verifRuns.reduce((max, r) => Math.max(max, Number(r.mutationScore || 0)), 0);
  const bugHuntCount = Object.keys(progress.bugHuntSolved || {}).length;
  const protocolsCount = Object.keys(progress.protocolsMastered || {}).length;
  const verifiedLabsCount = Object.values(progress.labExecutions || {}).filter(x => x?.status === 'PASS').length;

  const dim = (name, score, status, evidenceBreakdown) => ({
    dimension: name,
    score,
    status,
    evidenceBreakdown,
  });

  return [
    dim(
      'RTL Design',
      rtlPasses.length > 0 ? 100 : (verifiedLabsCount > 0 ? Math.min(70, verifiedLabsCount * 15) : null),
      rtlPasses.length > 0 || verifiedLabsCount > 0 ? 'Assessed' : 'Not Assessed',
      { verifiedRtlChallenges: rtlPasses.length, verifiedLabExecutions: verifiedLabsCount }
    ),
    dim(
      'Testbench Development',
      verifPasses.length > 0 ? 100 : (verifRuns.length > 0 ? 35 : null),
      verifRuns.length > 0 ? 'Assessed' : 'Not Assessed',
      { verificationChallengeRuns: verifRuns.length, passedRuns: verifPasses.length }
    ),
    dim(
      'Assertion Development',
      verifPasses.length > 0 ? Math.min(100, verifPasses.length * 100) : null,
      verifPasses.length > 0 ? 'Assessed' : 'Not Assessed',
      { verifiedAssertionRuns: verifPasses.length, note: 'Concurrent SVA cover/assert requires full IEEE 1800 simulator; immediate assertions assessed in Icarus/Verilator.' }
    ),
    dim(
      'Scoreboard Design',
      rtlPasses.length > 0 || verifPasses.length > 0 ? Math.min(100, (rtlPasses.length + verifPasses.length) * 50) : null,
      rtlPasses.length > 0 || verifPasses.length > 0 ? 'Assessed' : 'Not Assessed',
      { referenceScoreboardPasses: rtlPasses.length, studentTbPasses: verifPasses.length }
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
      { reason: 'Icarus Verilog 12.0 does not support IEEE 1800 covergroups; honestly reported as Not Assessed rather than awarding unearned points.' }
    ),
    dim(
      'Mutation Detection',
      verifRuns.length > 0 ? Math.round(bestMutScore) : null,
      verifRuns.length > 0 ? 'Assessed' : 'Not Assessed',
      { bestMutationScore: bestMutScore, verificationRuns: verifRuns.length }
    ),
  ];
}
