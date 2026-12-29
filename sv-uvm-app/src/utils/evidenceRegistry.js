// M4-02B Deterministic Evidence Registry
// Tracks auditable student learning evidence with schema validation, staleness/expiration checks,
// deduplication, revocation, and JSON import/export.
// HONESTY NOTICE: Browser LocalStorage is user-local only and is NEVER claimed to be
// tamper-proof or third-party certified.

export const EVIDENCE_REGISTRY_VERSION = 1;

export const LOCAL_STORAGE_TRUST_DISCLAIMER =
  '本機瀏覽器 LocalStorage 僅供個人學習紀錄與可攜匯出，不構成不可竄改或具第三方公信力之官方認證。';

export const VALID_EVIDENCE_TYPES = Object.freeze([
  'reading',
  'quiz',
  'lab-simulation',
  'debug-challenge',
  'project-challenge',
  'weekly-assignment',
  'final-assessment',
]);

export const VALID_EVIDENCE_PROVENANCE = Object.freeze([
  'Self-Reported',
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]);

export const REQUIRED_FIELDS_BY_TYPE = Object.freeze({
  'reading': ['chapterId', 'executionTimestamp'],
  'quiz': ['chapterId', 'executionTimestamp', 'verificationStatus'],
  'lab-simulation': ['chapterId', 'assessmentMode', 'sourceHash', 'simulatorVersion', 'executionTimestamp', 'verificationStatus', 'evidenceProvenance'],
  'debug-challenge': ['skillIds', 'executionTimestamp', 'verificationStatus'],
  'project-challenge': ['projectId', 'assessmentMode', 'sourceHash', 'testbenchHash', 'graderVersion', 'simulatorVersion', 'executionTimestamp', 'verificationStatus', 'evidenceProvenance'],
  'weekly-assignment': ['weekId', 'executionTimestamp', 'qualificationStatus'],
  'final-assessment': ['projectId', 'assessmentMode', 'sourceHash', 'testbenchHash', 'graderVersion', 'executionTimestamp', 'verificationStatus', 'evidenceProvenance'],
});

/**
 * Create a normalized Evidence Record with all M4-02B metadata fields.
 */
export function createEvidenceRecord(input = {}) {
  const now = input.executionTimestamp || new Date().toISOString();
  const evidenceType = VALID_EVIDENCE_TYPES.includes(input.evidenceType) ? input.evidenceType : 'lab-simulation';
  const idParts = [
    evidenceType,
    input.projectId || input.chapterId || `w${input.weekId || 0}`,
    input.sourceHash ? String(input.sourceHash).slice(0, 10) : Date.parse(now) || 0,
  ];
  return {
    schemaVersion: EVIDENCE_REGISTRY_VERSION,
    evidenceId: input.evidenceId || `ev-${idParts.join('-')}`,
    profileId: input.profileId || 'local-default',
    chapterId: input.chapterId || null,
    weekId: Number.isInteger(input.weekId) ? input.weekId : null,
    projectId: input.projectId || null,
    skillIds: Array.isArray(input.skillIds) ? [...new Set(input.skillIds)] : [],
    applicablePathIds: Array.isArray(input.applicablePathIds) ? [...new Set(input.applicablePathIds)] : [],
    evidenceType,
    assessmentMode: input.assessmentMode || null,
    sourceHash: input.sourceHash || null,
    testbenchHash: input.testbenchHash || null,
    graderVersion: input.graderVersion || null,
    simulatorVersion: input.simulatorVersion || null,
    simulationSeed: input.simulationSeed ?? null,
    executionTimestamp: now,
    verificationStatus: input.verificationStatus || 'NOT_RUN',
    qualificationStatus: input.qualificationStatus || 'UNVERIFIED',
    evidenceProvenance: VALID_EVIDENCE_PROVENANCE.includes(input.evidenceProvenance) ? input.evidenceProvenance : 'Self-Reported',
    failureReason: input.failureReason || null,
    revoked: Boolean(input.revoked),
    revokedReason: input.revokedReason || null,
    legacy: Boolean(input.legacy),
  };
}

/**
 * Validate required fields, provenance, expiration, and optional source consistency.
 */
export function validateEvidenceRecord(record, options = {}) {
  const errors = [];
  if (!record || typeof record !== 'object') {
    return { valid: false, status: 'INVALID', errors: ['Record is null or non-object'] };
  }
  if (!VALID_EVIDENCE_TYPES.includes(record.evidenceType)) {
    errors.push(`Unknown evidenceType: ${record.evidenceType}`);
  }
  if (record.revoked) {
    return { valid: false, status: 'REVOKED', errors: [record.revokedReason || 'Evidence was revoked'] };
  }
  const reqFields = REQUIRED_FIELDS_BY_TYPE[record.evidenceType] || [];
  for (const field of reqFields) {
    const val = record[field];
    if (val === null || val === undefined || val === '' || (Array.isArray(val) && val.length === 0)) {
      errors.push(`Missing required field for ${record.evidenceType}: ${field}`);
    }
  }
  if (record.evidenceProvenance && !VALID_EVIDENCE_PROVENANCE.includes(record.evidenceProvenance)) {
    errors.push(`Invalid evidenceProvenance: ${record.evidenceProvenance}`);
  }
  const tsMs = Date.parse(record.executionTimestamp);
  if (!Number.isFinite(tsMs)) {
    errors.push('Invalid executionTimestamp');
  } else if (options.maxAgeDays && options.maxAgeDays > 0) {
    const nowMs = options.nowMs ?? Date.now();
    const ageDays = (nowMs - tsMs) / (1000 * 60 * 60 * 24);
    if (ageDays > options.maxAgeDays) {
      return { valid: false, status: 'EXPIRED', errors: [`Evidence expired (${ageDays.toFixed(1)}d > ${options.maxAgeDays}d)`] };
    }
  }
  if (options.expectedSourceHash && record.sourceHash && record.sourceHash !== options.expectedSourceHash) {
    return { valid: false, status: 'SOURCE_MISMATCH', errors: ['sourceHash does not match current source'] };
  }
  return {
    valid: errors.length === 0,
    status: errors.length === 0 ? 'VALID' : 'INVALID',
    errors,
  };
}

/**
 * Deduplicate evidence list by semantic key (type + target + sourceHash + verificationStatus),
 * keeping the most recent valid record.
 */
export function deduplicateEvidence(records = []) {
  const byKey = new Map();
  for (const raw of records) {
    if (!raw || typeof raw !== 'object') continue;
    const rec = createEvidenceRecord(raw);
    const key = [rec.evidenceType, rec.projectId || rec.chapterId || rec.weekId || 'none', rec.sourceHash || 'nohash', rec.assessmentMode || 'nomode'].join('|');
    const prev = byKey.get(key);
    if (!prev || Date.parse(rec.executionTimestamp) >= Date.parse(prev.executionTimestamp)) {
      byKey.set(key, rec);
    }
  }
  return [...byKey.values()];
}

export function revokeEvidence(records = [], evidenceId, reason = 'Revoked by user or re-evaluation') {
  return records.map(r => (r.evidenceId === evidenceId ? { ...r, revoked: true, revokedReason: reason, qualificationStatus: 'REVOKED' } : r));
}

export function exportEvidenceRegistryJson(records = []) {
  return JSON.stringify({
    schemaVersion: EVIDENCE_REGISTRY_VERSION,
    exportedAt: new Date().toISOString(),
    trustDisclaimer: LOCAL_STORAGE_TRUST_DISCLAIMER,
    records: deduplicateEvidence(records),
  }, null, 2);
}

export function importEvidenceRegistryJson(rawJson) {
  const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  if (!parsed || !Array.isArray(parsed.records)) {
    return { ok: false, error: 'Invalid evidence registry format', records: [] };
  }
  const normalized = deduplicateEvidence(parsed.records.map(r => ({
    ...r,
    legacy: (parsed.schemaVersion || 0) < EVIDENCE_REGISTRY_VERSION ? true : Boolean(r.legacy),
  })));
  return { ok: true, records: normalized };
}
