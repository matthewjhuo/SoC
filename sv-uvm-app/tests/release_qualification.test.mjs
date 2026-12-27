import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildQualificationMatrix, renderQualificationMarkdown } from '../../scripts/release-qualification.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const matrix = buildQualificationMatrix(rootDir, { tier1Passed: true });

assert.equal(matrix.tiers.length, 5);
assert.equal(matrix.tiers[0].status, 'PASSED');
assert.match(matrix.tiers[0].evidence, /164\/164 approved/);
assert.match(matrix.tiers[0].evidence, /52\/289 Icarus-verified \(237 explicitly marked unverified\)/);
assert.equal(matrix.tiers[2].status, 'PASSED', `Expected Tier 3 hygiene/allowlist pass, got: ${matrix.tiers[2].evidence}`);

// Honest evidence governance: without signed physical device QA evidence, Tiers 4 & 5 must remain NOT_EXECUTED.
assert.equal(matrix.tiers[3].status, 'NOT_EXECUTED');
assert.equal(matrix.tiers[4].status, 'NOT_EXECUTED');
assert.equal(matrix.storeProductionQualified, false);
assert.notEqual(matrix.classification, 'STORE PRODUCTION QUALIFIED');

const md = renderQualificationMarkdown(matrix);
assert.ok(md.includes('SoC DV Commercial Release Qualification Matrix'));
assert.ok(md.includes('| **Tier 4** |'));
assert.ok(md.includes('**NOT_EXECUTED**'));

console.log(`Release qualification matrix tests passed: classification=${matrix.classification}, 164/164 rights, 52/289 Icarus, Tier 4-5 strictly NOT_EXECUTED.`);
