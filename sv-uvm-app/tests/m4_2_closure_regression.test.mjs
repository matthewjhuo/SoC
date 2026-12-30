// M4.2 P0-09 Independent Closure Regression Suite (P0-01 through P0-08)
// Reconstructs & enforces every external review defect with strict positive & negative assertions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  recordPlaygroundVerification,
  recordStudentLabExecution,
  readCombinedLearningState,
  extractCanonicalRunScores,
  migrateStorageV1ToV2,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
} from '../src/utils/learningProfileStorage.js';
import {
  isVerifiedCreditedProject,
  computeFourteenDimensionCompetency,
} from '../src/utils/competencyMatrix14.js';
import { evaluateCreditEligibility } from '../src/utils/dvCompetencyRubric.js';
import { qualifySubmission } from '../src/utils/submissionQualification.js';
import { PLAYGROUND_PROJECT_REGISTRY, getPlaygroundProjectById } from '../src/data/playgroundProjectRegistry.js';
import { buildPortfolioPayload } from '../src/utils/portfolioExporter.js';
import { detectTemplateLeakage, auditQuizSemanticIntegrity } from '../../scripts/audit-quiz-quality-m4.mjs';
import { createLocalSimServer } from '../../scripts/local-sim-runner.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const H1 = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const NOW = new Date().toISOString();

function makeStorage() {
  const map = new Map();
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

function makeValidRun(overrides = {}) {
  return {
    runId: `run-${Math.random().toString(16).slice(2, 10)}`,
    projectId: 'sync-fifo-v1',
    assessmentMode: 'verification-challenge',
    compiled: true,
    exitCode: 0,
    verificationStatus: 'PASS',
    simulator: 'iverilog',
    simulatorVersion: 'Icarus Verilog 12.0',
    graderVersion: '3.2.1',
    evidenceProvenance: 'Local Simulation Verified',
    submittedRtlHash: H1,
    submittedTbHash: H2,
    executedRtlHash: H1,
    executedTbHash: H2,
    submissionQualification: { qualified: true, status: 'QUALIFIED' },
    goldenDutQualified: true,
    timestamp: NOW,
    mutationReport: {
      requiredMutantCount: 12,
      executedMutantCount: 12,
      detectedCount: 9,
      executionCompleteness: 100,
      mutationScore: 75,
      normalizedScore: 75,
      goldenDutPassRate: 100,
      goldenPassed: true,
      passed: true,
      missingMutants: [],
      duplicateMutants: [],
      unexpectedMutants: [],
      infrastructureErrors: [],
    },
    ...overrides,
  };
}

// =========================================================================
// 1. P0-01: Project Score Persistence (NO missing-score fallback to 100!)
// =========================================================================
{
  // 4/5 mutants => 80
  const st45 = makeStorage();
  const r45 = recordPlaygroundVerification(st45, 'apb-regbank-v1', makeValidRun({
    projectId: 'apb-regbank-v1',
    mutationReport: { requiredMutantCount: 5, executedMutantCount: 5, detectedCount: 4, executionCompleteness: 100, mutationScore: 80, normalizedScore: 80, goldenDutPassRate: 100, goldenPassed: true, passed: true, missingMutants: [], duplicateMutants: [], unexpectedMutants: [], infrastructureErrors: [] },
  }));
  assert.equal(r45.promoted, true);
  const c45 = readCombinedLearningState(st45);
  assert.equal(c45.playgroundRuns[0].mutationScore, 80);
  assert.equal(c45.projectEvidence['apb-regbank-v1'].score, 80);
  assert.equal(c45.projectEvidence['apb-regbank-v1'].mutationScore, 80);
  const comp45 = computeFourteenDimensionCompetency(c45);
  const ambaDim = comp45.dimensions.find(d => d.id === 'amba-protocol');
  assert.equal(ambaDim.score, 80, 'Competency Matrix must match 80% mutationScore');
  const port45 = buildPortfolioPayload(c45);
  assert.equal(port45.competencyMatrix.find(d => d.id === 'amba-protocol').score, 80);
  // Export / Import / Reload consistency
  const exportedJson = exportUnifiedProgressJson(st45);
  const stReload = makeStorage();
  importUnifiedProgressJson(stReload, exportedJson);
  assert.equal(readCombinedLearningState(stReload).projectEvidence['apb-regbank-v1'].score, 80);

  // 9/12 mutants => 75
  const st912 = makeStorage();
  recordPlaygroundVerification(st912, 'sync-fifo-v1', makeValidRun());
  assert.equal(readCombinedLearningState(st912).projectEvidence['sync-fifo-v1'].score, 75);

  // 10/12 mutants => 83.33
  const s1012 = extractCanonicalRunScores({ assessmentMode: 'verification-challenge', mutationReport: { mutationScore: 83.33 } });
  assert.equal(s1012.mutationScore, 83.33);
  assert.equal(s1012.score, 83.33);

  // Missing mutationScore => null (Not Assessed, NEVER 100!)
  const sMissing = extractCanonicalRunScores({ assessmentMode: 'verification-challenge', mutationReport: {} });
  assert.equal(sMissing.score, null);
  assert.equal(sMissing.mutationScore, null);
}

// =========================================================================
// 2. P0-02: Strict Independent Project Evidence
// =========================================================================
{
  // Minimal payload MUST be rejected => Level 0
  const minimal = { status: 'completed', provenance: 'Local Simulation Verified', creditGranted: true, score: 90 };
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', minimal), false);
  assert.equal(computeFourteenDimensionCompetency({ projectEvidence: { 'sync-fifo-v1': minimal } }).assessmentLevel.level, 0);

  const validRec = {
    projectId: 'sync-fifo-v1',
    status: 'completed',
    provenance: 'Local Simulation Verified',
    assessmentMode: 'rtl-challenge',
    runId: 'run-valid-1',
    executionTimestamp: NOW,
    submittedRtlHash: H1,
    submittedTbHash: H2,
    executedRtlHash: H1,
    executedTbHash: H2,
    graderVersion: '3.2.1',
    simulatorVersion: 'Icarus Verilog 12.0',
    verificationStatus: 'PASS',
    creditGranted: true,
    competencyVerified: true,
    score: 95,
  };
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', validRec), true);
  // Negative checks
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, runId: null }), false, 'Missing runId');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, submittedRtlHash: '' }), false, 'Missing hash');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, graderVersion: null }), false, 'Missing graderVersion');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, assessmentMode: 'guided-lab' }), false, 'Non-independent mode');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, executionTimestamp: 'not-a-date' }), false, 'Invalid timestamp');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, executionTimestamp: new Date(Date.now() + 86400000 * 5).toISOString() }), false, 'Future timestamp');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, executionTimestamp: '2020-01-01T00:00:00Z' }), false, 'Stale evidence');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, revoked: true }), false, 'Revoked evidence');
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', { ...validRec, verificationStatus: 'FAIL' }), false, 'Contradictory status');

  // Duplicate runId across two projects cannot inflate Level 4!
  const dupComp = computeFourteenDimensionCompetency({
    projectEvidence: {
      'sync-fifo-v1': validRec,
      'apb-regbank-v1': { ...validRec, projectId: 'apb-regbank-v1' }, // same runId!
    },
  });
  assert.equal(dupComp.assessmentLevel.level, 3, 'Duplicate runId must be deduplicated and NOT earn Level 4');

  // Instructor Reviewed uses explicit manual specification
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', {
    projectId: 'sync-fifo-v1', status: 'completed', provenance: 'Instructor Reviewed',
    creditGranted: true, competencyVerified: true, score: 92,
    reviewId: 'REV-001', reviewer: 'Instructor A', reviewedAt: NOW,
  }), true);
  assert.equal(isVerifiedCreditedProject('sync-fifo-v1', {
    projectId: 'sync-fifo-v1', status: 'completed', provenance: 'Instructor Reviewed',
    creditGranted: true, competencyVerified: true, score: 92,
  }), false, 'Instructor Reviewed without reviewId/reviewer/reviewedAt must be rejected');
}

// =========================================================================
// 3. P0-03: Evidence Storage Fail-Closed
// =========================================================================
{
  const st = makeStorage();
  recordStudentLabExecution(st, 'fnd-ch1', { status: 'PASS', simulator: 'icarus' });
  const checkUnverified = s => {
    const rec = readCombinedLearningState(s).labExecutions['fnd-ch1'];
    assert.equal(rec.provenance, 'Self-Reported');
    assert.equal(rec.assessmentMode, null);
    assert.equal(rec.creditGranted, false);
    assert.equal(rec.competencyVerified, false);
  };
  checkUnverified(st);
  migrateStorageV1ToV2(st);
  checkUnverified(st);
  const exp = exportUnifiedProgressJson(st);
  const st2 = makeStorage();
  importUnifiedProgressJson(st2, exp);
  checkUnverified(st2);
}

// =========================================================================
// 4. P0-04: Quiz Semantic Quality (Zero Templates, Zero Truncation)
// =========================================================================
{
  const fnd = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'foundationChapters.json'), 'utf8'));
  const sv = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'svChapters.json'), 'utf8'));
  const uvm = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'uvmChapters.json'), 'utf8'));
  const soc = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'socChapters.json'), 'utf8'));
  const items = [];
  for (const ch of [...fnd, ...sv, ...uvm, ...soc]) {
    (ch.quiz || []).forEach((q, qi) => items.push({
      chapterId: ch.id, questionIndex: qi, options: q.options || [], ans: q.answer ?? 0,
    }));
  }
  assert.equal(detectTemplateLeakage(items).suspiciousCount, 0, 'Zero fixed distractor templates');
  assert.equal(auditQuizSemanticIntegrity(items).issueCount, 0, 'Zero unbalanced parens/backticks/truncation');
  const sv55q1 = sv.find(c => c.id === 'sv-cv-55').quiz[0];
  assert.ok(sv55q1.options[sv55q1.answer].includes('32\'hFFFF_FFFF'), 'sv-cv-55 Q1 must be complete and untruncated');
  const sv58q1 = sv.find(c => c.id === 'sv-cv-58').quiz[0];
  assert.ok(sv58q1.options[sv58q1.answer].includes('r.s'), 'sv-cv-58 Q1 must answer both r.b and r.s');
  const sv59q5 = sv.find(c => c.id === 'sv-cv-59').quiz[4];
  assert.ok(sv59q5.options[sv59q5.answer].includes("8'hxx"), 'sv-cv-59 Q5 must retain simulation result 8\'hxx');
}

// =========================================================================
// 5. P0-05 & P0-06: Real APB4 FSM & Real UART/SPI Mini SoC RTL Checks
// =========================================================================
{
  const socDut = fs.readFileSync(path.join(rootDir, 'projects', 'mini_soc', 'dut.sv'), 'utf8');
  assert.ok(!socDut.includes('assign penable = psel;'), 'Mini SoC MUST NOT use combinational assign penable = psel');
  assert.ok(socDut.includes('APB_IDLE') && socDut.includes('APB_SETUP') && socDut.includes('APB_ACCESS'), 'Must implement 3-state APB FSM');
  assert.ok(socDut.includes('module soc_uart_ctrl') && socDut.includes('module soc_spi_ctrl'), 'Must integrate real UART & SPI controllers');
}

// =========================================================================
// 6. P0-07: All 6 Projects M3.2.1 Canonical Submission Qualification
// =========================================================================
{
  const sixIds = ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1', 'mini-soc-v1'];
  for (const id of sixIds) {
    const p = getPlaygroundProjectById(id);
    const isFifo = id === 'sync-fifo-v1';
    const rtl = isFifo ? p.defaultFiles['sync_fifo.sv'] : p.goldenRtl;
    const tb = p.referenceGraderTb;
    const opts = isFifo ? {} : {
      projectId: id, goldenRtl: p.goldenRtl, starterRtl: p.starterRtl, starterTb: p.starterTb,
      refGraderTb: p.referenceGraderTb, dutModuleName: p.rtlFile.replace(/\.sv$/, ''), tbModuleName: p.topModule,
    };
    // Comment-only & whitespace-only MUST be denied!
    assert.equal(qualifySubmission({ ...opts, assessmentMode: 'rtl-challenge', rtlCode: `// student comment\n${rtl}` }).qualified, false, `${id} comment-only RTL must be denied`);
    assert.equal(qualifySubmission({ ...opts, assessmentMode: 'rtl-challenge', rtlCode: `${rtl}\n\n   ` }).qualified, false, `${id} whitespace-only RTL must be denied`);
    assert.equal(qualifySubmission({ ...opts, assessmentMode: 'rtl-challenge', rtlCode: rtl, referenceSolutionLoaded: true }).qualified, false, `${id} ref-loaded must be denied`);
    // Renamed reference TB MUST be denied!
    const renamedTb = tb.replace(new RegExp(`module\\s+${p.topModule}`), `module ${p.topModule}_student`);
    assert.equal(qualifySubmission({ ...opts, assessmentMode: 'verification-challenge', tbCode: renamedTb }).qualified, false, `${id} renamed ref TB must be denied`);
  }
}

// =========================================================================
// 7. P0-08: Real Final Assessment Workflow (NO text-length-only completion!)
// =========================================================================
{
  const portSrc = fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'pages', 'PortfolioPage.jsx'), 'utf8');
  assert.ok(!portSrc.includes('tbDraft.trim().length >= 20'), 'PortfolioPage must NOT mark testbench complete by text length');

  const server = createLocalSimServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    const faProj = getPlaygroundProjectById('final-credit-arbiter-v1');
    // Starter TB must FAIL and get zero credit
    const resStarter = await fetch(`http://127.0.0.1:${port}/api/run`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: 'final-credit-arbiter-v1', assessmentMode: 'verification-challenge', mode: 'run', simulator: 'iverilog', files: { [faProj.tbFilename]: faProj.starterTb }, topModule: faProj.topModule }),
    }).then(r => r.json());
    const eligStarter = evaluateCreditEligibility(resStarter, { assessmentMode: 'verification-challenge' });
    assert.equal(eligStarter.creditGranted, false, 'Starter TB on Final Assessment must get zero credit');

    // Genuine independent student TB (distinct structure/identifiers, tests all 5 scenarios & catches 4/4 mutants)
    const independentFaTb = `\`timescale 1ns/1ps
module tb_credit_arbiter;
  logic c = 0, r = 0;
  logic [1:0] rq = 0, rf = 0, gr;
  logic [3:0] cr0, cr1;
  int errs = 0;
  always #5 c = ~c;
  credit_arbiter u_arb (.clk(c), .rst_n(r), .req(rq), .refill(rf), .gnt(gr), .credit0(cr0), .credit1(cr1));
  task automatic expect_eq(input logic [7:0] got, input logic [7:0] exp, input string tag);
    if (got !== exp) begin $display("CHECKER_FAIL: %s got=%0d exp=%0d", tag, got, exp); errs = errs + 1; end
  endtask
  initial begin
    r = 0; repeat (3) @(posedge c); #1;
    expect_eq({4'd0, cr0}, 8'd4, "rst_c0"); expect_eq({4'd0, cr1}, 8'd4, "rst_c1");
    r = 1;
    @(negedge c); rq = 2'b00; rf = 2'b11; @(posedge c); #1;
    expect_eq({4'd0, cr0}, 8'd4, "sat_c0");
    @(negedge c); rq = 2'b11; rf = 2'b00; #1; expect_eq({6'd0, gr}, 8'd1, "rr0");
    @(posedge c); #1; expect_eq({6'd0, gr}, 8'd2, "rr1");
    @(posedge c); #1;
    @(negedge c); rq = 2'b01; rf = 2'b01; @(posedge c); #1;
    expect_eq({4'd0, cr0}, 8'd3, "sim_gr_rf");
    @(negedge c); rq = 2'b01; rf = 2'b00; repeat (3) @(posedge c); #1;
    expect_eq({4'd0, cr0}, 8'd0, "exh_c0"); expect_eq({6'd0, gr}, 8'd0, "exh_gnt");
    if (errs > 0) $fatal(1);
    $display("PASS: Independent student Final Assessment TB passed.");
    $finish;
  end
endmodule
`;
    const resIndep = await fetch(`http://127.0.0.1:${port}/api/run`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: 'final-credit-arbiter-v1', assessmentMode: 'verification-challenge', mode: 'run', simulator: 'iverilog', files: { [faProj.tbFilename]: independentFaTb }, topModule: faProj.topModule }),
    }).then(r => r.json());
    assert.equal(resIndep.verificationStatus, 'PASS');
    assert.equal(resIndep.mutationReport.mutationScore, 100);
    assert.equal(resIndep.mutationReport.detectedCount, 4);
    assert.equal(resIndep.submissionQualification.qualified, true);
    const eligIndep = evaluateCreditEligibility({ ...resIndep, evidenceProvenance: 'Local Simulation Verified' }, { assessmentMode: 'verification-challenge' });
    assert.equal(eligIndep.executionPassed, true);
    assert.equal(eligIndep.assessmentPassed, true);
    assert.equal(eligIndep.creditGranted, true);
    assert.equal(eligIndep.competencyVerified, true);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

console.log('M4.2 P0-09 Independent Closure Regression PASSED (P0-01..P0-08 verified).');
