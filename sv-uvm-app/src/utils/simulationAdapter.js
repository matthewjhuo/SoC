// Unified Simulation Adapter Interface (M3-03)
// Supports 3 explicit execution modes:
//   1. LocalSimulationAdapter  — connects to loopback-only local runner (http://127.0.0.1:4179)
//   2. RemoteSimulationAdapter — reserved interface for future approved remote runner (BLOCKED until configured)
//   3. ReadOnlyDemoAdapter     — offline/static GitHub Pages inspection mode (NEVER fakes PASS or live simulation!)
//
// Every execution record strictly includes:
//   runId, sourceHash, testbenchHash, simulator, simulatorVersion, timestamp,
//   exitCode, duration, expectedResult, actualResult, verificationStatus.

export const REQUIRED_RUN_EVIDENCE_FIELDS = Object.freeze([
  'runId',
  'sourceHash',
  'testbenchHash',
  'submittedRtlHash',
  'submittedTbHash',
  'executedRtlHash',
  'executedTbHash',
  'referenceGraderHash',
  'workspaceManifestHash',
  'assessmentMode',
  'graderVersion',
  'simulationSeed',
  'compileOptions',
  'simulator',
  'simulatorVersion',
  'timestamp',
  'exitCode',
  'duration',
  'expectedResult',
  'actualResult',
  'verificationStatus',
]);

async function sha256BrowserOrNode(text) {
  const normalized = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const bytes = new TextEncoder().encode(normalized);
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic FNV-1a 64-char hex only if subtle crypto is absent in an exotic test environment
  let h = 2166136261n;
  for (const b of bytes) {
    h ^= BigInt(b);
    h = (h * 16777619n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(64, '0');
}

function makeRunId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `run-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export class BaseSimulationAdapter {
  constructor(mode) {
    this.mode = mode;
    this._status = 'IDLE';
    this._logs = '';
    this._waveform = null;
    this._evidence = null;
    this._activeRunId = null;
  }

  getStatus() { return this._status; }
  getLogs() { return this._logs; }
  getWaveform() { return this._waveform; }
  getEvidence() { return this._evidence; }

  async compile() { throw new Error('compile() must be implemented by subclass'); }
  async run() { throw new Error('run() must be implemented by subclass'); }
  async stop() { this._status = 'STOPPED'; return { stopped: true }; }
}

/**
 * 1. Local Simulation Runner Adapter (connects strictly to localhost 127.0.0.1 runner)
 */
export const DEFAULT_LOCAL_RUNNER_URL = 'http://127.0.0.1:4179';

export function getLocalRunnerBaseUrl(overrideUrl = null) {
  if (overrideUrl) return overrideUrl;
  try {
    const saved = globalThis.localStorage?.getItem?.('soc_local_runner_url');
    if (saved && /^http:\/\/127\.0\.0\.1:\d+$/.test(saved)) return saved;
  } catch {}
  return DEFAULT_LOCAL_RUNNER_URL;
}

export class LocalSimulationAdapter extends BaseSimulationAdapter {
  constructor(options = {}) {
    super('local-runner');
    this.baseUrl = getLocalRunnerBaseUrl(options.baseUrl);
    this.fetchImpl = options.fetchImpl || globalThis.fetch?.bind(globalThis);
  }

  async checkHealth() {
    if (!this.fetchImpl) return { connected: false, reason: 'fetch unavailable' };
    try {
      const res = await this.fetchImpl(`${this.baseUrl}/api/health`, { method: 'GET' });
      if (!res.ok) return { connected: false, reason: `HTTP ${res.status}` };
      const data = await res.json();
      return { connected: data.status === 'ok', ...data };
    } catch (err) {
      return { connected: false, reason: err.message || 'Local runner offline' };
    }
  }

  async _invoke(endpoint, req) {
    const runId = req.runId || makeRunId();
    this._activeRunId = runId;
    this._status = 'RUNNING';
    const sourceHash = await sha256BrowserOrNode(req.files?.['sync_fifo.sv'] || Object.values(req.files || {})[0] || '');
    const testbenchHash = await sha256BrowserOrNode(req.files?.['tb_sync_fifo.sv'] || '');

    try {
      const res = await this.fetchImpl(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...req, runId }),
      });
      const data = await res.json();
      this._logs = data.logs || data.error || '';
      this._waveform = data.vcd || null;
      this._evidence = {
        runId: data.runId || runId,
        sourceHash: data.sourceHash || sourceHash,
        testbenchHash: data.testbenchHash || testbenchHash,
        submittedRtlHash: data.submittedRtlHash || sourceHash,
        submittedTbHash: data.submittedTbHash || testbenchHash,
        executedRtlHash: data.executedRtlHash ?? null,
        executedTbHash: data.executedTbHash ?? null,
        referenceGraderHash: data.referenceGraderHash ?? null,
        workspaceManifestHash: data.workspaceManifestHash ?? null,
        executionManifest: data.executionManifest ?? null,
        assessmentMode: data.assessmentMode || req.assessmentMode || 'demonstration',
        graderVersion: data.graderVersion || '2.0.0',
        simulationSeed: data.simulationSeed ?? (req.simulationSeed ?? 2026),
        compileOptions: data.compileOptions || [],
        simulator: data.simulator || req.simulator || 'icarus',
        simulatorVersion: data.simulatorVersion || 'unknown',
        timestamp: data.timestamp || new Date().toISOString(),
        exitCode: data.exitCode ?? null,
        duration: data.duration ?? 0,
        compiled: Boolean(data.compiled),
        cancelled: Boolean(data.cancelled),
        practiceMode: Boolean(data.practiceMode),
        submissionQualification: data.submissionQualification || null,
        dynamicEvidence: data.dynamicEvidence || null,
        isDefaultGoldenRtl: data.isDefaultGoldenRtl,
        isDefaultStarterTb: data.isDefaultStarterTb,
        expectedResult: data.expectedResult || 'Simulation execution',
        actualResult: data.actualResult || data.verificationStatus || 'FAIL',
        verificationStatus: data.verificationStatus || 'FAIL',
        evidenceProvenance: 'Local Simulation Verified',
        resourceUsage: data.resourceUsage || null,
        mutationReport: data.mutationReport || null,
        score: data.score ?? null,
        normalizedScore: data.normalizedScore ?? null,
        grade: data.grade || null,
      };
      this._status = this._evidence.verificationStatus;
      return { ...this._evidence, logs: this._logs, vcd: this._waveform };
    } catch (err) {
      // M3-03 RED LINE: Never produce PASS when local runner is disconnected!
      this._logs = `[BLOCKED] 無法連線至本機模擬服務 (${this.baseUrl})：${err.message || err}\n請於本機終端機執行：node scripts/local-sim-runner.mjs`;
      this._waveform = null;
      this._evidence = {
        runId,
        sourceHash,
        testbenchHash,
        submittedRtlHash: sourceHash,
        submittedTbHash: testbenchHash,
        executedRtlHash: null,
        executedTbHash: null,
        referenceGraderHash: null,
        workspaceManifestHash: null,
        assessmentMode: req.assessmentMode || 'demonstration',
        graderVersion: '2.0.0',
        simulationSeed: req.simulationSeed ?? 2026,
        compileOptions: [],
        simulator: req.simulator || 'icarus',
        simulatorVersion: 'DISCONNECTED',
        timestamp: new Date().toISOString(),
        exitCode: null,
        duration: 0,
        expectedResult: 'Local Simulation Runner reachable on 127.0.0.1',
        actualResult: 'Local Simulation Runner disconnected (BLOCKED)',
        verificationStatus: 'BLOCKED',
        evidenceProvenance: null,
        grade: null,
      };
      this._status = 'BLOCKED';
      return { ...this._evidence, logs: this._logs, vcd: null };
    } finally {
      this._activeRunId = null;
    }
  }

  async compile(req) { return this._invoke('/api/compile', { ...req, mode: 'compile' }); }
  async run(req) { return this._invoke('/api/run', { ...req, mode: 'run' }); }

  async stop() {
    if (!this._activeRunId || !this.fetchImpl) {
      this._status = 'STOPPED';
      return { stopped: false };
    }
    try {
      const res = await this.fetchImpl(`${this.baseUrl}/api/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ runId: this._activeRunId }),
      });
      this._status = 'STOPPED';
      return await res.json();
    } catch {
      this._status = 'STOPPED';
      return { stopped: false };
    }
  }
}

/**
 * 2. Future Remote Simulation Adapter (BLOCKED unless explicitly configured & authorized)
 */
export class RemoteSimulationAdapter extends BaseSimulationAdapter {
  constructor(options = {}) {
    super('remote-runner');
    this.endpoint = options.endpoint || null;
  }

  async _blocked(req) {
    const runId = makeRunId();
    const sourceHash = await sha256BrowserOrNode(req?.files?.['sync_fifo.sv'] || '');
    const testbenchHash = await sha256BrowserOrNode(req?.files?.['tb_sync_fifo.sv'] || '');
    this._logs = '[BLOCKED] Remote Simulation Runner 尚未啟用或未經授權部署（M3 階段不部署公開遠端執行服務）。';
    this._waveform = null;
    this._evidence = {
      runId,
      sourceHash,
      testbenchHash,
      submittedRtlHash: sourceHash,
      submittedTbHash: testbenchHash,
      executedRtlHash: null,
      executedTbHash: null,
      referenceGraderHash: null,
      workspaceManifestHash: null,
      assessmentMode: req?.assessmentMode || 'demonstration',
      graderVersion: '2.0.0',
      simulationSeed: req?.simulationSeed ?? 2026,
      compileOptions: [],
      simulator: req?.simulator || 'icarus',
      simulatorVersion: 'NOT_DEPLOYED',
      timestamp: new Date().toISOString(),
      exitCode: null,
      duration: 0,
      expectedResult: 'Authorized remote simulation endpoint configured',
      actualResult: 'Remote Simulation Runner not deployed (BLOCKED)',
      verificationStatus: 'BLOCKED',
      evidenceProvenance: null,
      grade: null,
    };
    this._status = 'BLOCKED';
    return { ...this._evidence, logs: this._logs, vcd: null };
  }

  async compile(req) { return this._blocked(req); }
  async run(req) { return this._blocked(req); }
}

/**
 * 3. Read-Only Demonstration Adapter (Static GitHub Pages / Offline Inspection Mode)
 * M3-03 RED LINE: NEVER disguises pre-recorded results as real simulation and NEVER returns PASS!
 */
export class ReadOnlyDemoAdapter extends BaseSimulationAdapter {
  constructor() {
    super('read-only-demo');
  }

  async _notRun(req, action) {
    const runId = makeRunId();
    const sourceHash = await sha256BrowserOrNode(req?.files?.['sync_fifo.sv'] || '');
    const testbenchHash = await sha256BrowserOrNode(req?.files?.['tb_sync_fifo.sv'] || '');
    this._logs = `[NOT_RUN — Read-Only Demo Mode] 靜態網頁展示模式不可執行真實 HDL ${action}。\n` +
      `本模式絕不會偽造 PASS 或模擬結果。\n` +
      `若要執行真實 Icarus Verilog / Verilator 模擬並累積 Local Simulation Verified 證據，請於本機啟動：\n` +
      `  node scripts/local-sim-runner.mjs`;
    this._waveform = null;
    this._evidence = {
      runId,
      sourceHash,
      testbenchHash,
      submittedRtlHash: sourceHash,
      submittedTbHash: testbenchHash,
      executedRtlHash: null,
      executedTbHash: null,
      referenceGraderHash: null,
      workspaceManifestHash: null,
      assessmentMode: req?.assessmentMode || 'demonstration',
      graderVersion: '2.0.0',
      simulationSeed: req?.simulationSeed ?? 2026,
      compileOptions: [],
      simulator: 'none (read-only-demo)',
      simulatorVersion: 'N/A',
      timestamp: new Date().toISOString(),
      exitCode: null,
      duration: 0,
      expectedResult: 'Connected local/remote HDL simulator required for verification',
      actualResult: 'NOT_RUN (Read-only demonstration mode — no simulation executed)',
      verificationStatus: 'NOT_RUN',
      evidenceProvenance: null,
      grade: null,
    };
    this._status = 'NOT_RUN';
    return { ...this._evidence, logs: this._logs, vcd: null };
  }

  async compile(req) { return this._notRun(req, '編譯'); }
  async run(req) { return this._notRun(req, '模擬'); }
}

export function createSimulationAdapter(mode = 'local-runner', options = {}) {
  if (mode === 'remote-runner') return new RemoteSimulationAdapter(options);
  if (mode === 'read-only-demo') return new ReadOnlyDemoAdapter();
  return new LocalSimulationAdapter(options);
}
