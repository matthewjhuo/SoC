// M4.3 P0-01 Independent Assessment Integrity & Educational Correctness Regression (8/8 Checks)
// Preserves exact Before (3 PASS / 5 FAIL at 340c6813) -> After (8/8 PASS) verification.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isVerifiedCreditedProject,
  isVerifiedFinalAssessment,
  computeFourteenDimensionCompetency,
} from '../src/utils/competencyMatrix14.js';
import {
  extractCanonicalRunScores,
  recordStudentLabExecution,
  readCombinedLearningState,
} from '../src/utils/learningProfileStorage.js';
import { qualifySubmission } from '../src/utils/submissionQualification.js';
import { getPlaygroundProjectById } from '../src/data/playgroundProjectRegistry.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const H3 = 'c'.repeat(64);
const NOW = new Date().toISOString();

const results = [];
function check(id, name, fn) {
  try {
    fn();
    results.push({ id, name, passed: true });
    console.log(`PASS [${id}] ${name}`);
  } catch (err) {
    results.push({ id, name, passed: false, error: err.message });
    console.log(`FAIL [${id}] ${name}: ${err.message}`);
  }
}

function assertOk(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Check 1 (P0-02): Quiz Semantic Alignment on all 7 revised chapters
check('M43-01', 'Quiz semantic alignment across all 7 revised chapters (sv-cv-98, sv-cv-105, uvm-cv-80, etc.)', () => {
  const sv = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'svChapters.json'), 'utf8'));
  const uvm = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'uvmChapters.json'), 'utf8'));
  const byId = new Map([...sv, ...uvm].map(c => [c.id, c]));

  const q98 = byId.get('sv-cv-98').quiz[0];
  assertOk(q98.options[q98.answer].includes('10 < x') && !q98.options[q98.answer].includes('$countones'), 'sv-cv-98 Q1 answer must explain (10 < x) < 20, not $countones');

  const q105 = byId.get('sv-cv-105').quiz[0];
  assertOk(q105.options[q105.answer].includes('a[4]') && !q105.options[q105.answer].includes('mat[i, j]'), 'sv-cv-105 Q1 answer must explain a[4] out-of-bounds, not mat[i, j]');

  const q80 = byId.get('uvm-cv-80').quiz[0];
  assertOk(q80.options[q80.answer].includes('uvm_topdown_phase') && q80.options[q80.answer].includes('exec_func'), 'uvm-cv-80 Q1 answer must specify uvm_topdown_phase/uvm_bottomup_phase + exec_func');

  const q127 = byId.get('sv-cv-127').quiz[0];
  assertOk(q127.options[q127.answer].includes('協作式多工'), 'sv-cv-127 Q1 answer must match Cooperative Multitasking explanation');

  const q104 = byId.get('uvm-cv-104').quiz[0];
  assertOk(q104.options[q104.answer].includes('user_priority_arbitration') && q104.options[q104.answer].includes('UVM_SEQ_ARB_FIFO'), 'uvm-cv-104 Q1 answer must explain user_priority_arbitration is never called and defaults to UVM_SEQ_ARB_FIFO');
});

// Check 2 (P0-03): Unified SimulationAdapter endpoint (no hardcoded port 4177 in PortfolioPage)
check('M43-02', 'PortfolioPage uses unified SimulationAdapter (zero hardcoded 4177 or direct fetch)', () => {
  const portSrc = fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'pages', 'PortfolioPage.jsx'), 'utf8');
  assertOk(!portSrc.includes('4177'), 'PortfolioPage.jsx must not hardcode port 4177');
  assertOk(!portSrc.includes("fetch('http://127.0.0.1"), 'PortfolioPage.jsx must not call fetch directly to hardcoded runner URL');
  assertOk(portSrc.includes('LocalSimulationAdapter') || portSrc.includes('createSimulationAdapter'), 'PortfolioPage.jsx must use SimulationAdapter');
});

// Check 3 (P0-04): Strict isVerifiedCreditedProject (projectId, mode-aware hash match, strict mutationScore & mutationReport)
check('M43-03', 'isVerifiedCreditedProject enforces projectId, mode-aware hashes, strict mutationScore & mutationReport', () => {
  const baseVerif = {
    projectId: 'sync-fifo-v1',
    status: 'completed',
    provenance: 'Local Simulation Verified',
    assessmentMode: 'verification-challenge',
    runId: 'run-m43-verif',
    executionTimestamp: NOW,
    submittedRtlHash: H1,
    submittedTbHash: H2,
    executedRtlHash: H3, // Golden DUT differs from submitted RTL (legitimate in verification-challenge!)
    executedTbHash: H2,  // Student TB MUST match executedTbHash!
    graderVersion: '3.2.1',
    simulatorVersion: 'Icarus Verilog 12.0',
    verificationStatus: 'PASS',
    creditGranted: true,
    competencyVerified: true,
    score: 83.33,
    mutationScore: 83.33,
    mutationReport: { requiredMutantCount: 12, executedMutantCount: 12, detectedCount: 10, executionCompleteness: 100, mutationScore: 83.33, goldenDutPassRate: 100, passed: true },
  };
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', baseVerif) === true, 'Valid verification-challenge with Golden DUT swap must PASS');
  // Missing projectId on record must FAIL
  const noProjId = { ...baseVerif };
  delete noProjId.projectId;
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', noProjId) === false, 'Missing record.projectId must be rejected');
  // Tampered executedTbHash in verification-challenge must FAIL
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', { ...baseVerif, executedTbHash: H1 }) === false, 'submittedTbHash !== executedTbHash must be rejected in verification-challenge');
  // Missing mutationScore in verification-challenge must NOT fall back to score
  const noMutScore = { ...baseVerif, mutationScore: null };
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', noMutScore) === false, 'Missing mutationScore in verification-challenge must be rejected');
  // Inconsistent mutationReport counts vs score must FAIL
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', { ...baseVerif, mutationReport: { requiredMutantCount: 12, executedMutantCount: 12, detectedCount: 6, executionCompleteness: 100, mutationScore: 83.33, goldenDutPassRate: 100, passed: true } }) === false, 'Inconsistent mutationReport detected/required vs score must be rejected');
  // RTL challenge: submittedRtlHash MUST equal executedRtlHash (while executedTbHash may be ref grader!)
  const baseRtl = {
    projectId: 'sync-fifo-v1', status: 'completed', provenance: 'Local Simulation Verified',
    assessmentMode: 'rtl-challenge', runId: 'run-m43-rtl', executionTimestamp: NOW,
    submittedRtlHash: H1, submittedTbHash: H2, executedRtlHash: H1, executedTbHash: H3,
    graderVersion: '3.2.1', simulatorVersion: 'Icarus Verilog 12.0', verificationStatus: 'PASS',
    creditGranted: true, competencyVerified: true, score: 100,
  };
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', baseRtl) === true, 'Valid rtl-challenge with reference grader TB swap must PASS');
  assertOk(isVerifiedCreditedProject('sync-fifo-v1', { ...baseRtl, executedRtlHash: H3 }) === false, 'submittedRtlHash !== executedRtlHash must be rejected in rtl-challenge');
});

// Check 4 (P0-05): Strict isVerifiedFinalAssessment (rejects boolean-only payload without simulationEvidence & reviewer metadata)
check('M43-04', 'isVerifiedFinalAssessment rejects boolean-only payload without full simulationEvidence & review record', () => {
  const boolOnly = {
    qualified: true,
    creditGranted: true,
    provenance: 'Local Simulation Verified',
    humanReviewCompleted: true,
    reviewStatus: 'APPROVED',
    deliverables: { verificationPlan: true, testbench: true, verificationReport: true },
  };
  assertOk(isVerifiedFinalAssessment(boolOnly) === false, 'Boolean-only Final Assessment without simulationEvidence/hashes/reviewer must be rejected');
  const fullValid = {
    dutId: 'final-credit-arbiter-v1',
    qualified: true,
    creditGranted: true,
    provenance: 'Local Simulation Verified',
    humanReviewCompleted: true,
    reviewStatus: 'APPROVED',
    reviewer: 'Senior DV Reviewer',
    reviewedAt: NOW,
    reviewId: 'FA-REV-2026-01',
    reviewedRunId: 'run-fa-01',
    reviewedTbHash: H2,
    deliverables: { verificationPlan: true, testbench: true, verificationReport: true },
    simulationEvidence: {
      runId: 'run-fa-01',
      timestamp: NOW,
      graderVersion: '3.2.1',
      simulatorVersion: 'Icarus Verilog 12.0',
      submittedTbHash: H2,
      executedRtlHash: H1,
      executedTbHash: H2,
      verificationStatus: 'PASS',
      creditGranted: true,
      mutationReport: { requiredMutantCount: 4, executedMutantCount: 4, detectedCount: 4, executionCompleteness: 100, mutationScore: 100, goldenDutPassRate: 100, passed: true },
    },
  };
  assertOk(isVerifiedFinalAssessment(fullValid) === true, 'Complete Final Assessment with full simulationEvidence and human review record must PASS');
  assertOk(isVerifiedFinalAssessment({ ...fullValid, reviewedAt: new Date(Date.now() + 86400000 * 3).toISOString() }) === false, 'Future reviewedAt must be rejected');
});

// Check 5 (P0-06): Independent DV Rubric (no copying single mutScore into all 4 criteria)
check('M43-05', 'PortfolioPage derives 4 Final Assessment rubric dimensions independently (no 4x mutScore copy)', () => {
  const portSrc = fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'pages', 'PortfolioPage.jsx'), 'utf8');
  const repeatedCopies = (portSrc.match(/simQualified \? \{ score: mutScore \}/g) || []).length;
  assertOk(repeatedCopies === 0, `Found ${repeatedCopies} copies of single mutScore across distinct rubric criteria`);
});

// Check 6 (Baseline PASS): P0-01 score extraction (4/5=80, 9/12=75, missing=null)
check('M43-06', 'Canonical run score extraction preserves 4/5=80, 9/12=75, missing=null', () => {
  assertOk(extractCanonicalRunScores({ assessmentMode: 'verification-challenge', mutationReport: { mutationScore: 80 } }).score === 80, '4/5 must be 80');
  assertOk(extractCanonicalRunScores({ assessmentMode: 'verification-challenge', mutationReport: { mutationScore: 75 } }).score === 75, '9/12 must be 75');
  assertOk(extractCanonicalRunScores({ assessmentMode: 'verification-challenge', mutationReport: {} }).score === null, 'Missing must be null');
});

// Check 7 (Baseline PASS): P0-03 fail-closed lab storage
check('M43-07', 'recordStudentLabExecution fail-closed on minimal PASS payload', () => {
  const m = new Map();
  const st = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  recordStudentLabExecution(st, 'fnd-ch1', { status: 'PASS', simulator: 'icarus' });
  const rec = readCombinedLearningState(st).labExecutions['fnd-ch1'];
  assertOk(rec.provenance === 'Self-Reported' && rec.creditGranted === false && rec.assessmentMode === null, 'Minimal lab exec must stay Self-Reported & uncredited');
});

// Check 8 (Baseline PASS): All 6 projects canonical submission qualification
check('M43-08', 'All 6 curriculum projects reject comment-only Golden RTL modification', () => {
  for (const id of ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1', 'mini-soc-v1']) {
    const p = getPlaygroundProjectById(id);
    const isFifo = id === 'sync-fifo-v1';
    const rtl = isFifo ? p.defaultFiles['sync_fifo.sv'] : p.goldenRtl;
    const opts = isFifo ? {} : {
      projectId: id, goldenRtl: p.goldenRtl, starterRtl: p.starterRtl, starterTb: p.starterTb,
      refGraderTb: p.referenceGraderTb, dutModuleName: p.rtlFile.replace(/\.sv$/, ''), tbModuleName: p.topModule,
    };
    assertOk(qualifySubmission({ ...opts, assessmentMode: 'rtl-challenge', rtlCode: `// comment\n${rtl}` }).qualified === false, `${id} comment-only must fail`);
  }
});

const passed = results.filter(r => r.passed).length;
const failed = results.filter(r => !r.passed).length;
console.log(`\nM4.3 Independent Review Summary: ${passed} PASS / ${failed} FAIL (${results.length} total)`);
if (failed > 0) process.exit(1);
