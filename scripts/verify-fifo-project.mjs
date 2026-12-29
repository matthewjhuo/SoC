#!/usr/bin/env node
// M3-08 + M3.1-04 Synchronous FIFO Project Regression & 12-Mutant Mutation Engine Gate
// Verifies:
//   1. Golden RTL + Independent Reference Grader TB -> PASS (10/10 scenarios, valid VCD, full M3.1-05 manifest)
//   2. Golden RTL + Starter TB -> compiles & simulates cleanly (and does NOT earn auto-graded PASS)
//   3. ALL 12 FIFO Mutants (MUT-01..MUT-12) -> compile cleanly AND are 100% CAUGHT (12/12 Mutation Score = 100%)
//   4. When Verilator is available (Linux CI), cross-verifies Golden RTL in Verilator too!
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { executeIsolatedSimulation, getAvailableSimulators } from './local-sim-runner.mjs';
import { classifyMutantOutcome, computeMutationMetrics } from './lib/mutationEngine.mjs';
import { FIFO_PLAYGROUND_PROJECT } from '../sv-uvm-app/src/data/fifoPlaygroundProject.js';
import { FIFO_MUTANTS } from '../sv-uvm-app/src/data/fifoMutants.js';
import { buildSourceHashBundle } from './lib/sourceHash.mjs';
import { collectEvidenceProvenance } from './lib/evidenceProvenance.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const writeEvidence = process.argv.includes('--write-evidence');

async function main() {
  const sims = getAvailableSimulators();
  assert.ok(sims.icarus, 'Icarus Verilog is required for FIFO regression');
  assert.ok(FIFO_MUTANTS.length >= 12, `Expected >= 12 FIFO mutants, got ${FIFO_MUTANTS.length}`);

  // 1. Golden RTL + Independent Reference Grader TB (Icarus)
  const goldenIcarus = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    assessmentMode: 'rtl-challenge',
    gradeWithReference: true,
    files: { 'sync_fifo.sv': FIFO_PLAYGROUND_PROJECT.defaultFiles['sync_fifo.sv'] },
  });
  assert.equal(goldenIcarus.verificationStatus, 'PASS', `Golden FIFO failed Icarus grader: ${goldenIcarus.logs}`);
  assert.equal(goldenIcarus.grade.passedScenarios.length, 10, 'Expected 10/10 FIFO scenarios');
  assert.ok(goldenIcarus.vcd && goldenIcarus.vcd.includes('$enddefinitions'), 'Expected valid VCD dump');
  assert.ok(goldenIcarus.executedTbHash === goldenIcarus.referenceGraderHash, 'M3.1-05: executedTbHash must match referenceGraderHash');
  assert.ok(goldenIcarus.workspaceManifestHash, 'M3.1-05: workspaceManifestHash required');
  console.log(`FIFO Golden [Icarus]: PASS (10/10 scenarios, ${goldenIcarus.grade.scoreboardChecks} sb checks, ${goldenIcarus.grade.assertionsPassed} assertions, VCD=${goldenIcarus.vcd.length} bytes)`);

  // 2. Golden RTL + Starter TB (Icarus)
  const starterRun = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    assessmentMode: 'demonstration',
    gradeWithReference: false,
    topModule: 'tb_sync_fifo',
    files: FIFO_PLAYGROUND_PROJECT.defaultFiles,
  });
  assert.equal(starterRun.compiled, true);
  assert.equal(starterRun.exitCode, 0);
  assert.ok(starterRun.logs.includes('PASS: Starter FIFO testbench passed'));
  assert.equal(starterRun.verificationStatus, 'FAIL', 'Unverified student TB alone must not earn auto-graded PASS');
  console.log('FIFO Starter TB [Icarus]: compiled & ran cleanly; unverified-TB auto-grade red line verified.');

  // 3. ALL 12 FIFO Mutants MUST compile cleanly and be CAUGHT by Independent Reference Grader TB!
  const mutantOutcomes = [];
  for (const mut of FIFO_MUTANTS) {
    const res = await executeIsolatedSimulation({
      simulator: 'icarus',
      mode: 'run',
      assessmentMode: 'rtl-challenge',
      gradeWithReference: true,
      files: { 'sync_fifo.sv': mut.code },
    });
    assert.equal(res.compiled, true, `Mutant ${mut.mutationId} MUST compile cleanly (no compile-error score inflation!)`);
    const outcome = classifyMutantOutcome(mut, res);
    assert.equal(outcome.classification, 'DETECTED', `Mutant ${mut.mutationId} (${mut.category}) survived! logs:\n${res.logs}`);
    mutantOutcomes.push(outcome);
    console.log(`FIFO Mutant [${mut.mutationId} — ${mut.category}]: DETECTED`);
  }

  const mutationMetrics = computeMutationMetrics(
    { passed: true, status: 'PASS', reason: 'Golden RTL passed Reference TB' },
    mutantOutcomes
  );
  assert.equal(mutationMetrics.mutationScore, 100, `Expected 100% Mutation Score, got ${mutationMetrics.mutationScore}%`);
  assert.equal(mutationMetrics.executionCompleteness, 100, 'Expected 100% execution completeness (12/12)');
  assert.equal(mutationMetrics.detectedCount, FIFO_MUTANTS.length);
  assert.equal(mutationMetrics.survivingCount, 0);
  assert.equal(mutationMetrics.unexecutedCount, 0);
  console.log(`Mutation Engine Summary: ${mutationMetrics.detectedCount}/${mutationMetrics.totalMutants} DETECTED (Mutation Score = ${mutationMetrics.mutationScore}%)`);

  // 4. Verilator Cross-Simulation on Golden FIFO (when available in Linux CI)
  let verilatorSummary = { status: 'BLOCKED', passed: false };
  if (sims.verilator) {
    const goldenVer = await executeIsolatedSimulation({
      simulator: 'verilator',
      mode: 'run',
      assessmentMode: 'rtl-challenge',
      gradeWithReference: true,
      files: { 'sync_fifo.sv': FIFO_PLAYGROUND_PROJECT.defaultFiles['sync_fifo.sv'] },
    });
    assert.equal(goldenVer.verificationStatus, 'PASS', `Golden FIFO failed Verilator grader: ${goldenVer.logs}`);
    assert.equal(goldenVer.grade.passedScenarios.length, 10);
    verilatorSummary = {
      status: 'PASS',
      passed: true,
      version: sims.verilator,
      scoreboardChecks: goldenVer.grade.scoreboardChecks,
      assertionsPassed: goldenVer.grade.assertionsPassed,
    };
    console.log(`FIFO Golden [Verilator]: PASS (10/10 scenarios, ${goldenVer.grade.scoreboardChecks} sb checks)`);
  } else {
    console.log('FIFO Golden [Verilator]: BLOCKED locally (no verilator binary; verified in Linux CI)');
  }

  if (writeEvidence) {
    const sourceFiles = [
      'sv-uvm-app/src/data/fifoPlaygroundProject.js',
      'sv-uvm-app/src/data/fifoMutants.js',
      'scripts/lib/autoGrader.mjs',
      'scripts/lib/mutationEngine.mjs',
    ];
    const hashBundle = buildSourceHashBundle(rootDir, sourceFiles);
    const provenance = collectEvidenceProvenance(rootDir, sourceFiles);
    const nowIso = new Date().toISOString();
    const evidence = {
      ...hashBundle,
      toolName: sims.verilator ? 'Icarus Verilog + Verilator' : 'Icarus Verilog',
      toolVersion: sims.verilator ? `${sims.icarus} | ${sims.verilator}` : sims.icarus,
      verifiedAt: nowIso.slice(0, 10),
      timestamp: nowIso,
      ...provenance,
      projectId: FIFO_PLAYGROUND_PROJECT.id,
      goldenIcarus: {
        status: goldenIcarus.verificationStatus,
        scenariosPassed: goldenIcarus.grade.passedScenarios.length,
        scoreboardChecks: goldenIcarus.grade.scoreboardChecks,
        assertionsPassed: goldenIcarus.grade.assertionsPassed,
        vcdBytes: goldenIcarus.vcd.length,
      },
      goldenVerilator: verilatorSummary,
      mutantsCaught: mutationMetrics.detectedCount,
      mutantsTotal: mutationMetrics.totalMutants,
      mutationScore: mutationMetrics.mutationScore,
      mutationMetrics,
      exitCode: 0,
    };
    const outPath = path.join(rootDir, 'docs', 'evidence', 'fifo-project-evidence.json');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
