// Deterministic Offline Learning Recommendation & 5-Dimension Evidence Engine
// M2-06 + M2-07 + M2.1 P1-01 (Strict separation of Textbook Qualification vs. Student Evidence!)
// Strictly separates 5 Student Evidence Dimensions:
//   1. Reading Evidence         (chapters marked read)
//   2. Knowledge Evidence       (chapter quizzes attempted/passed + diagnostic assessment)
//   3. Lab Execution Evidence   (ONLY explicit student simulation execution records — NEVER inferred from reading/quiz!)
//   4. Debug Evidence           (DV Studio Bug-Hunt solved & interactive debug completions)
//   5. Project Evidence         (IP protocols mastered, explicit project completions, mock exams)
// Plus conservative Engineering Competency composite (Reading = 0% direct competency weight!).

import { BOOTCAMP_24_WEEKS, getProfessionalDeliverablesForWeek, getBootcampWorkloadSummary } from '../data/bootcampPlan.js';
import { getLearningPathById } from '../data/learningPaths.js';
import { DIAGNOSTIC_DOMAINS } from '../data/diagnosticBank.js';
import { computeDvCompetencyBreakdown } from './dvCompetencyRubric.js';

export const RECOMMENDATION_ENGINE_VERSION = '2.1.0';

const VALID_LAB_PROVENANCE = new Set([
  'local-simulation-verified',
  'remote-simulation-verified',
  'instructor-reviewed',
  'self-reported',
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
  'Self-Reported',
]);

const DISALLOWED_COMPETENCY_MODES = new Set(['demonstration', 'guided-lab']);

function isQualifyingLabRecord(rec, nodeId, activePathId) {
  if (!rec || typeof rec !== 'object') return false;
  if (rec.status !== 'PASS') return false;
  const provenance = rec.evidenceProvenance || rec.provenance || 'local-simulation-verified';
  if (!VALID_LAB_PROVENANCE.has(provenance)) return false;
  if (rec.assessmentMode && DISALLOWED_COMPETENCY_MODES.has(rec.assessmentMode)) return false;
  if (Array.isArray(rec.applicablePathIds) && rec.applicablePathIds.length > 0 && !rec.applicablePathIds.includes(activePathId)) {
    return false;
  }
  if (rec.chapterId && rec.chapterId !== nodeId) return false;
  return true;
}

function toChapterRoute(node) {
  if (!node) return '/';
  const course = node.course === 'foundation' ? 'foundation' : node.course;
  return `/${course}/${node.id}`;
}

/**
 * Compute strictly separated 5-Dimension Student Evidence Model + Engineering Competency (M2.1 P1-01).
 * Textbook L3 simulation qualification (`totalTextbookSimLabsInPath`) is curriculum metadata ONLY
 * and is NEVER counted as student Lab Execution Evidence!
 */
export function computeFourLayerProgress(progress = {}, graph = { chapters: [] }, pathId = null) {
  const nodes = graph?.chapters || [];
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const activePath = getLearningPathById(pathId || progress.activeLearningPath);
  const pathNodes = activePath.chapterIds.map(id => nodeById.get(id)).filter(Boolean);
  const scopeNodes = pathNodes.length > 0 ? pathNodes : nodes;

  // 1. Reading Evidence (passive reading tracker ONLY)
  const completedInPath = scopeNodes.filter(n => Boolean(progress.completed?.[n.id])).length;
  const readingPercent = scopeNodes.length > 0 ? Math.round((completedInPath / scopeNodes.length) * 100) : 0;
  const totalCompletedAll = nodes.filter(n => Boolean(progress.completed?.[n.id])).length;

  // 2. Knowledge Evidence (M3-00C: chapter quizzes + diagnostic + protocol mastery + mock exams)
  // All theoretical / knowledge assessments live strictly here and NEVER inflate Project Evidence!
  const quizRecords = scopeNodes
    .map(n => ({ node: n, rec: progress.quizzes?.[n.id] }))
    .filter(x => x.rec?.latest?.total > 0);
  const quizCoveragePercent = scopeNodes.length > 0 ? Math.round((quizRecords.length / scopeNodes.length) * 100) : 0;
  const quizAverageAccuracy = quizRecords.length > 0
    ? Math.round(quizRecords.reduce((s, x) => s + (x.rec.latest.score / x.rec.latest.total) * 100, 0) / quizRecords.length)
    : 0;
  const quizPassedCount = quizRecords.filter(x => (x.rec.best.score / x.rec.best.total) * 100 >= (x.node.masteryCriteria?.minQuizAccuracy || 80)).length;
  const protocolsMasteredCount = Object.keys(progress.protocolsMastered || {}).length;
  const examCount = (progress.examHistory || []).length;
  const hasDiagnostic = Boolean(progress.diagnosticResult?.overallAccuracy !== undefined);

  const baseQuizKnowledge = scopeNodes.length > 0 && quizRecords.length > 0
    ? ((quizPassedCount / scopeNodes.length) * 0.6 + (quizAverageAccuracy / 100) * 0.4) * 100
    : 0;
  const protocolBonus = Math.min(1, protocolsMasteredCount / 5) * 10;
  const examBonus = Math.min(1, examCount / 2) * 10;
  const knowledgeScore = Math.min(100, Math.round(
    quizRecords.length > 0
      ? Math.max(baseQuizKnowledge, baseQuizKnowledge * 0.85 + protocolBonus + examBonus)
      : (protocolBonus + examBonus)
  ));

  // 3. Lab Execution Evidence (STRICT M4-01B CROSS-PATH ISOLATION + P1-01 RULE):
  // ONLY actual student simulation executions recorded in `progress.labExecutions` that belong
  // to the active path's applicable lab nodes (or explicitly map `applicablePathIds` to this path),
  // with valid provenance and non-demo/non-guided assessmentMode.
  // NEVER fall back to unrelated cross-path PASS counts (`totalExecutedLabsAll * 20` REMOVED)!
  const textbookSimLabNodes = scopeNodes.filter(n => n.assessment?.hasSimulatedLab);
  const studentLabMap = (progress.labExecutions && typeof progress.labExecutions === 'object') ? progress.labExecutions : {};
  const executedLabsInPath = textbookSimLabNodes.filter(n => isQualifyingLabRecord(studentLabMap[n.id], n.id, activePath.id)).length;
  const totalExecutedLabsAll = Object.values(studentLabMap).filter(rec => rec?.status === 'PASS').length;
  const hasApplicableLabs = textbookSimLabNodes.length > 0;
  const labAssessmentStatus = hasApplicableLabs
    ? (executedLabsInPath > 0 ? 'ASSESSED' : 'NOT_EXECUTED')
    : 'NOT_ASSESSED';
  const labExecutionScore = hasApplicableLabs
    ? Math.round(Math.min(1, executedLabsInPath / textbookSimLabNodes.length) * 100)
    : 0;

  // 4. Debug Evidence (hands-on Bug-Hunt / waveform debug completions)
  const bugHuntSolvedCount = Object.keys(progress.bugHuntSolved || {}).length;
  const debugScore = Math.round(Math.min(1, bugHuntSolvedCount / 6) * 100);

  // 5. Project Evidence (STRICT M3-00C RULE):
  // ONLY genuinely completed Project Deliverables & verification results in `progress.projectEvidence`.
  // Mock exams (`examHistory`) and Protocol Mastery (`protocolsMastered`) are Knowledge Evidence ONLY
  // and contribute ZERO (0) to Project Evidence!
  const explicitProjectCount = Object.values(progress.projectEvidence || {}).filter(p => p?.status === 'completed').length;
  const projectScore = Math.round(Math.min(1, explicitProjectCount / 2) * 100);

  // Aggregate Hands-on Practical Score (strictly derived from Lab Execution + Debug + Project; ZERO reading/quiz bleed!)
  const practicalEvidenceScore = Math.round(labExecutionScore * 0.50 + debugScore * 0.25 + projectScore * 0.25);

  // Engineering Competency (STRICT CONSERVATIVE GUARD):
  // - Reading Evidence has 0% direct weight on Engineering Competency!
  // - Composite: Knowledge 40% + Lab Execution 30% + Debug 15% + Project 15%
  // - If Knowledge == 0 && Practical == 0 -> strictly 0% ('Unverified')
  // - If Practical == 0 (i.e. Zero Lab Execution, Zero Debug, Zero Project) -> capped at 40% ('Theoretical-Only')
  let engineeringCompetencyScore = 0;
  let tier = 'Unverified';
  let competencyGuardNote = '尚未累積測驗或實作證據；純閱讀章節不會提升工程能力評分。';

  if (knowledgeScore > 0 || practicalEvidenceScore > 0) {
    const raw = Math.round(
      knowledgeScore * 0.40 +
      labExecutionScore * 0.30 +
      debugScore * 0.15 +
      projectScore * 0.15
    );
    if (practicalEvidenceScore === 0) {
      engineeringCompetencyScore = Math.min(40, raw);
      tier = 'Theoretical-Only';
      competencyGuardNote = '尚無學員模擬實作（Lab Execution）、除錯（Debug）或專案（Project）證據；工程能力上限鎖定於 40%（僅具理論知識證據）。';
    } else {
      engineeringCompetencyScore = raw;
      tier = engineeringCompetencyScore >= 80
        ? 'Production-Ready'
        : (engineeringCompetencyScore >= 55 ? 'Practitioner' : (engineeringCompetencyScore >= 25 ? 'Developing' : 'Unverified'));
      competencyGuardNote = '工程能力權重：知識測驗 40% + 模擬實作 30% + 除錯證據 15% + 專案證據 15%（純閱讀權重 0%）。';
    }
  }

  return {
    pathId: activePath.id,
    pathName: activePath.name,
    pathTotalChapters: scopeNodes.length,
    // New explicit 5-dimension evidence model (P1-01)
    fiveEvidenceModel: {
      readingEvidence: {
        completedInPath,
        totalInPath: scopeNodes.length,
        percent: readingPercent,
        totalCompletedAll,
        totalAllChapters: nodes.length,
      },
      knowledgeEvidence: {
        attemptedInPath: quizRecords.length,
        passedInPath: quizPassedCount,
        coveragePercent: quizCoveragePercent,
        averageAccuracy: quizAverageAccuracy,
        protocolsMasteredCount,
        examCount,
        hasDiagnostic,
        score: knowledgeScore,
      },
      labExecutionEvidence: {
        executedLabsInPath,
        totalTextbookSimLabsInPath: textbookSimLabNodes.length,
        totalExecutedLabsAll,
        score: labExecutionScore,
        assessmentStatus: labAssessmentStatus,
        displayScore: hasApplicableLabs ? `${labExecutionScore}%` : 'Not Assessed',
        separationNote: hasApplicableLabs
          ? '教材本身之 L3/L4 模擬驗證資格與學員實際執行紀錄完全分離；未提交本路線適用之獨立模擬執行證據時本項恆為 0%。'
          : '本路線目前無對應之自動化模擬實驗，狀態維持 Not Assessed（保留全站歷史，不借用其他路線分數）。',
      },
      debugEvidence: {
        bugHuntSolvedCount,
        score: debugScore,
      },
      projectEvidence: {
        explicitProjectCount,
        score: projectScore,
        separationNote: '僅計算真正完成的專案交付與驗收紀錄；模擬考與協定知識歸屬於 Knowledge Evidence。',
      },
    },
    // Backward-compatible aliases consumed by existing UI/tests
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
      score: knowledgeScore,
    },
    practicalEvidence: {
      verifiedLabChapters: executedLabsInPath,
      totalLabChaptersInPath: textbookSimLabNodes.length,
      bugHuntSolvedCount,
      protocolsMasteredCount,
      explicitProjectCount,
      examCount,
      hasDiagnostic,
      score: practicalEvidenceScore,
    },
    engineeringCompetency: {
      score: engineeringCompetencyScore,
      tier,
      guardNote: competencyGuardNote,
    },
  };
}

export function buildLearningRecommendations(progress = {}, graph = { chapters: [] }, options = {}) {
  const nodes = graph?.chapters || [];
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const activePath = getLearningPathById(options.pathId || progress.activeLearningPath);
  const bootcampTrack = options.bootcampTrack || progress.bootcampTrack || 'standard';
  const layers = computeFourLayerProgress(progress, graph, activePath.id);
  const studentLabMap = (progress.labExecutions && typeof progress.labExecutions === 'object') ? progress.labExecutions : {};

  // Skill Radar across all 10 diagnostic/engineering domains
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

  // Review Queue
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

  // 24-Week Bootcamp Progress (M4-01A STRICT SEPARATION: reading + quiz NEVER equals weekQualified!)
  const bugHuntSolvedCount = Object.keys(progress.bugHuntSolved || {}).length;
  const completedProjectsCount = Object.values(progress.projectEvidence || {}).filter(p => p?.status === 'completed' && p?.creditGranted !== false).length;
  const examCount = (progress.examHistory || []).length;

  const weeklyProgress = BOOTCAMP_24_WEEKS.map(w => {
    const reqTotal = w.requiredChapters.length;
    const reqRead = w.requiredChapters.filter(id => Boolean(progress.completed?.[id])).length;
    const reqQuizPassed = w.requiredChapters.filter(id => {
      const r = progress.quizzes?.[id];
      return r?.best?.total > 0 && (r.best.score / r.best.total) * 100 >= (w.weeklyAssessment?.minAccuracy || 80);
    }).length;
    const proTasks = getProfessionalDeliverablesForWeek(w.week);
    const proExtraHours = proTasks.reduce((s, t) => s + t.hours, 0);
    const trackHours = bootcampTrack === 'professional' ? (w.estimatedHours + proExtraHours) : w.estimatedHours;

    const readingPercent = reqTotal > 0 ? Math.round((reqRead / reqTotal) * 100) : 0;
    const quizPercent = reqTotal > 0 ? Math.round((reqQuizPassed / reqTotal) * 100) : 0;
    const readingCompleted = reqTotal > 0 && reqRead === reqTotal;
    const quizPassed = reqTotal > 0 && reqQuizPassed === reqTotal;
    const courseworkCompleted = readingCompleted && quizPassed;

    // Week-specific simulated labs & practical evidence checks (NEVER inferred from reading+quiz!)
    const weekSimLabIds = w.requiredChapters.filter(id => Boolean(nodeById.get(id)?.assessment?.hasSimulatedLab));
    const weekLabsPassed = weekSimLabIds.filter(id => isQualifyingLabRecord(studentLabMap[id], id, activePath.id)).length;
    const hasWeekSimLabs = weekSimLabIds.length > 0;
    const labCompleted = hasWeekSimLabs ? weekLabsPassed === weekSimLabIds.length : false;
    const labStatus = hasWeekSimLabs
      ? (labCompleted ? 'PASSED' : (weekLabsPassed > 0 ? 'IN_PROGRESS' : 'NOT_EXECUTED'))
      : 'NOT_ASSESSED';

    // Practical assignment verification (requires explicit lab/debug/project/exam evidence)
    let assignmentCompleted = false;
    let assignmentStatus = 'MISSING_EVIDENCE';
    if (w.week === 24) {
      assignmentCompleted = completedProjectsCount >= 1 && examCount >= 1;
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (w.week === 23) {
      assignmentCompleted = completedProjectsCount >= 1;
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (w.week === 8) {
      assignmentCompleted = bugHuntSolvedCount >= 1 || (hasWeekSimLabs && labCompleted);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else if (hasWeekSimLabs) {
      assignmentCompleted = labCompleted;
      assignmentStatus = labCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else {
      // Weeks without automated HDL lab cannot auto-pass practical assignment from reading+quiz!
      const explicitAssignment = progress.weeklyAssignments?.[w.week];
      assignmentCompleted = explicitAssignment?.status === 'VERIFIED';
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'PENDING_REVIEW';
    }

    const assessmentPassed = quizPassed && (w.weeklyAssessment?.type === 'diagnostic-checkpoint'
      ? Boolean(progress.diagnosticResult?.overallAccuracy >= 70)
      : true);
    const competencyVerified = (hasWeekSimLabs ? labCompleted : assignmentCompleted) && assignmentCompleted;
    const weekQualified = courseworkCompleted && assessmentPassed && assignmentCompleted && competencyVerified;

    const practicalPercent = hasWeekSimLabs
      ? Math.round((weekLabsPassed / weekSimLabIds.length) * 100)
      : (assignmentCompleted ? 100 : 0);

    const missingEvidence = [];
    if (!readingCompleted) missingEvidence.push(`必修閱讀尚缺 ${reqTotal - reqRead} 章`);
    if (!quizPassed) missingEvidence.push(`必修測驗尚缺 ${reqTotal - reqQuizPassed} 章達標`);
    if (hasWeekSimLabs && !labCompleted) missingEvidence.push(`尚缺 ${weekSimLabIds.length - weekLabsPassed} 項實作模擬 PASS 證據`);
    if (!assignmentCompleted) missingEvidence.push(`實作任務狀態：${assignmentStatus}`);
    if (!assessmentPassed && quizPassed) missingEvidence.push('尚未完成本週階段性診斷評量');

    const qualificationStatus = weekQualified
      ? 'QUALIFIED'
      : (courseworkCompleted ? (assignmentStatus === 'PENDING_REVIEW' ? 'PENDING_REVIEW' : 'MISSING_EVIDENCE') : (reqRead > 0 || reqQuizPassed > 0 ? 'IN_PROGRESS' : 'NOT_STARTED'));

    // Backward-compatible `percent` reflects coursework + practical combined (never 100% without practical!)
    const percent = Math.round(readingPercent * 0.35 + quizPercent * 0.35 + practicalPercent * 0.30);

    return {
      week: w.week,
      phase: w.phase,
      title: w.title,
      standardHours: w.estimatedHours,
      professionalHours: w.estimatedHours + proExtraHours,
      estimatedHours: trackHours,
      professionalTasks: proTasks,
      requiredTotal: reqTotal,
      requiredRead: reqRead,
      requiredQuizPassed: reqQuizPassed,
      readingPercent,
      quizPercent,
      practicalPercent,
      readingCompleted,
      quizPassed,
      courseworkCompleted,
      labCompleted,
      labStatus,
      weekSimLabCount: weekSimLabIds.length,
      weekLabsPassed,
      assignmentCompleted,
      assignmentStatus,
      assessmentPassed,
      competencyVerified,
      weekQualified,
      qualificationStatus,
      missingEvidence,
      percent,
      completed: weekQualified,
      requiredChapters: w.requiredChapters,
      practicalAssignment: w.practicalAssignment,
      completionCriteria: w.completionCriteria,
    };
  });
  const completedWeeks = weeklyProgress.filter(w => w.weekQualified).length;
  const courseworkCompletedWeeks = weeklyProgress.filter(w => w.courseworkCompleted).length;
  const currentWeek = weeklyProgress.find(w => !w.weekQualified) || weeklyProgress[weeklyProgress.length - 1];
  const bootcampWorkload = getBootcampWorkloadSummary();

  // Estimated Remaining Hours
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

  // Explainable Deterministic Next-Chapter Recommendation (R-REC-01..06)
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

  for (const item of reviewQueue.filter(r => r.priority === 'high').slice(0, 2)) {
    const node = nodeById.get(item.chapterId);
    pushRec(node, 'R-REC-01', `錯題修復優先：${item.reason}，建議先完成複習再推進新章節。`, 1);
  }

  if (progress.diagnosticResult?.recommendedPrerequisites?.length) {
    for (const chId of progress.diagnosticResult.recommendedPrerequisites) {
      const node = nodeById.get(chId);
      if (node && !isChapterMastered(chId)) {
        pushRec(node, 'R-REC-02', `入學診斷弱點補強：依據診斷報告優先補強「${node.domain}」先修章節。`, 2);
        if (recommendations.length >= 3) break;
      }
    }
  }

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

  // Rule R-REC-05: Missing Student Lab Execution Evidence (checks actual studentLabMap, NEVER reading/quiz!)
  if (layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath < layers.fiveEvidenceModel.labExecutionEvidence.totalTextbookSimLabsInPath) {
    const nextLabNode = activePath.chapterIds
      .map(id => nodeById.get(id))
      .find(n => n && n.assessment?.hasSimulatedLab && studentLabMap[n.id]?.status !== 'PASS');
    if (nextLabNode) {
      pushRec(
        nextLabNode,
        'R-REC-05',
        `模擬實作證據補強：本章附有可執行模擬範例，實際執行並記錄模擬結果可累積「Lab Execution Evidence」。`,
        4
      );
    }
  }

  if (recommendations.length === 0 && nodes.length > 0) {
    const fallback = nodes.find(n => !isChapterMastered(n.id)) || nodes[0];
    pushRec(fallback, 'R-REC-06', '目前路線必修章節已全數精通，推薦延伸挑戰進階章節或切換下一路線。', 5);
  }

  recommendations.sort((a, b) => a.priority - b.priority);

  return {
    engineVersion: RECOMMENDATION_ENGINE_VERSION,
    activePath,
    bootcampTrack,
    bootcampWorkload,
    layers,
    dvCompetencyBreakdown: computeDvCompetencyBreakdown(progress),
    skillRadar,
    masteredSkills,
    weakSkills,
    reviewQueue,
    weeklyProgress,
    completedWeeks,
    courseworkCompletedWeeks,
    totalWeeks: BOOTCAMP_24_WEEKS.length,
    currentWeek,
    estimatedRemainingHours,
    recommendedNextChapter: recommendations[0] || null,
    recommendations: recommendations.slice(0, 5),
  };
}
