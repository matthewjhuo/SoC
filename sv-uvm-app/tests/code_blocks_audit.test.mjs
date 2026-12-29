import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCodeBlocksAudit } from '../scripts/audit-code-blocks.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const live = buildCodeBlocksAudit(rootDir);
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'), 'utf8'));

assert.equal(live.summary.totalBlocks, 289, 'expected 289 total code blocks across all chapters');
assert.equal(live.summary.icarusVerifiedPrimary, 52, 'only the 52 Icarus-regression primary labs may be counted as simulated');
assert.equal(live.summary.unverifiedFullSvPrimary, 223, 'expected 223 unsimulated full-SystemVerilog primary labs');
assert.equal(live.summary.unverifiedCompanionC, 3, 'expected 3 DPI-C companion files');
assert.equal(live.summary.unverifiedSupplementary, 11, 'expected 11 supplementary SoC reference blocks');
assert.equal(live.summary.projectRtlBlocks, 1, 'expected 1 standalone project RTL block (apb_spi)');

// L0-L5 honest qualification assertions (never promote L1 syntax check to L2/L3 simulation, or lint to L4)
const l3PlusL4 = live.summary.byVerificationLevel.L3 + live.summary.byVerificationLevel.L4;
assert.equal(l3PlusL4, 52, 'expected 52 simulated chapter labs (L3 + L4 combined)');
if (live.summary.evidenceFreshness.verilatorCrossSim) {
  assert.ok(live.summary.byVerificationLevel.L4 >= 11, 'when fresh Verilator cross-sim evidence is present, >=11 SoC labs must be L4');
} else {
  assert.equal(live.summary.byVerificationLevel.L4, 0, 'L4 requires verified fresh dual-simulator evidence');
  assert.equal(live.summary.byVerificationLevel.L3, 52, 'expected 52 L3-simulation-verified chapter labs locally');
}
assert.equal(live.summary.byVerificationLevel.L1, 223, 'expected 223 L1-syntax-checked primary labs via pyslang');
assert.equal(live.summary.byVerificationLevel.L0, 14, 'expected 14 L0 blocks (3 companion C + 11 supplementary)');
assert.equal(live.summary.byVerificationLevel.L5, 0, 'L5 requires explicit human engineering sign-off');
assert.equal(live.summary.evidenceFreshness.pyslang, true, 'pyslang evidence must be hash-fresh');
assert.equal(live.summary.evidenceFreshness.icarusLabs, true, 'icarus labs evidence must be hash-fresh');
assert.equal(live.summary.evidenceFreshness.apbSpi, true, 'apb-spi evidence must be hash-fresh');
assert.equal(live.projectBlocks[0].verificationLevel, 'L3', 'APB-SPI project RTL must be L3 verified with fresh evidence');

for (const block of live.blocks) {
  assert.ok(['L0', 'L1', 'L2', 'L3', 'L4', 'L5'].includes(block.verificationLevel), `${block.id}: invalid level`);
  assert.ok(typeof block.toolName === 'string' && block.toolName.length > 0, `${block.id}: missing toolName`);
  assert.ok(typeof block.languageStandard === 'string' && block.languageStandard.length > 0, `${block.id}: missing languageStandard`);
  assert.ok(typeof block.knownLimitations === 'string' && block.knownLimitations.length > 5, `${block.id}: missing knownLimitations`);
}

assert.deepEqual(manifest, live, 'CODE_BLOCKS_AUDIT.json is out of sync; run npm run audit:code-blocks');

console.log(`Code blocks audit passed: ${live.summary.totalBlocks} chapter blocks (L3=${live.summary.byVerificationLevel.L3}, L1=${live.summary.byVerificationLevel.L1}, L0=${live.summary.byVerificationLevel.L0}) + ${live.summary.projectRtlBlocks} project RTL (L3).`);
