// Deterministic Auto Grader (M3-06)
// Grades simulation runs strictly from verified compile/sim exit codes, independent reference
// testbench scoreboard checks, assertion counts, required scenario markers, and negative log patterns.
// NEVER trusts a student-printed "PASS" string alone!

export const VERIFICATION_STATUSES = Object.freeze([
  'PASS',
  'FAIL',
  'COMPILE_ERROR',
  'TIMEOUT',
  'UNSUPPORTED',
  'BLOCKED',
  'NOT_RUN',
]);

const NEGATIVE_PATTERNS = [
  /\bUVM_ERROR\b/,
  /\bUVM_FATAL\b/,
  /\bFATAL:/i,
  /\bERROR:/i,
  /\bFAIL:/i,
  /Watchdog expired/i,
  /Assertion failed/i,
];

/**
 * Pure deterministic grading function for a simulation execution result.
 * @param {object} input
 * @param {string} input.executionMode - 'local-runner' | 'remote-runner' | 'read-only-demo'
 * @param {boolean} input.toolAvailable
 * @param {boolean} input.unsupportedFeature
 * @param {boolean} input.compiled
 * @param {boolean} input.timedOut
 * @param {number|null} input.exitCode
 * @param {string} input.stdout
 * @param {string} input.stderr
 * @param {string[]} input.requiredScenarios
 * @param {boolean} input.usedIndependentGrader - MUST be true for full auto-graded PASS
 * @param {number} [input.minScoreboardChecks=1]
 * @param {number} [input.minAssertionsPassed=1]
 */
export function gradeSimulationResult(input = {}) {
  const {
    executionMode = 'local-runner',
    toolAvailable = true,
    unsupportedFeature = false,
    compiled = false,
    timedOut = false,
    exitCode = null,
    stdout = '',
    stderr = '',
    requiredScenarios = [],
    usedIndependentGrader = false,
    minScoreboardChecks = 1,
    minAssertionsPassed = 1,
  } = input;

  // Guard 1: Read-only demo or unconnected runner can NEVER produce PASS
  if (executionMode === 'read-only-demo' || executionMode === 'not-run') {
    return {
      verificationStatus: 'NOT_RUN',
      passed: false,
      score: 0,
      reasons: ['Read-only demonstration mode: no live simulator executed; cannot grant PASS.'],
      passedScenarios: [],
      missingScenarios: [...requiredScenarios],
      scoreboardChecks: 0,
      assertionsPassed: 0,
      negativeMatches: [],
    };
  }

  if (!toolAvailable) {
    return {
      verificationStatus: 'BLOCKED',
      passed: false,
      score: 0,
      reasons: ['Target simulator binary is unavailable on this host (BLOCKED).'],
      passedScenarios: [],
      missingScenarios: [...requiredScenarios],
      scoreboardChecks: 0,
      assertionsPassed: 0,
      negativeMatches: [],
    };
  }

  if (unsupportedFeature) {
    return {
      verificationStatus: 'UNSUPPORTED',
      passed: false,
      score: 0,
      reasons: ['Design uses SystemVerilog/UVM features unsupported by the selected simulator.'],
      passedScenarios: [],
      missingScenarios: [...requiredScenarios],
      scoreboardChecks: 0,
      assertionsPassed: 0,
      negativeMatches: [],
    };
  }

  if (timedOut) {
    return {
      verificationStatus: 'TIMEOUT',
      passed: false,
      score: 0,
      reasons: ['Simulation exceeded execution timeout limit (possible infinite loop or missing $finish).'],
      passedScenarios: [],
      missingScenarios: [...requiredScenarios],
      scoreboardChecks: 0,
      assertionsPassed: 0,
      negativeMatches: [],
    };
  }

  if (!compiled) {
    return {
      verificationStatus: 'COMPILE_ERROR',
      passed: false,
      score: 0,
      reasons: ['HDL compilation failed before simulation could start.'],
      passedScenarios: [],
      missingScenarios: [...requiredScenarios],
      scoreboardChecks: 0,
      assertionsPassed: 0,
      negativeMatches: [],
    };
  }

  const combined = `${stdout || ''}\n${stderr || ''}`;
  const negativeMatches = [];
  for (const re of NEGATIVE_PATTERNS) {
    const m = combined.match(re);
    if (m) negativeMatches.push(m[0]);
  }

  const passedScenarios = [...new Set(
    [...combined.matchAll(/SCENARIO_PASS:([A-Za-z0-9_]+)/g)].map(m => m[1])
  )];
  const missingScenarios = requiredScenarios.filter(s => !passedScenarios.includes(s));

  const sbMatch = combined.match(/SCOREBOARD_CHECKS:(\d+)/);
  const scoreboardChecks = sbMatch ? Number(sbMatch[1]) : 0;

  const assertMatch = combined.match(/ASSERTIONS_PASSED:(\d+)/);
  const assertionsPassed = assertMatch ? Number(assertMatch[1]) : 0;

  const hasPassMarker = /PASS:/.test(combined);

  const reasons = [];
  if (exitCode !== 0) reasons.push(`Non-zero simulator exit code (${exitCode}).`);
  if (negativeMatches.length > 0) reasons.push(`Failure patterns detected in log: ${negativeMatches.join(', ')}.`);
  if (!hasPassMarker) reasons.push('Missing deterministic PASS: marker.');

  if (usedIndependentGrader) {
    if (missingScenarios.length > 0) reasons.push(`Missing required scenarios (${missingScenarios.length}): ${missingScenarios.join(', ')}.`);
    if (scoreboardChecks < minScoreboardChecks) reasons.push(`Insufficient reference scoreboard checks (${scoreboardChecks} < ${minScoreboardChecks}).`);
    if (assertionsPassed < minAssertionsPassed) reasons.push(`Insufficient assertion checks (${assertionsPassed} < ${minAssertionsPassed}).`);
  } else {
    // M3-06 RED LINE: Never grant auto-graded PASS solely from a student's own testbench printing PASS!
    reasons.push('Student testbench output alone cannot grant auto-graded PASS; independent reference grader verification is required.');
  }

  const passed = reasons.length === 0;
  const scenarioRatio = requiredScenarios.length > 0
    ? passedScenarios.filter(s => requiredScenarios.includes(s)).length / requiredScenarios.length
    : (passed ? 1 : 0);
  const score = passed
    ? 100
    : (usedIndependentGrader && negativeMatches.length === 0 ? Math.round(scenarioRatio * 70) : Math.round(scenarioRatio * 40));

  return {
    verificationStatus: passed ? 'PASS' : 'FAIL',
    passed,
    score,
    reasons,
    passedScenarios,
    missingScenarios,
    scoreboardChecks,
    assertionsPassed,
    negativeMatches,
  };
}
