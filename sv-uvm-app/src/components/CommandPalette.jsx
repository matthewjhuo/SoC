import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, CornerDownLeft, Sparkles, BookOpen, Terminal, Sun } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import { foundationChapters as getFoundationChapters } from '../data/foundationChapters';
import { interviewData as getInterviewData } from '../data/interviewData';
import { IP_PROTOCOLS } from '../data/ipProtocolsData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { readTheme, setThemePreference } from '../utils/theme';

export const OPEN_COMMAND_PALETTE_EVENT = 'soc-open-command-palette';

const QUICK_COMMANDS = [
    { id: 'cmd-dashboard', type: '儀表板', title: '個人學習儀表板、4 條路線與 24 週 Bootcamp 進度', route: '/dashboard', keywords: 'dashboard learning path bootcamp 24 week radar competency 儀表板 路線 推薦' },
    { id: 'cmd-diagnostic', type: '診斷', title: '20 題原創入學程度診斷評量（10 大工程領域定位）', route: '/diagnostic', keywords: 'diagnostic placement assessment entry test 診斷 入學 測驗 程度' },
    { id: 'cmd-studio', type: '工具', title: 'DV 互動引擎與抓蟲工作室（SV 排程 / UVM Phase / Bug-Hunt）', route: '/dv-studio', keywords: 'event queue nba preponed uvm phase objection bug hunt studio' },
    { id: 'cmd-protocols', type: '學院', title: 'IP Protocol 實戰學院（Peripheral / CPU / Memory / High-Speed 15 種協議）', route: '/ip-protocols', keywords: 'ip protocol peripheral cpu high speed pcie ddr5 usb4 ethernet ucie cxl i2c i3c uart can chi moesi gic dma' },
    { id: 'cmd-calcs', type: '工具', title: '晶片工程實戰計算機（FIFO 深度 / SerDes 頻寬 / UART / DDR 時序 / AXI 4KB）', route: '/dv-calculators', keywords: 'calculator fifo depth gray code bandwidth pcie ddr uart baud axi 4kb split 計算機' },
    { id: 'cmd-vplan', type: '產生器', title: 'vPlan 驗證計畫與 SVA / Covergroup 程式碼產生器', route: '/vplan-studio', keywords: 'vplan verification plan covergroup sva assertion generator markdown 驗證計畫 斷言 產生器' },
    { id: 'cmd-daily', type: '挑戰', title: '每日 5 題跨領域 DV 挑戰（SV / UVM / SoC / IP Protocol）', route: '/daily-challenge', keywords: 'daily challenge sprint streak 每日 挑戰 連勝' },
    { id: 'cmd-agentic', type: '工具', title: 'ADV 3.0 Agentic DV 閉環驗證實驗室', route: '/agentic-dv-lab', keywords: 'adv agentic spec triage waiver hitl qualification' },
    { id: 'cmd-wave', type: '工具', title: '協議波型 & SVA 除錯實驗室（APB/AHB/AXI4/SPI/CDC）', route: '/waveform-lab', keywords: 'waveform sva apb ahb axi spi cdc bug' },
    { id: 'cmd-ral', type: '工具', title: 'UVM RAL 32-bit 暫存器模擬器', route: '/ral-lab', keywords: 'ral register mirror predictor w1c ro rw poke peek' },
    { id: 'cmd-exam', type: '工具', title: 'DV 全真模擬考場與弱點診斷', route: '/mock-exam', keywords: 'mock exam test quiz 模擬考' },
    { id: 'cmd-cheat', type: '工具', title: 'DV 隨身速查手冊（SV / CRV / SVA / UVM / AMBA）', route: '/cheatsheet', keywords: 'cheatsheet 速查 表 語法' },
    { id: 'cmd-glossary', type: '辭典', title: '晶片設計與驗證中英雙語專業術語速查庫（54 筆）', route: '/glossary', keywords: 'glossary dictionary terms bilingual 術語 辭典 專有名詞 ltssm moesi skid buffer' },
    { id: 'cmd-review', type: '工具', title: '個人錯題本與連續學習統計', route: '/review', keywords: 'wrong review 錯題本 複習' },
    { id: 'cmd-interview', type: '工具', title: '跨領域面試題庫與限時白板模式（SV / UVM / Peripheral / AXI / CPU / PCIe）', route: '/interview', keywords: 'interview whiteboard peripheral interconnect cpu pcie 面試 白板' },
    { id: 'cmd-spi', type: '專案', title: 'APB-to-SPI & MX25L1605 整合實戰專案', route: '/soc-spi-project', keywords: 'spi apb flash project 專案' },
    { id: 'cmd-pro', type: '會員', title: 'SoC DV Pro 訂閱中心與恢復購買', route: '/pro', keywords: 'pro upgrade iap restore 升級 訂閱' },
    { id: 'cmd-theme', type: '設定', title: '切換深色 / 淺色介面主題', action: 'toggle-theme', keywords: 'theme dark light 主題 深色 淺色' },
];

export default function CommandPalette() {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef(null);

    useEffect(() => {
        const onKeyDown = e => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen(prev => !prev);
            } else if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        const onCustomOpen = () => setOpen(true);
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
        };
    }, []);

    useEffect(() => {
        if (open) {
            setQuery('');
            setActiveIndex(0);
            setTimeout(() => inputRef.current?.focus(), 20);
        }
    }, [open]);

    const allItems = useMemo(() => {
        if (!open) return [];
        const fnd = getFoundationChapters().map(ch => ({
            id: `fnd-${ch.id}`,
            type: `Ch0 #${ch.num}`,
            title: ch.title,
            subtitle: ch.group || ch.desc || '',
            route: `/foundation/${ch.id}`,
            search: `foundation ch0 ${ch.id} ${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase(),
        }));
        const sv = getSvChapters().map(ch => ({
            id: `sv-${ch.id}`,
            type: `SV Ch${ch.num}`,
            title: ch.title,
            subtitle: ch.group || ch.desc || '',
            route: `/sv/${ch.id}`,
            search: `sv ${ch.id} ch${ch.num} ${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase(),
        }));
        const uvm = getUvmChapters().map(ch => ({
            id: `uvm-${ch.id}`,
            type: `UVM Ch${ch.num}`,
            title: ch.title,
            subtitle: ch.group || ch.desc || '',
            route: `/uvm/${ch.id}`,
            search: `uvm ${ch.id} ch${ch.num} ${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase(),
        }));
        const soc = getSocChapters().map(ch => ({
            id: `soc-${ch.id}`,
            type: `SoC Ch${ch.num}`,
            title: ch.title,
            subtitle: ch.group || ch.desc || '',
            route: `/soc/${ch.id}`,
            search: `soc ${ch.id} ch${ch.num} ${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase(),
        }));
        const iv = getInterviewData();
        const interviewItems = [
            ...(iv.sv || []).slice(0, 40).map((q, idx) => ({
                id: `iv-sv-${idx}`,
                type: 'SV 面試',
                title: q.q || q.question || 'SV 面試題',
                subtitle: '前往面試準備題庫',
                route: '/interview',
                search: `interview sv ${q.q || q.question || ''} ${q.a || q.answer || ''}`.toLowerCase(),
            })),
            ...(iv.uvm || []).slice(0, 40).map((q, idx) => ({
                id: `iv-uvm-${idx}`,
                type: 'UVM 面試',
                title: q.q || q.question || 'UVM 面試題',
                subtitle: '前往面試準備題庫',
                route: '/interview',
                search: `interview uvm ${q.q || q.question || ''} ${q.a || q.answer || ''}`.toLowerCase(),
            })),
        ];

        const protocolItems = IP_PROTOCOLS.map(p => ({
            id: `proto-${p.id}`,
            type: 'IP 協議',
            title: p.name,
            subtitle: `${p.speedClass} · ${p.subtitle}`,
            route: `/ip-protocols?protocol=${p.id}`,
            search: `protocol ip ${p.domainId} ${p.id} ${p.name} ${p.subtitle} ${p.speedClass}`.toLowerCase(),
        }));

        const glossaryItems = GLOSSARY_TERMS.map(g => ({
            id: `gloss-${g.id}`,
            type: '術語',
            title: `${g.term}（${g.zh}）`,
            subtitle: g.shortDef.slice(0, 68),
            route: `/glossary?q=${encodeURIComponent(g.term)}`,
            search: `glossary term ${g.domain} ${g.term} ${g.zh} ${g.shortDef} ${g.dvPitfall}`.toLowerCase(),
        }));

        const commands = QUICK_COMMANDS.map(cmd => ({
            ...cmd,
            subtitle: cmd.route || '即時介面操作',
            search: `${cmd.type} ${cmd.title} ${cmd.keywords}`.toLowerCase(),
        }));

        return [...commands, ...protocolItems, ...glossaryItems, ...fnd, ...sv, ...uvm, ...soc, ...interviewItems];
    }, [open]);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return allItems.slice(0, 11);
        const tokens = q.split(/\s+/).filter(Boolean);
        return allItems
            .filter(item => tokens.every(t => item.search.includes(t)))
            .slice(0, 18);
    }, [allItems, query]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    const executeItem = item => {
        if (!item) return;
        setOpen(false);
        if (item.action === 'toggle-theme') {
            setThemePreference(readTheme() === 'dark' ? 'light' : 'dark');
            return;
        }
        if (item.route) navigate(item.route);
    };

    const handleInputKeyDown = e => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex(i => (results.length ? (i + 1) % results.length : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex(i => (results.length ? (i - 1 + results.length) % results.length : 0));
        } else if (e.key === 'Enter' && results[activeIndex]) {
            e.preventDefault();
            executeItem(results[activeIndex]);
        }
    };

    if (!open) return null;

    return (
        <div
            className="cmd-palette-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="全站快速搜尋指令面板"
            onClick={() => setOpen(false)}
        >
            <div className="cmd-palette-modal" onClick={e => e.stopPropagation()}>
                <div className="cmd-palette-header">
                    <Search size={18} color="var(--color-accent-cyan)" />
                    <input
                        ref={inputRef}
                        type="search"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        onKeyDown={handleInputKeyDown}
                        placeholder="搜尋 287 章教材、互動實驗室、面試題或輸入關鍵字（如 SVA / RAL / CDC / APB）..."
                        aria-label="輸入搜尋關鍵字"
                        className="cmd-palette-input"
                    />
                    <button type="button" onClick={() => setOpen(false)} aria-label="關閉快搜面板" className="cmd-palette-close">
                        <X size={16} />
                    </button>
                </div>

                <div className="cmd-palette-list" role="listbox">
                    {results.length === 0 ? (
                        <div className="cmd-palette-empty">找不到符合「{query}」的章節或工具，試試輸入 SVA、UVM、AXI、RAL 或 CDC。</div>
                    ) : (
                        results.map((item, idx) => {
                            const active = idx === activeIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onMouseEnter={() => setActiveIndex(idx)}
                                    onClick={() => executeItem(item)}
                                    className={`cmd-palette-item ${active ? 'active' : ''}`}
                                >
                                    <span className="cmd-palette-icon">
                                        {item.action === 'toggle-theme'
                                            ? <Sun size={14} />
                                            : item.type === '工具' || item.type === '專案' || item.type === '會員'
                                                ? <Terminal size={14} />
                                                : item.type.includes('面試')
                                                    ? <Sparkles size={14} />
                                                    : <BookOpen size={14} />}
                                    </span>
                                    <span className="cmd-palette-text">
                                        <span className="cmd-palette-title">{item.title}</span>
                                        {item.subtitle && <span className="cmd-palette-sub">{item.subtitle}</span>}
                                    </span>
                                    <span className="cmd-palette-kind">{item.type}</span>
                                </button>
                            );
                        })
                    )}
                </div>

                <div className="cmd-palette-footer">
                    <span><CornerDownLeft size={12} /> Enter 開啟</span>
                    <span>↑↓ 切換項目</span>
                    <span>Esc 關閉</span>
                </div>
            </div>
        </div>
    );
}
