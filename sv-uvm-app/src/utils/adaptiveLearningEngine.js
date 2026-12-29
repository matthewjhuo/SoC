// M4-05C & M4-05D Offline Multi-Component Time Estimation & Adaptive Spaced Repetition Engine
// - Strictly separates Reading / Quiz / Practice / Debug / Project / Review hours.
// - Never treats unassessed, not-run, or tool-unsupported skills as weakness.
import { getLearningPathById } from '../data/learningPaths.js';
import { getBootcampWorkloadSummary } from '../data/bootcampPlan.js';

export const SPACED_REPETITION_INTERVALS_DAYS = Object.freeze([1, 3, 7, 14, 30]);

/**
 * M4-05C: Multi-component learning time estimation.
 */
export function estimateLearningTime(progress = {}, graph = { chapters: [] }, options = {}) {
  const pathObj = getLearningPathById(options.pathId || progress.activeLearningPath);
  const weeklyHours = Math.max(1, Math.min(60, Number(options.weeklyHours) || 8));
  const nodeById = new Map((graph?.chapters || []).map(n => [n.id, n]));
  const bootcampTrack = options.bootcampTrack || progress.bootcampTrack || 'standard';
  const workload = getBootcampWorkloadSummary();

  let readingMins = 0;
  let quizMins = 0;
  let remainingReadingMins = 0;
  let remainingQuizMins = 0;

  for (const chId of pathObj.chapterIds) {
    const node = nodeById.get(chId);
    const est = node?.estimatedMinutes || 30;
    const chRead = Math.round(est * 0.7);
    const chQuiz = Math.round(est * 0.3);
    readingMins += chRead;
    quizMins += chQuiz;
    if (!progress.completed?.[chId]) remainingReadingMins += chRead;
    const qr = progress.quizzes?.[chId];
    const passed = qr?.best?.total > 0 && (qr.best.score / qr.best.total) * 100 >= 80;
    if (!passed) remainingQuizMins += chQuiz;
  }

  const readingHours = Number((readingMins / 60).toFixed(1));
  const quizHours = Number((quizMins / 60).toFixed(1));

  // Derive total training hours from path/track, then allocate explicit non-reading components
  const targetTotalHours = pathObj.id === 'verification-engineer-bootcamp'
    ? (bootcampTrack === 'professional' ? workload.professionalTrackHours : workload.standardTrackHours)
    : Math.max(pathObj.estimatedHours || 40, Math.ceil(readingHours + quizHours + 12));

  const extraHandsOnHours = Math.max(0, Number((targetTotalHours - readingHours - quizHours).toFixed(1)));
  const practiceHours = Number((extraHandsOnHours * 0.42).toFixed(1));
  const debugHours = Number((extraHandsOnHours * 0.18).toFixed(1));
  const projectHours = Number((extraHandsOnHours * 0.28).toFixed(1));
  const reviewHours = Number((extraHandsOnHours - practiceHours - debugHours - projectHours).toFixed(1));

  const labsDone = Object.values(progress.labExecutions || {}).filter(l => l?.status === 'PASS').length;
  const bugsDone = Object.keys(progress.bugHuntSolved || {}).length;
  const projsDone = Object.values(progress.projectEvidence || {}).filter(p => p?.status === 'completed' && p?.creditGranted !== false).length;

  const remPractice = Math.max(0, Number((practiceHours - labsDone * 1.5).toFixed(1)));
  const remDebug = Math.max(0, Number((debugHours - bugsDone * 1.5).toFixed(1)));
  const remProject = Math.max(0, Number((projectHours - projsDone * 8).toFixed(1)));
  const remReview = reviewHours;
  const remainingReadingHours = Number((remainingReadingMins / 60).toFixed(1));
  const remainingQuizHours = Number((remainingQuizMins / 60).toFixed(1));

  const totalTrainingHours = Number((readingHours + quizHours + practiceHours + debugHours + projectHours + reviewHours).toFixed(1));
  const remainingTrainingHours = Number((remainingReadingHours + remainingQuizHours + remPractice + remDebug + remProject + remReview).toFixed(1));
  const estimatedWeeksRemaining = Math.max(0, Math.ceil(remainingTrainingHours / weeklyHours));
  const estimatedCompletionDate = new Date(Date.now() + estimatedWeeksRemaining * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return {
    pathId: pathObj.id,
    weeklyHours,
    readingHours,
    quizHours,
    practiceHours,
    debugHours,
    projectHours,
    reviewHours,
    totalTrainingHours,
    remainingReadingAndQuizHours: Number((remainingReadingHours + remainingQuizHours).toFixed(1)),
    remainingTrainingHours,
    estimatedWeeksRemaining,
    estimatedCompletionDate,
    isEstimateOnly: !(Array.isArray(progress.studyDays) && progress.studyDays.length >= 7),
  };
}

/**
 * M4-05D: Spaced repetition interval calculation (1, 3, 7, 14, 30 days).
 */
export function computeNextReviewSchedule(quizRecord, wrongCount = 0, nowMs = Date.now()) {
  if (!quizRecord?.latest?.total) return null;
  const acc = Math.round((quizRecord.latest.score / quizRecord.latest.total) * 100);
  const attempts = quizRecord.attempts || 1;

  let stageIndex = 0;
  if (wrongCount > 0 || acc < 70) {
    stageIndex = 0; // Reset to 1 day on errors
  } else if (acc < 85) {
    stageIndex = Math.min(1, attempts - 1); // 1 or 3 days
  } else {
    stageIndex = Math.min(SPACED_REPETITION_INTERVALS_DAYS.length - 1, attempts);
  }
  const intervalDays = SPACED_REPETITION_INTERVALS_DAYS[stageIndex];
  const lastAt = quizRecord.lastAttemptAt ? Date.parse(quizRecord.lastAttemptAt) : nowMs;
  const baseMs = Number.isFinite(lastAt) ? lastAt : nowMs;
  const dueAtMs = baseMs + intervalDays * 24 * 60 * 60 * 1000;

  return {
    intervalDays,
    stageIndex,
    dueAt: new Date(dueAtMs).toISOString(),
    isDueNow: dueAtMs <= nowMs,
    reason: wrongCount > 0
      ? `尚有 ${wrongCount} 題錯題，排程 ${intervalDays} 天內強化複習`
      : `最近正確率 ${acc}%（第 ${attempts} 次作答），排程 ${intervalDays} 天後間隔複習`,
  };
}

/**
 * M4-05D: Explainable offline Adaptive Learning Plan.
 * NEVER classifies unassessed/not-run/unsupported dimensions as weak!
 */
export function buildAdaptiveLearningPlan(progress = {}, graph = { chapters: [] }, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const nodeById = new Map((graph?.chapters || []).map(n => [n.id, n]));
  const timeEstimate = estimateLearningTime(progress, graph, options);

  // Weak skill detection ONLY from actual assessed quizzes with accuracy < 75% or active wrong questions
  const weakSkills = [];
  const prerequisiteReinforcement = [];
  const reviewQueue = [];

  for (const [chId, rec] of Object.entries(progress.quizzes || {})) {
    if (!rec?.latest?.total) continue;
    const node = nodeById.get(chId);
    if (!node) continue;
    const acc = Math.round((rec.latest.score / rec.latest.total) * 100);
    const wrongCount = (progress.wrongQuestions?.[chId] || []).length;
    const sr = computeNextReviewSchedule(rec, wrongCount, nowMs);
    if (sr) {
      reviewQueue.push({ chapterId: chId, title: node.title, acc, wrongCount, ...sr });
    }
    if (acc < 75 || wrongCount >= 2) {
      weakSkills.push({ chapterId: chId, domain: node.domain, accuracy: acc, wrongCount });
      for (const pre of (node.prerequisites || [])) {
        if (!progress.completed?.[pre]) {
          prerequisiteReinforcement.push({ forChapter: chId, prerequisiteId: pre, title: nodeById.get(pre)?.title || pre });
        }
      }
    }
  }

  reviewQueue.sort((a, b) => a.intervalDays - b.intervalDays || b.wrongCount - a.wrongCount);

  return {
    timeEstimate,
    weakSkills,
    prerequisiteReinforcement: prerequisiteReinforcement.slice(0, 6),
    spacedRepetitionQueue: reviewQueue.slice(0, 12),
    suggestedNextLab: Object.keys(progress.labExecutions || {}).length === 0 ? '/first-rtl-lab' : '/playground',
    recommendedProject: Object.keys(progress.projectEvidence || {}).length === 0 ? 'sync-fifo-v1' : 'apb-regbank-v1',
    learningStreakDays: Array.isArray(progress.studyDays) ? progress.studyDays.length : 0,
  };
}
