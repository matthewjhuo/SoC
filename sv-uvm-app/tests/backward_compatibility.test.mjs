// M2-09 Backward Compatibility, Schema v2 Migration, Backup & Recovery Tests
// Guarantees zero regression for existing v1 users (LocalStorage, Progress, Wrong Questions,
// Bookmarks, Quiz Results, Pro Entitlements, Privacy Export/Import) and verifies v1->v2 migration & recovery.
import assert from 'node:assert/strict';
import {
  PROGRESS_KEY,
  readLearningProgress,
  setChapterCompleted,
  recordQuizAttempt,
  toggleChapterBookmark,
  exportLearningProgressJson,
} from '../src/utils/learningProgress.js';
import {
  PROFILE_KEY,
  BACKUP_KEY,
  PROFILE_SCHEMA_VERSION,
  readLearningProfile,
  setActiveLearningPath,
  setBootcampTrack,
  recordStudentLabExecution,
  recordProjectEvidence,
  saveDiagnosticAssessment,
  readCombinedLearningState,
  createLearningBackup,
  readLearningBackup,
  restoreLearningBackup,
  migrateStorageV1ToV2,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
} from '../src/utils/learningProfileStorage.js';
import { ENTITLEMENT_KEY, purchasePlan, readEntitlement, isProActive } from '../src/utils/entitlements.js';
import { evaluateDiagnostic } from '../src/utils/diagnosticEngine.js';
import { DIAGNOSTIC_QUESTIONS } from '../src/data/diagnosticBank.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    _map: map,
  };
}

// 1. Seed a realistic legacy v1 user with chapters, quizzes, wrong questions, bookmarks, and Pro entitlement
const storage = createMemoryStorage();
setChapterCompleted(storage, 'sv-ch1', true, Date.parse('2026-12-10T08:00:00Z'));
setChapterCompleted(storage, 'uvm-ch1', true, Date.parse('2026-12-11T08:00:00Z'));
recordQuizAttempt(storage, 'sv-ch1', 4, 6, Date.parse('2026-12-10T09:00:00Z'), [1, 4]);
toggleChapterBookmark(storage, 'soc-ch3');
await purchasePlan('yearly', { storage, win: undefined, now: '2026-12-11T00:00:00Z' });
assert.equal(isProActive(readEntitlement(storage)), true, 'Pro entitlement seeded');

// Export legacy v1 JSON BEFORE migration
const legacyV1Export = exportLearningProgressJson(storage, '2026-12-11T10:00:00Z');

// 2. Run idempotent v1 -> v2 migration
const mig1 = migrateStorageV1ToV2(storage, '2026-12-28T10:00:00Z');
assert.equal(mig1.migrated, true);
assert.equal(mig1.alreadyV2, false);
assert.equal(mig1.backupCreated, true, 'Migration must automatically create pre-migration backup snapshot');
assert.equal(mig1.preservedCompletedCount, 2);
assert.equal(mig1.preservedQuizCount, 1);
assert.equal(mig1.profile.schemaVersion, PROFILE_SCHEMA_VERSION);

// Second migration call must be idempotent no-op
const mig2 = migrateStorageV1ToV2(storage, '2026-12-28T10:05:00Z');
assert.equal(mig2.migrated, false);
assert.equal(mig2.alreadyV2, true);

// Verify ALL existing v1 user data + Pro entitlement stayed 100% intact
const afterMig = readLearningProgress(storage);
assert.equal(afterMig.completed['sv-ch1'], true);
assert.equal(afterMig.completed['uvm-ch1'], true);
assert.deepEqual(afterMig.wrongQuestions['sv-ch1'], [1, 4]);
assert.equal(afterMig.bookmarks['soc-ch3'], true);
assert.equal(isProActive(readEntitlement(storage)), true, 'Pro entitlement must survive v2 migration');

// 3. Switch Learning Paths repeatedly & save Diagnostic Result -> MUST preserve 100% historical progress!
assert.equal(setActiveLearningPath(storage, 'digital-design-foundation', '2026-12-28T10:10:00Z').saved, true);
assert.equal(setActiveLearningPath(storage, 'advanced-soc-verification', '2026-12-28T10:12:00Z').saved, true);
assert.equal(setActiveLearningPath(storage, 'invalid-path-id').saved, false, 'Must reject invalid path ID');

const diagAnswers = Object.fromEntries(DIAGNOSTIC_QUESTIONS.map(q => [q.id, q.ans]));
const diagEval = evaluateDiagnostic(diagAnswers);
assert.equal(saveDiagnosticAssessment(storage, diagEval, { applyRecommendedPath: true, now: '2026-12-28T10:15:00Z' }).saved, true);

const combined = readCombinedLearningState(storage);
assert.equal(combined.activeLearningPath, 'dv-interview-preparation');
assert.equal(combined.completed['sv-ch1'], true);
assert.equal(combined.completed['uvm-ch1'], true);
assert.deepEqual(combined.wrongQuestions['sv-ch1'], [1, 4]);
assert.equal(combined.bookmarks['soc-ch3'], true);
assert.equal(combined.diagnosticResult.overallAccuracy, 100);
assert.equal(combined.pathSwitchHistory.length, 2);

// 4. Manual Backup + Simulated Corruption + Clean Recovery
const bk = createLearningBackup(storage, 'before-corruption-test', '2026-12-28T10:20:00Z');
assert.equal(bk.ok, true);
assert.ok(readLearningBackup(storage), 'Backup must be readable');

// Corrupt both v1 and v2 storage keys
storage.setItem(PROGRESS_KEY, '{CORRUPT_JSON');
storage.setItem(PROFILE_KEY, '{CORRUPT_JSON');
assert.deepEqual(readLearningProgress(storage).completed, {});
assert.equal(readLearningProfile(storage).diagnosticResult, null);

// Recover from backup cleanly!
const rec = restoreLearningBackup(storage);
assert.equal(rec.restored, true);
assert.equal(readLearningProgress(storage).completed['sv-ch1'], true);
assert.deepEqual(readLearningProgress(storage).wrongQuestions['sv-ch1'], [1, 4]);
assert.equal(readLearningProfile(storage).activeLearningPath, 'dv-interview-preparation');
assert.equal(readLearningProfile(storage).diagnosticResult.overallAccuracy, 100);

// 5. Unified v2 Export / Import AND Legacy v1 Export Import Compatibility
const v2Export = exportUnifiedProgressJson(storage, '2026-12-28T10:25:00Z');
const freshStorage = createMemoryStorage();
const impV1 = importUnifiedProgressJson(freshStorage, legacyV1Export);
assert.equal(impV1.imported, true);
assert.equal(impV1.schemaVersion, 1);
assert.equal(readLearningProgress(freshStorage).completed['uvm-ch1'], true);

const impV2 = importUnifiedProgressJson(freshStorage, v2Export);
assert.equal(impV2.imported, true);
assert.equal(impV2.schemaVersion, PROFILE_SCHEMA_VERSION);
assert.equal(readLearningProfile(freshStorage).activeLearningPath, 'dv-interview-preparation');
assert.equal(readLearningProfile(freshStorage).diagnosticResult.overallAccuracy, 100);
assert.ok(freshStorage.getItem(BACKUP_KEY), 'Pre-import backup must be written automatically');

// 6. M2.1 P1-01 Schema v2 -> v3 migration MUST NOT fabricate student labExecutions from reading/quiz!
{
  const v2Storage = createMemoryStorage();
  setChapterCompleted(v2Storage, 'fnd-ch1', true);
  recordQuizAttempt(v2Storage, 'fnd-ch1', 5, 5);
  v2Storage.setItem(PROFILE_KEY, JSON.stringify({
    schemaVersion: 2,
    activeLearningPath: 'digital-design-foundation',
    pathSwitchHistory: [],
    diagnosticResult: null,
    diagnosticHistory: [],
  }));
  const migV3 = migrateStorageV1ToV2(v2Storage, '2026-12-28T15:00:00Z');
  assert.equal(migV3.migrated, true);
  assert.equal(migV3.profile.schemaVersion, PROFILE_SCHEMA_VERSION);
  assert.deepEqual(migV3.profile.labExecutions, {}, 'Migration must NEVER fabricate labExecutions from reading/quiz');
  assert.deepEqual(migV3.profile.projectEvidence, {});
  assert.equal(setBootcampTrack(v2Storage, 'professional').saved, true);
  assert.equal(recordStudentLabExecution(v2Storage, 'fnd-ch1', { status: 'FAIL', simulator: 'iverilog' }).saved, false, 'Must reject non-PASS lab execution');
  assert.equal(recordStudentLabExecution(v2Storage, 'fnd-ch1', { status: 'PASS', simulator: 'Icarus Verilog 12.0' }).saved, true);
  assert.equal(recordProjectEvidence(v2Storage, 'apb-spi', { title: 'APB-to-SPI Bridge' }).saved, true);
  assert.equal(readLearningProfile(v2Storage).labExecutions['fnd-ch1'].status, 'PASS');
  assert.equal(readLearningProfile(v2Storage).projectEvidence['apb-spi'].status, 'completed');
}

// Negative: corrupt import rejected
assert.equal(importUnifiedProgressJson(freshStorage, '{broken').imported, false);
assert.ok(storage.getItem(ENTITLEMENT_KEY), 'Entitlement key intact throughout all operations');

console.log('Backward compatibility tests passed: v1->v2 migration, path-switch preservation, corruption recovery, v1+v2 JSON import/export.');
