// Learning Intelligence Profile Storage, Schema Versioning (v2), Migration, Backup & Recovery (M2-09)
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

export const PROFILE_SCHEMA_VERSION = 2;
export const PROFILE_KEY = 'soc_learning_profile_v2';
export const BACKUP_KEY = 'soc_learning_backup_v2';
export const PROFILE_EVENT = 'soc-learning-profile-changed';

const VALID_PATH_IDS = new Set(LEARNING_PATHS.map(p => p.id));

export function createDefaultProfile() {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    activeLearningPath: DEFAULT_LEARNING_PATH_ID,
    pathSwitchHistory: [],
    diagnosticResult: null,
    diagnosticHistory: [],
    migratedFromV1At: null,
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

function sanitizeProfileObject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.schemaVersion !== PROFILE_SCHEMA_VERSION && raw.schemaVersion !== 1) return null;
  const activeLearningPath = VALID_PATH_IDS.has(raw.activeLearningPath)
    ? raw.activeLearningPath
    : DEFAULT_LEARNING_PATH_ID;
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
    pathSwitchHistory,
    diagnosticResult,
    diagnosticHistory,
    migratedFromV1At: typeof raw.migratedFromV1At === 'string' ? raw.migratedFromV1At : null,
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

/**
 * Switch active learning path while strictly preserving 100% of existing progress,
 * quizzes, wrong question bank, bookmarks, and notes.
 */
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

/**
 * Persist diagnostic assessment result & history (optionally updating active path).
 */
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

/**
 * Merge v1 progress + v2 profile into a single read-only view for recommendation/dashboard engines.
 */
export function readCombinedLearningState(storage) {
  const progress = readLearningProgress(storage);
  const profile = readLearningProfile(storage);
  return {
    ...progress,
    schemaVersion: PROFILE_SCHEMA_VERSION,
    activeLearningPath: profile.activeLearningPath,
    pathSwitchHistory: profile.pathSwitchHistory,
    diagnosticResult: profile.diagnosticResult,
    diagnosticHistory: profile.diagnosticHistory,
    migratedFromV1At: profile.migratedFromV1At,
  };
}

/**
 * Create an automatic/manual local backup snapshot containing BOTH v1 progress and v2 profile.
 */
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

/**
 * Read last stored backup snapshot (if any).
 */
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

/**
 * Restore both v1 progress and v2 profile cleanly from local backup snapshot (or provided snapshot object).
 */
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
 * Idempotent v1 -> v2 migration with automatic pre-migration backup snapshot.
 * Never deletes or mutates existing v1 progress fields.
 */
export function migrateStorageV1ToV2(storage, now = new Date().toISOString()) {
  const target = storage ?? globalThis.localStorage;
  const existingProfileRaw = target?.getItem?.(PROFILE_KEY);
  if (existingProfileRaw) {
    const clean = sanitizeProfileObject(JSON.parse(existingProfileRaw));
    if (clean && clean.schemaVersion === PROFILE_SCHEMA_VERSION) {
      return { migrated: false, alreadyV2: true, profile: clean };
    }
  }
  // Snapshot v1 state BEFORE creating v2 profile
  const backup = createLearningBackup(target, 'pre-v2-migration', now);
  const v1Progress = readLearningProgress(target);
  const hasExistingData = Object.keys(v1Progress.completed || {}).length > 0 ||
    Object.keys(v1Progress.quizzes || {}).length > 0;
  const nextProfile = {
    ...createDefaultProfile(),
    migratedFromV1At: hasExistingData ? now : null,
    updatedAt: now,
  };
  const saved = saveLearningProfile(target, nextProfile);
  return {
    migrated: saved.saved,
    alreadyV2: false,
    backupCreated: backup.ok,
    preservedCompletedCount: Object.keys(v1Progress.completed || {}).length,
    preservedQuizCount: Object.keys(v1Progress.quizzes || {}).length,
    profile: saved.profile,
  };
}

/**
 * Unified Privacy Export (v2): backward-compatible with v1 importers (top-level version: 1 + all v1 fields)
 * while embedding schemaVersion: 2 and learningProfile for full v2 round-trip fidelity!
 */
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

/**
 * Unified Privacy Import: accepts BOTH legacy v1 JSON exports AND v2 unified exports,
 * automatically saving a pre-import recovery backup first!
 */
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
  // Auto-backup current state before overwriting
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
    schemaVersion: parsed.schemaVersion === 2 ? 2 : 1,
    progress: v1Res.progress,
    profile,
  };
}
