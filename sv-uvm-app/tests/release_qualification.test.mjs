import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildQualificationMatrix, renderQualificationMarkdown } from '../../scripts/release-qualification.mjs';
import { buildSourceHashBundle } from '../../scripts/lib/sourceHash.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const liveAudit = JSON.parse(fs.readFileSync(path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json'), 'utf8'));
const liveApproved = liveAudit.records.filter(r => r.editorialReview === 'approved' && r.rightsReview === 'approved').length;
const liveTotal = liveAudit.records.length;

// 1. Live workspace qualification check (honest fail-closed when pending human sign-off exists!)
const liveMatrix = buildQualificationMatrix(rootDir, { tier1Passed: true });
assert.equal(liveMatrix.tiers.length, 5);
assert.ok(!liveMatrix.tiers[0].scope.includes('13,769'), 'Must not contain outdated hardcoded 13,769 check count');
assert.match(liveMatrix.tiers[0].evidence, new RegExp(`${liveApproved}/${liveTotal} approved`));
assert.match(liveMatrix.tiers[0].evidence, /52\/289 Icarus-verified \(237 explicitly marked unverified\)/);

if (liveApproved === liveTotal) {
  assert.equal(liveMatrix.tiers[0].status, 'PASSED');
  assert.equal(liveMatrix.tiers[2].status, 'PASSED');
} else {
  // Fail-closed governance: pending human sign-offs MUST block Tier 1 & Tier 3 promotion!
  assert.notEqual(liveMatrix.tiers[0].status, 'PASSED', 'Pending human sign-off MUST prevent Tier 1 PASS');
  assert.equal(liveMatrix.tiers[2].status, 'FAILED', 'Pending human sign-off MUST block Tier 3 commercial clearance');
  assert.notEqual(liveMatrix.classification, 'COMMERCIAL RELEASE CANDIDATE');
}

// Honest evidence governance: without signed physical device QA evidence, Tiers 4 & 5 must remain NOT_EXECUTED.
assert.equal(liveMatrix.tiers[3].status, 'NOT_EXECUTED');
assert.equal(liveMatrix.tiers[4].status, 'NOT_EXECUTED');
assert.equal(liveMatrix.storeProductionQualified, false);
assert.notEqual(liveMatrix.classification, 'STORE PRODUCTION QUALIFIED');

// Synthetic approved rights fixture for testing freshness gates independently of pending re-sign-off
const syntheticApprovedAudit = {
  ...liveAudit,
  records: liveAudit.records.map(r => ({ ...r, editorialReview: 'approved', rightsReview: 'approved' })),
};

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

// 2. Positive test: Approved rights + Fresh Core E2E + Fresh Real Runner E2E => COMMERCIAL RELEASE CANDIDATE
const fullFresh = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  requireCommitMatch: true,
  evidenceOverrides: {
    rightsAudit: syntheticApprovedAudit,
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(fullFresh.tiers[0].status, 'PASSED');
assert.equal(fullFresh.tiers[1].status, 'PASSED');
assert.equal(fullFresh.tiers[2].status, 'PASSED');
assert.equal(fullFresh.classification, 'COMMERCIAL RELEASE CANDIDATE');
assert.equal(fullFresh.tiers[3].status, 'NOT_EXECUTED');
assert.equal(fullFresh.tiers[4].status, 'NOT_EXECUTED');

// 3. Negative: Missing both E2E reports => Tier 2 NOT_EXECUTED
const missingBoth = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: { rightsAudit: syntheticApprovedAudit, coreE2eEvidence: null, realRunnerE2eEvidence: null },
});
assert.equal(missingBoth.tiers[1].status, 'NOT_EXECUTED');
assert.notEqual(missingBoth.classification, 'COMMERCIAL RELEASE CANDIDATE');

// 4. Negative: Missing Real Runner E2E => Tier 2 INCOMPLETE_EVIDENCE
const missingRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: { rightsAudit: syntheticApprovedAudit, coreE2eEvidence: freshCoreBundle, realRunnerE2eEvidence: null },
});
assert.equal(missingRealRunner.tiers[1].status, 'INCOMPLETE_EVIDENCE');

// 5. Negative: Stale source hash in Core E2E => Tier 2 STALE_EVIDENCE
const staleCoreE2e = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    rightsAudit: syntheticApprovedAudit,
    coreE2eEvidence: { ...freshCoreBundle, sourceHashes: { 'sv-uvm-app/tests_e2e/run-e2e.mjs': '0'.repeat(64) } },
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(staleCoreE2e.tiers[1].status, 'STALE_EVIDENCE');

// 6. Negative: Stale source hash in Real Runner E2E => Tier 2 STALE_EVIDENCE
const staleRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    rightsAudit: syntheticApprovedAudit,
    coreE2eEvidence: freshCoreBundle,
    realRunnerE2eEvidence: { ...freshRealRunnerBundle, sourceHashes: { 'sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs': 'f'.repeat(64) } },
  },
});
assert.equal(staleRealRunner.tiers[1].status, 'STALE_EVIDENCE');

// 7. Negative: Failed case in Real Runner E2E => Tier 2 FAILED
const failedRealRunner = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    rightsAudit: syntheticApprovedAudit,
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
    rightsAudit: syntheticApprovedAudit,
    coreE2eEvidence: { ...freshCoreBundle, gitRevision: 'deadbeef' },
    realRunnerE2eEvidence: freshRealRunnerBundle,
  },
});
assert.equal(commitMismatch.tiers[1].status, 'STALE_EVIDENCE');

// 9. Negative: Stale pyslang source hash => Tier 1 STALE_EVIDENCE
const stalePyslang = buildQualificationMatrix(rootDir, {
  tier1Passed: true,
  evidenceOverrides: {
    rightsAudit: syntheticApprovedAudit,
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

const md = renderQualificationMarkdown(fullFresh);
assert.ok(md.includes('SoC DV Commercial Release Qualification Matrix'));
assert.ok(md.includes('| **Tier 4** |'));
assert.ok(md.includes('**NOT_EXECUTED**'));

console.log(`Release qualification matrix tests passed (9/9 positive & negative freshness gates; live rights=${liveApproved}/${liveTotal}, Tier 4-5 strictly NOT_EXECUTED).`);
