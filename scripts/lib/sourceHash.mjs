// Shared Cross-Platform Canonical Source Hashing & Evidence Freshness Governance (M2.1 P0-01)
// Spec: CROSS_PLATFORM_HASH_SPEC.md
// - hashSchemaVersion = 2 ("canonical-lf-v2")
// - Text files: strip optional UTF-8 BOM, normalize CRLF (\r\n) and CR (\r) -> LF (\n), SHA-256 of UTF-8 bytes
// - Binary files: SHA-256 of raw unmodified bytes (NEVER normalized)
// Must stay 100% bit-identical to the Python implementation in scripts/verify-sv-pyslang.py.

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const HASH_SCHEMA_VERSION = 2;
export const HASH_ALGORITHM = 'sha256';
export const TEXT_NORMALIZATION = 'lf-no-bom';

export const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.bmp',
  '.pdf', '.zip', '.gz', '.tar', '.7z', '.rar',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.mp3', '.mp4', '.wav', '.ogg', '.webm',
  '.vvp', '.vcd', '.fsdb', '.bin', '.exe', '.dll', '.so', '.dylib',
]);

export function isBinaryFilePath(filePath, sampleBytes = null) {
  const ext = path.extname(String(filePath || '')).toLowerCase();
  if (BINARY_EXTENSIONS.has(ext)) return true;
  if (sampleBytes && Buffer.isBuffer(sampleBytes)) {
    const len = Math.min(sampleBytes.length, 8192);
    for (let i = 0; i < len; i++) {
      if (sampleBytes[i] === 0x00) return true;
    }
  }
  return false;
}

export function normalizeTextToCanonicalLf(text) {
  const str = String(text ?? '');
  const withoutBom = str.charCodeAt(0) === 0xfeff ? str.slice(1) : str;
  return withoutBom.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export function hashBufferCanonical(filePath, rawBuffer) {
  if (isBinaryFilePath(filePath, rawBuffer)) {
    return {
      mode: 'binary-raw',
      sha256: createHash('sha256').update(rawBuffer).digest('hex'),
    };
  }
  const canonical = normalizeTextToCanonicalLf(rawBuffer.toString('utf8'));
  return {
    mode: 'text-lf',
    sha256: createHash('sha256').update(canonical, 'utf8').digest('hex'),
  };
}

export function computeFileCanonicalHash(filePath) {
  const raw = fs.readFileSync(filePath);
  return hashBufferCanonical(filePath, raw);
}

export function computeSnapshotDigest(sourceHashes) {
  const sortedKeys = Object.keys(sourceHashes || {}).sort();
  const ordered = {};
  for (const k of sortedKeys) ordered[k] = sourceHashes[k];
  return createHash('sha256').update(JSON.stringify(ordered), 'utf8').digest('hex');
}

export function buildSourceHashBundle(rootDir, relPaths) {
  const sourceHashes = {};
  const sourceModes = {};
  for (const rel of relPaths) {
    const normRel = rel.replace(/\\/g, '/');
    const abs = path.join(rootDir, normRel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Cannot hash missing source file: ${normRel}`);
    }
    const res = computeFileCanonicalHash(abs);
    sourceHashes[normRel] = res.sha256;
    sourceModes[normRel] = res.mode;
  }
  return {
    hashSchemaVersion: HASH_SCHEMA_VERSION,
    hashAlgorithm: HASH_ALGORITHM,
    textNormalization: TEXT_NORMALIZATION,
    sourceHashes,
    sourceModes,
    sourceSnapshotSha256: computeSnapshotDigest(sourceHashes),
  };
}

/**
 * Strictly validates an archived evidence object against live workspace files.
 * Enforces schemaVersion === 2, non-empty sourceHashes, snapshot digest integrity,
 * and canonical per-file hash match (LF-normalized for text, raw bytes for binary).
 */
export function checkEvidenceFreshness(rootDir, evidence) {
  if (!evidence || typeof evidence !== 'object' || Array.isArray(evidence)) {
    return {
      fresh: false,
      reason: 'CORRUPTED_EVIDENCE',
      checkedFiles: 0,
      staleFiles: [{ file: '<corrupted-evidence>', reason: 'CORRUPTED_EVIDENCE', expected: 'object', actual: String(typeof evidence) }],
    };
  }
  if (evidence.hashSchemaVersion !== HASH_SCHEMA_VERSION) {
    return {
      fresh: false,
      reason: 'INVALID_SCHEMA_VERSION',
      checkedFiles: 0,
      staleFiles: [{
        file: '<hashSchemaVersion>',
        reason: 'INVALID_SCHEMA_VERSION',
        expected: String(HASH_SCHEMA_VERSION),
        actual: String(evidence.hashSchemaVersion ?? 'missing'),
      }],
    };
  }
  const hashes = evidence.sourceHashes;
  if (!hashes || typeof hashes !== 'object' || Array.isArray(hashes) || Object.keys(hashes).length === 0) {
    return {
      fresh: false,
      reason: 'MISSING_HASH',
      checkedFiles: 0,
      staleFiles: [{ file: '<missing-sourceHashes>', reason: 'MISSING_HASH', expected: 'non-empty sha256 map', actual: 'none' }],
    };
  }

  const staleFiles = [];
  let checkedFiles = 0;
  for (const [rel, expected] of Object.entries(hashes)) {
    checkedFiles++;
    if (typeof expected !== 'string' || !/^[a-f0-9]{64}$/i.test(expected)) {
      staleFiles.push({ file: rel, reason: 'CORRUPTED_HASH', expected: '64-hex sha256', actual: String(expected) });
      continue;
    }
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) {
      staleFiles.push({ file: rel, reason: 'MISSING_SOURCE', expected, actual: '<missing>' });
      continue;
    }
    const actual = computeFileCanonicalHash(abs).sha256;
    if (actual !== expected.toLowerCase()) {
      staleFiles.push({ file: rel, reason: 'STALE_EVIDENCE', expected, actual });
    }
  }

  if (evidence.sourceSnapshotSha256) {
    const computedSnap = computeSnapshotDigest(hashes);
    if (computedSnap !== String(evidence.sourceSnapshotSha256).toLowerCase()) {
      staleFiles.push({
        file: '<sourceSnapshotSha256>',
        reason: 'CORRUPTED_SNAPSHOT_DIGEST',
        expected: evidence.sourceSnapshotSha256,
        actual: computedSnap,
      });
    }
  }

  return {
    fresh: staleFiles.length === 0,
    reason: staleFiles.length === 0 ? 'FRESH' : staleFiles[0].reason,
    checkedFiles,
    staleFiles,
  };
}
