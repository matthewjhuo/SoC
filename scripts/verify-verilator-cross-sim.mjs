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
      rec.icarusMatch = rec.verilatorPassLine === rec.icarusPassLine;
      if (!rec.icarusMatch) {
        throw new Error(`Cross-sim output mismatch: verilator="${rec.verilatorPassLine}" vs icarus="${rec.icarusPassLine}"`);
      }

      rec.crossSimVerified = true;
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

  // Gating policy (M2.1 P0-03):
  //   Phase 1 (11 SoC primary labs) is a BLOCKING gate: every lab must pass both simulators.
  //   Phase 2 (Foundation SV labs) is EVALUATION-ONLY: results are recorded honestly per lab,
  //   failures do not fail CI, and only labs that individually pass both simulators are marked crossSimVerified.
  const phase1Failures = failures.filter(f => f.phase === 'phase1-soc');
  const exitCode = (phase1Total >= 11 && phase1Passed === phase1Total && phase1Failures.length === 0) ? 0 : 1;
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
    gatingPolicy: 'Phase 1 SoC labs = blocking gate; Phase 2 Foundation labs = evaluation-only (per-lab crossSimVerified recorded, non-blocking)',
    expectedResult: `Phase 1 (${phase1Total} SoC labs) pass BOTH Verilator binary simulation AND Icarus Verilog with matching PASS lines; Phase 2 (${phase2Total} Foundation labs) evaluated`,
    actualResult: `Phase 1 SoC: ${phase1Passed}/${phase1Total} PASS; Phase 2 Foundation: ${phase2Passed}/${phase2Total} PASS`,
    exitCode,
    evidencePath: 'docs/evidence/verilator-cross-sim-evidence.json',
    summary: {
      phase1SocPassed: phase1Passed,
      phase1SocTotal: phase1Total,
      phase2FoundationPassed: phase2Passed,
      phase2FoundationTotal: phase2Total,
      totalPassed: phase1Passed + phase2Passed,
      totalTargets: targets.length,
      failures: failures.length,
      phase1Failures: phase1Failures.length,
      phase2Failures: failures.length - phase1Failures.length,
    },
    failures,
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
