import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, Bug, CheckCircle2, ChevronLeft, ChevronRight, ShieldAlert, ArrowRight, Lock, Terminal } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import PaywallBanner from '../components/PaywallBanner';
import { WAVEFORM_SCENARIOS } from '../data/waveformScenarios';
import { canAccessWaveformScenario, ENTITLEMENT_EVENT, readEntitlement } from '../utils/entitlements';

const CYCLE_W = 86;
const LABEL_W = 112;
const ROW_H = 42;
const HEADER_H = 30;

function BitWaveform({ values, yTop, color }) {
    const highY = yTop + 9;
    const lowY = yTop + ROW_H - 9;
    let d = '';
    values.forEach((v, i) => {
        const x0 = LABEL_W + i * CYCLE_W;
        const x1 = x0 + CYCLE_W;
        const y = v ? highY : lowY;
        if (i === 0) {
            d += `M ${x0} ${y} L ${x1} ${y}`;
        } else {
            const prevY = values[i - 1] ? highY : lowY;
            if (prevY !== y) d += ` L ${x0} ${y}`;
            d += ` L ${x1} ${y}`;
        }
    });
    return <path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />;
}

function BusWaveform({ values, yTop, isBugMode }) {
    const top = yTop + 7;
    const bottom = yTop + ROW_H - 7;
    const mid = (top + bottom) / 2;
    const bevel = 6;
    return values.map((val, i) => {
        const x0 = LABEL_W + i * CYCLE_W;
        const x1 = x0 + CYCLE_W;
        const isAlert = isBugMode && /BUG|ERR|TRUNC|LATE|MISS|1-CYC|1-FF|DEAD|EARLY|BAD|DROP|CORRUPT/i.test(String(val));
        const stroke = isAlert ? '#f72585' : '#4cc9f0';
        const fill = isAlert ? 'rgba(247, 37, 133, 0.16)' : 'rgba(76, 201, 240, 0.09)';
        const pts = `${x0 + bevel},${top} ${x1 - bevel},${top} ${x1},${mid} ${x1 - bevel},${bottom} ${x0 + bevel},${bottom} ${x0},${mid}`;
        return (
            <g key={i}>
                <polygon points={pts} fill={fill} stroke={stroke} strokeWidth="1.5" />
                <text
                    x={(x0 + x1) / 2}
                    y={mid + 4}
                    textAnchor="middle"
                    fill={isAlert ? '#fda4af' : '#e2e8f0'}
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                    fontWeight={isAlert ? '700' : '500'}
                >
                    {val}
                </text>
            </g>
        );
    });
}

export default function WaveformLabPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialScenario = WAVEFORM_SCENARIOS.find(s => s.id === searchParams.get('scenario'))?.id || WAVEFORM_SCENARIOS[0].id;
    const [scenarioId, setScenarioId] = useState(initialScenario);
    const [injectBug, setInjectBug] = useState(false);
    const [cursorCycle, setCursorCycle] = useState(2);
    const [entitlement, setEntitlement] = useState(() => readEntitlement());

    useEffect(() => {
        const param = searchParams.get('scenario');
        if (param && WAVEFORM_SCENARIOS.some(s => s.id === param)) {
            setScenarioId(param);
            setInjectBug(false);
            setCursorCycle(2);
        }
    }, [searchParams]);

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const scenarioIndex = useMemo(
        () => Math.max(0, WAVEFORM_SCENARIOS.findIndex(s => s.id === scenarioId)),
        [scenarioId],
    );
    const scenario = WAVEFORM_SCENARIOS[scenarioIndex] || WAVEFORM_SCENARIOS[0];
    const scenarioUnlocked = canAccessWaveformScenario(scenarioIndex, entitlement);
    const activeSignals = injectBug ? scenario.signals.buggy : scenario.signals.normal;
    const checks = useMemo(() => scenario.evaluate(activeSignals), [scenario, activeSignals]);
    const allPassed = checks.every(c => c.pass);

    const totalW = LABEL_W + scenario.cycles * CYCLE_W + 16;
    const totalH = HEADER_H + (activeSignals.length + 1) * ROW_H + 12;

    const handleSelectScenario = id => {
        setScenarioId(id);
        setInjectBug(false);
        setCursorCycle(2);
        setSearchParams({ scenario: id }, { replace: true });
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div className="chapter-tag sv" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={14} /> 互動式硬體協議波型與 SVA 驗證實驗室
            </div>
            <h1 style={{ marginBottom: '10px' }}>協議波型與 SVA 除錯實驗室</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: 1.7 }}>
                專為行動端與公開網頁打造的免安裝波型檢視器。點擊任意 Cycle 游標檢視訊號取樣值，並嘗試「注入硬體 Bug」觀察 SVA Assertion 如何於精確週期捕捉違規！
            </p>

            <div
                className="card"
                role="note"
                style={{
                    marginBottom: '20px',
                    padding: '12px 16px',
                    borderColor: 'rgba(76, 201, 240, 0.3)',
                    fontSize: '0.84rem',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                }}
            >
                <Terminal size={16} color="var(--color-accent-blue)" style={{ flexShrink: 0 }} />
                <span>
                    <strong>透明邊界聲明</strong>：本實驗室為離線前端確定性教學模型，用於視覺化協議時序與 SVA 檢核邏輯，不等同商用 EDA（VCS / Verdi / Xcelium）波形模擬簽核。
                </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {WAVEFORM_SCENARIOS.map((sc, idx) => {
                    const allowed = canAccessWaveformScenario(idx, entitlement);
                    return (
                        <button
                            key={sc.id}
                            type="button"
                            className={`btn ${sc.id === scenario.id ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleSelectScenario(sc.id)}
                            style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                            {!allowed && <Lock size={12} />}
                            {sc.category} · {sc.title.split('（')[0]}
                        </button>
                    );
                })}
            </div>

            {!scenarioUnlocked ? (
                <PaywallBanner
                    title={`解鎖協議波型場景：${scenario.title}`}
                    description={`免費版開放前 2 組基礎協議波型；升級 SoC DV Pro 立即解鎖全部 ${WAVEFORM_SCENARIOS.length} 組（含 AXI4、CDC、I2C、CPU Pipeline、DDR5、PCIe Replay 與 Bug 注入 SVA 檢查）。`}
                    highlights={[
                        '逐 Cycle 游標檢視與訊號狀態解析',
                        '一鍵注入真實硬體 Bug，觀察 SVA Assertion 捕捉點',
                    ]}
                    onUnlocked={setEntitlement}
                />
            ) : (
            <>
            <section className="card" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <div>
                        <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>{scenario.title}</h2>
                        <Link to={`/${scenario.relatedChapter.course}/${scenario.relatedChapter.id}`} style={{ fontSize: '0.82rem', color: 'var(--color-accent-cyan)' }}>
                            對應課程：{scenario.relatedChapter.label} <ArrowRight size={12} style={{ verticalAlign: '-2px' }} />
                        </Link>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            className={`btn ${!injectBug ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setInjectBug(false)}
                            style={{ gap: '6px' }}
                        >
                            <CheckCircle2 size={15} /> 合法協定波型
                        </button>
                        <button
                            type="button"
                            className={`btn ${injectBug ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setInjectBug(true)}
                            style={injectBug ? { background: '#dc2626', color: '#fff', borderColor: 'transparent', gap: '6px' } : { gap: '6px' }}
                        >
                            <Bug size={15} /> 注入硬體 Bug
                        </button>
                    </div>
                </div>

                <p style={{ color: injectBug ? '#fca5a5' : 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '16px', lineHeight: 1.65 }}>
                    {injectBug ? `🐞 ${scenario.bugDescription}` : scenario.summary}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button type="button" className="btn btn-secondary" style={{ padding: '4px 10px' }} disabled={cursorCycle <= 0} onClick={() => setCursorCycle(c => Math.max(0, c - 1))}>
                            <ChevronLeft size={14} /> 上一拍
                        </button>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--color-accent-yellow)' }}>
                            Cursor: Cycle {cursorCycle} (t = {cursorCycle * 10}ns)
                        </span>
                        <button type="button" className="btn btn-secondary" style={{ padding: '4px 10px' }} disabled={cursorCycle >= scenario.cycles - 1} onClick={() => setCursorCycle(c => Math.min(scenario.cycles - 1, c + 1))}>
                            下一拍 <ChevronRight size={14} />
                        </button>
                    </div>
                    <span style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        background: allPassed ? 'rgba(6, 214, 160, 0.16)' : 'rgba(239, 68, 68, 0.18)',
                        color: allPassed ? 'var(--color-accent-cyan)' : '#fca5a5',
                    }}>
                        {allPassed ? '✅ SVA Assertion: ALL PASS' : '❌ SVA Assertion: VIOLATION DETECTED'}
                    </span>
                </div>

                <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid rgba(76, 201, 240, 0.25)', background: '#070b14' }}>
                    <svg width={totalW} height={totalH} role="img" aria-label={`${scenario.title} 互動時序波型圖`}>
                        {/* Cycle vertical guides & clickable header */}
                        {Array.from({ length: scenario.cycles }, (_, c) => {
                            const x = LABEL_W + c * CYCLE_W;
                            const isSelected = c === cursorCycle;
                            return (
                                <g key={c} style={{ cursor: 'pointer' }} onClick={() => setCursorCycle(c)}>
                                    <rect
                                        x={x}
                                        y={0}
                                        width={CYCLE_W}
                                        height={totalH}
                                        fill={isSelected ? 'rgba(255, 214, 10, 0.08)' : 'transparent'}
                                    />
                                    <line x1={x} y1={HEADER_H} x2={x} y2={totalH} stroke={isSelected ? '#ffd60a' : 'rgba(148,163,184,0.14)'} strokeDasharray={isSelected ? '' : '3 3'} />
                                    <text x={x + CYCLE_W / 2} y={20} textAnchor="middle" fill={isSelected ? '#ffd60a' : '#94a3b8'} fontSize="11.5" fontFamily="var(--font-mono)" fontWeight={isSelected ? '700' : '500'}>
                                        C{c} ({c * 10}ns)
                                    </text>
                                </g>
                            );
                        })}

                        {/* Reference CLK row */}
                        <g>
                            <text x={14} y={HEADER_H + ROW_H / 2 + 4} fill="#94a3b8" fontSize="12" fontFamily="var(--font-mono)">CLK</text>
                            <line x1={0} y1={HEADER_H + ROW_H} x2={totalW} y2={HEADER_H + ROW_H} stroke="rgba(255,255,255,0.06)" />
                            {Array.from({ length: scenario.cycles }, (_, c) => {
                                const x0 = LABEL_W + c * CYCLE_W;
                                const xm = x0 + CYCLE_W / 2;
                                const x1 = x0 + CYCLE_W;
                                const hi = HEADER_H + 9;
                                const lo = HEADER_H + ROW_H - 9;
                                return <path key={c} d={`M ${x0} ${lo} L ${x0} ${hi} L ${xm} ${hi} L ${xm} ${lo} L ${x1} ${lo}`} fill="none" stroke="#64748b" strokeWidth="1.8" />;
                            })}
                        </g>

                        {/* Signal rows */}
                        {activeSignals.map((sig, rowIdx) => {
                            const yTop = HEADER_H + (rowIdx + 1) * ROW_H;
                            return (
                                <g key={sig.name}>
                                    <text x={14} y={yTop + ROW_H / 2 + 4} fill="#e2e8f0" fontSize="12" fontFamily="var(--font-mono)" fontWeight="600">
                                        {sig.name}
                                    </text>
                                    <line x1={0} y1={yTop + ROW_H} x2={totalW} y2={yTop + ROW_H} stroke="rgba(255,255,255,0.05)" />
                                    {sig.type === 'bit'
                                        ? <BitWaveform values={sig.values} yTop={yTop} color="#06d6a0" />
                                        : <BusWaveform values={sig.values} yTop={yTop} isBugMode={injectBug} />}
                                </g>
                            );
                        })}

                        {/* SVA check badges */}
                        {checks.map((chk, idx) => {
                            const cx = LABEL_W + chk.cycle * CYCLE_W + CYCLE_W / 2;
                            return (
                                <circle
                                    key={idx}
                                    cx={cx}
                                    cy={HEADER_H + 6}
                                    r={5}
                                    fill={chk.pass ? '#06d6a0' : '#f72585'}
                                />
                            );
                        })}
                    </svg>
                </div>

                {/* Cursor snapshot readout */}
                <div style={{ marginTop: '14px', padding: '12px 14px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-accent-yellow)', marginBottom: '8px', fontFamily: 'var(--font-mono)' }}>
                        Cycle {cursorCycle} 訊號取樣快照：
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {activeSignals.map(sig => (
                            <span key={sig.name} style={{ padding: '4px 10px', borderRadius: '6px', background: 'var(--color-bg-glass)', border: '1px solid var(--color-border)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                                <span style={{ color: 'var(--color-text-muted)' }}>{sig.name}=</span>
                                <strong style={{ color: 'var(--color-text-primary)' }}>{sig.values[cursorCycle]}</strong>
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            <section className="card" style={{ marginBottom: '20px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '1.08rem' }}>
                    <ShieldAlert size={18} color={allPassed ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)'} />
                    SVA 斷言檢查日誌
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                    {checks.map((chk, idx) => (
                        <div
                            key={idx}
                            onClick={() => setCursorCycle(chk.cycle)}
                            style={{
                                cursor: 'pointer',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.84rem',
                                background: chk.pass ? 'rgba(6, 214, 160, 0.1)' : 'rgba(247, 37, 133, 0.14)',
                                border: `1px solid ${chk.pass ? 'rgba(6, 214, 160, 0.3)' : 'rgba(247, 37, 133, 0.4)'}`,
                                color: chk.pass ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)',
                            }}
                        >
                            {chk.pass ? '✅' : '❌'} {chk.message}（點擊跳至 Cycle {chk.cycle}）
                        </div>
                    ))}
                </div>
                <CodeBlock code={scenario.svaCode} lang="verilog" title="SVA Protocol Assertion" />
            </section>
            </>
            )}
        </div>
    );
}
