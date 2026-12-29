#!/usr/bin/env node
// Isolated Local Simulation Execution Service (M3-04)
// Strictly binds to 127.0.0.1 (loopback ONLY — never 0.0.0.0 or public internet).
// Supports Icarus Verilog (iverilog/vvp) and Verilator (--binary --timing).
// Enforces:
//   - Isolated per-run temporary workspace + automatic cleanup
//   - Strict filename allowlist & static source sanitizer (blocks path traversal & $system)
//   - Zero shell execution (execFile / spawn with shell:false ONLY)
//   - Execution timeout, stdout/stderr byte limit, VCD size limit
//   - Integrated deterministic Auto Grader (M3-06) using independent reference TB

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normalizeTextToCanonicalLf } from './lib/sourceHash.mjs';
import { gradeSimulationResult } from './lib/autoGrader.mjs';
import { FIFO_PLAYGROUND_PROJECT } from '../sv-uvm-app/src/data/fifoPlaygroundProject.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const RUNNER_LIMITS = Object.freeze({
  host: '127.0.0.1',
  defaultPort: 4179,
  maxFiles: 8,
  maxFileBytes: 64 * 1024,
  maxTotalBytes: 256 * 1024,
  compileTimeoutMs: 15000,
  simTimeoutMs: 10000,
  maxOutputBytes: 256 * 1024,
  maxVcdBytes: 2 * 1024 * 1024,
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

function hashText(text) {
  return createHash('sha256').update(normalizeTextToCanonicalLf(text || ''), 'utf8').digest('hex');
}

const activeProcesses = new Map();

function runSpawnBounded(runId, bin, args, cwd, timeoutMs) {
  return new Promise(resolve => {
    const start = Date.now();
    let stdout = '';
    let stderr = '';
    let truncated = false;
    let timedOut = false;

    const child = spawn(bin, args, { cwd, shell: false, stdio: 'pipe' });
    child.stdin?.end();
    activeProcesses.set(runId, child);

    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch {}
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
      resolve({
        exitCode: null,
        error: err.message,
        stdout,
        stderr,
        timedOut,
        truncated,
        durationMs: Date.now() - start,
      });
    });

    child.on('close', code => {
      clearTimeout(timer);
      activeProcesses.delete(runId);
      resolve({
        exitCode: code,
        error: null,
        stdout,
        stderr,
        timedOut,
        truncated,
        durationMs: Date.now() - start,
      });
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

/**
 * Execute an isolated compile or compile+simulate(+grade) job.
 */
export async function executeIsolatedSimulation(payload = {}) {
  const runId = payload.runId || randomUUID();
  const simulator = payload.simulator === 'verilator' ? 'verilator' : 'icarus';
  const mode = payload.mode === 'compile' ? 'compile' : 'run';
  const gradeWithReference = Boolean(payload.gradeWithReference);
  const topModule = String(payload.topModule || 'tb_sync_fifo').replace(/[^A-Za-z0-9_]/g, '');
  const files = { ...(payload.files || {}) };

  const validation = validateWorkspaceFiles(files);
  if (!validation.valid) {
    return {
      runId,
      verificationStatus: 'FAIL',
      error: validation.error,
      timestamp: new Date().toISOString(),
    };
  }

  const sims = getAvailableSimulators();
  const simVersion = simulator === 'verilator' ? sims.verilator : sims.icarus;
  const sourceHash = hashText(files['sync_fifo.sv'] || Object.values(files)[0] || '');
  const testbenchHash = hashText(files['tb_sync_fifo.sv'] || '');

  if (!simVersion) {
    return {
      runId,
      sourceHash,
      testbenchHash,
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

  // If grading against independent reference testbench, inject the trusted reference TB
  const effectiveFiles = { ...files };
  let effectiveTop = topModule;
  if (gradeWithReference) {
    delete effectiveFiles['tb_sync_fifo.sv'];
    effectiveFiles['tb_sync_fifo_grader.sv'] = FIFO_PLAYGROUND_PROJECT.referenceGraderTb;
    effectiveTop = FIFO_PLAYGROUND_PROJECT.graderTopModule;
  }

  const runBase = path.join(rootDir, '.tmp', 'sim-runs');
  fs.mkdirSync(runBase, { recursive: true });
  const workDir = fs.mkdtempSync(path.join(runBase, `run-${runId.slice(0, 8)}-`));
  const startAll = Date.now();

  try {
    const fileNames = [];
    for (const [name, content] of Object.entries(effectiveFiles)) {
      const full = path.join(workDir, name);
      fs.writeFileSync(full, normalizeTextToCanonicalLf(content), 'utf8');
      fileNames.push(name);
    }

    let compileRes;
    let simRes = null;

    if (simulator === 'icarus') {
      compileRes = await runSpawnBounded(
        runId,
        'iverilog',
        ['-g2012', '-s', effectiveTop, '-o', 'sim.vvp', ...fileNames],
        workDir,
        RUNNER_LIMITS.compileTimeoutMs
      );
      if (mode === 'run' && compileRes.exitCode === 0 && !compileRes.timedOut) {
        simRes = await runSpawnBounded(runId, 'vvp', ['sim.vvp'], workDir, RUNNER_LIMITS.simTimeoutMs);
      }
    } else {
      const objDir = path.join(workDir, 'obj_dir');
      compileRes = await runSpawnBounded(
        runId,
        'verilator',
        ['--binary', '--timing', '--sv', '-Wno-fatal', '--top-module', effectiveTop, '-Mdir', 'obj_dir', ...fileNames],
        workDir,
        RUNNER_LIMITS.compileTimeoutMs * 2
      );
      const binPath = path.join(objDir, `V${effectiveTop}`);
      if (mode === 'run' && compileRes.exitCode === 0 && !compileRes.timedOut && fs.existsSync(binPath)) {
        simRes = await runSpawnBounded(runId, binPath, [], workDir, RUNNER_LIMITS.simTimeoutMs);
      }
    }

    const compiled = compileRes.exitCode === 0 && !compileRes.timedOut;
    const logs = [
      compileRes.stdout,
      compileRes.stderr,
      simRes ? simRes.stdout : '',
      simRes ? simRes.stderr : '',
    ].filter(Boolean).join('\n').trim();

    let vcd = null;
    const vcdPath = path.join(workDir, 'sim.vcd');
    if (fs.existsSync(vcdPath)) {
      const stat = fs.statSync(vcdPath);
      if (stat.size <= RUNNER_LIMITS.maxVcdBytes) {
        vcd = fs.readFileSync(vcdPath, 'utf8');
      }
    }

    const grade = mode === 'compile'
      ? {
          verificationStatus: compiled ? 'NOT_RUN' : (compileRes.timedOut ? 'TIMEOUT' : 'COMPILE_ERROR'),
          passed: false,
          score: 0,
          reasons: [compiled ? 'Compilation succeeded; simulation not yet executed.' : 'Compilation failed.'],
          passedScenarios: [],
          missingScenarios: [...FIFO_PLAYGROUND_PROJECT.requiredScenarios],
          scoreboardChecks: 0,
          assertionsPassed: 0,
          negativeMatches: [],
        }
      : gradeSimulationResult({
          executionMode: 'local-runner',
          toolAvailable: true,
          compiled,
          timedOut: Boolean(compileRes.timedOut || simRes?.timedOut),
          exitCode: simRes ? simRes.exitCode : compileRes.exitCode,
          stdout: simRes ? simRes.stdout : '',
          stderr: `${compileRes.stderr || ''}\n${simRes ? simRes.stderr : ''}`,
          requiredScenarios: gradeWithReference ? FIFO_PLAYGROUND_PROJECT.requiredScenarios : [],
          usedIndependentGrader: gradeWithReference,
          minScoreboardChecks: gradeWithReference ? 100 : 1,
          minAssertionsPassed: gradeWithReference ? 300 : 1,
        });

    const duration = Date.now() - startAll;
    return {
      runId,
      sourceHash,
      testbenchHash,
      simulator,
      simulatorVersion: simVersion,
      timestamp: new Date().toISOString(),
      exitCode: simRes ? simRes.exitCode : compileRes.exitCode,
      duration,
      compiled,
      expectedResult: gradeWithReference
        ? '10/10 FIFO scenarios + reference scoreboard + assertions PASS'
        : 'Clean compile and simulation run (not auto-graded without reference grader)',
      actualResult: (simRes?.stdout || compileRes.stderr || '').split(/\r?\n/).filter(Boolean).slice(-1)[0] || grade.verificationStatus,
      verificationStatus: grade.verificationStatus,
      logs,
      vcd,
      grade,
    };
  } finally {
    cleanupDirSafe(workDir);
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
        simulators: getAvailableSimulators(),
        limits: RUNNER_LIMITS,
      });
      return;
    }

    if (req.method === 'POST' && (req.url === '/api/compile' || req.url === '/api/run' || req.url === '/api/stop')) {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > RUNNER_LIMITS.maxTotalBytes * 2) {
          req.destroy();
        }
      });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          if (req.url === '/api/stop') {
            const child = activeProcesses.get(parsed.runId);
            if (child) {
              try { child.kill('SIGKILL'); } catch {}
              activeProcesses.delete(parsed.runId);
              sendJson(200, { stopped: true, runId: parsed.runId });
            } else {
              sendJson(200, { stopped: false, runId: parsed.runId });
            }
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
