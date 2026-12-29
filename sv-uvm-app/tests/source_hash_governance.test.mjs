// Cross-Platform Source Hash & Evidence Governance Test Suite (M2.1 P0-01)
// Covers all 8 required Positive & Negative cases:
// 1. LF and CRLF equivalent source -> identical hash (PASS)
// 2. Real source modification -> hash mismatch (STALE_EVIDENCE)
// 3. Missing source -> rejected (MISSING_SOURCE)
// 4. Corrupted evidence -> rejected (CORRUPTED_EVIDENCE)
// 5. Missing hash -> rejected (MISSING_HASH)
// 6. Stale evidence -> buildCodeBlocksAudit downgrades to L0
// 7. Invalid schema version -> rejected (INVALID_SCHEMA_VERSION)
// 8. Binary modification (including CRLF/LF bytes inside binary) -> MUST change hash!
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  HASH_SCHEMA_VERSION,
  hashBufferCanonical,
  buildSourceHashBundle,
  checkEvidenceFreshness,
} from '../../scripts/lib/sourceHash.mjs';
import { validateEvidenceGovernance } from '../../scripts/lib/evidenceProvenance.mjs';
import { computePlatformMetrics } from '../../scripts/compute-platform-metrics.mjs';
import { buildCodeBlocksAudit } from '../scripts/audit-code-blocks.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmpBase = path.join(rootDir, '.tmp');
fs.mkdirSync(tmpBase, { recursive: true });
const tmpDir = fs.mkdtempSync(path.join(tmpBase, 'soc-hash-gov-'));
const created = [];

function writeFixture(rel, bufOrStr) {
  const full = path.join(tmpDir, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, bufOrStr);
  created.push(full);
  return full;
}

try {
  // -------------------------------------------------------------------------
  // CASE 1: LF and CRLF equivalent text source produce IDENTICAL canonical SHA-256
  // -------------------------------------------------------------------------
  const lfText = 'module m;\n  logic a;\nendmodule\n';
  const crlfText = 'module m;\r\n  logic a;\r\nendmodule\r\n';
  const bomCrlfText = '\uFEFF' + crlfText;

  const hLf = hashBufferCanonical('demo.sv', Buffer.from(lfText, 'utf8'));
  const hCrlf = hashBufferCanonical('demo.sv', Buffer.from(crlfText, 'utf8'));
  const hBom = hashBufferCanonical('demo.sv', Buffer.from(bomCrlfText, 'utf8'));

  assert.equal(hLf.mode, 'text-lf');
  assert.equal(hLf.sha256, hCrlf.sha256, 'LF and CRLF text files MUST hash identically');
  assert.equal(hLf.sha256, hBom.sha256, 'UTF-8 BOM + CRLF must normalize identically to LF');

  // Verify JS <-> Python cross-implementation bit-for-bit parity on a CRLF file
  writeFixture('sample.sv', Buffer.from(crlfText, 'utf8'));
  const bundle = buildSourceHashBundle(tmpDir, ['sample.sv']);
  assert.equal(checkEvidenceFreshness(tmpDir, bundle).fresh, true);

  // Overwrite sample.sv with LF equivalent -> MUST still be FRESH!
  writeFixture('sample.sv', Buffer.from(lfText, 'utf8'));
  assert.equal(checkEvidenceFreshness(tmpDir, bundle).fresh, true, 'CRLF->LF line-ending switch must stay FRESH');

  // Verify Python verify-sv-pyslang.py canonical hash function agrees bit-for-bit with JS!
  const pyCheck = writeFixture('py_parity.py', [
    'import sys',
    'sys.path.insert(0, "scripts")',
    'from pathlib import Path',
    'import importlib.util',
    'spec = importlib.util.spec_from_file_location("vsp", "scripts/verify-sv-pyslang.py")',
    'mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)',
    'print(mod.canonical_sha256_file(Path(sys.argv[1]))[0])',
  ].join('\n'));
  const pyBin = process.platform === 'win32' ? 'python' : 'python3';
  const pyHash = execFileSync(pyBin, [pyCheck, path.join(tmpDir, 'sample.sv')], {
    cwd: rootDir, encoding: 'utf8', timeout: 10000,
  }).trim();
  assert.equal(pyHash, hLf.sha256, 'Python and JS canonical SHA-256 MUST match bit-for-bit');

  // -------------------------------------------------------------------------
  // CASE 2: Real source modification -> MUST fail freshness (STALE_EVIDENCE)
  // -------------------------------------------------------------------------
  writeFixture('sample.sv', Buffer.from('module m;\n  logic b;\nendmodule\n', 'utf8'));
  const realMod = checkEvidenceFreshness(tmpDir, bundle);
  assert.equal(realMod.fresh, false);
  assert.equal(realMod.reason, 'STALE_EVIDENCE');

  // -------------------------------------------------------------------------
  // CASE 3: Missing source -> rejected (MISSING_SOURCE)
  // -------------------------------------------------------------------------
  const missingRes = checkEvidenceFreshness(tmpDir, {
    hashSchemaVersion: HASH_SCHEMA_VERSION,
    sourceHashes: { 'does-not-exist.sv': hLf.sha256 },
  });
  assert.equal(missingRes.fresh, false);
  assert.equal(missingRes.reason, 'MISSING_SOURCE');

  // -------------------------------------------------------------------------
  // CASE 4: Corrupted evidence -> rejected (CORRUPTED_EVIDENCE / CORRUPTED_HASH / CORRUPTED_SNAPSHOT_DIGEST)
  // -------------------------------------------------------------------------
  assert.equal(checkEvidenceFreshness(tmpDir, null).reason, 'CORRUPTED_EVIDENCE');
  assert.equal(checkEvidenceFreshness(tmpDir, 'not-an-object').reason, 'CORRUPTED_EVIDENCE');
  assert.equal(checkEvidenceFreshness(tmpDir, []).reason, 'CORRUPTED_EVIDENCE');
  const badHex = checkEvidenceFreshness(tmpDir, {
    hashSchemaVersion: HASH_SCHEMA_VERSION,
    sourceHashes: { 'sample.sv': 'not-a-valid-sha256' },
  });
  assert.equal(badHex.fresh, false);
  assert.equal(badHex.reason, 'CORRUPTED_HASH');

  writeFixture('sample.sv', Buffer.from(lfText, 'utf8'));
  const badSnap = checkEvidenceFreshness(tmpDir, { ...bundle, sourceSnapshotSha256: '0'.repeat(64) });
  assert.equal(badSnap.fresh, false);
  assert.equal(badSnap.reason, 'CORRUPTED_SNAPSHOT_DIGEST');

  // -------------------------------------------------------------------------
  // CASE 5: Missing hash -> rejected (MISSING_HASH)
  // -------------------------------------------------------------------------
  assert.equal(checkEvidenceFreshness(tmpDir, { hashSchemaVersion: HASH_SCHEMA_VERSION }).reason, 'MISSING_HASH');
  assert.equal(checkEvidenceFreshness(tmpDir, { hashSchemaVersion: HASH_SCHEMA_VERSION, sourceHashes: {} }).reason, 'MISSING_HASH');

  // -------------------------------------------------------------------------
  // CASE 6: Stale evidence -> buildCodeBlocksAudit refuses L1/L3 promotion (downgrades to L0)
  // -------------------------------------------------------------------------
  const auditedStale = buildCodeBlocksAudit(rootDir, {
    pyslangEvidence: { hashSchemaVersion: HASH_SCHEMA_VERSION, sourceHashes: { 'sv-uvm-app/public/svChapters.json': '0'.repeat(64) }, blocks: {} },
    icarusEvidence: { hashSchemaVersion: HASH_SCHEMA_VERSION, sourceHashes: { 'sv-uvm-app/data_sources/independentLabs.js': 'f'.repeat(64) }, results: {} },
    apbSpiEvidence: { hashSchemaVersion: HASH_SCHEMA_VERSION, exitCode: 0, sourceHashes: { 'sv-uvm-app/src/pages/SocSpiProjectPage.jsx': 'a'.repeat(64) }, rtlSha256: '0'.repeat(64) },
  });
  assert.equal(auditedStale.summary.byVerificationLevel.L3, 0, 'Stale evidence must NEVER grant L3');
  assert.equal(auditedStale.summary.byVerificationLevel.L1, 0, 'Stale evidence must NEVER grant L1');
  assert.equal(auditedStale.projectBlocks[0].verificationLevel, 'L0', 'Stale APB-SPI evidence must downgrade to L0');

  // -------------------------------------------------------------------------
  // CASE 7: Invalid schema version -> rejected (INVALID_SCHEMA_VERSION)
  // -------------------------------------------------------------------------
  assert.equal(checkEvidenceFreshness(tmpDir, { sourceHashes: bundle.sourceHashes }).reason, 'INVALID_SCHEMA_VERSION');
  assert.equal(checkEvidenceFreshness(tmpDir, { hashSchemaVersion: 1, sourceHashes: bundle.sourceHashes }).reason, 'INVALID_SCHEMA_VERSION');
  assert.equal(checkEvidenceFreshness(tmpDir, { hashSchemaVersion: 99, sourceHashes: bundle.sourceHashes }).reason, 'INVALID_SCHEMA_VERSION');

  // -------------------------------------------------------------------------
  // CASE 8: Binary modification (even 0x0D 0x0A -> 0x0A bytes inside .png!) MUST change hash
  // -------------------------------------------------------------------------
  const pngA = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01, 0x02]);
  const pngB = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0a, 0x1a, 0x0a, 0x00, 0x01, 0x02]);
  const hPngA = hashBufferCanonical('shot.png', pngA);
  const hPngB = hashBufferCanonical('shot.png', pngB);
  assert.equal(hPngA.mode, 'binary-raw');
  assert.notEqual(hPngA.sha256, hPngB.sha256, 'Binary files MUST hash raw bytes without CRLF/LF normalization');

  writeFixture('shot.png', pngA);
  const pngBundle = buildSourceHashBundle(tmpDir, ['shot.png']);
  assert.equal(checkEvidenceFreshness(tmpDir, pngBundle).fresh, true);
  writeFixture('shot.png', pngB);
  assert.equal(checkEvidenceFreshness(tmpDir, pngBundle).fresh, false, 'Binary modification must invalidate freshness');

  // -------------------------------------------------------------------------
  // CASE 9 (P1-03): Live evidence JSON governance & provenance validation
  // -------------------------------------------------------------------------
  for (const rel of [
    'docs/evidence/pyslang-evidence.json',
    'docs/evidence/icarus-labs-evidence.json',
    'docs/evidence/apb-spi-evidence.json',
  ]) {
    const ev = JSON.parse(fs.readFileSync(path.join(rootDir, rel), 'utf8'));
    const gov = validateEvidenceGovernance(ev);
    assert.equal(gov.valid, true, `${rel} failed governance validation: ${gov.problems.join('; ')}`);
    const fresh = checkEvidenceFreshness(rootDir, ev);
    assert.equal(fresh.fresh, true, `${rel} is stale: ${JSON.stringify(fresh.staleFiles)}`);
  }
  const badGov = validateEvidenceGovernance({ hashSchemaVersion: 2, gitRevision: 'short' });
  assert.equal(badGov.valid, false, 'Governance validator must reject incomplete/short-SHA evidence');

  // -------------------------------------------------------------------------
  // CASE 10 (P1-03): Programmatic platform metrics (no hardcoded totals)
  // -------------------------------------------------------------------------
  const metrics = computePlatformMetrics(rootDir);
  assert.equal(metrics.chapters.total, 287, `Expected 287 chapters, got ${metrics.chapters.total}`);
  assert.equal(metrics.quizzes.chapterQuizzesTotal, 1530, `Expected 1,530 chapter quizzes, got ${metrics.quizzes.chapterQuizzesTotal}`);
  assert.equal(metrics.quizzes.independentDiagnosticQuestions, 20, `Expected 20 diagnostic questions, got ${metrics.quizzes.independentDiagnosticQuestions}`);
  assert.equal(metrics.labs.reportedSimulatedChapterLabsTotal, 63, `Expected 63 simulated chapter labs (52+11), got ${metrics.labs.reportedSimulatedChapterLabsTotal}`);
  assert.equal(metrics.labs.standaloneProjectRtl, 1, `Expected 1 standalone APB-SPI project, got ${metrics.labs.standaloneProjectRtl}`);

  console.log('Source hash & evidence governance tests passed (10/10 cases: LF/CRLF parity, JS/Python parity, real mod, missing source, corrupted evidence, missing hash, stale downgrade, invalid schema, binary raw hash, live provenance & metrics).');
} finally {
  try {
    for (const f of created) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    if (fs.existsSync(tmpDir)) fs.rmdirSync(tmpDir);
  } catch {}
}
