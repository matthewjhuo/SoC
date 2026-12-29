// M3.1-03 & M3.1-04: Dual-Direction Auto Grading & Mutation Testing Engine
// Strictly enforces:
//   A. RTL Design Challenge: Student RTL + Trusted Reference TB + 10 Scenarios + Independent Scoreboard
//   B. Verification Challenge: Student TB (NEVER replaced!) + Golden DUT + 12 Mutated DUTs
//      - Golden DUT MUST PASS first (if Golden DUT fails, overall status = FAIL even if all mutants fail!)
//      - Compile Error or Unrelated Timeout on a mutant is classified as `unexecuted` (NEVER `detected`!)
//      - Computes Mutation Score, Golden DUT Pass Rate, False Positive Rate, Detected/Surviving/Equivalent/Unexecuted

export const MUTATION_ENGINE_VERSION = '1.0.0';

const NEGATIVE_FAILURE_PATTERNS = [
  /\bUVM_ERROR\b/,
  /\bUVM_FATAL\b/,
  /\bFATAL:/i,
  /\bERROR:/i,
  /\bFAIL:/i,
  /Assertion failed/i,
];

/**
 * Evaluate whether a student testbench PASSED on the Golden DUT.
 * Must compile cleanly, exit 0, not time out, print deterministic PASS:, and emit 0 failure patterns.
 */
export function evaluateStudentTbOnGolden(runResult) {
  if (!runResult || !runResult.compiled) {
    return { passed: false, status: 'COMPILE_ERROR', reason: 'Student testbench failed to compile with Golden DUT.' };
  }
  if (runResult.timedOut || runResult.verificationStatus === 'TIMEOUT') {
    return { passed: false, status: 'TIMEOUT', reason: 'Student testbench timed out on Golden DUT.' };
  }
  const logs = String(runResult.logs || '');
  const neg = NEGATIVE_FAILURE_PATTERNS.filter(re => re.test(logs)).map(re => re.source);
  const hasPass = /\bPASS:/i.test(logs);
  if (runResult.exitCode !== 0 || neg.length > 0 || !hasPass) {
    return {
      passed: false,
      status: 'FAIL',
      reason: neg.length > 0
        ? `False positive: student testbench reported failure on Golden DUT (${neg.join(', ')}).`
        : (!hasPass ? 'Student testbench did not emit traceable PASS: marker on Golden DUT.' : `Non-zero exitCode (${runResult.exitCode}) on Golden DUT.`),
    };
  }
  return { passed: true, status: 'PASS', reason: 'Student testbench passed cleanly on Golden DUT.' };
}

/**
 * Classify a single mutant run outcome.
 * RED LINE (M3.1-04): NEVER count DUT compile error or unrelated timeout as a detected mutant!
 */
export function classifyMutantOutcome(mutant, runResult) {
  if (!runResult || runResult.verificationStatus === 'BLOCKED' || runResult.verificationStatus === 'NOT_RUN') {
    return {
      mutationId: mutant.mutationId,
      category: mutant.category,
      classification: 'unexecuted',
      detected: false,
      reason: 'Runner unavailable or not executed.',
    };
  }
  if (!runResult.compiled || runResult.verificationStatus === 'COMPILE_ERROR') {
    return {
      mutationId: mutant.mutationId,
      category: mutant.category,
      classification: 'unexecuted',
      detected: false,
      reason: 'Mutant failed to compile — excluded from detected count to prevent score inflation.',
    };
  }
  if (runResult.timedOut || runResult.verificationStatus === 'TIMEOUT') {
    return {
      mutationId: mutant.mutationId,
      category: mutant.category,
      classification: 'unexecuted',
      detected: false,
      reason: 'Simulation timed out — excluded from detected count to prevent timeout score inflation.',
    };
  }

  const logs = String(runResult.logs || '');
  const hasFailureSignal = runResult.exitCode !== 0 || NEGATIVE_FAILURE_PATTERNS.some(re => re.test(logs));
  const hasPassMarker = /\bPASS:/i.test(logs);

  if (hasFailureSignal) {
    return {
      mutationId: mutant.mutationId,
      category: mutant.category,
      classification: 'detected',
      detected: true,
      reason: 'Mutant deterministically caught by testbench/checker.',
    };
  }

  return {
    mutationId: mutant.mutationId,
    category: mutant.category,
    classification: 'surviving',
    detected: false,
    reason: hasPassMarker
      ? 'Mutant survived (testbench erroneously reported PASS on buggy RTL).'
      : 'Mutant survived (no failure or assertion error reported).',
  };
}

/**
 * Compute all required Mutation Testing metrics & Verification Challenge Rubric breakdown (M3.1-04 + M3.1-08).
 */
export function computeMutationMetrics(goldenEval, mutantOutcomes = [], options = {}) {
  const equivalentList = Array.isArray(options.equivalentMutants) ? options.equivalentMutants : [];
  const detectedMutants = mutantOutcomes.filter(m => m.classification === 'detected');
  const survivingMutants = mutantOutcomes.filter(m => m.classification === 'surviving');
  const unexecutedMutants = mutantOutcomes.filter(m => m.classification === 'unexecuted');

  const denominator = detectedMutants.length + survivingMutants.length;
  const mutationScore = denominator > 0
    ? Math.round((detectedMutants.length / denominator) * 1000) / 10
    : 0;

  const goldenDutPassRate = goldenEval?.passed ? 100 : 0;
  const falsePositiveRate = goldenEval?.passed ? 0 : (goldenEval?.status === 'FAIL' ? 100 : 0);

  // M3.1-08 Verification Challenge Rubric:
  //   Golden DUT Correctness: 20%
  //   Mutation Detection:     35%
  //   Functional Coverage:    15% (Not Assessed if tool doesn't report covergroup/scenario coverage)
  //   Assertion Quality:      15%
  //   Boundary Testing:       10%
  //   Reproducibility:         5%
  const coverageSupported = options.coverageSupported !== false;
  const assertionsFound = Number(options.assertionsCount || 0);
  const boundaryScenariosCovered = Number(options.boundaryScenariosCovered || 0);
  const reproducible = options.reproducible !== false;

  const rubric = {
    goldenDutCorrectness: { weight: 20, score: goldenEval?.passed ? 20 : 0, status: goldenEval?.passed ? 'Assessed' : 'Failed' },
    mutationDetection: { weight: 35, score: goldenEval?.passed ? Math.round((mutationScore / 100) * 35) : 0, status: denominator > 0 ? 'Assessed' : 'Not Assessed' },
    functionalCoverage: coverageSupported
      ? { weight: 15, score: Math.round(Math.min(1, Number(options.coverageRatio || 0)) * 15), status: 'Assessed' }
      : { weight: 15, score: null, status: 'Not Assessed' },
    assertionQuality: {
      weight: 15,
      score: assertionsFound > 0 ? Math.min(15, Math.round(Math.min(1, assertionsFound / 3) * 15)) : 0,
      status: 'Assessed',
    },
    boundaryTesting: {
      weight: 10,
      score: Math.min(10, Math.round(Math.min(1, boundaryScenariosCovered / 4) * 10)),
      status: 'Assessed',
    },
    reproducibility: {
      weight: 5,
      score: reproducible ? 5 : 0,
      status: 'Assessed',
    },
  };

  // RED LINE (M3.1-03): Golden DUT FAIL => overall Verification Challenge MUST FAIL even if 100% mutants caught!
  const minMutationScore = options.minMutationScore ?? 75;
  const passed = Boolean(goldenEval?.passed) && mutationScore >= minMutationScore && unexecutedMutants.length === 0;

  let assessedWeight = 0;
  let earnedPoints = 0;
  for (const dim of Object.values(rubric)) {
    if (dim.score !== null) {
      assessedWeight += dim.weight;
      earnedPoints += dim.score;
    }
  }
  const normalizedScore = goldenEval?.passed && assessedWeight > 0
    ? Math.round((earnedPoints / assessedWeight) * 100)
    : 0;

  return {
    engineVersion: MUTATION_ENGINE_VERSION,
    verificationStatus: passed ? 'PASS' : (goldenEval?.status === 'COMPILE_ERROR' ? 'COMPILE_ERROR' : (goldenEval?.status === 'TIMEOUT' ? 'TIMEOUT' : 'FAIL')),
    passed,
    normalizedScore,
    goldenDutPassRate,
    falsePositiveRate,
    mutationScore,
    totalMutants: mutantOutcomes.length,
    detectedCount: detectedMutants.length,
    survivingCount: survivingMutants.length,
    equivalentCount: equivalentList.length,
    unexecutedCount: unexecutedMutants.length,
    detectedMutants: detectedMutants.map(m => m.mutationId),
    survivingMutants: survivingMutants.map(m => m.mutationId),
    equivalentMutants: equivalentList,
    unexecutedMutants: unexecutedMutants.map(m => m.mutationId),
    rubric,
    outcomes: mutantOutcomes,
    reason: !goldenEval?.passed
      ? `Golden DUT FAILED (${goldenEval?.reason || 'false positive'}) — cannot pass Verification Challenge regardless of mutant kills.`
      : (mutationScore < minMutationScore
        ? `Mutation Score ${mutationScore}% below threshold ${minMutationScore}% (${survivingMutants.length} surviving).`
        : 'Verification Challenge PASSED: Golden DUT verified with 0% false positive rate and mutation score threshold met.'),
  };
}
