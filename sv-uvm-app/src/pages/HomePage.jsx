import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, Briefcase, MessageSquare, Trophy, Target, Zap, ArrowRight, Terminal, Cpu, Monitor, Code, CheckSquare, Share2, Award, Activity, BookMarked, ShieldCheck, Crown } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { getQuizMetrics, getStudyStreak, getWrongQuestionCount, PROGRESS_EVENT, readLearningProgress } from '../utils/learningProgress';
import { ENTITLEMENT_EVENT, isProActive, readEntitlement } from '../utils/entitlements';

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

    const svDone = svChapters.filter(c => progress.completed[c.id]).length;
    const uvmDone = uvmChapters.filter(c => progress.completed[c.id]).length;
    const socDone = socChapters.filter(c => progress.completed[c.id]).length;
    const totalDone = svDone + uvmDone + socDone;
    const totalChapters = svChapters.length + uvmChapters.length + socChapters.length;
    const quizMetrics = getQuizMetrics([...svChapters, ...uvmChapters, ...socChapters], progress);
    const wrongCount = getWrongQuestionCount(progress);
    const streak = getStudyStreak(progress);
    const bookmarkedChapters = [
        ...svChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'sv', label: 'SV' })),
        ...uvmChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'uvm', label: 'UVM' })),
        ...socChapters.filter(c => progress.bookmarks?.[c.id]).map(c => ({ ...c, course: 'soc', label: 'SoC' })),
    ];
    const latestExam = progress.examHistory?.[0] || null;
    const noteCount = Object.keys(progress.notes || {}).length;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {/* Hero */}
            <section className="hero-section animate-in">
                <div className="hero-badge"><Zap size={14} /> 互動式學習平台</div>
                <h1 className="hero-title">
                    掌握 <span className="gradient-text">SystemVerilog</span><br />
                    & <span className="gradient-text-accent">UVM</span> 驗證方法論
                </h1>
                <p className="hero-desc">
                    從零開始，系統化學習 SV, UVM 與 SoC 系統設計，搭配原始碼與互動測驗，成為專業的 SoC Design Verification Engineer。
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {svChapters && svChapters.length > 0 ? (
                        <Link to={`/sv/${svChapters[0].id}`} className="btn btn-primary btn-lg">
                            開始學習 <ArrowRight size={18} />
                        </Link>
                    ) : (
                        <button disabled className="btn btn-primary btn-lg" style={{ opacity: 0.5 }}>
                            資料載入中...
                        </button>
                    )}
                    <Link to="/career" className="btn btn-secondary btn-lg">
                        職涯指南
                    </Link>
                    <Link to="/experience" className="btn btn-secondary btn-lg">
                        我的 DV 實務案例 <ArrowRight size={18} />
                    </Link>
                    <Link to="/pro" className="btn btn-secondary btn-lg" style={{ borderColor: 'rgba(255, 214, 10, 0.4)', color: 'var(--color-accent-yellow)' }}>
                        <Crown size={17} /> {proActive ? 'Pro 會員中心' : '升級 SoC DV Pro'}
                    </Link>
                </div>
            </section>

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

            {/* Professional DV Pro Tools */}
            <section className="animate-in animate-in-delay-2" style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0 }}>🛠️ 專業 DV 實戰工具箱</h2>
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        100% 離線可用{latestExam ? ` · 最近模擬考 ${latestExam.percent}% (${latestExam.label})` : ''}{noteCount > 0 ? ` · 已撰寫 ${noteCount} 篇章節筆記` : ''}
                    </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                    <Link to="/mock-exam" className="card" style={{ textDecoration: 'none', borderColor: 'rgba(255,214,10,0.32)', background: 'linear-gradient(135deg, rgba(255,214,10,0.08) 0%, rgba(15,23,42,0.4) 100%)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Award size={22} style={{ color: 'var(--color-accent-yellow)' }} />
                            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>DV 全真模擬考場</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.83rem', marginBottom: '14px', lineHeight: 1.6 }}>
                            從全站 1,470 題即時抽題計時，提供領域能力診斷與弱點章節導航，錯題自動同步至錯題本。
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
                            8 組免 EDA 互動波型（APB / AHB / AXI4 Burst &amp; Outstanding / SPI / SVA / CDC），支援 Bug 注入除錯。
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
                    <Link to="/career" className="card card-glow-pink" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <Briefcase size={24} style={{ color: 'var(--color-accent-pink)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>DV 職涯指南</h3>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            技能樹、常見協議、EDA 工具鏈、職涯發展路徑完整解析。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-pink)', fontSize: '0.875rem', fontWeight: 600 }}>
                            了解更多 <ArrowRight size={16} />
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
                    <Link to="/experience" className="card card-glow-cyan" style={{ textDecoration: 'none', gridColumn: 'span 2', borderColor: 'rgba(6,214,160,0.3)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <Briefcase size={24} style={{ color: 'var(--color-accent-cyan)' }} />
                            <h3 style={{ fontSize: '1.25rem' }}>我的 DV 實務案例 (SPI / UCIe / PVT / Clock / Frequency Monitor)</h3>
                            <span className="skill-badge" style={{ background: 'var(--color-accent-cyan)', color: '#000', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', margin: 0, fontWeight: 700 }}>實戰經驗</span>
                        </div>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
                            從 SPI/QSPI ownership、UCIe PHY training、PVT/SCU 低功耗驗證到 PLL/Clock/Reset 時序 checker，將實務專案經驗與面試問答、課程章節完整串聯。
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-cyan)', fontSize: '0.875rem', fontWeight: 600 }}>
                            瀏覽實務案例 <ArrowRight size={16} />
                        </div>
                    </Link>
                </div>
            </section>

        </div>
    );
}
