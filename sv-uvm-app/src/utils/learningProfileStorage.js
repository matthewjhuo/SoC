// Learning Intelligence Profile Storage, Schema Versioning (v3), Migration, Backup & Recovery
// M2-09 + M2.1 P1-01 (Strict separation of Student Lab Execution Evidence & Project Evidence)
// Preserves 100% backward compatibility with soc_learning_progress_v1, sv_uvm_progress,
// soc_entitlement_state_v1, bookmarks, wrong question bank, quiz results, and Privacy JSON export/import.

import {
  PROGRESS_KEY,
  LEGACY_PROGRESS_KEY,
  PROGRESS_EVENT,
  readLearningProgress,
  importLearningProgressJson,
} from './learningProgress.js';
import { DEFAULT_LEARNING_PATH_ID, LEARNING_PATHS } from '../data/learningPaths.js';
import { evaluateCreditEligibility } from './dvCompetencyRubric.js';

export const PROFILE_SCHEMA_VERSION = 5;
export const PROFILE_KEY = 'soc_learning_profile_v2';
export const BACKUP_KEY = 'soc_learning_backup_v2';
export const PROFILE_EVENT = 'soc-learning-profile-changed';

export const EVIDENCE_PROVENANCE_LEVELS = Object.freeze([
  'Self-Reported',
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]);
const VALID_PROVENANCE_SET = new Set(EVIDENCE_PROVENANCE_LEVELS);
const VERIFIED_PROVENANCE_SET = new Set([
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]);
const VALID_ASSESSMENT_MODES = new Set([
  'demonstration',
  'guided-lab',
  'rtl-challenge',
  'verification-challenge',
  'instructor-assessment',
]);
const INDEPENDENT_CREDIT_MODES = new Set([
  'rtl-challenge',
  'verification-challenge',
  'instructor-assessment',
]);

/**
 * Single authoritative score extractor for Playground/Runner results (M4.2 P0-01).
 * NEVER falls back to 100 when mutationScore or normalizedScore is missing!
 */
export function extractCanonicalRunScores(runEvidence = {}, assessmentMode = null) {
  const mode = assessmentMode || runEvidence.assessmentMode || null;
  const rawMutScore = runEvidence.mutationReport?.mutationScore;
  const mutationScore = (typeof rawMutScore === 'number' && Number.isFinite(rawMutScore) && rawMutScore >= 0 && rawMutScore <= 100)
    ? Math.round(rawMutScore * 100) / 100
    : null;
  const rawNormScore = runEvidence.normalizedScore;
  const explicitNormScore = (typeof rawNormScore === 'number' && Number.isFinite(rawNormScore) && rawNormScore >= 0 && rawNormScore <= 100)
    ? Math.round(rawNormScore * 100) / 100
    : null;

  if (mode === 'verification-challenge') {
    // Verification Challenge score MUST come from mutationReport.mutationScore; missing => null (Not Assessed)
    return {
      score: mutationScore,
      mutationScore,
      normalizedScore: explicitNormScore ?? mutationScore,
    };
  }
  if (mode === 'rtl-challenge') {
    if (explicitNormScore !== null) {
      return { score: explicitNormScore, mutationScore, normalizedScore: explicitNormScore };
    }
    if (typeof runEvidence.score === 'number' && Number.isFinite(runEvidence.score) && runEvidence.score >= 0 && runEvidence.score <= 100) {
      const s = Math.round(runEvidence.score * 100) / 100;
      return { score: s, mutationScore, normalizedScore: s };
    }
    const passedSc = runEvidence.passedScenarios ?? runEvidence.dynamicEvidence?.passedScenarios;
    const totalSc = runEvidence.totalScenarios ?? runEvidence.dynamicEvidence?.totalScenarios;
    if (typeof passedSc === 'number' && typeof totalSc === 'number' && totalSc > 0) {
      const s = Math.round((Math.min(passedSc, totalSc) / totalSc) * 10000) / 100;
      return { score: s, mutationScore, normalizedScore: s };
    }
    return { score: null, mutationScore, normalizedScore: null };
  }
  return { score: null, mutationScore, normalizedScore: explicitNormScore };
}

const VALID_PATH_IDS = new Set(LEARNING_PATHS.map(p => p.id));
const VALID_BOOTCAMP_TRACKS = new Set(['standard', 'professional']);

export function createDefaultProfile() {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    activeLearningPath: DEFAULT_LEARNING_PATH_ID,
    bootcampTrack: 'standard',
    pathSwitchHistory: [],
    diagnosticResult: null,
    diagnosticHistory: [],
    // P1-01 / M3-07: Explicit student hands-on evidence ONLY (NEVER auto-populated from reading or quizzes!)
    labExecutions: {},
    projectEvidence: {},
    finalAssessment: null,
    agenticDvQualified: false,
    playgroundRuns: [],
    migratedFromV1At: null,
    migratedFromV2At: null,
    migratedFromV3At: null,
    migratedFromV4At: null,
    updatedAt: null,
  };
}

function sanitizeDiagnosticSummary(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!Number.isInteger(raw.overallAccuracy) || raw.overallAccuracy < 0 || raw.overallAccuracy > 100) return null;
  return {
    engineVersion: typeof raw.engineVersion === 'string' ? raw.engineVersion : '1.0.0',
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : null,
    totalCorrect: Number.isInteger(raw.totalCorrect) ? raw.totalCorrect : 0,
    totalQuestions: Number.isInteger(raw.totalQuestions) ? raw.totalQuestions : 20,
    overallAccuracy: raw.overallAccuracy,
    level: typeof raw.level === 'string' ? raw.level : 'beginner',
    levelLabel: typeof raw.levelLabel === 'string' ? raw.levelLabel : '',
    ruleApplied: typeof raw.ruleApplied === 'string' ? raw.ruleApplied : 'R-DIAG-01',
    recommendedPathId: VALID_PATH_IDS.has(raw.recommendedPathId) ? raw.recommendedPathId : DEFAULT_LEARNING_PATH_ID,
    recommendedStartChapter: typeof raw.recommendedStartChapter === 'string' ? raw.recommendedStartChapter : 'fnd-ch1',
    recommendedPrerequisites: Array.isArray(raw.recommendedPrerequisites)
      ? raw.recommendedPrerequisites.filter(x => typeof x === 'string').slice(0, 12)
      : [],
    domainBreakdown: Array.isArray(raw.domainBreakdown)
      ? raw.domainBreakdown.filter(d => d && typeof d.id === 'string' && Number.isInteger(d.accuracy)).slice(0, 12)
      : [],
    decisionTrace: Array.isArray(raw.decisionTrace)
      ? raw.decisionTrace.filter(x => typeof x === 'string').slice(0, 10)
      : [],
  };
}

function sanitizeLabExecutions(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [chId, rec] of Object.entries(raw)) {
    if (!chId || !rec || typeof rec !== 'object') continue;
    if (rec.status !== 'PASS') continue;
    if (typeof rec.simulator !== 'string' || !rec.simulator.trim()) continue;
    const provenance = VALID_PROVENANCE_SET.has(rec.provenance) ? rec.provenance : 'Self-Reported';
    const assessmentMode = VALID_ASSESSMENT_MODES.has(rec.assessmentMode) ? rec.assessmentMode : null;
    const runId = typeof rec.runId === 'string' && rec.runId.trim() ? rec.runId.trim().slice(0, 80) : null;
    const sourceHash = typeof rec.sourceHash === 'string' && rec.sourceHash.trim() ? rec.sourceHash.trim().slice(0, 64) : null;
    // M4.2 P0-03 Fail-Closed: independent credit requires verified provenance + independent mode + runId + sourceHash
    const canHoldCredit =
      rec.creditGranted === true &&
      VERIFIED_PROVENANCE_SET.has(provenance) &&
      INDEPENDENT_CREDIT_MODES.has(assessmentMode) &&
      Boolean(runId) &&
      Boolean(sourceHash);
    out[chId] = {
      status: 'PASS',
      simulator: rec.simulator.trim().slice(0, 60),
      passLine: typeof rec.passLine === 'string' ? rec.passLine.slice(0, 200) : 'PASS',
      evidenceType: typeof rec.evidenceType === 'string' ? rec.evidenceType.slice(0, 40) : 'local-sim-log',
      assessmentMode,
      creditGranted: canHoldCredit,
      competencyVerified: canHoldCredit && rec.competencyVerified === true,
      provenance,
      runId,
      sourceHash,
      executedAt: typeof rec.executedAt === 'string' ? rec.executedAt : null,
    };
  }
  return out;
}

function sanitizeProjectEvidence(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [projId, rec] of Object.entries(raw)) {
    if (!projId || !rec || typeof rec !== 'object') continue;
    if (rec.status !== 'completed') continue;
    const provenance = VALID_PROVENANCE_SET.has(rec.provenance) ? rec.provenance : 'Self-Reported';
    const assessmentMode = VALID_ASSESSMENT_MODES.has(rec.assessmentMode) ? rec.assessmentMode : null;
    const score = (typeof rec.score === 'number' && Number.isFinite(rec.score) && rec.score >= 0 && rec.score <= 100)
      ? rec.score
      : null;
    const mutationScore = (typeof rec.mutationScore === 'number' && Number.isFinite(rec.mutationScore) && rec.mutationScore >= 0 && rec.mutationScore <= 100)
      ? rec.mutationScore
      : null;
    const normalizedScore = (typeof rec.normalizedScore === 'number' && Number.isFinite(rec.normalizedScore) && rec.normalizedScore >= 0 && rec.normalizedScore <= 100)
      ? rec.normalizedScore
      : null;
    out[projId] = {
      projectId: projId,
      status: 'completed',
      title: typeof rec.title === 'string' ? rec.title.slice(0, 120) : projId,
      evidenceNote: typeof rec.evidenceNote === 'string' ? rec.evidenceNote.slice(0, 300) : '',
      provenance,
      runId: typeof rec.runId === 'string' && rec.runId.trim() ? rec.runId.trim().slice(0, 80) : null,
      sourceHash: typeof rec.sourceHash === 'string' ? rec.sourceHash.slice(0, 64) : null,
      submittedRtlHash: typeof rec.submittedRtlHash === 'string' ? rec.submittedRtlHash.slice(0, 64) : null,
      submittedTbHash: typeof rec.submittedTbHash === 'string' ? rec.submittedTbHash.slice(0, 64) : null,
      executedRtlHash: typeof rec.executedRtlHash === 'string' ? rec.executedRtlHash.slice(0, 64) : null,
      executedTbHash: typeof rec.executedTbHash === 'string' ? rec.executedTbHash.slice(0, 64) : null,
      graderVersion: typeof rec.graderVersion === 'string' ? rec.graderVersion.slice(0, 40) : null,
      simulator: typeof rec.simulator === 'string' ? rec.simulator.slice(0, 60) : null,
      simulatorVersion: typeof rec.simulatorVersion === 'string' ? rec.simulatorVersion.slice(0, 80) : null,
      verificationStatus: typeof rec.verificationStatus === 'string' ? rec.verificationStatus.slice(0, 30) : null,
      assessmentMode,
      creditGranted: rec.creditGranted === true && VERIFIED_PROVENANCE_SET.has(provenance),
      competencyVerified: rec.competencyVerified === true && rec.creditGranted === true && VERIFIED_PROVENANCE_SET.has(provenance),
      score,
      mutationScore,
      normalizedScore,
      mutationReport: (rec.mutationReport && typeof rec.mutationReport === 'object' && !Array.isArray(rec.mutationReport))
        ? {
            requiredMutantCount: rec.mutationReport.requiredMutantCount ?? null,
            executedMutantCount: rec.mutationReport.executedMutantCount ?? null,
            detectedCount: rec.mutationReport.detectedCount ?? null,
            executionCompleteness: rec.mutationReport.executionCompleteness ?? null,
            goldenDutPassRate: rec.mutationReport.goldenDutPassRate ?? null,
            goldenPassed: typeof rec.mutationReport.goldenPassed === 'boolean' ? rec.mutationReport.goldenPassed : undefined,
            mutationScore: rec.mutationReport.mutationScore ?? null,
            passed: Boolean(rec.mutationReport.passed),
            outcomes: Array.isArray(rec.mutationReport.outcomes)
              ? rec.mutationReport.outcomes.map(o => ({
                  mutationId: o.mutationId || o.id || null,
                  classification: o.classification ?? null,
                  status: o.status ?? null,
                  detected: typeof o.detected === 'boolean' ? o.detected : undefined,
                }))
              : undefined,
          }
        : null,
      executionTimestamp: typeof rec.executionTimestamp === 'string' ? rec.executionTimestamp : (typeof rec.verifiedAt === 'string' ? rec.verifiedAt : null),
      verifiedAt: typeof rec.verifiedAt === 'string' ? rec.verifiedAt : null,
      revoked: Boolean(rec.revoked),
      stale: Boolean(rec.stale),
      completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : null,
      reviewId: typeof rec.reviewId === 'string' ? rec.reviewId.slice(0, 80) : null,
      reviewer: typeof rec.reviewer === 'string' ? rec.reviewer.slice(0, 80) : null,
      reviewedAt: typeof rec.reviewedAt === 'string' ? rec.reviewedAt : null,
    };
  }
  return out;
}

function sanitizeProfileObject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (![1, 2, 3, 4, 5].includes(raw.schemaVersion)) return null;
  const activeLearningPath = VALID_PATH_IDS.has(raw.activeLearningPath)
    ? raw.activeLearningPath
    : DEFAULT_LEARNING_PATH_ID;
  const bootcampTrack = VALID_BOOTCAMP_TRACKS.has(raw.bootcampTrack) ? raw.bootcampTrack : 'standard';
  const pathSwitchHistory = Array.isArray(raw.pathSwitchHistory)
    ? raw.pathSwitchHistory
        .filter(e => e && VALID_PATH_IDS.has(e.to) && typeof e.switchedAt === 'string')
        .slice(0, 30)
    : [];
  const diagnosticResult = sanitizeDiagnosticSummary(raw.diagnosticResult);
  const diagnosticHistory = Array.isArray(raw.diagnosticHistory)
    ? raw.diagnosticHistory.map(sanitizeDiagnosticSummary).filter(Boolean).slice(0, 15)
    : [];
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    activeLearningPath,
    bootcampTrack,
    pathSwitchHistory,
    diagnosticResult,
    diagnosticHistory,
    labExecutions: sanitizeLabExecutions(raw.labExecutions),
    projectEvidence: sanitizeProjectEvidence(raw.projectEvidence),
    finalAssessment: (raw.finalAssessment && typeof raw.finalAssessment === 'object' && !Array.isArray(raw.finalAssessment))
      ? raw.finalAssessment
      : null,
    agenticDvQualified: Boolean(raw.agenticDvQualified),
    playgroundRuns: Array.isArray(raw.playgroundRuns) ? raw.playgroundRuns.filter(r => r && typeof r.runId === 'string').slice(0, 30) : [],
    migratedFromV1At: typeof raw.migratedFromV1At === 'string' ? raw.migratedFromV1At : null,
    migratedFromV2At: typeof raw.migratedFromV2At === 'string' ? raw.migratedFromV2At : null,
    migratedFromV3At: typeof raw.migratedFromV3At === 'string' ? raw.migratedFromV3At : (raw.schemaVersion === 3 ? new Date().toISOString() : null),
    migratedFromV4At: typeof raw.migratedFromV4At === 'string' ? raw.migratedFromV4At : (raw.schemaVersion === 4 ? new Date().toISOString() : null),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

export function readLearningProfile(storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const raw = target?.getItem?.(PROFILE_KEY);
    if (raw) {
      const clean = sanitizeProfileObject(JSON.parse(raw));
      if (clean) return clean;
    }
  } catch {
    // Fallback safely to default profile
  }
  return createDefaultProfile();
}

export function saveLearningProfile(storage, profile) {
  const clean = sanitizeProfileObject({ ...profile, schemaVersion: PROFILE_SCHEMA_VERSION }) || createDefaultProfile();
  try {
    const target = storage ?? globalThis.localStorage;
    target?.setItem?.(PROFILE_KEY, JSON.stringify(clean));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROFILE_EVENT));
    return { saved: true, profile: clean };
  } catch {
    return { saved: false, profile: clean };
  }
}

export function setActiveLearningPath(storage, pathId, now = new Date().toISOString()) {
  if (!VALID_PATH_IDS.has(pathId)) {
    return { saved: false, error: `Unknown learning path: ${pathId}`, profile: readLearningProfile(storage) };
  }
  const current = readLearningProfile(storage);
  const next = {
    ...current,
    activeLearningPath: pathId,
    pathSwitchHistory: current.activeLearningPath !== pathId
      ? [{ from: current.activeLearningPath, to: pathId, switchedAt: now }, ...current.pathSwitchHistory].slice(0, 30)
      : current.pathSwitchHistory,
    updatedAt: now,
  };
  return saveLearningProfile(storage, next);
}

export function setBootcampTrack(storage, trackId, now = new Date().toISOString()) {
  if (!VALID_BOOTCAMP_TRACKS.has(trackId)) {
    return { saved: false, error: `Unknown bootcamp track: ${trackId}`, profile: readLearningProfile(storage) };
  }
  const current = readLearningProfile(storage);
  return saveLearningProfile(storage, { ...current, bootcampTrack: trackId, updatedAt: now });
}

/**
 * Explicitly record verified student lab simulation execution evidence (P1-01).
 * NEVER inferred automatically from chapter reading or quiz scores.
 */
export function recordStudentLabExecution(storage, chapterId, meta = {}, now = new Date().toISOString()) {
  if (typeof chapterId !== 'string' || !chapterId.trim()) {
    return { saved: false, error: 'Invalid chapterId', profile: readLearningProfile(storage) };
  }
  if (meta.status !== 'PASS' || typeof meta.simulator !== 'string' || !meta.simulator.trim()) {
    return { saved: false, error: 'Lab execution requires explicit PASS status and simulator name', profile: readLearningProfile(storage) };
  }
  // M4.2 P0-03 Fail-Closed: NEVER default provenance to 'Local Simulation Verified',
  // NEVER default assessmentMode to 'rtl-challenge', and NEVER default creditGranted to true!
  const provenance = VALID_PROVENANCE_SET.has(meta.provenance) ? meta.provenance : 'Self-Reported';
  const assessmentMode = VALID_ASSESSMENT_MODES.has(meta.assessmentMode) ? meta.assessmentMode : null;
  const runId = typeof meta.runId === 'string' && meta.runId.trim() ? meta.runId.trim() : null;
  const sourceHash = typeof meta.sourceHash === 'string' && meta.sourceHash.trim() ? meta.sourceHash.trim() : null;
  const creditGranted =
    meta.creditGranted === true &&
    VERIFIED_PROVENANCE_SET.has(provenance) &&
    INDEPENDENT_CREDIT_MODES.has(assessmentMode) &&
    Boolean(runId) &&
    Boolean(sourceHash);
  const competencyVerified = creditGranted && meta.competencyVerified === true;

  const current = readLearningProfile(storage);
  const next = {
    ...current,
    labExecutions: {
      ...current.labExecutions,
      [chapterId.trim()]: {
        chapterId: chapterId.trim(),
        projectId: meta.projectId || null,
        skillIds: Array.isArray(meta.skillIds) ? meta.skillIds : [],
        applicablePathIds: Array.isArray(meta.applicablePathIds) ? meta.applicablePathIds : [],
        assessmentMode,
        status: 'PASS',
        verificationStatus: meta.verificationStatus || 'PASS',
        creditGranted,
        competencyVerified,
        simulator: meta.simulator.trim(),
        passLine: typeof meta.passLine === 'string' ? meta.passLine : 'PASS',
        evidenceType: meta.evidenceType || 'self-reported-log',
        provenance,
        runId,
        sourceHash,
        timestamp: now,
        executedAt: now,
      },
    },
    updatedAt: now,
  };
  return saveLearningProfile(storage, next);
}

export function saveFinalAssessmentRecord(storage, record = {}, now = new Date().toISOString()) {
  const current = readLearningProfile(storage);
  const prev = current.finalAssessment || {};
  // M4.4 P0-03: Re-submitting code or running a new simulation MUST invalidate any prior human approval!
  const codeOrRunChanged =
    (record.tbSource !== undefined && prev.tbSource !== undefined && record.tbSource !== prev.tbSource) ||
    (record.simulationEvidence?.runId && prev.simulationEvidence?.runId && record.simulationEvidence.runId !== prev.simulationEvidence.runId) ||
    (record.simulationEvidence?.submittedTbHash && prev.simulationEvidence?.submittedTbHash && record.simulationEvidence.submittedTbHash !== prev.simulationEvidence.submittedTbHash);

  const allowApproval = !codeOrRunChanged && record.humanReviewCompleted === true;
  const nextRecord = {
    ...prev,
    ...record,
    humanReviewCompleted: allowApproval,
    reviewStatus: allowApproval ? (record.reviewStatus || 'APPROVED') : 'PENDING_REVIEW',
    ...(allowApproval ? {} : {
      reviewer: null,
      reviewId: null,
      reviewedAt: null,
      reviewedRunId: null,
      reviewedTbHash: null,
    }),
    updatedAt: now,
  };
  return saveLearningProfile(storage, { ...current, finalAssessment: nextRecord, updatedAt: now });
}

/**
 * Explicitly record student project completion evidence (P1-01).
 */
export function recordProjectEvidence(storage, projectId, meta = {}, now = new Date().toISOString()) {
  if (typeof projectId !== 'string' || !projectId.trim()) {
    return { saved: false, error: 'Invalid projectId', profile: readLearningProfile(storage) };
  }
  const current = readLearningProfile(storage);
  const next = {
    ...current,
    projectEvidence: {
      ...current.projectEvidence,
      [projectId.trim()]: {
        status: 'completed',
        title: meta.title || projectId.trim(),
        evidenceNote: meta.evidenceNote || '',
        provenance: VALID_PROVENANCE_SET.has(meta.provenance) ? meta.provenance : 'Self-Reported',
        runId: meta.runId || null,
        sourceHash: meta.sourceHash || null,
        simulator: meta.simulator || null,
        completedAt: now,
      },
    },
    updatedAt: now,
  };
  return saveLearningProfile(storage, next);
}

/**
 * M3-07: Record a real Playground simulation/grading run into Schema v4 student evidence.
 * STRICT RULE: ONLY runs with verificationStatus === 'PASS' AND verified provenance
 * ('Local Simulation Verified' | 'Remote Simulation Verified' | 'Instructor Reviewed')
 * may update labExecutions & projectEvidence! Read-only demo / BLOCKED / FAIL runs NEVER grant PASS.
 */
export function recordPlaygroundVerification(storage, projectId, runEvidence, options = {}) {
  const now = options.now || new Date().toISOString();
  const current = readLearningProfile(storage);
  if (!runEvidence || typeof runEvidence !== 'object' || !runEvidence.runId) {
    return { saved: false, promoted: false, creditGranted: false, error: 'Missing runEvidence.runId', profile: current };
  }
  const provenance = runEvidence.evidenceProvenance || null;
  const eligibility = evaluateCreditEligibility(runEvidence, options);

  const runSummary = {
    runId: runEvidence.runId,
    projectId,
    assessmentMode: runEvidence.assessmentMode || options.assessmentMode || 'demonstration',
    graderVersion: runEvidence.graderVersion || null,
    simulator: runEvidence.simulator || 'unknown',
    simulatorVersion: runEvidence.simulatorVersion || 'unknown',
    submittedRtlHash: runEvidence.submittedRtlHash || runEvidence.sourceHash || null,
    submittedTbHash: runEvidence.submittedTbHash || runEvidence.testbenchHash || null,
    executedRtlHash: runEvidence.executedRtlHash || null,
    executedTbHash: runEvidence.executedTbHash || null,
    referenceGraderHash: runEvidence.referenceGraderHash || null,
    workspaceManifestHash: runEvidence.workspaceManifestHash || null,
    simulationSeed: runEvidence.simulationSeed ?? null,
    exitCode: runEvidence.exitCode ?? null,
    verificationStatus: runEvidence.verificationStatus || 'NOT_RUN',
    provenance: provenance || 'Unverified',
    executionPassed: eligibility.executionPassed,
    assessmentPassed: eligibility.assessmentPassed,
    creditGranted: eligibility.creditGranted,
    competencyVerified: eligibility.competencyVerified,
    classification: eligibility.classification,
    submissionQualification: runEvidence.submissionQualification || null,
    dynamicEvidence: runEvidence.dynamicEvidence || null,
    mutationScore: runEvidence.mutationReport?.mutationScore ?? null,
    timestamp: runEvidence.timestamp || now,
  };

  const next = {
    ...current,
    playgroundRuns: [runSummary, ...(current.playgroundRuns || [])].slice(0, 30),
    updatedAt: now,
  };

  if (eligibility.labExecutionCredit) {
    // P0-01: Preserve assessmentMode/creditGranted/competencyVerified on labExecutions so
    // Guided Lab progress never leaks into independent RTL Design competency after reload/export/import!
    const existingEntry = current.labExecutions?.[projectId];
    const keepHigherCredit = existingEntry?.creditGranted === true && !eligibility.creditGranted;
    next.labExecutions = {
      ...current.labExecutions,
      [projectId]: keepHigherCredit
        ? existingEntry
        : {
            status: 'PASS',
            simulator: `${runEvidence.simulator} (${runEvidence.simulatorVersion || 'verified'})`,
            passLine: runEvidence.actualResult || 'PASS',
            evidenceType: `playground-${runSummary.assessmentMode}`,
            assessmentMode: runSummary.assessmentMode,
            creditGranted: eligibility.creditGranted,
            competencyVerified: eligibility.competencyVerified,
            provenance,
            runId: runEvidence.runId,
            sourceHash: runSummary.submittedRtlHash,
            executedAt: runEvidence.timestamp || now,
          },
    };
  }

  const scores = extractCanonicalRunScores(runEvidence, runSummary.assessmentMode);
  runSummary.mutationScore = scores.mutationScore;
  runSummary.normalizedScore = scores.normalizedScore;
  runSummary.score = scores.score;

  if (eligibility.creditGranted) {
    next.projectEvidence = {
      ...current.projectEvidence,
      [projectId]: {
        projectId,
        status: 'completed',
        title: options.title || projectId,
        evidenceNote: `Verified ${runSummary.assessmentMode} PASS (${runEvidence.simulator}, runId=${runEvidence.runId.slice(0, 8)})`,
        provenance,
        assessmentMode: runSummary.assessmentMode,
        creditGranted: true,
        competencyVerified: eligibility.competencyVerified,
        verificationStatus: runEvidence.verificationStatus,
        score: scores.score,
        mutationScore: scores.mutationScore,
        normalizedScore: scores.normalizedScore,
        mutationReport: runEvidence.mutationReport ? {
          requiredMutantCount: runEvidence.mutationReport.requiredMutantCount,
          executedMutantCount: runEvidence.mutationReport.executedMutantCount,
          detectedCount: runEvidence.mutationReport.detectedCount,
          executionCompleteness: runEvidence.mutationReport.executionCompleteness,
          goldenDutPassRate: runEvidence.mutationReport.goldenDutPassRate,
          goldenPassed: runEvidence.mutationReport.goldenPassed,
          mutationScore: runEvidence.mutationReport.mutationScore,
          passed: Boolean(runEvidence.mutationReport.passed),
          outcomes: Array.isArray(runEvidence.mutationReport.outcomes)
            ? runEvidence.mutationReport.outcomes.map(o => ({
                mutationId: o.mutationId || o.id || null,
                classification: o.classification ?? null,
                detected: typeof o.detected === 'boolean' ? o.detected : undefined,
              }))
            : undefined,
        } : null,
        runId: runEvidence.runId,
        sourceHash: runSummary.submittedRtlHash,
        submittedRtlHash: runSummary.submittedRtlHash,
        submittedTbHash: runSummary.submittedTbHash,
        executedRtlHash: runSummary.executedRtlHash,
        executedTbHash: runSummary.executedTbHash,
        graderVersion: runSummary.graderVersion,
        simulator: runEvidence.simulator,
        simulatorVersion: runSummary.simulatorVersion,
        executionTimestamp: runEvidence.timestamp || now,
        completedAt: runEvidence.timestamp || now,
        verifiedAt: runEvidence.timestamp || now,
      },
    };
  }

  const saved = saveLearningProfile(storage, next);
  return { ...saved, promoted: eligibility.creditGranted, eligibility };
}

export function saveDiagnosticAssessment(storage, evaluation, options = {}) {
  const now = options.now || new Date().toISOString();
  const summary = sanitizeDiagnosticSummary({ ...evaluation, completedAt: now });
  if (!summary) {
    return { saved: false, error: 'Invalid diagnostic evaluation payload', profile: readLearningProfile(storage) };
  }
  const current = readLearningProfile(storage);
  const next = {
    ...current,
    diagnosticResult: summary,
    diagnosticHistory: [summary, ...current.diagnosticHistory].slice(0, 15),
    activeLearningPath: options.applyRecommendedPath ? summary.recommendedPathId : current.activeLearningPath,
    updatedAt: now,
  };
  return saveLearningProfile(storage, next);
}

export function readCombinedLearningState(storage) {
  const progress = readLearningProgress(storage);
  const profile = readLearningProfile(storage);
  return {
    ...progress,
    schemaVersion: PROFILE_SCHEMA_VERSION,
    activeLearningPath: profile.activeLearningPath,
    bootcampTrack: profile.bootcampTrack,
    pathSwitchHistory: profile.pathSwitchHistory,
    diagnosticResult: profile.diagnosticResult,
    diagnosticHistory: profile.diagnosticHistory,
    labExecutions: profile.labExecutions,
    projectEvidence: profile.projectEvidence,
    playgroundRuns: profile.playgroundRuns || [],
    finalAssessment: profile.finalAssessment || null,
    agenticDvQualified: profile.agenticDvQualified === true,
    migratedFromV1At: profile.migratedFromV1At,
    migratedFromV2At: profile.migratedFromV2At,
    migratedFromV3At: profile.migratedFromV3At,
    migratedFromV4At: profile.migratedFromV4At,
  };
}

export function createLearningBackup(storage, reason = 'manual', now = new Date().toISOString()) {
  const target = storage ?? globalThis.localStorage;
  const snapshot = {
    backupSchemaVersion: PROFILE_SCHEMA_VERSION,
    createdAt: now,
    reason,
    rawV1: target?.getItem?.(PROGRESS_KEY) ?? null,
    rawLegacy: target?.getItem?.(LEGACY_PROGRESS_KEY) ?? null,
    progress: readLearningProgress(target),
    profile: readLearningProfile(target),
  };
  try {
    target?.setItem?.(BACKUP_KEY, JSON.stringify(snapshot));
    return { ok: true, snapshot };
  } catch {
    return { ok: false, error: '無法寫入本機備份快照。', snapshot };
  }
}

export function readLearningBackup(storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const raw = target?.getItem?.(BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.progress) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function restoreLearningBackup(storage, explicitSnapshot = null) {
  const target = storage ?? globalThis.localStorage;
  const snapshot = explicitSnapshot || readLearningBackup(target);
  if (!snapshot || !snapshot.progress) {
    return { restored: false, error: '找不到可還原的本機備份快照。' };
  }
  const progressRes = importLearningProgressJson(target, JSON.stringify(snapshot.progress));
  if (!progressRes.imported) {
    return { restored: false, error: progressRes.error || '還原進度資料失敗。' };
  }
  const profileRes = saveLearningProfile(target, snapshot.profile || createDefaultProfile());
  if (!profileRes.saved) {
    return { restored: false, error: '還原個人學習路線設定失敗。' };
  }
  return {
    restored: true,
    progress: progressRes.progress,
    profile: profileRes.profile,
    restoredFrom: snapshot.createdAt || null,
  };
}

/**
 * Idempotent v1/v2 -> v3 migration with automatic pre-migration backup snapshot.
 * Never fabricates labExecutions or projectEvidence from reading/quiz records!
 */
export function migrateStorageV1ToV2(storage, now = new Date().toISOString()) {
  const target = storage ?? globalThis.localStorage;
  const existingProfileRaw = target?.getItem?.(PROFILE_KEY);
  let parsedExisting = null;
  if (existingProfileRaw) {
    try { parsedExisting = JSON.parse(existingProfileRaw); } catch {}
  }

  if (parsedExisting && parsedExisting.schemaVersion === PROFILE_SCHEMA_VERSION) {
    const clean = sanitizeProfileObject(parsedExisting);
    if (clean) return { migrated: false, alreadyLatest: true, alreadyV2: true, profile: clean };
  }

  // Snapshot state BEFORE migrating
  const backup = createLearningBackup(target, parsedExisting ? 'pre-v3-migration' : 'pre-v2-migration', now);
  const v1Progress = readLearningProgress(target);
  const hasExistingData = Object.keys(v1Progress.completed || {}).length > 0 ||
    Object.keys(v1Progress.quizzes || {}).length > 0;

  const base = parsedExisting ? (sanitizeProfileObject(parsedExisting) || createDefaultProfile()) : createDefaultProfile();
  const nextProfile = {
    ...base,
    schemaVersion: PROFILE_SCHEMA_VERSION,
    // Strictly preserve existing labExecutions only (never auto-generate from completed/quizzes!)
    labExecutions: sanitizeLabExecutions(parsedExisting?.labExecutions),
    projectEvidence: sanitizeProjectEvidence(parsedExisting?.projectEvidence),
    migratedFromV1At: base.migratedFromV1At || (hasExistingData && !parsedExisting ? now : null),
    migratedFromV2At: parsedExisting && parsedExisting.schemaVersion === 2 ? now : base.migratedFromV2At,
    updatedAt: now,
  };
  const saved = saveLearningProfile(target, nextProfile);
  return {
    migrated: saved.saved,
    alreadyLatest: false,
    alreadyV2: false,
    backupCreated: backup.ok,
    preservedCompletedCount: Object.keys(v1Progress.completed || {}).length,
    preservedQuizCount: Object.keys(v1Progress.quizzes || {}).length,
    profile: saved.profile,
  };
}

export function exportUnifiedProgressJson(storage, exportedAt = new Date().toISOString()) {
  const progress = readLearningProgress(storage);
  const profile = readLearningProfile(storage);
  return JSON.stringify({
    exportedAt,
    storageKey: PROGRESS_KEY,
    schemaVersion: PROFILE_SCHEMA_VERSION,
    ...progress,
    learningProfile: profile,
  }, null, 2);
}

export function importUnifiedProgressJson(storage, rawJson, now = new Date().toISOString()) {
  let parsed;
  try {
    parsed = JSON.parse(String(rawJson || ''));
  } catch {
    return { imported: false, error: '檔案不是有效的 JSON 格式。' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { imported: false, error: '無效的進度備份內容。' };
  }
  createLearningBackup(storage, 'pre-import-backup', now);

  const v1Res = importLearningProgressJson(storage, JSON.stringify(parsed));
  if (!v1Res.imported) {
    return { imported: false, error: v1Res.error };
  }
  let profile = readLearningProfile(storage);
  if (parsed.learningProfile) {
    const pRes = saveLearningProfile(storage, parsed.learningProfile);
    if (pRes.saved) profile = pRes.profile;
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROGRESS_EVENT));
  return {
    imported: true,
    schemaVersion: [2, 3, 4, 5].includes(parsed.schemaVersion) ? parsed.schemaVersion : 1,
    progress: v1Res.progress,
    profile,
  };
}
