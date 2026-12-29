import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Clock, Flag, CheckCircle, XCircle, RotateCcw, Play, AlertTriangle, ArrowRight, Lock } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { EXAM_PRESETS, generateMockExam, gradeMockExam } from '../utils/mockExamEngine';
import { PROGRESS_EVENT, readLearningProgress, recordMockExamResult } from '../utils/learningProgress';
import { canAccessMockExamPreset, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';
import PaywallBanner from '../components/PaywallBanner';
import { renderInlineRichText } from '../utils/inlineRichText';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function formatCountdown(seconds) {
    const clamped = Math.max(0, seconds);
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockExamPage() {
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [lockedPreset, setLockedPreset] = useState(null);

    const [stage, setStage] = useState('select'); // 'select' | 'running' | 'result'
    const [exam, setExam] = useState(null);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [flagged, setFlagged] = useState({});
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [startedAt, setStartedAt] = useState(0);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        const refreshEntitlement = () => {
            setEntitlement(readEntitlement());
            setLockedPreset(null);
        };
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
        window.addEventListener('storage', refresh);
        window.addEventListener('storage', refreshEntitlement);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
            window.removeEventListener('storage', refresh);
            window.removeEventListener('storage', refreshEntitlement);
        };
    }, []);

    useEffect(() => {
        if (stage !== 'running') return undefined;
        const timer = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [stage]);

    const finalizeExam = (currentExam, currentAnswers, startTime) => {
        const graded = gradeMockExam(currentExam.questions, currentAnswers);
        const durationSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        const saved = recordMockExamResult(
            undefined,
            {
                presetId: currentExam.preset.id,
                label: currentExam.preset.label,
                score: graded.score,
                total: graded.total,
                durationSec,
            },
            graded.wrongPairs,
        );
        if (saved.saved) setProgress(saved.progress);
        setResult({ ...graded, durationSec });
        setStage('result');
        window.scrollTo(0, 0);
    };

    useEffect(() => {
        if (stage === 'running' && secondsLeft === 0 && exam) {
            finalizeExam(exam, answers, startedAt);
        }
    }, [stage, secondsLeft]);

    const startExam = presetId => {
        if (!canAccessMockExamPreset(presetId, entitlement)) {
            const target = EXAM_PRESETS.find(p => p.id === presetId) || EXAM_PRESETS[0];
            setLockedPreset(target);
            return;
        }
        setLockedPreset(null);
        const generated = generateMockExam({ presetId, svChapters, uvmChapters, socChapters });
        setExam(generated);
        setAnswers({});
        setFlagged({});
        setCurrentIdx(0);
        setSecondsLeft(generated.preset.durationMinutes * 60);
        setStartedAt(Date.now());
        setResult(null);
        setStage('running');
        window.scrollTo(0, 0);
    };

    const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

    if (!svChapters?.length || !uvmChapters?.length || !socChapters?.length) {
        return <div className="chapter-page" style={{ textAlign: 'center', padding: '80px' }}><h2>正在準備模擬考題庫...</h2></div>;
    }

    if (stage === 'select') {
        return (
            <div className="chapter-page animate-in" style={{ maxWidth: '960px', margin: '0 auto' }}>
                <div className="chapter-tag uvm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Award size={14} /> IC 設計驗證全真模擬考場
                </div>
                <h1 style={{ marginBottom: '10px' }}>DV 實戰模擬考與能力診斷</h1>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px', lineHeight: 1.7 }}>
                    從全站主課程 1,470 題（全站共 1,530 題含入門課）唯一題庫跨章節動態組卷。交卷後立即產生各領域強弱項診斷，並自動將答錯題目同步匯入「個人錯題本」供針對性補強。
                </p>

                <div className="grid-2" style={{ marginBottom: '32px' }}>
                    {EXAM_PRESETS.map(preset => {
                        const totalQ = preset.distribution.sv + preset.distribution.uvm + preset.distribution.soc;
                        const unlocked = canAccessMockExamPreset(preset.id, entitlement);
                        return (
                            <section key={preset.id} className="card card-glow-cyan" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
                                        <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{preset.label}</h2>
                                        <span className="skill-badge" style={{ margin: 0, fontSize: '0.74rem' }}>
                                            {unlocked ? '免費開放 · ' : 'PRO · '}{totalQ} 題 · {preset.durationMinutes} 分鐘
                                        </span>
                                    </div>
                                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                                        {preset.description}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    className={unlocked ? 'btn btn-primary' : 'btn btn-secondary'}
                                    onClick={() => startExam(preset.id)}
                                    style={{ justifyContent: 'center', gap: '6px' }}
                                >
                                    {unlocked ? <><Play size={15} /> 開始模擬考</> : <><Lock size={14} /> 解鎖 Pro 考卷</>}
                                </button>
                            </section>
                        );
                    })}
                </div>

                {lockedPreset && (
                    <PaywallBanner
                        title={`解鎖 Pro 模擬考卷：${lockedPreset.label}`}
                        description="免費版完整開放「SoC 系統設計專項（15 題 · 15 分鐘）」；升級 SoC DV Pro 立即解鎖 30 題大廠全真綜合考、SV 專項與 UVM 專項全套計時組卷與領域診斷。"
                        highlights={[
                            '動態抽題零重複，交卷自動收錄錯題至個人錯題本',
                            '提供各領域弱項分析與對應補課章節連結',
                        ]}
                        onUnlocked={next => {
                            setEntitlement(next);
                            setLockedPreset(null);
                        }}
                    />
                )}

                {(progress.examHistory || []).length > 0 && (
                    <section className="card">
                        <h2 style={{ marginBottom: '14px', fontSize: '1.1rem' }}>📊 歷次模擬考成績紀錄（最近 {progress.examHistory.length} 場）</h2>
                        <table className="info-table">
                            <thead>
                                <tr>
                                    <th>日期</th>
                                    <th>考卷類型</th>
                                    <th>得分</th>
                                    <th>正確率</th>
                                    <th>耗時</th>
                                </tr>
                            </thead>
                            <tbody>
                                {progress.examHistory.slice(0, 10).map(item => (
                                    <tr key={item.id}>
                                        <td>{new Date(item.completedAt).toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                                        <td>{item.label}</td>
                                        <td>{item.score} / {item.total}</td>
                                        <td style={{ color: item.percent >= 80 ? 'var(--color-accent-cyan)' : item.percent >= 60 ? 'var(--color-accent-yellow)' : 'var(--color-accent-pink)', fontWeight: 700 }}>
                                            {item.percent}%
                                        </td>
                                        <td>{formatCountdown(item.durationSec)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}
            </div>
        );
    }

    if (stage === 'running' && exam) {
        const item = exam.questions[currentIdx];
        const urgent = secondsLeft <= 120;
        return (
            <div className="chapter-page animate-in" style={{ maxWidth: '940px', margin: '0 auto' }}>
                <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', padding: '14px 18px' }}>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{exam.preset.label}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                            進度：已作答 {answeredCount} / {exam.questions.length} 題
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 700,
                            background: urgent ? 'rgba(247, 37, 133, 0.16)' : 'rgba(76, 201, 240, 0.12)',
                            color: urgent ? 'var(--color-accent-pink)' : 'var(--color-accent-blue)',
                        }}>
                            <Clock size={15} /> {formatCountdown(secondsLeft)}
                        </span>
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => finalizeExam(exam, answers, startedAt)}
                        >
                            交卷評分
                        </button>
                    </div>
                </div>

                <div className="card" style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px', flexWrap: 'wrap' }}>
                        <span className={`chapter-tag ${item.course}`} style={{ margin: 0 }}>
                            第 {currentIdx + 1} / {exam.questions.length} 題 · {item.courseLabel} · {item.group}
                        </span>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setFlagged(prev => ({ ...prev, [currentIdx]: !prev[currentIdx] }))}
                            style={{
                                padding: '5px 10px',
                                fontSize: '0.78rem',
                                color: flagged[currentIdx] ? 'var(--color-accent-yellow)' : undefined,
                                borderColor: flagged[currentIdx] ? 'rgba(255, 214, 10, 0.5)' : undefined,
                            }}
                        >
                            <Flag size={13} /> {flagged[currentIdx] ? '已標記待檢' : '標記待檢'}
                        </button>
                    </div>

                    <div className="quiz-question-text" style={{ marginBottom: '16px', fontSize: '1.04rem', lineHeight: 1.7 }}>
                        {renderInlineRichText(item.question.question)}
                    </div>

                    <div className="quiz-options">
                        {item.question.options.map((opt, optIdx) => {
                            const selected = answers[currentIdx] === optIdx;
                            return (
                                <button
                                    key={optIdx}
                                    type="button"
                                    className={`quiz-option ${selected ? 'selected' : ''}`}
                                    aria-pressed={selected}
                                    onClick={() => setAnswers(prev => ({ ...prev, [currentIdx]: optIdx }))}
                                >
                                    <span className="option-letter">{LETTERS[optIdx]}</span>
                                    <span>{renderInlineRichText(opt)}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={currentIdx === 0}
                            onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
                        >
                            ← 上一題
                        </button>
                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={currentIdx >= exam.questions.length - 1}
                            onClick={() => setCurrentIdx(i => Math.min(exam.questions.length - 1, i + 1))}
                        >
                            下一題 →
                        </button>
                    </div>
                </div>

                <section className="card">
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', marginBottom: '10px' }}>
                        題號導覽（青色：已作答 · 黃框：待檢查）
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {exam.questions.map((_, idx) => {
                            const isCurrent = idx === currentIdx;
                            const isAnswered = answers[idx] !== undefined;
                            const isFlagged = Boolean(flagged[idx]);
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setCurrentIdx(idx)}
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                        fontSize: '0.82rem',
                                        border: isFlagged ? '2px solid var(--color-accent-yellow)' : isCurrent ? '2px solid var(--color-accent-blue)' : '1px solid var(--color-border)',
                                        background: isAnswered ? 'rgba(6, 214, 160, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                                        color: isAnswered ? 'var(--color-accent-cyan)' : 'var(--color-text-secondary)',
                                    }}
                                >
                                    {idx + 1}
                                </button>
                            );
                        })}
                    </div>
                </section>
            </div>
        );
    }

    if (stage === 'result' && exam && result) {
        return (
            <div className="chapter-page animate-in" style={{ maxWidth: '940px', margin: '0 auto' }}>
                <div className="card card-glow-cyan" style={{ marginBottom: '24px', textAlign: 'center', padding: '28px' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>{exam.preset.label}</div>
                    <div style={{ fontSize: '2.8rem', fontWeight: 900, color: result.percent >= 80 ? 'var(--color-accent-cyan)' : result.percent >= 60 ? 'var(--color-accent-yellow)' : 'var(--color-accent-pink)' }}>
                        {result.percent}%
                    </div>
                    <p style={{ margin: '6px 0 16px', color: 'var(--color-text-secondary)' }}>
                        答對 {result.score} / {result.total} 題 · 耗時 {formatCountdown(result.durationSec)} ·
                        {result.wrongPairs.length > 0 ? ` 已自動將 ${result.wrongPairs.length} 題錯題收錄至「個人錯題本」` : ' 滿分通過！'}
                    </p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-primary" onClick={() => startExam(exam.preset.id)}>
                            <RotateCcw size={15} /> 再考一次（重新抽題）
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setStage('select')}>
                            切換考卷類型
                        </button>
                        {result.wrongPairs.length > 0 && (
                            <Link to="/review" className="btn btn-secondary">
                                前往錯題本複習 <ArrowRight size={15} />
                            </Link>
                        )}
                    </div>
                </div>

                <section className="card" style={{ marginBottom: '24px' }}>
                    <h2 style={{ marginBottom: '14px', fontSize: '1.12rem' }}>🎯 各領域強弱項診斷（由最弱優先排序）</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {result.domainBreakdown.map(d => (
                            <div key={d.domain}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '6px' }}>
                                    <span>{d.domain}</span>
                                    <strong style={{ color: d.percent >= 80 ? 'var(--color-accent-cyan)' : d.percent >= 60 ? 'var(--color-accent-yellow)' : 'var(--color-accent-pink)' }}>
                                        {d.correct}/{d.total} ({d.percent}%)
                                    </strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${d.percent}%`,
                                            background: d.percent >= 80 ? 'var(--color-accent-cyan)' : d.percent >= 60 ? 'var(--color-accent-yellow)' : 'var(--color-accent-pink)',
                                        }}
                                    />
                                </div>
                                {d.weakChapters.length > 0 && (
                                    <div style={{ marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.78rem' }}>
                                        <span style={{ color: 'var(--color-text-muted)' }}><AlertTriangle size={12} style={{ verticalAlign: '-2px' }} /> 建議補課：</span>
                                        {d.weakChapters.map(wc => (
                                            <Link key={wc.chapterId} to={`/${wc.course}/${wc.chapterId}`} style={{ color: 'var(--color-accent-blue)' }}>
                                                {wc.title}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="card">
                    <h2 style={{ marginBottom: '16px', fontSize: '1.12rem' }}>📝 逐題詳解檢討</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {exam.questions.map((item, idx) => {
                            const chosen = answers[idx];
                            const isCorrect = chosen === item.question.answer;
                            return (
                                <div key={item.key} style={{ paddingBottom: '16px', borderBottom: '1px solid var(--color-border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 600, color: isCorrect ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                            {isCorrect ? <CheckCircle size={15} /> : <XCircle size={15} />}
                                            第 {idx + 1} 題（{isCorrect ? '正確' : chosen === undefined ? '未作答' : '答錯'}）
                                        </span>
                                        <Link to={`/${item.course}/${item.chapterId}`} style={{ fontSize: '0.8rem', color: 'var(--color-accent-blue)' }}>
                                            來源：{item.chapterTitle} →
                                        </Link>
                                    </div>
                                    <p style={{ marginBottom: '8px' }}>{renderInlineRichText(item.question.question)}</p>
                                    <div style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                                        正解：<strong style={{ color: 'var(--color-accent-cyan)' }}>{LETTERS[item.question.answer]}. {renderInlineRichText(item.question.options[item.question.answer])}</strong>
                                        {!isCorrect && chosen !== undefined && (
                                            <> · 你的選擇：<span style={{ color: 'var(--color-accent-pink)' }}>{LETTERS[chosen]}. {renderInlineRichText(item.question.options[chosen])}</span></>
                                        )}
                                    </div>
                                    <div className="quiz-explanation">💡 {renderInlineRichText(item.question.explanation)}</div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        );
    }

    return null;
}
