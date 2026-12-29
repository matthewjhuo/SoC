import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, CheckCircle, AlertTriangle, ArrowRight, RotateCcw, Sparkles, ShieldCheck } from 'lucide-react';
import { DIAGNOSTIC_DOMAINS, DIAGNOSTIC_QUESTIONS } from '../data/diagnosticBank';
import { evaluateDiagnostic } from '../utils/diagnosticEngine';
import { getLearningPathById } from '../data/learningPaths';
import { curriculumGraph as getCurriculumGraph } from '../data/curriculumGraph';
import { readLearningProfile, saveDiagnosticAssessment } from '../utils/learningProfileStorage';
import { renderInlineRichText } from '../utils/inlineRichText';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function DiagnosticPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => readLearningProfile());
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(() => profile.diagnosticResult || null);
  const [mode, setMode] = useState(() => (profile.diagnosticResult ? 'result' : 'quiz'));
  const [applyStatus, setApplyStatus] = useState('');

  const graph = getCurriculumGraph();
  const nodeMap = useMemo(() => new Map((graph.chapters || []).map(n => [n.id, n])), [graph]);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = DIAGNOSTIC_QUESTIONS.length;
  const allAnswered = answeredCount === totalQuestions;

  const handleSelect = (qId, optIdx) => {
    setAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = () => {
    const evaluated = evaluateDiagnostic(answers);
    const saved = saveDiagnosticAssessment(undefined, evaluated, { applyRecommendedPath: false });
    setResult(evaluated);
    setProfile(saved.profile);
    setMode('result');
    setApplyStatus('');
    window.scrollTo(0, 0);
  };

  const handleApplyPath = () => {
    if (!result) return;
    const saved = saveDiagnosticAssessment(undefined, result, { applyRecommendedPath: true });
    setProfile(saved.profile);
    setApplyStatus(`已套用推薦路線「${getLearningPathById(result.recommendedPathId).name}」，所有歷史進度 100% 保留。`);
  };

  const handleRetake = () => {
    setAnswers({});
    setMode('quiz');
    setApplyStatus('');
    window.scrollTo(0, 0);
  };

  const getRoute = (chId) => {
    const n = nodeMap.get(chId);
    if (!n) return chId.startsWith('fnd-') ? `/foundation/${chId}` : `/sv/${chId}`;
    return `/${n.course}/${n.id}`;
  };

  const recPath = result ? getLearningPathById(result.recommendedPathId) : null;

  return (
    <div className="page-container animate-in" style={{ maxWidth: '960px', margin: '0 auto' }}>
      <header style={{ marginBottom: '24px' }}>
        <div className="chapter-tag sv" style={{ marginBottom: '10px' }}>
          <Compass size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          原創 20 題入學程度診斷（10 大領域 · 100% 離線可解釋引擎）
        </div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', marginBottom: '8px' }}>
          SoC / SV / UVM 入學程度診斷評量
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
          本評量採用 20 題完全獨立之原創診斷題庫（涵蓋 Digital Logic、Verilog RTL、SystemVerilog、OOP、CRV、SVA、UVM、AMBA、SoC、Debugging 十大領域，絕不混用未改善之非核心題庫），透過決定性規則引擎為您精準定位起點章節、先修補強清單與個人化學習路線。
        </p>
      </header>

      {mode === 'result' && result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Result Summary Card */}
          <section className="card card-glow-cyan" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-accent-cyan)', fontWeight: 700, marginBottom: '6px' }}>
                  診斷判定規則：{result.ruleApplied} · 引擎 v{result.engineVersion || '1.0.0'}
                </div>
                <h2 style={{ fontSize: '1.45rem', marginBottom: '6px' }}>{result.levelLabel}</h2>
                <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                  總正確率：<strong>{result.overallAccuracy}%</strong>（{result.totalCorrect} / {result.totalQuestions} 題）
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={handleApplyPath}>
                  <Sparkles size={16} /> 套用推薦路線
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleRetake}>
                  <RotateCcw size={15} /> 重新測驗
                </button>
                <Link to="/dashboard" className="btn btn-secondary">
                  前往學習儀表板 <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {applyStatus && (
              <div style={{ marginTop: '14px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(6, 214, 160, 0.12)', border: '1px solid rgba(6, 214, 160, 0.35)', color: 'var(--color-accent-green)', fontSize: '0.9rem' }}>
                ✓ {applyStatus}
              </div>
            )}

            {/* Knowledge vs Practical Readiness Separation (M4-01C) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginTop: '16px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(0, 212, 255, 0.06)', border: '1px solid rgba(0, 212, 255, 0.25)' }}>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-accent-cyan)', fontWeight: 700, marginBottom: '4px' }}>
                  Knowledge Readiness（理論知識準備度）
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '4px' }}>
                  {result.knowledgeReadiness?.score ?? result.overallAccuracy}% · {result.knowledgeReadiness?.status || 'ASSESSED'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {result.knowledgeReadiness?.summary}
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255, 214, 10, 0.06)', border: '1px solid rgba(255, 214, 10, 0.3)' }}>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-accent-yellow)', fontWeight: 700, marginBottom: '4px' }}>
                  Practical Readiness（工程實作準備度）
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '4px' }}>
                  {result.practicalReadiness?.status || 'NOT_ASSESSED'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {result.practicalReadiness?.summary || '選擇題無法評量實作能力，請透過獨立驗證專案取得實作證據。'}
                </div>
              </div>
            </div>

            {Array.isArray(result.assessmentLimitations) && result.assessmentLimitations.length > 0 && (
              <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                <strong>評量邊界說明：</strong>
                <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', lineHeight: 1.5 }}>
                  {result.assessmentLimitations.map((lim, i) => <li key={i}>{lim}</li>)}
                </ul>
              </div>
            )}

            {/* Placement Recommendation */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '20px' }}>
              <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>推薦學習路線</div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>{recPath?.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>{recPath?.titleZh}</div>
              </div>
              <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>建議起點章節</div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {nodeMap.get(result.recommendedStartChapter)?.title || result.recommendedStartChapter}
                </div>
                <Link to={getRoute(result.recommendedStartChapter)} style={{ fontSize: '0.82rem', color: 'var(--color-accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                  立即開始此章 <ArrowRight size={13} />
                </Link>
              </div>
              <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>弱項領域數</div>
                <div style={{ fontWeight: 700, fontSize: '1.15rem', color: (result.weakSkills?.length || 0) > 0 ? 'var(--color-accent-yellow)' : 'var(--color-accent-green)' }}>
                  {(result.weakSkills?.length || 0)} / 10 領域需優先補強
                </div>
              </div>
            </div>

            {/* Explainable Decision Trace */}
            <div style={{ marginTop: '18px', padding: '14px', borderRadius: '10px', background: 'rgba(0, 212, 255, 0.06)', border: '1px solid rgba(0, 212, 255, 0.22)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} /> 可解釋推薦依據（Deterministic Rule Trace）
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
                {(result.decisionTrace || []).map((line, i) => <li key={i}>{line}</li>)}
              </ul>
            </div>
          </section>

          {/* 10-Domain Mastery Breakdown */}
          <section className="card" style={{ padding: '22px' }}>
            <h3 style={{ marginBottom: '14px' }}>10 大工程領域診斷分佈</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              {(result.domainBreakdown || []).map(dom => {
                const color = dom.accuracy >= 100
                  ? 'var(--color-accent-green)'
                  : (dom.accuracy >= 50 ? 'var(--color-accent-yellow)' : '#f87171');
                return (
                  <div key={dom.id} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{dom.label} ({dom.labelZh})</strong>
                      <span style={{ fontWeight: 700, color, fontSize: '0.88rem' }}>{dom.accuracy}%</span>
                    </div>
                    <div className="progress-bar" style={{ height: '7px' }}>
                      <div className="progress-fill" style={{ width: `${dom.accuracy}%`, background: color }} />
                    </div>
                    <div style={{ marginTop: '6px', fontSize: '0.78rem', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>答對 {dom.correct}/{dom.total}</span>
                      <Link to={getRoute(dom.entryChapter)} style={{ color: 'var(--color-accent-cyan)' }}>切入章節 →</Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recommended Prerequisites */}
          <section className="card" style={{ padding: '22px' }}>
            <h3 style={{ marginBottom: '12px' }}>建議先修與補強章節清單</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
              {(result.recommendedPrerequisites || []).map(chId => {
                const node = nodeMap.get(chId);
                return (
                  <Link key={chId} to={getRoute(chId)} className="card" style={{ padding: '12px', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.74rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>{chId}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {node?.title || chId}
                      </div>
                    </div>
                    <ArrowRight size={15} color="var(--color-text-muted)" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <div>
          {/* Sticky Progress Strip */}
          <div className="card" style={{ padding: '14px 18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ fontSize: '0.92rem' }}>
              作答進度：<strong>{answeredCount} / {totalQuestions}</strong> 題（涵蓋 10 領域 × 2 題）
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {profile.diagnosticResult && (
                <button type="button" className="btn btn-secondary" onClick={() => setMode('result')}>
                  檢視上次診斷報告
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                disabled={!allAnswered}
                onClick={handleSubmit}
              >
                <CheckCircle size={16} /> 提交診斷評量
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
              const dom = DIAGNOSTIC_DOMAINS.find(d => d.id === q.domain);
              return (
                <section key={q.id} className="card" style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <span className="chapter-tag sv" style={{ margin: 0, fontSize: '0.74rem' }}>
                      Q{idx + 1} · {dom?.label}（{dom?.labelZh}）
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      難度：{q.difficulty}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.98rem', marginBottom: '12px', lineHeight: 1.55 }}>
                    {renderInlineRichText(q.q)}
                  </div>
                  <div className="quiz-options">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        className={`quiz-option ${answers[q.id] === optIdx ? 'selected' : ''}`}
                        aria-pressed={answers[q.id] === optIdx}
                        onClick={() => handleSelect(q.id, optIdx)}
                      >
                        <span className="option-letter">{LETTERS[optIdx]}</span>
                        <span>{renderInlineRichText(opt)}</span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            {!allAnswered && (
              <span style={{ fontSize: '0.86rem', color: 'var(--color-accent-yellow)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={15} /> 請完成全部 20 題以產生精準診斷報告（尚餘 {totalQuestions - answeredCount} 題）
              </span>
            )}
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!allAnswered}
              onClick={handleSubmit}
              style={{ marginLeft: 'auto' }}
            >
              <CheckCircle size={18} /> 完成並產出個人化學習建議
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
