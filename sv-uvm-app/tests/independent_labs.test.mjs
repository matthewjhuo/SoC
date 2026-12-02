import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { independentLabs } from '../data_sources/independentLabs.js';

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'soc-independent-labs-'));
let passed = 0;
let skipped = 0;
for (const [id, lab] of Object.entries(independentLabs).sort(([a], [b]) =>
  a.localeCompare(b, undefined, { numeric: true }))) {
  const labDirectory = path.join(directory, id);
  fs.mkdirSync(labDirectory);
  const source = path.join(labDirectory, 'lab.sv');
  const executable = path.join(labDirectory, 'lab.vvp');
  fs.writeFileSync(source, lab.code, 'utf8');
  if (lab.companionCode) fs.writeFileSync(path.join(labDirectory, lab.companionName), lab.companionCode, 'utf8');
  if (lab.simulator === 'full-systemverilog') {
    console.log(`${id}: SKIP simulation — requires ${lab.requiredFeatures.join(', ')}; standalone source: ${source}`);
    skipped++;
    continue;
  }
  execFileSync('iverilog', ['-g2012', '-s', lab.top, '-o', executable, source], { cwd: labDirectory, timeout: 15000, stdio: 'pipe' });
  const output = execFileSync('vvp', [executable, ...(lab.runArgs ?? [])], { cwd: labDirectory, timeout: 15000, encoding: 'utf8' });
  if (!output.includes('PASS:')) throw new Error(`${id} did not report PASS`);
  console.log(`${id}: ${output.trim()}`);
  passed++;
}
console.log(`Simulation results: ${passed} passed, ${skipped} NOT VERIFIED (unsupported by this Icarus runner). Artifacts: ${directory}`);
if (passed !== 52 || skipped !== 223) {
  console.error(`Unexpected verification coverage: expected 52 passed and 223 explicitly unverified, got ${passed} and ${skipped}.`);
  process.exitCode = 1;
}
if (skipped && process.argv.includes('--require-all')) {
  console.error('Full simulation verification is incomplete. Skips are not passes.');
  process.exitCode = 1;
}
