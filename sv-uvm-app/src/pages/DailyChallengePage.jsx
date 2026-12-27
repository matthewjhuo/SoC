import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, CheckCircle, XCircle, RotateCcw, ArrowRight, Calendar } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { IP_PROTOCOLS } from '../data/ipProtocolsData';
import { buildDailyChallenge, gradeDailyChallenge } from '../utils/dailyChallengeEngine';
import {
    formatDateKey,
    getStudyStreak,
    PROGRESS_EVENT,
    readLearningProgress,
    recordDailyChallengeResult,
} from '../utils/learningProgress';

const LETTERS = ['A', 'B', 'C', 'D'];

function renderInlineRichText(text) {
    if (!text) return null;
    const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx} style={{ color: 'var(--color-text-primary)' }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
            return (
                <code
                    key={idx}
                    style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.88em',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        background: 'rgba(76, 201, 240, 0.12)',
                        color: 'var(--color-accent-cyan)',
                    }}
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return part;
    });
}

export default function DailyChallengePage() {
    const todayKey = formatDateKey();
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();

    const [progress, setProgress] = useState(() => readLearningProgress());
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const challenge = useMemo(
        () => buildDailyChallenge({ dateKey: todayKey, svChapters, uvmChapters, socChapters, ipProtocols: IP_PROTOCOLS }),
        [todayKey, svChapters, uvmChapters, socChapters],
    );

    const streak = getStudyStreak(progress);
    const todayRecord = progress.dailyChallenges?.[todayKey] || null;
    const totalDaysCompleted = Object.keys(progress.dailyChallenges || {}).length;
    const answeredCount = Object.keys(answers).length;

    const handleSubmit = () => {
        const graded = gradeDailyChallenge(challenge.items, answers);
        setResult(graded);
        const saved = recordDailyChallengeResult(
            undefined,
            todayKey,
            { score: graded.score, total: graded.total },
            graded.wrongPairs,
        );
        if (saved.saved) setProgress(saved.progress);
    };

    const handleRetry = () => {
        setAnswers({});
        setResult(null);
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                    <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <Flame size={28} color="var(--color-accent-orange)" /> 每日 5 題跨領域 DV 挑戰
                    </h1>
                    <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
                        每日自動抽樣 SystemVerilog、UVM、SoC 與 Peripheral / CPU / High-Speed IP 協議精選題，3 分鐘維持實戰手感；答錯章節題自動收錄至錯題本。
                    </p>
                </div>
                <div className="card" style={{ padding: '12px 16px', display: 'flex', gap: '18px', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>今日日期</div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 700, fontFamily: 'var(--font-mono)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={14} /> {todayKey}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>連續學習 / 累計完賽</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-accent-orange)', fontVariantNumeric: 'tabular-nums' }}>
                            {streak.currentStreak} 天 · {totalDaysCompleted} 場
                        </div>
                    </div>
                </div>
            </div>

            {todayRecord && !result && (
                <div className="card" role="status" style={{ marginBottom: '20px', borderColor: 'rgba(6, 214, 160, 0.4)', color: 'var(--color-accent-cyan)' }}>
                    ✓ 你今日已完成每日挑戰（紀錄：{todayRecord.score} / {todayRecord.total}），可隨時於下方再次演練刷新成績！
                </div>
            )}

            {result && (
                <section className="card card-glow-cyan" style={{ marginBottom: '24px', textAlign: 'center', padding: '24px' }} role="status">
                    <div style={{ fontSize: '2.4rem', fontWeight: 900, color: result.percent >= 80 ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)', fontVariantNumeric: 'tabular-nums' }}>
                        {result.score} / {result.total}（{result.percent}%）
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', margin: '8px 0 16px' }}>
                        {result.score === result.total
                            ? '🎉 今日滿分達陣！持續保持跨領域晶片設計與驗證敏銳度。'
                            : result.wrongPairs.length > 0
                                ? `已自動將 ${result.wrongPairs.length} 題章節錯題收錄至「個人錯題本」，可檢視下方逐題詳解。`
                                : '不錯的表現！檢視下方詳解補強觀念盲區。'}
                    </p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-secondary" onClick={handleRetry}>
                            <RotateCcw size={15} /> 重新挑戰今日題組
                        </button>
                        <Link to="/review" className="btn btn-primary">
                            前往錯題本複習 <ArrowRight size={15} />
                        </Link>
                    </div>
                </section>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {challenge.items.map((item, idx) => {
                    const chosen = answers[idx];
                    const revealed = Boolean(result);
                    return (
                        <section key={item.key} className="card" style={{ padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-accent-cyan)' }}>
                                    Q{idx + 1} · {item.badge}
                                </span>
                                <Link to={item.sourceRoute} style={{ fontSize: '0.78rem', color: 'var(--color-accent-blue)' }}>
                                    來源：{item.sourceTitle} →
                                </Link>
                            </div>
                            <p style={{ fontWeight: 600, fontSize: '1rem', lineHeight: 1.65, marginBottom: '14px' }}>{renderInlineRichText(item.question)}</p>
                            <div className="quiz-options">
                                {item.options.map((opt, optIdx) => {
                                    let cls = 'quiz-option';
                                    if (revealed) {
                                        if (optIdx === item.answer) cls += ' correct';
                                        else if (chosen === optIdx) cls += ' incorrect';
                                    } else if (chosen === optIdx) {
                                        cls += ' selected';
                                    }
                                    return (
                                        <button
                                            key={optIdx}
                                            type="button"
                                            className={cls}
                                            disabled={revealed}
                                            onClick={() => setAnswers(prev => ({ ...prev, [idx]: optIdx }))}
                                        >
                                            <span className="option-letter">{LETTERS[optIdx]}</span>
                                            <span>{renderInlineRichText(opt)}</span>
                                            {revealed && optIdx === item.answer && <CheckCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-cyan)' }} />}
                                            {revealed && chosen === optIdx && optIdx !== item.answer && <XCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-pink)' }} />}
                                        </button>
                                    );
                                })}
                            </div>
                            {revealed && item.explanation && (
                                <div className="quiz-explanation">💡 {renderInlineRichText(item.explanation)}</div>
                            )}
                        </section>
                    );
                })}
            </div>

            {!result && (
                <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    disabled={answeredCount < challenge.items.length}
                    onClick={handleSubmit}
                    style={{ width: '100%', justifyContent: 'center', marginTop: '20px', opacity: answeredCount < challenge.items.length ? 0.55 : 1 }}
                >
                    {answeredCount < challenge.items.length
                        ? `尚有 ${challenge.items.length - answeredCount} 題未作答`
                        : '提交今日 5 題挑戰並紀錄連勝'}
                </button>
            )}
        </div>
    );
}
