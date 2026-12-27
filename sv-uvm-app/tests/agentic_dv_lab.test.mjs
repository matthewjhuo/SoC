import assert from 'node:assert/strict';
import { AGENTIC_DV_STAGES } from '../src/data/agenticDvLabData.js';
import { computeLabSummary, computeQualificationVerdict, evaluateStageSubmission } from '../src/utils/agenticDvEngine.js';

assert.equal(AGENTIC_DV_STAGES.length, 4);
assert.equal(AGENTIC_DV_STAGES[0].tier, 'free');
assert.ok(AGENTIC_DV_STAGES.slice(1).every(s => s.tier === 'pro'));

const allResults = {};
for (const stage of AGENTIC_DV_STAGES) {
    assert.ok(stage.challenges.length >= 2, `${stage.id} must have at least 2 challenges`);
    const correctAnswers = Object.fromEntries(stage.challenges.map(c => [c.id, c.correctIndex]));
    const perfect = evaluateStageSubmission(stage, correctAnswers);
    assert.equal(perfect.passed, true);
    assert.equal(perfect.percent, 100);
    allResults[stage.id] = perfect;

    const wrongAnswers = Object.fromEntries(stage.challenges.map(c => [c.id, (c.correctIndex + 1) % c.options.length]));
    const failed = evaluateStageSubmission(stage, wrongAnswers);
    assert.equal(failed.passed, false);
    assert.equal(failed.score, 0);
}

const summary = computeLabSummary(AGENTIC_DV_STAGES, allResults);
assert.equal(summary.passedStages, 4);
assert.equal(summary.accuracy, 100);
assert.equal(summary.verdict, 'ADV_CLOSED_LOOP_MASTERED');

// Qualification verdict anti-silent-promotion tests
assert.deepEqual(
    computeQualificationVerdict({ tier1: 'PASSED', tier2: 'PASSED', tier3: 'NOT_EXECUTED', tier4: 'NOT_EXECUTED', tier5: 'NOT_EXECUTED' }),
    { classification: 'RELEASE CANDIDATE', productionQualified: false },
);
assert.deepEqual(
    computeQualificationVerdict({ tier1: 'PASSED', tier2: 'PASSED', tier3: 'PASSED', tier4: 'PASSED', tier5: 'PASSED' }),
    { classification: 'PRODUCTION QUALIFIED', productionQualified: true },
);
assert.deepEqual(
    computeQualificationVerdict({ tier1: 'FAILED', tier2: 'PASSED', tier3: 'PASSED', tier4: 'PASSED', tier5: 'PASSED' }),
    { classification: 'UNQUALIFIED_DRAFT', productionQualified: false },
);

console.log(`ADV 3.0 Agentic DV Lab tests passed: ${AGENTIC_DV_STAGES.length} stages, ${summary.totalQuestions} challenges, qualification verdict verified.`);
