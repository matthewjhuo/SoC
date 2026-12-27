import { useEffect, useMemo, useState } from 'react';
import { Calculator, Lock, CheckCircle2, AlertTriangle, Terminal } from 'lucide-react';
import {
    calcAsyncFifoDepth,
    calcDdrTimingCycles,
    calcHighSpeedBandwidth,
    calcUartTimingMargin,
    LINK_PROTOCOL_PRESETS,
    splitAxi4KbBursts,
} from '../utils/siliconCalculatorsEngine';
import { canAccessCalculatorTab, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';
import PaywallBanner from '../components/PaywallBanner';

const CALC_TABS = [
    { id: 'async-fifo', label: '異步 FIFO / CDC 深度', tier: 'free' },
    { id: 'hs-bw', label: '高速 SerDes / DDR 頻寬', tier: 'free' },
    { id: 'uart-margin', label: 'UART Baud 漂移容忍度', tier: 'pro' },
    { id: 'ddr-timing', label: 'DDR ns ↔ CK 時序', tier: 'pro' },
    { id: 'axi-4kb', label: 'AXI 4KB 跨頁自動拆包', tier: 'pro' },
];

const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid var(--color-border-hover)',
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
};

export default function SiliconCalculatorsPage() {
    const [activeTab, setActiveTab] = useState('async-fifo');
    const [entitlement, setEntitlement] = useState(() => readEntitlement());

    // 1. Async FIFO state
    const [fifoInput, setFifoInput] = useState({ writeMhz: 200, readMhz: 150, burstLen: 64, writeIdleCycles: 0, readIdleCycles: 0 });
    // 2. High-Speed BW state
    const [hsInput, setHsInput] = useState({ presetId: 'pcie-g5', lanes: 8, internalBusBits: 256 });
    // 3. UART state
    const [uartInput, setUartInput] = useState({ sysClkMhz: 50, targetBaud: 115200, txOscErrorPct: 1.0, rxOscErrorPct: 1.0, frameBits: 10, oversample: 16 });
    // 4. DDR timing state
    const [ddrInput, setDdrInput] = useState({ dataRateMtps: 6400, tClNs: 13.75, tRcdNs: 13.75, tRpNs: 13.75, tRasNs: 32, tRfcNs: 295, tRefiUs: 3.9 });
    // 5. AXI 4KB splitter state
    const [axiInput, setAxiInput] = useState({ startAddrHex: '0x10000FFC', totalBytes: 64, beatBytes: 4 });

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const fifoRes = useMemo(() => calcAsyncFifoDepth(fifoInput), [fifoInput]);
    const hsRes = useMemo(() => calcHighSpeedBandwidth(hsInput), [hsInput]);
    const uartRes = useMemo(() => calcUartTimingMargin(uartInput), [uartInput]);
    const ddrRes = useMemo(() => calcDdrTimingCycles(ddrInput), [ddrInput]);
    const axiRes = useMemo(() => splitAxi4KbBursts(axiInput), [axiInput]);

    const currentTabMeta = CALC_TABS.find(t => t.id === activeTab) || CALC_TABS[0];
    const unlocked = canAccessCalculatorTab(activeTab, entitlement);

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1020px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <Calculator size={28} color="var(--color-accent-cyan)" /> 晶片工程實戰計算機工作台
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
                涵蓋 Peripheral、Interconnect、Memory 到 High-Speed SerDes 每日設計與驗證必用的 5 大確定性工程計算工具，100% 離線即時運算並附上推導公式。
            </p>

            <div className="card" role="note" style={{ marginBottom: '20px', padding: '12px 16px', borderColor: 'rgba(76, 201, 240, 0.3)', fontSize: '0.84rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Terminal size={16} color="var(--color-accent-blue)" style={{ flexShrink: 0 }} />
                <span>
                    <strong>工程參考聲明</strong>：本工具依據標準協定公式（IEEE / JEDEC / AMBA / PCI-SIG）進行快速估算與教學檢核，正式晶片 Tape-Out 簽核仍須以專案 RTL / STA / 商用 EDA 模擬結果為準。
                </span>
            </div>

            {/* Calculator Selector */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '22px' }} role="tablist" aria-label="晶片工程計算機選單">
                {CALC_TABS.map(tab => {
                    const allowed = canAccessCalculatorTab(tab.id, entitlement);
                    const active = tab.id === activeTab;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {!allowed && <Lock size={12} />}
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {!unlocked ? (
                <PaywallBanner
                    title={`解鎖進階晶片工程計算機：${currentTabMeta.label}`}
                    description="免費版完整開放「異步 FIFO / CDC 深度計算」與「高速 SerDes / DDR 頻寬計算」；升級 SoC DV Pro 解鎖 UART Baud 容忍度、DDR ns↔CK 時序與 AXI 4KB 自動拆包驗證工具。"
                    onUnlocked={setEntitlement}
                />
            ) : (
                <section className="card" style={{ padding: '24px' }} aria-label={currentTabMeta.label}>
                    {/* 1. ASYNC FIFO */}
                    {activeTab === 'async-fifo' && (
                        <>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>異步 FIFO 最小深度與 Gray-Code 指標計算</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                                {[
                                    ['writeMhz', 'Write Clock (MHz)'],
                                    ['readMhz', 'Read Clock (MHz)'],
                                    ['burstLen', '最大 Burst 筆數 (B)'],
                                    ['writeIdleCycles', '寫端每筆 Idle 拍數'],
                                    ['readIdleCycles', '讀端每筆 Idle 拍數'],
                                ].map(([key, label]) => (
                                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                        <span>{label}</span>
                                        <input
                                            type="number"
                                            min={0}
                                            step="any"
                                            value={fifoInput[key]}
                                            onChange={e => setFifoInput(prev => ({ ...prev, [key]: e.target.value }))}
                                            style={inputStyle}
                                        />
                                    </label>
                                ))}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                <MetricBox label="理論最小深度" value={`${fifoRes.minDepth} entries`} accent="var(--color-accent-blue)" />
                                <MetricBox label="建議安全深度 (2^N)" value={`${fifoRes.safePowerOf2} entries`} accent="var(--color-accent-cyan)" />
                                <MetricBox label="Gray 指標位寬" value={`${fifoRes.grayPointerBits} bits`} accent="var(--color-accent-purple)" />
                                <MetricBox label="寫入突發耗時" value={`${fifoRes.burstDurationNs} ns`} accent="var(--color-accent-yellow)" />
                            </div>
                            <p style={{ padding: '12px 14px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', fontSize: '0.88rem', color: 'var(--color-text-primary)', margin: 0 }}>
                                📐 {fifoRes.formulaNote}
                            </p>
                        </>
                    )}

                    {/* 2. HIGH-SPEED BANDWIDTH */}
                    {activeTab === 'hs-bw' && (
                        <>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>高速 SerDes / Chiplet / DDR 編碼效率與內部匯流排計算</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>高速協議預設</span>
                                    <select
                                        value={hsInput.presetId}
                                        onChange={e => {
                                            const p = LINK_PROTOCOL_PRESETS.find(x => x.id === e.target.value);
                                            setHsInput(prev => ({ ...prev, presetId: e.target.value, lanes: p?.defaultLanes || prev.lanes }));
                                        }}
                                        style={inputStyle}
                                    >
                                        {LINK_PROTOCOL_PRESETS.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                                    </select>
                                </label>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>通道數（Lanes / DQ Width）</span>
                                    <input type="number" min={1} value={hsInput.lanes} onChange={e => setHsInput(prev => ({ ...prev, lanes: e.target.value }))} style={inputStyle} />
                                </label>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>內部控制器匯流排寬度（bits）</span>
                                    <select value={hsInput.internalBusBits} onChange={e => setHsInput(prev => ({ ...prev, internalBusBits: Number(e.target.value) }))} style={inputStyle}>
                                        {[64, 128, 256, 512, 1024].map(b => <option key={b} value={b}>{b}-bit datapath</option>)}
                                    </select>
                                </label>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                <MetricBox label="原始線速 (Raw)" value={`${hsRes.rawLineRateGbps} Gbps`} accent="var(--color-accent-blue)" />
                                <MetricBox label="有效淨頻寬" value={`${hsRes.effectiveGBps} GB/s`} accent="var(--color-accent-cyan)" />
                                <MetricBox label="編碼效率" value={`${hsRes.encodingPercent}%`} accent="var(--color-accent-purple)" />
                                <MetricBox label={`${hsRes.internalBusBits}-bit 所需核心時脈`} value={`${hsRes.requiredInternalClkMhz} MHz`} accent="var(--color-accent-yellow)" />
                            </div>
                            <p style={{ padding: '12px 14px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', fontSize: '0.88rem', color: 'var(--color-text-primary)', margin: 0 }}>
                                ⚡ 編碼規則：{hsRes.preset.encodingLabel}。若採用 {hsRes.internalBusBits}-bit 內部資料路徑，控制器時脈至少須達 <strong>{hsRes.requiredInternalClkMhz} MHz</strong> 才能跑滿線速（Line-Rate）。
                            </p>
                        </>
                    )}

                    {/* 3. UART DRIFT */}
                    {activeTab === 'uart-margin' && (
                        <>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>UART 除頻誤差與 10-bit 累積時脈漂移檢核</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                                {[
                                    ['sysClkMhz', '系統時脈 (MHz)'],
                                    ['targetBaud', '目標 Baud Rate'],
                                    ['txOscErrorPct', 'TX 晶振誤差 (%)'],
                                    ['rxOscErrorPct', 'RX 晶振誤差 (%)'],
                                    ['frameBits', '總訊框位元 (8N1=10)'],
                                    ['oversample', '過採樣倍率 (16 / 8)'],
                                ].map(([key, label]) => (
                                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                        <span>{label}</span>
                                        <input type="number" step="any" value={uartInput[key]} onChange={e => setUartInput(prev => ({ ...prev, [key]: e.target.value }))} style={inputStyle} />
                                    </label>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                <MetricBox label="整數除頻值" value={`${uartRes.intDiv}`} accent="var(--color-accent-blue)" />
                                <MetricBox label="實際 Baud / 除頻誤差" value={`${uartRes.actualBaud} (${uartRes.divErrorPct}%)`} accent="var(--color-accent-purple)" />
                                <MetricBox label="總累積漂移誤差" value={`${uartRes.totalDriftPct}%`} accent={uartRes.pass ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)'} />
                                <MetricBox label="安全上限" value={`< ${uartRes.maxAllowablePct}%`} accent="var(--color-accent-yellow)" />
                            </div>
                            <div role="status" style={{ padding: '12px 14px', borderRadius: '8px', background: uartRes.pass ? 'rgba(6,214,160,0.12)' : 'rgba(247,37,133,0.12)', border: `1px solid ${uartRes.pass ? 'rgba(6,214,160,0.4)' : 'rgba(247,37,133,0.4)'}`, display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: uartRes.pass ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)' }}>
                                {uartRes.pass ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                                {uartRes.pass ? 'PASS：總時脈漂移落於 Stop Bit 安全取樣視窗內。' : 'FAIL：總時脈漂移超過安全上限，將發生 Framing Error！請改用分數除頻器或更精準時脈。'}
                            </div>
                        </>
                    )}

                    {/* 4. DDR TIMING */}
                    {activeTab === 'ddr-timing' && (
                        <>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>DDR4 / DDR5 時序（ns ↔ CK Cycles）與刷新開銷計算</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                                {[
                                    ['dataRateMtps', 'Data Rate (MT/s)'],
                                    ['tClNs', 'tCL / tAA (ns)'],
                                    ['tRcdNs', 'tRCD (ns)'],
                                    ['tRpNs', 'tRP (ns)'],
                                    ['tRasNs', 'tRAS (ns)'],
                                    ['tRfcNs', 'tRFC (ns)'],
                                    ['tRefiUs', 'tREFI (us)'],
                                ].map(([key, label]) => (
                                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                        <span>{label}</span>
                                        <input type="number" step="any" value={ddrInput[key]} onChange={e => setDdrInput(prev => ({ ...prev, [key]: e.target.value }))} style={inputStyle} />
                                    </label>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                <MetricBox label="CK 頻率 / 週期 tCK" value={`${ddrRes.ckMhz} MHz (${ddrRes.tCkNs} ns)`} accent="var(--color-accent-blue)" />
                                <MetricBox label="CL - RCD - RP - RAS" value={`${ddrRes.cycles.nCL}-${ddrRes.cycles.nRCD}-${ddrRes.cycles.nRP}-${ddrRes.cycles.nRAS}`} accent="var(--color-accent-cyan)" />
                                <MetricBox label="Row Hit / Conflict" value={`${ddrRes.latencyNs.rowHitNs} / ${ddrRes.latencyNs.rowConflictNs} ns`} accent="var(--color-accent-purple)" />
                                <MetricBox label="Refresh 停擺開銷" value={`${ddrRes.refreshOverheadPct}% (${ddrRes.cycles.nRFC} CK)`} accent="var(--color-accent-yellow)" />
                            </div>
                        </>
                    )}

                    {/* 5. AXI 4KB SPLITTER */}
                    {activeTab === 'axi-4kb' && (
                        <>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>AXI4 4KB 邊界檢查與 DMA 自動拆包計算器</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>起始位址（Hex）</span>
                                    <input type="text" value={axiInput.startAddrHex} onChange={e => setAxiInput(prev => ({ ...prev, startAddrHex: e.target.value }))} style={inputStyle} />
                                </label>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>搬移總位元組數（Bytes）</span>
                                    <input type="number" min={1} max={65536} value={axiInput.totalBytes} onChange={e => setAxiInput(prev => ({ ...prev, totalBytes: e.target.value }))} style={inputStyle} />
                                </label>
                                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                    <span>每拍寬度（AWSIZE）</span>
                                    <select value={axiInput.beatBytes} onChange={e => setAxiInput(prev => ({ ...prev, beatBytes: Number(e.target.value) }))} style={inputStyle}>
                                        {[1, 2, 4, 8, 16, 32, 64].map(b => <option key={b} value={b}>{b} Bytes ({b * 8}-bit)</option>)}
                                    </select>
                                </label>
                            </div>

                            <div style={{ marginBottom: '14px', fontSize: '0.9rem', fontWeight: 700, color: axiRes.crossed4KB ? 'var(--color-accent-yellow)' : 'var(--color-accent-cyan)' }}>
                                {axiRes.crossed4KB
                                    ? `⚠️ 偵測到跨越 4KB 邊界！已自動拆分為 ${axiRes.burstCount} 筆合法 AXI4 Burst：`
                                    : `✅ 未跨 4KB 邊界，共需 ${axiRes.burstCount} 筆 AXI4 Burst：`}
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table className="info-table" style={{ margin: 0 }}>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>AWADDR / ARADDR</th>
                                            <th>結束位址</th>
                                            <th>Bytes</th>
                                            <th>Beats (AWLEN)</th>
                                            <th>對齊狀態</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {axiRes.bursts.map(b => (
                                            <tr key={b.index}>
                                                <td>{b.index}</td>
                                                <td><code>{b.addrHex}</code></td>
                                                <td><code>{b.endHex}</code></td>
                                                <td>{b.bytes} B</td>
                                                <td><code>{b.beats} (LEN={b.awlen})</code></td>
                                                <td>{b.unaligned ? '非對齊（需 WSTRB 遮罩）' : '自然對齊'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </section>
            )}
        </div>
    );
}

function MetricBox({ label, value, accent }) {
    return (
        <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border-hover)' }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '1.18rem', fontWeight: 800, color: accent, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
        </div>
    );
}
