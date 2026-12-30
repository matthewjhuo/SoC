// M4-07 14-Dimension Competency Matrix, Level 0..5, Final Assessment Rubric & Portfolio Export Tests
import assert from 'node:assert/strict';
import {
  ASSESSMENT_LEVELS,
  ASSESSMENT_LEVEL_DISCLAIMER,
  FOURTEEN_COMPETENCY_DIMENSIONS,
  computeFourteenDimensionCompetency,
} from '../src/utils/competencyMatrix14.js';
import {
  FINAL_ASSESSMENT_DUT,
  FINAL_ASSESSMENT_RUBRIC,
  evaluateFinalAssessmentRubric,
} from '../src/data/finalAssessment.js';
import {
  buildPortfolioPayload,
  exportPortfolioMarkdown,
  exportPortfolioHtml,
} from '../src/utils/portfolioExporter.js';

// 1. 14 dimensions & Level 0..5 honesty
assert.equal(FOURTEEN_COMPETENCY_DIMENSIONS.length, 14);
assert.equal(ASSESSMENT_LEVELS.length, 6);
assert.ok(ASSESSMENT_LEVEL_DISCLAIMER.includes('絕不等同'));

// Fresh profile => Level 0, ALL 14 dimensions Not Assessed (score: null)
const emptyComp = computeFourteenDimensionCompetency({});
assert.equal(emptyComp.assessmentLevel.level, 0);
assert.equal(emptyComp.assessedCount, 0);
for (const d of emptyComp.dimensions) {
  assert.equal(d.score, null);
  assert.equal(d.status, 'Not Assessed');
}

// Single project (sync-fifo-v1) => MUST NOT grant AMBA Protocol / UVM Architecture / SoC Integration!
const singleProjComp = computeFourteenDimensionCompetency({
  projectEvidence: {
    'sync-fifo-v1': {
      projectId: 'sync-fifo-v1',
      status: 'completed',
      creditGranted: true,
      competencyVerified: true,
      score: 92,
      provenance: 'Local Simulation Verified',
      assessmentMode: 'rtl-challenge',
      runId: 'run-m47-fifo-1',
      executionTimestamp: new Date().toISOString(),
      submittedRtlHash: 'a'.repeat(64),
      submittedTbHash: 'b'.repeat(64),
      executedRtlHash: 'a'.repeat(64),
      executedTbHash: 'b'.repeat(64),
      graderVersion: '3.2.1',
      simulatorVersion: 'Icarus Verilog 12.0',
      verificationStatus: 'PASS',
    },
  },
});
assert.equal(singleProjComp.assessmentLevel.level, 3);
assert.equal(singleProjComp.dimensions.find(d => d.id === 'uvm-architecture').status, 'Not Assessed');
assert.equal(singleProjComp.dimensions.find(d => d.id === 'amba-protocol').status, 'Not Assessed');
assert.equal(singleProjComp.dimensions.find(d => d.id === 'soc-integration').status, 'Not Assessed');
assert.equal(singleProjComp.dimensions.find(d => d.id === 'rtl-design').status, 'Assessed');

// 2. Final Assessment Rubric: total weight == 100%, human criteria PENDING_REVIEW, unsupported tool NOT_ASSESSED
assert.equal(FINAL_ASSESSMENT_RUBRIC.reduce((s, r) => s + r.weight, 0), 100);
assert.ok(FINAL_ASSESSMENT_DUT.specification.length >= 5);
const evalRes = evaluateFinalAssessmentRubric({
  'stimulus-quality': { score: 90 },
  'scoreboard-ref-model': { score: 100 },
  'assertion-checker': { score: 80 },
  'coverage-analysis': { toolSupported: false },
  'debugging': { score: 100 },
});
assert.equal(evalRes.totalWeight, 100);
assert.equal(evalRes.pendingReviewWeight, 45);
assert.equal(evalRes.notAssessedWeight, 10);
assert.equal(evalRes.scoredMaxWeight, 45);
assert.equal(evalRes.items.find(i => i.id === 'coverage-analysis').status, 'NOT_ASSESSED');

// 3. Portfolio export (Markdown, JSON, Offline HTML) + Privacy Scrubbing
const anonPayload = buildPortfolioPayload({
  projectEvidence: {
    'sync-fifo-v1': { title: 'Synchronous FIFO', status: 'completed', creditGranted: true, provenance: 'Local Simulation Verified' },
  },
}, {
  displayName: 'Private Name',
  reflection: 'My private reflection',
  anonymizePersonalInfo: true,
  selectedProjectIds: ['sync-fifo-v1'],
});
assert.equal(anonPayload.privacyMode, 'ANONYMIZED');
assert.ok(!anonPayload.owner.includes('Private Name'));
assert.ok(!anonPayload.technicalReflection.includes('My private reflection'));
const md = exportPortfolioMarkdown(anonPayload);
assert.ok(md.includes('Local Simulation Verified'));
assert.ok(md.includes('14-Dimension DV Competency Matrix'));
const html = exportPortfolioHtml(anonPayload);
assert.ok(html.includes('<!DOCTYPE html>'));

console.log('M4-07 14-Dimension Competency Matrix, Final Assessment Rubric & Portfolio Export tests PASSED.');
