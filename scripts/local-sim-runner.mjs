#!/usr/bin/env node
// Isolated Local Simulation Execution Service (M3-04 + M3.1-03 + M3.1-05 + M3.1-07)
// Strictly binds to 127.0.0.1 (loopback ONLY — never 0.0.0.0 or public internet).
// Supports Icarus Verilog (iverilog/vvp) and Verilator (--binary --timing).
// Dual-Direction Assessment Support:
//   - demonstration / guided-lab: runs submitted RTL + TB (no independent project credit)
//   - rtl-challenge: runs submitted RTL + Trusted Reference Grader TB (10 scenarios + scoreboard)
//   - verification-challenge: runs submitted TB (NEVER replaced!) + Golden DUT + 12 Mutated DUTs
//
// Isolation Layers (Honest Classification — M3.1-07):
//   - Application-Level Controls: filename allowlist, static sanitizer, size/concurrency/queue limits
//   - Process-Level Controls: shell:false, per-run temp dir, timeout + process-tree cleanup, 127.0.0.1 bind
//   - OS-Level Isolation: NOT_ENABLED_LOCAL_DEV (NOT Production Sandbox Ready; never expose publicly)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normalizeTextToCanonicalLf, computeSnapshotDigest } from './lib/sourceHash.mjs';
import { gradeSimulationResult } from './lib/autoGrader.mjs';
import {
  MUTATION_ENGINE_VERSION,
  evaluateStudentTbOnGolden,
  classifyMutantOutcome,
  computeMutationMetrics,
  extractDynamicExecutionEvidence,
} from './lib/mutationEngine.mjs';
import { FIFO_PLAYGROUND_PROJECT } from '../sv-uvm-app/src/data/fifoPlaygroundProject.js';
import { FIFO_MUTANTS } from '../sv-uvm-app/src/data/fifoMutants.js';
import { getPlaygroundProjectById } from '../sv-uvm-app/src/data/playgroundProjectRegistry.js';
import { qualifySubmission } from '../sv-uvm-app/src/utils/submissionQualification.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GRADER_VERSION = '2.0.0';

export const RUNNER_LIMITS = Object.freeze({
  host: '127.0.0.1',
  defaultPort: 4179,
  maxFiles: 8,
  maxFileBytes: 64 * 1024,
  maxTotalBytes: 256 * 1024,
  maxRequestBytes: 512 * 1024,
  compileTimeoutMs: 15000,
  simTimeoutMs: 10000,
  maxOutputBytes: 256 * 1024,
  maxVcdBytes: 2 * 1024 * 1024,
  maxConcurrentJobs: 2,
  maxQueuedJobs: 4,
});

export const ISOLATION_CAPABILITIES = Object.freeze({
  applicationLevelControls: [
    'Strict filename allowlist (/^[A-Za-z0-9_-]+\\.(sv|svh|v|vh)$/)',
    'Static HDL sanitizer (blocks $system, path traversal in `include/$readmemh/$fopen)',
    'Request size limit (512 KB), workspace limit (256 KB), file limit (64 KB), output cap (256 KB), VCD cap (2 MB)',
    'Concurrent job limit (2) and bounded queue limit (4)',
  ],
  processLevelControls: [
    'Zero shell execution (spawn with shell:false ONLY)',
    'Isolated per-run temporary workspace with deterministic cleanup in finally',
    'Hard compile/simulation timeouts with process-tree termination',
    'Loopback-only HTTP bind (127.0.0.1) and localhost-only CORS',
  ],
  osLevelIsolation: 'NOT_ENABLED_LOCAL_DEV',
  productionSandboxReady: false,
  disclaimer: 'Local developer execution service only. Lacks container/seccomp/cgroup/network-namespace OS isolation; MUST NEVER be exposed to public internet or untrusted multi-tenant workloads.',
});

const ALLOWED_FILENAME_RE = /^[A-Za-z0-9_-]+\.(sv|svh|v|vh)$/;
const FORBIDDEN_SOURCE_PATTERNS = [
  { re: /\$system\s*\(/i, reason: '$system() host shell execution is strictly forbidden' },
  { re: /`include\s+"([^"]*(\.\.|\/|\\)[^"]*)"/i, reason: '`include with directory traversal or absolute path is forbidden' },
  { re: /\$(?:readmemh|readmemb|fopen|writememh|writememb)\s*\(\s*"([^"]*(\.\.|\/|\\|:)[^"]*)"/i, reason: 'File I/O with path traversal or absolute path is forbidden' },
];

export function validateWorkspaceFiles(files) {
  if (!files || typeof files !== 'object' || Array.isArray(files)) {
    return { valid: false, error: 'files must be a non-empty filename->content object' };
  }
  const entries = Object.entries(files);
  if (entries.length === 0) return { valid: false, error: 'At least one HDL source file is required' };
  if (entries.length > RUNNER_LIMITS.maxFiles) {
    return { valid: false, error: `Too many files (${entries.length} > max ${RUNNER_LIMITS.maxFiles})` };
  }
  let totalBytes = 0;
  for (const [name, content] of entries) {
    if (!ALLOWED_FILENAME_RE.test(name)) {
      return { valid: false, error: `Invalid filename "${name}" (only [A-Za-z0-9_-].sv/.svh/.v/.vh allowed; no paths)` };
    }
    if (typeof content !== 'string') {
      return { valid: false, error: `Content for "${name}" must be a UTF-8 string` };
    }
    const bytes = Buffer.byteLength(content, 'utf8');
    if (bytes > RUNNER_LIMITS.maxFileBytes) {
      return { valid: false, error: `File "${name}" exceeds ${RUNNER_LIMITS.maxFileBytes} byte limit` };
    }
    totalBytes += bytes;
    for (const rule of FORBIDDEN_SOURCE_PATTERNS) {
      if (rule.re.test(content)) {
        return { valid: false, error: `Security policy violation in "${name}": ${rule.reason}` };
      }
    }
  }
  if (totalBytes > RUNNER_LIMITS.maxTotalBytes) {
    return { valid: false, error: `Total workspace size exceeds ${RUNNER_LIMITS.maxTotalBytes} byte limit` };
  }
  return { valid: true, error: null };
}

function probeTool(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', timeout: 5000, shell: false });
  if (r.error) return null;
  const combined = `${r.stdout || ''}\n${r.stderr || ''}`;
  return combined.split(/\r?\n/).map(s => s.trim()).find(Boolean) || null;
}

export function getAvailableSimulators() {
  return {
    icarus: probeTool('iverilog', ['-V']),
    vvp: probeTool('vvp', ['-V']),
    verilator: probeTool('verilator', ['--version']),
  };
}

export function hashTextCanonical(text) {
  return createHash('sha256').update(normalizeTextToCanonicalLf(text || ''), 'utf8').digest('hex');
}

export function buildExecutionManifest(effectiveFiles) {
  const manifest = {};
  for (const [name, content] of Object.entries(effectiveFiles || {})) {
    manifest[name] = hashTextCanonical(content);
  }
  return {
    executionManifest: manifest,
    workspaceManifestHash: computeSnapshotDigest(manifest),
  };
}

const activeProcesses = new Map();
const cancelledRunIds = new Set();
let activeJobCount = 0;
const jobQueue = [];

export function getActiveProcessCount() {
  return activeProcesses.size;
}

export function cancelActiveRun(runId) {
  if (!runId) return { stopped: false, runId: null };
  cancelledRunIds.add(runId);
  let stopped = false;
  for (const [key, child] of activeProcesses.entries()) {
    if (key === runId || key.startsWith(`${runId}-`)) {
      killProcessTree(child);
      activeProcesses.delete(key);
      stopped = true;
    }
  }
  return { stopped, runId };
}

export function getRunnerQueueState() {
  return {
    activeJobs: activeJobCount,
    queuedJobs: jobQueue.length,
    maxConcurrentJobs: RUNNER_LIMITS.maxConcurrentJobs,
    maxQueuedJobs: RUNNER_LIMITS.maxQueuedJobs,
  };
}

function acquireJobSlot() {
  if (activeJobCount < RUNNER_LIMITS.maxConcurrentJobs) {
    activeJobCount++;
    return Promise.resolve({ acquired: true });
  }
  if (jobQueue.length >= RUNNER_LIMITS.maxQueuedJobs) {
    return Promise.resolve({ acquired: false, reason: `Runner queue full (active=${activeJobCount}, queued=${jobQueue.length})` });
  }
  return new Promise(resolve => {
    jobQueue.push(() => {
      activeJobCount++;
      resolve({ acquired: true });
    });
  });
}

function releaseJobSlot() {
  activeJobCount = Math.max(0, activeJobCount - 1);
  if (jobQueue.length > 0 && activeJobCount < RUNNER_LIMITS.maxConcurrentJobs) {
    const next = jobQueue.shift();
    if (next) next();
  }
}

function killProcessTree(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', timeout: 3000 });
    } else {
      try { process.kill(-child.pid, 'SIGKILL'); } catch { child.kill('SIGKILL'); }
    }
  } catch {}
}

function runSpawnBounded(runId, bin, args, cwd, timeoutMs) {
  return new Promise(resolve => {
    const start = Date.now();
    let stdout = '';
    let stderr = '';
    let truncated = false;
    let timedOut = false;

    const child = spawn(bin, args, {
      cwd,
      shell: false,
      stdio: 'pipe',
      detached: process.platform !== 'win32',
    });
    child.stdin?.end();
    activeProcesses.set(runId, child);

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessTree(child);
    }, timeoutMs);

    const append = (which, chunk) => {
      const str = chunk.toString('utf8');
      if (stdout.length + stderr.length + str.length > RUNNER_LIMITS.maxOutputBytes) {
        truncated = true;
        return;
      }
      if (which === 'out') stdout += str;
      else stderr += str;
    };

    child.stdout.on('data', c => append('out', c));
    child.stderr.on('data', c => append('err', c));

    child.on('error', err => {
      clearTimeout(timer);
      activeProcesses.delete(runId);
      resolve({ exitCode: null, error: err.message, stdout, stderr, timedOut, truncated, durationMs: Date.now() - start });
    });

    child.on('close', code => {
      clearTimeout(timer);
      activeProcesses.delete(runId);
      resolve({ exitCode: code, error: null, stdout, stderr, timedOut, truncated, durationMs: Date.now() - start });
    });
  });
}

function cleanupDirSafe(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) return;
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) cleanupDirSafe(full);
      else fs.unlinkSync(full);
    }
    fs.rmdirSync(dirPath);
  } catch {}
}

async function runSingleCompileAndSim({ runId, simulator, mode, effectiveFiles, effectiveTop, captureVcd }) {
  const runBase = path.join(rootDir, '.tmp', 'sim-runs');
  fs.mkdirSync(runBase, { recursive: true });
  const workDir = fs.mkdtempSync(path.join(runBase, `run-${runId.slice(0, 8)}-`));
  const startAll = Date.now();
  const cpuBefore = process.cpuUsage();

  try {
    const fileNames = [];
    for (const [name, content] of Object.entries(effectiveFiles)) {
      fs.writeFileSync(path.join(workDir, name), normalizeTextToCanonicalLf(content), 'utf8');
      fileNames.push(name);
    }

    let compileOptions = [];
    let compileRes;
    let simRes = null;

    if (simulator === 'icarus') {
      compileOptions = ['-g2012', '-s', effectiveTop, '-o', 'sim.vvp'];
      compileRes = await runSpawnBounded(runId, 'iverilog', [...compileOptions, ...fileNames], workDir, RUNNER_LIMITS.compileTimeoutMs);
      if (mode === 'run' && compileRes.exitCode === 0 && !compileRes.timedOut) {
        simRes = await runSpawnBounded(runId, 'vvp', ['sim.vvp'], workDir, RUNNER_LIMITS.simTimeoutMs);
      }
    } else {
      compileOptions = ['--binary', '--timing', '--sv', '-Wno-fatal', '--top-module', effectiveTop, '-Mdir', 'obj_dir'];
      compileRes = await runSpawnBounded(runId, 'verilator', [...compileOptions, ...fileNames], workDir, RUNNER_LIMITS.compileTimeoutMs * 2);
      const binPath = path.join(workDir, 'obj_dir', `V${effectiveTop}`);
      if (mode === 'run' && compileRes.exitCode === 0 && !compileRes.timedOut && fs.existsSync(binPath)) {
        simRes = await runSpawnBounded(runId, binPath, [], workDir, RUNNER_LIMITS.simTimeoutMs);
      }
    }

    const compiled = compileRes.exitCode === 0 && !compileRes.timedOut;
    const logs = [compileRes.stdout, compileRes.stderr, simRes?.stdout, simRes?.stderr].filter(Boolean).join('\n').trim();

    let vcd = null;
    let vcdBytes = 0;
    if (captureVcd) {
      const vcdPath = path.join(workDir, 'sim.vcd');
      if (fs.existsSync(vcdPath)) {
        const stat = fs.statSync(vcdPath);
        vcdBytes = stat.size;
        if (stat.size <= RUNNER_LIMITS.maxVcdBytes) {
          vcd = fs.readFileSync(vcdPath, 'utf8');
        }
      }
    }

    const cpuDiff = process.cpuUsage(cpuBefore);
    return {
      compiled,
      timedOut: Boolean(compileRes.timedOut || simRes?.timedOut),
      exitCode: simRes ? simRes.exitCode : compileRes.exitCode,
      stdout: simRes ? simRes.stdout : '',
      stderr: `${compileRes.stderr || ''}\n${simRes ? simRes.stderr : ''}`,
      logs,
      vcd,
      compileOptions,
      duration: Date.now() - startAll,
      resourceUsage: {
        wallTimeMs: Date.now() - startAll,
        cpuUserMs: Math.round(cpuDiff.user / 1000),
        cpuSystemMs: Math.round(cpuDiff.system / 1000),
        peakOutputBytes: Buffer.byteLength(logs, 'utf8'),
        vcdBytes,
        outputTruncated: Boolean(compileRes.truncated || simRes?.truncated),
      },
    };
  } finally {
    cleanupDirSafe(workDir);
  }
}

/**
 * Execute an isolated compile or compile+simulate(+grade) job with full M3.1-05 Execution Evidence Integrity.
 */
export async function executeIsolatedSimulation(payload = {}) {
  const slot = await acquireJobSlot();
  if (!slot.acquired) {
    return {
      runId: payload.runId || randomUUID(),
      verificationStatus: 'BLOCKED',
      error: slot.reason,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const runId = payload.runId || randomUUID();
    const simulator = payload.simulator === 'verilator' ? 'verilator' : 'icarus';
    const mode = payload.mode === 'compile' ? 'compile' : 'run';
    const assessmentMode = payload.assessmentMode
      || (payload.gradeWithReference ? 'rtl-challenge' : 'demonstration');
    const gradeWithReference = assessmentMode === 'rtl-challenge' || Boolean(payload.gradeWithReference);
    const isVerificationChallenge = assessmentMode === 'verification-challenge';
    const simulationSeed = Number.isInteger(payload.simulationSeed) ? payload.simulationSeed : 2026;
    const topModule = String(payload.topModule || 'tb_sync_fifo').replace(/[^A-Za-z0-9_]/g, '');
    const files = { ...(payload.files || {}) };

    const validation = validateWorkspaceFiles(files);
    if (!validation.valid) {
      return {
        runId,
        assessmentMode,
        graderVersion: GRADER_VERSION,
        verificationStatus: 'FAIL',
        error: validation.error,
        timestamp: new Date().toISOString(),
      };
    }

    const proj = getPlaygroundProjectById(payload.projectId || 'sync-fifo-v1');
    const isFifo = proj.id === 'sync-fifo-v1';
    const rtlKey = proj.rtlFilename || 'sync_fifo.sv';
    const tbKey = proj.tbFilename || 'tb_sync_fifo.sv';
    const projMutants = Array.isArray(proj.mutants) && proj.mutants.length > 0 ? proj.mutants : FIFO_MUTANTS;

    const sims = getAvailableSimulators();
    const simVersion = simulator === 'verilator' ? sims.verilator : sims.icarus;
    const submittedRtl = files[rtlKey] || Object.values(files)[0] || '';
    const submittedTb = files[tbKey] || '';
    const submittedRtlHash = hashTextCanonical(submittedRtl);
    const submittedTbHash = hashTextCanonical(submittedTb);
    const referenceGraderHash = hashTextCanonical(proj.referenceGraderTb);
    const defaultGoldenRtlHash = hashTextCanonical(proj.defaultFiles[rtlKey]);
    const defaultStarterTbHash = hashTextCanonical(proj.defaultFiles[tbKey]);
    const submissionQualification = qualifySubmission({
      projectId: proj.id,
      assessmentMode,
      rtlCode: submittedRtl,
      tbCode: submittedTb,
      referenceSolutionLoaded: Boolean(payload.referenceSolutionLoaded),
      ...(isFifo ? {} : {
        goldenRtl: proj.defaultFiles[rtlKey],
        starterRtl: proj.starterRtl || `// starter ${proj.id}`,
        starterTb: proj.starterTb || proj.defaultFiles[tbKey],
        refGraderTb: proj.referenceGraderTb,
        dutModuleName: proj.rtlFile ? proj.rtlFile.replace(/\.sv$/, '') : null,
        tbModuleName: proj.topModule || null,
      }),
    });

    if (!simVersion) {
      const { executionManifest, workspaceManifestHash } = buildExecutionManifest(files);
      return {
        runId,
        sourceHash: submittedRtlHash,
        testbenchHash: submittedTbHash,
        submittedRtlHash,
        submittedTbHash,
        executedRtlHash: null,
        executedTbHash: null,
        referenceGraderHash: gradeWithReference ? referenceGraderHash : null,
        workspaceManifestHash,
        executionManifest,
        assessmentMode,
        graderVersion: GRADER_VERSION,
        simulationSeed,
        compileOptions: [],
        simulator,
        simulatorVersion: 'NOT_FOUND',
        timestamp: new Date().toISOString(),
        exitCode: null,
        duration: 0,
        compiled: false,
        expectedResult: 'Simulator executable available on host',
        actualResult: `${simulator} not found in PATH`,
        verificationStatus: 'BLOCKED',
        logs: `[BLOCKED] ${simulator} is not installed on this local host.`,
        vcd: null,
        grade: gradeSimulationResult({ executionMode: 'local-runner', toolAvailable: false }),
      };
    }

    // -------------------------------------------------------------------------
    // Branch B (M3.1-03): Verification Challenge — Student TB (NEVER replaced!)
    // Runs Student TB against Golden DUT + all 12 Mutated DUTs!
    // -------------------------------------------------------------------------
    if (isVerificationChallenge && mode === 'run') {
      const startMut = Date.now();
      const goldenFiles = {
        [rtlKey]: proj.defaultFiles[rtlKey],
        [tbKey]: submittedTb,
      };
      const goldenRun = await runSingleCompileAndSim({
        runId: `${runId}-golden`,
        simulator,
        mode: 'run',
        effectiveFiles: goldenFiles,
        effectiveTop: topModule || proj.topModule,
        captureVcd: true,
      });
      const goldenEval = evaluateStudentTbOnGolden(goldenRun);
      const mutantOutcomes = [];
      const hasSubset = Array.isArray(payload.mutantIds) && payload.mutantIds.length > 0 && payload.mutantIds.length < projMutants.length;
      const practiceMode = Boolean(payload.practiceMode || hasSubset);
      const targetMutants = Array.isArray(payload.mutantIds) && payload.mutantIds.length > 0
        ? projMutants.filter(m => payload.mutantIds.includes(m.mutationId))
        : projMutants;

      let cancelled = cancelledRunIds.has(runId);
      for (const mut of targetMutants) {
        if (cancelledRunIds.has(runId)) {
          cancelled = true;
          break;
        }
        const mutRun = await runSingleCompileAndSim({
          runId: `${runId}-${mut.mutationId}`,
          simulator,
          mode: 'run',
          effectiveFiles: { [rtlKey]: mut.code, [tbKey]: submittedTb },
          effectiveTop: topModule || proj.topModule,
          captureVcd: false,
        });
        if (cancelledRunIds.has(runId)) {
          cancelled = true;
          break;
        }
        mutantOutcomes.push(classifyMutantOutcome(mut, mutRun));
      }
      cancelledRunIds.delete(runId);

      // M3.2-04: Strictly dynamic execution evidence from actual Golden simulation output!
      const dynamicEvidence = extractDynamicExecutionEvidence(goldenRun.logs);
      const mutationReport = computeMutationMetrics(goldenEval, mutantOutcomes, {
        practiceMode,
        requiredMutationIds: projMutants.map(m => m.mutationId),
        dynamicEvidence,
        reexecutionVerified: false,
      });

      const { executionManifest, workspaceManifestHash } = buildExecutionManifest(goldenFiles);
      const finalStatus = cancelled ? 'FAIL' : mutationReport.verificationStatus;
      return {
        runId,
        sourceHash: submittedRtlHash,
        testbenchHash: submittedTbHash,
        submittedRtlHash,
        submittedTbHash,
        executedRtlHash: defaultGoldenRtlHash,
        executedTbHash: submittedTbHash,
        referenceGraderHash: null, // Student TB was NEVER replaced!
        workspaceManifestHash,
        executionManifest,
        assessmentMode,
        graderVersion: `${GRADER_VERSION}+mut-${MUTATION_ENGINE_VERSION}`,
        simulationSeed,
        compileOptions: goldenRun.compileOptions,
        simulator,
        simulatorVersion: simVersion,
        timestamp: new Date().toISOString(),
        exitCode: goldenRun.exitCode,
        duration: Date.now() - startMut,
        compiled: goldenRun.compiled,
        cancelled,
        practiceMode,
        submissionQualification,
        dynamicEvidence,
        isDefaultGoldenRtl: submittedRtlHash === defaultGoldenRtlHash,
        isDefaultStarterTb: submittedTbHash === defaultStarterTbHash,
        expectedResult: 'Student TB passes Golden DUT (0% FP), 100% mutant completeness (12/12), and >=75% Mutation Score',
        actualResult: cancelled
          ? 'CANCELLED mid-execution via /api/stop (zero credit)'
          : `Golden=${goldenEval.status}, Completeness=${mutationReport.executionCompleteness}%, MutationScore=${mutationReport.mutationScore}% (${mutationReport.detectedCount}/${mutationReport.requiredMutantCount})`,
        verificationStatus: finalStatus,
        logs: goldenRun.logs,
        vcd: goldenRun.vcd,
        resourceUsage: goldenRun.resourceUsage,
        mutationReport,
        score: cancelled ? null : (Number.isFinite(mutationReport.mutationScore) ? mutationReport.mutationScore : null),
        normalizedScore: cancelled ? null : (Number.isFinite(mutationReport.normalizedScore) ? mutationReport.normalizedScore : null),
        grade: {
          verificationStatus: finalStatus,
          passed: !cancelled && mutationReport.passed,
          score: cancelled ? 0 : mutationReport.normalizedScore,
          reasons: cancelled ? ['Mutation regression cancelled via /api/stop.'] : (mutationReport.passed ? [] : [mutationReport.reason]),
          passedScenarios: dynamicEvidence.scenariosPassed,
          missingScenarios: [],
          scoreboardChecks: dynamicEvidence.scoreboardChecksExecuted,
          assertionsPassed: dynamicEvidence.assertionChecksExecuted,
          negativeMatches: goldenEval.passed ? [] : [goldenEval.reason],
        },
      };
    }

    // -------------------------------------------------------------------------
    // Branch A: RTL Design Challenge / Demonstration / Guided Lab / Compile-Only
    // -------------------------------------------------------------------------
    const effectiveFiles = { ...files };
    let effectiveTop = topModule;
    let executedTbHash = submittedTbHash;
    let usedRefGrader = false;

    if (gradeWithReference && mode === 'run') {
      delete effectiveFiles[tbKey];
      effectiveFiles[`${tbKey.replace(/\.sv$/, '')}_grader.sv`] = proj.referenceGraderTb;
      effectiveTop = proj.graderTopModule || proj.topModule;
      executedTbHash = referenceGraderHash;
      usedRefGrader = true;
    }

    const { executionManifest, workspaceManifestHash } = buildExecutionManifest(effectiveFiles);
    const runRes = await runSingleCompileAndSim({
      runId,
      simulator,
      mode,
      effectiveFiles,
      effectiveTop: effectiveTop || proj.topModule,
      captureVcd: mode === 'run',
    });

    const grade = mode === 'compile'
      ? {
          verificationStatus: runRes.compiled ? 'NOT_RUN' : (runRes.timedOut ? 'TIMEOUT' : 'COMPILE_ERROR'),
          passed: false,
          score: 0,
          reasons: [runRes.compiled ? 'Compilation succeeded; simulation not yet executed.' : 'Compilation failed.'],
          passedScenarios: [],
          missingScenarios: [...(proj.requiredScenarios || [])],
          scoreboardChecks: 0,
          assertionsPassed: 0,
          negativeMatches: [],
        }
      : (isFifo
        ? gradeSimulationResult({
            executionMode: 'local-runner',
            toolAvailable: true,
            compiled: runRes.compiled,
            timedOut: runRes.timedOut,
            exitCode: runRes.exitCode,
            stdout: runRes.stdout,
            stderr: runRes.stderr,
            requiredScenarios: usedRefGrader ? FIFO_PLAYGROUND_PROJECT.requiredScenarios : [],
            usedIndependentGrader: usedRefGrader,
            minScoreboardChecks: usedRefGrader ? 100 : 1,
            minAssertionsPassed: usedRefGrader ? 300 : 1,
          })
        : (() => {
            const combined = `${runRes.stdout || ''}\n${runRes.stderr || ''}`;
            const hasFail = /CHECKER_FAIL|FAIL:/i.test(combined);
            const hasPass = /PASS:/i.test(combined);
            const ok = runRes.compiled && !runRes.timedOut && runRes.exitCode === 0 && hasPass && !hasFail;
            return {
              verificationStatus: !runRes.compiled ? 'COMPILE_ERROR' : (runRes.timedOut ? 'TIMEOUT' : (ok ? 'PASS' : 'FAIL')),
              passed: ok,
              score: ok ? 100 : 0,
              reasons: ok ? [] : [hasFail ? 'Checker/scoreboard mismatch detected.' : 'Simulation failed or missing PASS marker.'],
              passedScenarios: ok ? [...(proj.requiredScenarios || [])] : [],
              missingScenarios: ok ? [] : [...(proj.requiredScenarios || [])],
              scoreboardChecks: ok ? (proj.requiredScenarios?.length || 1) : 0,
              assertionsPassed: ok ? (proj.requiredScenarios?.length || 1) : 0,
              negativeMatches: hasFail ? ['CHECKER_FAIL'] : [],
            };
          })());

    const dynamicEvidence = extractDynamicExecutionEvidence(runRes.logs);
    const cancelled = cancelledRunIds.has(runId);
    cancelledRunIds.delete(runId);
    const finalStatus = cancelled ? 'FAIL' : grade.verificationStatus;

    return {
      runId,
      sourceHash: submittedRtlHash,
      testbenchHash: submittedTbHash,
      submittedRtlHash,
      submittedTbHash,
      executedRtlHash: hashTextCanonical(effectiveFiles[rtlKey] || submittedRtl),
      executedTbHash,
      referenceGraderHash: usedRefGrader ? referenceGraderHash : null,
      workspaceManifestHash,
      executionManifest,
      assessmentMode,
      graderVersion: GRADER_VERSION,
      simulationSeed,
      compileOptions: runRes.compileOptions,
      simulator,
      simulatorVersion: simVersion,
      timestamp: new Date().toISOString(),
      exitCode: runRes.exitCode,
      duration: runRes.duration,
      compiled: runRes.compiled,
      cancelled,
      submissionQualification,
      dynamicEvidence,
      score: (!cancelled && mode === 'run' && Number.isFinite(grade.score)) ? grade.score : null,
      normalizedScore: (!cancelled && mode === 'run' && Number.isFinite(grade.score)) ? grade.score : null,
      isDefaultGoldenRtl: submittedRtlHash === defaultGoldenRtlHash,
      isDefaultStarterTb: submittedTbHash === defaultStarterTbHash,
      expectedResult: usedRefGrader
        ? '10/10 FIFO scenarios + reference scoreboard + assertions PASS'
        : 'Clean compile and simulation run (not auto-graded without reference grader)',
      actualResult: cancelled
        ? 'CANCELLED mid-execution via /api/stop'
        : ((runRes.stdout || runRes.stderr || '').split(/\r?\n/).filter(Boolean).slice(-1)[0] || finalStatus),
      verificationStatus: finalStatus,
      logs: runRes.logs,
      vcd: runRes.vcd,
      resourceUsage: runRes.resourceUsage,
      grade: cancelled ? { ...grade, verificationStatus: 'FAIL', passed: false, score: 0, reasons: ['Simulation cancelled via /api/stop.'] } : grade,
    };
  } finally {
    releaseJobSlot();
  }
}

export function createLocalSimServer() {
  return http.createServer((req, res) => {
    const origin = req.headers.origin || '';
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const sendJson = (status, obj) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(obj));
    };

    if (req.method === 'GET' && req.url === '/api/health') {
      sendJson(200, {
        status: 'ok',
        bind: RUNNER_LIMITS.host,
        graderVersion: GRADER_VERSION,
        simulators: getAvailableSimulators(),
        limits: RUNNER_LIMITS,
        queue: getRunnerQueueState(),
        isolation: ISOLATION_CAPABILITIES,
      });
      return;
    }

    if (req.method === 'POST' && (req.url === '/api/compile' || req.url === '/api/run' || req.url === '/api/stop')) {
      let body = '';
      let tooLarge = false;
      req.on('data', chunk => {
        body += chunk;
        if (Buffer.byteLength(body, 'utf8') > RUNNER_LIMITS.maxRequestBytes) {
          tooLarge = true;
          sendJson(413, { error: `Request exceeds ${RUNNER_LIMITS.maxRequestBytes} byte limit` });
          req.destroy();
        }
      });
      req.on('end', async () => {
        if (tooLarge) return;
        try {
          const parsed = JSON.parse(body || '{}');
          if (req.url === '/api/stop') {
            sendJson(200, cancelActiveRun(parsed.runId));
            return;
          }
          const result = await executeIsolatedSimulation({
            ...parsed,
            mode: req.url === '/api/compile' ? 'compile' : 'run',
          });
          sendJson(200, result);
        } catch (err) {
          sendJson(400, { error: err.message || 'Invalid JSON request' });
        }
      });
      return;
    }

    sendJson(404, { error: 'Not found' });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const portIdx = process.argv.indexOf('--port');
  const port = portIdx > -1 ? Number(process.argv[portIdx + 1]) : RUNNER_LIMITS.defaultPort;
  const server = createLocalSimServer();
  server.listen(port, RUNNER_LIMITS.host, () => {
    console.log(`Local Simulation Runner listening strictly on http://${RUNNER_LIMITS.host}:${port}`);
    console.log('Available simulators:', JSON.stringify(getAvailableSimulators()));
  });
}
