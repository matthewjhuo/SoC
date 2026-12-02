import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySignOff, getReviewStatus, inspectChapter, loadWorkspace } from '../scripts/review-chapter.mjs';

const realRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const status = getReviewStatus(realRoot);
assert.equal(status.total, 164, 'expected 164 audited chapters');
assert.equal(status.staleHashes, 0, 'no chapter hashes should be stale');
assert.equal(status.overlapPending.length, 0, 'all 160-character code overlaps should be resolved');

const inspected = inspectChapter(realRoot, 'sv-cv-51');
assert.equal(inspected.id, 'sv-cv-51');
assert.equal(inspected.hashMatchesAudit, true);
assert.equal(inspected.sections.length, 2);

// Validate sign-off guards and state transitions in memory without modifying repository files.
const snapshot = loadWorkspace(realRoot);
assert.throws(() => applySignOff(snapshot, { id: 'all', reviewer: 'Alice', basis: 'Original lab verified' }), /batch sign-off/);
assert.throws(() => applySignOff(snapshot, { id: 'sv-cv-*', reviewer: 'Alice', basis: 'Original lab verified' }), /batch sign-off/);
assert.throws(() => applySignOff(snapshot, { id: 'sv-cv-51', reviewer: '', basis: 'Original lab verified' }), /--reviewer/);
assert.throws(() => applySignOff(snapshot, { id: 'sv-cv-51', reviewer: 'Alice', basis: 'short' }), /--basis/);

const signed = applySignOff(snapshot, {
  id: 'sv-cv-51',
  reviewer: 'Test Reviewer',
  basis: 'Independently authored lab and quiz verified against IEEE 1800',
  date: '2026-12-02',
});
assert.equal(signed.id, 'sv-cv-51');
const updatedChapter = snapshot.svChapters.find(ch => ch.id === 'sv-cv-51');
const updatedRecord = snapshot.audit.records.find(r => r.id === 'sv-cv-51');
assert.equal(updatedChapter.editorialStatus, 'approved');
assert.equal(updatedRecord.editorialReview, 'approved');
assert.equal(updatedRecord.rightsReview, 'approved');
assert.equal(updatedRecord.reviewedBy, 'Test Reviewer');
assert.equal(updatedRecord.reviewedAt, '2026-12-02');

console.log(`Review helper passed: ${status.approved}/${status.total} approved, ${status.staleHashes} stale, ${status.overlapPending.length} overlaps.`);
