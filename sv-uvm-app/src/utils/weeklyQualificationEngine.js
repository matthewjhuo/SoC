// M4-02 + M4.1 P0-03 Strict Weekly Qualification Engine
// RED LINES:
//   - NEVER default missing provenance to 'Local Simulation Verified' (fail-closed!).
//   - NEVER accept 'Self-Reported' or creditGranted !== true for independent practical qualification.
//   - Week 12 requires midterm/mock exam actual score >= 80% (not just examHistory.length).
//   - Week 23 requires verified APB-to-SPI / credited project + Agentic DV Lab / deliverables.
//   - Week 24 requires mock exam >= 80% + wrong questions cleared + verified project + Final Assessment + competency.
import { BOOTCAMP_24_WEEKS, getProfessionalDeliverablesForWeek } from '../data/bootcampPlan.js';
import { getWeeklyQualificationRule } from '../data/weeklyQualificationRules.js';
import {
  VERIFIED_INDEPENDENT_PROVENANCE,
  isVerifiedCreditedProject,
  isVerifiedFinalAssessment,
  computeFourteenDimensionCompetency,
} from './competencyMatrix14.js';

const NON_INDEPENDENT_MODES = new Set(['demonstration', 'guided-lab']);

export function isIndependentLabPass(rec, chapterId, activePathId) {
  if (!rec || typeof rec !== 'object' || rec.status !== 'PASS') return false;
  if (rec.revoked === true || rec.stale === true) return false;
  // P0-03 RED LINE: Missing provenance or Self-Reported MUST be rejected!
  const prov = rec.evidenceProvenance || rec.provenance || null;
  if (!prov || !VERIFIED_INDEPENDENT_PROVENANCE.has(prov)) return false;
  // P0-03 RED LINE: creditGranted === false MUST be rejected!
  if (rec.creditGranted === false || rec.competencyVerified === false) return false;
  if (rec.assessmentMode && NON_INDEPENDENT_MODES.has(rec.assessmentMode)) return false;
  if (Array.isArray(rec.applicablePathIds) && rec.applicablePathIds.length > 0 && activePathId && !rec.applicablePathIds.includes(activePathId)) {
    return false;
  }
  if (rec.chapterId && rec.chapterId !== chapterId) return false;
  return true;
}

function hasPassingMockExam(examHistory, minPct = 80) {
  if (!Array.isArray(examHistory)) return false;
  return examHistory.some(ex => ex && Number(ex.total) > 0 && (Number(ex.score) / Number(ex.total)) * 100 >= minPct);
}

function countRemainingWrongQuestions(wrongQuestions) {
  if (!wrongQuestions || typeof wrongQuestions !== 'object') return 0;
  return Object.values(wrongQuestions).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);
}

export function evaluateWeeklyQualification(progress = {}, graph = { chapters: [] }, options = {}) {
  const nodeById = new Map((graph?.chapters || []).map(n => [n.id, n]));
  const bootcampTrack = options.bootcampTrack || progress.bootcampTrack || 'standard';
  const activePathId = options.pathId || progress.activeLearningPath || 'verification-engineer-bootcamp';
  const studentLabMap = (progress.labExecutions && typeof progress.labExecutions === 'object') ? progress.labExecutions : {};
  const bugHuntSolvedCount = Object.keys(progress.bugHuntSolved || {}).length;

  const creditedProjects = Object.entries(progress.projectEvidence || {})
    .filter(([id, rec]) => isVerifiedCreditedProject(id, rec, options))
    .map(([id, rec]) => ({ id, ...rec }));
  const creditedProjectIds = new Set(creditedProjects.map(p => p.id));

  const mockExamPassed80 = hasPassingMockExam(progress.examHistory, 80);
  const remainingWrongCount = countRemainingWrongQuestions(progress.wrongQuestions);
  const agenticDvPassed = Boolean(progress.agenticDvQualified === true || progress.weeklyAssignments?.[23]?.agenticDvPassed === true);
  const finalAssessmentOk = isVerifiedFinalAssessment(progress.finalAssessment, options);
  const comp14 = computeFourteenDimensionCompetency(progress, options);

  const weeks = BOOTCAMP_24_WEEKS.map(w => {
    const rule = getWeeklyQualificationRule(w.week);
    const reqTotal = w.requiredChapters.length;
    const reqRead = w.requiredChapters.filter(id => Boolean(progress.completed?.[id])).length;
    const reqQuizPassed = w.requiredChapters.filter(id => {
      const r = progress.quizzes?.[id];
      return r?.best?.total > 0 && (r.best.score / r.best.total) * 100 >= (rule?.minQuizAccuracy || 80);
    }).length;

    const proTasks = getProfessionalDeliverablesForWeek(w.week);
    const proExtraHours = proTasks.reduce((s, t) => s + t.hours, 0);
    const estimatedHours = bootcampTrack === 'professional' ? (w.estimatedHours + proExtraHours) : w.estimatedHours;

    const readingPercent = reqTotal > 0 ? Math.round((reqRead / reqTotal) * 100) : 0;
    const quizPercent = reqTotal > 0 ? Math.round((reqQuizPassed / reqTotal) * 100) : 0;
    const readingCompleted = reqTotal > 0 && reqRead === reqTotal;
    const quizPassed = reqTotal > 0 && reqQuizPassed === reqTotal;
    const courseworkCompleted = readingCompleted && quizPassed;

    const weekSimLabIds = w.requiredChapters.filter(id => Boolean(nodeById.get(id)?.assessment?.hasSimulatedLab));
    const weekLabsPassed = weekSimLabIds.filter(id => isIndependentLabPass(studentLabMap[id], id, activePathId)).length;
    const hasWeekSimLabs = weekSimLabIds.length > 0;
    const labCompleted = hasWeekSimLabs ? weekLabsPassed === weekSimLabIds.length : false;
    const labStatus = hasWeekSimLabs
      ? (labCompleted ? 'PASSED' : (weekLabsPassed > 0 ? 'IN_PROGRESS' : 'NOT_EXECUTED'))
      : 'NOT_ASSESSED';

    let assignmentCompleted = false;
    let assignmentStatus = 'MISSING_EVIDENCE';
    if (w.week === 24) {
      // P0-03 Week 24: Mock exam >=80%, wrong questions cleared, verified project, Final Assessment, >=2 competencies
      assignmentCompleted = mockExamPassed80
        && remainingWrongCount === 0
        && creditedProjects.length >= 1
        && finalAssessmentOk
        && comp14.assessedCount >= 2;
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (w.week === 23) {
      // P0-03 Week 23: Verified APB/SPI project + Agentic DV Lab / required deliverables
      const hasSpiOrApb = creditedProjectIds.has('spi-ctrl-v1') || creditedProjectIds.has('apb-regbank-v1') || creditedProjectIds.has('mini-soc-v1');
      assignmentCompleted = hasSpiOrApb && agenticDvPassed;
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (w.week === 12) {
      // P0-03 Week 12: Midterm / mock exam actual score >= 80%
      assignmentCompleted = mockExamPassed80;
      assignmentStatus = assignmentCompleted ? 'PASSED' : (Array.isArray(progress.examHistory) && progress.examHistory.length > 0 ? 'FAILED_SCORE' : 'NOT_EXECUTED');
    } else if (rule?.verificationType === 'debug-and-sim') {
      assignmentCompleted = bugHuntSolvedCount >= (rule.minBugHunts || 1) || (hasWeekSimLabs && labCompleted);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else if (rule?.requireSimLabs && hasWeekSimLabs) {
      assignmentCompleted = labCompleted;
      assignmentStatus = labCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else {
      const explicit = progress.weeklyAssignments?.[w.week];
      assignmentCompleted = explicit?.status === 'VERIFIED' && VERIFIED_INDEPENDENT_PROVENANCE.has(explicit?.provenance);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'PENDING_REVIEW';
    }

    const assessmentPassed = quizPassed
      && (rule?.minDiagnosticScore ? (progress.diagnosticResult?.overallAccuracy ?? 0) >= rule.minDiagnosticScore : true)
      && (w.week === 12 ? mockExamPassed80 : true)
      && (w.week === 24 ? (mockExamPassed80 && finalAssessmentOk) : true);

    const competencyVerified = assignmentCompleted && (!rule?.requireSimLabs || labCompleted);
    const weekQualified = courseworkCompleted && assessmentPassed && assignmentCompleted && competencyVerified;
    const practicalPercent = hasWeekSimLabs
      ? Math.round((weekLabsPassed / weekSimLabIds.length) * 100)
      : (assignmentCompleted ? 100 : 0);

    const missingEvidence = [];
    if (!readingCompleted) missingEvidence.push(`必修閱讀尚缺 ${reqTotal - reqRead} 章`);
    if (!quizPassed) missingEvidence.push(`必修測驗尚缺 ${reqTotal - reqQuizPassed} 章達標`);
    if (rule?.requireSimLabs && hasWeekSimLabs && !labCompleted) {
      missingEvidence.push(`尚缺 ${weekSimLabIds.length - weekLabsPassed} 項具核驗來源之獨立模擬 PASS 證據`);
    }
    if (w.week === 12 && !mockExamPassed80) missingEvidence.push('尚缺期中／模擬考實際成績 >= 80%');
    if (w.week === 23 && !assignmentCompleted) missingEvidence.push('尚缺核驗之 APB/SPI 專案與 Agentic DV Lab 交付證據');
    if (w.week === 24 && !assignmentCompleted) missingEvidence.push('尚缺模擬考 >=80%、錯題歸零、獨立核驗專案與最終評量');
    if (!assignmentCompleted && ![12, 23, 24].includes(w.week)) missingEvidence.push(`實作任務狀態：${assignmentStatus}`);

    const qualificationStatus = weekQualified
      ? 'QUALIFIED'
      : (courseworkCompleted
        ? (assignmentStatus === 'PENDING_REVIEW' ? 'PENDING_REVIEW' : 'MISSING_EVIDENCE')
        : (reqRead > 0 || reqQuizPassed > 0 ? 'IN_PROGRESS' : 'NOT_STARTED'));

    const percent = Math.round(readingPercent * 0.35 + quizPercent * 0.35 + practicalPercent * 0.30);

    return {
      week: w.week,
      phase: w.phase,
      title: w.title,
      weeklyObjectives: w.weeklyObjectives,
      standardHours: w.estimatedHours,
      professionalHours: w.estimatedHours + proExtraHours,
      estimatedHours,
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
      actionRoute: rule?.actionRoute || '/dashboard',
      actionLabel: rule?.actionLabel || '前往本週任務',
      percent,
      completed: weekQualified,
      requiredChapters: w.requiredChapters,
      practicalAssignment: w.practicalAssignment,
      completionCriteria: w.completionCriteria,
    };
  });

  const qualifiedWeeks = weeks.filter(w => w.weekQualified).length;
  const courseworkCompletedWeeks = weeks.filter(w => w.courseworkCompleted).length;
  const currentWeek = weeks.find(w => !w.weekQualified) || weeks[weeks.length - 1];

  return {
    totalWeeks: weeks.length,
    qualifiedWeeks,
    courseworkCompletedWeeks,
    bootcampQualified: qualifiedWeeks === weeks.length,
    currentWeek,
    weeks,
  };
}
