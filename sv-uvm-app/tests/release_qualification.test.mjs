import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildQualificationMatrix, renderQualificationMarkdown } from '../../scripts/release-qualification.mjs';
import { buildSourceHashBundle } from '../../scripts/lib/sourceHash.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// 1. Live workspace qualification check
const liveMatrix = buildQualificationMatrix(rootDir, { tier1Passed: true });
assert.equal(liveMatrix.tiers.length, 5);
assert.equal(liveMatrix.tiers[0].status, 'PASSED', `Expected Tier 1 PASS on fresh evidence, got: ${liveMatrix.tiers[0].evidence}`);
assert.ok(!liveMatrix.tiers[0].scope.includes('13,769'), 'Must not contain outdated hardcoded 13,769 check count');
assert.match(liveMatrix.tiers[0].evidence, /164\/164 approved/);
assert.match(liveMatrix.tiers[0].evidence, /52\/289 Icarus-verified \(237 explicitly marked unverified\)/);
assert.equal(liveMatrix.tiers[2].status, 'PASSED', `Expected Tier 3 hygiene/allowlist pass, got: ${liveMatrix.tiers[2].evidence}`);

// Honest evidence governance: without signed physical device QA evidence, Tiers 4 & 5 must remain NOT_EXECUTED.
assert.equal(liveMatrix.tiers[3].status, 'NOT_EXECUTED');
assert.equal(liveMatrix.tiers[4].status, 'NOT_EXECUTED');
assert.equal(liveMatrix.storeProductionQualified, false);
assert.notEqual(liveMatrix.classification, 'STORE PRODUCTION QUALIFIED');

// Helper: fresh synthetic E2E bundles bound to live workspace hashes
const freshCoreBundle = {
  checkedAt: new Date().toISOString(),
  gitRevision: liveMatrix.commitSha,
  ...buildSourceHashBundle(rootDir, ['sv-uvm-app/tests_e2e/run-e2e.mjs']),
  browser: 'Chromium-Test',
  total: 26,
  passedCount: 26,
  failed: 0,
  passed: true,
};
const freshRealRunnerBundle = {
  checkedAt: new Date().toISOString(),
  gitRevision: liveMatrix.commitSha,
  ...buildSourceHashBundle(rootDir, ['sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs']),
  browser: 'Chromium-Test',
  total: 23,
  passedCount: 23,
  failed: 0,
  passed: true,
};

// 2. Positive test: Fresh Core E2E + Fresh Real Runner E2E => Tier 2 PASSED & COMMERCIAL RELEASE CANDIDATE
const fullFresh = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  requireCommitMatch: true,
  evidenceOverrides: {
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(fullFresh.tiers[1].status, 'PASSED');
assert.equal(fullFresh.classification, 'COMMERCIAL RELEASE CANDIDATE');
assert.equal(fullFresh.tiers[3].status, 'NOT_EXECUTED');
assert.equal(fullFresh.tiers[4].status, 'NOT_EXECUTED');

// 3. Negative: Missing both E2E reports => Tier 2 NOT_EXECUTED (never PASSED)
const missingBoth = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: { coreE2eEvidence: null, realRunnerE2eEvidence: null },
});
assert.equal(missingBoth.tiers[1].status, 'NOT_EXECUTED');
assert.notEqual(missingBoth.classification, 'COMMERCIAL RELEASE CANDIDATE');

// 4. Negative: Missing Real Runner E2E => Tier 2 INCOMPLETE_EVIDENCE (never PASSED)
const missingRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: { coreE2eEvidence: freshCoreBundle, realRunnerE2eEvidence: null },
});
assert.equal(missingRealRunner.tiers[1].status, 'INCOMPLETE_EVIDENCE');
assert.notEqual(missingRealRunner.classification, 'COMMERCIAL RELEASE CANDIDATE');

// 5. Negative: Stale source hash in Core E2E => Tier 2 STALE_EVIDENCE (never PASSED)
const staleCoreE2e = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    coreE2eEvidence: {
      ...freshCoreBundle,
      sourceHashes: { 'sv-uvm-app/tests_e2e/run-e2e.mjs': '0'.repeat(64) },
    },
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(staleCoreE2e.tiers[1].status, 'STALE_EVIDENCE');
assert.notEqual(staleCoreE2e.classification, 'COMMERCIAL RELEASE CANDIDATE');

// 6. Negative: Stale source hash in Real Runner E2E => Tier 2 STALE_EVIDENCE (never PASSED)
const staleRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: {
      ...freshRealRunnerBundle,
      sourceHashes: { 'sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs': 'f'.repeat(64) },
    },
  },
});
assert.equal(staleRealRunner.tiers[1].status, 'STALE_EVIDENCE');
assert.notEqual(staleRealRunner.classification, 'COMMERCIAL RELEASE CANDIDATE');

// 7. Negative: Failed case in Real Runner E2E => Tier 2 FAILED
const failedRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: { ...freshRealRunnerBundle, passed: false, passedCount: 22, failed: 1 },
  },
});
assert.equal(failedRealRunner.tiers[1].status, 'FAILED');

// 8. Negative: Commit SHA mismatch under requireCommitMatch => Tier 2 STALE_EVIDENCE
const commitMismatch = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  requireCommitMatch: true,
  evidenceOverrides: {
    coreE2eEvidence: { ...freshCoreBundle, gitRevision: 'deadbeef' },
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(commitMismatch.tiers[1].status, 'STALE_EVIDENCE');

// 9. Negative: Stale pyslang source hash => Tier 1 STALE_EVIDENCE (fail-closed even with tier1Passed: true)
const stalePyslang = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    pyslangEvidence: {
      checkedAt: new Date().toISOString(),
      hashSchemaVersion: 2,
      sourceHashes: { 'sv-uvm-app/public/svChapters.json': '0'.repeat(64) },
      sourceSnapshotSha256: '0'.repeat(64),
    },
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(stalePyslang.tiers[0].status, 'STALE_EVIDENCE');
assert.notEqual(stalePyslang.classification, 'COMMERCIAL RELEASE CANDIDATE');

const md = renderQualificationMarkdown(fullFresh);
assert.ok(md.includes('SoC DV Commercial Release Qualification Matrix'));
assert.ok(md.includes('| **Tier 4** |'));
assert.ok(md.includes('**NOT_EXECUTED**'));

console.log(`Release qualification matrix tests passed (9/9 positive & negative freshness gates): classification=${fullFresh.classification}, 164/164 rights, 52/289 Icarus, Tier 4-5 strictly NOT_EXECUTED.`);
