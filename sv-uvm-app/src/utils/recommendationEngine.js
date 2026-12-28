// Deterministic Offline Learning Recommendation & Competency Engine (M2-06 + M2-07)
// Strictly separates 4 evidence layers:
//   1. Reading Progress        (chapters marked read)
//   2. Quiz Performance        (attempted chapters & latest/best quiz accuracy)
//   3. Practical Evidence      (simulated L3 labs, Bug-Hunt solved, Protocols mastered, Diagnostic)
//   4. Engineering Competency  (conservative composite — NEVER advances on Reading Progress alone!)
// All recommendations are 100% deterministic, offline, auditable, and cite explicit Rule IDs.

import { BOOTCAMP_24_WEEKS } from '../data/bootcampPlan.js';
import { getLearningPathById } from '../data/learningPaths.js';
import { DIAGNOSTIC_DOMAINS } from '../data/diagnosticBank.js';

export const RECOMMENDATION_ENGINE_VERSION = '1.0.0';

function toChapterRoute(node) {
  if (!node) return '/';
  const course = node.course === 'foundation' ? 'foundation' : node.course;
  return `/${course}/${node.id}`;
}

/**
 * Compute 4 strictly separated progress & competency layers.
 * Enforces M2-06 red line: Reading Progress alone CANNOT yield high Engineering Competency!
 */
export function computeFourLayerProgress(progress = {}, graph = { chapters: [] }, pathId = null) {
  const nodes = graph?.chapters || [];
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const activePath = getLearningPathById(pathId || progress.activeLearningPath);
  const pathNodes = activePath.chapterIds.map(id => nodeById.get(id)).filter(Boolean);
  const scopeNodes = pathNodes.length > 0 ? pathNodes : nodes;

  // 1. Reading Progress
  const completedInPath = scopeNodes.filter(n => Boolean(progress.completed?.[n.id])).length;
  const readingPercent = scopeNodes.length > 0 ? Math.round((completedInPath / scopeNodes.length) * 100) : 0;
  const totalCompletedAll = nodes.filter(n => Boolean(progress.completed?.[n.id])).length;

  // 2. Quiz Performance
  const quizRecords = scopeNodes
    .map(n => ({ node: n, rec: progress.quizzes?.[n.id] }))
    .filter(x => x.rec?.latest?.total > 0);
  const quizCoveragePercent = scopeNodes.length > 0 ? Math.round((quizRecords.length / scopeNodes.length) * 100) : 0;
  const quizAverageAccuracy = quizRecords.length > 0
    ? Math.round(quizRecords.reduce((s, x) => s + (x.rec.latest.score / x.rec.latest.total) * 100, 0) / quizRecords.length)
    : 0;
  const quizPassedCount = quizRecords.filter(x => (x.rec.best.score / x.rec.best.total) * 100 >= (x.node.masteryCriteria?.minQuizAccuracy || 80)).length;
  const quizPerformanceScore = scopeNodes.length > 0
    ? Math.round(((quizPassedCount / scopeNodes.length) * 0.6 + (quizAverageAccuracy / 100) * 0.4) * (quizRecords.length > 0 ? 100 : 0))
    : 0;

  // 3. Practical Evidence (L3-lab chapters with BOTH read + >=80% quiz, Bug-Hunt, Protocols, Diagnostic)
  const simLabNodes = scopeNodes.filter(n => n.assessment?.hasSimulatedLab);
  const verifiedLabChapters = simLabNodes.filter(n => {
    const rec = progress.quizzes?.[n.id];
    const acc = rec?.best?.total > 0 ? (rec.best.score / rec.best.total) * 100 : 0;
    return Boolean(progress.completed?.[n.id]) && acc >= 80;
  }).length;
  const bugHuntSolvedCount = Object.keys(progress.bugHuntSolved || {}).length;
  const protocolsMasteredCount = Object.keys(progress.protocolsMastered || {}).length;
  const examCount = (progress.examHistory || []).length;
  const hasDiagnostic = Boolean(progress.diagnosticResult?.overallAccuracy !== undefined);

  const labRatio = simLabNodes.length > 0 ? Math.min(1, verifiedLabChapters / simLabNodes.length) : 0;
  const interactiveEvidenceRatio = Math.min(
    1,
    (Math.min(bugHuntSolvedCount, 6) / 6) * 0.4 +
    (Math.min(protocolsMasteredCount, 5) / 5) * 0.35 +
    (Math.min(examCount, 2) / 2) * 0.15 +
    (hasDiagnostic ? 0.10 : 0)
  );
  const practicalEvidenceScore = Math.round((labRatio * 0.6 + interactiveEvidenceRatio * 0.4) * 100);

  // 4. Engineering Competency — STRICT GUARD:
  // Reading Progress contributes at most 10% AND Engineering Competency is strictly capped at 0%
  // whenever BOTH Quiz Performance and Practical Evidence are 0 (reading alone NEVER grants competency!).
  let engineeringCompetencyScore = 0;
  let competencyGuardNote = '尚未累積測驗或實作證據；純閱讀章節不會提升工程能力評分。';
  if (quizRecords.length > 0 || practicalEvidenceScore > 0) {
    const raw = Math.round(quizPerformanceScore * 0.50 + practicalEvidenceScore * 0.40 + readingPercent * 0.10);
    // Cap competency at 45 if practical evidence is still 0, or 55 if no quizzes attempted
    const cap = practicalEvidenceScore === 0 ? 45 : (quizRecords.length === 0 ? 55 : 100);
    engineeringCompetencyScore = Math.min(cap, raw);
    competencyGuardNote = practicalEvidenceScore === 0
      ? '尚未累積實作驗證證據，工程能力上限暫鎖定於 45%（需完成實作實驗或除錯練習解除上限）。'
      : '工程能力綜合權重：測驗表現 50% + 實作證據 40% + 閱讀完整度 10%。';
  }

  return {
    pathId: activePath.id,
    pathName: activePath.name,
    pathTotalChapters: scopeNodes.length,
    readingProgress: {
      completedInPath,
      totalInPath: scopeNodes.length,
      percent: readingPercent,
      totalCompletedAll,
      totalAllChapters: nodes.length,
    },
    quizPerformance: {
      attemptedInPath: quizRecords.length,
      passedInPath: quizPassedCount,
      coveragePercent: quizCoveragePercent,
      averageAccuracy: quizAverageAccuracy,
      score: quizPerformanceScore,
    },
    practicalEvidence: {
      verifiedLabChapters,
      totalLabChaptersInPath: simLabNodes.length,
      bugHuntSolvedCount,
      protocolsMasteredCount,
      examCount,
      hasDiagnostic,
      score: practicalEvidenceScore,
    },
    engineeringCompetency: {
      score: engineeringCompetencyScore,
      tier: engineeringCompetencyScore >= 80
        ? 'Production-Ready'
        : (engineeringCompetencyScore >= 55 ? 'Practitioner' : (engineeringCompetencyScore >= 25 ? 'Developing' : 'Unverified')),
      guardNote: competencyGuardNote,
    },
  };
}

/**
 * Compute 10-domain skill radar, mastered skills, weak skills, 24-week progress,
 * review queue, estimated remaining hours, and explainable next-chapter recommendations.
 */
export function buildLearningRecommendations(progress = {}, graph = { chapters: [] }, options = {}) {
  const nodes = graph?.chapters || [];
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const activePath = getLearningPathById(options.pathId || progress.activeLearningPath);
  const layers = computeFourLayerProgress(progress, graph, activePath.id);

  // Skill Radar across all 10 diagnostic/engineering domains (combining diagnostic + quiz + lab evidence, NEVER reading alone)
  const diagBreakdown = new Map(
    (progress.diagnosticResult?.domainBreakdown || []).map(d => [d.id, d])
  );

  const skillRadar = DIAGNOSTIC_DOMAINS.map(dom => {
    const domNodes = nodes.filter(n => n.domain === dom.id || (n.skills || []).includes(dom.id));
    const attempted = domNodes.filter(n => progress.quizzes?.[n.id]?.latest?.total > 0);
    const avgQuiz = attempted.length > 0
      ? Math.round(attempted.reduce((s, n) => {
          const r = progress.quizzes[n.id].best;
          return s + (r.score / r.total) * 100;
        }, 0) / attempted.length)
      : null;
    const wrongInDom = domNodes.reduce((s, n) => s + (progress.wrongQuestions?.[n.id]?.length || 0), 0);
    const diag = diagBreakdown.get(dom.id);
    const diagScore = diag ? diag.accuracy : null;

    let score = 0;
    let evidenceSource = 'unassessed';
    if (avgQuiz !== null && diagScore !== null) {
      score = Math.round(avgQuiz * 0.65 + diagScore * 0.35);
      evidenceSource = 'quiz+diagnostic';
    } else if (avgQuiz !== null) {
      score = avgQuiz;
      evidenceSource = 'chapter-quizzes';
    } else if (diagScore !== null) {
      score = diagScore;
      evidenceSource = 'diagnostic-only';
    }
    // Wrong question penalty (capped) so unresolved wrong questions visibly show need for review
    const adjustedScore = Math.max(0, score - Math.min(20, wrongInDom * 3));

    const status = evidenceSource === 'unassessed'
      ? 'unassessed'
      : (adjustedScore >= 80 && wrongInDom === 0 ? 'mastered' : (adjustedScore < 60 || wrongInDom >= 3 ? 'weak' : 'developing'));

    return {
      id: dom.id,
      label: dom.label,
      labelZh: dom.labelZh,
      score: adjustedScore,
      rawScore: score,
      attemptedChapters: attempted.length,
      totalChapters: domNodes.length,
      wrongCount: wrongInDom,
      evidenceSource,
      status,
      entryChapter: dom.entryChapter,
    };
  });

  const masteredSkills = skillRadar.filter(s => s.status === 'mastered');
  const weakSkills = skillRadar.filter(s => s.status === 'weak');

  // Review Queue: chapters with unresolved wrong questions OR latest quiz < 80%
  const reviewQueue = [];
  const seenReview = new Set();

  for (const [chId, indices] of Object.entries(progress.wrongQuestions || {})) {
    if (!Array.isArray(indices) || indices.length === 0) continue;
    const node = nodeById.get(chId);
    if (!node) continue;
    seenReview.add(chId);
    reviewQueue.push({
      chapterId: chId,
      title: node.title,
      course: node.course,
      route: toChapterRoute(node),
      priority: indices.length >= 3 ? 'high' : 'medium',
      wrongCount: indices.length,
      reason: `尚有 ${indices.length} 題未解決錯題`,
      ruleId: 'R-REV-WRONG',
    });
  }

  for (const [chId, rec] of Object.entries(progress.quizzes || {})) {
    if (seenReview.has(chId) || !rec?.latest?.total) continue;
    const acc = Math.round((rec.latest.score / rec.latest.total) * 100);
    if (acc < 80) {
      const node = nodeById.get(chId);
      if (!node) continue;
      seenReview.add(chId);
      reviewQueue.push({
        chapterId: chId,
        title: node.title,
        course: node.course,
        route: toChapterRoute(node),
        priority: acc < 60 ? 'high' : 'medium',
        wrongCount: rec.latest.total - rec.latest.score,
        reason: `最近一次測驗正確率 ${acc}%（低於精通門檻 80%）`,
        ruleId: 'R-REV-LOW-ACC',
      });
    }
  }
  reviewQueue.sort((a, b) => (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0) || b.wrongCount - a.wrongCount);

  // 24-Week Bootcamp Progress
  const weeklyProgress = BOOTCAMP_24_WEEKS.map(w => {
    const reqTotal = w.requiredChapters.length;
    const reqRead = w.requiredChapters.filter(id => Boolean(progress.completed?.[id])).length;
    const reqQuizPassed = w.requiredChapters.filter(id => {
      const r = progress.quizzes?.[id];
      return r?.best?.total > 0 && (r.best.score / r.best.total) * 100 >= (w.weeklyAssessment?.minAccuracy || 80);
    }).length;
    const completed = reqTotal > 0 && reqRead === reqTotal && reqQuizPassed === reqTotal;
    const percent = reqTotal > 0 ? Math.round(((reqRead + reqQuizPassed) / (reqTotal * 2)) * 100) : 0;
    return {
      week: w.week,
      phase: w.phase,
      title: w.title,
      estimatedHours: w.estimatedHours,
      requiredTotal: reqTotal,
      requiredRead: reqRead,
      requiredQuizPassed: reqQuizPassed,
      percent,
      completed,
      requiredChapters: w.requiredChapters,
      practicalAssignment: w.practicalAssignment,
      completionCriteria: w.completionCriteria,
    };
  });
  const completedWeeks = weeklyProgress.filter(w => w.completed).length;
  const currentWeek = weeklyProgress.find(w => !w.completed) || weeklyProgress[weeklyProgress.length - 1];

  // Estimated Remaining Hours along Active Path
  let remainingMinutes = 0;
  for (const chId of activePath.chapterIds) {
    const node = nodeById.get(chId);
    if (!node) continue;
    const isRead = Boolean(progress.completed?.[chId]);
    const rec = progress.quizzes?.[chId];
    const isQuizPassed = rec?.best?.total > 0 && (rec.best.score / rec.best.total) * 100 >= 80;
    if (!isRead && !isQuizPassed) remainingMinutes += node.estimatedMinutes || 30;
    else if (!isRead || !isQuizPassed) remainingMinutes += Math.round((node.estimatedMinutes || 30) * 0.4);
  }
  const estimatedRemainingHours = Math.round((remainingMinutes / 60) * 10) / 10;

  // Explainable Deterministic Next-Chapter Recommendation (Priority Rules R-REC-01..05)
  const recommendations = [];
  const addedIds = new Set();
  const isChapterMastered = id => {
    const rec = progress.quizzes?.[id];
    const quizOk = rec?.best?.total > 0 && (rec.best.score / rec.best.total) * 100 >= 80;
    return Boolean(progress.completed?.[id]) && quizOk;
  };
  const arePrereqsMet = node => (node.prerequisites || []).every(p => Boolean(progress.completed?.[p]));

  const pushRec = (node, ruleId, reason, priority) => {
    if (!node || addedIds.has(node.id)) return;
    addedIds.add(node.id);
    recommendations.push({
      chapterId: node.id,
      title: node.title,
      course: node.course,
      domain: node.domain,
      estimatedMinutes: node.estimatedMinutes,
      route: toChapterRoute(node),
      ruleId,
      priority,
      reason,
      objectives: (node.objectives || []).slice(0, 2),
      prereqsMet: arePrereqsMet(node),
    });
  };

  // Rule R-REC-01: High-priority unresolved wrong-question review (>=3 wrong items in a chapter)
  for (const item of reviewQueue.filter(r => r.priority === 'high').slice(0, 2)) {
    const node = nodeById.get(item.chapterId);
    pushRec(node, 'R-REC-01', `錯題修復優先：${item.reason}，建議先完成複習再推進新章節。`, 1);
  }

  // Rule R-REC-02: Diagnostic weak-skill prerequisite remediation
  if (progress.diagnosticResult?.recommendedPrerequisites?.length) {
    for (const chId of progress.diagnosticResult.recommendedPrerequisites) {
      const node = nodeById.get(chId);
      if (node && !isChapterMastered(chId)) {
        pushRec(node, 'R-REC-02', `入學診斷弱點補強：依據診斷報告優先補強「${node.domain}」先修章節。`, 2);
        if (recommendations.length >= 3) break;
      }
    }
  }

  // Rule R-REC-03: Next unmastered chapter in Active Learning Path whose prerequisites are satisfied
  for (const chId of activePath.chapterIds) {
    const node = nodeById.get(chId);
    if (!node || isChapterMastered(chId)) continue;
    if (arePrereqsMet(node)) {
      pushRec(
        node,
        'R-REC-03',
        `學習路線「${activePath.name}」下一必修章節（先修條件已滿足，估計 ${node.estimatedMinutes} 分鐘）。`,
        3
      );
      break;
    } else {
      // Rule R-REC-04: Unmet prerequisite blocker — recommend the earliest unmet prerequisite first!
      const missingPre = (node.prerequisites || []).find(p => !progress.completed?.[p]);
      const preNode = missingPre ? nodeById.get(missingPre) : null;
      if (preNode) {
        pushRec(
          preNode,
          'R-REC-04',
          `先修依賴解鎖：進入「${node.title}」前須先完成先修章節「${preNode.title}」。`,
          2
        );
        break;
      }
    }
  }

  // Rule R-REC-05: Practical evidence gap nudge (if reading > 0 but lab chapters unverified)
  if (layers.practicalEvidence.verifiedLabChapters < layers.practicalEvidence.totalLabChaptersInPath) {
    const nextLabNode = activePath.chapterIds
      .map(id => nodeById.get(id))
      .find(n => n && n.assessment?.hasSimulatedLab && !isChapterMastered(n.id));
    if (nextLabNode) {
      pushRec(
        nextLabNode,
        'R-REC-05',
        `實作證據補強：本章附有 Icarus L3 模擬驗證實驗，完成實作與測驗可提升「實作證據」與「工程能力」。`,
        4
      );
    }
  }

  // Fallback if learner mastered entire path
  if (recommendations.length === 0 && nodes.length > 0) {
    const fallback = nodes.find(n => !isChapterMastered(n.id)) || nodes[0];
    pushRec(fallback, 'R-REC-06', '目前路線必修章節已全數精通，推薦延伸挑戰進階章節或切換下一路線。', 5);
  }

  recommendations.sort((a, b) => a.priority - b.priority);

  return {
    engineVersion: RECOMMENDATION_ENGINE_VERSION,
    activePath,
    layers,
    skillRadar,
    masteredSkills,
    weakSkills,
    reviewQueue,
    weeklyProgress,
    completedWeeks,
    totalWeeks: BOOTCAMP_24_WEEKS.length,
    currentWeek,
    estimatedRemainingHours,
    recommendedNextChapter: recommendations[0] || null,
    recommendations: recommendations.slice(0, 5),
  };
}
