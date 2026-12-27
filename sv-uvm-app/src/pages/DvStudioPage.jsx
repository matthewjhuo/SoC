import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Cpu,
    Layers,
    Bug,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    AlertTriangle,
    Lock,
    Terminal,
    ArrowRight,
    RotateCcw,
} from 'lucide-react';
import {
    BUG_HUNT_CHALLENGES,
    SV_EVENT_REGIONS,
    SV_EVENT_SCENARIOS,
    UVM_PHASE_MODES,
} from '../data/dvStudioData';
import { evaluateBugHuntSubmission, simulateUvmPhaseRun } from '../utils/dvStudioEngine';
import {
    canAccessDvStudioBugHunt,
    canAccessDvStudioEventScenario,
    ENTITLEMENT_EVENT,
    isProActive,
    readEntitlement,
} from '../utils/entitlements';
import {
    PROGRESS_EVENT,
    readLearningProgress,
    recordBugHuntSolved,
} from '../utils/learningProgress';
import CodeBlock from '../components/CodeBlock';
import PaywallBanner from '../components/PaywallBanner';

export default function DvStudioPage() {
    const [activeTab, setActiveTab] = useState('event-queue'); // 'event-queue' | 'uvm-phase' | 'bug-hunt'
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [progress, setProgress] = useState(() => readLearningProgress());

    // Event Queue state
    const [eventScenarioIdx, setEventScenarioIdx] = useState(0);
    const [eventStepIdx, setEventStepIdx] = useState(0);

    // UVM Phase state
    const [uvmModeId, setUvmModeId] = useState('normal-drain');
    const [uvmStepIdx, setUvmStepIdx] = useState(0);

    // Bug-Hunt state
    const [bugIdx, setBugIdx] = useState(0);
    const [selectedLine, setSelectedLine] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [bugResult, setBugResult] = useState(null);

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

    const proActive = isProActive(entitlement);

    // Event Queue computed
    const eventScenario = SV_EVENT_SCENARIOS[eventScenarioIdx] || SV_EVENT_SCENARIOS[0];
    const eventUnlocked = canAccessDvStudioEventScenario(eventScenarioIdx, entitlement);
    const currentEventStep = eventScenario.steps[eventStepIdx] || eventScenario.steps[0];
    const activeRegionMeta = SV_EVENT_REGIONS.find(r => r.id === currentEventStep.region) || SV_EVENT_REGIONS[0];

    // UVM Phase computed
    const uvmMode = UVM_PHASE_MODES.find(m => m.id === uvmModeId) || UVM_PHASE_MODES[0];
    const uvmUnlocked = uvmMode.tier === 'free' || proActive;
    const uvmRun = useMemo(() => simulateUvmPhaseRun(uvmMode.id), [uvmMode.id]);
    const currentUvmStep = uvmRun.steps[Math.min(uvmStepIdx, uvmRun.steps.length - 1)];

    // Bug-Hunt computed
    const bugChallenge = BUG_HUNT_CHALLENGES[bugIdx] || BUG_HUNT_CHALLENGES[0];
    const bugUnlocked = canAccessDvStudioBugHunt(bugIdx, entitlement);
    const solvedMap = progress.bugHuntSolved || {};
    const solvedCount = BUG_HUNT_CHALLENGES.filter(b => solvedMap[b.id]).length;

    const handleSelectBug = idx => {
        setBugIdx(idx);
        setSelectedLine(null);
        setSelectedOption(null);
        setBugResult(null);
    };

    const handleSubmitBug = () => {
        const res = evaluateBugHuntSubmission(bugChallenge, selectedLine, selectedOption);
        setBugResult(res);
        if (res.passed) {
            const saved = recordBugHuntSolved(undefined, bugChallenge.id);
            if (saved.saved) setProgress(saved.progress);
        }
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1020px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '10px' }}>DV 互動引擎與抓蟲工作室</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px', lineHeight: 1.7 }}>
                透過視覺化 IEEE 1800 排程佇列、UVM 生命週期與 Objection 模擬，以及工業級 RTL / Testbench 逐行抓蟲，徹底攻克晶片驗證最高頻的面試與實務盲區。
            </p>

            {/* Honest Model Boundary Notice */}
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
                    <strong>透明邊界聲明</strong>：本工作室為 100% 離線前端確定性教學模擬引擎，用於直觀理解排程、UVM 生命週期與除錯邏輯，不等同商用 EDA（VCS / Xcelium / Questa）實際編譯結果。
                </span>
            </div>

            {/* Connected Segmented Mode Switcher */}
            <div className="tabs" role="tablist" aria-label="DV 互動工作室模組切換">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'event-queue'}
                    className={`tab ${activeTab === 'event-queue' ? 'active' : ''}`}
                    onClick={() => setActiveTab('event-queue')}
                >
                    <Cpu size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
                    SV 事件排程引擎
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'uvm-phase'}
                    className={`tab ${activeTab === 'uvm-phase' ? 'active' : ''}`}
                    onClick={() => setActiveTab('uvm-phase')}
                >
                    <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
                    UVM Phase 與 Objection
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'bug-hunt'}
                    className={`tab ${activeTab === 'bug-hunt' ? 'active' : ''}`}
                    onClick={() => setActiveTab('bug-hunt')}
                >
                    <Bug size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
                    RTL/TB 抓蟲實戰 ({solvedCount}/{BUG_HUNT_CHALLENGES.length})
                </button>
            </div>

            {/* MODULE 1: SV EVENT QUEUE */}
            {activeTab === 'event-queue' && (
                <section aria-label="SystemVerilog Event Queue 模擬器">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '20px' }}>
                        {SV_EVENT_SCENARIOS.map((sc, idx) => {
                            const allowed = canAccessDvStudioEventScenario(idx, entitlement);
                            const active = idx === eventScenarioIdx;
                            return (
                                <button
                                    key={sc.id}
                                    type="button"
                                    onClick={() => { setEventScenarioIdx(idx); setEventStepIdx(0); }}
                                    className="card"
                                    style={{
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        padding: '12px 14px',
                                        borderColor: active ? 'var(--color-accent-cyan)' : 'var(--color-border)',
                                        background: active ? 'rgba(6, 214, 160, 0.1)' : 'var(--color-bg-card)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: allowed ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)', marginBottom: '4px', fontWeight: 700 }}>
                                        <span>情境 {idx + 1}</span>
                                        {!allowed && <Lock size={12} />}
                                    </div>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.4 }}>{sc.title}</div>
                                </button>
                            );
                        })}
                    </div>

                    {!eventUnlocked ? (
                        <PaywallBanner
                            title={`解鎖進階排程情境：${eventScenario.title}`}
                            description="免費版開放前 2 組核心情境（NBA 移位競爭、SVA Preponed 取樣）；升級 SoC DV Pro 立即解鎖 #0 Inactive 陷阱與 Program Block Reactive 零競爭模擬。"
                            onUnlocked={setEntitlement}
                        />
                    ) : (
                        <div className="card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{eventScenario.title}</h2>
                                <Link to={eventScenario.relatedChapter.to} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                                    {eventScenario.relatedChapter.label} <ArrowRight size={13} />
                                </Link>
                            </div>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '18px' }}>{eventScenario.summary}</p>

                            {/* 7-Region Interactive Pipeline */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '6px', marginBottom: '18px' }}>
                                {SV_EVENT_REGIONS.map((reg, idx) => {
                                    const isActive = idx === eventStepIdx;
                                    const isPast = idx < eventStepIdx;
                                    return (
                                        <button
                                            key={reg.id}
                                            type="button"
                                            onClick={() => setEventStepIdx(idx)}
                                            style={{
                                                padding: '10px 6px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                textAlign: 'center',
                                                border: `1.5px solid ${isActive ? reg.color : isPast ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
                                                background: isActive ? `${reg.color}22` : 'var(--color-bg-tertiary)',
                                                color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                                                fontFamily: 'var(--font-mono)',
                                                fontSize: '0.76rem',
                                                fontWeight: isActive ? 800 : 600,
                                            }}
                                        >
                                            <div style={{ fontSize: '0.66rem', color: reg.color, marginBottom: '2px' }}>Step {idx + 1}</div>
                                            {reg.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Active Step Inspector */}
                            <div style={{ padding: '16px', borderRadius: '10px', background: 'var(--color-bg-tertiary)', border: `1px solid ${activeRegionMeta.color}66`, marginBottom: '18px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                                    <strong style={{ color: activeRegionMeta.color, fontFamily: 'var(--font-mono)', fontSize: '0.96rem' }}>
                                        [{eventStepIdx + 1}/7] {activeRegionMeta.label} Region
                                    </strong>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button type="button" className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.8rem' }} disabled={eventStepIdx === 0} onClick={() => setEventStepIdx(i => Math.max(0, i - 1))}>
                                            <ChevronLeft size={14} /> 上一步
                                        </button>
                                        <button type="button" className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.8rem' }} disabled={eventStepIdx >= eventScenario.steps.length - 1} onClick={() => setEventStepIdx(i => Math.min(eventScenario.steps.length - 1, i + 1))}>
                                            下一步 <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                                <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>{activeRegionMeta.desc}</p>
                                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '12px' }}>{currentEventStep.action}</p>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {Object.entries(currentEventStep.signals).map(([sig, val]) => (
                                        <span key={sig} style={{ padding: '4px 10px', borderRadius: '6px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-hover)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                                            <span style={{ color: 'var(--color-text-muted)' }}>{sig}=</span>
                                            <strong style={{ color: 'var(--color-text-primary)' }}>{val}</strong>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <CodeBlock code={eventScenario.code} lang="verilog" title="對應 SystemVerilog 範例" />
                        </div>
                    )}
                </section>
            )}

            {/* MODULE 2: UVM PHASE & OBJECTION */}
            {activeTab === 'uvm-phase' && (
                <section aria-label="UVM Phase 與 Objection 視覺化模擬">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', marginBottom: '20px' }}>
                        {UVM_PHASE_MODES.map(mode => {
                            const allowed = mode.tier === 'free' || proActive;
                            const active = mode.id === uvmModeId;
                            return (
                                <button
                                    key={mode.id}
                                    type="button"
                                    onClick={() => { setUvmModeId(mode.id); setUvmStepIdx(0); }}
                                    className="card"
                                    style={{
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        padding: '12px 14px',
                                        borderColor: active ? 'var(--color-accent-purple)' : 'var(--color-border)',
                                        background: active ? 'rgba(155, 93, 229, 0.12)' : 'var(--color-bg-card)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', fontWeight: 700, color: allowed ? 'var(--color-accent-purple)' : 'var(--color-accent-yellow)', marginBottom: '4px' }}>
                                        <span>{allowed ? '開放操作' : 'PRO 故障模擬'}</span>
                                        {!allowed && <Lock size={12} />}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>{mode.label}</div>
                                </button>
                            );
                        })}
                    </div>

                    {!uvmUnlocked ? (
                        <PaywallBanner
                            title={`解鎖 UVM Objection 故障情境：${uvmMode.label}`}
                            description="升級 SoC DV Pro 立即模擬忘記 drop_objection 導致的 PH_TIMEOUT 掛死除錯流程與 +UVM_OBJECTION_TRACE 排查法。"
                            onUnlocked={setEntitlement}
                        />
                    ) : (
                        <div className="card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{uvmMode.label}</h2>
                                <Link to="/uvm/uvm-ch11" className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                                    搭配閱讀 UVM Phase 章節 <ArrowRight size={13} />
                                </Link>
                            </div>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '18px' }}>{uvmRun.summary}</p>

                            {/* Live Telemetry Strip */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', marginBottom: '18px' }}>
                                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>模擬時間</div>
                                    <div style={{ fontSize: '1.3rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--color-accent-blue)' }}>{currentUvmStep.timeNs} ns</div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Active Objections</div>
                                    <div style={{ fontSize: '1.3rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: currentUvmStep.objections > 0 ? 'var(--color-accent-cyan)' : 'var(--color-accent-yellow)' }}>{currentUvmStep.objections}</div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>執行方向 / 型態</div>
                                    <div style={{ fontSize: '0.96rem', fontWeight: 700, marginTop: '4px' }}>{currentUvmStep.order} · {currentUvmStep.type}</div>
                                </div>
                            </div>

                            {/* Interactive Stepper List */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                                {uvmRun.steps.map((st, idx) => {
                                    const active = idx === Math.min(uvmStepIdx, uvmRun.steps.length - 1);
                                    const borderCol = st.status === 'error'
                                        ? 'rgba(247, 37, 133, 0.55)'
                                        : active
                                            ? 'var(--color-accent-purple)'
                                            : 'var(--color-border)';
                                    return (
                                        <button
                                            key={`${st.phase}-${idx}`}
                                            type="button"
                                            onClick={() => setUvmStepIdx(idx)}
                                            style={{
                                                textAlign: 'left',
                                                padding: '12px 14px',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                border: `1.5px solid ${borderCol}`,
                                                background: active ? 'var(--color-bg-tertiary)' : 'transparent',
                                                color: 'var(--color-text-primary)',
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: st.status === 'error' ? 'var(--color-accent-pink)' : 'var(--color-accent-cyan)' }}>
                                                    {idx + 1}. {st.phase}
                                                </strong>
                                                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                                                    t={st.timeNs}ns · {st.order} · obj={st.objections}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>{st.note}</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" disabled={uvmStepIdx === 0} onClick={() => setUvmStepIdx(i => Math.max(0, i - 1))}>
                                    <ChevronLeft size={14} /> 上一階段
                                </button>
                                <button type="button" className="btn btn-primary" disabled={uvmStepIdx >= uvmRun.steps.length - 1} onClick={() => setUvmStepIdx(i => Math.min(uvmRun.steps.length - 1, i + 1))}>
                                    下一階段 <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* MODULE 3: RTL / TB BUG-HUNT STUDIO */}
            {activeTab === 'bug-hunt' && (
                <section aria-label="RTL 與 Testbench 實戰抓蟲挑戰">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '20px' }}>
                        {BUG_HUNT_CHALLENGES.map((item, idx) => {
                            const allowed = canAccessDvStudioBugHunt(idx, entitlement);
                            const active = idx === bugIdx;
                            const isSolved = Boolean(solvedMap[item.id]);
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleSelectBug(idx)}
                                    className="card"
                                    style={{
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        padding: '12px 14px',
                                        borderColor: active ? 'var(--color-accent-pink)' : 'var(--color-border)',
                                        background: active ? 'rgba(247, 37, 133, 0.1)' : 'var(--color-bg-card)',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', fontWeight: 700, marginBottom: '4px', color: isSolved ? 'var(--color-accent-cyan)' : allowed ? 'var(--color-accent-pink)' : 'var(--color-accent-yellow)' }}>
                                        <span>{item.category} · {item.difficulty}</span>
                                        {isSolved ? <CheckCircle2 size={14} /> : !allowed ? <Lock size={12} /> : null}
                                    </div>
                                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.4 }}>{item.title}</div>
                                </button>
                            );
                        })}
                    </div>

                    {!bugUnlocked ? (
                        <PaywallBanner
                            title={`解鎖工業級抓蟲挑戰：${bugChallenge.title}`}
                            description="免費版開放前 2 題經典抓蟲（always_ff 阻塞競爭、fork..join_none 索引快照）；升級 SoC DV Pro 解鎖 SVA 復位誤報、UVM Config DB、W1C 暫存器與 CDC 異步 FIFO 全部 6 題實戰。"
                            onUnlocked={setEntitlement}
                        />
                    ) : (
                        <div className="card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{bugChallenge.title}</h2>
                                <Link to={bugChallenge.relatedChapter.to} className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
                                    {bugChallenge.relatedChapter.label} <ArrowRight size={13} />
                                </Link>
                            </div>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '16px' }}>{bugChallenge.prompt}</p>

                            {/* Interactive Line-Clickable Code Panel */}
                            <div style={{ marginBottom: '18px' }}>
                                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent-blue)', marginBottom: '6px' }}>
                                    步驟 1：點擊下方程式碼中「包含 Bug 的行號」{selectedLine ? `（已選擇第 ${selectedLine} 行）` : '（尚未選擇）'}
                                </div>
                                <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--color-border-hover)', background: '#0b1020' }}>
                                    {bugChallenge.lines.map((codeLine, idx) => {
                                        const lineNum = idx + 1;
                                        const isPicked = selectedLine === lineNum;
                                        const isAnswerLine = bugResult && bugChallenge.buggyLines.includes(lineNum);
                                        return (
                                            <button
                                                key={lineNum}
                                                type="button"
                                                onClick={() => { setSelectedLine(lineNum); setBugResult(null); }}
                                                style={{
                                                    display: 'flex',
                                                    width: '100%',
                                                    textAlign: 'left',
                                                    padding: '6px 12px',
                                                    border: 'none',
                                                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                                                    cursor: 'pointer',
                                                    fontFamily: 'var(--font-mono)',
                                                    fontSize: '0.83rem',
                                                    lineHeight: 1.55,
                                                    background: isAnswerLine
                                                        ? 'rgba(6, 214, 160, 0.2)'
                                                        : isPicked
                                                            ? 'rgba(247, 37, 133, 0.22)'
                                                            : 'transparent',
                                                    color: '#e2e8f0',
                                                }}
                                            >
                                                <span style={{ width: '32px', flexShrink: 0, color: isPicked ? '#fda4af' : '#64748b', userSelect: 'none' }}>{lineNum}</span>
                                                <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{codeLine}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Root-Cause Diagnosis Picker */}
                            <div style={{ marginBottom: '18px' }}>
                                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-accent-blue)', marginBottom: '8px' }}>
                                    步驟 2：選擇正確的工程根因診斷
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {bugChallenge.options.map((opt, idx) => {
                                        const isPicked = selectedOption === idx;
                                        let border = isPicked ? 'var(--color-accent-cyan)' : 'var(--color-border)';
                                        let bg = isPicked ? 'rgba(6, 214, 160, 0.12)' : 'transparent';
                                        if (bugResult) {
                                            if (idx === bugChallenge.correctOptionIndex) {
                                                border = 'rgba(6, 214, 160, 0.75)';
                                                bg = 'rgba(6, 214, 160, 0.14)';
                                            } else if (isPicked && !bugResult.causeCorrect) {
                                                border = 'rgba(247, 37, 133, 0.75)';
                                                bg = 'rgba(247, 37, 133, 0.14)';
                                            }
                                        }
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => { setSelectedOption(idx); setBugResult(null); }}
                                                style={{
                                                    textAlign: 'left',
                                                    padding: '10px 12px',
                                                    borderRadius: '8px',
                                                    border: `1px solid ${border}`,
                                                    background: bg,
                                                    color: 'var(--color-text-primary)',
                                                    cursor: 'pointer',
                                                    fontSize: '0.88rem',
                                                    lineHeight: 1.55,
                                                }}
                                            >
                                                <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={selectedLine === null || selectedOption === null}
                                    onClick={handleSubmitBug}
                                    style={{ opacity: selectedLine === null || selectedOption === null ? 0.55 : 1 }}
                                >
                                    提交除錯診斷
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => { setSelectedLine(null); setSelectedOption(null); setBugResult(null); }}
                                >
                                    <RotateCcw size={14} /> 重新作答
                                </button>
                            </div>

                            {bugResult && (
                                <div
                                    role="status"
                                    style={{
                                        marginTop: '16px',
                                        padding: '14px 16px',
                                        borderRadius: '10px',
                                        background: bugResult.passed ? 'rgba(6, 214, 160, 0.12)' : 'rgba(247, 37, 133, 0.12)',
                                        border: `1px solid ${bugResult.passed ? 'rgba(6, 214, 160, 0.4)' : 'rgba(247, 37, 133, 0.4)'}`,
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, marginBottom: '6px', color: bugResult.passed ? 'var(--color-accent-cyan)' : 'var(--color-accent-pink)' }}>
                                        {bugResult.passed ? <CheckCircle2 size={17} /> : <AlertTriangle size={17} />}
                                        {bugResult.message}
                                    </div>
                                    <p style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', margin: 0, lineHeight: 1.65 }}>
                                        <strong>工程解析（關鍵行：第 {bugResult.expectedLines.join('、')} 行）：</strong>{bugResult.explanation}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
