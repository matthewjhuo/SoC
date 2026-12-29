#!/usr/bin/env node
// Real Verilator Binary Cross-Simulation Runner (M2.1 P0-03)
// Executes REAL Verilator compilation -> C++ binary generation -> actual simulation ->
// deterministic PASS/negative log verification -> Icarus Verilog result comparison.
// Strictly enforces:
//   - Phase 1: All 11 SoC primary labs (soc-ch1..soc-ch11)
//   - Phase 2: All 11 Foundation SV labs (fnd-ch1..fnd-ch11)
//   - ONLY blocks passing BOTH Icarus AND Verilator actual binary simulation earn L4!
//   - NEVER promotes --lint-only or compile-only to L4.
//   - Reports honest BLOCKED status when Verilator is unavailable locally.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assertDeterministicSimPass } from '../sv-uvm-app/tests/independent_labs.test.mjs';
import { buildSourceHashBundle } from './lib/sourceHash.mjs';
import { collectEvidenceProvenance } from './lib/evidenceProvenance.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const writeEvidence = process.argv.includes('--write-evidence');
const requireVerilator = process.argv.includes('--require-verilator');

function getToolVersion(bin, args = ['--version']) {
  try {
    const out = execFileSync(bin, args, { encoding: 'utf8', timeout: 5000, stdio: 'pipe' });
    return out.split(/\r?\n/)[0].trim();
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    const combined = `${err.stdout || ''}${err.stderr || ''}`.trim();
    return combined ? combined.split(/\r?\n/)[0].trim() : null;
  }
}

function getGitMeta() {
  const runGit = args => {
    try {
      return execFileSync('git', args, { cwd: rootDir, encoding: 'utf8', timeout: 5000 }).trim();
    } catch {
      return 'unknown';
    }
  };
  return {
    gitRevision: runGit(['rev-parse', '--short', 'HEAD']),
    gitBranch: runGit(['rev-parse', '--abbrev-ref', 'HEAD']),
    gitWorkingTreeDirty: Boolean(runGit(['status', '--porcelain'])),
  };
}

export const MANDATORY_SOC_LAB_COUNT = 11;
export const MANDATORY_FOUNDATION_LAB_COUNT = 11;
export const MANDATORY_CROSS_SIM_TOTAL = MANDATORY_SOC_LAB_COUNT + MANDATORY_FOUNDATION_LAB_COUNT;

/**
 * Deterministically validates a pair of Icarus and Verilator simulation outputs for a single lab.
 * Throws on any assertion/error/fatal pattern, missing PASS: marker, or output mismatch.
 */
export function compareDualSimOutputs(id, icarusOutput, verilatorOutput) {
  assertDeterministicSimPass(`${id}[icarus]`, icarusOutput);
  assertDeterministicSimPass(`${id}[verilator]`, verilatorOutput);
  const icarusPassLine = String(icarusOutput).split(/\r?\n/).find(l => l.includes('PASS:'))?.trim() || null;
  const verilatorPassLine = String(verilatorOutput).split(/\r?\n/).find(l => l.includes('PASS:'))?.trim() || null;
  if (!icarusPassLine || !verilatorPassLine) {
    throw new Error(`${id}: missing explicit PASS: line in simulator output`);
  }
  if (verilatorPassLine !== icarusPassLine) {
    throw new Error(`Cross-sim output mismatch: verilator="${verilatorPassLine}" vs icarus="${icarusPassLine}"`);
  }
  return { icarusPassLine, verilatorPassLine, icarusMatch: true, crossSimVerified: true };
}

/**
 * Mandatory Regression Gate (M3-00B):
 * BOTH Phase 1 (11 SoC labs) AND Phase 2 (11 Foundation SV labs) = 22 labs MUST pass
 * both Icarus Verilog and Verilator binary simulation with matching PASS lines.
 */
export function evaluateCrossSimGate(results, options = {}) {
  const expectedSoc = options.expectedSoc ?? MANDATORY_SOC_LAB_COUNT;
  const expectedFoundation = options.expectedFoundation ?? MANDATORY_FOUNDATION_LAB_COUNT;
  const entries = Object.entries(results || {});

  let phase1Total = 0;
  let phase1Passed = 0;
  let phase2Total = 0;
  let phase2Passed = 0;
  const failures = [];

  for (const [id, rec] of entries) {
    if (!rec || typeof rec !== 'object') {
      failures.push({ id, phase: 'unknown', error: 'Invalid result record' });
      continue;
    }
    const isSoc = rec.phase === 'phase1-soc';
    const isFnd = rec.phase === 'phase2-foundation';
    if (isSoc) phase1Total++;
    else if (isFnd) phase2Total++;

    const validPass = rec.status === 'PASS'
      && rec.verilatorSimulated === true
      && rec.icarusSimulated === true
      && rec.icarusMatch === true
      && rec.crossSimVerified === true
      && typeof rec.verilatorPassLine === 'string' && rec.verilatorPassLine.includes('PASS:')
      && typeof rec.icarusPassLine === 'string' && rec.icarusPassLine.includes('PASS:')
      && rec.verilatorPassLine === rec.icarusPassLine;

    if (validPass) {
      if (isSoc) phase1Passed++;
      else if (isFnd) phase2Passed++;
    } else {
      failures.push({ id, phase: rec.phase || 'unknown', error: rec.error || 'Did not meet mandatory L4 dual-simulator PASS criteria' });
    }
  }

  if (phase1Total < expectedSoc) {
    failures.push({ id: '<missing-soc-lab>', phase: 'phase1-soc', error: `Expected >= ${expectedSoc} SoC labs, found ${phase1Total}` });
  }
  if (phase2Total < expectedFoundation) {
    failures.push({ id: '<missing-foundation-lab>', phase: 'phase2-foundation', error: `Expected >= ${expectedFoundation} Foundation labs, found ${phase2Total}` });
  }

  const phase1Failures = failures.filter(f => f.phase === 'phase1-soc').length;
  const phase2Failures = failures.filter(f => f.phase === 'phase2-foundation').length;
  const passed = phase1Total >= expectedSoc
    && phase2Total >= expectedFoundation
    && phase1Passed === phase1Total
    && phase2Passed === phase2Total
    && failures.length === 0;

  return {
    passed,
    exitCode: passed ? 0 : 1,
    summary: {
      phase1SocPassed: phase1Passed,
      phase1SocTotal: phase1Total,
      phase2FoundationPassed: phase2Passed,
      phase2FoundationTotal: phase2Total,
      totalPassed: phase1Passed + phase2Passed,
      totalTargets: phase1Total + phase2Total,
      failures: failures.length,
      phase1Failures,
      phase2Failures,
    },
    failures,
  };
}

function runCrossSimCli() {
const verilatorVer = getToolVersion('verilator', ['--version']);
const icarusVer = getToolVersion('iverilog', ['-V']);

if (!verilatorVer) {
  const blocked = {
    status: 'BLOCKED',
    reason: 'verilator binary not found in PATH (local Windows host without Verilator/WSL Linux)',
    requireVerilator,
    icarusVersion: icarusVer,
  };
  console.log(JSON.stringify(blocked, null, 2));
  if (requireVerilator) process.exit(1);
  process.exit(0);
}

const socChapters = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'socChapters.json'), 'utf8'));
const fndChapters = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'foundationChapters.json'), 'utf8'));

const targets = [];
for (const ch of socChapters) {
  const sec = (ch.sections || []).find(s => s.exampleRole === 'primary' && s.code);
  if (sec) targets.push({ phase: 'phase1-soc', id: ch.id, top: sec.top, code: sec.code });
}
for (const ch of fndChapters) {
  const sec = (ch.sections || []).find(s => s.simulator === 'icarus' && s.code && s.top);
  if (sec) targets.push({ phase: 'phase2-foundation', id: ch.id, top: sec.top, code: sec.code });
}

const tmpBase = path.join(rootDir, '.tmp');
fs.mkdirSync(tmpBase, { recursive: true });
const runDir = fs.mkdtempSync(path.join(tmpBase, 'soc-verilator-xsim-'));

const results = {};
let phase1Passed = 0;
let phase1Total = 0;
let phase2Passed = 0;
let phase2Total = 0;
let failures = [];

const VERILATOR_FLAGS = [
  '--binary',
  '--timing',
  '--sv',
  '-Wno-TIMESCALEMOD',
  '-Wno-WIDTHEXPAND',
  '-Wno-WIDTHTRUNC',
  '-Wno-BLKSEQ',
  '-Wno-INITIALDLY',
  '-Wno-UNOPTFLAT',
  '-Wno-DECLFILENAME',
  '-Wno-MODDUP',
  '-Wno-SYNCASYNCNET',
  '-Wno-WIDTH',
  '-Wno-STMTDLY',
  // Lint warnings are not simulation failures; L4 is decided ONLY by actual binary simulation output.
  '-Wno-fatal',
];

try {
  for (const t of targets) {
    if (t.phase === 'phase1-soc') phase1Total++;
    else phase2Total++;

    const workDir = path.join(runDir, t.id);
    const objDir = path.join(workDir, 'obj_dir');
    fs.mkdirSync(workDir, { recursive: true });
    const svFile = path.join(workDir, `${t.id}.sv`);
    const vvpFile = path.join(workDir, `${t.id}.vvp`);
    fs.writeFileSync(svFile, t.code, 'utf8');

    const rec = {
      phase: t.phase,
      top: t.top,
      verilatorCompiled: false,
      verilatorBinaryGenerated: false,
      verilatorSimulated: false,
      verilatorPassLine: null,
      icarusSimulated: false,
      icarusPassLine: null,
      icarusMatch: false,
      crossSimVerified: false,
      status: 'FAIL',
      error: null,
    };

    try {
      // 1. Icarus baseline simulation for direct comparison
      execFileSync('iverilog', ['-g2012', '-s', t.top, '-o', vvpFile, svFile], {
        cwd: workDir, timeout: 20000, stdio: 'pipe',
      });
      const icOut = execFileSync('vvp', [vvpFile], {
        cwd: workDir, timeout: 20000, encoding: 'utf8', stdio: 'pipe',
      });
      assertDeterministicSimPass(`${t.id}[icarus]`, icOut);
      rec.icarusSimulated = true;
      rec.icarusPassLine = icOut.split(/\r?\n/).find(l => l.includes('PASS:'))?.trim() || 'PASS';

      // 2. Verilator real binary compile & build
      execFileSync('verilator', [...VERILATOR_FLAGS, '--top-module', t.top, '-Mdir', objDir, svFile], {
        cwd: workDir, timeout: 60000, encoding: 'utf8', stdio: 'pipe',
      });
      rec.verilatorCompiled = true;

      const binPath = path.join(objDir, `V${t.top}`);
      if (!fs.existsSync(binPath)) {
        throw new Error(`Verilator binary not generated: ${binPath}`);
      }
      rec.verilatorBinaryGenerated = true;

      // 3. Actual Verilator binary simulation
      const verOut = execFileSync(binPath, [], {
        cwd: workDir, timeout: 20000, encoding: 'utf8', stdio: 'pipe',
      });
      assertDeterministicSimPass(`${t.id}[verilator]`, verOut);
      rec.verilatorSimulated = true;
      rec.verilatorPassLine = verOut.split(/\r?\n/).find(l => l.includes('PASS:'))?.trim() || 'PASS';

      // 4. Compare Verilator PASS result against Icarus PASS result
      const cmp = compareDualSimOutputs(t.id, icOut, verOut);
      rec.icarusPassLine = cmp.icarusPassLine;
      rec.verilatorPassLine = cmp.verilatorPassLine;
      rec.icarusMatch = cmp.icarusMatch;
      rec.crossSimVerified = cmp.crossSimVerified;
      rec.status = 'PASS';
      if (t.phase === 'phase1-soc') phase1Passed++;
      else phase2Passed++;
      console.log(`${t.id} (${t.phase}): L4 CROSS-SIM PASS — ${rec.verilatorPassLine}`);
    } catch (err) {
      rec.error = String(err.stderr || err.stdout || err.message || err).trim().slice(0, 600);
      rec.status = 'FAIL';
      failures.push({ id: t.id, phase: t.phase, error: rec.error });
      console.error(`${t.id} (${t.phase}): FAIL — ${rec.error.split(/\r?\n/)[0]}`);
    }

    results[t.id] = rec;
  }

  // Mandatory Regression Policy (M3-00B):
  // BOTH Phase 1 (11 SoC labs) AND Phase 2 (11 Foundation SV labs) = 22 labs are BLOCKING gates.
  const gate = evaluateCrossSimGate(results);
  const exitCode = gate.exitCode;
  const nowIso = new Date().toISOString();
  const sourceFiles = [
    'sv-uvm-app/public/socChapters.json',
    'sv-uvm-app/public/foundationChapters.json',
    'sv-uvm-app/data_sources/socIndependentLabs.js',
    'sv-uvm-app/data_sources/foundationChaptersSource.js',
  ];
  const hashBundle = buildSourceHashBundle(rootDir, sourceFiles);
  const provenance = collectEvidenceProvenance(rootDir, sourceFiles);

  const evidence = {
    ...hashBundle,
    mode: 'binary-simulation',
    toolName: 'Verilator + Icarus Verilog',
    toolVersion: `${verilatorVer} | ${icarusVer}`,
    verilatorVersion: verilatorVer,
    icarusVersion: icarusVer,
    command: 'node scripts/verify-verilator-cross-sim.mjs --require-verilator --write-evidence',
    verifiedAt: nowIso.slice(0, 10),
    timestamp: nowIso,
    ...provenance,
    verificationLevelGranted: 'L4-cross-simulator-verified',
    gatingPolicy: 'MANDATORY: Phase 1 (11 SoC labs) + Phase 2 (11 Foundation labs) = 22 labs MUST all pass both simulators',
    expectedResult: `All 22 mandatory labs (11 SoC + 11 Foundation) pass BOTH Verilator binary simulation AND Icarus Verilog with matching PASS lines`,
    actualResult: `Phase 1 SoC: ${gate.summary.phase1SocPassed}/${gate.summary.phase1SocTotal} PASS; Phase 2 Foundation: ${gate.summary.phase2FoundationPassed}/${gate.summary.phase2FoundationTotal} PASS`,
    exitCode,
    evidencePath: 'docs/evidence/verilator-cross-sim-evidence.json',
    summary: gate.summary,
    failures: gate.failures,
    results,
  };

  if (writeEvidence) {
    const outPath = path.join(rootDir, 'docs', 'evidence', 'verilator-cross-sim-evidence.json');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  }

  console.log(JSON.stringify(evidence.summary, null, 2));
  process.exitCode = exitCode;
} finally {
  try {
    fs.rmSync(runDir, { recursive: true, force: true });
  } catch {}
}
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCrossSimCli();
}
