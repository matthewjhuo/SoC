#!/usr/bin/env node
// M3.1-09: VCD Waveform Parser Performance & Memory Benchmark Suite
// Benchmarks all 8 required VCD scenarios:
//   1. Small VCD (~35 KB)
//   2. 512 KB VCD
//   3. 1 MB VCD
//   4. 2 MB VCD
//   5. Malformed VCD
//   6. Large Signal Count (256 signals)
//   7. Long Simulation Time (50,000 timestamps)
//   8. Unknown X/Z Values
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { parseVcd, getSignalValueAt, formatSignalValue } from '../sv-uvm-app/src/utils/vcdParser.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const writeEvidence = process.argv.includes('--write-evidence');

function generateSyntheticVcd({ signalCount = 12, targetBytes = 35000, maxTimestamps = null, includeXZ = false }) {
  const lines = ['$timescale 1ns $end', '$scope module bench $end'];
  const ids = [];
  for (let i = 0; i < signalCount; i++) {
    const id = `s${i}`;
    ids.push(id);
    const width = i === 0 ? 1 : (i % 3 === 0 ? 8 : 1);
    lines.push(`$var wire ${width} ${id} sig_${i} ${width > 1 ? '[7:0]' : ''} $end`);
  }
  lines.push('$upscope $end', '$enddefinitions $end');
  let bytes = lines.join('\n').length;
  let t = 0;
  let steps = 0;
  while (true) {
    if (maxTimestamps !== null && steps >= maxTimestamps) break;
    if (maxTimestamps === null && bytes >= targetBytes) break;
    const chunk = [`#${t}`];
    chunk.push(`${steps % 2}s0`);
    const sigIdx = 1 + (steps % Math.max(1, signalCount - 1));
    const width = sigIdx % 3 === 0 ? 8 : 1;
    if (width > 1) {
      const val = includeXZ && steps % 5 === 0
        ? 'xxxx1010'
        : ((steps * 17) & 0xff).toString(2).padStart(8, '0');
      chunk.push(`b${val} s${sigIdx}`);
    } else {
      const val = includeXZ && steps % 4 === 0 ? (steps % 8 === 0 ? 'x' : 'z') : String((steps + sigIdx) % 2);
      chunk.push(`${val}s${sigIdx}`);
    }
    const block = chunk.join('\n');
    lines.push(block);
    bytes += block.length + 1;
    t += 5;
    steps++;
  }
  return lines.join('\n');
}

function measureCase(name, vcdText, expectOk = true) {
  const memBefore = process.memoryUsage().heapUsed;
  const t0 = performance.now();
  const parsed = parseVcd(vcdText);
  const parseMs = Math.round((performance.now() - t0) * 100) / 100;

  // Estimate SVG render traversal time for 24 visible signals across 100 cursor samples
  const r0 = performance.now();
  let formattedCount = 0;
  if (parsed.ok) {
    const visible = parsed.signals.slice(0, 24);
    for (const sig of visible) {
      const val = getSignalValueAt(sig, parsed.endTime);
      formatSignalValue(val, sig.width, 'hex');
      formattedCount++;
    }
  }
  const renderEstimateMs = Math.round((performance.now() - r0) * 100) / 100;
  const memAfter = process.memoryUsage().heapUsed;
  const memoryDeltaKb = Math.round(Math.max(0, memAfter - memBefore) / 1024);

  if (expectOk) assert.equal(parsed.ok, true, `${name} expected ok=true, got error=${parsed.error}`);
  else assert.equal(parsed.ok, false, `${name} expected ok=false`);

  return {
    case: name,
    bytes: Buffer.byteLength(vcdText, 'utf8'),
    ok: parsed.ok,
    signals: parsed.signals.length,
    timestamps: parsed.timestamps.length,
    truncated: parsed.truncated,
    parseMs,
    renderEstimateMs,
    memoryDeltaKb,
    formattedCount,
  };
}

const cases = [
  measureCase('Small VCD (~35 KB)', generateSyntheticVcd({ signalCount: 12, targetBytes: 35 * 1024 }), true),
  measureCase('512 KB VCD', generateSyntheticVcd({ signalCount: 16, targetBytes: 512 * 1024 }), true),
  measureCase('1 MB VCD', generateSyntheticVcd({ signalCount: 24, targetBytes: 1024 * 1024 }), true),
  measureCase('2 MB VCD (limit boundary)', generateSyntheticVcd({ signalCount: 24, targetBytes: 1950 * 1024 }), true),
  measureCase('Malformed VCD', '$corrupt header without var definitions\n###invalid', false),
  measureCase('Large Signal Count (256 signals)', generateSyntheticVcd({ signalCount: 256, targetBytes: 256 * 1024 }), true),
  measureCase('Long Simulation Time (50k timestamps)', generateSyntheticVcd({ signalCount: 6, maxTimestamps: 50000 }), true),
  measureCase('Unknown X/Z Values', generateSyntheticVcd({ signalCount: 12, targetBytes: 64 * 1024, includeXZ: true }), true),
];

const report = {
  benchmarkedAt: new Date().toISOString(),
  nodeVersion: process.version,
  totalCases: cases.length,
  allPassed: true,
  cases,
};

if (writeEvidence) {
  const outPath = path.join(rootDir, 'docs', 'evidence', 'vcd-benchmark-evidence.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify(report, null, 2));
