// M4-02 Weekly Qualification Engine
// Evaluates all 24 Bootcamp weeks deterministically against WEEKLY_QUALIFICATION_RULES,
// separating reading, quiz, lab, practical assignment, assessment, and formal qualification.
import { BOOTCAMP_24_WEEKS, getProfessionalDeliverablesForWeek } from '../data/bootcampPlan.js';
import { getWeeklyQualificationRule } from '../data/weeklyQualificationRules.js';

const VALID_PROVENANCE = new Set([
  'local-simulation-verified',
  'remote-simulation-verified',
  'instructor-reviewed',
  'self-reported',
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
  'Self-Reported',
]);
const NON_INDEPENDENT_MODES = new Set(['demonstration', 'guided-lab']);

function isIndependentLabPass(rec, chapterId, activePathId) {
  if (!rec || typeof rec !== 'object' || rec.status !== 'PASS') return false;
  const prov = rec.evidenceProvenance || rec.provenance || 'Local Simulation Verified';
  if (!VALID_PROVENANCE.has(prov)) return false;
  if (rec.assessmentMode && NON_INDEPENDENT_MODES.has(rec.assessmentMode)) return false;
  if (Array.isArray(rec.applicablePathIds) && rec.applicablePathIds.length > 0 && activePathId && !rec.applicablePathIds.includes(activePathId)) {
    return false;
  }
  if (rec.chapterId && rec.chapterId !== chapterId) return false;
  return true;
}

export function evaluateWeeklyQualification(progress = {}, graph = { chapters: [] }, options = {}) {
  const nodeById = new Map((graph?.chapters || []).map(n => [n.id, n]));
  const bootcampTrack = options.bootcampTrack || progress.bootcampTrack || 'standard';
  const activePathId = options.pathId || progress.activeLearningPath || 'verification-engineer-bootcamp';
  const studentLabMap = (progress.labExecutions && typeof progress.labExecutions === 'object') ? progress.labExecutions : {};
  const bugHuntSolvedCount = Object.keys(progress.bugHuntSolved || {}).length;
  const completedProjectsCount = Object.values(progress.projectEvidence || {}).filter(p => p?.status === 'completed' && p?.creditGranted !== false).length;
  const examCount = (progress.examHistory || []).length;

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
    if (rule?.verificationType === 'final-qualification') {
      assignmentCompleted = completedProjectsCount >= (rule.minVerifiedProjects || 1) && examCount >= (rule.minExams || 1);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (rule?.verificationType === 'project-challenge') {
      assignmentCompleted = completedProjectsCount >= (rule.minVerifiedProjects || 1);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'MISSING_EVIDENCE';
    } else if (rule?.verificationType === 'debug-and-sim') {
      assignmentCompleted = bugHuntSolvedCount >= (rule.minBugHunts || 1) || (hasWeekSimLabs && labCompleted);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else if (rule?.verificationType === 'midterm-assessment') {
      assignmentCompleted = examCount >= (rule.minExams || 1);
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else if (rule?.requireSimLabs && hasWeekSimLabs) {
      assignmentCompleted = labCompleted;
      assignmentStatus = labCompleted ? 'PASSED' : 'NOT_EXECUTED';
    } else {
      const explicit = progress.weeklyAssignments?.[w.week];
      assignmentCompleted = explicit?.status === 'VERIFIED';
      assignmentStatus = assignmentCompleted ? 'PASSED' : 'PENDING_REVIEW';
    }

    const assessmentPassed = quizPassed && (rule?.minDiagnosticScore
      ? (progress.diagnosticResult?.overallAccuracy ?? 0) >= rule.minDiagnosticScore
      : true);
    const competencyVerified = assignmentCompleted && (!rule?.requireSimLabs || labCompleted);
    const weekQualified = courseworkCompleted && assessmentPassed && assignmentCompleted && competencyVerified;
    const practicalPercent = hasWeekSimLabs
      ? Math.round((weekLabsPassed / weekSimLabIds.length) * 100)
      : (assignmentCompleted ? 100 : 0);

    const missingEvidence = [];
    if (!readingCompleted) missingEvidence.push(`必修閱讀尚缺 ${reqTotal - reqRead} 章`);
    if (!quizPassed) missingEvidence.push(`必修測驗尚缺 ${reqTotal - reqQuizPassed} 章達標`);
    if (rule?.requireSimLabs && hasWeekSimLabs && !labCompleted) {
      missingEvidence.push(`尚缺 ${weekSimLabIds.length - weekLabsPassed} 項實作模擬 PASS 證據`);
    }
    if (!assignmentCompleted) missingEvidence.push(`實作任務狀態：${assignmentStatus}`);
    if (rule?.minDiagnosticScore && !assessmentPassed && quizPassed) {
      missingEvidence.push(`尚缺階段診斷 >= ${rule.minDiagnosticScore}%`);
    }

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
