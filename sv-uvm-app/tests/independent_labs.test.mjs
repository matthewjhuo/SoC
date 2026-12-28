import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { independentLabs } from '../data_sources/independentLabs.js';

// Deterministic simulation log parser (M1 / P0-05):
// Explicitly fails on UVM_ERROR, UVM_FATAL, ERROR:, FAIL:, FATAL:, timeout, or missing PASS:,
// even if the simulator returns exit code 0.
const NEGATIVE_LOG_PATTERNS = [
  /\bUVM_ERROR\b/,
  /\bUVM_FATAL\b/,
  /\bFATAL:/i,
  /\bERROR:/i,
  /\bFAIL:/i,
  /Watchdog expired/i,
  /Assertion failed/i,
];

export function assertDeterministicSimPass(id, output) {
  const text = String(output || '');
  for (const re of NEGATIVE_LOG_PATTERNS) {
    if (re.test(text)) {
      throw new Error(`${id} matched failure pattern ${re} despite exit 0:\n${text}`);
    }
  }
  if (!text.includes('PASS:')) {
    throw new Error(`${id} did not report required PASS: marker:\n${text}`);
  }
}

function getIcarusVersion() {
  try {
    const out = execFileSync('iverilog', ['-V'], { encoding: 'utf8', timeout: 5000 });
    return out.split(/\r?\n/)[0].trim();
  } catch {
    return 'unknown';
  }
}

function getGitMeta(rootDir) {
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

function sha256File(filePath) {
  return createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const writeEvidence = process.argv.includes('--write-evidence');
  const icarusVersion = getIcarusVersion();

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'soc-independent-labs-'));
  let passed = 0;
  let skipped = 0;
  const results = {};

  for (const [id, lab] of Object.entries(independentLabs).sort(([a], [b]) =>
    a.localeCompare(b, undefined, { numeric: true }))) {
    const labDirectory = path.join(directory, id);
    fs.mkdirSync(labDirectory);
    const source = path.join(labDirectory, 'lab.sv');
    const executable = path.join(labDirectory, 'lab.vvp');
    fs.writeFileSync(source, lab.code, 'utf8');
    if (lab.companionCode) fs.writeFileSync(path.join(labDirectory, lab.companionName), lab.companionCode, 'utf8');
    if (lab.simulator === 'full-systemverilog') {
      console.log(`${id}: SKIP simulation — requires ${lab.requiredFeatures.join(', ')}`);
      results[id] = {
        simulated: false,
        status: 'not-simulated-full-sv',
        requiredFeatures: lab.requiredFeatures,
      };
      skipped++;
      continue;
    }
    execFileSync('iverilog', ['-g2012', '-s', lab.top, '-o', executable, source], { cwd: labDirectory, timeout: 15000, stdio: 'pipe' });
    const output = execFileSync('vvp', [executable, ...(lab.runArgs ?? [])], { cwd: labDirectory, timeout: 15000, encoding: 'utf8' });
    assertDeterministicSimPass(id, output);
    const passLine = output.split(/\r?\n/).find(line => line.includes('PASS:'))?.trim() || 'PASS';
    console.log(`${id}: ${passLine}`);
    results[id] = {
      simulated: true,
      status: 'icarus-regression-verified',
      verificationLevel: 'L3-simulation-verified',
      top: lab.top,
      passLine,
    };
    passed++;
  }

  console.log(`Simulation results (${icarusVersion}): ${passed} passed, ${skipped} NOT VERIFIED (unsupported by this Icarus runner).`);
  if (passed !== 52 || skipped !== 223) {
    console.error(`Unexpected verification coverage: expected 52 passed and 223 explicitly unverified, got ${passed} and ${skipped}.`);
    process.exitCode = 1;
  }
  if (skipped && process.argv.includes('--require-all')) {
    console.error('Full simulation verification is incomplete. Skips are not passes.');
    process.exitCode = 1;
  }

  if (writeEvidence) {
    const outPath = path.join(rootDir, 'docs', 'evidence', 'icarus-labs-evidence.json');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const nowIso = new Date().toISOString();
    const gitMeta = getGitMeta(rootDir);
    const sourceFiles = [
      'sv-uvm-app/data_sources/independentLabs.js',
      'sv-uvm-app/data_sources/socIndependentLabs.js',
      'sv-uvm-app/public/svChapters.json',
      'sv-uvm-app/public/uvmChapters.json',
      'sv-uvm-app/public/socChapters.json',
    ];
    const sourceHashes = {};
    for (const rel of sourceFiles) {
      const full = path.join(rootDir, rel);
      if (fs.existsSync(full)) sourceHashes[rel] = sha256File(full);
    }
    const evidence = {
      toolName: 'Icarus Verilog',
      toolVersion: icarusVersion,
      command: 'node sv-uvm-app/tests/independent_labs.test.mjs --write-evidence',
      verifiedAt: nowIso.slice(0, 10),
      timestamp: nowIso,
      gitRevision: gitMeta.gitRevision,
      gitBranch: gitMeta.gitBranch,
      gitWorkingTreeDirty: gitMeta.gitWorkingTreeDirty,
      ciWorkflowStatus: 'NOT_RUN',
      sourceHashes,
      languageStandard: 'IEEE 1800-2012 (-g2012 subset)',
      verificationLevelGranted: 'L3-simulation-verified',
      expectedResult: '52 Icarus-compatible primary labs compile & simulate with PASS: and 0 negative error patterns; 223 full-SV/UVM labs explicitly marked not simulated',
      actualResult: `${passed} passed, ${skipped} explicitly not simulated`,
      exitCode: process.exitCode || 0,
      evidencePath: 'docs/evidence/icarus-labs-evidence.json',
      knownLimitations: [
        'Icarus Verilog 12.0 does not support full IEEE 1800 classes, constraint solvers, covergroups, concurrent SVA, or IEEE 1800.2 UVM.',
        'Cross-simulator L4 qualification requires a second independent simulator (e.g., Verilator in Linux CI) and is NOT claimed locally.',
        'GitHub Actions Linux CI workflow has status NOT_RUN for this local branch commit.',
      ],
      summary: { passed, skipped },
      results,
    };
    fs.writeFileSync(outPath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
  }
}
