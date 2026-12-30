#!/usr/bin/env node
// M4-04D Read-Only Local EDA Environment Diagnostic Tool
// NEVER installs software or modifies global system configuration.
import { spawnSync } from 'node:child_process';
import os from 'node:os';

const PROBES = [
  ['git', ['--version']],
  ['node', ['-v']],
  ['npm', ['-v']],
  ['python', ['--version']],
  ['iverilog', ['-V']],
  ['vvp', ['-V']],
  ['verilator', ['--version']],
  ['gtkwave', ['--version']],
  ['make', ['--version']],
];

const results = {};
for (const [bin, args] of PROBES) {
  try {
    const r = spawnSync(bin, args, { encoding: 'utf8', timeout: 4000, shell: false });
    if (r.error) {
      results[bin] = { installed: false, version: null };
    } else {
      const line = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/).map(s => s.trim()).find(Boolean) || 'detected';
      results[bin] = { installed: r.status === 0, version: line };
    }
  } catch {
    results[bin] = { installed: false, version: null };
  }
}

console.log(JSON.stringify({
  readOnlyDiagnostic: true,
  checkedAt: new Date().toISOString(),
  platform: `${os.platform()} ${os.release()} (${os.arch()})`,
  tools: results,
}, null, 2));
