import { useState } from 'react';
import { HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import { renderInlineRichText } from '../utils/inlineRichText';

export default function Quiz({ questions, onComplete }) {
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [instantMode, setInstantMode] = useState(false);

    const handleSelect = (qIdx, optIdx) => {
        if (submitted) return;
        if (instantMode && answers[qIdx] !== undefined) return;
        setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
    };

    const handleSubmit = () => {
        setSubmitted(true);
        if (onComplete) {
            const wrongIndices = [];
            const score = questions.reduce((acc, q, i) => {
                if (answers[i] === q.answer) return acc + 1;
                wrongIndices.push(i);
                return acc;
            }, 0);
            onComplete(score, questions.length, wrongIndices);
        }
    };

    const handleReset = () => {
        setAnswers({});
        setSubmitted(false);
    };

    const answeredCount = Object.keys(answers).length;
    const score = submitted
        ? questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)
        : 0;

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    return (
        <div className="quiz-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                <div className="quiz-title" style={{ margin: 0 }}>
                    <HelpCircle size={20} className="icon" />
                    章節測驗
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                        （已作答 {answeredCount} / {questions.length}）
                    </span>
                </div>
                <div className="quiz-mode-toggle" role="group" aria-label="測驗解析模式">
                    <button
                        type="button"
                        className={`quiz-mode-btn ${!instantMode ? 'active' : ''}`}
                        onClick={() => setInstantMode(false)}
                    >
                        交卷統一批改
                    </button>
                    <button
                        type="button"
                        className={`quiz-mode-btn ${instantMode ? 'active' : ''}`}
                        onClick={() => setInstantMode(true)}
                    >
                        逐題即時解析
                    </button>
                </div>
            </div>

            {questions.map((q, qIdx) => {
                const isRevealed = submitted || (instantMode && answers[qIdx] !== undefined);
                return (
                    <div key={qIdx} className="quiz-question">
                        <div className="quiz-question-text">
                            {qIdx + 1}. {renderInlineRichText(q.question)}
                        </div>
                        <div className="quiz-options">
                            {q.options.map((opt, optIdx) => {
                                let cls = 'quiz-option';
                                if (isRevealed) {
                                    if (optIdx === q.answer) cls += ' correct';
                                    else if (answers[qIdx] === optIdx) cls += ' incorrect';
                                } else if (answers[qIdx] === optIdx) {
                                    cls += ' selected';
                                }
                                return (
                                    <button key={optIdx} type="button" className={cls}
                                        aria-pressed={!isRevealed && answers[qIdx] === optIdx}
                                        disabled={isRevealed} onClick={() => handleSelect(qIdx, optIdx)}>
                                        <span className="option-letter">{letters[optIdx]}</span>
                                        <span>{renderInlineRichText(opt)}</span>
                                        {isRevealed && optIdx === q.answer && <CheckCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-cyan)' }} />}
                                        {isRevealed && answers[qIdx] === optIdx && optIdx !== q.answer && <XCircle size={16} style={{ marginLeft: 'auto', color: 'var(--color-accent-pink)' }} />}
                                    </button>
                                );
                            })}
                        </div>
                        {isRevealed && q.explanation && (
                            <div className="quiz-explanation">
                                💡 {renderInlineRichText(q.explanation)}
                            </div>
                        )}
                    </div>
                );
            })}

            {!submitted ? (
                <button className="btn btn-primary" style={{ marginTop: '16px', width: '100%' }} onClick={handleSubmit}
                    disabled={answeredCount < questions.length}>
                    {answeredCount < questions.length
                        ? `尚有 ${questions.length - answeredCount} 題未作答`
                        : '提交答案並紀錄成績'}
                </button>
            ) : (
                <div className="quiz-score">
                    <div>
                        <div className="score-value">{score}/{questions.length}</div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                            {score === questions.length ? '🎉 全部正確！' : score >= questions.length * 0.6 ? '👍 不錯！繼續加油' : '📖 建議複習本章內容'}
                        </div>
                    </div>
                    <button className="btn btn-secondary" onClick={handleReset}>重新作答</button>
                </div>
            )}
        </div>
    );
}
