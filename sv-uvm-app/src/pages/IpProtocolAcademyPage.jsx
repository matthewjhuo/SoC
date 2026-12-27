import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    Network,
    Search,
    CheckCircle2,
    Lock,
    AlertTriangle,
    Compass,
    BookOpen,
    Cpu,
    ShieldCheck,
    Activity,
    ArrowRight,
} from 'lucide-react';
import {
    IP_PROTOCOL_DOMAINS,
    IP_PROTOCOLS,
    UNIVERSAL_PROTOCOL_PLAYBOOK,
    getProtocolById,
} from '../data/ipProtocolsData';
import { canAccessIpProtocol, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';
import { PROGRESS_EVENT, readLearningProgress, recordProtocolMastered } from '../utils/learningProgress';
import MermaidChart from '../components/MermaidChart';
import CodeBlock from '../components/CodeBlock';
import Quiz from '../components/Quiz';
import PaywallBanner from '../components/PaywallBanner';

function renderRichText(text) {
    const tokens = [];
    const pattern = /\*\*(.*?)\*\*|`([^`]+)`/g;
    let lastIndex = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) tokens.push(text.slice(lastIndex, match.index));
        tokens.push(
            match[1] !== undefined
                ? <strong key={match.index}>{match[1]}</strong>
                : <code key={match.index}>{match[2]}</code>,
        );
        lastIndex = pattern.lastIndex;
    }
    if (lastIndex < text.length) tokens.push(text.slice(lastIndex));
    return tokens;
}

const PROTOCOL_WAVEFORM_MAP = {
    'i2c-i3c': 'i2c-start-ack-stability',
    'spi-qspi-ospi': 'spi-mode0',
    'amba-axi4': 'axi4-burst-wlast',
    'cpu-pipeline': 'cpu-load-use-hazard',
    'ddr4-ddr5': 'ddr5-row-conflict',
    'pcie-gen456': 'pcie-credit-replay',
};

export default function IpProtocolAcademyPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialId = searchParams.get('protocol') || IP_PROTOCOLS[0].id;
    const [selectedId, setSelectedId] = useState(() => getProtocolById(initialId).id);
    const [activeDomain, setActiveDomain] = useState('all');
    const [query, setQuery] = useState('');
    const [showPlaybook, setShowPlaybook] = useState(true);
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [masteryBanner, setMasteryBanner] = useState('');

    useEffect(() => {
        const paramId = searchParams.get('protocol');
        if (paramId && IP_PROTOCOLS.some(p => p.id === paramId)) {
            setSelectedId(paramId);
            setMasteryBanner('');
        }
    }, [searchParams]);

    useEffect(() => {
        const refreshEntitlement = () => setEntitlement(readEntitlement());
        const refreshProgress = () => setProgress(readLearningProgress());
        window.addEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
        window.addEventListener(PROGRESS_EVENT, refreshProgress);
        window.addEventListener('storage', refreshEntitlement);
        window.addEventListener('storage', refreshProgress);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refreshEntitlement);
            window.removeEventListener(PROGRESS_EVENT, refreshProgress);
            window.removeEventListener('storage', refreshEntitlement);
            window.removeEventListener('storage', refreshProgress);
        };
    }, []);

    const filteredProtocols = useMemo(() => {
        const q = query.trim().toLowerCase();
        return IP_PROTOCOLS.filter(proto => {
            if (activeDomain !== 'all' && proto.domainId !== activeDomain) return false;
            if (!q) return true;
            return `${proto.name} ${proto.subtitle} ${proto.speedClass} ${proto.learningTips.join(' ')}`.toLowerCase().includes(q);
        });
    }, [activeDomain, query]);

    const protocol = useMemo(() => getProtocolById(selectedId), [selectedId]);
    const domainMeta = IP_PROTOCOL_DOMAINS.find(d => d.id === protocol.domainId) || IP_PROTOCOL_DOMAINS[0];
    const unlocked = canAccessIpProtocol(protocol, entitlement);
    const masteredMap = progress.protocolsMastered || {};
    const masteredCount = IP_PROTOCOLS.filter(p => masteredMap[p.id]).length;

    const handleSelectProtocol = id => {
        setSelectedId(id);
        setMasteryBanner('');
        setSearchParams({ protocol: id }, { replace: true });
    };

    const handleQuizComplete = (score, total) => {
        if (score === total && total > 0) {
            const res = recordProtocolMastered(undefined, protocol.id);
            if (res.saved) setProgress(res.progress);
            setMasteryBanner(`🎉 恭喜全對通過「${protocol.name}」情境自檢，已計入 IP Protocol 掌握清單！`);
        } else {
            setMasteryBanner(`本輪答對 ${score}/${total} 題，建議重看上方高頻踩雷清單後再次挑戰。`);
        }
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1040px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '10px' }}>
                <div>
                    <h1 style={{ marginBottom: '8px' }}>IP Protocol 實戰學院</h1>
                    <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, maxWidth: '70ch' }}>
                        跨越 Peripheral、On-Chip 匯流排、CPU 架構、Memory/DMA 到 High-Speed SerDes / Chiplet，用資深晶片工程師的分層心法、互動架構圖與高頻踩雷清單，在幾天內掌握任何 500 頁協議規格。
                    </p>
                </div>
                <div className="card" style={{ padding: '12px 16px', minWidth: '180px' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>已掌握協議進度</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-accent-cyan)', fontVariantNumeric: 'tabular-nums' }}>
                        {masteredCount} / {IP_PROTOCOLS.length}
                    </div>
                </div>
            </div>

            {/* Universal 5-Step IP Protocol Mastery Playbook */}
            <section className="card" style={{ marginBottom: '24px' }} aria-label="通用 IP 協議快速學習五步法">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: showPlaybook ? '16px' : 0 }}>
                    <h2 style={{ fontSize: '1.18rem', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <Compass size={19} color="var(--color-accent-cyan)" /> 通用 IP Protocol 5 步快速上手心法（面對任何陌生 500 頁 Spec 通用）
                    </h2>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                        onClick={() => setShowPlaybook(v => !v)}
                    >
                        {showPlaybook ? '收合心法' : '展開 5 步心法'}
                    </button>
                </div>

                {showPlaybook && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                        {UNIVERSAL_PROTOCOL_PLAYBOOK.map(item => (
                            <div key={item.step} style={{ padding: '14px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border-hover)' }}>
                                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-accent-cyan)', marginBottom: '4px' }}>
                                    Step {item.step} · {item.title}
                                </div>
                                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '8px' }}>
                                    {item.focus}
                                </div>
                                <ul style={{ paddingLeft: '18px', margin: 0, fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                                    {item.tactics.map((t, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{renderRichText(t)}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Domain Filter + Instant Search */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                        type="button"
                        className={`btn ${activeDomain === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.82rem', padding: '6px 12px' }}
                        onClick={() => setActiveDomain('all')}
                    >
                        全部領域 ({IP_PROTOCOLS.length})
                    </button>
                    {IP_PROTOCOL_DOMAINS.map(dom => {
                        const count = IP_PROTOCOLS.filter(p => p.domainId === dom.id).length;
                        return (
                            <button
                                key={dom.id}
                                type="button"
                                className={`btn ${activeDomain === dom.id ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ fontSize: '0.82rem', padding: '6px 12px' }}
                                onClick={() => setActiveDomain(dom.id)}
                            >
                                {dom.shortLabel} ({count})
                            </button>
                        );
                    })}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '10px', background: 'var(--color-bg-card)', border: '1px solid var(--color-border-hover)' }}>
                    <Search size={16} color="var(--color-text-muted)" />
                    <input
                        type="search"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="快速篩選協議（如 PCIe、DDR5、I2C、CAN-FD、CHI、MOESI、USB4、100G、UCIe、CXL）..."
                        aria-label="篩選 IP 協議"
                        style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--color-text-primary)', fontSize: '0.88rem', outline: 'none' }}
                    />
                </div>
            </div>

            {/* Protocol Selector Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px', marginBottom: '24px' }}>
                {filteredProtocols.map(item => {
                    const dom = IP_PROTOCOL_DOMAINS.find(d => d.id === item.domainId);
                    const allowed = canAccessIpProtocol(item, entitlement);
                    const active = item.id === protocol.id;
                    const mastered = Boolean(masteredMap[item.id]);
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectProtocol(item.id)}
                            className="card"
                            style={{
                                textAlign: 'left',
                                cursor: 'pointer',
                                padding: '12px 14px',
                                borderColor: active ? (dom?.accent || 'var(--color-accent-cyan)') : 'var(--color-border)',
                                background: active ? 'var(--color-bg-tertiary)' : 'var(--color-bg-card)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', fontWeight: 700, color: dom?.accent || 'var(--color-accent-cyan)', marginBottom: '4px' }}>
                                <span>{dom?.shortLabel} · {allowed ? 'FREE' : 'PRO'}</span>
                                {mastered ? <CheckCircle2 size={14} color="var(--color-accent-cyan)" /> : !allowed ? <Lock size={12} color="var(--color-accent-yellow)" /> : null}
                            </div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '3px' }}>{item.name}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{item.speedClass}</div>
                        </button>
                    );
                })}
            </div>

            {/* Selected Protocol Deep-Dive Workbench */}
            <article className="card" style={{ padding: '26px' }} aria-label={`${protocol.name} 深度學習指南`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: domainMeta.accent, marginBottom: '4px' }}>
                            {domainMeta.label} · {protocol.speedClass}
                        </div>
                        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{protocol.name}</h2>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        {PROTOCOL_WAVEFORM_MAP[protocol.id] && (
                            <Link
                                to={`/waveform-lab?scenario=${PROTOCOL_WAVEFORM_MAP[protocol.id]}`}
                                className="btn btn-secondary"
                                style={{ fontSize: '0.8rem', padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            >
                                <Activity size={14} /> 互動波型與 SVA 演練 <ArrowRight size={13} />
                            </Link>
                        )}
                        {masteredMap[protocol.id] && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent-cyan)' }}>
                                <CheckCircle2 size={16} /> 已通過情境自檢
                            </span>
                        )}
                    </div>
                </div>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.96rem', lineHeight: 1.7, marginBottom: '20px' }}>{protocol.subtitle}</p>

                {!unlocked ? (
                    <PaywallBanner
                        title={`解鎖完整 IP 協議實戰指南：${protocol.name}`}
                        description="免費版開放 5 大領域代表協議（I2C/I3C、AXI4、CPU Pipeline、DDR4/5、PCIe Gen4/5/6）與通用 5 步心法；升級 SoC DV Pro 立即解鎖全部 15 種工業協議深度心法、架構圖、SVA 檢核與 30 題情境測驗。"
                        highlights={[
                            `涵蓋 ${protocol.name} 的實戰學習心法、關鍵訊號解剖與互動架構圖`,
                            '包含高頻實矽踩雷清單、SVA/Coverage 必測紅線與情境自檢',
                        ]}
                        onUnlocked={setEntitlement}
                    />
                ) : (
                    <>
                        {/* 1. Senior Learning Mental Models */}
                        <section style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <BookOpen size={17} color={domainMeta.accent} /> 快速上手學習心法
                            </h3>
                            <ul style={{ paddingLeft: '20px', color: 'var(--color-text-primary)', lineHeight: 1.8 }}>
                                {protocol.learningTips.map((tip, idx) => (
                                    <li key={idx} style={{ marginBottom: '6px' }}>{renderRichText(tip)}</li>
                                ))}
                            </ul>
                        </section>

                        {/* 2. Interactive Mermaid Architecture / FSM Diagram */}
                        <section style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <Network size={17} color="var(--color-accent-blue)" /> 協議架構與狀態機互動圖解
                            </h3>
                            <MermaidChart chart={protocol.mermaid} title={`${protocol.name} 架構／流程圖`} />
                        </section>

                        {/* 3. Key Signals & Channels Table */}
                        <section style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <Cpu size={17} color="var(--color-accent-cyan)" /> 關鍵訊號與通道解剖
                            </h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table className="info-table" style={{ margin: 0 }}>
                                    <thead>
                                        <tr>
                                            <th>訊號 / 通道 / 層級</th>
                                            <th>工程角色與波型觀察重點</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {protocol.keySignals.map(row => (
                                            <tr key={row.signal}>
                                                <td><code>{row.signal}</code></td>
                                                <td>{row.role}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* 4. Top Real-Silicon Bug Traps + SVA Checklist */}
                        <section style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <AlertTriangle size={17} color="var(--color-accent-pink)" /> 高頻實矽踩雷與必檢清單
                            </h3>
                            <div style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(247, 37, 133, 0.08)', border: '1px solid rgba(247, 37, 133, 0.28)', marginBottom: '14px' }}>
                                <ul style={{ paddingLeft: '18px', margin: 0, lineHeight: 1.75, color: 'var(--color-text-primary)', fontSize: '0.9rem' }}>
                                    {protocol.bugTraps.map((trap, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{renderRichText(trap)}</li>)}
                                </ul>
                            </div>
                            <CodeBlock code={protocol.svaChecklist} lang="verilog" title={`${protocol.name} — SVA & Testplan 檢查重點`} />
                        </section>

                        {/* 5. Scenario Self-Check Quiz */}
                        <section>
                            <h3 style={{ fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                <ShieldCheck size={17} color="var(--color-accent-purple)" /> 協議情境自檢（全對即標記掌握）
                            </h3>
                            {masteryBanner && (
                                <div role="status" className="card" style={{ marginBottom: '12px', padding: '10px 14px', borderColor: 'rgba(6, 214, 160, 0.45)', color: 'var(--color-accent-cyan)', fontSize: '0.88rem' }}>
                                    {masteryBanner}
                                </div>
                            )}
                            <Quiz key={`proto-${protocol.id}`} questions={protocol.quiz} onComplete={handleQuizComplete} />
                        </section>
                    </>
                )}
            </article>
        </div>
    );
}
