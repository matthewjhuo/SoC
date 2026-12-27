// Deterministic evaluation engine for the ADV 3.0 Agentic DV Closed-Loop Lab.

export function evaluateStageSubmission(stage, selectedAnswers = {}) {
    if (!stage || !Array.isArray(stage.challenges) || stage.challenges.length === 0) {
        return { score: 0, total: 0, percent: 0, passed: false, details: [] };
    }

    let score = 0;
    const details = stage.challenges.map(ch => {
        const chosen = selectedAnswers[ch.id];
        const isCorrect = Number.isInteger(chosen) && chosen === ch.correctIndex;
        if (isCorrect) score++;
        return {
            id: ch.id,
            chosen: Number.isInteger(chosen) ? chosen : null,
            correctIndex: ch.correctIndex,
            isCorrect,
            explanation: ch.explanation,
        };
    });

    const total = stage.challenges.length;
    const percent = Math.round((score / total) * 100);
    return {
        score,
        total,
        percent,
        passed: score === total,
        details,
    };
}

export function computeLabSummary(stages, stageResults = {}) {
    const totalStages = Array.isArray(stages) ? stages.length : 0;
    let completedStages = 0;
    let passedStages = 0;
    let totalCorrect = 0;
    let totalQuestions = 0;

    for (const stage of stages || []) {
        totalQuestions += stage.challenges?.length || 0;
        const result = stageResults[stage.id];
        if (result && result.total > 0) {
            completedStages++;
            totalCorrect += result.score;
            if (result.passed) passedStages++;
        }
    }

    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const verdict =
        totalStages > 0 && passedStages === totalStages
            ? 'ADV_CLOSED_LOOP_MASTERED'
            : completedStages > 0
                ? 'IN_PROGRESS'
                : 'NOT_STARTED';

    return {
        totalStages,
        completedStages,
        passedStages,
        totalCorrect,
        totalQuestions,
        accuracy,
        verdict,
    };
}

export function computeQualificationVerdict(tiers = {}) {
    const t1 = tiers.tier1 === 'PASSED';
    const t2 = tiers.tier2 === 'PASSED';
    const t3 = tiers.tier3 === 'PASSED';
    const t4 = tiers.tier4 === 'PASSED';
    const t5 = tiers.tier5 === 'PASSED';

    if (t1 && t2 && t3 && t4 && t5) {
        return { classification: 'PRODUCTION QUALIFIED', productionQualified: true };
    }
    if (t1 && t2) {
        return { classification: 'RELEASE CANDIDATE', productionQualified: false };
    }
    return { classification: 'UNQUALIFIED_DRAFT', productionQualified: false };
}
