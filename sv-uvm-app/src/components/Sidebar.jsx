import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, BookOpen, Layers, MessageSquare, ChevronRight, Cpu, Menu, X, PlusCircle, Terminal, Monitor, Code, CheckSquare, Share2, Folder, Shield, RotateCcw, Search, Star, Award, Activity, BookMarked, ShieldCheck, Crown, Sun, Moon, Network, Calculator, Flame } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { foundationChapters as getFoundationChapters } from '../data/foundationChapters';
import { getBookmarkCount, getWrongQuestionCount, PROGRESS_EVENT, readLearningProgress } from '../utils/learningProgress';
import { ENTITLEMENT_EVENT, isProActive, readEntitlement } from '../utils/entitlements';
import { readTheme, setThemePreference, THEME_EVENT } from '../utils/theme';
import { OPEN_COMMAND_PALETTE_EVENT } from './CommandPalette';
import { formatSidebarChapterTitle } from '../utils/chapterTitleFormat';

function SidebarChapterItem({ ch, to, badgeText, progress, accentColor }) {
    const { primary, subtitle, full } = formatSidebarChapterTitle(ch.title);
    const done = Boolean(progress.completed?.[ch.id]);
    const qRec = progress.quizzes?.[ch.id];
    const quizPassed = Boolean(qRec?.best && qRec.best.total > 0 && (qRec.best.score / qRec.best.total) >= 0.8);
    return (
        <NavLink
            to={to}
            title={full}
            className={({ isActive }) => `sidebar-link sidebar-chapter-link ${isActive ? 'active' : ''}`}
        >
            <span className="chapter-num">{badgeText}</span>
            <span className="sidebar-chapter-text">
                <span className="sidebar-chapter-primary">{primary}</span>
                {subtitle && <span className="sidebar-chapter-sub">{subtitle}</span>}
            </span>
            <span className="sidebar-chapter-badges">
                {quizPassed && <span className="sidebar-status-dot quiz" title="測驗達標 ≥80%">Q</span>}
                {done && <span className="sidebar-status-dot done" style={{ color: accentColor }} title="已完成閱讀">✓</span>}
            </span>
        </NavLink>
    );
}

// Helper to get matching icon component
const getIcon = (iconName) => {
    const props = { size: 14 };
    switch (iconName) {
        case 'Terminal': return <Terminal {...props} />;
        case 'Cpu': return <Cpu {...props} />;
        case 'Monitor': return <Monitor {...props} />;
        case 'Code': return <Code {...props} />;
        case 'CheckSquare': return <CheckSquare {...props} />;
        case 'Share2': return <Share2 {...props} />;
        default: return <PlusCircle {...props} />;
    }
};

export default function Sidebar() {
    const location = useLocation();
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const foundationChapters = getFoundationChapters();
    const [fndOpen, setFndOpen] = useState(true);
    const [svOpen, setSvOpen] = useState(true);
    const [uvmOpen, setUvmOpen] = useState(true);
    const [socOpen, setSocOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [theme, setTheme] = useState(() => readTheme());
    const [activeSvGroup, setActiveSvGroup] = useState(null);
    const [activeUvmGroup, setActiveUvmGroup] = useState(null);
    const [activeSocGroup, setActiveSocGroup] = useState(null);
    const [iosGuideOpen, setIosGuideOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
    const isStandalone = typeof window !== 'undefined' && (window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches);

    // Group Extractor
    const extractGroups = (chaps) => {
        return chaps.reduce((acc, ch) => {
            const g = ch.group || '綜合探討 (General)';
            if (!acc[g]) acc[g] = [];
            acc[g].push(ch);
            return acc;
        }, {});
    };

    const groupedSv = extractGroups(svChapters);
    const groupedUvm = extractGroups(uvmChapters);
    const groupedSoc = extractGroups(socChapters);


    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        const refreshEntitlement = () => setEntitlement(readEntitlement());
        const refreshTheme = () => setTheme(readTheme());
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
        window.addEventListener(THEME_EVENT, refreshTheme);
        window.addEventListener('storage', refresh);
        window.addEventListener('storage', refreshEntitlement);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
            window.removeEventListener(THEME_EVENT, refreshTheme);
            window.removeEventListener('storage', refresh);
            window.removeEventListener('storage', refreshEntitlement);
        };
    }, []);

    const proActive = isProActive(entitlement);
    const toggleTheme = () => setTheme(setThemePreference(theme === 'dark' ? 'light' : 'dark'));

    useEffect(() => { setMobileOpen(false); }, [location]);

    const fndDone = foundationChapters.filter(c => progress.completed[c.id]).length;
    const svDone = svChapters.filter(c => progress.completed[c.id]).length;
    const uvmDone = uvmChapters.filter(c => progress.completed[c.id]).length;
    const socDone = socChapters.filter(c => progress.completed[c.id]).length;
    const wrongCount = getWrongQuestionCount(progress);
    const bookmarkCount = getBookmarkCount(progress);

    const allIndexedChapters = [
        ...foundationChapters.map(ch => ({ ...ch, course: 'foundation', badge: 'Ch0' })),
        ...svChapters.map(ch => ({ ...ch, course: 'sv', badge: 'SV' })),
        ...uvmChapters.map(ch => ({ ...ch, course: 'uvm', badge: 'UVM' })),
        ...socChapters.map(ch => ({ ...ch, course: 'soc', badge: 'SoC' })),
    ];
    const trimmedQuery = searchQuery.trim().toLowerCase();
    const filteredChapters = (trimmedQuery || showBookmarksOnly)
        ? allIndexedChapters.filter(ch => {
            if (showBookmarksOnly && !progress.bookmarks?.[ch.id]) return false;
            if (!trimmedQuery) return true;
            return `${ch.id} ${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase().includes(trimmedQuery);
        })
        : [];

    return (
        <>
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`} onClick={() => setMobileOpen(false)} />
            <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-logo" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div className="sidebar-logo-icon"><Cpu size={20} /></div>
                        <span className="sidebar-logo-text">SoC DV</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))}
                            aria-label="開啟全站快速搜尋（Ctrl+K）"
                            title="全站快速搜尋 (Ctrl+K / ⌘K)"
                            className="cmd-palette-trigger-btn"
                        >
                            <Search size={12} /> ⌘K
                        </button>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? '切換至淺色主題' : '切換至深色主題'}
                            title={theme === 'dark' ? '切換至淺色主題' : '切換至深色主題'}
                            className="theme-toggle-btn"
                        >
                            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                        </button>
                    </div>
                </div>
                <div style={{ padding: '10px 12px 6px', borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)', borderRadius: '8px', padding: '6px 10px' }}>
                        <Search size={14} color="var(--color-text-muted)" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="搜尋 287 章關鍵字..."
                            aria-label="搜尋全站章節"
                            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--color-text-primary)', fontSize: '0.8rem', outline: 'none', minWidth: 0 }}
                        />
                        {searchQuery && (
                            <button type="button" onClick={() => setSearchQuery('')} aria-label="清除搜尋" style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: 0, display: 'inline-flex' }}>
                                <X size={13} />
                            </button>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowBookmarksOnly(v => !v)}
                        style={{
                            marginTop: '6px',
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '5px 10px',
                            borderRadius: '7px',
                            border: `1px solid ${showBookmarksOnly ? 'rgba(255, 214, 10, 0.45)' : 'var(--color-border)'}`,
                            background: showBookmarksOnly ? 'rgba(255, 214, 10, 0.12)' : 'transparent',
                            color: showBookmarksOnly ? 'var(--color-accent-yellow)' : 'var(--color-text-secondary)',
                            fontSize: '0.76rem',
                            cursor: 'pointer',
                        }}
                    >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <Star size={12} fill={showBookmarksOnly ? 'currentColor' : 'none'} /> 僅顯示書籤收藏
                        </span>
                        <span>{bookmarkCount}</span>
                    </button>
                </div>
                <nav className="sidebar-nav">
                    {(trimmedQuery || showBookmarksOnly) && (
                        <div className="sidebar-section">
                            <div className="sidebar-section-title" style={{ cursor: 'default' }}>
                                <span>{showBookmarksOnly && !trimmedQuery ? '已收藏章節' : '搜尋結果'} ({filteredChapters.length})</span>
                            </div>
                            {filteredChapters.length === 0 ? (
                                <p style={{ padding: '6px 16px', fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                                    {showBookmarksOnly && !trimmedQuery ? '尚未收藏任何章節。可在章節頁點擊「收藏」加入。' : '找不到相符章節，請試試其他關鍵字。'}
                                </p>
                            ) : (
                                filteredChapters.slice(0, 25).map(ch => (
                                    <SidebarChapterItem
                                        key={`${ch.course}-${ch.id}`}
                                        ch={ch}
                                        to={`/${ch.course}/${ch.id}`}
                                        badgeText={ch.badge}
                                        progress={progress}
                                        accentColor="var(--color-accent-cyan)"
                                    />
                                ))
                            )}
                            {filteredChapters.length > 25 && (
                                <p style={{ padding: '4px 16px', fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                                    僅顯示前 25 筆，請輸入更精確關鍵字縮小範圍。
                                </p>
                            )}
                        </div>
                    )}
                    {/* Home & Learning Intelligence */}
                    <div className="sidebar-section">
                        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Home size={18} className="sidebar-link-icon" /> 首頁
                        </NavLink>
                        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Activity size={17} className="sidebar-link-icon" /> 個人學習儀表板
                        </NavLink>
                        <NavLink to="/diagnostic" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Award size={17} className="sidebar-link-icon" /> 20 題入學程度診斷
                        </NavLink>
                        <NavLink to="/playground" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Cpu size={17} className="sidebar-link-icon" /> Verification Playground
                        </NavLink>
                    </div>

                    {/* Chapter 0 Foundation */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title" onClick={() => setFndOpen(!fndOpen)}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Cpu size={14} /> Chapter 0 入門 (12)</span>
                            {foundationChapters.length > 0 && <ChevronRight size={14} className={`chevron ${fndOpen ? 'open' : ''}`} />}
                        </div>
                        {fndOpen && foundationChapters.length > 0 && (
                            <>
                                <div className="sidebar-progress-bar"><div className="sidebar-progress-fill blue" style={{ width: `${(fndDone / foundationChapters.length) * 100}%`, backgroundColor: 'var(--color-accent-green)' }} /></div>
                                <div style={{ marginLeft: '4px' }}>
                                    {foundationChapters.map(ch => (
                                        <SidebarChapterItem
                                            key={ch.id}
                                            ch={ch}
                                            to={`/foundation/${ch.id}`}
                                            badgeText={String(ch.num).padStart(2, '0')}
                                            progress={progress}
                                            accentColor="var(--color-accent-green)"
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {/* SV Chapters */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title" onClick={() => setSvOpen(!svOpen)}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={14} /> SystemVerilog</span>
                            {!svChapters.length && <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>未載入</span>}
                            {svChapters.length > 0 && <ChevronRight size={14} className={`chevron ${svOpen ? 'open' : ''}`} />}
                        </div>
                        {svOpen && svChapters.length > 0 && (
                            <>
                                <div className="sidebar-progress-bar"><div className="sidebar-progress-fill cyan" style={{ width: `${(svDone / svChapters.length) * 100}%` }} /></div>
                                {Object.entries(groupedSv).map(([groupName, chapters]) => (
                                    <div key={groupName}>
                                        <div
                                            className="sidebar-link"
                                            style={{ padding: '4px 16px', fontSize: '0.8rem', cursor: 'pointer', color: activeSvGroup === groupName ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
                                            onClick={() => setActiveSvGroup(activeSvGroup === groupName ? null : groupName)}
                                        >
                                            <span style={{ color: 'var(--color-accent-cyan)' }}><Folder size={14} /></span>
                                            <span style={{ flex: 1, fontWeight: 'bold' }}>{groupName}</span>
                                            <ChevronRight size={12} className={`chevron ${activeSvGroup === groupName ? 'open' : ''}`} />
                                        </div>
                                        {activeSvGroup === groupName && (
                                            <div style={{ marginLeft: '8px', borderLeft: '1px solid var(--color-border)' }}>
                                                {chapters.map(ch => (
                                                    <SidebarChapterItem
                                                        key={ch.id}
                                                        ch={ch}
                                                        to={`/sv/${ch.id}`}
                                                        badgeText={String(ch.num).padStart(2, '0')}
                                                        progress={progress}
                                                        accentColor="var(--color-accent-cyan)"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>

                    {/* UVM Chapters */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title" onClick={() => setUvmOpen(!uvmOpen)}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Layers size={14} /> UVM</span>
                            {!uvmChapters.length && <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>未載入</span>}
                            {uvmChapters.length > 0 && <ChevronRight size={14} className={`chevron ${uvmOpen ? 'open' : ''}`} />}
                        </div>
                        {uvmOpen && uvmChapters.length > 0 && (
                            <>
                                <div className="sidebar-progress-bar"><div className="sidebar-progress-fill purple" style={{ width: `${(uvmDone / uvmChapters.length) * 100}%` }} /></div>
                                {Object.entries(groupedUvm).map(([groupName, chapters]) => (
                                    <div key={groupName}>
                                        <div
                                            className="sidebar-link"
                                            style={{ padding: '4px 16px', fontSize: '0.8rem', cursor: 'pointer', color: activeUvmGroup === groupName ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
                                            onClick={() => setActiveUvmGroup(activeUvmGroup === groupName ? null : groupName)}
                                        >
                                            <span style={{ color: 'var(--color-accent-purple)' }}><Folder size={14} /></span>
                                            <span style={{ flex: 1, fontWeight: 'bold' }}>{groupName}</span>
                                            <ChevronRight size={12} className={`chevron ${activeUvmGroup === groupName ? 'open' : ''}`} />
                                        </div>
                                        {activeUvmGroup === groupName && (
                                            <div style={{ marginLeft: '8px', borderLeft: '1px solid var(--color-border)' }}>
                                                {chapters.map(ch => (
                                                    <SidebarChapterItem
                                                        key={ch.id}
                                                        ch={ch}
                                                        to={`/uvm/${ch.id}`}
                                                        badgeText={String(ch.num).padStart(2, '0')}
                                                        progress={progress}
                                                        accentColor="var(--color-accent-purple)"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>

                    {/* SoC Chapters */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title" onClick={() => setSocOpen(!socOpen)}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Cpu size={14} /> SoC 設計</span>
                            {!socChapters.length && <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>未載入</span>}
                            {socChapters.length > 0 && <ChevronRight size={14} className={`chevron ${socOpen ? 'open' : ''}`} />}
                        </div>
                        {socOpen && socChapters.length > 0 && (
                            <>
                                <div className="sidebar-progress-bar"><div className="sidebar-progress-fill blue" style={{ width: `${(socDone / socChapters.length) * 100}%` }} /></div>
                                {Object.entries(groupedSoc).map(([groupName, chapters]) => (
                                    <div key={groupName}>
                                        <div
                                            className="sidebar-link"
                                            style={{ padding: '4px 16px', fontSize: '0.8rem', cursor: 'pointer', color: activeSocGroup === groupName ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
                                            onClick={() => setActiveSocGroup(activeSocGroup === groupName ? null : groupName)}
                                        >
                                            <span style={{ color: 'var(--color-accent-cyan)' }}><Folder size={14} /></span>
                                            <span style={{ flex: 1, fontWeight: 'bold' }}>{groupName}</span>
                                            <ChevronRight size={12} className={`chevron ${activeSocGroup === groupName ? 'open' : ''}`} />
                                        </div>
                                        {activeSocGroup === groupName && (
                                            <div style={{ marginLeft: '8px', borderLeft: '1px solid var(--color-border)' }}>
                                                {chapters.map(ch => (
                                                    <SidebarChapterItem
                                                        key={ch.id}
                                                        ch={ch}
                                                        to={`/soc/${ch.id}`}
                                                        badgeText={String(ch.num).padStart(2, '0')}
                                                        progress={progress}
                                                        accentColor="var(--color-accent-cyan)"
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                    {/* Other links */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">專業 DV 工具</div>
                        <NavLink to="/daily-challenge" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Flame size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-orange)' }} /> 每日 5 題挑戰
                        </NavLink>
                        <NavLink to="/mock-exam" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Award size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-yellow)' }} /> DV 全真模擬考場
                        </NavLink>
                        <NavLink to="/waveform-lab" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Activity size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)' }} /> 協議波型實驗室
                        </NavLink>
                        <NavLink to="/ral-lab" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Layers size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-pink)' }} /> UVM RAL 暫存器實驗室
                        </NavLink>
                        <NavLink to="/dv-studio" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Terminal size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)' }} />
                            <span>DV 互動引擎與抓蟲</span>
                        </NavLink>
                        <NavLink to="/ip-protocols" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Network size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-orange)' }} />
                            <span>IP Protocol 實戰學院</span>
                        </NavLink>
                        <NavLink to="/dv-calculators" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Calculator size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)' }} />
                            <span>晶片工程計算機</span>
                        </NavLink>
                        <NavLink to="/vplan-studio" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Code size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-purple)' }} />
                            <span>vPlan 與 SVA 產生器</span>
                        </NavLink>
                        <NavLink to="/agentic-dv-lab" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <ShieldCheck size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-blue)' }} />
                            <span>ADV 3.0 Agentic DV</span>
                            <span style={{
                                marginLeft: 'auto',
                                padding: '1px 6px',
                                borderRadius: '999px',
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                background: 'rgba(76, 201, 240, 0.16)',
                                color: 'var(--color-accent-blue)',
                            }}>NEW</span>
                        </NavLink>
                        <NavLink to="/cheatsheet" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <BookMarked size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-purple)' }} /> DV 隨身速查手冊
                        </NavLink>
                        <NavLink to="/glossary" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <BookOpen size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)' }} /> 中英雙語專業術語庫
                        </NavLink>
                        <NavLink to="/pro" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Crown size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-yellow)' }} />
                            <span>{proActive ? 'SoC DV Pro 已啟用' : '升級 SoC DV Pro'}</span>
                            <span style={{
                                marginLeft: 'auto',
                                padding: '1px 6px',
                                borderRadius: '999px',
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                background: proActive ? 'rgba(6, 214, 160, 0.18)' : 'rgba(255, 214, 10, 0.18)',
                                color: proActive ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)',
                            }}>{proActive ? 'PRO' : 'FREE'}</span>
                        </NavLink>
                        <div className="sidebar-section-title" style={{ marginTop: '16px' }}>核心專案</div>
                        <NavLink to="/soc-spi-project" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Cpu size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)' }} /> SoC & SPI 驗證專案
                        </NavLink>
                        <div className="sidebar-section-title" style={{ marginTop: '16px' }}>其他</div>
                        <NavLink to="/interview" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <MessageSquare size={18} className="sidebar-link-icon" /> 跨領域面試題庫與白板
                        </NavLink>
                        <NavLink to="/review" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <RotateCcw size={18} className="sidebar-link-icon" /> 個人錯題本
                            {wrongCount > 0 && (
                                <span style={{
                                    marginLeft: 'auto',
                                    padding: '1px 7px',
                                    borderRadius: '999px',
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    background: 'rgba(247, 37, 133, 0.2)',
                                    color: '#f72585',
                                }}>
                                    {wrongCount}
                                </span>
                            )}
                        </NavLink>
                        <NavLink to="/privacy" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                            <Shield size={18} className="sidebar-link-icon" /> 隱私與資料揭露
                        </NavLink>
                        <button
                            type="button"
                            onClick={() => setIosGuideOpen(true)}
                            className="sidebar-link"
                            style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', fontFamily: 'inherit', marginTop: '4px', color: 'var(--color-accent-cyan)' }}
                        >
                            <Share2 size={18} className="sidebar-link-icon" style={{ color: 'var(--color-accent-cyan)', opacity: 1 }} />
                            <span>{isStandalone ? '✓ iOS App 模式運行中' : '📲 安裝為 iOS App'}</span>
                        </button>
                    </div>
                </nav >
            </aside >

            {iosGuideOpen && (
                <div className="ios-modal-backdrop" onClick={() => setIosGuideOpen(false)}>
                    <div className="ios-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <h3 style={{ fontSize: '1.15rem', color: 'var(--color-text-primary)' }}>📲 安裝 SoC DV iOS App</h3>
                            <button type="button" onClick={() => setIosGuideOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                            本平台已支援 <strong>iOS 全螢幕 Web App (PWA) 離線快取</strong> 與 <strong>Capacitor 原生封裝</strong>：
                        </p>
                        <ul className="ios-step-list">
                            <li className="ios-step-item">
                                <span className="ios-step-num">1</span>
                                <div>在 iPhone / iPad 使用 <strong>Safari</strong> 開啟本網站，點擊底部導覽列的 <strong>「分享」按鈕 (方框向上箭頭)</strong>。</div>
                            </li>
                            <li className="ios-step-item">
                                <span className="ios-step-num">2</span>
                                <div>向下滑動選單，點選 <strong>「加入主畫面 (Add to Home Screen)」</strong> 並點擊右上角「新增」。</div>
                            </li>
                            <li className="ios-step-item">
                                <span className="ios-step-num">3</span>
                                <div>從桌面開啟 <strong>SoC DV</strong> 圖示，即可享受<strong>無網址列全螢幕、瀏海 Safe Area 適配與離線題庫瀏覽</strong>！</div>
                            </li>
                        </ul>
                        <button type="button" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setIosGuideOpen(false)}>
                            知道了
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
