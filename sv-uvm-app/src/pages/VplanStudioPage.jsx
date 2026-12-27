import { useEffect, useMemo, useState } from 'react';
import { FileCode2, ClipboardCheck, Copy, Check, Download, Lock, Terminal, AlertTriangle, Sparkles } from 'lucide-react';
import {
    SVA_PATTERNS,
    VPLAN_SCOPE_OPTIONS,
    VPLAN_TEMPLATES,
    buildVplanOutput,
    synthesizeSvaCode,
} from '../utils/vplanStudioEngine';
import {
    canAccessSvaPattern,
    canAccessVplanTemplate,
    ENTITLEMENT_EVENT,
    readEntitlement,
} from '../utils/entitlements';
import PaywallBanner from '../components/PaywallBanner';

const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid var(--color-border-hover)',
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.88rem',
};

function triggerTextDownload(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function renderInlineCode(text) {
    if (!text) return null;
    return String(text).split(/(`[^`]+`)/g).map((part, idx) => {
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

export default function VplanStudioPage() {
    const [mode, setMode] = useState('vplan'); // 'vplan' | 'sva'
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [copiedKey, setCopiedKey] = useState(null);

    // vPlan state
    const [templateId, setTemplateId] = useState(VPLAN_TEMPLATES[0].id);
    const [selectedScopes, setSelectedScopes] = useState(
        () => VPLAN_SCOPE_OPTIONS.filter(s => s.defaultOn).map(s => s.id),
    );
    const [methodology, setMethodology] = useState('hybrid');

    // SVA synthesizer state
    const [patternId, setPatternId] = useState(SVA_PATTERNS[0].id);
    const [svaParams, setSvaParams] = useState(() => ({ ...SVA_PATTERNS[0].defaults }));

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const vplanOut = useMemo(
        () => buildVplanOutput(templateId, selectedScopes, methodology),
        [templateId, selectedScopes, methodology],
    );

    const svaOut = useMemo(
        () => synthesizeSvaCode(patternId, svaParams),
        [patternId, svaParams],
    );

    const templateUnlocked = canAccessVplanTemplate(templateId, entitlement);
    const patternUnlocked = canAccessSvaPattern(patternId, entitlement);

    const handleToggleScope = scopeId => {
        setSelectedScopes(prev => {
            if (prev.includes(scopeId)) {
                return prev.length > 1 ? prev.filter(x => x !== scopeId) : prev;
            }
            return [...prev, scopeId];
        });
    };

    const handleSelectPattern = nextId => {
        setPatternId(nextId);
        const found = SVA_PATTERNS.find(p => p.id === nextId);
        if (found) setSvaParams({ ...found.defaults });
    };

    const handleCopy = async (key, text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(k => (k === key ? null : k)), 1800);
        } catch {
            // Clipboard may be unavailable in restricted contexts
        }
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1060px', margin: '0 auto' }}>
            <div className="chapter-tag" style={{ background: 'rgba(155,93,229,0.14)', color: 'var(--color-accent-purple)', borderColor: 'rgba(155,93,229,0.35)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} /> 工業級驗證工程藍圖工作台
            </div>
            <h1 style={{ marginBottom: '8px' }}>vPlan 驗證計畫與 SVA / Covergroup 產生器</h1>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
                將協議知識直接轉化為可落地工程產物：一鍵客製 6 大晶片 IP 領域的 <strong>Verification Plan (Markdown)</strong> 與對應 <strong>SystemVerilog Covergroup</strong>，並透過參數化介面即時合成防空洞通過（Anti-Vacuous-Pass）的 <strong>SVA 斷言</strong>。
            </p>

            <div className="card" role="note" style={{ marginBottom: '20px', padding: '12px 16px', borderColor: 'rgba(76, 201, 240, 0.3)', fontSize: '0.84rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Terminal size={16} color="var(--color-accent-blue)" style={{ flexShrink: 0 }} />
                <span>
                    <strong>工程邊界聲明</strong>：本工作台離線產出標準架構藍圖與語法骨架，實際專案 Tape-Out 簽核仍須依具體 RTL 介面規格調整並於商用 EDA 模擬器／Formal 工具完成編譯驗證。
                </span>
            </div>

            {/* Mode Switcher */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '22px' }}>
                <button
                    type="button"
                    className={`btn ${mode === 'vplan' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setMode('vplan')}
                >
                    <ClipboardCheck size={16} /> vPlan 驗證計畫與 Covergroup（{VPLAN_TEMPLATES.length} 套 IP）
                </button>
                <button
                    type="button"
                    className={`btn ${mode === 'sva' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setMode('sva')}
                >
                    <FileCode2 size={16} /> SVA 參數化斷言合成器（{SVA_PATTERNS.length} 種模式）
                </button>
            </div>

            {mode === 'vplan' && (
                <>
                    {/* IP Template Selector */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }} role="tablist" aria-label="vPlan IP 範本選單">
                        {VPLAN_TEMPLATES.map(tpl => {
                            const allowed = canAccessVplanTemplate(tpl.id, entitlement);
                            const active = tpl.id === templateId;
                            return (
                                <button
                                    key={tpl.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setTemplateId(tpl.id)}
                                    style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                                >
                                    {!allowed && <Lock size={12} />}
                                    {tpl.name}
                                </button>
                            );
                        })}
                    </div>

                    {!templateUnlocked ? (
                        <PaywallBanner
                            title={`解鎖高階 IP 驗證計畫範本：${vplanOut.template.name}`}
                            description="免費版完整開放 AXI4 + SG-DMA 與 SPI / QSPI Flash 控制器兩套驗證計畫與 Covergroup 產生器；升級 SoC DV Pro 立即解鎖 I2C/I3C、PCIe Gen5、DDR5 與多核 MOESI 快取一致性全套工程範本。"
                            onUnlocked={setEntitlement}
                        />
                    ) : (
                        <>
                            <section className="card" style={{ padding: '20px', marginBottom: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                                    <div>
                                        <span style={{ fontSize: '0.76rem', color: 'var(--color-accent-cyan)', fontWeight: 700 }}>{vplanOut.template.domain}</span>
                                        <h2 style={{ fontSize: '1.2rem', margin: '4px 0 6px' }}>{vplanOut.template.name}</h2>
                                        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>{vplanOut.template.summary}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                        <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem' }} onClick={() => handleCopy('vplan-md', vplanOut.markdown)}>
                                            {copiedKey === 'vplan-md' ? <Check size={14} /> : <Copy size={14} />}
                                            {copiedKey === 'vplan-md' ? '已複製 Markdown' : '複製 vPlan Markdown'}
                                        </button>
                                        <button type="button" className="btn btn-primary" style={{ fontSize: '0.8rem' }} onClick={() => triggerTextDownload(`${vplanOut.template.id}-vplan.md`, vplanOut.markdown)}>
                                            <Download size={14} /> 匯出 .md
                                        </button>
                                    </div>
                                </div>

                                {/* Scope Checkboxes + Methodology */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', marginBottom: '14px' }}>
                                    {VPLAN_SCOPE_OPTIONS.map(opt => {
                                        const checked = selectedScopes.includes(opt.id);
                                        return (
                                            <label
                                                key={opt.id}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    padding: '8px 10px',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.82rem',
                                                    border: `1px solid ${checked ? 'rgba(6,214,160,0.45)' : 'var(--color-border)'}`,
                                                    background: checked ? 'rgba(6,214,160,0.08)' : 'transparent',
                                                }}
                                            >
                                                <input type="checkbox" checked={checked} onChange={() => handleToggleScope(opt.id)} />
                                                <span>{opt.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>驗證方法學：</span>
                                    {[
                                        ['uvm', 'UVM Constrained-Random'],
                                        ['formal_sva', 'Formal SVA'],
                                        ['hybrid', 'UVM + Formal Hybrid'],
                                    ].map(([id, label]) => (
                                        <button
                                            key={id}
                                            type="button"
                                            className={`btn ${methodology === id ? 'btn-primary' : 'btn-secondary'}`}
                                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                                            onClick={() => setMethodology(id)}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                    <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', color: 'var(--color-accent-cyan)' }}>
                                        已生成 {vplanOut.items.length} 項需求（P0: {vplanOut.p0Count} · P1: {vplanOut.p1Count}）
                                    </span>
                                </div>
                            </section>

                            {/* Structured vPlan Table */}
                            <section className="card" style={{ padding: '18px', marginBottom: '20px', overflowX: 'auto' }}>
                                <h3 style={{ fontSize: '1.02rem', marginBottom: '12px' }}>📋 結構化 Verification Plan 追蹤矩陣</h3>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', minWidth: '720px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--color-border-hover)', textAlign: 'left', color: 'var(--color-text-muted)' }}>
                                            <th style={{ padding: '8px' }}>ID</th>
                                            <th style={{ padding: '8px' }}>等級</th>
                                            <th style={{ padding: '8px' }}>驗證項目</th>
                                            <th style={{ padding: '8px' }}>激勵策略 (Stimulus)</th>
                                            <th style={{ padding: '8px' }}>檢查器 / SVA</th>
                                            <th style={{ padding: '8px' }}>覆蓋率目標</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vplanOut.items.map(it => (
                                            <tr key={it.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                <td style={{ padding: '9px 8px', fontFamily: 'var(--font-mono)', color: 'var(--color-accent-cyan)', whiteSpace: 'nowrap' }}>{it.id}</td>
                                                <td style={{ padding: '9px 8px' }}>
                                                    <span style={{
                                                        padding: '2px 7px',
                                                        borderRadius: '999px',
                                                        fontWeight: 700,
                                                        fontSize: '0.72rem',
                                                        background: it.priority === 'P0' ? 'rgba(247,37,133,0.16)' : 'rgba(76,201,240,0.16)',
                                                        color: it.priority === 'P0' ? '#fda4af' : 'var(--color-accent-blue)',
                                                    }}>
                                                        {it.priority}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '9px 8px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{it.feature}</td>
                                                <td style={{ padding: '9px 8px', color: 'var(--color-text-secondary)' }}>{it.stimulus}</td>
                                                <td style={{ padding: '9px 8px', color: 'var(--color-text-secondary)' }}>{it.checker}</td>
                                                <td style={{ padding: '9px 8px', color: 'var(--color-accent-yellow)' }}>{it.coverage}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </section>

                            {/* Auto-generated Covergroup Code */}
                            <section className="card" style={{ padding: '18px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                                    <h3 style={{ fontSize: '1.02rem', margin: 0 }}>🧬 自動對應之 SystemVerilog Covergroup 骨架</h3>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button type="button" className="btn btn-secondary" style={{ fontSize: '0.78rem' }} onClick={() => handleCopy('vplan-cg', vplanOut.covergroupCode)}>
                                            {copiedKey === 'vplan-cg' ? <Check size={14} /> : <Copy size={14} />}
                                            {copiedKey === 'vplan-cg' ? '已複製 SV' : '複製 Covergroup'}
                                        </button>
                                        <button type="button" className="btn btn-secondary" style={{ fontSize: '0.78rem' }} onClick={() => triggerTextDownload(`${vplanOut.template.covergroupName}.sv`, vplanOut.covergroupCode)}>
                                            <Download size={14} /> 下載 .sv
                                        </button>
                                    </div>
                                </div>
                                <pre style={{ margin: 0, padding: '14px', borderRadius: '10px', background: 'rgba(10,14,26,0.85)', border: '1px solid var(--color-border)', overflowX: 'auto', fontSize: '0.82rem', lineHeight: 1.6, fontFamily: 'var(--font-mono)', color: '#d4f5ee' }}>
                                    <code>{vplanOut.covergroupCode}</code>
                                </pre>
                            </section>
                        </>
                    )}
                </>
            )}

            {mode === 'sva' && (
                <>
                    {/* SVA Pattern Selector */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }} role="tablist" aria-label="SVA 斷言樣板選單">
                        {SVA_PATTERNS.map(pat => {
                            const allowed = canAccessSvaPattern(pat.id, entitlement);
                            const active = pat.id === patternId;
                            return (
                                <button
                                    key={pat.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => handleSelectPattern(pat.id)}
                                    style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                                >
                                    {!allowed && <Lock size={12} />}
                                    {pat.name}
                                </button>
                            );
                        })}
                    </div>

                    {!patternUnlocked ? (
                        <PaywallBanner
                            title={`解鎖高階 SVA 斷言合成樣板：${svaOut.pattern.name}`}
                            description="免費版完整開放 Valid/Ready 穩定性、Request→Ack 有界視窗與 $onehot0 仲裁器 3 種高頻 SVA；升級 SoC DV Pro 立即解鎖 FIFO Overflow、CDC MCP 資料凍結與 AXI4 4KB 防跨頁斷言合成器。"
                            onUnlocked={setEntitlement}
                        />
                    ) : (
                        <section className="card" style={{ padding: '22px' }}>
                            <div style={{ marginBottom: '14px' }}>
                                <span style={{ fontSize: '0.76rem', color: 'var(--color-accent-purple)', fontWeight: 700 }}>{svaOut.pattern.category}</span>
                                <h2 style={{ fontSize: '1.2rem', margin: '4px 0 6px' }}>{svaOut.pattern.name}</h2>
                                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-secondary)' }}>{renderInlineCode(svaOut.pattern.desc)}</p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                                {[
                                    ['clk', '時脈訊號 (clk)'],
                                    ['rstN', '低態重置 (rst_n)'],
                                    ['sigA', '主控訊號 A'],
                                    ['sigB', '回應/條件訊號 B'],
                                    ['payload', '資料/目標訊號'],
                                    ['minCyc', '最小拍數 (min)'],
                                    ['maxCyc', '最大拍數 (max)'],
                                ].map(([field, label]) => (
                                    <label key={field} style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.78rem', color: 'var(--color-text-secondary)' }}>
                                        <span>{label}</span>
                                        <input
                                            type={field === 'minCyc' || field === 'maxCyc' ? 'number' : 'text'}
                                            value={svaParams[field] ?? ''}
                                            onChange={e => setSvaParams(prev => ({ ...prev, [field]: e.target.value }))}
                                            style={inputStyle}
                                        />
                                    </label>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                                <strong style={{ fontSize: '0.92rem' }}>⚡ 即時合成之 SVA Assertion + Anti-Vacuous Cover Property</strong>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem' }} onClick={() => handleCopy('sva-code', svaOut.code)}>
                                        {copiedKey === 'sva-code' ? <Check size={14} /> : <Copy size={14} />}
                                        {copiedKey === 'sva-code' ? '已複製 SVA' : '複製 SVA 程式碼'}
                                    </button>
                                    <button type="button" className="btn btn-primary" style={{ fontSize: '0.8rem' }} onClick={() => triggerTextDownload(`${svaOut.pattern.id}.sv`, svaOut.code)}>
                                        <Download size={14} /> 下載 .sv
                                    </button>
                                </div>
                            </div>

                            <pre style={{ margin: '0 0 14px', padding: '14px', borderRadius: '10px', background: 'rgba(10,14,26,0.85)', border: '1px solid var(--color-border)', overflowX: 'auto', fontSize: '0.84rem', lineHeight: 1.65, fontFamily: 'var(--font-mono)', color: '#d4f5ee' }}>
                                <code>{svaOut.code}</code>
                            </pre>

                            <div style={{ padding: '11px 14px', borderRadius: '8px', background: 'rgba(255,214,10,0.07)', border: '1px solid rgba(255,214,10,0.25)', fontSize: '0.83rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                <AlertTriangle size={15} color="var(--color-accent-yellow)" style={{ flexShrink: 0, marginTop: '2px' }} />
                                <span><strong>資深 DV 提醒：</strong>{renderInlineCode(svaOut.pattern.pitfall)}</span>
                            </div>
                        </section>
                    )}
                </>
            )}
        </div>
    );
}
