// M4-07D Engineering Portfolio Page (/portfolio)
// Displays 14-Dimension Competency Matrix, Level 0..5, Independent Final Assessment Rubric,
// Verified Projects, and User-Initiated Local Export (Markdown, JSON, Offline HTML, PDF Print).
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer, ShieldCheck, Award } from 'lucide-react';
import { readCombinedLearningState, saveFinalAssessmentRecord } from '../utils/learningProfileStorage.js';
import { computeFourteenDimensionCompetency } from '../utils/competencyMatrix14.js';
import { FINAL_ASSESSMENT_DUT, evaluateFinalAssessmentRubric } from '../data/finalAssessment.js';
import { buildPortfolioPayload, exportPortfolioMarkdown, exportPortfolioHtml } from '../utils/portfolioExporter.js';

export default function PortfolioPage() {
  const [state, setState] = useState(() => readCombinedLearningState());
  const [displayName, setDisplayName] = useState('');
  const [reflection, setReflection] = useState('');
  const [anonymize, setAnonymize] = useState(false);
  const [vplanDraft, setVplanDraft] = useState(() => state.finalAssessment?.vplanText || '');
  const [tbDraft, setTbDraft] = useState(() => state.finalAssessment?.tbNotes || '');
  const [faMessage, setFaMessage] = useState('');

  const projectEntries = Object.entries(state.projectEvidence || {});
  const [selectedIds, setSelectedIds] = useState(() => projectEntries.map(([id]) => id));

  const competency = useMemo(() => computeFourteenDimensionCompetency(state), [state]);
  const finalRubric = useMemo(
    () => evaluateFinalAssessmentRubric(state.finalAssessment?.rubricEvidence || {}),
    [state.finalAssessment]
  );

  const handleSubmitFinalDeliverables = () => {
    const res = saveFinalAssessmentRecord(undefined, {
      dutId: FINAL_ASSESSMENT_DUT.id,
      startedAt: state.finalAssessment?.startedAt || new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      vplanText: vplanDraft,
      tbNotes: tbDraft,
      deliverables: {
        verificationPlan: vplanDraft.trim().length >= 20,
        testbench: tbDraft.trim().length >= 20,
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
      setFaMessage('✓ 已提交最終評量交付物至本機檔案（人工評分項目維持 PENDING_REVIEW，絕不自動給滿分）。');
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
            Verification Plan 提交內容：
            <textarea rows={2} value={vplanDraft} onChange={e => setVplanDraft(e.target.value)} placeholder="列出功能點、邊界條件、Assertion 與 Regression 策略..." style={{ width: '100%', padding: '6px', marginTop: '4px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
          </label>
          <label style={{ fontSize: '0.78rem' }}>
            Testbench &amp; Scoreboard 架構說明：
            <textarea rows={2} value={tbDraft} onChange={e => setTbDraft(e.target.value)} placeholder="說明參考模型、仲裁信用額度檢查器與錯誤注入結果..." style={{ width: '100%', padding: '6px', marginTop: '4px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }} />
          </label>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
          <button type="button" className="btn btn-primary" style={{ fontSize: '0.78rem' }} onClick={handleSubmitFinalDeliverables}>
            提交最終評量交付物（進入 PENDING_REVIEW）
          </button>
          <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
            審查狀態：<strong>{state.finalAssessment?.reviewStatus || 'NOT_STARTED'}</strong>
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
