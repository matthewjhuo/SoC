// M3.2-01..M3.2-05 Assessment Qualification & Regression Closure Negative/Positive Test Suite
import assert from 'node:assert/strict';
import { FIFO_GOLDEN_RTL, FIFO_STARTER_TB, FIFO_REFERENCE_GRADER_TB } from '../src/data/fifoPlaygroundProject.js';
import {
  FIFO_STARTER_RTL,
  INDEPENDENT_STUDENT_RTL_FIXTURE,
  INDEPENDENT_STUDENT_TB_FIXTURE,
} from '../src/data/fifoAssessmentFixtures.js';
import { qualifySubmission } from '../src/utils/submissionQualification.js';
import {
  REQUIRED_MUTATION_IDS,
  classifyMutantOutcome,
  computeMutationMetrics,
  extractDynamicExecutionEvidence,
} from '../../scripts/lib/mutationEngine.mjs';
import {
  evaluateCreditEligibility,
  computeDvCompetencyBreakdown,
} from '../src/utils/dvCompetencyRubric.js';

// ---------------------------------------------------------------------------
// 1. M3.2-01: Independent Submission Qualification (7 Negative + Positive + Review Required)
// ---------------------------------------------------------------------------
{
  // NEG-1: Unmodified Golden RTL
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: FIFO_GOLDEN_RTL }).code, 'UNMODIFIED_REFERENCE');
  // NEG-2: Comment-only modification
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: '// student comment\n' + FIFO_GOLDEN_RTL + '\n/* extra */' }).code, 'COMMENT_OR_WHITESPACE_ONLY');
  // NEG-3: Whitespace-only modification
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: FIFO_GOLDEN_RTL.replace(/\n/g, '\n\n   ') }).code, 'COMMENT_OR_WHITESPACE_ONLY');
  // NEG-4: Reference Solution Loaded
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: INDEPENDENT_STUDENT_RTL_FIXTURE, referenceSolutionLoaded: true }).code, 'REFERENCE_SOLUTION_LOADED');
  // NEG-5: Incomplete Starter Implementation
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: FIFO_STARTER_RTL }).code, 'INCOMPLETE_STARTER');
  assert.equal(qualifySubmission({ assessmentMode: 'verification-challenge', tbCode: FIFO_STARTER_TB }).code, 'INCOMPLETE_STARTER');
  // NEG-6: Reference TB Renamed
  const renamedRefTb = FIFO_REFERENCE_GRADER_TB.replaceAll('tb_sync_fifo_grader', 'tb_sync_fifo');
  assert.equal(qualifySubmission({ assessmentMode: 'verification-challenge', tbCode: renamedRefTb }).code, 'REFERENCE_TB_RENAMED');
  // NEG-7: Missing Assignment Deliverables
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: 'module other; endmodule' }).code, 'MISSING_DELIVERABLES');
  assert.equal(qualifySubmission({ assessmentMode: 'verification-challenge', tbCode: '' }).code, 'MISSING_DELIVERABLES');

  // Ambiguous high-similarity edit -> REVIEW_REQUIRED (honest limitation)
  const minorEdit = FIFO_GOLDEN_RTL.replace('localparam int ADDR_WIDTH = $clog2(DEPTH);', 'localparam int ADDR_WIDTH = 4;');
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: minorEdit }).status, 'REVIEW_REQUIRED');

  // Positive: Genuine independent fixtures pass qualification!
  assert.equal(qualifySubmission({ assessmentMode: 'rtl-challenge', rtlCode: INDEPENDENT_STUDENT_RTL_FIXTURE }).qualified, true);
  assert.equal(qualifySubmission({ assessmentMode: 'verification-challenge', tbCode: INDEPENDENT_STUDENT_TB_FIXTURE }).qualified, true);
}

// ---------------------------------------------------------------------------
// 2. M3.2-02: Mutation Completeness Gate (7 Negative + 9/12 PASS + 8/12 FAIL)
// ---------------------------------------------------------------------------
{
  const goldenPass = { passed: true, status: 'PASS', reason: 'ok' };
  const makeOut = (id, cls = 'DETECTED') => ({ mutationId: id, category: 'test', classification: cls, detected: cls === 'DETECTED' });

  // 1/12 Detected (only 1 executed) -> FAIL (completeness 8.3%, NOT 100% PASS!)
  const oneOfTwelve = computeMutationMetrics(goldenPass, [makeOut('MUT-01', 'DETECTED')]);
  assert.equal(oneOfTwelve.passed, false);
  assert.equal(oneOfTwelve.executionCompleteness, 8.3);
  assert.equal(oneOfTwelve.missingMutants.length, 11);

  // 6/12 Detected (12 executed) -> FAIL (50% < 75%)
  const sixOfTwelve = computeMutationMetrics(goldenPass, REQUIRED_MUTATION_IDS.map((id, i) => makeOut(id, i < 6 ? 'DETECTED' : 'SURVIVING')));
  assert.equal(sixOfTwelve.passed, false);
  assert.equal(sixOfTwelve.mutationScore, 50);

  // 11/12 Executed -> FAIL (missing MUT-12)
  const eleven = computeMutationMetrics(goldenPass, REQUIRED_MUTATION_IDS.slice(0, 11).map(id => makeOut(id, 'DETECTED')));
  assert.equal(eleven.passed, false);
  assert.deepEqual(eleven.missingMutants, ['MUT-12']);

  // Duplicate Mutation ID -> FAIL
  const dup = computeMutationMetrics(goldenPass, [...REQUIRED_MUTATION_IDS.map(id => makeOut(id, 'DETECTED')), makeOut('MUT-01', 'DETECTED')]);
  assert.equal(dup.passed, false);
  assert.deepEqual(dup.duplicateMutants, ['MUT-01']);

  // Unexpected Mutation ID -> FAIL
  const unexp = computeMutationMetrics(goldenPass, [...REQUIRED_MUTATION_IDS.map(id => makeOut(id, 'DETECTED')), makeOut('MUT-99', 'DETECTED')]);
  assert.equal(unexp.passed, false);
  assert.deepEqual(unexp.unexpectedMutants, ['MUT-99']);

  // Missing Golden Evidence -> FAIL
  const noGolden = computeMutationMetrics(null, REQUIRED_MUTATION_IDS.map(id => makeOut(id, 'DETECTED')));
  assert.equal(noGolden.passed, false);

  // Threshold boundaries: 9/12 + 12/12 => PASS (75%); 8/12 + 12/12 => FAIL (66.7%)
  const nineOfTwelve = computeMutationMetrics(goldenPass, REQUIRED_MUTATION_IDS.map((id, i) => makeOut(id, i < 9 ? 'DETECTED' : 'SURVIVING')));
  assert.equal(nineOfTwelve.passed, true, '9/12 (75%) with 12/12 executed MUST PASS');
  assert.equal(nineOfTwelve.mutationScore, 75);

  const eightOfTwelve = computeMutationMetrics(goldenPass, REQUIRED_MUTATION_IDS.map((id, i) => makeOut(id, i < 8 ? 'DETECTED' : 'SURVIVING')));
  assert.equal(eightOfTwelve.passed, false, '8/12 (66.7%) with 12/12 executed MUST FAIL');
}

// ---------------------------------------------------------------------------
// 3. M3.2-03: 10-State Runtime Failure Classification (Crash != DETECTED!)
// ---------------------------------------------------------------------------
{
  const mut = { mutationId: 'MUT-01', category: 'Overflow Corruption' };
  // Reported bug: compiled=true, exitCode=2, logs="Unexpected simulator shutdown" -> MUST be SIMULATION_ERROR!
  const crash = classifyMutantOutcome(mut, { compiled: true, exitCode: 2, logs: 'Unexpected simulator shutdown' });
  assert.equal(crash.classification, 'SIMULATION_ERROR');
  assert.equal(crash.detected, false);

  // Non-zero exit code without traceable checker/assertion evidence -> SIMULATION_ERROR!
  const genericExit = classifyMutantOutcome(mut, { compiled: true, exitCode: 1, logs: 'some generic error line' });
  assert.equal(genericExit.classification, 'SIMULATION_ERROR');
  assert.equal(genericExit.detected, false);

  assert.equal(classifyMutantOutcome(mut, { compiled: false }).classification, 'COMPILE_ERROR');
  assert.equal(classifyMutantOutcome(mut, { compiled: true, timedOut: true }).classification, 'TIMEOUT');
  assert.equal(classifyMutantOutcome(mut, { compiled: true, logs: 'ECONNREFUSED runner' }).classification, 'INFRA_ERROR');
  assert.equal(classifyMutantOutcome(mut, { compiled: true, logs: 'out of memory OOM' }).classification, 'RESOURCE_ERROR');
  assert.equal(classifyMutantOutcome(mut, { compiled: true, exitCode: 0, logs: 'PASS: ok' }).classification, 'SURVIVING');
  assert.equal(classifyMutantOutcome(mut, { compiled: true, exitCode: 0, logs: 'CHECKER_FAIL: overflow_flag mismatch' }).classification, 'DETECTED');
}

// ---------------------------------------------------------------------------
// 4. M3.2-04: Evidence-Based Rubric (Zero Static Keyword Scoring)
// ---------------------------------------------------------------------------
{
  const emptyDyn = extractDynamicExecutionEvidence('PASS: nothing else');
  assert.equal(emptyDyn.assertionChecksExecuted, 0);
  assert.equal(emptyDyn.boundaryCoverageCount, 0);

  const metricsNoDyn = computeMutationMetrics(
    { passed: true, status: 'PASS', dynamicEvidence: emptyDyn },
    REQUIRED_MUTATION_IDS.map(id => ({ mutationId: id, category: 't', classification: 'DETECTED', detected: true }))
  );
  assert.equal(metricsNoDyn.rubric.functionalCoverage.status, 'Not Assessed');
  assert.equal(metricsNoDyn.rubric.functionalCoverage.score, null);
  assert.equal(metricsNoDyn.rubric.assertionQuality.status, 'Not Assessed');
  assert.equal(metricsNoDyn.rubric.boundaryTesting.status, 'Not Assessed');
  assert.equal(metricsNoDyn.rubric.reproducibility.status, 'Not Assessed');
}

// ---------------------------------------------------------------------------
// 5. M3.2-05: Unified Credit Eligibility (PASS + creditGranted=false => ZERO Competency Inflation!)
// ---------------------------------------------------------------------------
{
  const uncreditedPassProgress = {
    playgroundRuns: [
      {
        runId: 'uncredited-pass-1',
        assessmentMode: 'verification-challenge',
        verificationStatus: 'PASS',
        creditGranted: false,
        competencyVerified: false,
        mutationScore: 100,
        dynamicEvidence: { assertionChecksExecuted: 500, scoreboardChecksExecuted: 300, boundaryCoverageCount: 5 },
      },
    ],
    labExecutions: {},
    bugHuntSolved: {},
    protocolsMastered: {},
  };
  const breakdown = computeDvCompetencyBreakdown(uncreditedPassProgress);
  for (const dimName of ['RTL Design', 'Testbench Development', 'Assertion Development', 'Scoreboard Design', 'Mutation Detection', 'Coverage Analysis']) {
    const d = breakdown.find(x => x.dimension === dimName);
    assert.equal(d.status, 'Not Assessed', `Uncredited PASS MUST NOT inflate ${dimName}`);
    assert.equal(d.score, null, `Uncredited PASS MUST yield score=null for ${dimName}`);
  }
}

console.log('M3.2 Assessment Qualification, Completeness Gate, Runtime Failure Taxonomy, Evidence Rubric & Unified Eligibility tests PASSED.');
