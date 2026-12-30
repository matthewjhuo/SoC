// M4-07D Engineering Portfolio Page (/portfolio)
// Displays 14-Dimension Competency Matrix, Level 0..5, Independent Final Assessment Rubric,
// Verified Projects, and User-Initiated Local Export (Markdown, JSON, Offline HTML, PDF Print).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer, ShieldCheck, Award, Play, Upload } from 'lucide-react';
import {
  readCombinedLearningState,
  saveFinalAssessmentRecord,
  exportUnifiedProgressJson,
  importUnifiedProgressJson,
} from '../utils/learningProfileStorage.js';
import { computeFourteenDimensionCompetency } from '../utils/competencyMatrix14.js';
import { FINAL_ASSESSMENT_DUT, evaluateFinalAssessmentRubric } from '../data/finalAssessment.js';
import { buildPortfolioPayload, exportPortfolioMarkdown, exportPortfolioHtml } from '../utils/portfolioExporter.js';
import { evaluateCreditEligibility } from '../utils/dvCompetencyRubric.js';
import { LocalSimulationAdapter, getLocalRunnerBaseUrl } from '../utils/simulationAdapter.js';

/**
 * M4.4 P1-01: Derive each Final Assessment automated rubric dimension from its OWN
 * independent, traceable evidence.
 * RED LINE: NEVER use Mutation Score as Debugging Competency Score!
 * Debugging requires explicit Failure Reproduction, Waveform Analysis, Root Cause Identification,
 * Fix Evidence, and Regression Confirmation; when absent, stays null (Not Assessed).
 */
export function deriveIndependentFinalRubricEvidence(result = {}, simQualified = false) {
  const dyn = result.dynamicEvidence || {};
  const dbg = result.debuggingEvidence || null;
  const scenariosCount = Array.isArray(dyn.scenariosPassed) ? dyn.scenariosPassed.length : 0;
  const sbChecks = Number.isFinite(dyn.scoreboardChecksExecuted) ? dyn.scoreboardChecksExecuted : 0;
  const assertChecks = Number.isFinite(dyn.assertionChecksExecuted) ? dyn.assertionChecksExecuted : 0;

  // Debugging requires all 5 independent debugging evidence pillars (NEVER Mutation Score!)
  const dbgPillars = dbg ? [
    Boolean(dbg.failureReproduced),
    Boolean(dbg.waveformAnalyzed),
    Boolean(dbg.rootCauseIdentified),
    Boolean(dbg.fixVerified),
    Boolean(dbg.regressionConfirmed),
  ] : [];
  const dbgCompleted = dbgPillars.filter(Boolean).length;

  return {
    'stimulus-quality': (simQualified && scenariosCount > 0)
      ? { score: Math.min(100, Math.round((scenariosCount / 5) * 100)), evidenceSource: `Dynamic scenarios (${scenariosCount}/5)` }
      : { score: null, evidenceSource: 'None' },
    'scoreboard-ref-model': (simQualified && sbChecks > 0)
      ? { score: Math.min(100, Math.round(Math.min(1, sbChecks / 5) * 100)), evidenceSource: `Dynamic scoreboard checks (${sbChecks})` }
      : { score: null, evidenceSource: 'None' },
    'assertion-checker': (simQualified && assertChecks > 0)
      ? { score: Math.min(100, Math.round(Math.min(1, assertChecks / 5) * 100)), evidenceSource: `Dynamic assertion checks (${assertChecks})` }
      : { score: null, evidenceSource: 'None' },
    'debugging': (dbg && dbgCompleted > 0)
      ? { score: Math.round((dbgCompleted / 5) * 100), evidenceSource: `Debugging evidence (${dbgCompleted}/5 pillars)` }
      : { score: null, evidenceSource: 'None (requires Failure Reproduction, Waveform Analysis, Root Cause, Fix & Regression evidence)' },
    'coverage-analysis': { toolSupported: false },
  };
}

const FINAL_ASSESSMENT_STARTER_TB = `// Final Assessment Starter Testbench (tb_credit_arbiter.sv)
\`timescale 1ns/1ps
module tb_credit_arbiter;
  logic       clk = 0, rst_n = 0;
  logic [1:0] req = 2'b00, refill = 2'b00, gnt;
  logic [3:0] credit0, credit1;

  always #5 clk = ~clk;

  credit_arbiter dut (
    .clk(clk), .rst_n(rst_n), .req(req), .refill(refill),
    .gnt(gnt), .credit0(credit0), .credit1(credit1)
  );

  initial begin
    // TODO: Implement independent checkers for reset, saturation, round-robin,
    //       simultaneous grant+refill, and credit exhaustion.
    $display("CHECKER_FAIL: Starter testbench incomplete");
    $fatal(1);
  end
endmodule
`;

export default function PortfolioPage() {
  const [state, setState] = useState(() => readCombinedLearningState());
  const [displayName, setDisplayName] = useState('');
  const [reflection, setReflection] = useState('');
  const [anonymize, setAnonymize] = useState(false);
  const [vplanDraft, setVplanDraft] = useState(() => state.finalAssessment?.vplanText || '');
  const [tbSource, setTbSource] = useState(() => state.finalAssessment?.tbSource || FINAL_ASSESSMENT_STARTER_TB);
  const [faRunning, setFaRunning] = useState(false);
  const [faMessage, setFaMessage] = useState('');
  const [importStatus, setImportStatus] = useState('');

  const projectEntries = Object.entries(state.projectEvidence || {});
  const [selectedIds, setSelectedIds] = useState(() => projectEntries.map(([id]) => id));

  const competency = useMemo(() => computeFourteenDimensionCompetency(state), [state]);
  const finalRubric = useMemo(
    () => evaluateFinalAssessmentRubric(state.finalAssessment?.rubricEvidence || {}),
    [state.finalAssessment]
  );

  // M4.3 P0-03 & P0-06: Real SV Testbench execution via unified LocalSimulationAdapter (port 4179)
  const handleRunFinalAssessmentSim = async () => {
    setFaRunning(true);
    setFaMessage('正在透過統一 SimulationAdapter 編譯並執行 Final Assessment Golden DUT + 4 Mutants...');
    try {
      const adapter = new LocalSimulationAdapter({ baseUrl: getLocalRunnerBaseUrl() });
      const result = await adapter.run({
        projectId: FINAL_ASSESSMENT_DUT.id,
        assessmentMode: 'verification-challenge',
        mode: 'run',
        simulator: 'icarus',
        files: { 'tb_credit_arbiter.sv': tbSource },
        topModule: 'tb_credit_arbiter',
      });
      if (result.verificationStatus === 'BLOCKED') {
        setFaMessage(`⚠ 無法連線本機模擬器（${adapter.baseUrl}）。文字草稿無法替代真實模擬證據，請啟動 Local Runner 後再驗證。`);
        return;
      }
      const eligibility = evaluateCreditEligibility(result, { assessmentMode: 'verification-challenge' });
      const mutScore = result.mutationReport?.mutationScore ?? null;
      const simQualified = Boolean(
        eligibility.creditGranted &&
        result.verificationStatus === 'PASS' &&
        result.mutationReport?.executionCompleteness === 100 &&
        typeof mutScore === 'number' &&
        mutScore >= 75
      );
      const independentRubric = deriveIndependentFinalRubricEvidence(result, simQualified);
      const res = saveFinalAssessmentRecord(undefined, {
        dutId: FINAL_ASSESSMENT_DUT.id,
        startedAt: state.finalAssessment?.startedAt || new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        vplanText: vplanDraft,
        tbSource,
        simulationEvidence: {
          runId: result.runId || null,
          submittedTbHash: result.submittedTbHash || null,
          executedRtlHash: result.executedRtlHash || null,
          executedTbHash: result.executedTbHash || null,
          graderVersion: result.graderVersion || null,
          simulator: result.simulator || null,
          simulatorVersion: result.simulatorVersion || null,
          verificationStatus: result.verificationStatus || 'FAIL',
          creditGranted: eligibility.creditGranted,
          mutationReport: result.mutationReport || null,
          dynamicEvidence: result.dynamicEvidence || null,
          timestamp: result.timestamp || new Date().toISOString(),
        },
        deliverables: {
          verificationPlan: vplanDraft.trim().length >= 20,
          // P0-08 RED LINE: testbench deliverable ONLY true after verified real simulation + mutation PASS!
          testbench: simQualified,
          verificationReport: Boolean(reflection.trim().length >= 10),
        },
        rubricEvidence: independentRubric,
        provenance: simQualified ? 'Local Simulation Verified' : 'Self-Reported',
        creditGranted: simQualified,
        qualified: simQualified,
        humanReviewCompleted: false,
        reviewStatus: 'PENDING_REVIEW',
      });
      if (res.saved) {
        setState(readCombinedLearningState());
        setFaMessage(
          simQualified
            ? `✓ Final Assessment 實測通過（Mutation Score=${mutScore}%，Run=${result.runId?.slice(0, 8)}）；人工審查項目維持 PENDING_REVIEW。`
            : `⚠ 模擬未達獨立驗收標準（狀態=${result.verificationStatus}，原因=${eligibility.reason}）；Testbench 交付物維持未完成。`
        );
      }
    } catch {
      setFaMessage(`⚠ 無法連線本機模擬器（${getLocalRunnerBaseUrl()}）。文字草稿無法替代真實模擬證據，請啟動 Local Runner 後再驗證。`);
    } finally {
      setFaRunning(false);
    }
  };

  const handleSaveDraftDeliverables = () => {
    const prevSim = state.finalAssessment?.simulationEvidence || null;
    const prevSimQualified = Boolean(state.finalAssessment?.deliverables?.testbench && prevSim?.creditGranted === true);
    const res = saveFinalAssessmentRecord(undefined, {
      dutId: FINAL_ASSESSMENT_DUT.id,
      startedAt: state.finalAssessment?.startedAt || new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      vplanText: vplanDraft,
      tbSource,
      deliverables: {
        verificationPlan: vplanDraft.trim().length >= 20,
        // P0-08 RED LINE: Saving text drafts NEVER marks testbench as completed!
        testbench: prevSimQualified,
        verificationReport: Boolean(reflection.trim().length >= 10),
      },
      rubricEvidence: {
        ...(state.finalAssessment?.rubricEvidence || {}),
        'coverage-analysis': { toolSupported: false },
      },
      humanReviewCompleted: false,
      reviewStatus: 'PENDING_REVIEW',
    });
    if (res.saved) {
      setState(readCombinedLearningState());
      setFaMessage('✓ 已保存 Verification Plan 與 Testbench 草稿（需實際執行本機模擬並通過 Mutation Testing 方可取得 Testbench 證據；人工項維持 PENDING_REVIEW）。');
    }
  };

  const payload = useMemo(() => buildPortfolioPayload(state, {
    displayName,
    reflection,
    anonymizePersonalInfo: anonymize,
    selectedProjectIds: selectedIds,
  }), [state, displayName, reflection, anonymize, selectedIds]);

  const downloadFile = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // M4.4 P0-04: Official Unified Learning Profile Export & Import (with schema sanitization)
  const handleExportLearningProfile = () => {
    const json = exportUnifiedProgressJson(undefined);
    if (typeof window !== 'undefined') window.__SOC_LAST_EXPORTED_PROFILE_JSON__ = json;
    downloadFile(json, 'soc-learning-profile-backup.json', 'application/json');
    setImportStatus('✓ 已匯出完整學習紀錄與實作證據 JSON。');
  };

  const handleImportLearningProfile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importUnifiedProgressJson(undefined, text);
      if (res.imported) {
        setState(readCombinedLearningState());
        setImportStatus('✓ 已成功匯入學習紀錄備份 JSON（所有證據皆經嚴格驗證）。');
      } else {
        setImportStatus(`⚠ 匯入失敗：${res.error || '無效 JSON'}`);
      }
    } catch {
      setImportStatus('⚠ 無法讀取匯入檔案。');
    }
  };

  return (
    <div className="content-container animate-in" style={{ maxWidth: '1080px', paddingBottom: '48px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div className="chapter-tag uvm" style={{ marginBottom: '8px' }}>
            <Award size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            Engineering Competency &amp; Portfolio（100% 本機儲存・主動匯出）
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', marginBottom: '6px' }}>DV 工程能力矩陣與作品集</h1>
          <p style={{ color: 'var(--color-text-secondary)', margin: 0, fontSize: '0.88rem' }}>
            內部評量等級：<strong>{competency.assessmentLevel.label}</strong>（已評量 {competency.assessedCount}/{competency.totalDimensions} 項能力）
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => downloadFile(exportPortfolioMarkdown(payload), 'dv-portfolio.md', 'text/markdown;charset=utf-8')}>
            <Download size={14} /> 匯出 Markdown
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => downloadFile(JSON.stringify(payload, null, 2), 'dv-portfolio.json', 'application/json')}>
            <Download size={14} /> 匯出 JSON
          </button>
          <button data-testid="portfolio-export-profile-btn" type="button" className="btn btn-secondary" onClick={handleExportLearningProfile}>
            <Download size={14} /> 匯出學習檔案備份
          </button>
          <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Upload size={14} /> 匯入學習檔案備份
            <input data-testid="portfolio-import-profile-input" type="file" accept="application/json,.json" onChange={handleImportLearningProfile} style={{ display: 'none' }} />
          </label>
          <button type="button" className="btn btn-secondary" onClick={() => downloadFile(exportPortfolioHtml(payload), 'dv-portfolio.html', 'text/html;charset=utf-8')}>
            <Download size={14} /> 匯出 Offline HTML
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={14} /> 列印 / 存成 PDF
          </button>
        </div>
      </header>

      <div className="card" style={{ padding: '12px 16px', marginBottom: '18px', borderColor: 'rgba(255, 214, 10, 0.35)', background: 'rgba(255, 214, 10, 0.05)', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
        <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginRight: '6px', color: 'var(--color-accent-yellow)' }} />
        {competency.levelDisclaimer} 所有資料預設僅儲存於本機，絕不自動上傳私人程式碼。
        {importStatus && <div data-testid="portfolio-import-status" style={{ marginTop: '6px', color: 'var(--color-accent-green)', fontWeight: 600 }}>{importStatus}</div>}
      </div>

      {/* Export & Privacy Controls */}
      <section className="card" style={{ padding: '16px', marginBottom: '18px' }}>
        <h2 style={{ fontSize: '1.05rem', marginTop: 0 }}>匯出與隱私設定</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '10px' }}>
          <label style={{ fontSize: '0.82rem' }}>
            顯示名稱（選填）：
            <input type="text" value={displayName} disabled={anonymize} onChange={e => setDisplayName(e.target.value)} placeholder="例如：Alex Chen" style={{ width: '100%', padding: '6px 8px', marginTop: '4px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
          </label>
          <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" checked={anonymize} onChange={e => setAnonymize(e.target.checked)} />
            啟用隱私脫敏模式（匯出時移除個人名稱與私人反思文字）
          </label>
        </div>
        <label style={{ fontSize: '0.82rem', display: 'block' }}>
          工程技術反思（Technical Reflection）：
          <textarea rows={2} value={reflection} disabled={anonymize} onChange={e => setReflection(e.target.value)} placeholder="記錄驗證策略、發現最棘手的 Bug 與覆蓋率收斂心得..." style={{ width: '100%', padding: '6px 8px', marginTop: '4px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
        </label>
        {projectEntries.length > 0 && (
          <div style={{ marginTop: '10px', fontSize: '0.8rem' }}>
            <strong>選擇納入匯出的專案：</strong>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
              {projectEntries.map(([id, p]) => (
                <label key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(id)}
                    onChange={e => setSelectedIds(prev => (e.target.checked ? [...prev, id] : prev.filter(x => x !== id)))}
                  />
                  {p.title || id} ({p.provenance || 'Self-Reported'})
                </label>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 14-Dimension Competency Matrix */}
      <section className="card" style={{ padding: '16px', marginBottom: '18px' }}>
        <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>14 維度 DV 工程能力矩陣（無證據一律顯示 Not Assessed）</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px' }}>
          {competency.dimensions.map(d => (
            <div key={d.id} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-bg-tertiary)', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <strong>{d.label}</strong>
                <span style={{ fontWeight: 700, color: d.status === 'Assessed' ? 'var(--color-accent-green)' : 'var(--color-text-muted)' }}>
                  {d.status === 'Assessed' ? `${d.score}%` : 'Not Assessed'}
                </span>
              </div>
              <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.74rem' }}>{d.labelZh}</div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.72rem', marginTop: '4px' }}>
                來源：{d.evidenceSource} · 證據數：{d.evidenceCount} · 信度：{d.confidence}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Independent Final Assessment Workflow & Persisted Rubric (M4.1 P0-07) */}
      <section className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <h2 style={{ fontSize: '1.05rem', margin: 0 }}>{FINAL_ASSESSMENT_DUT.titleZh}</h2>
          <Link to="/playground" className="btn btn-primary" style={{ fontSize: '0.78rem' }}>前往 Playground 執行模擬</Link>
        </div>
        <ul style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', paddingLeft: '18px', margin: '0 0 10px 0', lineHeight: 1.5 }}>
          {FINAL_ASSESSMENT_DUT.specification.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', marginBottom: '10px' }}>
          <label style={{ fontSize: '0.78rem' }}>
            Verification Plan 編輯器（人工審查材料，不可替代模擬證據）：
            <textarea rows={5} value={vplanDraft} onChange={e => setVplanDraft(e.target.value)} placeholder="列出功能點、邊界條件、Assertion 與 Regression 策略..." style={{ width: '100%', padding: '6px', marginTop: '4px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
          </label>
          <label style={{ fontSize: '0.78rem' }}>
            SystemVerilog Testbench 原始碼編輯器（`tb_credit_arbiter.sv`）：
            <textarea data-testid="final-assessment-tb-editor" rows={5} value={tbSource} onChange={e => setTbSource(e.target.value)} style={{ width: '100%', padding: '6px', marginTop: '4px', borderRadius: '6px', fontFamily: 'monospace', fontSize: '0.74rem', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
          </label>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
          <button data-testid="final-assessment-run-btn" type="button" className="btn btn-primary" disabled={faRunning} style={{ fontSize: '0.78rem' }} onClick={handleRunFinalAssessmentSim}>
            <Play size={13} /> {faRunning ? '執行模擬與 Mutation Testing 中...' : '編譯並執行 Final Assessment 模擬 + Mutation Testing'}
          </button>
          <button type="button" className="btn btn-secondary" style={{ fontSize: '0.78rem' }} onClick={handleSaveDraftDeliverables}>
            僅保存草稿（不授予模擬證據）
          </button>
          <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
            審查狀態：<strong>{state.finalAssessment?.reviewStatus || 'NOT_STARTED'}</strong> · Testbench 實測證據：<strong>{state.finalAssessment?.deliverables?.testbench ? 'VERIFIED' : 'NOT_VERIFIED'}</strong>
          </span>
        </div>
        {faMessage && <div style={{ fontSize: '0.8rem', color: 'var(--color-accent-green)', marginBottom: '8px' }}>{faMessage}</div>}
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: '0 0 10px 0' }}>
          權重合計 {finalRubric.totalWeight}%｜已自動評分：{finalRubric.scoredPoints}/{finalRubric.scoredMaxWeight}% · 待人工審核（PENDING_REVIEW）：{finalRubric.pendingReviewWeight}% · 未評量（NOT_ASSESSED）：{finalRubric.notAssessedWeight}%
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px', fontSize: '0.78rem' }}>
          {finalRubric.items.map(item => (
            <div key={item.id} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
              <strong>{item.label}</strong> ({item.weight}%) — <span style={{ color: 'var(--color-accent-yellow)' }}>{item.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
