import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, ArrowRight, CheckCircle, AlertTriangle, Clock, ShieldCheck,
  BookOpen, Award, Cpu, Layers, RotateCcw, Download, Save, ChevronDown, ChevronUp,
} from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { curriculumGraph as getCurriculumGraph } from '../data/curriculumGraph';
import { PROGRESS_EVENT } from '../utils/learningProgress';
import {
  PROFILE_EVENT,
  readCombinedLearningState,
  setActiveLearningPath,
  setBootcampTrack,
  createLearningBackup,
  readLearningBackup,
  restoreLearningBackup,
  exportUnifiedProgressJson,
} from '../utils/learningProfileStorage';
import { buildLearningRecommendations } from '../utils/recommendationEngine';

export default function LearningDashboardPage() {
  const [state, setState] = useState(() => readCombinedLearningState());
  const [backupInfo, setBackupInfo] = useState(() => readLearningBackup());
  const [statusMsg, setStatusMsg] = useState('');
  const [showAllWeeks, setShowAllWeeks] = useState(false);

  const graph = getCurriculumGraph();

  useEffect(() => {
    const refresh = () => {
      setState(readCombinedLearningState());
      setBackupInfo(readLearningBackup());
    };
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener(PROFILE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener(PROFILE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const rec = useMemo(() => buildLearningRecommendations(state, graph), [state, graph]);
  const { layers } = rec;

  const handleSwitchPath = (pathId) => {
    const res = setActiveLearningPath(undefined, pathId);
    if (res.saved) {
      setState(readCombinedLearningState());
      setStatusMsg(`已切換至「${LEARNING_PATHS.find(p => p.id === pathId)?.name}」——所有章節完成紀錄、測驗分數、錯題本與書籤 100% 保留。`);
    }
  };

  const handleSwitchBootcampTrack = (trackId) => {
    const res = setBootcampTrack(undefined, trackId);
    if (res.saved) {
      setState(readCombinedLearningState());
      setStatusMsg(`已切換 24 週訓練強度為「${trackId === 'professional' ? `Professional Track (${rec.bootcampWorkload.professionalTrackHours} hrs)` : `Standard Track (${rec.bootcampWorkload.standardTrackHours} hrs)`}」。`);
    }
  };

  const handleCreateBackup = () => {
    const res = createLearningBackup(undefined, 'dashboard-manual');
    if (res.ok) {
      setBackupInfo(res.snapshot);
      setStatusMsg(`已建立本機快照備份（Schema v2 · ${res.snapshot.createdAt.slice(0, 19).replace('T', ' ')} UTC）。`);
    }
  };

  const handleRestoreBackup = () => {
    const res = restoreLearningBackup(undefined);
    if (res.restored) {
      setState(readCombinedLearningState());
      setStatusMsg(`已成功從本機備份還原學習進度與路線設定（快照時間：${res.restoredFrom || 'N/A'}）。`);
    } else {
      setStatusMsg(res.error || '目前沒有可還原的快照。');
    }
  };

  const handleExportJson = () => {
    const text = exportUnifiedProgressJson(undefined);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soc-dv-progress-v2-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('已下載 Schema v2 完整進度與路線備份 JSON（向下相容 v1 匯入）。');
  };

  const visibleWeeks = showAllWeeks
    ? rec.weeklyProgress
    : rec.weeklyProgress.slice(
        Math.max(0, (rec.currentWeek?.week || 1) - 1),
        Math.min(24, (rec.currentWeek?.week || 1) + 5)
      );

  return (
    <div className="page-container animate-in" style={{ maxWidth: '1080px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
        <div>
          <div className="chapter-tag sv" style={{ marginBottom: '8px' }}>
            個人學習儀表板（100% 離線規則推薦引擎 v{rec.engineVersion}）
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.15rem)', marginBottom: '6px' }}>
            個人學習儀表板與工程能力矩陣
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
            嚴格區分「閱讀進度」、「測驗表現」、「實作證據」與「工程能力」，絕不以純閱讀進度誤判工程實力。
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link to="/diagnostic" className="btn btn-primary">
            <Compass size={16} /> {state.diagnosticResult ? '重新入學診斷' : '開始 20 題入學診斷'}
          </Link>
          <Link to="/foundation/fnd-ch1" className="btn btn-secondary">
            <BookOpen size={15} /> Chapter 0 入門課
          </Link>
        </div>
      </header>

      {statusMsg && (
        <div className="card" role="status" style={{ padding: '12px 16px', marginBottom: '18px', borderColor: 'rgba(6, 214, 160, 0.4)', background: 'rgba(6, 214, 160, 0.08)', color: 'var(--color-accent-green)', fontSize: '0.88rem' }}>
          ✓ {statusMsg}
        </div>
      )}

      {/* 1. Learning Path Switcher (M2-04) */}
      <section className="card" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>目前學習路線（4 條結構化路線自由切換・完整保留歷史進度）</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              目前啟用：<strong>{rec.activePath.name}</strong>（{rec.activePath.titleZh}） · 章節閱讀與測驗預估剩餘：<strong>{rec.estimatedRemainingHours} 小時</strong>
            </p>
            <p style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', margin: '4px 0 0 0' }}>
              時數差異說明：此處為「核心章節閱讀＋隨堂測驗」預估時數；若納入動手 Lab、除錯與實戰專案，下方 24 週 Bootcamp 完整訓練約 {rec.bootcampWorkload.standardTrackHours} 小時（Standard）或 {rec.bootcampWorkload.professionalTrackHours} 小時（Professional）。
            </p>
          </div>
          <span style={{ fontSize: '0.78rem', padding: '4px 10px', borderRadius: '999px', background: 'rgba(0, 212, 255, 0.12)', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>
            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            章節閱讀剩餘 {rec.estimatedRemainingHours} hrs
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {LEARNING_PATHS.map(p => {
            const active = p.id === rec.activePath.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSwitchPath(p.id)}
                aria-pressed={active}
                style={{
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: active ? 'rgba(0, 212, 255, 0.12)' : 'rgba(255,255,255,0.02)',
                  border: active ? '2px solid var(--color-accent-cyan)' : '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>{p.badge}</span>
                  {active && <CheckCircle size={15} color="var(--color-accent-green)" />}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: '4px' }}>{p.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.45 }}>{p.titleZh}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                  {p.chapterIds.length} 核心章節 · 約 {p.estimatedHours} 小時
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. STRICT 5-DIMENSION EVIDENCE MODEL + ENGINEERING COMPETENCY (M2.1 P1-01) */}
      <section aria-label="五維學習證據與工程能力分離矩陣" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '20px' }}>
        <div className="card stat-card">
          <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-cyan)', fontWeight: 700, marginBottom: '4px' }}>LAYER 1 · READING PROGRESS</div>
          <div className="stat-value gradient-cyan">{layers.fiveEvidenceModel.readingEvidence.percent}%</div>
          <div className="stat-label">Reading Evidence（{layers.fiveEvidenceModel.readingEvidence.completedInPath}/{layers.fiveEvidenceModel.readingEvidence.totalInPath} 章）</div>
          <div className="progress-bar" style={{ marginTop: '10px' }}>
            <div className="progress-fill" style={{ width: `${layers.fiveEvidenceModel.readingEvidence.percent}%` }} />
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
            全站閱讀：{layers.fiveEvidenceModel.readingEvidence.totalCompletedAll}/{layers.fiveEvidenceModel.readingEvidence.totalAllChapters} 章（不計入能力分）
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-purple)', fontWeight: 700, marginBottom: '4px' }}>LAYER 2 · QUIZ PERFORMANCE</div>
          <div className="stat-value gradient-purple">{layers.fiveEvidenceModel.knowledgeEvidence.score}%</div>
          <div className="stat-label">Knowledge Evidence（平均 {layers.fiveEvidenceModel.knowledgeEvidence.averageAccuracy}% · 通過 {layers.fiveEvidenceModel.knowledgeEvidence.passedInPath} 章）</div>
          <div className="progress-bar" style={{ marginTop: '10px' }}>
            <div className="progress-fill purple" style={{ width: `${layers.fiveEvidenceModel.knowledgeEvidence.score}%` }} />
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
            已作答 {layers.fiveEvidenceModel.knowledgeEvidence.attemptedInPath}/{layers.pathTotalChapters} 章
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-blue)', fontWeight: 700, marginBottom: '4px' }}>LAYER 3 · PRACTICAL EVIDENCE</div>
          <div className="stat-value" style={{ color: 'var(--color-accent-blue)' }}>{layers.fiveEvidenceModel.labExecutionEvidence.score}%</div>
          <div className="stat-label">Lab Execution Evidence（學員實作 {layers.fiveEvidenceModel.labExecutionEvidence.executedLabsInPath}/{layers.fiveEvidenceModel.labExecutionEvidence.totalTextbookSimLabsInPath}）</div>
          <div className="progress-bar" style={{ marginTop: '10px' }}>
            <div className="progress-fill blue" style={{ width: `${layers.fiveEvidenceModel.labExecutionEvidence.score}%`, backgroundColor: 'var(--color-accent-blue)' }} />
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '8px', lineHeight: 1.4 }}>
            與教材 L3 驗證資格完全分離；純閱讀／測驗不會計入實作。
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-green)', fontWeight: 700, marginBottom: '4px' }}>DEBUG &amp; PROJECT EVIDENCE</div>
          <div className="stat-value" style={{ color: 'var(--color-accent-green)' }}>
            {layers.fiveEvidenceModel.debugEvidence.score}% / {layers.fiveEvidenceModel.projectEvidence.score}%
          </div>
          <div className="stat-label">Debug（Bug-Hunt {layers.fiveEvidenceModel.debugEvidence.bugHuntSolvedCount}）· Project（已完成專案 {layers.fiveEvidenceModel.projectEvidence.explicitProjectCount}）</div>
          <div className="progress-bar" style={{ marginTop: '10px' }}>
            <div className="progress-fill" style={{ width: `${Math.round((layers.fiveEvidenceModel.debugEvidence.score + layers.fiveEvidenceModel.projectEvidence.score) / 2)}%`, background: 'var(--color-accent-green)' }} />
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
            協議知識 {layers.fiveEvidenceModel.knowledgeEvidence.protocolsMasteredCount} · 模擬考 {layers.fiveEvidenceModel.knowledgeEvidence.examCount} 次 · 診斷 {layers.fiveEvidenceModel.knowledgeEvidence.hasDiagnostic ? '已完成' : '未完成'}
          </div>
        </div>

        <div className="card stat-card card-glow-pink">
          <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-yellow)', fontWeight: 700, marginBottom: '4px' }}>LAYER 4 · ENGINEERING COMPETENCY</div>
          <div className="stat-value gradient-warm">{layers.engineeringCompetency.score}%</div>
          <div className="stat-label">工程能力評級：<strong>{layers.engineeringCompetency.tier}</strong></div>
          <div className="progress-bar" style={{ marginTop: '10px' }}>
            <div className="progress-fill warm" style={{ width: `${layers.engineeringCompetency.score}%` }} />
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '8px', lineHeight: 1.4 }}>
            {layers.engineeringCompetency.guardNote}
          </div>
        </div>
      </section>

      {/* 2b. Verified Project Evidence & 8-Dimension DV Competency Breakdown (M3.2-05/06) */}
      <section className="card" aria-label="Verified Project & DV Competency Breakdown" style={{ padding: '18px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
          <h2 style={{ fontSize: '1.05rem', margin: 0 }}>已驗收專案證據與 8 維 DV 能力矩陣</h2>
          <span data-testid="dashboard-competency-score" style={{ fontSize: '0.82rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>
            Engineering Competency: {layers.engineeringCompetency.score}% ({layers.engineeringCompetency.tier})
          </span>
        </div>

        <div data-testid="verified-projects-list" style={{ marginBottom: '12px', fontSize: '0.8rem' }}>
          {Object.entries(state.projectEvidence || {}).length === 0 ? (
            <div style={{ color: 'var(--color-text-muted)' }}>尚無已核發獨立學分之專案證據（須於 /playground 通過獨立挑戰評量）。</div>
          ) : (
            Object.entries(state.projectEvidence).map(([pid, pe]) => (
              <div key={pid} data-project-id={pid} data-run-id={pe.runId || ''} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'var(--color-bg-tertiary)', marginBottom: '6px' }}>
                <strong>{pid}</strong> — {pe.title} · Provenance: <code>{pe.provenance || 'Self-Reported'}</code> · Run ID: <code>{pe.runId || 'N/A'}</code>
              </div>
            ))
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '8px', fontSize: '0.76rem' }}>
          {(rec.dvCompetencyBreakdown || []).map(d => (
            <div key={d.dimension} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontWeight: 700 }}>{d.dimension}</div>
              <div style={{ color: d.status === 'Assessed' ? 'var(--color-accent-green)' : 'var(--color-text-muted)', marginTop: '2px' }}>
                {d.status === 'Assessed' ? `${d.score}% (Assessed)` : 'Not Assessed'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Recommended Next Chapter & Explainable Rule Engine (M2-07) */}
      <section className="card card-glow-cyan" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="var(--color-accent-cyan)" /> 下一步推薦章節（可解釋離線規則引擎）
          </h2>
          <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
            依據：先修完成度 · 測驗正確率 · 錯題紀錄 · 學習路線 · 學習目標 · 實作證據
          </span>
        </div>

        {rec.recommendedNextChapter && (
          <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(0, 212, 255, 0.08)', border: '1px solid rgba(0, 212, 255, 0.28)', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ flex: '1 1 300px' }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--color-accent-cyan)', fontWeight: 700, marginBottom: '4px' }}>
                PRIMARY RECOMMENDATION · 規則 {rec.recommendedNextChapter.ruleId} · 約 {rec.recommendedNextChapter.estimatedMinutes} 分鐘
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>
                {rec.recommendedNextChapter.title}
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>
                {rec.recommendedNextChapter.reason}
              </div>
            </div>
            <Link to={rec.recommendedNextChapter.route} className="btn btn-primary">
              立即學習 <ArrowRight size={16} />
            </Link>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
          {rec.recommendations.slice(1).map(item => (
            <Link key={item.chapterId} to={item.route} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)', textDecoration: 'none', color: 'inherit', display: 'block', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-accent-purple)', fontWeight: 700 }}>{item.ruleId} · {item.chapterId}</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', margin: '3px 0' }}>{item.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{item.reason}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. 10-Domain Skill Radar + Mastered / Weak Skills + Review Queue */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px', marginBottom: '20px' }}>
        <section className="card" style={{ padding: '20px' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Cpu size={17} color="var(--color-accent-cyan)" /> 10 維技能雷達（依測驗與診斷實證）
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {rec.skillRadar.map(sk => {
              const color = sk.status === 'mastered'
                ? 'var(--color-accent-green)'
                : (sk.status === 'weak' ? '#f87171' : (sk.status === 'developing' ? 'var(--color-accent-yellow)' : 'var(--color-text-muted)'));
              return (
                <div key={sk.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '3px' }}>
                    <span><strong>{sk.label}</strong> · {sk.labelZh}</span>
                    <span style={{ color, fontWeight: 700 }}>
                      {sk.evidenceSource === 'unassessed' ? '未評量' : `${sk.score}%`}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div className="progress-fill" style={{ width: `${sk.score}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '14px', fontSize: '0.8rem' }}>
            <div>
              <strong style={{ color: 'var(--color-accent-green)' }}>已精通 ({rec.masteredSkills.length})：</strong>
              {rec.masteredSkills.length ? rec.masteredSkills.map(s => s.label).join(', ') : '尚無（需測驗 ≥80% 且 0 錯題）'}
            </div>
            <div>
              <strong style={{ color: '#f87171' }}>弱點技能 ({rec.weakSkills.length})：</strong>
              {rec.weakSkills.length ? rec.weakSkills.map(s => s.label).join(', ') : '目前無弱項'}
            </div>
          </div>
        </section>

        <section className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={17} color="var(--color-accent-yellow)" /> 複習佇列（Review Queue · {rec.reviewQueue.length}）
            </h2>
            <Link to="/review" style={{ fontSize: '0.8rem', color: 'var(--color-accent-cyan)' }}>開啟錯題本 →</Link>
          </div>
          {rec.reviewQueue.length === 0 ? (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
              目前沒有待修復錯題或低於 80% 的測驗章節。完成章節測驗或入學診斷後，需要鞏固的章節將自動排入此佇列。
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {rec.reviewQueue.slice(0, 8).map(item => (
                <Link key={item.chapterId} to={item.route} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', textDecoration: 'none', color: 'inherit', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '0.76rem', color: item.priority === 'high' ? '#f87171' : 'var(--color-accent-yellow)' }}>
                      [{item.ruleId}] {item.reason}
                    </div>
                  </div>
                  <ArrowRight size={14} color="var(--color-text-muted)" />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. 24-Week Bootcamp Weekly Progress — Standard (~169h) vs Professional (~350h) (M2-03 + M2.1 P1-02) */}
      <section className="card" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={17} color="var(--color-accent-purple)" /> 24 週驗證工程師 Bootcamp 進度（正式達標 {rec.completedWeeks} / 24 週 · 閱讀測驗完成 {rec.courseworkCompletedWeeks ?? 0} / 24 週）
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              目前強度：<strong>{rec.bootcampTrack === 'professional' ? `Professional Track（${rec.bootcampWorkload.professionalTrackHours} hrs）` : `Standard Track（${rec.bootcampWorkload.standardTrackHours} hrs）`}</strong> · 目前週次：<strong>Week {rec.currentWeek?.week}</strong>
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '4px 0 0 0' }}>
              Bootcamp 總時數包含章節閱讀、動手 Lab、除錯演練、驗證計畫與實戰專案（不同於上方僅計算章節閱讀與測驗的剩餘時數）。
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn ${rec.bootcampTrack === 'standard' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleSwitchBootcampTrack('standard')}
            >
              Standard ({rec.bootcampWorkload.standardTrackHours}h)
            </button>
            <button
              type="button"
              className={`btn ${rec.bootcampTrack === 'professional' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleSwitchBootcampTrack('professional')}
            >
              Professional ({rec.bootcampWorkload.professionalTrackHours}h)
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowAllWeeks(v => !v)}>
              {showAllWeeks ? <><ChevronUp size={15} /> 收合至近期 6 週</> : <><ChevronDown size={15} /> 展開完整 24 週計畫</>}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '12px' }}>
          {visibleWeeks.map(w => (
            <div key={w.week} style={{ padding: '14px', borderRadius: '10px', border: w.completed ? '1px solid rgba(6,214,160,0.4)' : '1px solid var(--color-border)', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>WEEK {w.week} · {w.estimatedHours} hrs</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: w.weekQualified ? 'var(--color-accent-green)' : 'var(--color-accent-yellow)' }}>
                  {w.weekQualified ? '✓ 正式達標' : `${w.qualificationStatus || 'IN_PROGRESS'} (${w.percent}%)`}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '4px' }}>{w.title}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)', marginBottom: '6px', lineHeight: 1.45 }}>
                實作任務：{w.practicalAssignment}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                實作驗收：<strong>{w.assignmentStatus || 'MISSING_EVIDENCE'}</strong>
                {w.weekSimLabCount > 0 ? ` · 模擬 PASS ${w.weekLabsPassed}/${w.weekSimLabCount}` : ''}
              </div>
              {Array.isArray(w.missingEvidence) && w.missingEvidence.length > 0 && !w.weekQualified && (
                <div style={{ fontSize: '0.71rem', color: 'var(--color-accent-yellow)', marginBottom: '6px', lineHeight: 1.4 }}>
                  尚缺證據：{w.missingEvidence.slice(0, 2).join('；')}
                </div>
              )}
              {rec.bootcampTrack === 'professional' && w.professionalTasks?.length > 0 && (
                <div style={{ marginBottom: '8px', padding: '8px', borderRadius: '6px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', fontSize: '0.73rem' }}>
                  {w.professionalTasks.map((t, i) => (
                    <div key={i} style={{ marginBottom: i === 0 ? '4px' : 0, lineHeight: 1.4 }}>
                      <strong style={{ color: 'var(--color-accent-purple)' }}>[{t.category} +{t.hours}h]</strong>{' '}
                      {t.title}{' '}
                      <span style={{ color: t.availability === 'planned' ? 'var(--color-accent-yellow)' : 'var(--color-accent-green)', fontWeight: 700 }}>
                        ({t.availability === 'planned' ? 'Planned' : 'Available'})
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="progress-bar" style={{ height: '6px', marginBottom: '6px' }}>
                <div className="progress-fill" style={{ width: `${w.percent}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                  閱讀 {w.requiredRead}/{w.requiredTotal} · 測驗 {w.requiredQuizPassed}/{w.requiredTotal}
                </span>
                {w.actionRoute && (
                  <Link to={w.actionRoute} className="btn btn-secondary" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
                    {w.actionLabel || '前往任務'} <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Schema v2 Backup & Recovery Controls (M2-09) */}
      <section className="card" style={{ padding: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: '4px' }}>本機資料主權・Schema v2 備份與還原</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              所有學習進度、路線與診斷報告 100% 離線儲存於本機。最近本機快照：{backupInfo?.createdAt ? backupInfo.createdAt.slice(0, 19).replace('T', ' ') + ' UTC' : '尚未建立'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={handleCreateBackup}>
              <Save size={14} /> 建立本機快照
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleRestoreBackup} disabled={!backupInfo}>
              <RotateCcw size={14} /> 從快照還原
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleExportJson}>
              <Download size={14} /> 匯出 v2 JSON
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
