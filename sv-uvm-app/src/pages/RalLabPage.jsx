import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Zap, RotateCcw, CheckCircle2, AlertTriangle, Terminal, ArrowRight, Lock } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';
import PaywallBanner from '../components/PaywallBanner';
import { canAccessRalRegister, ENTITLEMENT_EVENT, isProActive, readEntitlement } from '../utils/entitlements';
import {
    ACCESS_POLICIES,
    SPI_RAL_BLOCK,
    createInitialRalState,
    executeRalOp,
    extractFieldValue,
    fieldMask,
    generateUvmRegCode,
    parseHexOrDec,
    toBin32,
    toHex32,
} from '../utils/ralSimulator';

export default function RalLabPage() {
    const [ralState, setRalState] = useState(() => createInitialRalState(SPI_RAL_BLOCK));
    const [selectedRegId, setSelectedRegId] = useState(SPI_RAL_BLOCK[0].id);
    const [autoPredict, setAutoPredict] = useState(true);
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [inputVal, setInputVal] = useState(() => createInitialRalState(SPI_RAL_BLOCK)[SPI_RAL_BLOCK[0].id].dut);
    const [hexText, setHexText] = useState(() => toHex32(createInitialRalState(SPI_RAL_BLOCK)[SPI_RAL_BLOCK[0].id].dut));

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);
    const [logs, setLogs] = useState([
        {
            op: 'init',
            regName: 'SPI_RAL_BLOCK',
            status: 'UVM_IS_OK',
            mismatch: false,
            summary: '已載入 SPI Controller 5 組 32-bit 暫存器（含 RW / RO / WO / W1C / RC 權限模型）',
            detail: '點擊上方 32-bit 位元方塊調整輸入數值，再呼叫 write / read / set / update / mirror / poke / peek 觀察 DUT 與 RAL Mirror 互動。',
        },
    ]);

    const regIndex = useMemo(
        () => Math.max(0, SPI_RAL_BLOCK.findIndex(r => r.id === selectedRegId)),
        [selectedRegId],
    );
    const regDef = SPI_RAL_BLOCK[regIndex] || SPI_RAL_BLOCK[0];
    const regState = ralState[regDef.id];
    const regUnlocked = canAccessRalRegister(regIndex, entitlement);
    const proUnlocked = isProActive(entitlement);

    const bitFieldMap = useMemo(() => {
        const map = Array(32).fill(null);
        for (const field of regDef.fields) {
            for (let b = field.lsb; b < field.lsb + field.width && b < 32; b++) {
                map[b] = field;
            }
        }
        return map;
    }, [regDef]);

    const uvmCode = useMemo(() => generateUvmRegCode(regDef), [regDef]);

    const syncInput = nextVal => {
        const u = nextVal >>> 0;
        setInputVal(u);
        setHexText(toHex32(u));
    };

    const handleSelectReg = id => {
        setSelectedRegId(id);
        syncInput(ralState[id].dut);
    };

    const handleToggleBit = bitIndex => {
        const next = ((inputVal >>> 0) ^ ((1 << bitIndex) >>> 0)) >>> 0;
        syncInput(next);
    };

    const handleHexChange = text => {
        setHexText(text);
        setInputVal(parseHexOrDec(text, inputVal));
    };

    const runOp = (op, customVal = inputVal) => {
        const { nextState, logEntry } = executeRalOp(ralState, regDef, op, customVal, { autoPredict });
        setRalState(nextState);
        setLogs(prev => [logEntry, ...prev].slice(0, 20));
        if (op === 'reset' || op === 'poke') {
            syncInput(nextState[regDef.id].dut);
        }
    };

    const handleResetAll = () => {
        const fresh = createInitialRalState(SPI_RAL_BLOCK);
        setRalState(fresh);
        syncInput(fresh[regDef.id].dut);
        setLogs(prev => [
            {
                op: 'reset',
                regName: 'ALL',
                status: 'UVM_IS_OK',
                mismatch: false,
                summary: 'reg_block.reset("HARD") → 全區塊 5 組暫存器已回復預設值',
                detail: 'DUT、Mirrored 與 Desired 已同步恢復為 Reset 狀態。',
            },
            ...prev,
        ].slice(0, 20));
    };

    const hasDrift = regState.dut !== regState.mirrored;
    const needsUpdate = regState.desired !== regState.mirrored;

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1020px', margin: '0 auto' }}>
            <div className="chapter-tag uvm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={14} /> UVM RAL 暫存器模型視覺化與 Predictor 實驗室
            </div>
            <h1 style={{ marginBottom: '10px' }}>UVM RAL 暫存器與位元計算實驗室</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: 1.7 }}>
                實際操作 32-bit SoC 週邊暫存器欄位（<code>RW / RO / WO / W1C / RC</code>），即時觀察 <strong>DUT 硬體值</strong>、<strong>RAL Mirrored</strong> 與 <strong>Desired</strong> 的三態變化，理解 Predictor、Frontdoor/Backdoor（<code>write/read</code> vs <code>poke/peek</code>）與 <code>set/update</code> 行為差異。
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
                    <strong>透明邊界聲明</strong>：本實驗室為離線前端 JavaScript 確定性教學模型，用於直觀學習 IEEE 1800.2 RAL 狀態機，不等同商用 UVM / EDA 模擬器（VCS / Xcelium / Questa）實際回歸結果。
                </span>
            </div>

            {/* Register Selector + Predictor Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {SPI_RAL_BLOCK.map((r, idx) => {
                        const st = ralState[r.id];
                        const drift = st.dut !== st.mirrored;
                        const allowed = canAccessRalRegister(idx, entitlement);
                        return (
                            <button
                                key={r.id}
                                type="button"
                                className={`btn ${r.id === regDef.id ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleSelectReg(r.id)}
                                style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            >
                                {!allowed && <Lock size={12} />}
                                {r.name} ({r.offset}){drift ? ' ⚠️' : ''}
                            </button>
                        );
                    })}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setAutoPredict(v => !v)}
                        style={{
                            fontSize: '0.8rem',
                            borderColor: autoPredict ? 'rgba(6,214,160,0.45)' : 'rgba(247,37,133,0.45)',
                            color: autoPredict ? 'var(--color-accent-cyan)' : '#fda4af',
                        }}
                    >
                        Predictor: {autoPredict ? 'ON (自動預測)' : 'OFF (未接 Predictor)'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleResetAll} style={{ fontSize: '0.8rem', gap: '5px' }}>
                        <RotateCcw size={14} /> 全部 Reset
                    </button>
                </div>
            </div>

            {!regUnlocked ? (
                <PaywallBanner
                    title={`解鎖暫存器模型：${regDef.name} (${regDef.offset})`}
                    description="免費版開放第 1 組暫存器（SPI_CTRL）完整 32-bit 互動操作；升級 SoC DV Pro 立即解鎖全部 5 組暫存器（含 W1C / RC / WO 權限、硬體事件注入與 IEEE 1800.2 程式碼自動生成）。"
                    highlights={[
                        `${regDef.name}：${regDef.summary}`,
                        '支援關閉 Predictor 實測 DUT / Mirror 飄移與 mirror(UVM_CHECK) 錯誤捕捉',
                    ]}
                    onUnlocked={setEntitlement}
                />
            ) : (
            <>
            {/* 3-State Banner */}
            <section className="card" style={{ marginBottom: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                    <div>
                        <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', fontFamily: 'var(--font-mono)' }}>
                            {regDef.name} @ {regDef.offset}
                        </h2>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{regDef.summary}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            background: hasDrift ? 'rgba(247,37,133,0.18)' : 'rgba(6,214,160,0.16)',
                            color: hasDrift ? 'var(--color-accent-pink)' : 'var(--color-accent-cyan)',
                        }}>
                            {hasDrift ? '⚠️ DUT / Mirror 已飄移' : '✅ DUT / Mirror 同步'}
                        </span>
                        {needsUpdate && (
                            <span style={{
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                background: 'rgba(255,214,10,0.18)',
                                color: 'var(--color-accent-yellow)',
                            }}>
                                ⏳ Desired 待 update()
                            </span>
                        )}
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                    <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: '1px solid rgba(6,214,160,0.3)' }}>
                        <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>DUT Hardware Value (RTL 實際值)</div>
                        <div style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-accent-cyan)' }}>{toHex32(regState.dut)}</div>
                        <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)', marginTop: '4px', wordBreak: 'break-all' }}>{toBin32(regState.dut)}</div>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: `1px solid ${hasDrift ? 'rgba(247,37,133,0.45)' : 'rgba(168,85,247,0.35)'}` }}>
                        <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>UVM RAL Mirrored (get_mirrored_value)</div>
                        <div style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: hasDrift ? 'var(--color-accent-pink)' : 'var(--color-accent-purple)' }}>{toHex32(regState.mirrored)}</div>
                        <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)', marginTop: '4px', wordBreak: 'break-all' }}>{toBin32(regState.mirrored)}</div>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: `1px solid ${needsUpdate ? 'rgba(255,214,10,0.5)' : 'var(--color-border)'}` }}>
                        <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>UVM RAL Desired (get / set 目標值)</div>
                        <div style={{ fontSize: '1.35rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-accent-yellow)' }}>{toHex32(regState.desired)}</div>
                        <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)', marginTop: '4px', wordBreak: 'break-all' }}>{toBin32(regState.desired)}</div>
                    </div>
                </div>

                {/* Interactive 32-bit Builder */}
                <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '0.88rem' }}>🎛️ 32-Bit 互動位元編譯器（點擊任意位元切換輸入數值）</strong>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <label htmlFor="ral-hex-input" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>輸入數值 (Hex/Dec):</label>
                            <input
                                id="ral-hex-input"
                                type="text"
                                value={hexText}
                                onChange={e => handleHexChange(e.target.value)}
                                style={{
                                    width: '132px',
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid var(--color-border)',
                                    background: 'var(--color-bg-tertiary)',
                                    color: 'var(--color-text-primary)',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.88rem',
                                }}
                            />
                            <button type="button" className="btn btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => syncInput(0xFFFFFFFF)}>
                                全 1
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ padding: '4px 9px', fontSize: '0.76rem' }} onClick={() => syncInput(0)}>
                                清 0
                            </button>
                        </div>
                    </div>

                    {[31, 15].map(startBit => (
                        <div key={startBit} style={{ display: 'grid', gridTemplateColumns: 'repeat(16, minmax(0, 1fr))', gap: '4px', marginBottom: '6px' }}>
                            {Array.from({ length: 16 }, (_, idx) => {
                                const bit = startBit - idx;
                                const field = bitFieldMap[bit];
                                const isOne = ((inputVal >>> bit) & 1) === 1;
                                const policy = field ? ACCESS_POLICIES[field.access] : null;
                                return (
                                    <button
                                        key={bit}
                                        type="button"
                                        title={field ? `Bit ${bit}: ${field.name} (${field.access})` : `Bit ${bit}: RESERVED`}
                                        onClick={() => handleToggleBit(bit)}
                                        style={{
                                            padding: '5px 2px',
                                            borderRadius: '5px',
                                            cursor: 'pointer',
                                            border: `1px solid ${isOne ? (policy?.color || '#64748b') : 'var(--color-border-hover)'}`,
                                            background: isOne ? 'rgba(6,214,160,0.2)' : 'var(--color-bg-tertiary)',
                                            color: isOne ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            fontFamily: 'var(--font-mono)',
                                        }}
                                    >
                                        <span style={{ fontSize: '0.62rem', opacity: 0.7 }}>{bit}</span>
                                        <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>{isOne ? '1' : '0'}</span>
                                        <span style={{ fontSize: '0.56rem', color: policy?.color || 'var(--color-text-muted)' }}>{field ? field.access : '—'}</span>
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* UVM RAL API Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid var(--color-border)' }}>
                    <button type="button" className="btn btn-primary" onClick={() => runOp('write')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        write({toHex32(inputVal)})
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('read')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        read()
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('set')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        set({toHex32(inputVal)})
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('update')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        update()
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('mirror_check')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', borderColor: 'rgba(255,214,10,0.4)', color: 'var(--color-accent-yellow)' }}>
                        mirror(UVM_CHECK)
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('poke')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', borderColor: 'rgba(168,85,247,0.45)', color: '#d8b4fe' }}>
                        poke() [Backdoor]
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('peek')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', borderColor: 'rgba(168,85,247,0.45)', color: '#d8b4fe' }}>
                        peek() [Backdoor]
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => runOp('reset')} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        reset()
                    </button>
                </div>
            </section>

            {/* Field Breakdown + HW Event Injection */}
            <section className="card" style={{ marginBottom: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                    <h2 style={{ margin: 0, fontSize: '1.08rem' }}>📋 位元欄位規格與硬體事件注入</h2>
                    <Link to="/uvm/uvm-ch10" style={{ fontSize: '0.82rem', color: 'var(--color-accent-purple)' }}>
                        搭配閱讀 UVM 驗證架構章節 <ArrowRight size={12} style={{ verticalAlign: '-2px' }} />
                    </Link>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)', textAlign: 'left' }}>
                                <th style={{ padding: '8px' }}>Bits</th>
                                <th style={{ padding: '8px' }}>欄位名稱</th>
                                <th style={{ padding: '8px' }}>Access</th>
                                <th style={{ padding: '8px' }}>DUT / Mirror</th>
                                <th style={{ padding: '8px' }}>說明與操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {regDef.fields.map(field => {
                                const policy = ACCESS_POLICIES[field.access];
                                const dutField = extractFieldValue(regState.dut, field);
                                const mirField = extractFieldValue(regState.mirrored, field);
                                const range = field.width === 1 ? `[${field.lsb}]` : `[${field.lsb + field.width - 1}:${field.lsb}]`;
                                const fieldBitMask = ((fieldMask(field.width) << field.lsb) >>> 0);
                                return (
                                    <tr key={field.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                        <td style={{ padding: '8px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>{range}</td>
                                        <td style={{ padding: '8px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{field.name}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '2px 7px',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                fontFamily: 'var(--font-mono)',
                                                background: 'rgba(255,255,255,0.06)',
                                                color: policy?.color || '#fff',
                                            }}>
                                                {field.access}
                                            </span>
                                        </td>
                                        <td style={{ padding: '8px', fontFamily: 'var(--font-mono)', color: dutField !== mirField ? '#fda4af' : 'var(--color-accent-cyan)' }}>
                                            0x{dutField.toString(16).toUpperCase()} / 0x{mirField.toString(16).toUpperCase()}
                                        </td>
                                        <td style={{ padding: '8px', color: 'var(--color-text-secondary)' }}>
                                            <div>{field.desc}</div>
                                            {field.volatile && (
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary"
                                                    onClick={() => runOp('hw_inject', fieldBitMask)}
                                                    style={{ marginTop: '6px', padding: '3px 9px', fontSize: '0.74rem', gap: '4px', borderColor: 'rgba(255,214,10,0.35)', color: 'var(--color-accent-yellow)' }}
                                                >
                                                    <Zap size={12} /> 模擬硬體觸發 {field.name}=1
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Transaction Log */}
            <section className="card" style={{ marginBottom: '18px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '1.08rem' }}>
                    <Terminal size={18} color="var(--color-accent-cyan)" /> RAL 交易與 Predictor 執行日誌
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                    {logs.map((entry, idx) => (
                        <div
                            key={idx}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                background: entry.mismatch ? 'rgba(247,37,133,0.12)' : 'var(--color-bg-tertiary)',
                                border: `1px solid ${entry.mismatch ? 'rgba(247,37,133,0.4)' : 'var(--color-border)'}`,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.83rem', color: entry.mismatch ? 'var(--color-accent-pink)' : 'var(--color-accent-cyan)' }}>
                                {entry.mismatch ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                                <strong>{entry.summary}</strong>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '3px' }}>
                                {entry.detail}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Auto-generated UVM RAL SystemVerilog Code */}
            <section className="card">
                <h2 style={{ marginBottom: '10px', fontSize: '1.08rem' }}>📄 自動生成 UVM RAL 類別定義（{regDef.name}）</h2>
                {proUnlocked ? (
                    <>
                        <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', marginBottom: '12px' }}>
                            可直接複製至 UVM 專案的 <code>uvm_reg_block</code>，對應 IEEE 1800.2 標準 <code>uvm_reg_field::configure()</code> 參數順序。
                        </p>
                        <CodeBlock code={uvmCode} lang="systemverilog" title={`${regDef.name.toLowerCase()}_c.sv`} />
                    </>
                ) : (
                    <PaywallBanner
                        title="升級 Pro 解鎖 UVM RAL 程式碼自動生成"
                        description="免費版可體驗 SPI_CTRL 暫存器三態模擬；升級 SoC DV Pro 即可複製全 5 組 IEEE 1800.2 uvm_reg 類別程式碼。"
                        onUnlocked={setEntitlement}
                    />
                )}
            </section>
            </>
            )}
        </div>
    );
}
