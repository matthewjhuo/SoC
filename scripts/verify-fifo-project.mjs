#!/usr/bin/env node
// M3-08 Synchronous FIFO Project Regression & Buggy RTL Mutation Gate
// Verifies:
//   1. Golden RTL + Independent Reference Grader TB -> PASS (10/10 scenarios, valid VCD)
//   2. Golden RTL + Starter TB -> compiles & simulates cleanly
//   3. ALL 3 Buggy RTL Variants + Independent Reference Grader TB -> MUST FAIL (caught by grader!)
//   4. When Verilator is available (Linux CI), cross-verifies Golden RTL in Verilator too!
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { executeIsolatedSimulation, getAvailableSimulators } from './local-sim-runner.mjs';
import { FIFO_PLAYGROUND_PROJECT } from '../sv-uvm-app/src/data/fifoPlaygroundProject.js';
import { buildSourceHashBundle } from './lib/sourceHash.mjs';
import { collectEvidenceProvenance } from './lib/evidenceProvenance.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const writeEvidence = process.argv.includes('--write-evidence');

async function main() {
  const sims = getAvailableSimulators();
  assert.ok(sims.icarus, 'Icarus Verilog is required for FIFO regression');

  // 1. Golden RTL + Reference Grader TB (Icarus)
  const goldenIcarus = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    gradeWithReference: true,
    files: { 'sync_fifo.sv': FIFO_PLAYGROUND_PROJECT.defaultFiles['sync_fifo.sv'] },
  });
  assert.equal(goldenIcarus.verificationStatus, 'PASS', `Golden FIFO failed Icarus grader: ${goldenIcarus.logs}`);
  assert.equal(goldenIcarus.grade.passedScenarios.length, 10, 'Expected 10/10 FIFO scenarios');
  assert.ok(goldenIcarus.vcd && goldenIcarus.vcd.includes('$enddefinitions'), 'Expected valid VCD dump from FIFO simulation');
  console.log(`FIFO Golden [Icarus]: PASS (${goldenIcarus.grade.passedScenarios.length}/10 scenarios, ${goldenIcarus.grade.scoreboardChecks} sb checks, ${goldenIcarus.grade.assertionsPassed} assertions, VCD=${goldenIcarus.vcd.length} bytes)`);

  // 2. Golden RTL + Starter TB (Icarus)
  const starterRun = await executeIsolatedSimulation({
    simulator: 'icarus',
    mode: 'run',
    gradeWithReference: false,
    topModule: 'tb_sync_fifo',
    files: FIFO_PLAYGROUND_PROJECT.defaultFiles,
  });
  assert.equal(starterRun.compiled, true, 'Starter TB must compile cleanly');
  assert.equal(starterRun.exitCode, 0, 'Starter TB must exit 0');
  assert.ok(starterRun.logs.includes('PASS: Starter FIFO testbench passed'), 'Starter TB must pass basic checks');
  // M3-06 Red Line: Starter TB without independent reference grader MUST NOT be auto-graded PASS!
  assert.equal(starterRun.verificationStatus, 'FAIL', 'Unverified student TB alone must not earn auto-graded PASS');
  console.log('FIFO Starter TB [Icarus]: compiled & ran cleanly; unverified-TB auto-grade red line verified.');

  // 3. All 3 Buggy RTL Variants MUST be caught by Independent Reference Grader TB!
  const mutantResults = [];
  for (const variant of FIFO_PLAYGROUND_PROJECT.buggyVariants) {
    const res = await executeIsolatedSimulation({
      simulator: 'icarus',
      mode: 'run',
      gradeWithReference: true,
      files: { 'sync_fifo.sv': variant.code },
    });
    assert.equal(res.verificationStatus, 'FAIL', `Buggy variant ${variant.id} MUST be caught (got ${res.verificationStatus})`);
    assert.ok(res.grade.negativeMatches.length > 0 || res.grade.missingScenarios.length > 0, `Buggy variant ${variant.id} must report errors or missing scenarios`);
    mutantResults.push({
      id: variant.id,
      caught: true,
      status: res.verificationStatus,
      missingScenarios: res.grade.missingScenarios,
      negativeMatches: res.grade.negativeMatches,
    });
    console.log(`FIFO Mutant [${variant.id}]: CAUGHT (missing=${res.grade.missingScenarios.join(',') || 'none'}, neg=${res.grade.negativeMatches.join(',')})`);
  }

  // 4. Verilator Cross-Simulation on Golden FIFO (when available in Linux CI)
  let verilatorSummary = { status: 'BLOCKED', passed: false };
  if (sims.verilator) {
    const goldenVer = await executeIsolatedSimulation({
      simulator: 'verilator',
      mode: 'run',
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
    const sourceFiles = ['sv-uvm-app/src/data/fifoPlaygroundProject.js', 'scripts/lib/autoGrader.mjs'];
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
      mutantsCaught: mutantResults.length,
      mutantsTotal: FIFO_PLAYGROUND_PROJECT.buggyVariants.length,
      mutants: mutantResults,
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
