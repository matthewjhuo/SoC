// M3-00B & M3-00A Mandatory Cross-Simulation & Artifact Manifest Negative Gates
// Tests all 5 required Cross-Simulation negative scenarios + Artifact Manifest negative checks:
//   1. Foundation Simulation Failure -> mandatory gate MUST FAIL (exitCode=1)
//   2. Missing Foundation Lab (10/11) -> mandatory gate MUST FAIL
//   3. Icarus / Verilator Result Mismatch -> MUST reject
//   4. Missing PASS Evidence -> MUST reject
//   5. Unexpected Assertion Failure -> MUST reject even if PASS: is also printed
//   6. Artifact Manifest rejects missing / empty / malformed / hidden-path artifacts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareDualSimOutputs, evaluateCrossSimGate } from '../../scripts/verify-verilator-cross-sim.mjs';
import { verifyArtifactManifest } from '../../scripts/verify-ci-artifacts.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function makePassing22() {
  const results = {};
  for (let i = 1; i <= 11; i++) {
    results[`soc-ch${i}`] = {
      phase: 'phase1-soc',
      status: 'PASS',
      verilatorSimulated: true,
      icarusSimulated: true,
      icarusMatch: true,
      crossSimVerified: true,
      verilatorPassLine: `PASS: soc-ch${i} ok`,
      icarusPassLine: `PASS: soc-ch${i} ok`,
      error: null,
    };
    results[`fnd-ch${i}`] = {
      phase: 'phase2-foundation',
      status: 'PASS',
      verilatorSimulated: true,
      icarusSimulated: true,
      icarusMatch: true,
      crossSimVerified: true,
      verilatorPassLine: `PASS: fnd-ch${i} ok`,
      icarusPassLine: `PASS: fnd-ch${i} ok`,
      error: null,
    };
  }
  return results;
}

// Baseline positive: 22/22 pass -> exitCode 0
{
  const gate = evaluateCrossSimGate(makePassing22());
  assert.equal(gate.passed, true);
  assert.equal(gate.exitCode, 0);
  assert.equal(gate.summary.totalPassed, 22);
}

// NEG-XSIM-01: Foundation Simulation Failure -> MUST fail mandatory gate
{
  const res = makePassing22();
  res['fnd-ch3'].status = 'FAIL';
  res['fnd-ch3'].crossSimVerified = false;
  res['fnd-ch3'].error = 'Verilator simulation exited with code 1';
  const gate = evaluateCrossSimGate(res);
  assert.equal(gate.passed, false, 'Foundation lab failure MUST fail mandatory regression');
  assert.equal(gate.exitCode, 1);
  assert.equal(gate.summary.phase2Failures, 1);
}

// NEG-XSIM-02: Missing Foundation Lab (only 10 instead of 11) -> MUST fail mandatory gate
{
  const res = makePassing22();
  delete res['fnd-ch11'];
  const gate = evaluateCrossSimGate(res);
  assert.equal(gate.passed, false, 'Missing Foundation lab MUST fail mandatory regression');
  assert.equal(gate.exitCode, 1);
  assert.ok(gate.failures.some(f => f.id === '<missing-foundation-lab>'));
}

// NEG-XSIM-03: Icarus / Verilator Result Mismatch -> MUST throw and fail gate
{
  assert.throws(
    () => compareDualSimOutputs('fnd-ch5', 'PASS: priority encoder 16 vectors', 'PASS: priority encoder 15 vectors'),
    /Cross-sim output mismatch/,
    'Different PASS lines between Icarus and Verilator MUST be rejected'
  );
  const res = makePassing22();
  res['soc-ch4'].verilatorPassLine = 'PASS: different output';
  const gate = evaluateCrossSimGate(res);
  assert.equal(gate.passed, false);
  assert.equal(gate.exitCode, 1);
}

// NEG-XSIM-04: Missing PASS Evidence -> MUST reject
{
  assert.throws(
    () => compareDualSimOutputs('fnd-ch2', 'Simulation finished cleanly.', 'Simulation finished cleanly.'),
    /PASS:/,
    'Missing PASS: marker MUST be rejected'
  );
  const res = makePassing22();
  res['fnd-ch2'].verilatorPassLine = 'OK';
  res['fnd-ch2'].icarusPassLine = 'OK';
  const gate = evaluateCrossSimGate(res);
  assert.equal(gate.passed, false);
}

// NEG-XSIM-05: Unexpected Assertion Failure -> MUST reject even if PASS: is printed
{
  assert.throws(
    () => compareDualSimOutputs(
      'fnd-ch9',
      'PASS: FSM ok',
      'Assertion failed at time 40ns\nPASS: FSM ok'
    ),
    /failure pattern/i,
    'Unexpected Assertion failed MUST override PASS: and fail'
  );
}

// NEG-ARTIFACT-01: Required Artifact Manifest catches missing, empty, bad JSON & hidden paths
{
  const tmpBase = path.join(rootDir, '.tmp');
  fs.mkdirSync(tmpBase, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(tmpBase, 'soc-artifact-test-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'docs/evidence'), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'docs/evidence/ok.json'), JSON.stringify({ ok: true }));
    fs.writeFileSync(path.join(tmpDir, 'docs/evidence/empty.json'), '');
    fs.writeFileSync(path.join(tmpDir, 'docs/evidence/bad.json'), '{not-json');

    const badReport = verifyArtifactManifest(tmpDir, [
      { path: 'docs/evidence/ok.json', type: 'json', requiredKeys: ['ok'] },
      { path: 'docs/evidence/missing.json', type: 'json', requiredKeys: ['x'] },
      { path: 'docs/evidence/empty.json', type: 'json', requiredKeys: ['x'] },
      { path: 'docs/evidence/bad.json', type: 'json', requiredKeys: ['x'] },
      { path: '.tmp/hidden.json', type: 'json', requiredKeys: ['x'] },
    ]);
    assert.equal(badReport.passed, false);
    assert.equal(badReport.verifiedCount, 1);
    assert.ok(badReport.errors.some(e => e.includes('MISSING')));
    assert.ok(badReport.errors.some(e => e.includes('EMPTY')));
    assert.ok(badReport.errors.some(e => e.includes('invalid JSON')));
    assert.ok(badReport.errors.some(e => e.includes('hidden path')));

    const okReport = verifyArtifactManifest(tmpDir, [
      { path: 'docs/evidence/ok.json', type: 'json', requiredKeys: ['ok'] },
    ]);
    assert.equal(okReport.passed, true);
    assert.equal(okReport.verifiedCount, 1);
  } finally {
    try {
      for (const f of ['ok.json', 'empty.json', 'bad.json']) {
        const p = path.join(tmpDir, 'docs', 'evidence', f);
        if (fs.existsSync(p)) fs.unlinkSync(p);
      }
      if (fs.existsSync(path.join(tmpDir, 'docs', 'evidence'))) fs.rmdirSync(path.join(tmpDir, 'docs', 'evidence'));
      if (fs.existsSync(path.join(tmpDir, 'docs'))) fs.rmdirSync(path.join(tmpDir, 'docs'));
      if (fs.existsSync(tmpDir)) fs.rmdirSync(tmpDir);
    } catch {}
  }
}

console.log('M3-00B & M3-00A negative gates passed (5/5 cross-sim mandatory negative cases + artifact manifest validation).');
