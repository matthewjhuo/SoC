import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, CheckCircle, XCircle, ArrowRight, Flame, BookOpen } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { renderInlineRichText } from '../utils/inlineRichText';
import {
    getStudyStreak,
    PROGRESS_EVENT,
    readLearningProgress,
    resolveWrongQuestion,
} from '../utils/learningProgress';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function WrongQuestionBankPage() {
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [courseFilter, setCourseFilter] = useState('all');
    const [selectedMap, setSelectedMap] = useState({});
    const [checkedMap, setCheckedMap] = useState({});

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const items = useMemo(() => {
        const sources = [
            { course: 'sv', label: 'SystemVerilog', chapters: svChapters },
            { course: 'uvm', label: 'UVM', chapters: uvmChapters },
            { course: 'soc', label: 'SoC 系統設計', chapters: socChapters },
        ];
        const list = [];
        for (const src of sources) {
            for (const ch of src.chapters || []) {
                const indices = progress.wrongQuestions?.[ch.id] || [];
                for (const qIdx of indices) {
                    const q = ch.quiz?.[qIdx];
                    if (!q) continue;
                    list.push({
                        key: `${ch.id}:${qIdx}`,
                        course: src.course,
                        courseLabel: src.label,
                        chapterId: ch.id,
                        chapterNum: ch.num,
                        chapterTitle: ch.title,
                        qIdx,
                        question: q,
                    });
                }
            }
        }
        return list;
    }, [svChapters, uvmChapters, socChapters, progress]);

    const filtered = courseFilter === 'all' ? items : items.filter(item => item.course === courseFilter);
    const streak = getStudyStreak(progress);

    const handlePick = (key, optIdx) => {
        if (checkedMap[key]) return;
        setSelectedMap(prev => ({ ...prev, [key]: optIdx }));
    };

    const handleCheck = key => {
        if (selectedMap[key] === undefined) return;
        setCheckedMap(prev => ({ ...prev, [key]: true }));
    };

    const handleRetry = key => {
        setSelectedMap(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
        setCheckedMap(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const handleResolve = (chapterId, qIdx, key) => {
        const res = resolveWrongQuestion(undefined, chapterId, qIdx);
        if (res.saved) {
            setProgress(res.progress);
            handleRetry(key);
        }
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="chapter-tag uvm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <RotateCcw size={14} /> 弱點補強與錯題複習系統
            </div>
            <h1 style={{ marginBottom: '10px' }}>個人錯題本</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px', lineHeight: 1.7 }}>
                你在各章節測驗答錯的題目會自動收錄於此。重新作答確認理解後即可標記掌握並移出錯題本。
            </p>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '24px' }}>
                <div className="card stat-card">
                    <div className="stat-value" style={{ color: items.length ? 'var(--color-accent-pink)' : 'var(--color-accent-cyan)' }}>
                        {items.length}
                    </div>
                    <div className="stat-label">待複習錯題數</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value" style={{ color: 'var(--color-accent-orange)', display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                        <Flame size={22} /> {streak.currentStreak} 天
                    </div>
                    <div className="stat-label">目前連續學習（最長 {streak.longestStreak} 天）</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value" style={{ color: 'var(--color-accent-blue)' }}>{streak.totalDays} 天</div>
                    <div className="stat-label">累計學習天數</div>
                </div>
            </section>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
                {[
                    ['all', `全部 (${items.length})`],
                    ['sv', `SystemVerilog (${items.filter(i => i.course === 'sv').length})`],
                    ['uvm', `UVM (${items.filter(i => i.course === 'uvm').length})`],
                    ['soc', `SoC 系統設計 (${items.filter(i => i.course === 'soc').length})`],
                ].map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        className={`btn ${courseFilter === value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setCourseFilter(value)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <section className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
                    <BookOpen size={40} color="var(--color-accent-cyan)" style={{ marginBottom: '12px' }} />
                    <h2 style={{ marginBottom: '8px' }}>目前沒有待複習錯題</h2>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                        完成任一章節測驗後，答錯的題目會自動出現在這裡供針對性複習。
                    </p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {svChapters?.[0] && (
                            <Link to={`/sv/${svChapters[0].id}`} className="btn btn-primary">
                                練習 SystemVerilog <ArrowRight size={15} />
                            </Link>
                        )}
                        {uvmChapters?.[0] && (
                            <Link to={`/uvm/${uvmChapters[0].id}`} className="btn btn-secondary">
                                練習 UVM <ArrowRight size={15} />
                            </Link>
                        )}
                        {socChapters?.[0] && (
                            <Link to={`/soc/${socChapters[0].id}`} className="btn btn-secondary">
                                練習 SoC 系統設計 <ArrowRight size={15} />
                            </Link>
                        )}
                    </div>
                </section>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {filtered.map(item => {
                        const chosen = selectedMap[item.key];
                        const checked = Boolean(checkedMap[item.key]);
                        const isCorrect = checked && chosen === item.question.answer;
                        return (
                            <section key={item.key} className="card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                    <span className={`chapter-tag ${item.course}`} style={{ margin: 0 }}>
                                        {item.courseLabel} · Ch{item.chapterNum} · {item.chapterTitle}
                                    </span>
                                    <Link to={`/${item.course}/${item.chapterId}`} style={{ fontSize: '0.82rem', color: 'var(--color-accent-cyan)' }}>
                                        回原章節複習 →
                                    </Link>
                                </div>

                                <div className="quiz-question-text" style={{ marginBottom: '12px' }}>
                                    Q{item.qIdx + 1}. {renderInlineRichText(item.question.question)}
                                </div>

                                <div className="quiz-options">
                                    {item.question.options.map((opt, optIdx) => {
                                        let cls = 'quiz-option';
                                        if (checked) {
                                            if (optIdx === item.question.answer) cls += ' correct';
                                            else if (chosen === optIdx) cls += ' incorrect';
                                        } else if (chosen === optIdx) {
                                            cls += ' selected';
                                        }
                                        return (
                                            <button
                                                key={optIdx}
                                                type="button"
                                                className={cls}
                                                disabled={checked}
                                                onClick={() => handlePick(item.key, optIdx)}
                                            >
                                                <span className="option-letter">{LETTERS[optIdx]}</span>
                                                <span>{renderInlineRichText(opt)}</span>
                                                {checked && optIdx === item.question.answer && <CheckCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-cyan)' }} />}
                                                {checked && chosen === optIdx && optIdx !== item.question.answer && <XCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-pink)' }} />}
                                            </button>
                                        );
                                    })}
                                </div>

                                {checked && item.question.explanation && (
                                    <div className="quiz-explanation" style={{ marginTop: '12px' }}>
                                        💡 {renderInlineRichText(item.question.explanation)}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
                                    {!checked ? (
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            disabled={chosen === undefined}
                                            onClick={() => handleCheck(item.key)}
                                        >
                                            核對答案
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={() => handleResolve(item.chapterId, item.qIdx, item.key)}
                                            >
                                                {isCorrect ? '✓ 已答對，移出錯題本' : '我已理解，移出錯題本'}
                                            </button>
                                            {!isCorrect && (
                                                <button type="button" className="btn btn-secondary" onClick={() => handleRetry(item.key)}>
                                                    再試一次
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
