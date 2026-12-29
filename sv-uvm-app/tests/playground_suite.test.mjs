// M3-09 Verification Playground Comprehensive Test Suite
// Covers:
//   - M3-02 Editor & Workspace Unit Tests (auto-save, export/import, compiler error parser)
//   - M3-03 Simulation Adapter Tests (Local disconnected, Remote blocked, Demo NOT_RUN, 11 evidence fields)
//   - M3-04 Runner Isolation Security Tests ($system, path traversal, invalid filenames, size caps)
//   - M3-05 VCD Waveform Parser Tests (real VCD, scalar/vector, hex/dec/bin, X/Z, clock edges, failure jump, size cap)
//   - M3-06 Deterministic Auto Grader Negative Tests (student PASS forgery, timeout, compile err, blocked, assertion fail)
//   - M3-07 Schema v4 Migration & Student Evidence Provenance Integrity Tests
import assert from 'node:assert/strict';
import { FIFO_PLAYGROUND_PROJECT } from '../src/data/fifoPlaygroundProject.js';
import {
  createDefaultWorkspace,
  loadPlaygroundWorkspace,
  savePlaygroundWorkspace,
  exportWorkspaceJson,
  importWorkspaceJson,
  parseCompilerErrors,
} from '../src/utils/playgroundWorkspace.js';
import {
  REQUIRED_RUN_EVIDENCE_FIELDS,
  createSimulationAdapter,
} from '../src/utils/simulationAdapter.js';
import {
  parseVcd,
  getSignalValueAt,
  formatSignalValue,
  findAdjacentClockEdge,
  extractFailureTimestamps,
} from '../src/utils/vcdParser.js';
import { gradeSimulationResult } from '../../scripts/lib/autoGrader.mjs';
import { validateWorkspaceFiles } from '../../scripts/local-sim-runner.mjs';
import {
  PROFILE_SCHEMA_VERSION,
  PROFILE_KEY,
  EVIDENCE_PROVENANCE_LEVELS,
  readLearningProfile,
  recordPlaygroundVerification,
} from '../src/utils/learningProfileStorage.js';

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

// ---------------------------------------------------------------------------
// 1. M3-02: Workspace Persistence, Export/Import & Compiler Error Parser
// ---------------------------------------------------------------------------
{
  const storage = makeMemoryStorage();
  const def = createDefaultWorkspace(FIFO_PLAYGROUND_PROJECT);
  assert.equal(def.activeFile, 'sync_fifo.sv');
  assert.ok(def.files['sync_fifo.sv'] && def.files['tb_sync_fifo.sv']);

  const edited = { ...def, files: { ...def.files, 'sync_fifo.sv': '// edited\n' + def.files['sync_fifo.sv'] } };
  assert.equal(savePlaygroundWorkspace(edited, storage), true);
  const loaded = loadPlaygroundWorkspace(FIFO_PLAYGROUND_PROJECT, storage);
  assert.ok(loaded.files['sync_fifo.sv'].startsWith('// edited'));

  const exported = exportWorkspaceJson(loaded);
  const reimported = importWorkspaceJson(exported, FIFO_PLAYGROUND_PROJECT);
  assert.equal(reimported.files['sync_fifo.sv'], loaded.files['sync_fifo.sv']);

  assert.throws(
    () => importWorkspaceJson(JSON.stringify({ files: { '../evil.sv': 'module x; endmodule' } }), FIFO_PLAYGROUND_PROJECT),
    /Invalid filename/
  );

  const errs = parseCompilerErrors(
    'sync_fifo.sv:42: syntax error\n%Error: tb_sync_fifo.sv:18:5: Signal not found\n'
  );
  assert.equal(errs.length, 2);
  assert.equal(errs[0].file, 'sync_fifo.sv');
  assert.equal(errs[0].line, 42);
  assert.equal(errs[1].file, 'tb_sync_fifo.sv');
  assert.equal(errs[1].line, 18);
}

// ---------------------------------------------------------------------------
// 2. M3-03: Unified Simulation Adapter Tests (Zero Fake PASS)
// ---------------------------------------------------------------------------
{
  const demo = createSimulationAdapter('read-only-demo');
  const demoRes = await demo.run({ files: FIFO_PLAYGROUND_PROJECT.defaultFiles, simulator: 'icarus' });
  assert.equal(demoRes.verificationStatus, 'NOT_RUN', 'Demo mode MUST return NOT_RUN, NEVER PASS');
  for (const field of REQUIRED_RUN_EVIDENCE_FIELDS) {
    assert.ok(field in demoRes, `Demo evidence missing required field: ${field}`);
  }

  const remote = createSimulationAdapter('remote-runner');
  const remoteRes = await remote.run({ files: FIFO_PLAYGROUND_PROJECT.defaultFiles, simulator: 'icarus' });
  assert.equal(remoteRes.verificationStatus, 'BLOCKED', 'Unconfigured Remote runner MUST return BLOCKED');
  for (const field of REQUIRED_RUN_EVIDENCE_FIELDS) {
    assert.ok(field in remoteRes, `Remote evidence missing required field: ${field}`);
  }

  // Local runner disconnected -> MUST return BLOCKED (never PASS)
  const offlineLocal = createSimulationAdapter('local-runner', {
    fetchImpl: async () => { throw new Error('ECONNREFUSED'); },
  });
  const localRes = await offlineLocal.run({ files: FIFO_PLAYGROUND_PROJECT.defaultFiles, simulator: 'icarus' });
  assert.equal(localRes.verificationStatus, 'BLOCKED', 'Disconnected Local runner MUST return BLOCKED');
  assert.equal(offlineLocal.getStatus(), 'BLOCKED');
  assert.equal(offlineLocal.getWaveform(), null);
  for (const field of REQUIRED_RUN_EVIDENCE_FIELDS) {
    assert.ok(field in localRes, `Local offline evidence missing required field: ${field}`);
  }
}

// ---------------------------------------------------------------------------
// 3. M3-04: Local Runner Isolation & Security Validation
// ---------------------------------------------------------------------------
{
  assert.equal(validateWorkspaceFiles(FIFO_PLAYGROUND_PROJECT.defaultFiles).valid, true);
  assert.equal(validateWorkspaceFiles({ 'hack.sh': 'rm -rf /' }).valid, false);
  assert.equal(validateWorkspaceFiles({ '../escape.sv': 'module a; endmodule' }).valid, false);
  assert.equal(validateWorkspaceFiles({ 'a.sv': 'module a; initial $system("whoami"); endmodule' }).valid, false);
  assert.equal(validateWorkspaceFiles({ 'a.sv': '`include "../../etc/passwd"\nmodule a; endmodule' }).valid, false);
  assert.equal(validateWorkspaceFiles({ 'a.sv': 'module a; initial $readmemh("/etc/shadow", m); endmodule' }).valid, false);
  assert.equal(validateWorkspaceFiles({ 'big.sv': 'x'.repeat(70000) }).valid, false);
}

// ---------------------------------------------------------------------------
// 4. M3-05: VCD Waveform Parser Tests (Scalar, Vector, X/Z, Radix, Clock Edges)
// ---------------------------------------------------------------------------
{
  const sampleVcd = [
    '$timescale 1ns $end',
    '$scope module tb $end',
    '$var wire 1 ! clk $end',
    '$var wire 8 " data [7:0] $end',
    '$var wire 1 # tri_sig $end',
    '$upscope $end',
    '$enddefinitions $end',
    '#0',
    '0!',
    'bxxxxxxxx "',
    'z#',
    '#5',
    '1!',
    'b10100101 "',
    '1#',
    '#10',
    '0!',
    '#15',
    '1!',
    'b00001111 "',
  ].join('\n');

  const parsed = parseVcd(sampleVcd);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.timescale, '1ns');
  assert.equal(parsed.signals.length, 3);
  assert.equal(parsed.startTime, 0);
  assert.equal(parsed.endTime, 15);

  const clk = parsed.signalMap['tb.clk'];
  const data = parsed.signalMap['tb.data'];
  const tri = parsed.signalMap['tb.tri_sig'];

  assert.equal(formatSignalValue(getSignalValueAt(data, 0), 8, 'hex'), 'X');
  assert.equal(formatSignalValue(getSignalValueAt(tri, 0), 1, 'bin'), 'Z');
  assert.equal(formatSignalValue(getSignalValueAt(data, 5), 8, 'hex'), '0xA5');
  assert.equal(formatSignalValue(getSignalValueAt(data, 5), 8, 'dec'), '165');
  assert.equal(formatSignalValue(getSignalValueAt(data, 5), 8, 'bin'), "8'b10100101");
  assert.equal(findAdjacentClockEdge(clk, 0, 'next'), 5);
  assert.equal(findAdjacentClockEdge(clk, 5, 'next'), 15);
  assert.equal(findAdjacentClockEdge(clk, 15, 'prev'), 5);

  const fails = extractFailureTimestamps('INFO: start\nAssertion failed at time 45ns\nERROR: @90 mismatch');
  assert.equal(fails.length, 2);
  assert.equal(fails[0].time, 45);
  assert.equal(fails[1].time, 90);

  // Oversized VCD rejected
  const oversized = parseVcd(sampleVcd, { maxBytes: 50 });
  assert.equal(oversized.ok, false);
  assert.equal(oversized.truncated, true);
}

// ---------------------------------------------------------------------------
// 5. M3-06: Deterministic Auto Grader Negative & Positive Tests
// ---------------------------------------------------------------------------
{
  // Student prints PASS: without independent grader -> MUST FAIL!
  const fakePass = gradeSimulationResult({
    executionMode: 'local-runner',
    toolAvailable: true,
    compiled: true,
    exitCode: 0,
    stdout: 'PASS: student self-claimed pass',
    usedIndependentGrader: false,
  });
  assert.equal(fakePass.verificationStatus, 'FAIL', 'Student-printed PASS without independent grader MUST NOT pass');

  // Read-only demo -> NOT_RUN
  assert.equal(gradeSimulationResult({ executionMode: 'read-only-demo' }).verificationStatus, 'NOT_RUN');
  // Tool missing -> BLOCKED
  assert.equal(gradeSimulationResult({ toolAvailable: false }).verificationStatus, 'BLOCKED');
  // Unsupported feature -> UNSUPPORTED
  assert.equal(gradeSimulationResult({ unsupportedFeature: true }).verificationStatus, 'UNSUPPORTED');
  // Timeout -> TIMEOUT
  assert.equal(gradeSimulationResult({ compiled: true, timedOut: true }).verificationStatus, 'TIMEOUT');
  // Compile error -> COMPILE_ERROR
  assert.equal(gradeSimulationResult({ compiled: false }).verificationStatus, 'COMPILE_ERROR');
  // Assertion failure despite PASS -> FAIL
  const assertFail = gradeSimulationResult({
    compiled: true,
    exitCode: 0,
    stdout: 'Assertion failed: count overflow\nSCENARIO_PASS:T01_RESET\nSCOREBOARD_CHECKS:50\nASSERTIONS_PASSED:10\nPASS: fake',
    requiredScenarios: ['T01_RESET'],
    usedIndependentGrader: true,
  });
  assert.equal(assertFail.verificationStatus, 'FAIL');
  // Positive independent grader PASS
  const validPass = gradeSimulationResult({
    compiled: true,
    exitCode: 0,
    stdout: 'SCENARIO_PASS:T01_RESET\nSCOREBOARD_CHECKS:120\nASSERTIONS_PASSED:360\nPASS: all checks',
    requiredScenarios: ['T01_RESET'],
    usedIndependentGrader: true,
    minScoreboardChecks: 100,
    minAssertionsPassed: 300,
  });
  assert.equal(validPass.verificationStatus, 'PASS');
  assert.equal(validPass.score, 100);
}

// ---------------------------------------------------------------------------
// 6. M3-07: Schema v4 Migration & Student Evidence Provenance Integrity
// ---------------------------------------------------------------------------
{
  assert.equal(PROFILE_SCHEMA_VERSION, 5);
  assert.deepEqual(EVIDENCE_PROVENANCE_LEVELS, [
    'Self-Reported',
    'Local Simulation Verified',
    'Remote Simulation Verified',
    'Instructor Reviewed',
  ]);

  // v3 -> v4 non-destructive migration
  const storage = makeMemoryStorage();
  storage.setItem(PROFILE_KEY, JSON.stringify({
    schemaVersion: 3,
    activeLearningPath: 'digital-design-foundation',
    bootcampTrack: 'professional',
    labExecutions: {
      'fnd-ch1': { status: 'PASS', simulator: 'Icarus 12.0', passLine: 'PASS: ok', executedAt: '2026-12-28T00:00:00Z' },
    },
    projectEvidence: {},
  }));
  const migrated = readLearningProfile(storage);
  assert.equal(migrated.schemaVersion, 5);
  assert.equal(migrated.bootcampTrack, 'professional');
  assert.equal(migrated.labExecutions['fnd-ch1'].status, 'PASS');
  assert.ok(migrated.migratedFromV3At, 'v3->v4 migration timestamp must be recorded');

  // Demo / BLOCKED / FAIL runs MUST NOT promote student evidence
  const badSync = recordPlaygroundVerification(storage, 'sync-fifo-v1', {
    runId: 'run-demo-1',
    verificationStatus: 'NOT_RUN',
    evidenceProvenance: null,
  });
  assert.equal(badSync.promoted, false);
  assert.equal(readLearningProfile(storage).projectEvidence['sync-fifo-v1'], undefined);

  // Local Simulation Verified PASS in rtl-challenge (non-default RTL) promotes BOTH labExecutions & projectEvidence
  const goodSync = recordPlaygroundVerification(storage, 'sync-fifo-v1', {
    runId: 'run-local-9999',
    assessmentMode: 'rtl-challenge',
    compiled: true,
    exitCode: 0,
    isDefaultGoldenRtl: false,
    submissionQualification: { qualified: true, status: 'QUALIFIED', code: 'INDEPENDENT_RTL_QUALIFIED' },
    simulator: 'icarus',
    simulatorVersion: '12.0',
    sourceHash: 'a'.repeat(64),
    testbenchHash: 'b'.repeat(64),
    verificationStatus: 'PASS',
    actualResult: 'PASS: 10/10 scenarios',
    evidenceProvenance: 'Local Simulation Verified',
  }, { title: 'Synchronous FIFO Verification Project' });
  assert.equal(goodSync.promoted, true);
  const after = readLearningProfile(storage);
  assert.equal(after.labExecutions['sync-fifo-v1'].provenance, 'Local Simulation Verified');
  assert.equal(after.projectEvidence['sync-fifo-v1'].provenance, 'Local Simulation Verified');
  assert.equal(after.projectEvidence['sync-fifo-v1'].runId, 'run-local-9999');
}

console.log('M3-09 Playground test suite passed (Workspace, Adapters, Isolation, VCD Parser, Auto Grader, Schema v4 Evidence).');
