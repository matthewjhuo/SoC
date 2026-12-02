import { useEffect, useState } from 'react';
import {
    MessageSquare,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    Clock,
    CheckSquare,
    Play,
    Pause,
    Plus,
    Award,
    RefreshCw,
} from 'lucide-react';
import { interviewData as getInterviewData } from '../data/interviewData';
import {
    WHITEBOARD_PRESETS,
    WHITEBOARD_RUBRIC_STEPS,
    buildWhiteboardDeck,
    summarizeWhiteboardSession,
} from '../utils/interviewWhiteboardEngine';
import {
    PROGRESS_EVENT,
    readLearningProgress,
    recordInterviewSession,
} from '../utils/learningProgress';

function formatClock(seconds) {
    const safe = Math.max(0, seconds);
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
}

export default function InterviewPage() {
    const interviewData = getInterviewData();
    const [mode, setMode] = useState('flashcard'); // 'flashcard' | 'whiteboard'
    const [progress, setProgress] = useState(() => readLearningProgress());

    // Flashcard state
    const [tab, setTab] = useState('sv');
    const [currentIdx, setCurrentIdx] = useState(0);
    const [flipped, setFlipped] = useState(false);

    // Whiteboard timed state
    const [wbStage, setWbStage] = useState('setup'); // 'setup' | 'running' | 'summary'
    const [wbPresetId, setWbPresetId] = useState(WHITEBOARD_PRESETS[0].id);
    const [wbPreset, setWbPreset] = useState(WHITEBOARD_PRESETS[0]);
    const [wbDeck, setWbDeck] = useState([]);
    const [wbIdx, setWbIdx] = useState(0);
    const [wbTimeLeft, setWbTimeLeft] = useState(180);
    const [wbPaused, setWbPaused] = useState(false);
    const [wbTotalElapsed, setWbTotalElapsed] = useState(0);
    const [wbRevealed, setWbRevealed] = useState(false);
    const [wbScratchpads, setWbScratchpads] = useState({});
    const [wbCheckedSteps, setWbCheckedSteps] = useState({});
    const [wbRatings, setWbRatings] = useState({});
    const [wbSummary, setWbSummary] = useState(null);

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    useEffect(() => {
        if (mode !== 'whiteboard' || wbStage !== 'running' || wbPaused) return undefined;
        const timer = setInterval(() => {
            setWbTotalElapsed(prev => prev + 1);
            setWbTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [mode, wbStage, wbPaused]);

    const questions = tab === 'sv' ? interviewData.sv : interviewData.uvm;
    const q = questions[currentIdx];

    const handleNext = () => {
        setFlipped(false);
        setCurrentIdx(prev => (prev + 1) % questions.length);
    };

    const handlePrev = () => {
        setFlipped(false);
        setCurrentIdx(prev => (prev - 1 + questions.length) % questions.length);
    };

    const handleTabChange = t => {
        setTab(t);
        setCurrentIdx(0);
        setFlipped(false);
    };

    const startWhiteboard = (customDeck = null, customLabel = null) => {
        if (customDeck && customDeck.length > 0) {
            const presetMeta = {
                id: 'weak-retry',
                label: customLabel || `弱點題加強重練（${customDeck.length} 題）`,
                perQuestionSec: 180,
            };
            setWbPreset(presetMeta);
            setWbDeck(customDeck);
            setWbTimeLeft(presetMeta.perQuestionSec);
        } else {
            const built = buildWhiteboardDeck(interviewData, wbPresetId);
            setWbPreset(built.preset);
            setWbDeck(built.deck);
            setWbTimeLeft(built.preset.perQuestionSec);
        }
        setWbIdx(0);
        setWbPaused(false);
        setWbTotalElapsed(0);
        setWbRevealed(false);
        setWbScratchpads({});
        setWbCheckedSteps({});
        setWbRatings({});
        setWbSummary(null);
        setWbStage('running');
    };

    const handleRateAndAdvance = ratingValue => {
        const currentItem = wbDeck[wbIdx];
        if (!currentItem) return;
        const nextRatings = { ...wbRatings, [currentItem.id]: ratingValue };
        setWbRatings(nextRatings);

        if (wbIdx + 1 < wbDeck.length) {
            setWbIdx(wbIdx + 1);
            setWbRevealed(false);
            setWbTimeLeft(wbPreset.perQuestionSec || 180);
            setWbPaused(false);
        } else {
            const summary = summarizeWhiteboardSession(wbDeck, nextRatings, wbTotalElapsed);
            setWbSummary(summary);
            const saved = recordInterviewSession(undefined, {
                presetId: wbPreset.id,
                label: wbPreset.label,
                ...summary,
            });
            setProgress(saved.progress);
            setWbStage('summary');
        }
    };

    const toggleRubricStep = (itemId, stepId) => {
        setWbCheckedSteps(prev => {
            const cur = prev[itemId] || {};
            return { ...prev, [itemId]: { ...cur, [stepId]: !cur[stepId] } };
        });
    };

    const currentWb = wbDeck[wbIdx];

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '920px', margin: '0 auto' }}>
            <div className="chapter-tag" style={{ background: 'rgba(255,214,10,0.1)', color: 'var(--color-accent-yellow)', borderColor: 'rgba(255,214,10,0.2)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <MessageSquare size={14} /> DV 技術面試準備與白板計時演練
            </div>
            <h1>SV &amp; UVM 面試題庫與白板實戰</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', marginBottom: '22px', lineHeight: 1.7 }}>
                切換「翻卡瀏覽」快速複習全題庫，或進入「白板面試計時自評模式」以每題 3～4 分鐘限時口述、手寫草稿並記錄準備度。
            </p>

            {/* Mode Switcher */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <button
                    type="button"
                    className={`btn ${mode === 'flashcard' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setMode('flashcard')}
                >
                    🎴 翻卡題庫瀏覽（{interviewData.sv.length + interviewData.uvm.length} 題）
                </button>
                <button
                    type="button"
                    className={`btn ${mode === 'whiteboard' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setMode('whiteboard')}
                    style={mode === 'whiteboard' ? {} : { borderColor: 'rgba(255,214,10,0.35)', color: 'var(--color-accent-yellow)' }}
                >
                    ⏱️ 白板面試計時自評模式
                </button>
            </div>

            {mode === 'flashcard' && (
                <>
                    {/* Tabs */}
                    <div className="tabs">
                        <button className={`tab ${tab === 'sv' ? 'active' : ''}`} onClick={() => handleTabChange('sv')}>
                            SystemVerilog ({interviewData.sv.length} 題)
                        </button>
                        <button className={`tab ${tab === 'uvm' ? 'active' : ''}`} onClick={() => handleTabChange('uvm')}>
                            UVM ({interviewData.uvm.length} 題)
                        </button>
                    </div>

                    {/* Progress */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                            題目 {currentIdx + 1} / {questions.length}
                        </span>
                        <div className="progress-bar" style={{ flex: 1, margin: '0 16px', maxWidth: '200px' }}>
                            <div className="progress-fill warm" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
                        </div>
                    </div>

                    {/* Flashcard */}
                    <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
                        <div className="flashcard-inner">
                            <div className="flashcard-front">
                                <div className="flashcard-label">❓ 問題</div>
                                <div className="flashcard-text" style={{ fontSize: '1.1rem', fontWeight: 500 }}>{q.q}</div>
                                <div style={{ marginTop: 'auto', paddingTop: '16px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                    👆 點擊翻轉查看答案
                                </div>
                            </div>
                            <div className="flashcard-back">
                                <div className="flashcard-label">✅ 答案</div>
                                <div className="flashcard-text">{q.a}</div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '24px' }}>
                        <button className="btn btn-secondary" onClick={handlePrev}>
                            <ChevronLeft size={16} /> 上一題
                        </button>
                        <button className="btn btn-secondary" onClick={() => setFlipped(!flipped)}>
                            <RotateCcw size={16} /> 翻轉
                        </button>
                        <button className="btn btn-primary" onClick={handleNext}>
                            下一題 <ChevronRight size={16} />
                        </button>
                    </div>

                    {/* Question List */}
                    <div style={{ marginTop: '48px' }}>
                        <h3 style={{ marginBottom: '16px' }}>📋 題目列表</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {questions.map((item, i) => (
                                <div
                                    key={i}
                                    className="card"
                                    style={{ padding: '12px 16px', cursor: 'pointer', borderColor: i === currentIdx ? 'var(--color-accent-cyan)' : 'var(--color-border)' }}
                                    onClick={() => { setCurrentIdx(i); setFlipped(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-text-muted)', minWidth: '28px' }}>{String(i + 1).padStart(2, '0')}</span>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{item.q}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {mode === 'whiteboard' && wbStage === 'setup' && (
                <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                        {WHITEBOARD_PRESETS.map(p => {
                            const selected = p.id === wbPresetId;
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setWbPresetId(p.id)}
                                    className="card"
                                    style={{
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        borderColor: selected ? 'var(--color-accent-yellow)' : 'var(--color-border)',
                                        background: selected ? 'rgba(255,214,10,0.08)' : undefined,
                                    }}
                                >
                                    <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '6px', color: 'var(--color-text-primary)' }}>{p.label}</div>
                                    <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{p.desc}</div>
                                </button>
                            );
                        })}
                    </div>

                    <button type="button" className="btn btn-primary btn-lg" onClick={() => startWhiteboard()} style={{ gap: '8px', marginBottom: '28px' }}>
                        <Play size={18} /> 開始計時白板面試
                    </button>

                    {(progress.interviewHistory || []).length > 0 && (
                        <section className="card">
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '1.05rem' }}>
                                <Award size={18} color="var(--color-accent-yellow)" /> 歷史白板面試準備度紀錄
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {progress.interviewHistory.slice(0, 8).map(item => (
                                    <div
                                        key={item.id}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '8px',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            background: 'rgba(15,23,42,0.6)',
                                            border: '1px solid var(--color-border)',
                                            fontSize: '0.84rem',
                                        }}
                                    >
                                        <div>
                                            <strong>{item.label}</strong>
                                            <span style={{ color: 'var(--color-text-muted)', marginLeft: '10px' }}>
                                                資深 {item.strong} · 基本 {item.medium} · 加強 {item.weak}
                                            </span>
                                        </div>
                                        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: item.readinessPercent >= 80 ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)' }}>
                                            準備度 {item.readinessPercent}%（{formatClock(item.durationSec)}）
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}

            {mode === 'whiteboard' && wbStage === 'running' && currentWb && (
                <section className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="chapter-num">{currentWb.track}</span>
                            <strong style={{ fontSize: '0.92rem' }}>第 {wbIdx + 1} / {wbDeck.length} 題</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '5px 11px',
                                borderRadius: '999px',
                                fontFamily: 'var(--font-mono)',
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                background: wbTimeLeft <= 30 ? 'rgba(239,68,68,0.2)' : 'rgba(255,214,10,0.14)',
                                color: wbTimeLeft <= 30 ? '#fca5a5' : 'var(--color-accent-yellow)',
                            }}>
                                <Clock size={14} /> {formatClock(wbTimeLeft)}
                            </span>
                            <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setWbPaused(v => !v)}>
                                {wbPaused ? <Play size={14} /> : <Pause size={14} />} {wbPaused ? '繼續' : '暫停'}
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setWbTimeLeft(t => t + 60)}>
                                <Plus size={14} /> 60s
                            </button>
                        </div>
                    </div>

                    <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(255,214,10,0.25)', marginBottom: '16px' }}>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-accent-yellow)', marginBottom: '6px' }}>面試官提問：</div>
                        <div style={{ fontSize: '1.12rem', fontWeight: 600, lineHeight: 1.6 }}>{currentWb.q}</div>
                    </div>

                    {/* DV Whiteboard 4-step checklist */}
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                            <CheckSquare size={14} /> DV 白板高分回答檢核表（回答時逐項勾選）：
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '6px' }}>
                            {WHITEBOARD_RUBRIC_STEPS.map(step => {
                                const checked = Boolean(wbCheckedSteps[currentWb.id]?.[step.id]);
                                return (
                                    <label
                                        key={step.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '8px',
                                            padding: '8px 10px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '0.82rem',
                                            background: checked ? 'rgba(6,214,160,0.1)' : 'rgba(255,255,255,0.03)',
                                            border: `1px solid ${checked ? 'rgba(6,214,160,0.35)' : 'var(--color-border)'}`,
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleRubricStep(currentWb.id, step.id)}
                                            style={{ marginTop: '3px' }}
                                        />
                                        <span>{step.label}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Whiteboard Scratchpad */}
                    <div style={{ marginBottom: '16px' }}>
                        <label htmlFor="wb-scratchpad" style={{ display: 'block', fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
                            ✏️ 白板作答草稿區（先寫出要點、SV/SVA 語法或波形推導，再核對答案）：
                        </label>
                        <textarea
                            id="wb-scratchpad"
                            rows={5}
                            value={wbScratchpads[currentWb.id] || ''}
                            onChange={e => setWbScratchpads(prev => ({ ...prev, [currentWb.id]: e.target.value }))}
                            placeholder="例如：1. 定義與差異... 2. 關鍵 SystemVerilog / UVM 程式碼骨架... 3. 實務踩坑與除錯方式..."
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                borderRadius: '8px',
                                border: '1px solid var(--color-border)',
                                background: 'rgba(15,23,42,0.8)',
                                color: 'var(--color-text-primary)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.86rem',
                                lineHeight: 1.6,
                                resize: 'vertical',
                            }}
                        />
                    </div>

                    {!wbRevealed ? (
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button type="button" className="btn btn-primary" onClick={() => { setWbRevealed(true); setWbPaused(true); }}>
                                揭曉參考答案並自評
                            </button>
                            <button type="button" className="btn btn-secondary" onClick={() => setWbStage('setup')}>
                                結束本次練習
                            </button>
                        </div>
                    ) : (
                        <div>
                            <div style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(6,214,160,0.08)', border: '1px solid rgba(6,214,160,0.35)', marginBottom: '16px' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-accent-cyan)', fontWeight: 700, marginBottom: '6px' }}>✅ 參考答案：</div>
                                <div style={{ fontSize: '0.92rem', lineHeight: 1.75, color: 'var(--color-text-primary)' }}>{currentWb.a}</div>
                            </div>

                            <div style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', marginBottom: '10px' }}>
                                請依實際口述與手寫表現誠實自評（將自動進入下一題並記錄本次準備度）：
                            </div>
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => handleRateAndAdvance(1)}
                                    style={{ borderColor: 'rgba(247,37,133,0.45)', color: '#fda4af' }}
                                >
                                    1 分 · 需加強（卡住或遺漏關鍵點）
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => handleRateAndAdvance(2)}
                                    style={{ borderColor: 'rgba(255,214,10,0.45)', color: 'var(--color-accent-yellow)' }}
                                >
                                    2 分 · 基本掌握（觀念正確但語法/細節待補強）
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => handleRateAndAdvance(3)}
                                >
                                    3 分 · 資深水準（結構清晰、含 Corner Case）
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {mode === 'whiteboard' && wbStage === 'summary' && wbSummary && (
                <section className="card">
                    <h2 style={{ marginBottom: '8px' }}>🎯 白板面試自評報告 — {wbPreset.label}</h2>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '18px' }}>
                        總耗時 {formatClock(wbSummary.durationSec)}，本次紀錄已自動儲存至本機學習進度。
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                        <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(6,214,160,0.35)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>面試準備度</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-accent-cyan)' }}>{wbSummary.readinessPercent}%</div>
                        </div>
                        <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15,23,42,0.7)', border: '1px solid var(--color-border)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>資深水準 (3 分)</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#06d6a0' }}>{wbSummary.strong} 題</div>
                        </div>
                        <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15,23,42,0.7)', border: '1px solid var(--color-border)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>基本掌握 (2 分)</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-accent-yellow)' }}>{wbSummary.medium} 題</div>
                        </div>
                        <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(247,37,133,0.35)' }}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>需加強 (1 分)</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fda4af' }}>{wbSummary.weak} 題</div>
                        </div>
                    </div>

                    {wbSummary.weakQuestions.length > 0 && (
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: '#fda4af' }}>📌 本次需加強題目（{wbSummary.weakQuestions.length} 題）</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {wbSummary.weakQuestions.map(item => (
                                    <div key={item.id} style={{ padding: '12px', borderRadius: '8px', background: 'rgba(247,37,133,0.08)', border: '1px solid rgba(247,37,133,0.3)' }}>
                                        <div style={{ fontWeight: 600, marginBottom: '6px' }}>[{item.track}] {item.q}</div>
                                        <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>{item.a}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {wbSummary.weakQuestions.length > 0 && (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => startWhiteboard(wbSummary.weakQuestions, `弱點題補強（${wbSummary.weakQuestions.length} 題）`)}
                                style={{ gap: '6px' }}
                            >
                                <RefreshCw size={15} /> 立即重練本次弱點題（{wbSummary.weakQuestions.length} 題）
                            </button>
                        )}
                        <button type="button" className="btn btn-secondary" onClick={() => setWbStage('setup')}>
                            返回白板模式選單
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
}
