// M3-01 Interactive Verification Playground (/playground)
// Integrates:
//   - Specification Panel + Coverage Plan + Buggy RTL Variant Injector (M3-08)
//   - File Explorer + CodeMirror 6 Multi-File Editor (M3-02, lazy-loaded!)
//   - Unified Simulation Adapter (Local / Remote / Read-only Demo, M3-03 & M3-04)
//   - Simulation Console + Compiler Error Locator + Auto-Grader Test Results (M3-06)
//   - Real VCD Waveform Viewer MVP (M3-05)
//   - Evidence Summary + Schema v4 Student Evidence Sync (M3-07)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import SvCodeEditor from '../components/SvCodeEditor.jsx';
import WaveformViewer from '../components/WaveformViewer.jsx';
import { ASSESSMENT_MODES, GUIDED_LAB_STEPS } from '../data/fifoPlaygroundProject.js';
import { PLAYGROUND_PROJECT_REGISTRY, getPlaygroundProjectById } from '../data/playgroundProjectRegistry.js';
import { createSimulationAdapter } from '../utils/simulationAdapter.js';
import {
  createDefaultWorkspace,
  loadPlaygroundWorkspace,
  savePlaygroundWorkspace,
  exportWorkspaceJson,
  importWorkspaceJson,
  parseCompilerErrors,
} from '../utils/playgroundWorkspace.js';
import { recordPlaygroundVerification } from '../utils/learningProfileStorage.js';

const STATUS_COLORS = {
  PASS: 'var(--color-accent-green)',
  FAIL: 'var(--color-accent-red)',
  COMPILE_ERROR: 'var(--color-accent-red)',
  TIMEOUT: 'var(--color-accent-yellow)',
  UNSUPPORTED: 'var(--color-accent-yellow)',
  BLOCKED: 'var(--color-accent-yellow)',
  NOT_RUN: 'var(--color-text-muted)',
  RUNNING: 'var(--color-accent-cyan)',
  IDLE: 'var(--color-text-muted)',
};

export default function VerificationPlaygroundPage() {
  const [selectedProjectId, setSelectedProjectId] = useState('sync-fifo-v1');
  const project = useMemo(() => getPlaygroundProjectById(selectedProjectId), [selectedProjectId]);
  const projectMutants = project.mutants || [];
  const rtlKey = project.rtlFilename || Object.keys(project.defaultFiles)[0];
  const tbKey = project.tbFilename || Object.keys(project.defaultFiles)[1] || rtlKey;
  const [workspace, setWorkspace] = useState(() => loadPlaygroundWorkspace(project));

  const handleSelectProject = nextId => {
    const nextProj = getPlaygroundProjectById(nextId);
    setSelectedProjectId(nextProj.id);
    setWorkspace(createDefaultWorkspace(nextProj));
    setStatus('IDLE');
    setLogs('');
    setVcdText(null);
    setEvidence(null);
    setReferenceSolutionLoaded(false);
    setStatusBanner(`已切換至驗證專案：${nextProj.titleZh}（${nextProj.id}）`);
  };
  const [assessmentMode, setAssessmentMode] = useState('demonstration');
  const [adapterMode, setAdapterMode] = useState('local-runner');
  const [simulator, setSimulator] = useState('icarus');
  const [referenceSolutionLoaded, setReferenceSolutionLoaded] = useState(false);
  const [runnerHealth, setRunnerHealth] = useState({ checked: false, connected: false });

  const currentAssessment = ASSESSMENT_MODES.find(m => m.id === assessmentMode) || ASSESSMENT_MODES[0];
  const gradeWithReference = currentAssessment.gradingMode === 'rtl-reference-grader';

  const [status, setStatus] = useState('IDLE');
  const [logs, setLogs] = useState('');
  const [vcdText, setVcdText] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const [activeBottomTab, setActiveBottomTab] = useState('console');
  const [showLeftPane, setShowLeftPane] = useState(true);
  const [showRightPane, setShowRightPane] = useState(true);
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const [wizardDismissed, setWizardDismissed] = useState(() => {
    try { return window.localStorage?.getItem('soc-dv-playground-wizard-dismissed') === '1'; } catch { return false; }
  });
  const [setupOs, setSetupOs] = useState('windows');
  const [copiedCmd, setCopiedCmd] = useState('');
  const [jumpLine, setJumpLine] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');

  const adapterRef = useRef(null);
  const importInputRef = useRef(null);

  const adapter = useMemo(() => {
    const inst = createSimulationAdapter(adapterMode);
    adapterRef.current = inst;
    return inst;
  }, [adapterMode]);

  // Auto-save workspace on edits
  useEffect(() => {
    savePlaygroundWorkspace(workspace);
  }, [workspace]);

  // Probe local runner health on mount or mode switch (fails gracefully to offline banner, NEVER fakes PASS)
  const recheckRunnerHealth = async () => {
    if (adapterMode === 'local-runner' && typeof adapter.checkHealth === 'function') {
      const h = await adapter.checkHealth();
      setRunnerHealth({ checked: true, ...h });
      if (h.connected) {
        setShowSetupWizard(false);
        setStatusBanner('✓ 已連線至本機模擬服務（127.0.0.1），現在可以點擊 Compile 或 Run & Grade 進行真實 HDL 模擬！');
      } else {
        setStatusBanner('尚未偵測到本機模擬服務（127.0.0.1:4179）。請依下方安裝精靈啟動 node scripts/local-sim-runner.mjs 後再試一次。');
      }
    }
  };

  useEffect(() => {
    let alive = true;
    if (adapterMode === 'local-runner' && typeof adapter.checkHealth === 'function') {
      adapter.checkHealth().then(h => {
        if (alive) setRunnerHealth({ checked: true, ...h });
      });
    } else {
      setRunnerHealth({ checked: true, connected: false });
    }
    return () => { alive = false; };
  }, [adapter, adapterMode]);

  const compilerErrors = useMemo(() => parseCompilerErrors(logs), [logs]);
  const fileNames = Object.keys(workspace.files);
  const activeCode = workspace.files[workspace.activeFile] || '';

  const handleCodeChange = nextCode => {
    setWorkspace(prev => ({
      ...prev,
      files: { ...prev.files, [prev.activeFile]: nextCode },
    }));
  };

  const handleResetWorkspace = () => {
    const fresh = createDefaultWorkspace(project);
    setWorkspace(fresh);
    setStatus('IDLE');
    setLogs('');
    setVcdText(null);
    setEvidence(null);
    setStatusBanner('已重設為預設 Synchronous FIFO Golden RTL 與 Starter Testbench。');
  };

  const handleLoadBuggyVariant = variant => {
    setWorkspace(prev => ({
      ...prev,
      activeFile: rtlKey,
      files: { ...prev.files, [rtlKey]: variant.code },
    }));
    setStatusBanner(`已載入缺陷版本「${variant.title}」至 ${rtlKey}，請執行 Run 驗證測試台與自動評分器是否能捕捉缺陷。`);
  };

  const handleExportWorkspace = () => {
    const json = exportWorkspaceJson(workspace);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.id}-workspace.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportWorkspace = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = importWorkspaceJson(String(reader.result || ''), project);
        setWorkspace(imported);
        setStatusBanner('已成功匯入 Workspace 檔案。');
      } catch (err) {
        setStatusBanner(`匯入失敗：${err.message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const runAction = async kind => {
    setStatus('RUNNING');
    setStatusBanner('');
    setJumpLine(null);
    const req = {
      projectId: project.id,
      simulator,
      assessmentMode,
      topModule: project.topModule,
      gradeWithReference: kind === 'run' ? gradeWithReference : false,
      files: workspace.files,
    };
    const res = kind === 'compile' ? await adapter.compile(req) : await adapter.run(req);
    setStatus(res.verificationStatus || 'FAIL');
    setLogs(res.logs || '');
    setVcdText(res.vcd || null);
    setEvidence(res);

    if (kind === 'run') {
      const sync = recordPlaygroundVerification(undefined, project.id, res, {
        title: project.title,
        assessmentMode,
        referenceSolutionLoaded,
        rtlCode: workspace.files[rtlKey],
        tbCode: workspace.files[tbKey],
      });
      if (sync.promoted) {
        setStatusBanner(`✓ 獨立驗收通過！已更新 Student Evidence（${res.evidenceProvenance} · ${sync.eligibility?.classification} · runId=${res.runId.slice(0, 8)}）。`);
      } else if (res.verificationStatus === 'BLOCKED' || res.verificationStatus === 'NOT_RUN') {
        setStatusBanner(`目前為 ${res.verificationStatus} 狀態（未連接真實模擬器），絕不會產生 PASS 或更新學生實作證據。`);
      } else if (sync.eligibility?.reason) {
        setStatusBanner(`執行狀態：${res.verificationStatus}｜學分保護：${sync.eligibility.reason}`);
      }
      setActiveBottomTab(res.vcd ? 'waveform' : 'results');
    } else {
      setActiveBottomTab('console');
    }
  };

  const handleStop = async () => {
    await adapter.stop();
    setStatus('STOPPED');
    setStatusBanner('已送出停止模擬指令。');
  };

  return (
    <div className="content-container" style={{ maxWidth: '1280px', paddingBottom: '48px' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
        <div>
          <h1 style={{ margin: '0 0 6px 0', fontSize: '1.6rem' }}>
            Verification Playground — {project.titleZh}
          </h1>
          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '0.88rem' }}>
            真實 HDL 編譯／模擬／VCD 波形除錯／獨立參考模型自動評分環境（未連接模擬器時誠實標示 BLOCKED / NOT_RUN，絕不偽造 PASS）
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              border: `1px solid ${runnerHealth.connected ? 'var(--color-accent-green)' : 'var(--color-accent-yellow)'}`,
              color: runnerHealth.connected ? 'var(--color-accent-green)' : 'var(--color-accent-yellow)',
            }}
          >
            {adapterMode === 'read-only-demo'
              ? 'Read-Only Demo Mode (NOT_RUN)'
              : adapterMode === 'remote-runner'
                ? 'Remote Runner: Not Deployed (BLOCKED)'
                : runnerHealth.connected
                  ? 'Local Runner: Connected (127.0.0.1)'
                  : 'Local Runner: Offline (run local-sim-runner.mjs)'}
          </span>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              border: `1px solid ${STATUS_COLORS[status] || 'var(--color-border)'}`,
              color: STATUS_COLORS[status] || 'var(--color-text-primary)',
            }}
          >
            Status: {status}
          </span>
        </div>
      </div>

      {/* M5-04 Slim IDE Top Command Bar */}
      <div className="card ide-topbar" data-testid="playground-ide-topbar">
        <div className="ide-topbar-group">
          <select value={simulator} onChange={e => setSimulator(e.target.value)} aria-label="HDL Simulator" className="ide-select">
            <option value="icarus">Icarus Verilog (-g2012)</option>
            <option value="verilator">Verilator (--binary --timing)</option>
          </select>
          <button type="button" className="btn btn-secondary ide-btn" onClick={() => runAction('compile')} disabled={status === 'RUNNING'}>Compile</button>
          <button type="button" className="btn btn-primary ide-btn" onClick={() => runAction('run')} disabled={status === 'RUNNING'}>Run &amp; Grade</button>
          <button type="button" className="btn btn-secondary ide-btn" onClick={handleStop} disabled={status !== 'RUNNING'}>Stop</button>
        </div>

        <div className="ide-topbar-group">
          <button type="button" className="btn btn-secondary ide-btn" onClick={() => setShowLeftPane(s => !s)}>{showLeftPane ? '隱藏左欄' : '顯示左欄'}</button>
          <button type="button" className="btn btn-secondary ide-btn" onClick={() => setShowRightPane(s => !s)}>{showRightPane ? '隱藏評量欄' : '顯示評量欄'}</button>
          <button type="button" className="btn btn-secondary ide-btn" onClick={handleResetWorkspace}>Reset Workspace</button>
          <button type="button" className="btn btn-secondary ide-btn" onClick={() => setShowSetupWizard(s => !s)}>
            {showSetupWizard ? '收合安裝精靈' : '安裝精靈'}
          </button>
        </div>
      </div>

      {/* Collapsible Beginner Local Runner Setup Wizard (auto-collapses once connected or dismissed) */}
      {((adapterMode === 'local-runner' && runnerHealth.checked && !runnerHealth.connected && !wizardDismissed) || showSetupWizard) && (
        <section
          className="card"
          aria-label="新手環境安裝精靈與快速上手"
          style={{
            padding: '12px 14px',
            marginBottom: '12px',
            borderColor: 'rgba(255, 214, 10, 0.45)',
            background: 'rgba(255, 214, 10, 0.05)',
            fontSize: '0.82rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            <strong style={{ color: 'var(--color-accent-yellow)', fontSize: '0.9rem' }}>
              🛠️ 新手環境安裝精靈：3 步驟啟用本機真實 HDL 模擬器（連線成功後自動收合）
            </strong>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={recheckRunnerHealth}>
                重新偵測連線
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                onClick={() => {
                  setAdapterMode('read-only-demo');
                  setShowSetupWizard(false);
                  setWizardDismissed(true);
                  try { window.localStorage?.setItem('soc-dv-playground-wizard-dismissed', '1'); } catch { /* ignore */ }
                }}
              >
                暫不安裝，收合並瀏覽程式碼
              </button>
            </div>
          </div>

          <p style={{ margin: '0 0 10px 0', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
            基於瀏覽器安全限制與零伺服器費用設計，真實 RTL 模擬透過本機 <code>127.0.0.1:4179</code> 服務執行（不會上傳您的程式碼）。
            若尚未安裝工具，請選擇您的作業系統並依序執行：
          </p>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
            {[
              ['windows', 'Windows'],
              ['macos', 'macOS'],
              ['linux', 'Linux (Ubuntu/Debian)'],
            ].map(([osKey, label]) => (
              <button
                key={osKey}
                type="button"
                className={setupOs === osKey ? 'btn btn-primary' : 'btn btn-secondary'}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
                onClick={() => setSetupOs(osKey)}
              >
                {label}
              </button>
            ))}
          </div>

          {(() => {
            const installCmd = setupOs === 'windows'
              ? 'winget install --id=bleyer.iverilog -e'
              : setupOs === 'macos'
                ? 'brew install icarus-verilog verilator'
                : 'sudo apt-get update && sudo apt-get install -y iverilog verilator build-essential';
            const runnerCmd = 'git clone https://github.com/matthewjhuo/SoC.git && cd SoC && node scripts/local-sim-runner.mjs';
            const copyText = (key, text) => {
              navigator.clipboard?.writeText(text).then(() => {
                setCopiedCmd(key);
                setTimeout(() => setCopiedCmd(''), 2000);
              }).catch(() => {});
            };
            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                <div style={{ padding: '10px', borderRadius: '8px', background: '#0b1120', color: '#e2e8f0', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', fontSize: '0.74rem', color: '#94a3b8' }}>
                    <span>步驟 1：安裝模擬器（Node.js 22+ 亦須安裝）</span>
                    <button type="button" className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '2px 7px' }} onClick={() => copyText('install', installCmd)}>
                      {copiedCmd === 'install' ? '已複製' : '複製'}
                    </button>
                  </div>
                  <code style={{ fontSize: '0.76rem', color: '#38bdf8', wordBreak: 'break-all' }}>{installCmd}</code>
                </div>
                <div style={{ padding: '10px', borderRadius: '8px', background: '#0b1120', color: '#e2e8f0', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', fontSize: '0.74rem', color: '#94a3b8' }}>
                    <span>步驟 2：啟動本機 Runner 服務</span>
                    <button type="button" className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '2px 7px' }} onClick={() => copyText('runner', runnerCmd)}>
                      {copiedCmd === 'runner' ? '已複製' : '複製'}
                    </button>
                  </div>
                  <code style={{ fontSize: '0.76rem', color: '#34d399', wordBreak: 'break-all' }}>{runnerCmd}</code>
                </div>
                <div style={{ padding: '10px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginBottom: '4px', fontWeight: 700 }}>步驟 3：回到此頁開始驗證</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                    點擊上方「<strong>重新偵測連線</strong>」確認顯示綠燈 <code>Connected (127.0.0.1)</code>，即可執行 Compile、Run &amp; Grade 與查看 VCD 波形。
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {statusBanner && (
        <div role="status" style={{ padding: '10px 14px', marginBottom: '14px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.35)', fontSize: '0.84rem' }}>
          {statusBanner}
        </div>
      )}

      {/* M5-04 VS Code / EDA Playground 3-Pane IDE Workspace */}
      <div
        className={`ide-workspace-grid ${showLeftPane ? 'has-left' : ''} ${showRightPane ? 'has-right' : ''}`}
        data-testid="playground-ide-grid"
      >
        {/* LEFT PANE: Project Selector, Files Tree & Specification */}
        {showLeftPane && (
          <aside className="card ide-pane ide-left-pane" aria-label="Specification Panel">
            <div className="ide-pane-section">
              <div className="ide-pane-heading">PROJECT</div>
              <select value={selectedProjectId} onChange={e => handleSelectProject(e.target.value)} aria-label="Verification Project" className="ide-select" style={{ width: '100%', borderColor: 'var(--color-accent-cyan)', fontWeight: 700 }}>
                {PLAYGROUND_PROJECT_REGISTRY.map(p => (
                  <option key={p.id} value={p.id}>{p.titleZh} ({p.id})</option>
                ))}
              </select>
            </div>

            <div className="ide-pane-section">
              <div className="ide-pane-heading">FILES</div>
              <div className="ide-file-tree">
                {fileNames.map(name => (
                  <button
                    key={`tree-${name}`}
                    type="button"
                    className={`ide-file-tree-item ${workspace.activeFile === name ? 'active' : ''}`}
                    onClick={() => setWorkspace(prev => ({ ...prev, activeFile: name }))}
                  >
                    <span>{name.endsWith('.sv') ? '📄' : '📝'}</span>
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="ide-pane-section">
              <div className="ide-pane-heading">SPECIFICATION — {project.title}</div>
              <ul style={{ paddingLeft: '16px', margin: 0, fontSize: '0.78rem', lineHeight: 1.55, color: 'var(--color-text-secondary)' }}>
                {project.specSummary.map((line, i) => <li key={i} style={{ marginBottom: '4px' }}>{line}</li>)}
              </ul>
            </div>
          </aside>
        )}

        {/* CENTER PANE: RTL / Testbench CodeMirror 6 Editor */}
        <section className="card ide-pane ide-center-pane" aria-label="Code Editor Panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div role="tablist" aria-label="File Explorer" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {fileNames.map(name => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={workspace.activeFile === name}
                  className={workspace.activeFile === name ? 'btn btn-primary' : 'btn btn-secondary'}
                  style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                  onClick={() => setWorkspace(prev => ({ ...prev, activeFile: name }))}
                >
                  {name}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="btn btn-secondary" style={{ fontSize: '0.74rem', padding: '4px 8px' }} onClick={handleExportWorkspace}>Export JSON</button>
              <button type="button" className="btn btn-secondary" style={{ fontSize: '0.74rem', padding: '4px 8px' }} onClick={() => importInputRef.current?.click()}>Import JSON</button>
              <input ref={importInputRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImportWorkspace} />
            </div>
          </div>

          <SvCodeEditor
            value={activeCode}
            onChange={handleCodeChange}
            jumpToLine={jumpLine}
            ariaLabel={`Editor for ${workspace.activeFile}`}
          />

          <div style={{ marginTop: '6px', fontSize: '0.73rem', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
            <span>CodeMirror 6 · SystemVerilog · Auto-Saved</span>
            <span>Active: <code>{workspace.activeFile}</code> ({activeCode.split('\n').length} lines)</span>
          </div>
        </section>

        {/* RIGHT PANE: Assessment Mode, Mutants & Verification Plan */}
        {showRightPane && (
          <aside className="card ide-pane ide-right-pane" aria-label="Verification Plan and Assessment Panel">
            <div className="ide-pane-section">
              <div className="ide-pane-heading">ASSESSMENT &amp; RUNNER</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <select value={assessmentMode} onChange={e => setAssessmentMode(e.target.value)} aria-label="Assessment Mode" className="ide-select" style={{ width: '100%', fontWeight: 600 }}>
                  {ASSESSMENT_MODES.map(m => (
                    <option key={m.id} value={m.id}>{m.labelZh}</option>
                  ))}
                </select>
                <select value={adapterMode} onChange={e => setAdapterMode(e.target.value)} aria-label="Execution Adapter Mode" className="ide-select" style={{ width: '100%' }}>
                  <option value="local-runner">Local Simulation Runner (127.0.0.1)</option>
                  <option value="read-only-demo">Read-Only Demo Mode (Offline)</option>
                  <option value="remote-runner">Remote Runner (Future / Blocked)</option>
                </select>
              </div>
              <div style={{ marginTop: '8px', padding: '8px', borderRadius: '6px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.28)', fontSize: '0.75rem' }}>
                <div><strong>{currentAssessment.label}</strong> · Grading: <strong>{currentAssessment.gradingMode}</strong></div>
                <div style={{ color: 'var(--color-text-secondary)', marginTop: '2px' }}>{currentAssessment.description}</div>
                {assessmentMode === 'guided-lab' && (
                  <ol style={{ margin: '6px 0 0 0', paddingLeft: '16px' }}>
                    {GUIDED_LAB_STEPS.map(s => <li key={s.step}>{s.title} (<code>{s.target}</code>)</li>)}
                  </ol>
                )}
              </div>
            </div>

            <div className="ide-pane-section">
              <div className="ide-pane-heading">VERIFICATION PLAN ({project.coveragePlan.length} SCENARIOS)</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--color-text-secondary)' }}>
                {project.coveragePlan.map(c => (
                  <div key={c.id} style={{ padding: '3px 0', borderBottom: '1px solid var(--color-border)' }}>
                    <strong>{c.scenario}</strong>: {c.target}
                  </div>
                ))}
              </div>
            </div>

            <div className="ide-pane-section">
              <div className="ide-pane-heading">RTL MUTANTS ({projectMutants.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {projectMutants.map(v => (
                  <div key={v.mutationId} style={{ padding: '7px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'var(--color-bg-tertiary)', fontSize: '0.74rem' }}>
                    <div style={{ fontWeight: 700 }}>{v.title} <span style={{ color: 'var(--color-accent-yellow)' }}>[{v.severity}]</span></div>
                    <div style={{ color: 'var(--color-text-muted)', margin: '2px 0 5px 0' }}>{v.description}</div>
                    <button type="button" className="btn btn-secondary" style={{ fontSize: '0.72rem', padding: '2px 8px' }} onClick={() => { setReferenceSolutionLoaded(false); handleLoadBuggyVariant(v); }}>
                      載入 {v.mutationId}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Inspection Tabs: Console | Test Results | Waveform Viewer | Evidence Summary */}
      <section className="card" style={{ padding: '14px' }}>
        <div role="tablist" aria-label="Simulation Inspection Tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
          {[
            ['console', `Simulation Console${compilerErrors.length ? ` (${compilerErrors.length})` : ''}`],
            ['results', 'Test Results'],
            ['waveform', `Waveform Viewer${vcdText ? ' (VCD Ready)' : ''}`],
            ['evidence', 'Evidence Summary'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeBottomTab === id}
              className={activeBottomTab === id ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ fontSize: '0.82rem', padding: '5px 12px' }}
              onClick={() => setActiveBottomTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeBottomTab === 'console' && (
          <div>
            {compilerErrors.length > 0 && (
              <div style={{ marginBottom: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {compilerErrors.map((err, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.76rem', color: 'var(--color-accent-red)' }}
                    onClick={() => {
                      if (workspace.files[err.file]) setWorkspace(prev => ({ ...prev, activeFile: err.file }));
                      setJumpLine(err.line);
                    }}
                  >
                    Jump {err.file}:{err.line} — {err.message.slice(0, 60)}
                  </button>
                ))}
              </div>
            )}
            <pre style={{ margin: 0, padding: '12px', borderRadius: '8px', background: '#0b1120', color: '#e2e8f0', fontSize: '0.78rem', overflowX: 'auto', minHeight: '140px', maxHeight: '300px' }}>
              {logs || '尚無模擬輸出。請點選「Compile」或「Run & Grade」開始驗證。'}
            </pre>
          </div>
        )}

        {activeBottomTab === 'results' && (
          <div style={{ fontSize: '0.84rem' }}>
            {!evidence?.grade ? (
              <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                尚未產生評分結果（執行「Run &amp; Grade」後將顯示 10 項 FIFO 情境、Scoreboard 比對數與斷言統計）。
              </p>
            ) : (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '10px' }}>
                  <span>Status: <strong style={{ color: STATUS_COLORS[evidence.verificationStatus] }}>{evidence.verificationStatus}</strong></span>
                  <span>Score: <strong>{evidence.grade.score}/100</strong></span>
                  <span>Scoreboard Checks: <strong>{evidence.grade.scoreboardChecks}</strong></span>
                  <span>Assertions Passed: <strong>{evidence.grade.assertionsPassed}</strong></span>
                </div>
                {evidence.grade.reasons?.length > 0 && (
                  <ul style={{ color: 'var(--color-accent-red)', paddingLeft: '18px', margin: '0 0 10px 0' }}>
                    {evidence.grade.reasons.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '6px' }}>
                  {project.requiredScenarios.map(sc => {
                    const ok = evidence.grade.passedScenarios?.includes(sc);
                    return (
                      <div key={sc} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', color: ok ? 'var(--color-accent-green)' : 'var(--color-text-muted)' }}>
                        {ok ? '✓' : '○'} {sc}
                      </div>
                    );
                  })}
                </div>
                {evidence.mutationReport && (
                  <div style={{ marginTop: '12px', padding: '10px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-bg-tertiary)' }}>
                    <strong>Mutation Testing Report</strong>：
                    Mutation Score <strong>{evidence.mutationReport.mutationScore}%</strong> ({evidence.mutationReport.detectedCount}/{evidence.mutationReport.totalMutants}) ·
                    Golden DUT Pass Rate <strong>{evidence.mutationReport.goldenDutPassRate}%</strong> ·
                    False Positive Rate <strong>{evidence.mutationReport.falsePositiveRate}%</strong> ·
                    Surviving: {evidence.mutationReport.survivingCount} · Unexecuted: {evidence.mutationReport.unexecutedCount}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeBottomTab === 'waveform' && (
          <WaveformViewer vcdText={vcdText} logs={logs} />
        )}

        {activeBottomTab === 'evidence' && (
          <div style={{ fontSize: '0.82rem' }}>
            {!evidence ? (
              <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>尚未執行模擬；每次執行皆會產出可稽核的 Execution Evidence Manifest。</p>
            ) : (
              <pre style={{ margin: 0, padding: '12px', borderRadius: '8px', background: '#0b1120', color: '#cbd5e1', overflowX: 'auto', fontSize: '0.76rem' }}>
                {JSON.stringify({
                  runId: evidence.runId,
                  assessmentMode: evidence.assessmentMode,
                  graderVersion: evidence.graderVersion,
                  submittedRtlHash: evidence.submittedRtlHash,
                  submittedTbHash: evidence.submittedTbHash,
                  executedRtlHash: evidence.executedRtlHash,
                  executedTbHash: evidence.executedTbHash,
                  referenceGraderHash: evidence.referenceGraderHash,
                  workspaceManifestHash: evidence.workspaceManifestHash,
                  simulationSeed: evidence.simulationSeed,
                  compileOptions: evidence.compileOptions,
                  simulator: evidence.simulator,
                  simulatorVersion: evidence.simulatorVersion,
                  timestamp: evidence.timestamp,
                  exitCode: evidence.exitCode,
                  duration: evidence.duration,
                  expectedResult: evidence.expectedResult,
                  actualResult: evidence.actualResult,
                  verificationStatus: evidence.verificationStatus,
                  evidenceProvenance: evidence.evidenceProvenance,
                  resourceUsage: evidence.resourceUsage,
                }, null, 2)}
              </pre>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
