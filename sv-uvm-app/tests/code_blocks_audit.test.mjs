import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCodeBlocksAudit } from '../scripts/audit-code-blocks.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const live = buildCodeBlocksAudit(rootDir);
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'), 'utf8'));

assert.equal(live.summary.totalBlocks, 289, 'expected 289 total code blocks across all chapters');
assert.equal(live.summary.icarusVerifiedPrimary, 52, 'only the 52 Icarus-regression primary labs may be counted as verified');
assert.equal(live.summary.unverifiedFullSvPrimary, 223, 'expected 223 unverified full-SystemVerilog primary labs');
assert.equal(live.summary.unverifiedCompanionC, 3, 'expected 3 DPI-C companion files');
assert.equal(live.summary.unverifiedSupplementary, 11, 'expected 11 supplementary SoC reference blocks');
assert.deepEqual(manifest, live, 'CODE_BLOCKS_AUDIT.json is out of sync; run npm run audit:code-blocks');

console.log(`Code blocks audit passed: ${live.summary.totalBlocks} blocks (${live.summary.icarusVerifiedPrimary} Icarus-verified, ${live.summary.totalBlocks - live.summary.icarusVerifiedPrimary} explicitly unverified).`);
