// M4-04B Interactive Fundamentals: 15 Original Browser-Based Zero-to-RTL Interactive Modules
// Explicitly labeled as simplified educational JavaScript models (NEVER disguised as real SV simulation).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ArrowRight } from 'lucide-react';

export const FUNDAMENTAL_MODULES = Object.freeze([
  { id: 'pn-junction', num: 1, title: 'Semiconductor / PN Junction', titleZh: '半導體與 PN 接面基礎示意' },
  { id: 'mos-switch', num: 2, title: 'NMOS / PMOS Switch Model', titleZh: 'NMOS / PMOS 電晶體開關模型' },
  { id: 'cmos-inverter', num: 3, title: 'CMOS Inverter', titleZh: 'CMOS 反相器互補邏輯' },
  { id: 'logic-gates', num: 4, title: 'AND / OR / NOT / XOR / NAND / NOR', titleZh: '基本邏輯閘與真值表' },
  { id: 'adders', num: 5, title: 'Half Adder / Full Adder', titleZh: '半加器與全加器進位鏈' },
  { id: 'bin-hex', num: 6, title: 'Binary / Hexadecimal Converter', titleZh: '二進位與十六進位即時轉換' },
  { id: 'twos-comp', num: 7, title: "Two's Complement", titleZh: '8-bit 二補數與有號溢位觀察' },
  { id: 'mux', num: 8, title: 'Multiplexer (2:1 / 4:1)', titleZh: '多工器資料選擇器' },
  { id: 'dff', num: 9, title: 'D Flip-Flop', titleZh: 'D 型正反器上升沿鎖存' },
  { id: 'clk-rst', num: 10, title: 'Clock & Reset', titleZh: '時脈與同步／非同步重置' },
  { id: 'setup-hold', num: 11, title: 'Setup / Hold Timing', titleZh: 'Setup / Hold 時序裕度分析' },
  { id: 'fsm', num: 12, title: 'FSM State Transition', titleZh: '有限狀態機狀態轉移' },
  { id: 'comb-seq', num: 13, title: 'Combinational vs Sequential', titleZh: '組合邏輯與循序邏輯對照' },
  { id: 'blocking-nba', num: 14, title: 'Blocking (=) vs Non-blocking (<=)', titleZh: '阻塞與非阻塞賦值差異' },
  { id: 'rtl-wave', num: 15, title: 'Basic RTL Waveform Visualization', titleZh: '基礎 RTL 波形時序觀察' },
]);

export default function InteractiveFundamentalsPage() {
  const [activeId, setActiveId] = useState('pn-junction');
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);
  const [cin, setCin] = useState(0);
  const [gate, setGate] = useState('AND');
  const [numVal, setNumVal] = useState(42);
  const [signedVal, setSignedVal] = useState(-5);
  const [dffQ, setDffQ] = useState(0);
  const [dffD, setDffD] = useState(1);
  const [rstN, setRstN] = useState(1);
  const [fsmState, setFsmState] = useState('IDLE');
  const [clkPeriod, setClkPeriod] = useState(10);
  const [tComb, setTComb] = useState(6);
  const [tSetup, setTSetup] = useState(1.5);
  const [tHold, setTHold] = useState(1.0);
  const [tCk2Q, setTCk2Q] = useState(1.2);

  const activeMod = FUNDAMENTAL_MODULES.find(m => m.id === activeId) || FUNDAMENTAL_MODULES[0];
  const gateOut = gate === 'AND' ? (a & b)
    : gate === 'OR' ? (a | b)
      : gate === 'NOT' ? (a ? 0 : 1)
        : gate === 'XOR' ? (a ^ b)
          : gate === 'NAND' ? ((a & b) ? 0 : 1)
            : ((a | b) ? 0 : 1);

  const setupSlack = Number((clkPeriod - tCk2Q - tComb - tSetup).toFixed(2));
  const holdSlack = Number((tCk2Q + tComb - tHold).toFixed(2));
  const twosByte = (signedVal + 256) & 0xff;
  const fsmNext = (cur, trig) => (cur === 'IDLE' ? (trig ? 'ACTIVE' : 'IDLE') : (cur === 'ACTIVE' ? (trig ? 'DONE' : 'ACTIVE') : 'IDLE'));

  return (
    <div className="content-container animate-in" style={{ maxWidth: '1120px', paddingBottom: '48px' }}>
      <header style={{ marginBottom: '20px' }}>
        <div className="chapter-tag soc" style={{ marginBottom: '8px' }}>
          <Cpu size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          零基礎互動原理實驗室 · 15 組免安裝瀏覽器即時互動教材
        </div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', marginBottom: '6px' }}>
          Zero-to-RTL 互動式數位與半導體基礎（15 單元）
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0, fontSize: '0.9rem' }}>
          從 PN 接面、CMOS 開關一路互動操作到正反器、Setup/Hold、FSM 與 RTL 波形。免安裝任何 EDA 工具即可建立直覺。
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', alignItems: 'start' }}>
        {/* Left Module Picker */}
        <nav className="card" aria-label="15 組互動基礎模組" style={{ padding: '12px', maxHeight: '600px', overflowY: 'auto' }}>
          {FUNDAMENTAL_MODULES.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveId(m.id)}
              className={activeId === m.id ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ width: '100%', justifyContent: 'flex-start', textAlign: 'left', marginBottom: '6px', fontSize: '0.8rem', padding: '7px 10px' }}
            >
              <span>{String(m.num).padStart(2, '0')}. {m.titleZh}</span>
            </button>
          ))}
        </nav>

        {/* Right Interactive Canvas */}
        <section className="card" style={{ padding: '20px', gridColumn: 'span 2' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>
            {String(activeMod.num).padStart(2, '0')}. {activeMod.titleZh} ({activeMod.title})
          </h2>

          {activeId === 'pn-junction' && (
            <div>
              <p>切換偏壓方向觀察空乏區（Depletion Region）與電流導通關係：</p>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button type="button" className={a === 1 ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => setA(1)}>順向偏壓 (Forward Bias, V &gt; 0.7V)</button>
                <button type="button" className={a === 0 ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => setA(0)}>逆向偏壓 (Reverse Bias, V &lt; 0V)</button>
              </div>
              <div style={{ padding: '14px', borderRadius: '8px', background: '#0b1120', color: '#e2e8f0', fontFamily: 'monospace' }}>
                狀態：{a ? '導通 (ON) — 空乏區變窄，載子擴散電流流通' : '截止 (OFF) — 空乏區變寬，僅極微小漏電流'}
              </div>
            </div>
          )}

          {activeId === 'mos-switch' && (
            <div>
              <p>調整 Gate 電壓觀察 NMOS 與 PMOS 的互補開關行為：</p>
              <button type="button" className="btn btn-primary" onClick={() => setA(v => (v ? 0 : 1))}>切換 Gate = {a} ({a ? 'VDD / High' : 'GND / Low'})</button>
              <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="card" style={{ padding: '12px' }}><strong>NMOS</strong>：{a ? '導通 (ON，善於傳遞 0)' : '截止 (OFF)'}</div>
                <div className="card" style={{ padding: '12px' }}><strong>PMOS</strong>：{a ? '截止 (OFF)' : '導通 (ON，善於傳遞 1)'}</div>
              </div>
            </div>
          )}

          {activeId === 'cmos-inverter' && (
            <div>
              <p>CMOS 反相器由上方 PMOS 與下方 NMOS 組成，靜態時必有一端截止，幾乎無靜態功耗：</p>
              <button type="button" className="btn btn-primary" onClick={() => setA(v => (v ? 0 : 1))}>輸入 IN = {a}</button>
              <div style={{ marginTop: '12px', fontFamily: 'monospace', fontSize: '1rem' }}>
                PMOS: <strong>{a ? 'OFF' : 'ON'}</strong> · NMOS: <strong>{a ? 'ON' : 'OFF'}</strong> → 輸出 OUT = <strong>{a ? 0 : 1}</strong> (<code>assign out = ~in;</code>)
              </div>
            </div>
          )}

          {activeId === 'logic-gates' && (
            <div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                {['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'].map(g => (
                  <button key={g} type="button" className={gate === g ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => setGate(g)}>{g}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setA(v => (v ? 0 : 1))}>A = {a}</button>
                {gate !== 'NOT' && <button type="button" className="btn btn-secondary" onClick={() => setB(v => (v ? 0 : 1))}>B = {b}</button>}
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>輸出 Y = <strong>{gateOut}</strong></div>
            </div>
          )}

          {activeId === 'adders' && (
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setA(v => (v ? 0 : 1))}>A = {a}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setB(v => (v ? 0 : 1))}>B = {b}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setCin(v => (v ? 0 : 1))}>Cin = {cin}</button>
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem' }}>
                Half Adder: Sum = {a ^ b}, Carry = {a & b}<br />
                Full Adder: Sum = {a ^ b ^ cin}, Cout = {(a & b) | (cin & (a ^ b))} (總和 = {a + b + cin})
              </div>
            </div>
          )}

          {activeId === 'bin-hex' && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>
                輸入十進位整數 (0–255)：
                <input type="range" min="0" max="255" value={numVal} onChange={e => setNumVal(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem' }}>
                DEC: <strong>{numVal}</strong> | BIN: <strong>8'b{numVal.toString(2).padStart(8, '0')}</strong> | HEX: <strong>8'h{numVal.toString(16).toUpperCase().padStart(2, '0')}</strong>
              </div>
            </div>
          )}

          {activeId === 'twos-comp' && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px' }}>
                8-bit 有號數範圍 (-128 ~ +127)：<strong>{signedVal}</strong>
                <input type="range" min="-128" max="127" value={signedVal} onChange={e => setSignedVal(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem' }}>
                Signed: <strong>{signedVal}</strong> | Two&apos;s Complement: <strong>8'b{twosByte.toString(2).padStart(8, '0')}</strong> (0x{twosByte.toString(16).toUpperCase().padStart(2, '0')}) | MSB Sign Bit: <strong>{(twosByte >> 7) & 1}</strong>
              </div>
            </div>
          )}

          {activeId === 'mux' && (
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setA(v => (v ? 0 : 1))}>D0 = {a}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setB(v => (v ? 0 : 1))}>D1 = {b}</button>
                <button type="button" className="btn btn-primary" onClick={() => setCin(v => (v ? 0 : 1))}>SEL = {cin}</button>
              </div>
              <div style={{ fontFamily: 'monospace' }}>輸出 Y = {cin ? b : a} (<code>assign y = sel ? d1 : d0;</code>)</div>
            </div>
          )}

          {(activeId === 'dff' || activeId === 'clk-rst') && (
            <div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setDffD(v => (v ? 0 : 1))}>輸入 D = {dffD}</button>
                <button type="button" className="btn btn-secondary" onClick={() => { const next = rstN ? 0 : 1; setRstN(next); if (next === 0) setDffQ(0); }}>rst_n = {rstN} ({rstN ? 'Release' : 'Active Reset'})</button>
                <button type="button" className="btn btn-primary" onClick={() => setDffQ(rstN ? dffD : 0)}>觸發 Clock 上升沿 (posedge clk)</button>
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '1.05rem' }}>
                目前鎖存輸出 Q = <strong>{dffQ}</strong>（修改 D 不會立刻改變 Q，必須等到 posedge clk；rst_n=0 時立即清零）
              </div>
            </div>
          )}

          {activeId === 'setup-hold' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginBottom: '12px', fontSize: '0.82rem' }}>
                <label>T_clk (ns): <input type="number" value={clkPeriod} onChange={e => setClkPeriod(Number(e.target.value))} style={{ width: '70px' }} /></label>
                <label>T_comb (ns): <input type="number" value={tComb} onChange={e => setTComb(Number(e.target.value))} style={{ width: '70px' }} /></label>
                <label>T_ck2q (ns): <input type="number" step="0.1" value={tCk2Q} onChange={e => setTCk2Q(Number(e.target.value))} style={{ width: '70px' }} /></label>
                <label>T_setup (ns): <input type="number" step="0.1" value={tSetup} onChange={e => setTSetup(Number(e.target.value))} style={{ width: '70px' }} /></label>
                <label>T_hold (ns): <input type="number" step="0.1" value={tHold} onChange={e => setTHold(Number(e.target.value))} style={{ width: '70px' }} /></label>
              </div>
              <div style={{ fontFamily: 'monospace' }}>
                Setup Slack = T_clk - T_ck2q - T_comb - T_setup = <strong style={{ color: setupSlack >= 0 ? 'var(--color-accent-green)' : 'var(--color-accent-red)' }}>{setupSlack} ns ({setupSlack >= 0 ? 'MET' : 'VIOLATION'})</strong><br />
                Hold Slack = T_ck2q + T_comb - T_hold = <strong style={{ color: holdSlack >= 0 ? 'var(--color-accent-green)' : 'var(--color-accent-red)' }}>{holdSlack} ns ({holdSlack >= 0 ? 'MET' : 'VIOLATION'})</strong>
              </div>
            </div>
          )}

          {activeId === 'fsm' && (
            <div>
              <p>三段式 FSM 狀態轉移示範（IDLE → ACTIVE → DONE → IDLE）：</p>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <button type="button" className="btn btn-primary" onClick={() => setFsmState(s => fsmNext(s, 1))}>送出觸發訊號 (trigger=1) + posedge clk</button>
                <button type="button" className="btn btn-secondary" onClick={() => setFsmState('IDLE')}>Reset 回 IDLE</button>
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>目前狀態：<strong>{fsmState}</strong></div>
            </div>
          )}

          {activeId === 'comb-seq' && (
            <div style={{ fontSize: '0.88rem', lineHeight: 1.65 }}>
              <ul>
                <li><strong>組合邏輯 (Combinational)</strong>：輸出僅取決於「當下輸入」，無記憶元件，使用 <code>always_comb</code> 與阻塞賦值 <code>=</code>。</li>
                <li><strong>循序邏輯 (Sequential)</strong>：輸出取決於「時脈上升沿＋先前狀態」，具正反器記憶，使用 <code>always_ff @(posedge clk)</code> 與非阻塞賦值 <code>&lt;=</code>。</li>
              </ul>
            </div>
          )}

          {activeId === 'blocking-nba' && (
            <div style={{ fontFamily: 'monospace', fontSize: '0.84rem', background: '#0b1120', color: '#e2e8f0', padding: '12px', borderRadius: '8px' }}>
              <div>// 初始 a=1, b=2</div>
              <div>// Blocking (=):  a = b; b = a;  → 兩者皆變為 2（順序覆寫！）</div>
              <div>// Non-blocking (&lt;=): a &lt;= b; b &lt;= a; → a=2, b=1（同時取樣、NBA 區更新，正確交換！）</div>
            </div>
          )}

          {activeId === 'rtl-wave' && (
            <div>
              <svg viewBox="0 0 420 110" width="100%" style={{ background: '#0b1120', borderRadius: '8px', padding: '6px' }}>
                <text x="8" y="25" fill="#94a3b8" fontSize="11">clk</text>
                <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points="45,30 70,30 70,12 100,12 100,30 130,30 130,12 160,12 160,30 190,30 190,12 220,12 220,30 250,30 250,12 280,12 280,30 340,30" />
                <text x="8" y="60" fill="#94a3b8" fontSize="11">d_in</text>
                <polyline fill="none" stroke="#facc15" strokeWidth="2" points="45,65 115,65 115,47 210,47 210,65 340,65" />
                <text x="8" y="95" fill="#94a3b8" fontSize="11">q_out</text>
                <polyline fill="none" stroke="#34d399" strokeWidth="2" points="45,100 130,100 130,82 250,82 250,100 340,100" />
              </svg>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>觀察 <code>q_out</code> 只在 <code>clk</code> 上升沿採樣 <code>d_in</code>，而非隨 <code>d_in</code> 立即跳變。</p>
            </div>
          )}

          <div style={{ marginTop: '18px', paddingTop: '12px', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <small style={{ color: 'var(--color-text-muted)' }}>
              模型聲明：本頁為瀏覽器端簡化 JavaScript 教學模型（非真實 SystemVerilog 模擬器）；完成直覺建立後請前往實作實驗室。
            </small>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/first-rtl-lab" className="btn btn-primary" style={{ fontSize: '0.8rem' }}>
                前往 My First RTL Lab <ArrowRight size={14} />
              </Link>
              <Link to="/foundation/fnd-ch1" className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
                開始 Chapter 0 第 1 章
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
