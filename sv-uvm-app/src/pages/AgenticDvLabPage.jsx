import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, AlertTriangle, Lock, Sparkles, ArrowRight, RotateCcw, Terminal } from 'lucide-react';
import { AGENTIC_DV_STAGES } from '../data/agenticDvLabData';
import { computeLabSummary, evaluateStageSubmission } from '../utils/agenticDvEngine';
import { canAccessAgenticStage, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';
import PaywallBanner from '../components/PaywallBanner';

export default function AgenticDvLabPage() {
    const [activeIdx, setActiveIdx] = useState(0);
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [answersByStage, setAnswersByStage] = useState({});
    const [resultsByStage, setResultsByStage] = useState({});

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const stage = AGENTIC_DV_STAGES[activeIdx];
    const unlocked = canAccessAgenticStage(activeIdx, entitlement);
    const currentAnswers = answersByStage[stage.id] || {};
    const currentResult = resultsByStage[stage.id] || null;
    const summary = computeLabSummary(AGENTIC_DV_STAGES, resultsByStage);

    const handleSelect = (challengeId, optionIdx) => {
        setAnswersByStage(prev => ({
            ...prev,
            [stage.id]: {
                ...(prev[stage.id] || {}),
                [challengeId]: optionIdx,
            },
        }));
    };

    const handleSubmitStage = () => {
        const evaluation = evaluateStageSubmission(stage, currentAnswers);
        setResultsByStage(prev => ({
            ...prev,
            [stage.id]: evaluation,
        }));
    };

    const handleResetStage = () => {
        setAnswersByStage(prev => ({ ...prev, [stage.id]: {} }));
        setResultsByStage(prev => {
            const copy = { ...prev };
            delete copy[stage.id];
            return copy;
        });
    };

    const allAnswered = stage.challenges.every(ch => Number.isInteger(currentAnswers[ch.id]));

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '980px', margin: '0 auto' }}>
            <div className="chapter-tag uvm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={14} /> ADV 3.0 工業級閉環驗證實戰 · Agentic DV Lab
            </div>
            <h1 style={{ marginBottom: '10px' }}>Agentic DV 閉環驗證實驗室</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '20px' }}>
                以現代晶片驗證工程框架（Spec 抽取與歧義閉環、證據溯源 Triage、防靜默晉升 Coverage/Waiver 治理與五層資格矩陣）為藍本，透過 4 個實務關卡訓練資深 DV 工程判斷力。
            </p>

            {/* Honest Model Boundary Notice */}
            <div
                className="card"
                role="note"
                style={{
                    marginBottom: '20px',
                    padding: '12px 16px',
                    borderColor: 'rgba(76, 201, 240, 0.3)',
                    fontSize: '0.84rem',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                }}
            >
                <Terminal size={16} color="var(--color-accent-blue)" style={{ flexShrink: 0 }} />
                <span>
                    <strong>透明邊界聲明</strong>：本實驗室為 100% 離線前端確定性教學模型，用於演練工程決策與證據治理想法，不等同實際連線商用 EDA（VCS / Verdi）或 Live LLM 推論結果。
                </span>
            </div>

            {/* Summary Metrics */}
            <section
                aria-label="實驗室進度總覽"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '12px',
                    marginBottom: '24px',
                }}
            >
                <div className="card" style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>全通過關卡</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-accent-cyan)' }}>
                        {summary.passedStages} / {summary.totalStages}
                    </div>
                </div>
                <div className="card" style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>累積答對題數</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                        {summary.totalCorrect} / {summary.totalQuestions}
                    </div>
                </div>
                <div className="card" style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>判級狀態</div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700, color: summary.verdict === 'ADV_CLOSED_LOOP_MASTERED' ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)', marginTop: '4px' }}>
                        {summary.verdict}
                    </div>
                </div>
            </section>

            {/* Stage Selector Tabs */}
            <div role="tablist" aria-label="Agentic DV 實戰關卡" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '24px' }}>
                {AGENTIC_DV_STAGES.map((item, idx) => {
                    const isSelected = idx === activeIdx;
                    const isAllowed = canAccessAgenticStage(idx, entitlement);
                    const res = resultsByStage[item.id];
                    return (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActiveIdx(idx)}
                            className="card"
                            style={{
                                textAlign: 'left',
                                cursor: 'pointer',
                                padding: '12px 14px',
                                borderColor: isSelected ? 'var(--color-accent-cyan)' : 'var(--color-border)',
                                background: isSelected ? 'rgba(6, 214, 160, 0.1)' : 'var(--color-bg-card)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isAllowed ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)' }}>
                                    Stage {item.stageNumber} {isAllowed ? '' : '· PRO'}
                                </span>
                                {res?.passed ? (
                                    <CheckCircle2 size={14} color="var(--color-accent-cyan)" />
                                ) : !isAllowed ? (
                                    <Lock size={13} color="var(--color-accent-yellow)" />
                                ) : null}
                            </div>
                            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>{item.shortTitle}</div>
                        </button>
                    );
                })}
            </div>

            {/* Active Stage Body */}
            <section className="card" style={{ padding: '24px' }} aria-label={stage.title}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                        <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-accent-purple)' }}>{stage.badge}</span>
                        <h2 style={{ fontSize: '1.35rem', marginTop: '4px' }}>{stage.title}</h2>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {stage.relatedLinks.map(link => (
                            <Link key={link.to} to={link.to} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                                {link.label} <ArrowRight size={13} />
                            </Link>
                        ))}
                    </div>
                </div>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '18px' }}>{stage.summary}</p>

                {!unlocked ? (
                    <PaywallBanner
                        title={`解鎖 ${stage.title}`}
                        description="Stage 1（Spec 抽取與歧義閉環）已免費開放體驗；升級 SoC DV Pro 立即解鎖 Stage 2–4（波形證據 Triage、Coverage/Waiver 治理與安全護欄五層矩陣）。"
                        highlights={[
                            '對標真實晶片團隊的回歸除錯與覆蓋率簽核決策',
                            '包含每道題的工程根因解析與對應課程連結',
                        ]}
                        onUnlocked={setEntitlement}
                    />
                ) : (
                    <>
                        {/* Engineering Artifact Preview */}
                        <div style={{ marginBottom: '22px' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-accent-blue)', marginBottom: '6px' }}>
                                📄 {stage.artifactTitle}
                            </div>
                            <pre
                                style={{
                                    padding: '14px 16px',
                                    borderRadius: '10px',
                                    background: 'rgba(10, 14, 26, 0.85)',
                                    border: '1px solid var(--color-border-hover)',
                                    color: '#e2e8f0',
                                    fontSize: '0.82rem',
                                    lineHeight: 1.65,
                                    overflowX: 'auto',
                                    whiteSpace: 'pre-wrap',
                                }}
                            >
                                <code>{stage.artifactCode}</code>
                            </pre>
                        </div>

                        {/* Interactive Challenges */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            {stage.challenges.map((ch, cIdx) => {
                                const chosen = currentAnswers[ch.id];
                                const detail = currentResult?.details?.find(d => d.id === ch.id);
                                return (
                                    <div
                                        key={ch.id}
                                        style={{
                                            padding: '16px',
                                            borderRadius: '12px',
                                            border: '1px solid var(--color-border)',
                                            background: 'rgba(255, 255, 255, 0.02)',
                                        }}
                                    >
                                        <p style={{ fontWeight: 700, marginBottom: '12px', lineHeight: 1.6 }}>
                                            Q{cIdx + 1}. {ch.prompt}
                                        </p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {ch.options.map((opt, oIdx) => {
                                                const isPicked = chosen === oIdx;
                                                let borderColor = isPicked ? 'var(--color-accent-cyan)' : 'var(--color-border)';
                                                let bg = isPicked ? 'rgba(6, 214, 160, 0.12)' : 'transparent';
                                                if (detail) {
                                                    if (oIdx === ch.correctIndex) {
                                                        borderColor = 'rgba(6, 214, 160, 0.7)';
                                                        bg = 'rgba(6, 214, 160, 0.14)';
                                                    } else if (isPicked && !detail.isCorrect) {
                                                        borderColor = 'rgba(247, 37, 133, 0.7)';
                                                        bg = 'rgba(247, 37, 133, 0.14)';
                                                    }
                                                }
                                                return (
                                                    <button
                                                        key={oIdx}
                                                        type="button"
                                                        onClick={() => handleSelect(ch.id, oIdx)}
                                                        style={{
                                                            textAlign: 'left',
                                                            padding: '10px 12px',
                                                            borderRadius: '8px',
                                                            border: `1px solid ${borderColor}`,
                                                            background: bg,
                                                            color: 'var(--color-text-primary)',
                                                            cursor: 'pointer',
                                                            fontSize: '0.88rem',
                                                            lineHeight: 1.55,
                                                        }}
                                                    >
                                                        <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {detail && (
                                            <div
                                                role="status"
                                                style={{
                                                    marginTop: '12px',
                                                    padding: '10px 12px',
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                    lineHeight: 1.6,
                                                    background: detail.isCorrect ? 'rgba(6, 214, 160, 0.1)' : 'rgba(247, 37, 133, 0.1)',
                                                    color: 'var(--color-text-primary)',
                                                }}
                                            >
                                                <strong style={{ color: detail.isCorrect ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)' }}>
                                                    {detail.isCorrect ? '✓ 判定正確：' : '✗ 判定待修正：'}
                                                </strong>
                                                {detail.explanation}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Stage Actions */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', flexWrap: 'wrap', gap: '12px' }}>
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={!allAnswered}
                                    onClick={handleSubmitStage}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', opacity: allAnswered ? 1 : 0.55 }}
                                >
                                    <Sparkles size={15} /> 提交本關證據判級
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleResetStage}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                >
                                    <RotateCcw size={14} /> 重置本關
                                </button>
                            </div>
                            {currentResult && (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: currentResult.passed ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)' }}>
                                    {currentResult.passed ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                                    本關得分：{currentResult.score} / {currentResult.total}（{currentResult.percent}%）
                                </div>
                            )}
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}
