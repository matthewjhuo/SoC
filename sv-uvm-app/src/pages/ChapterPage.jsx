import { useParams, Link, useNavigate } from 'react-router-dom';
import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, Home, Star, List, PanelLeftClose, PanelLeftOpen, Columns2, Highlighter, Trash2, Terminal } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import Quiz from '../components/Quiz';
import MermaidChart from '../components/MermaidChart';
import PaywallBanner from '../components/PaywallBanner';
const BeginnerZeroInstallLab = lazy(() => import('../components/BeginnerZeroInstallLab'));
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { foundationChapters as getFoundationChapters } from '../data/foundationChapters';
import { readLearningProgress, recordLastVisitedChapter, recordQuizAttempt, setChapterCompleted, setChapterNote, toggleChapterBookmark } from '../utils/learningProgress';
import { canAccessChapter, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';
import { renderInlineRichText } from '../utils/inlineRichText';
import {
    readReadingPrefs,
    updateReadingPrefs,
    READING_PREFS_EVENT,
    readChapterHighlights,
    addChapterHighlight,
    removeChapterHighlight,
} from '../utils/readingPreferences';

export default function ChapterPage({ type }) {
    const { chapterId } = useParams();
    const navigate = useNavigate();
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [noteDraft, setNoteDraft] = useState(() => readLearningProgress().notes?.[chapterId] || '');
    const [noteStatus, setNoteStatus] = useState('');
    const [storageError, setStorageError] = useState('');
    const [readPercent, setReadPercent] = useState(0);
    const [readingPrefs, setReadingPrefs] = useState(() => readReadingPrefs());
    const [activeSectionId, setActiveSectionId] = useState('chapter-sec-0');
    const [highlights, setHighlights] = useState(() => readChapterHighlights(chapterId));
    const [selectedSnippet, setSelectedSnippet] = useState('');
    const contentRef = useRef(null);
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const foundationChapters = getFoundationChapters();

    let chapters = type === 'foundation'
        ? foundationChapters
        : (type === 'sv' ? svChapters : (type === 'uvm' ? uvmChapters : socChapters));

    let chapter = chapters.find(c => c.id === chapterId);
    const chapterIdx = chapters.findIndex(c => c.id === chapterId);
    const prevCh = chapterIdx > 0 ? chapters[chapterIdx - 1] : null;
    const nextCh = chapterIdx < chapters.length - 1 ? chapters[chapterIdx + 1] : null;

    useEffect(() => {
        const latest = readLearningProgress();
        setProgress(latest);
        setEntitlement(readEntitlement());
        setNoteDraft(latest.notes?.[chapterId] || '');
        setNoteStatus('');
        setStorageError('');
        setReadPercent(0);
        setHighlights(readChapterHighlights(chapterId));
        setSelectedSnippet('');
        setActiveSectionId('chapter-sec-0');
        window.scrollTo(0, 0);
        if (chapter) {
            recordLastVisitedChapter(undefined, { course: type, chapterId: chapter.id, title: chapter.title });
        }
    }, [chapterId, type]);

    useEffect(() => {
        const onPrefs = e => setReadingPrefs(e?.detail || readReadingPrefs());
        window.addEventListener(READING_PREFS_EVENT, onPrefs);
        return () => window.removeEventListener(READING_PREFS_EVENT, onPrefs);
    }, []);

    useEffect(() => {
        const onScroll = () => {
            const doc = document.documentElement;
            const scrollable = doc.scrollHeight - window.innerHeight;
            if (scrollable <= 0) {
                setReadPercent(0);
                return;
            }
            setReadPercent(Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100))));
            const sections = document.querySelectorAll('.chapter-content > section[id], #chapter-quiz, #chapter-notes');
            let current = 'chapter-sec-0';
            for (const el of sections) {
                const rect = el.getBoundingClientRect();
                if (rect.top <= 160) current = el.id;
            }
            setActiveSectionId(current);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [chapterId]);

    const handleSelectionCapture = () => {
        const sel = window.getSelection?.();
        const text = sel ? String(sel.toString() || '').trim() : '';
        if (text.length >= 4 && text.length <= 400 && contentRef.current?.contains(sel.anchorNode)) {
            setSelectedSnippet(text);
        } else {
            setSelectedSnippet('');
        }
    };

    const handleSaveHighlight = () => {
        if (!selectedSnippet) return;
        const nextList = addChapterHighlight(chapterId, selectedSnippet);
        setHighlights(nextList);
        const appended = noteDraft.trim() ? `${noteDraft.trim()}\n• 「${selectedSnippet}」` : `• 「${selectedSnippet}」`;
        setNoteDraft(appended);
        const res = setChapterNote(undefined, chapterId, appended);
        if (res.saved) {
            setProgress(res.progress);
            setNoteStatus('✓ 已標記重點並同步加入本章個人筆記');
        }
        setSelectedSnippet('');
        window.getSelection?.()?.removeAllRanges?.();
    };

    const handleDeleteHighlight = id => {
        setHighlights(removeChapterHighlight(chapterId, id));
    };

    const setPref = patch => setReadingPrefs(updateReadingPrefs(patch));

    useEffect(() => {
        const onKeyDown = e => {
            if (!e.altKey || e.ctrlKey || e.metaKey) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.key === 'ArrowLeft' && prevCh) {
                e.preventDefault();
                navigate(`/${type}/${prevCh.id}`);
            } else if (e.key === 'ArrowRight' && nextCh) {
                e.preventDefault();
                navigate(`/${type}/${nextCh.id}`);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [type, prevCh, nextCh, navigate]);

    useEffect(() => {
        const refreshEntitlement = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
        window.addEventListener('storage', refreshEntitlement);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
            window.removeEventListener('storage', refreshEntitlement);
        };
    }, []);

    if (!chapters.length) return <Link to="/" className="btn btn-secondary">查看可用課程</Link>;

    const toggleComplete = () => {
        const result = setChapterCompleted(undefined, chapterId, !progress.completed[chapterId]);
        if (result.saved) setProgress(result.progress);
        setStorageError(result.saved ? '' : '無法儲存閱讀進度，請檢查此裝置的網站儲存空間。');
    };

    const toggleBookmark = () => {
        const result = toggleChapterBookmark(undefined, chapterId);
        if (result.saved) setProgress(result.progress);
        setStorageError(result.saved ? '' : '無法儲存書籤，請檢查此裝置的網站儲存空間。');
    };

    const handleSaveNote = () => {
        const result = setChapterNote(undefined, chapterId, noteDraft);
        if (result.saved) {
            setProgress(result.progress);
            setNoteStatus(noteDraft.trim() ? '✓ 筆記已儲存至本機（可於隱私頁匯出備份）' : '已清除本章筆記');
        } else {
            setStorageError('無法儲存個人筆記，請檢查此裝置的網站儲存空間。');
        }
    };

    const handleQuizComplete = (score, total, wrongIndices) => {
        const result = recordQuizAttempt(undefined, chapterId, score, total, Date.now(), wrongIndices);
        if (result.saved) setProgress(result.progress);
        setStorageError(result.saved ? '' : '測驗成績尚未儲存；請檢查此裝置的網站儲存空間。');
    };

    if (!chapter) {
        return (
            <div className="chapter-page" style={{ textAlign: 'center', paddingTop: '100px' }}>
                <h2>📭 章節不存在</h2>
                <p style={{ color: 'var(--color-text-secondary)', margin: '16px 0' }}>找不到指定的章節。</p>
                <Link to="/" className="btn btn-primary">返回首頁</Link>
            </div>
        );
    }

    const isFoundation = type === 'foundation';
    const isSV = type === 'sv';
    const isUVM = type === 'uvm';
    const isSOC = type === 'soc';
    const supplementary = chapter.sections.filter(sec => sec.code && sec.exampleRole !== 'primary');
    const collapseReferences = supplementary.length >= 5;
    const visibleSections = collapseReferences
        ? chapter.sections.filter(sec => !supplementary.includes(sec))
        : chapter.sections;
    const primaryLabSection = chapter.sections.find(sec => sec.code && sec.exampleRole === 'primary')
        || chapter.sections.find(sec => sec.code);
    const quizRecord = progress.quizzes[chapterId];
    const hasAccess = canAccessChapter(type, chapterIdx, entitlement);

    return (
        <div
            className={`chapter-shell ${readingPrefs.splitLab ? 'has-split-lab' : ''}`}
            style={{
                '--reading-font-size': `${readingPrefs.fontSize}px`,
                '--reading-line-height': readingPrefs.lineHeight,
            }}
        >
        <div className="chapter-page animate-in">
            <div className="chapter-reading-progress" aria-hidden="true">
                <div className="chapter-reading-progress-fill" style={{ width: `${readPercent}%` }} />
            </div>

            {/* M5-02 Immersive Reading Toolbar */}
            <div className="reading-toolbar" role="toolbar" aria-label="沉浸式閱讀控制列">
                <div className="reading-toolbar-group">
                    <button
                        type="button"
                        className={`reading-tool-btn ${readingPrefs.focusMode ? 'active' : ''}`}
                        onClick={() => setPref({ focusMode: !readingPrefs.focusMode })}
                        data-testid="toggle-focus-mode-btn"
                        title="一鍵隱藏/顯示側邊欄（專注閱讀）"
                    >
                        {readingPrefs.focusMode ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
                        <span>{readingPrefs.focusMode ? '顯示側邊欄' : '專注模式'}</span>
                    </button>
                    <button
                        type="button"
                        className={`reading-tool-btn ${readingPrefs.splitLab ? 'active' : ''}`}
                        onClick={() => setPref({ splitLab: !readingPrefs.splitLab })}
                        data-testid="toggle-split-lab-btn"
                        title="教材與實驗程式碼左右分割對照"
                    >
                        <Columns2 size={14} />
                        <span>分割 Lab</span>
                    </button>
                </div>
                <div className="reading-toolbar-group">
                    <span className="reading-tool-label">字級</span>
                    <button
                        type="button"
                        className="reading-tool-btn"
                        aria-label="縮小字體"
                        onClick={() => setPref({ fontSize: readingPrefs.fontSize - 1 })}
                    >A-</button>
                    <span className="reading-tool-value" data-testid="reading-font-size">{readingPrefs.fontSize}px</span>
                    <button
                        type="button"
                        className="reading-tool-btn"
                        aria-label="放大字體"
                        onClick={() => setPref({ fontSize: readingPrefs.fontSize + 1 })}
                    >A+</button>
                    <span className="reading-tool-divider" />
                    <span className="reading-tool-label">行距</span>
                    {[1.6, 1.75, 1.95].map(lh => (
                        <button
                            key={lh}
                            type="button"
                            className={`reading-tool-btn ${Math.abs(readingPrefs.lineHeight - lh) < 0.05 ? 'active' : ''}`}
                            onClick={() => setPref({ lineHeight: lh })}
                        >{lh}</button>
                    ))}
                    <span className="reading-progress-pill" title="本章閱讀進度">{readPercent}%</span>
                </div>
            </div>

            {selectedSnippet && (
                <div className="highlight-capture-bar" role="status">
                    <span className="highlight-capture-preview">
                        <Highlighter size={14} /> 已選取：「{selectedSnippet.slice(0, 48)}{selectedSnippet.length > 48 ? '…' : ''}」
                    </span>
                    <button type="button" className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.78rem' }} onClick={handleSaveHighlight} data-testid="save-highlight-btn">
                        標記重點並加入筆記
                    </button>
                </div>
            )}
            {/* Breadcrumb */}
            <div className="chapter-breadcrumb">
                <Link to="/"><Home size={14} /></Link>
                <span>{isFoundation ? 'Chapter 0 Foundation' : (isSV ? 'SystemVerilog' : (isUVM ? 'UVM' : 'SoC Design'))}</span>
                <ChevronRight size={14} />
                <span style={{ color: 'var(--color-text-primary)' }}>Ch{chapter.num}</span>
            </div>

            {/* Tag + Title */}
            <div className={`chapter-tag ${isFoundation ? 'soc' : type}`}>
                {isFoundation ? `🌱 Chapter 0: ${chapter.group || '數位與 EDA 入門'}` :
                    isSV ? `📘 SV: ${chapter.group || '核心知識'}` :
                    isUVM ? `🏗️ UVM: ${chapter.group || '框架結構'}` :
                        `⚡ SoC: ${chapter.group || '系統設計'}`} · 第 {chapter.num} 章
            </div>
            {Array.isArray(chapter.learningObjectives) && chapter.learningObjectives.length > 0 && (
                <div className="card" style={{ padding: '14px 16px', marginBottom: '16px', borderColor: 'rgba(0, 212, 255, 0.25)', background: 'rgba(0, 212, 255, 0.04)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>
                        <span>🎯 本章學習目標（Learning Objectives）</span>
                        <span>
                            預估時長：{chapter.estimatedMinutes || 35} 分鐘 · 先修：{chapter.prerequisites?.length ? chapter.prerequisites.join(', ') : '無（零基礎起點）'}
                        </span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                        {chapter.learningObjectives.map((obj, idx) => <li key={idx}>{obj}</li>)}
                    </ul>
                    {chapter.masteryCriteria?.summary && (
                        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--color-border)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            <strong style={{ color: 'var(--color-accent-green)' }}>精通標準（Mastery Criteria）：</strong>
                            {chapter.masteryCriteria.summary}
                        </div>
                    )}
                </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <h1 style={{ margin: 0 }}>{chapter.title}</h1>
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={toggleBookmark}
                    aria-pressed={Boolean(progress.bookmarks?.[chapterId])}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        borderColor: progress.bookmarks?.[chapterId] ? 'rgba(255, 214, 10, 0.5)' : undefined,
                        color: progress.bookmarks?.[chapterId] ? 'var(--color-accent-yellow)' : undefined,
                    }}
                >
                    <Star size={15} fill={progress.bookmarks?.[chapterId] ? 'currentColor' : 'none'} />
                    {progress.bookmarks?.[chapterId] ? '已收藏' : '收藏本章'}
                </button>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', marginBottom: '32px' }}>{renderInlineRichText(chapter.desc)}</p>
            {chapter.editorialStatus === 'pending-originality-review' && <p className="editorial-review-notice" role="status">
                本章已移除舊版擷取的補充教材，改以獨立實驗編排；文字、圖解與題目仍待逐章編輯及來源審核，尚不能視為商業授權已完成。
            </p>}

            {/* Content */}
            {hasAccess ? (
                <>
                    {visibleSections.length >= 2 && (
                        <nav className="chapter-toc" aria-label="本章單元快速目錄">
                            <div className="chapter-toc-header">
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <List size={14} /> 本章目錄（{visibleSections.length} 單元）
                                </span>
                                <span style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>快捷鍵：Alt + ← / → 切換上下章</span>
                            </div>
                            <div className="chapter-toc-links">
                                {visibleSections.map((sec, idx) => (
                                    <a key={`toc-${idx}`} href={`#chapter-sec-${idx}`} className="chapter-toc-link">
                                        {idx + 1}. {renderInlineRichText(sec.title)}
                                    </a>
                                ))}
                                {chapter.quiz?.length > 0 && (
                                    <a href="#chapter-quiz" className="chapter-toc-link accent">章節測驗 ({chapter.quiz.length})</a>
                                )}
                                <a href="#chapter-notes" className="chapter-toc-link">個人筆記</a>
                            </div>
                        </nav>
                    )}

                    <div className="chapter-content" ref={contentRef} onMouseUp={handleSelectionCapture}>
                        {isFoundation && chapter.id === 'fnd-ch1' && (
                            <Suspense fallback={null}>
                                <BeginnerZeroInstallLab />
                            </Suspense>
                        )}
                        {visibleSections.map((sec, idx) => <ChapterSection key={`${chapter.id}-${idx}`} sec={sec} courseType={type} anchorId={`chapter-sec-${idx}`} />)}
                        {collapseReferences && <details className="reference-examples">
                            <summary>補充語法片段與參考輸出（{supplementary.length} 則）<span>點擊展開</span></summary>
                            <p>以下片段用於觀察語法或對照教材輸出；未列入獨立範例的模擬通過數。</p>
                            {supplementary.map((sec, idx) => <ChapterSection key={`${chapter.id}-ref-${idx}`} sec={sec} courseType={type} />)}
                        </details>}
                    </div>

                    {/* Quiz */}
                    {chapter.quiz && chapter.quiz.length > 0 && <div id="chapter-quiz">
                        {quizRecord && <div className="quiz-history" aria-label="本章測驗紀錄">
                            首次 {quizRecord.first.score}/{quizRecord.first.total} · 最近 {quizRecord.latest.score}/{quizRecord.latest.total} · 最佳 {quizRecord.best.score}/{quizRecord.best.total} · 共 {quizRecord.attempts} 次
                        </div>}
                        <Quiz key={`${type}:${chapterId}`} questions={chapter.quiz} onComplete={handleQuizComplete} />
                    </div>}
                </>
            ) : (
                <>
                    <section className="card" style={{ marginBottom: '20px' }} aria-label="本章內容大綱預覽">
                        <h2 style={{ fontSize: '1.1rem', marginBottom: '10px' }}>📑 本章節大綱預覽（共 {chapter.sections.length} 個主題 · {chapter.quiz?.length || 0} 題隨堂測驗）</h2>
                        <ol style={{ paddingLeft: '20px', color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>
                            {chapter.sections.map((sec, idx) => (
                                <li key={`${chapter.id}-preview-${idx}`}>{sec.title}</li>
                            ))}
                        </ol>
                    </section>
                    <PaywallBanner
                        title={`解鎖完整章節：${chapter.title}`}
                        description="免費版已完整開放零基礎入門 12 章、SystemVerilog 前 12 章、UVM 前 10 章與 SoC 前 4 章。升級 Pro 即可離線閱讀全部 287 章完整範例、互動圖解與 1,530 題測驗。"
                        highlights={[
                            `本章包含 ${chapter.sections.length} 個核心單元與 ${chapter.quiz?.length || 0} 道實戰測驗`,
                            '解鎖後同步開放 12 組協議波型 Bug 注入、UVM RAL 模擬器、IP 協議學院與 ADV 3.0 Agentic DV 實驗室',
                        ]}
                        onUnlocked={setEntitlement}
                    />
                </>
            )}

            {storageError && <p role="alert" className="storage-error">{storageError}</p>}

            {/* Personal Engineering Notes & Text Highlights */}
            <section id="chapter-notes" className="card" style={{ marginTop: '24px' }} aria-label="本章個人工程筆記與重點標記">
                {highlights.length > 0 && (
                    <div className="chapter-highlights-box" style={{ marginBottom: '14px' }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--color-accent-yellow)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Highlighter size={14} /> 本章已標記重點（{highlights.length}）
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {highlights.map(hl => (
                                <div key={hl.id} className="chapter-highlight-item">
                                    <span>「{hl.text}」</span>
                                    <button type="button" onClick={() => handleDeleteHighlight(hl.id)} aria-label="移除重點標記" className="highlight-del-btn">
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <details open={Boolean(progress.notes?.[chapterId] || highlights.length > 0)}>
                    <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.96rem' }}>
                        📝 本章個人工程筆記 {progress.notes?.[chapterId] ? '（已有紀錄）' : '（點擊展開記錄心得或面試重點）'}
                    </summary>
                    <textarea
                        value={noteDraft}
                        onChange={e => { setNoteDraft(e.target.value); setNoteStatus(''); }}
                        rows={4}
                        maxLength={4000}
                        placeholder="記錄本章重點、工作中踩過的坑、或面試回答草稿..."
                        style={{
                            width: '100%',
                            marginTop: '12px',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-border)',
                            background: 'var(--color-bg-tertiary)',
                            color: 'var(--color-text-primary)',
                            fontFamily: 'var(--font-sans)',
                            fontSize: '0.88rem',
                            lineHeight: 1.6,
                            resize: 'vertical',
                        }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
                        <span style={{ fontSize: '0.78rem', color: noteStatus ? 'var(--color-accent-cyan)' : 'var(--color-text-muted)' }}>
                            {noteStatus || `${noteDraft.length} / 4000 字`}
                        </span>
                        <button type="button" className="btn btn-secondary" onClick={handleSaveNote} style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
                            儲存筆記
                        </button>
                    </div>
                </details>
            </section>

            {/* Mark Complete */}
            <div style={{ textAlign: 'center', margin: '32px 0' }}>
                <button className={`chapter-complete-btn ${progress.completed[chapterId] ? 'completed' : ''}`} onClick={toggleComplete}>
                    <CheckCircle size={18} />
                    {progress.completed[chapterId] ? '已標記閱讀 ✓' : '標記為已閱讀'}
                </button>
            </div>

            {/* Nav */}
            <div className="chapter-nav">
                {prevCh ? (
                    <Link to={`/${type}/${prevCh.id}`} className="chapter-nav-btn">
                        <ChevronLeft size={16} /> 上一章：{prevCh.title}
                    </Link>
                ) : <div />}
                {nextCh ? (
                    <Link to={`/${type}/${nextCh.id}`} className="chapter-nav-btn">
                        下一章：{nextCh.title} <ChevronRight size={16} />
                    </Link>
                ) : (
                    type === 'sv' && uvmChapters.length ? (
                        <Link to={`/uvm/${uvmChapters[0].id}`} className="chapter-nav-btn" style={{ borderColor: 'var(--color-accent-purple)', color: 'var(--color-accent-purple)' }}>
                            進入 UVM 課程 <ChevronRight size={16} />
                        </Link>
                    ) : type === 'uvm' && socChapters.length ? (
                        <Link to={`/soc/${socChapters[0].id}`} className="chapter-nav-btn">進入 SoC 系統設計 <ChevronRight size={16} /></Link>
                    ) : (
                        <Link to="/soc-spi-project" className="chapter-nav-btn">進入整合實戰專案 <ChevronRight size={16} /></Link>
                    )
                )}
            </div>
        </div>

        {/* M5-02 Floating Right-Side ScrollSpy TOC (Desktop) */}
        {hasAccess && !readingPrefs.splitLab && visibleSections.length >= 2 && (
            <aside className="chapter-floating-toc" aria-label="右側浮動章節目錄">
                <div className="floating-toc-title">
                    <List size={13} /> 本章導覽 ({readPercent}%)
                </div>
                <nav className="floating-toc-list">
                    {visibleSections.map((sec, idx) => {
                        const secId = `chapter-sec-${idx}`;
                        return (
                            <a
                                key={secId}
                                href={`#${secId}`}
                                className={`floating-toc-item ${activeSectionId === secId ? 'active' : ''}`}
                            >
                                <span className="floating-toc-num">{idx + 1}.</span>
                                <span>{sec.title}</span>
                            </a>
                        );
                    })}
                    {chapter.quiz?.length > 0 && (
                        <a href="#chapter-quiz" className={`floating-toc-item ${activeSectionId === 'chapter-quiz' ? 'active' : ''}`}>
                            <span className="floating-toc-num">Q</span>
                            <span>隨堂測驗 ({chapter.quiz.length})</span>
                        </a>
                    )}
                    <a href="#chapter-notes" className={`floating-toc-item ${activeSectionId === 'chapter-notes' ? 'active' : ''}`}>
                        <span className="floating-toc-num">✎</span>
                        <span>重點與筆記</span>
                    </a>
                </nav>
            </aside>
        )}

        {/* M5-02 Split-Screen Lab Panel */}
        {hasAccess && readingPrefs.splitLab && (
            <aside className="chapter-split-lab" aria-label="教材與實驗左右分割面板" data-testid="chapter-split-lab-pane">
                <div className="split-lab-header">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.86rem' }}>
                        <Terminal size={15} color="var(--color-accent-cyan)" /> 實驗對照工作區
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                        <Link to="/playground" className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                            開啟完整 Playground
                        </Link>
                        <button type="button" className="reading-tool-btn" onClick={() => setPref({ splitLab: false })}>
                            關閉
                        </button>
                    </div>
                </div>
                <div className="split-lab-body">
                    {primaryLabSection ? (
                        <>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                                <strong>{primaryLabSection.title}</strong>
                            </div>
                            <CodeBlock
                                code={primaryLabSection.code}
                                lang={primaryLabSection.lang || 'verilog'}
                                title={primaryLabSection.title}
                                simulator={primaryLabSection.simulator}
                            />
                        </>
                    ) : (
                        <div className="card" style={{ padding: '16px', fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
                            本章為概念原理章節，無獨立 RTL 程式碼。你可以直接前往 <Link to="/playground" style={{ color: 'var(--color-accent-cyan)' }}>Verification Playground</Link> 或 <Link to="/fundamentals" style={{ color: 'var(--color-accent-cyan)' }}>零基礎互動原理實驗</Link> 動手練習。
                        </div>
                    )}
                </div>
            </aside>
        )}
        </div>
    );
}

function ChapterSection({ sec, courseType, anchorId }) {
    const isReferenceLog = /Simulation Log|模擬輸出紀錄/i.test(sec.title);
    const isPrimary = sec.exampleRole === 'primary';
    const isFullSv = sec.simulator === 'full-systemverilog';
    const expectedMatch = String(sec.content || '').match(/預期[：:]\s*([^。]+。?)/);
    const expectedOutput = expectedMatch ? expectedMatch[1].trim() : (isPrimary ? '印出 PASS 並以零錯誤結束' : '');

    const evidence = isPrimary
        ? isFullSv
            ? { label: 'L1 靜態語法檢查通過（pyslang）；尚未實際模擬：需完整 SystemVerilog／UVM 模擬器', kind: 'unverified' }
            : { label: 'L3 模擬驗證通過（Icarus Verilog 12.0 + pyslang 12.3.0）', kind: 'verified' }
        : sec.code
            ? isReferenceLog
                ? { label: 'L0 教材參考輸出：非本站執行結果', kind: 'reference' }
                : { label: 'L0 補充語法片段：未單獨模擬驗證', kind: 'reference' }
            : null;

    const verificationMeta = sec.code ? (
        isPrimary
            ? isFullSv
                ? {
                    level: 'L1',
                    levelLabel: '靜態語法／語意檢查',
                    tool: 'pyslang 12.3.0',
                    standard: courseType === 'uvm' ? 'IEEE 1800-2017 / IEEE 1800.2-2020' : 'IEEE 1800-2017',
                    expectedOutput,
                    limitations: `僅通過 L1 靜態解析，尚未於本機編譯或模擬（需支援 ${(sec.requiredFeatures || ['full-SV/UVM']).join(', ')} 之模擬器）`,
                }
                : {
                    level: 'L3',
                    levelLabel: '單模擬器回歸驗證',
                    tool: 'Icarus Verilog 12.0 + pyslang 12.3.0',
                    standard: 'IEEE 1800-2012 (-g2012) / IEEE 1800-2017',
                    expectedOutput,
                    limitations: '已完成單模擬器自檢 PASS 回歸；跨模擬器 L4 需於 Linux CI 搭配 Verilator 執行',
                }
            : {
                level: 'L0',
                levelLabel: isReferenceLog ? '參考輸出紀錄' : '補充參考片段',
                tool: '未單獨執行模擬',
                standard: sec.lang === 'c' ? 'ISO C (參考)' : 'IEEE 1800 (參考片段)',
                expectedOutput: '',
                limitations: '僅供語法對照與架構說明，未納入獨立編譯與模擬通過數',
            }
    ) : null;

    return <section id={anchorId}>
        <h2>{renderInlineRichText(sec.title)}</h2>
        {evidence && <p className={`example-status ${evidence.kind}`}>{evidence.label}</p>}
        {sec.content && sec.content.split('\n').map((p, i) => {
            if (p.trim().startsWith('```')) return null;
            if (p.trim().startsWith('- ')) return <li key={i} style={{ marginLeft: '16px' }}>{renderInlineRichText(p.replace(/^- /, ''))}</li>;
            return p.trim() ? <p key={i}>{renderInlineRichText(p)}</p> : null;
        })}
        {sec.table && <table className="info-table">
            <thead><tr>{sec.table.headers.map((h, i) => <th key={i}>{renderInlineRichText(h)}</th>)}</tr></thead>
            <tbody>{sec.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{renderInlineRichText(cell)}</td>)}</tr>)}</tbody>
        </table>}
        {sec.img && <div style={{ textAlign: 'center', margin: '2rem 0' }}>
            <img src={/^https?:\/\//.test(sec.img) ? sec.img : `${import.meta.env.BASE_URL}${sec.img.replace(/^\//, '')}`}
                alt={sec.title} style={{ maxWidth: '100%', borderRadius: '8px', border: '1px solid var(--color-border)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
        </div>}
        {sec.mermaid && <MermaidChart chart={sec.mermaid} title={sec.title} />}
        {sec.code && <CodeBlock code={sec.code} lang={sec.lang || 'verilog'} simulator={sec.simulator} verificationMeta={verificationMeta} />}
        {sec.companionCode && <CodeBlock code={sec.companionCode} lang="c" title={sec.companionName} verificationMeta={{
            level: 'L0',
            levelLabel: 'DPI-C 搭配檔案',
            tool: '未於本機編譯連結',
            standard: 'ISO C (DPI-C)',
            expectedOutput: '',
            limitations: '需搭配支援 DPI-C 之 SystemVerilog 模擬器與 C 編譯器共同編譯',
        }} />}
    </section>;
}
