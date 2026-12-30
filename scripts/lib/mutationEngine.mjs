// M3.1-03/04 + M3.2-02/03/04: Mutation Completeness Gate, 10-State Runtime Failure Classification,
// and Dynamic Evidence-Based Rubric Engine.
//
// Strictly enforces:
//   - M3.2-02: Mandatory 12-Mutant Manifest (MUT-01..MUT-12). Official PASS requires:
//       Golden DUT PASS + Execution Completeness == 100% + Mutation Score >= 75% (9/12) +
//       0 missing + 0 duplicates + 0 unexpected + 0 infrastructure errors.
//   - M3.2-03: Non-zero exitCode alone (e.g. exitCode=2 "Unexpected simulator shutdown") is
//       SIMULATION_ERROR — NEVER DETECTED! Only traceable Checker/Scoreboard/Assertion functional
//       failure evidence qualifies as DETECTED.
//   - M3.2-04: Zero static keyword-count scoring. Rubric scores strictly from dynamic execution
//       evidence (assertion execution count, 5 boundary events, scoreboard checks, re-execution check).

export const MUTATION_ENGINE_VERSION = '2.0.0';

export const REQUIRED_MUTATION_IDS = Object.freeze([
  'MUT-01', 'MUT-02', 'MUT-03', 'MUT-04', 'MUT-05', 'MUT-06',
  'MUT-07', 'MUT-08', 'MUT-09', 'MUT-10', 'MUT-11', 'MUT-12',
]);

export const REQUIRED_BOUNDARY_EVENTS = Object.freeze([
  'EMPTY_READ',
  'FULL_WRITE',
  'SIMUL_RW',
  'PTR_WRAP',
  'RESET_TRAFFIC',
]);

export const MUTANT_CLASSIFICATIONS = Object.freeze([
  'DETECTED',
  'SURVIVING',
  'UNEXECUTED',
  'COMPILE_ERROR',
  'SIMULATION_ERROR',
  'INFRA_ERROR',
  'TIMEOUT',
  'RESOURCE_ERROR',
  'INVALID_TESTBENCH',
  'EQUIVALENT_REVIEW_REQUIRED',
]);

const INFRA_ERROR_PATTERNS = [
  /ECONNREFUSED|ENOENT|spawn\s+\S+\s+ENOENT/i,
  /Runner queue full|internal runner error/i,
];

const RESOURCE_ERROR_PATTERNS = [
  /out of memory|cannot allocate memory|OOM|SIGKILL|output truncated|exceeded.*limit/i,
];

const SIM_CRASH_PATTERNS = [
  /Unexpected simulator shutdown|segmentation fault|SIGSEGV|SIGABRT|internal error|core dumped|bus error|vvp.*aborted/i,
];

// Traceable functional verification failure markers ONLY (Checker / Scoreboard / Assertion / Reference Model)
const TRACEABLE_FUNCTIONAL_FAILURE_PATTERNS = [
  /\bCHECKER_FAIL:/,
  /\bSCOREBOARD_MISMATCH\b/,
  /\bAssertion failed\b/i,
  /\bUVM_ERROR\b/,
  /\bUVM_FATAL\b/,
  /\bERROR:\s*\[[A-Za-z0-9_]+\]/,
  /\bFAIL:\s*.+(?:mismatch|failed|error|overflow|underflow|defect|expected|got)/i,
];

/**
 * M3.2-04: Extract dynamic execution evidence from real simulator stdout/stderr (ZERO static text regex on source!).
 */
export function extractDynamicExecutionEvidence(logs = '') {
  const text = String(logs || '');
  const assertMatch = text.match(/(?:ASSERTIONS_PASSED|ASSERTION_CHECK_PASS):(\d+)/);
  const sbMatch = text.match(/SCOREBOARD_CHECKS:(\d+)/);
  const scenariosPassed = [...new Set(
    [...text.matchAll(/SCENARIO_PASS:([A-Za-z0-9_]+)/g)].map(m => m[1])
  )];
  const boundaryEventsObserved = [...new Set(
    [...text.matchAll(/BOUNDARY_EVENT:([A-Za-z0-9_]+)/g)].map(m => m[1])
  )].filter(ev => REQUIRED_BOUNDARY_EVENTS.includes(ev));

  return {
    assertionChecksExecuted: assertMatch ? Number(assertMatch[1]) : 0,
    scoreboardChecksExecuted: sbMatch ? Number(sbMatch[1]) : 0,
    scenariosPassed,
    boundaryEventsObserved,
    boundaryCoverageCount: boundaryEventsObserved.length,
    boundaryCoverageTotal: REQUIRED_BOUNDARY_EVENTS.length,
  };
}

/**
 * Evaluate whether a student testbench PASSED cleanly on the Golden DUT.
 */
export function evaluateStudentTbOnGolden(runResult) {
  if (!runResult || typeof runResult !== 'object') {
    return { passed: false, status: 'INVALID_TESTBENCH', reason: 'Missing Golden DUT execution evidence.', dynamicEvidence: extractDynamicExecutionEvidence('') };
  }
  if (!runResult.compiled) {
    return { passed: false, status: 'COMPILE_ERROR', reason: 'Student testbench failed to compile with Golden DUT.', dynamicEvidence: extractDynamicExecutionEvidence('') };
  }
  if (runResult.timedOut || runResult.verificationStatus === 'TIMEOUT') {
    return { passed: false, status: 'TIMEOUT', reason: 'Student testbench timed out on Golden DUT.', dynamicEvidence: extractDynamicExecutionEvidence(runResult.logs) };
  }
  const logs = String(runResult.logs || '');
  const dynamicEvidence = extractDynamicExecutionEvidence(logs);
  if (SIM_CRASH_PATTERNS.some(re => re.test(logs))) {
    return { passed: false, status: 'SIMULATION_ERROR', reason: 'Simulator crashed during Golden DUT execution.', dynamicEvidence };
  }
  const hasFuncFail = TRACEABLE_FUNCTIONAL_FAILURE_PATTERNS.some(re => re.test(logs)) || /\bFAIL:/i.test(logs);
  const hasPass = /\bPASS:/i.test(logs);
  if (runResult.exitCode !== 0 || hasFuncFail || !hasPass) {
    return {
      passed: false,
      status: 'FAIL',
      reason: hasFuncFail
        ? 'False positive: student testbench reported failure on Golden DUT.'
        : (!hasPass ? 'Student testbench did not emit traceable PASS: marker on Golden DUT.' : `Non-zero exitCode (${runResult.exitCode}) on Golden DUT.`),
      dynamicEvidence,
    };
  }
  return {
    passed: true,
    status: 'PASS',
    reason: 'Student testbench passed cleanly on Golden DUT (0% false positive).',
    dynamicEvidence,
  };
}

/**
 * M3.2-03: Strict 10-State Runtime Failure Classification for a single mutant run.
 * Non-zero exitCode alone NEVER equals DETECTED!
 */
export function classifyMutantOutcome(mutant, runResult) {
  const base = {
    mutationId: mutant?.mutationId || 'UNKNOWN',
    category: mutant?.category || 'unknown',
  };

  if (!runResult || runResult.verificationStatus === 'BLOCKED' || runResult.verificationStatus === 'NOT_RUN') {
    return { ...base, classification: 'UNEXECUTED', detected: false, reason: 'Runner unavailable or mutant not executed.' };
  }
  if (runResult.invalidTestbench) {
    return { ...base, classification: 'INVALID_TESTBENCH', detected: false, reason: 'Invalid student testbench.' };
  }
  if (runResult.equivalentReviewRequired) {
    return { ...base, classification: 'EQUIVALENT_REVIEW_REQUIRED', detected: false, reason: 'Suspected equivalent mutant; human review required.' };
  }

  const logs = String(runResult.logs || '');

  if (INFRA_ERROR_PATTERNS.some(re => re.test(logs)) || runResult.infraError) {
    return { ...base, classification: 'INFRA_ERROR', detected: false, reason: 'Runner infrastructure error — NOT counted as mutant detection.' };
  }
  if (RESOURCE_ERROR_PATTERNS.some(re => re.test(logs)) || runResult.resourceError) {
    return { ...base, classification: 'RESOURCE_ERROR', detected: false, reason: 'Resource limit exceeded — NOT counted as mutant detection.' };
  }
  if (!runResult.compiled || runResult.verificationStatus === 'COMPILE_ERROR') {
    return { ...base, classification: 'COMPILE_ERROR', detected: false, reason: 'Mutant failed to compile — excluded from detected count.' };
  }
  if (runResult.timedOut || runResult.verificationStatus === 'TIMEOUT') {
    return { ...base, classification: 'TIMEOUT', detected: false, reason: 'Simulation timed out — excluded from detected count.' };
  }
  if (SIM_CRASH_PATTERNS.some(re => re.test(logs))) {
    return { ...base, classification: 'SIMULATION_ERROR', detected: false, reason: 'Simulator crashed / unexpected shutdown — NOT counted as mutant detection.' };
  }

  // Traceable functional verification failure evidence REQUIRED for DETECTED!
  const matchedFunctional = TRACEABLE_FUNCTIONAL_FAILURE_PATTERNS.find(re => re.test(logs));
  if (matchedFunctional) {
    return {
      ...base,
      classification: 'DETECTED',
      detected: true,
      evidencePattern: matchedFunctional.source,
      reason: 'Mutant deterministically caught by traceable Checker / Scoreboard / Assertion failure.',
    };
  }

  // Non-zero exit code WITHOUT traceable functional checker/assertion evidence -> SIMULATION_ERROR (NEVER DETECTED!)
  if (runResult.exitCode !== 0 && runResult.exitCode !== null && runResult.exitCode !== undefined) {
    return {
      ...base,
      classification: 'SIMULATION_ERROR',
      detected: false,
      reason: `Non-zero exitCode (${runResult.exitCode}) without traceable checker/scoreboard/assertion failure evidence — classified as SIMULATION_ERROR (not DETECTED).`,
    };
  }

  return {
    ...base,
    classification: 'SURVIVING',
    detected: false,
    reason: 'Mutant survived (no traceable checker/scoreboard/assertion failure emitted).',
  };
}

const INFRA_OR_RUNTIME_ERROR_STATES = new Set([
  'COMPILE_ERROR',
  'SIMULATION_ERROR',
  'INFRA_ERROR',
  'TIMEOUT',
  'RESOURCE_ERROR',
  'INVALID_TESTBENCH',
]);

/**
 * M3.2-02 + M3.2-04: Mandatory Mutation Completeness Gate & Dynamic Evidence-Based Rubric.
 */
export function computeMutationMetrics(goldenEval, mutantOutcomes = [], options = {}) {
  const requiredIds = Array.isArray(options.requiredMutationIds) && options.requiredMutationIds.length > 0
    ? options.requiredMutationIds
    : REQUIRED_MUTATION_IDS;
  const requiredSet = new Set(requiredIds);
  const equivalentList = Array.isArray(options.equivalentMutants) ? options.equivalentMutants : [];
  const practiceMode = Boolean(options.practiceMode);

  // Deduplicate & audit required vs missing vs duplicate vs unexpected IDs
  const seenCounts = new Map();
  const duplicateMutants = [];
  const unexpectedMutants = [];
  const uniqueRequiredOutcomes = [];

  for (const m of (Array.isArray(mutantOutcomes) ? mutantOutcomes : [])) {
    const id = m?.mutationId;
    if (!id) continue;
    const prev = seenCounts.get(id) || 0;
    seenCounts.set(id, prev + 1);
    if (prev >= 1) {
      if (!duplicateMutants.includes(id)) duplicateMutants.push(id);
      continue;
    }
    if (!requiredSet.has(id)) {
      unexpectedMutants.push(id);
      continue;
    }
    uniqueRequiredOutcomes.push(m);
  }

  const missingMutants = requiredIds.filter(id => !seenCounts.has(id));
  const detectedMutants = uniqueRequiredOutcomes.filter(m => m.classification === 'DETECTED');
  const survivingMutants = uniqueRequiredOutcomes.filter(m => m.classification === 'SURVIVING');
  const unexecutedMutants = uniqueRequiredOutcomes.filter(m => m.classification === 'UNEXECUTED');
  const equivalentReviewMutants = uniqueRequiredOutcomes.filter(m => m.classification === 'EQUIVALENT_REVIEW_REQUIRED');
  const infrastructureErrors = uniqueRequiredOutcomes.filter(m => INFRA_OR_RUNTIME_ERROR_STATES.has(m.classification));

  const requiredMutantCount = requiredIds.length;
  const executedMutantCount = detectedMutants.length + survivingMutants.length;
  const executionCompleteness = requiredMutantCount > 0
    ? Math.round((executedMutantCount / requiredMutantCount) * 1000) / 10
    : 0;

  // Mutation Score computed over cleanly executed required mutants
  const mutationScore = executedMutantCount > 0
    ? Math.round((detectedMutants.length / executedMutantCount) * 1000) / 10
    : 0;

  const hasGoldenEvidence = Boolean(goldenEval && typeof goldenEval === 'object' && typeof goldenEval.passed === 'boolean');
  const goldenDutPassRate = hasGoldenEvidence && goldenEval.passed ? 100 : 0;
  const falsePositiveRate = hasGoldenEvidence && !goldenEval.passed && goldenEval.status === 'FAIL' ? 100 : 0;

  // Dynamic execution evidence ONLY (zero static keyword counting!)
  const dyn = options.dynamicEvidence || goldenEval?.dynamicEvidence || extractDynamicExecutionEvidence('');
  const reexecutionVerified = options.reexecutionVerified === true;
  const minMutationScore = options.minMutationScore ?? 75;

  const completenessOk = executionCompleteness === 100
    && missingMutants.length === 0
    && duplicateMutants.length === 0
    && unexpectedMutants.length === 0
    && infrastructureErrors.length === 0;

  const officialQualificationPassed = hasGoldenEvidence
    && goldenEval.passed === true
    && completenessOk
    && !practiceMode
    && mutationScore >= minMutationScore;

  // M3.2-04 Evidence-Based Rubric (explicitly separates Dynamic vs Scenario vs IEEE Coverage!)
  const rubric = {
    goldenDutCorrectness: {
      weight: 20,
      score: hasGoldenEvidence ? (goldenEval.passed ? 20 : 0) : null,
      status: hasGoldenEvidence ? (goldenEval.passed ? 'Assessed' : 'Failed') : 'Not Assessed',
      evidenceType: 'dynamic-execution',
    },
    mutationDetection: {
      weight: 35,
      score: completenessOk && goldenEval?.passed ? Math.round((mutationScore / 100) * 35) : (completenessOk ? 0 : null),
      status: completenessOk ? 'Assessed' : 'Not Assessed',
      evidenceType: 'dynamic-mutation-execution',
    },
    functionalCoverage: {
      weight: 15,
      score: null,
      status: 'Not Assessed',
      evidenceType: 'ieee-functional-coverage',
      note: 'Icarus Verilog 12.0 does not support IEEE 1800 covergroups; honestly Not Assessed.',
    },
    assertionQuality: {
      weight: 15,
      score: dyn.assertionChecksExecuted > 0 ? Math.min(15, Math.round(Math.min(1, dyn.assertionChecksExecuted / 10) * 15)) : null,
      status: dyn.assertionChecksExecuted > 0 ? 'Assessed' : 'Not Assessed',
      evidenceType: 'dynamic-assertion-execution',
      executedCount: dyn.assertionChecksExecuted,
    },
    boundaryTesting: {
      weight: 10,
      score: dyn.boundaryCoverageCount > 0 ? Math.round((dyn.boundaryCoverageCount / REQUIRED_BOUNDARY_EVENTS.length) * 10) : null,
      status: dyn.boundaryCoverageCount > 0 ? 'Assessed' : 'Not Assessed',
      evidenceType: 'dynamic-boundary-monitor',
      observedEvents: dyn.boundaryEventsObserved,
      requiredEvents: REQUIRED_BOUNDARY_EVENTS,
    },
    reproducibility: {
      weight: 5,
      score: reexecutionVerified ? 5 : null,
      status: reexecutionVerified ? 'Assessed' : 'Not Assessed',
      evidenceType: 're-execution-comparison',
    },
  };

  let assessedWeight = 0;
  let earnedPoints = 0;
  for (const dim of Object.values(rubric)) {
    if (dim.score !== null) {
      assessedWeight += dim.weight;
      earnedPoints += dim.score;
    }
  }
  const normalizedScore = officialQualificationPassed && assessedWeight > 0
    ? Math.round((earnedPoints / assessedWeight) * 100)
    : 0;

  let verificationStatus = 'FAIL';
  let reason = '';
  if (!hasGoldenEvidence) {
    verificationStatus = 'FAIL';
    reason = 'Missing Golden DUT execution evidence.';
  } else if (!goldenEval.passed) {
    verificationStatus = goldenEval.status === 'COMPILE_ERROR' ? 'COMPILE_ERROR' : (goldenEval.status === 'TIMEOUT' ? 'TIMEOUT' : 'FAIL');
    reason = `Golden DUT FAILED (${goldenEval.reason}) — cannot pass Verification Challenge regardless of mutant kills.`;
  } else if (practiceMode) {
    verificationStatus = 'FAIL';
    reason = `Practice Mode (${executedMutantCount}/${requiredMutantCount} mutants executed) — does not qualify for official Project Credit.`;
  } else if (!completenessOk) {
    verificationStatus = 'FAIL';
    const issues = [];
    if (missingMutants.length) issues.push(`missing=${missingMutants.length}`);
    if (duplicateMutants.length) issues.push(`duplicates=${duplicateMutants.length}`);
    if (unexpectedMutants.length) issues.push(`unexpected=${unexpectedMutants.length}`);
    if (infrastructureErrors.length) issues.push(`infraErrors=${infrastructureErrors.length}`);
    reason = `Incomplete Mutation Assessment (completeness=${executionCompleteness}%; ${issues.join(', ')}).`;
  } else if (mutationScore < minMutationScore) {
    verificationStatus = 'FAIL';
    reason = `Mutation Score ${mutationScore}% below required ${minMutationScore}% threshold (${survivingMutants.length} surviving).`;
  } else {
    verificationStatus = 'PASS';
    reason = `Verification Challenge PASSED: Golden DUT 100%, Completeness 100% (${executedMutantCount}/${requiredMutantCount}), Mutation Score ${mutationScore}%.`;
  }

  return {
    engineVersion: MUTATION_ENGINE_VERSION,
    outcomeSchemaVersion: 'canonical-classification-v1',
    verificationStatus,
    passed: officialQualificationPassed,
    goldenPassed: hasGoldenEvidence && goldenEval.passed === true,
    practiceMode,
    normalizedScore,
    goldenDutPassRate,
    falsePositiveRate,
    mutationScore,
    requiredMutantCount,
    executedMutantCount,
    executionCompleteness,
    totalMutants: requiredMutantCount,
    detectedCount: detectedMutants.length,
    survivingCount: survivingMutants.length,
    equivalentCount: equivalentList.length + equivalentReviewMutants.length,
    unexecutedCount: unexecutedMutants.length,
    detectedMutants: detectedMutants.map(m => m.mutationId),
    survivingMutants: survivingMutants.map(m => m.mutationId),
    equivalentMutants: [...equivalentList, ...equivalentReviewMutants.map(m => m.mutationId)],
    unexecutedMutants: unexecutedMutants.map(m => m.mutationId),
    missingMutants,
    duplicateMutants,
    unexpectedMutants,
    infrastructureErrors: infrastructureErrors.map(m => ({ mutationId: m.mutationId, classification: m.classification, reason: m.reason })),
    evidenceBreakdown: {
      staticSourceObservation: { note: 'Informational only; 0 rubric points awarded from static source text.' },
      dynamicExecutionEvidence: dyn,
      scenarioCoverage: { passedCount: dyn.scenariosPassed.length, scenarios: dyn.scenariosPassed },
      ieeeFunctionalCoverage: { status: 'Not Assessed', score: null },
    },
    rubric,
    outcomes: mutantOutcomes,
    reason,
  };
}
