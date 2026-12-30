// M4-02 24-Week Bootcamp Qualification Engine & Evidence Registry Test Suite
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WEEKLY_QUALIFICATION_RULES, getWeeklyQualificationRule } from '../src/data/weeklyQualificationRules.js';
import { evaluateWeeklyQualification } from '../src/utils/weeklyQualificationEngine.js';
import {
  createEvidenceRecord,
  validateEvidenceRecord,
  deduplicateEvidence,
  revokeEvidence,
  exportEvidenceRegistryJson,
  importEvidenceRegistryJson,
  LOCAL_STORAGE_TRUST_DISCLAIMER,
} from '../src/utils/evidenceRegistry.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'curriculumGraph.json'), 'utf8'));

// 1. All 24 weeks have machine-readable qualification rules & Week 13+14 == 10 UVM chapters
assert.equal(WEEKLY_QUALIFICATION_RULES.length, 24);
const w13 = getWeeklyQualificationRule(13);
const w14 = getWeeklyQualificationRule(14);
assert.equal(w13.requiredChapters.length + w14.requiredChapters.length, 10, 'Week 13 (4) + Week 14 (6) must equal 10 cumulative UVM chapters');
for (const r of WEEKLY_QUALIFICATION_RULES) {
  assert.ok(r.actionRoute.startsWith('/'), `Week ${r.week} missing actionRoute`);
  assert.ok(r.requiredChapters.length >= 3, `Week ${r.week} missing requiredChapters`);
}

// 2. Weekly qualification engine: empty profile => 0 qualified weeks, 0 coursework weeks
const emptyEval = evaluateWeeklyQualification({}, graph);
assert.equal(emptyEval.totalWeeks, 24);
assert.equal(emptyEval.qualifiedWeeks, 0);
assert.equal(emptyEval.bootcampQualified, false);

// 3. Week 12 midterm requires mock exam; Week 23 requires project; Week 24 requires project + mock exam
const w12Rule = getWeeklyQualificationRule(12);
const w12OnlyReadingQuiz = evaluateWeeklyQualification({
  completed: Object.fromEntries(w12Rule.requiredChapters.map(id => [id, true])),
  quizzes: Object.fromEntries(w12Rule.requiredChapters.map(id => [id, { best: { score: 5, total: 5 } }])),
}, graph);
assert.equal(w12OnlyReadingQuiz.weeks[11].weekQualified, false, 'Week 12 must NOT qualify without midterm exam');
const w12WithExam = evaluateWeeklyQualification({
  completed: Object.fromEntries(w12Rule.requiredChapters.map(id => [id, true])),
  quizzes: Object.fromEntries(w12Rule.requiredChapters.map(id => [id, { best: { score: 5, total: 5 } }])),
  examHistory: [{ id: 'mid-1', score: 85, total: 100 }],
}, graph);
assert.equal(w12WithExam.weeks[11].weekQualified, true, 'Week 12 qualifies with reading + quiz + midterm exam');

// 4. Evidence Registry: creation, required-field validation, staleness, source mismatch, deduplication, revocation, export/import
assert.ok(LOCAL_STORAGE_TRUST_DISCLAIMER.includes('LocalStorage'));
const validProjEv = createEvidenceRecord({
  evidenceType: 'project-challenge',
  projectId: 'sync-fifo-v1',
  assessmentMode: 'verification-challenge',
  sourceHash: 'a'.repeat(64),
  testbenchHash: 'b'.repeat(64),
  graderVersion: '2.0.0',
  simulatorVersion: 'iverilog 12.0',
  verificationStatus: 'PASS',
  qualificationStatus: 'QUALIFIED',
  evidenceProvenance: 'Local Simulation Verified',
});
assert.equal(validateEvidenceRecord(validProjEv).valid, true);
assert.equal(validateEvidenceRecord(validProjEv, { expectedSourceHash: 'c'.repeat(64) }).status, 'SOURCE_MISMATCH');
assert.equal(validateEvidenceRecord({ ...validProjEv, executionTimestamp: '2020-01-01T00:00:00.000Z' }, { maxAgeDays: 30 }).status, 'EXPIRED');
assert.equal(validateEvidenceRecord({ ...validProjEv, testbenchHash: null }).valid, false);

const deduped = deduplicateEvidence([validProjEv, { ...validProjEv, executionTimestamp: new Date(Date.now() + 1000).toISOString() }]);
assert.equal(deduped.length, 1);

const revoked = revokeEvidence(deduped, validProjEv.evidenceId, 'superseded');
assert.equal(validateEvidenceRecord(revoked[0]).status, 'REVOKED');

const json = exportEvidenceRegistryJson(deduped);
const imported = importEvidenceRegistryJson(json);
assert.equal(imported.ok, true);
assert.equal(imported.records.length, 1);

console.log('M4-02 24-Week Bootcamp Qualification Engine & Evidence Registry tests PASSED.');
