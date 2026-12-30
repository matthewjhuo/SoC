import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, MessageSquare, Zap, ArrowRight, Terminal, Cpu, Monitor, Code, CheckSquare, Share2, Award, Activity, BookMarked, ShieldCheck, Crown, Search, PlayCircle, Network, Calculator, Flame } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { foundationChapters as getFoundationChapters } from '../data/foundationChapters';
import { getQuizMetrics, getStudyStreak, getWrongQuestionCount, PROGRESS_EVENT, readLearningProgress } from '../utils/learningProgress';
import { computeCompetencyRadar, computeStudyTracksProgress } from '../utils/learningAnalytics';
import { ENTITLEMENT_EVENT, isProActive, readEntitlement } from '../utils/entitlements';
import CompetencyRadar from '../components/CompetencyRadar';
import { OPEN_COMMAND_PALETTE_EVENT } from '../components/CommandPalette';
const OnboardingWizard = lazy(() => import('../components/OnboardingWizard'));

// Helper to get Icon
const getIcon = (iconName) => {
    const props = { size: 24 };
    switch (iconName) {
        case 'Terminal': return <Terminal {...props} />;
        case 'Cpu': return <Cpu {...props} />;
        case 'Monitor': return <Monitor {...props} />;
        case 'Code': return <Code {...props} />;
        case 'CheckSquare': return <CheckSquare {...props} />;
        case 'Share2': return <Share2 {...props} />;
        default: return null;
    }
};

export default function HomePage() {
    const foundationChapters = getFoundationChapters();
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [entitlement, setEntitlement] = useState(() => readEntitlement());

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        const refreshEntitlement = () => setEntitlement(readEntitlement());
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
    const proActive = isProActive(entitlement);

    if (!svChapters?.length || !uvmChapters?.length || !socChapters?.length) {
        return (
            <div style={{ textAlign: 'center', padding: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div className="card-glow-cyan" style={{ padding: '24px', borderRadius: '50%', display: 'inline-block' }}>
                    <Zap size={48} color="var(--color-accent-cyan)" />
                </div>
                <h2>目前可用的課程</h2>
                {[[svChapters, 'sv', 'SystemVerilog'], [uvmChapters, 'uvm', 'UVM'], [socChapters, 'soc', 'SoC']].map(
                    ([list, route, title]) => list.length > 0 && <Link key={route} className="btn btn-primary" to={'/' + route + '/' + list[0].id}>{title}</Link>
                )}
            </div>
        );
    }

    const fndDone = foundationChapters.filter(c => progress.completed[c.id]).length;
    const svDone = svChapters.filter(c => progress.completed[c.id]).length;
    const uvmDone = uvmChapters.filter(c => progress.completed[c.id]).length;
    const socDone = socChapters.filter(c => progress.completed[c.id]).length;
    const allChapters = [...foundationChapters, ...svChapters, ...uvmChapters, ...socChapters];
    const totalDone = fndDone + svDone + uvmDone + socDone;
    const totalChapters = allChapters.length;
    const totalQuizCount = allChapters.reduce((sum, ch) => sum + (ch.quiz?.length || 0), 0);
    const quizMetrics = getQuizMetrics(allChapters, progress);
    const wrongCount = getWrongQuestionCount(progress);
    const streak = getStudyStreak(progress);
    const bookmarkedChapters = [
        ...svChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'sv', label: 'SV' })),
        ...uvmChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'uvm', label: 'UVM' })),
        ...socChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'soc', label: 'SoC' })),
    ];
    const latestExam = progress.examHistory?.[0] || null;
    const noteCount = Object.keys(progress.notes || {}).length;
    const bugHuntCount = Object.keys(progress.bugHuntSolved || {}).length;
    const lastVisited = progress.lastVisited || null;
    const studyTracks = computeStudyTracksProgress(progress, { svChapters, uvmChapters, socChapters });
    const radar = computeCompetencyRadar(progress, { svChapters, uvmChapters, socChapters });

    return (
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
            {/* Hero — Crisp Brand Identity & Focused Learning Direction (M5-03) */}
            <section className="hero-section animate-in" style={{ paddingBottom: '24px' }}>
                <div className="brand-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-accent-cyan)', background: 'rgba(6, 214, 160, 0.1)', border: '1px solid rgba(6, 214, 160, 0.28)', marginBottom: '14px' }}>
                    <Cpu size={13} /> SoC DV Academy · {totalChapters} 章系統課程 · {totalQuizCount.toLocaleString()} 題實戰測驗
                </div>
                <h1 className="hero-title">
                    掌握 <span className="gradient-text">SystemVerilog</span><br />
                    &amp; <span className="gradient-text-accent">UVM</span> 晶片驗證實戰
                </h1>
                <p className="hero-desc" style={{ marginBottom: '26px' }}>
                    從零基礎數位邏輯、SystemVerilog、UVM 驗證環境到 SoC 整合專案，100% 離線可用且具備真實模擬與評量證據。
                </p>

                {/* M5-03 Priority 3-Card Focus Hub: Continue Learning / Today's Mission / Progress & Competency */}
                <div className="home-focus-grid" data-testid="home-focus-cards">
                    {/* Card 1: Continue Learning */}
                    <div className="card card-glow-cyan home-focus-card">
                        <div className="home-focus-kicker" style={{ color: 'var(--color-accent-cyan)' }}>
                            <PlayCircle size={14} /> 01 · 繼續學習
                        </div>
                        <h2 className="home-focus-title">
                            {lastVisited ? lastVisited.title : '從零基礎 Chapter 0 起步'}
                        </h2>
                        <p className="home-focus-desc">
                            {lastVisited
                                ? '回到上次停下的章節，無縫延續你的閱讀進度與隨堂測驗。'
                                : '首次造訪建議從 Chapter 0 第 1 章認識晶片設計與驗證流程，或直接開始 SystemVerilog。'}
                        </p>
                        <div className="home-focus-actions">
                            {lastVisited ? (
                                <Link to={`/${lastVisited.course}/${lastVisited.chapterId}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                    <PlayCircle size={16} /> 繼續上次章節
                                </Link>
                            ) : (
                                <Link to={foundationChapters[0] ? `/foundation/${foundationChapters[0].id}` : `/sv/${svChapters[0].id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                    開始第一堂課 <ArrowRight size={16} />
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Card 2: Today's Learning Mission */}
                    <div className="card card-glow-purple home-focus-card">
                        <div className="home-focus-kicker" style={{ color: 'var(--color-accent-purple)' }}>
                            <Flame size={14} /> 02 · 今天的學習任務
                        </div>
                        <h2 className="home-focus-title">
                            每日 5 題挑戰 · 連續 {streak.currentStreak} 天
                        </h2>
                        <p className="home-focus-desc">
                            {wrongCount > 0
                                ? `目前有 ${wrongCount} 題待複習錯題，建議先清空錯題再進 Playground 寫 RTL/TB。`
                                : '透過每日 5 題保持語法手感，或前往 Verification Playground 動手驗證 6 大專案。'}
                        </p>
                        <div className="home-focus-actions" style={{ display: 'flex', gap: '8px' }}>
                            <Link to="/daily-challenge" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                                <Flame size={15} /> 每日挑戰
                            </Link>
                            <Link to="/playground" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                                <Terminal size={15} /> Playground
                            </Link>
                        </div>
                    </div>

                    {/* Card 3: Current Progress & Competency */}
                    <div className="card home-focus-card" style={{ borderColor: 'rgba(76, 201, 240, 0.28)' }}>
                        <div className="home-focus-kicker" style={{ color: 'var(--color-accent-blue)' }}>
                            <Activity size={14} /> 03 · 目前能力與進度
                        </div>
                        <h2 className="home-focus-title">
                            已閱讀 {totalDone}/{totalChapters} 章（{Math.round((totalDone / totalChapters) * 100)}%）
                        </h2>
                        <p className="home-focus-desc">
                            測驗最近平均：{quizMetrics.latest === null ? '尚未作答' : `${quizMetrics.latest}%`} · 嚴格分離閱讀進度與實作驗證能力。
                        </p>
                        <div className="home-focus-actions" style={{ display: 'flex', gap: '8px' }}>
                            <Link to="/dashboard" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                                <Activity size={15} /> 學習儀表板
                            </Link>
                            <Link to="/portfolio" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                                <Award size={15} /> 能力矩陣
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Secondary Discovery Strip (Moved cleanly below the 3 primary actions) */}
                <div className="home-secondary-strip" aria-label="其他快速入口">
                    <Link to="/diagnostic" className="btn btn-secondary">
                        <Award size={15} /> 20 題程度診斷
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))}
                        className="btn btn-secondary"
                    >
                        <Search size={15} /> 全站快搜 (⌘K)
                    </button>
                    <Link to="/fundamentals" className="btn btn-secondary">
                        <Cpu size={15} /> 零基礎互動原理
                    </Link>
                    <Link to="/pro" className="btn btn-secondary" style={{ borderColor: 'rgba(255, 214, 10, 0.35)', color: 'var(--color-accent-yellow)' }}>
                        <Crown size={15} /> {proActive ? 'Pro 會員中心' : '探索 Pro 方案'}
                    </Link>
                </div>
            </section>

            <Suspense fallback={null}>
                <OnboardingWizard />
            </Suspense>

            {/* Stats (Responsive 4-column) */}
            <section className="animate-in animate-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '48px' }}>
                <div className="card stat-card card-glow-cyan">
                    <div className="stat-value gradient-cyan">{svDone}/{svChapters.length}</div>
                    <div className="stat-label">SystemVerilog 閱讀進度</div>
                    <div className="progress-bar" style={{ marginTop: '12px' }}>
                        <div className="progress-fill" style={{ width: `${(svDone / svChapters.length) * 100}%` }} />
                    </div>
                </div>
                <div className="card stat-card card-glow-purple">
                    <div className="stat-value gradient-purple">{uvmDone}/{uvmChapters.length}</div>
                    <div className="stat-label">UVM 閱讀進度</div>
                    <div className="progress-bar" style={{ marginTop: '12px' }}>
                        <div className="progress-fill purple" style={{ width: `${(uvmDone / uvmChapters.length) * 100}%` }} />
                    </div>
                </div>
                <div className="card stat-card card-glow-cyan" style={{ borderColor: 'rgba(6,214,160,0.2)' }}>
                    <div className="stat-value" style={{ color: 'var(--color-accent-blue)' }}>{socDone}/{socChapters.length}</div>
                    <div className="stat-label">SoC 設計閱讀進度</div>
                    <div className="progress-bar" style={{ marginTop: '12px' }}>
                        <div className="progress-fill blue" style={{ width: `${(socDone / socChapters.length) * 100}%`, backgroundColor: 'var(--color-accent-blue)' }} />
                    </div>
                </div>
                <div className="card stat-card card-glow-pink">
                    <div className="stat-value gradient-warm">{Math.round((totalDone / totalChapters) * 100)}%</div>
                    <div className="stat-label">總閱讀進度</div>
                    <div className="progress-bar" style={{ marginTop: '12px' }}>
                        <div className="progress-fill warm" style={{ width: `${(totalDone / totalChapters) * 100}%` }} />
                    </div>
                </div>
            </section>

            <section className="card learning-results" aria-label="測驗成績追蹤">
                <div>
                    <h2>測驗進步紀錄</h2>
                    <p>已作答 {quizMetrics.attempted} / {totalChapters} 章；首次與最近一次成績以同一批已作答章節比較。</p>
                </div>
                <div className="learning-results-numbers">
                    <span>首次平均 <strong>{quizMetrics.first === null ? '—' : `${quizMetrics.first}%`}</strong></span>
                    <span>最近平均 <strong>{quizMetrics.latest === null ? '—' : `${quizMetrics.latest}%`}</strong></span>
                    <span>變化 <strong>{quizMetrics.improvement === null ? '—' : `${quizMetrics.improvement >= 0 ? '+' : ''}${quizMetrics.improvement} 個百分點`}</strong></span>
                    <span>連續學習 <strong>{streak.currentStreak} 天</strong></span>
                    <span>
                        <Link to="/review" style={{ color: wrongCount > 0 ? 'var(--color-accent-pink)' : 'var(--color-accent-cyan)', textDecoration: 'none', fontWeight: 600 }}>
                            錯題本 ({wrongCount}) →
                        </Link>
                    </span>
                </div>
                <small>
                    閱讀進度與測驗成績分開計算，閱讀標記不代表能力認證。紀錄只儲存在此裝置的瀏覽器中，清除網站資料後無法復原；可至 <Link to="/privacy" style={{ color: 'var(--color-accent-cyan)' }}>隱私與資料管理</Link> 匯出或清除。
                </small>
            </section>

            {bookmarkedChapters.length > 0 && (
                <section className="card" style={{ marginBottom: '32px', borderColor: 'rgba(255, 214, 10, 0.28)' }} aria-label="已收藏章節">
                    <h2 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>⭐ 我的收藏章節（{bookmarkedChapters.length}）</h2>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {bookmarkedChapters.slice(0, 12).map(ch => (
                            <Link
                                key={`${ch.course}-${ch.id}`}
                                to={`/${ch.course}/${ch.id}`}
                                className="btn btn-secondary"
                                style={{ fontSize: '0.82rem', padding: '6px 12px' }}
                            >
                                [{ch.label} Ch{ch.num}] {ch.title}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Learning Path */}
            <section className="animate-in animate-in-delay-2" style={{ marginBottom: '48px' }}>
                <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>🗺️ 學習路線圖</h2>
                <div className="learning-path" style={{ justifyContent: 'center' }}>
                    <div className="path-node">
                        <div className={`path-node-circle ${svDone > 0 ? (svDone === svChapters.length ? 'complete' : 'active') : ''}`}>📘</div>
                        <div className="path-node-label">SystemVerilog</div>
                    </div>
                    <div className={`path-connector ${svDone === svChapters.length ? 'active' : ''}`} />
                    <div className="path-node">
                        <div className={`path-node-circle ${uvmDone > 0 ? (uvmDone === uvmChapters.length ? 'complete' : 'active') : ''}`}>🏗️</div>
                        <div className="path-node-label">UVM</div>
                    </div>
                    <div className={`path-connector ${uvmDone === uvmChapters.length ? 'active' : ''}`} />
                    <div className="path-node">
                        <div className={`path-node-circle ${socDone > 0 ? (socDone === socChapters.length ? 'complete' : 'active') : ''}`}>⚡</div>
                        <div className="path-node-label">SoC 系統設計</div>
                    </div>
                    <div className={`path-connector ${socDone === socChapters.length ? 'active' : ''}`} />
                    <div className="path-node">
                        <div className={`path-node-circle ${progress.completed['soc-spi-project-complete'] ? 'complete' : 'active'}`}>🎯</div>
                        <div className="path-node-label">整合模擬實戰</div>
                    </div>
                </div>
            </section>

            <section className="card cross-course-path" aria-label="跨課程實戰路線">
                <h2>跨課程實戰路線</h2>
                <p>用同一個 APB 週邊串接協定、檢查與可重用驗證架構，而不只分別讀完三門課。</p>
                <ol>
                    <li><Link to="/soc/soc-ch3">SoC：理解 APB SETUP／ACCESS 與等待週期</Link></li>
                    <li><Link to="/sv/sv-ch10">SV：以斷言檢查握手與時序</Link></li>
                    <li><Link to="/uvm/uvm-ch10">UVM：用 Scoreboard 比對交易並檢查遺漏</Link></li>
                    <li><Link to="/soc-spi-project">整合專案：觀察 APB-to-SPI 驗證工作區</Link></li>
                </ol>
            </section>

            {/* 6-Dimension DV Competency Radar */}
            <div style={{ marginBottom: '40px' }}>
                <CompetencyRadar radar={radar} />
            </div>

            {/* Goal-Oriented Study Tracks */}
            <section className="animate-in animate-in-delay-2" style={{ marginBottom: '48px' }} aria-label="目標導向學習路線">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                    <h2 style={{ margin: 0 }}>目標導向學習路線</h2>
                    <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>依你的角色與目標自動追蹤完成率與下一章建議</span>
                </div>
                <div className="study-tracks-grid">
                    {studyTracks.map(track => (
                        <article key={track.id} className="card study-track-card">
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: track.accent }}>{track.audience}</span>
                                    <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{track.estimatedHours}</span>
                                </div>
                                <h3 style={{ fontSize: '1.08rem', marginBottom: '8px' }}>{track.title}</h3>
                                <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '14px' }}>{track.summary}</p>
                            </div>
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '6px', fontVariantNumeric: 'tabular-nums' }}>
                                    <span style={{ color: 'var(--color-text-muted)' }}>進度 {track.done}/{track.total}</span>
                                    <strong style={{ color: track.accent }}>{track.percent}%</strong>
                                </div>
                                <div className="progress-bar" style={{ marginBottom: '12px' }}>
                                    <div className="progress-fill" style={{ width: `${track.percent}%`, background: track.accent }} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <Link to={track.nextRoute} style={{ fontSize: '0.82rem', fontWeight: 700, color: track.accent, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                        {track.done > 0 ? '繼續路線' : '啟動路線'} <ArrowRight size={14} />
                                    </Link>
                                    <Link to={track.labLink.to} style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                                        {track.labLink.label}
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Professional DV Pro Tools */}
            <section className="animate-in animate-in-delay-2" style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>互動實驗室與 DV 實戰工具</h2>
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        100% 離線可用{bugHuntCount > 0 ? ` · 已抓出 ${bugHuntCount}/6 個 Bug` : ''}{latestExam ? ` · 最近模擬考 ${latestExam.percent}%` : ''}{noteCount > 0 ? ` · ${noteCount} 篇筆記` : ''}
                    </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                    <Link to="/dv-studio" className="card card-glow-cyan" style={{ textDecoration: 'none', borderColor: 'rgba(6,214,160,0.42)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Terminal size={22} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>DV 互動引擎與抓蟲工作室</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            步進拆解 SV 7 區間事件排程、UVM Phase/Objection 生命週期，並點擊行號抓出 6 個工業級 RTL/TB Bug。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-cyan)', fontSize: '0.83rem', fontWeight: 600 }}>
                            進入互動工作室 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/ip-protocols" className="card card-glow-orange" style={{ textDecoration: 'none', borderColor: 'rgba(251,133,0,0.42)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Network size={22} style={{ color: 'var(--color-accent-orange)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>IP Protocol 實戰學院</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            5 大領域 × 15 種協議學習心法（I2C/UART/QSPI/CAN、AXI/CHI、CPU/MOESI/GIC、DDR5/DMA、PCIe/USB4/100G/UCIe-CXL）。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-orange)', fontSize: '0.83rem', fontWeight: 600 }}>
                            探索 15 種 IP 協議 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/dv-calculators" className="card card-glow-cyan" style={{ textDecoration: 'none', borderColor: 'rgba(76,201,240,0.38)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Calculator size={22} style={{ color: 'var(--color-accent-blue)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>晶片工程實戰計算機</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            離線即時運算異步 FIFO 深度、高速 SerDes 頻寬、UART 漂移容忍度、DDR ns↔CK 時序與 AXI 4KB 拆包。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-blue)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開啟工程計算機 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/vplan-studio" className="card card-glow-purple" style={{ textDecoration: 'none', borderColor: 'rgba(155,93,229,0.42)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Code size={22} style={{ color: 'var(--color-accent-purple)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>vPlan 與 SVA / Covergroup 產生器</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            一鍵客製 6 大 IP 驗證計畫（Markdown）與 Covergroup 骨架，並即時合成防空洞通過的參數化 SVA 斷言。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-purple)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開啟藍圖產生器 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/daily-challenge" className="card" style={{ textDecoration: 'none', borderColor: 'rgba(251,133,0,0.36)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Flame size={22} style={{ color: 'var(--color-accent-orange)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>每日 5 題跨領域挑戰</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            每日自動混搭 SV / UVM / SoC / IP 協議精選 5 題，3 分鐘維持實戰連勝手感，錯題自動匯入錯題本。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-orange)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開始今日挑戰 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/mock-exam" className="card" style={{ textDecoration: 'none', borderColor: 'rgba(255,214,10,0.32)', background: 'linear-gradient(135deg, rgba(255,214,10,0.08) 0%, rgba(15,23,42,0.4) 100%)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Award size={22} style={{ color: 'var(--color-accent-yellow)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>DV 全真模擬考場</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            從全站 1,530 題章節測驗（主課程 1,470 題 + 入門 60 題）即時抽題計時，提供領域能力診斷與弱點章節導航，錯題自動同步至錯題本。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-yellow)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開始模擬考 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/waveform-lab" className="card card-glow-cyan" style={{ textDecoration: 'none', borderColor: 'rgba(0,180,216,0.35)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Activity size={22} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>協議波型 &amp; SVA 實驗室</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            12 組跨領域免 EDA 互動波型（APB / AHB / AXI4 / SPI / SVA / CDC / I2C / CPU 管線 / DDR5 / PCIe），支援 Bug 注入除錯。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-cyan)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開啟波型實驗室 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/ral-lab" className="card card-glow-pink" style={{ textDecoration: 'none', borderColor: 'rgba(247,37,133,0.35)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Layers size={22} style={{ color: 'var(--color-accent-pink)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>UVM RAL 暫存器實驗室</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            32-bit 位元計算器、RW/RO/WO/W1C/RC 權限模擬、Mirror 飄移偵測與自動生成 UVM 程式碼。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-pink)', fontSize: '0.83rem', fontWeight: 600 }}>
                            開啟 RAL 實驗室 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/agentic-dv-lab" className="card card-glow-cyan" style={{ textDecoration: 'none', borderColor: 'rgba(76, 201, 240, 0.42)', background: 'linear-gradient(135deg, rgba(76, 201, 240, 0.1) 0%, rgba(155, 93, 229, 0.1) 100%)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <ShieldCheck size={22} style={{ color: 'var(--color-accent-blue)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>ADV 3.0 Agentic DV 實驗室</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            Spec 歧義審查、波形證據 Triage、Coverage Waiver 防靜默晉升與安全護欄五層資格矩陣。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-blue)', fontSize: '0.83rem', fontWeight: 600 }}>
                            進入閉環實驗室 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/cheatsheet" className="card card-glow-purple" style={{ textDecoration: 'none', borderColor: 'rgba(168,85,247,0.35)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <BookMarked size={22} style={{ color: 'var(--color-accent-purple)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>DV 隨身速查手冊</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            離線搜尋 SV 型別、SVA 運算子、UVM Phase/Factory、AMBA/SPI 握手與除錯指令，一鍵複製範本。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-purple)', fontSize: '0.83rem', fontWeight: 600 }}>
                            查閱速查手冊 <ArrowRight size={15} />
                        </div>
                    </Link>
                    <Link to="/glossary" className="card" style={{ textDecoration: 'none', borderColor: 'rgba(6,214,160,0.38)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <BookOpen size={22} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>中英雙語專業術語庫</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            54 筆跨 SV / UVM / CDC / Peripheral / Interconnect / CPU / SerDes 雙語核心術語、踩坑筆記與實驗室直連。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent-cyan)', fontSize: '0.83rem', fontWeight: 600 }}>
                            速查中英術語 <ArrowRight size={15} />
                        </div>
                    </Link>
                </div>
            </section>

            {/* Core Course Cards */}
            <section className="animate-in animate-in-delay-3" style={{ marginBottom: '48px' }}>
                <h2 style={{ marginBottom: '24px' }}>📚 核心學習板塊</h2>
                <div className="grid-2">
                    <Link to="/soc-spi-project" className="card card-glow-cyan" style={{ textDecoration: 'none', gridColumn: 'span 2', background: 'linear-gradient(135deg, rgba(0, 180, 216, 0.1) 0%, rgba(114, 9, 183, 0.1) 100%)', borderColor: 'rgba(0,180,216,0.3)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <Cpu size={24} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>SoC & SPI UVM 實戰專案</h3>
                            <span className="skill-badge" style={{ background: 'var(--color-accent-purple)', color: '#fff', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', margin: 0 }}>精選專案</span>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            以 AMBA APB-to-SPI Bridge (S12SPIV3) 為例，從驗證計畫與 RTL 設計出發，練習 UVM 元件整合與除錯。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-cyan)', fontSize: '0.875rem', fontWeight: 600 }}>
                            進入專案驗證工作區 <ArrowRight size={16} />
                        </div>
                    </Link>
                    <Link to={`/sv/${svChapters[0].id}`} className="card card-glow-cyan" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <BookOpen size={24} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>SystemVerilog</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            章節涵蓋資料類型、OOP、介面、隨機化、覆蓋率、SVA、線程同步等核心概念。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-cyan)', fontSize: '0.875rem', fontWeight: 600 }}>
                            開始學習 <ArrowRight size={16} />
                        </div>
                    </Link>
                    <Link to={`/uvm/${uvmChapters[0].id}`} className="card card-glow-purple" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <Layers size={24} style={{ color: 'var(--color-accent-purple)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>UVM</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            深入 UVM 組件、TLM、序列、Phase、Config DB、Factory、RAL 等。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-purple)', fontSize: '0.875rem', fontWeight: 600 }}>
                            開始學習 <ArrowRight size={16} />
                        </div>
                    </Link>
                    <Link to={`/soc/${socChapters[0].id}`} className="card card-glow-orange" style={{ textDecoration: 'none', borderColor: 'rgba(251,133,0,0.3)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <Cpu size={24} style={{ color: 'var(--color-accent-orange)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>SoC 系統設計</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            基於 Cortex-M 學習 SoC 系統匯流排、低功耗閘控、除錯 CoreSight、週邊設計及軟體編譯。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-orange)', fontSize: '0.875rem', fontWeight: 600 }}>
                            開始學習 <ArrowRight size={16} />
                        </div>
                    </Link>
                    <Link to="/interview" className="card" style={{ textDecoration: 'none', borderColor: 'rgba(255,214,10,0.15)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <MessageSquare size={24} style={{ color: 'var(--color-accent-yellow)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>面試準備</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            精選 SV &amp; UVM 面試題庫，支援翻卡瀏覽與限時白板草稿自評模式，量化追蹤面試準備度。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-yellow)', fontSize: '0.875rem', fontWeight: 600 }}>
                            開始練習 <ArrowRight size={16} />
                        </div>
                    </Link>
                </div>
            </section>

        </div>
    );
}
