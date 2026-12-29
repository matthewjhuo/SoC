// M4-04C My First RTL Lab: 4 Beginner-Friendly Working RTL Labs
// Supports Mode A (Browser Interactive Learning — teaching only, ZERO sim credit)
// and Mode B (Verified Local HDL Simulation via 127.0.0.1 local-sim-runner).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createSimulationAdapter } from '../utils/simulationAdapter.js';

export const FIRST_RTL_LABS = Object.freeze([
  {
    id: 'rtl-and2',
    title: 'Lab 1: 2-Input AND Gate',
    problem: '實作最簡單的 2 輸入組合邏輯 AND 閘，當 a 與 b 皆為 1 時輸出 y=1。',
    rtl: `module and2(input logic a, input logic b, output logic y);\n  assign y = a & b;\nendmodule\n`,
    tb: `module tb;\n  logic a, b, y;\n  and2 dut(.a(a), .b(b), .y(y));\n  initial begin\n    a=0; b=0; #1; if (y !== 0) $fatal(1, "0&0");\n    a=1; b=1; #1; if (y !== 1) $fatal(1, "1&1");\n    $display("PASS: and2 verified");\n    $finish;\n  end\nendmodule\n`,
    mistakes: ['誤用邏輯運算子 && 與位元運算子 & 在多 bit 訊號上的差異', '忘記連接輸出埠導致 y 呈現高阻態 z'],
    predict: (a, b) => (a & b),
  },
  {
    id: 'rtl-mux2',
    title: 'Lab 2: 2:1 Multiplexer',
    problem: '實作 2 選 1 多工器：當 sel=0 輸出 d0，當 sel=1 輸出 d1。',
    rtl: `module mux2(input logic sel, input logic d0, input logic d1, output logic y);\n  assign y = sel ? d1 : d0;\nendmodule\n`,
    tb: `module tb;\n  logic sel, d0, d1, y;\n  mux2 dut(.sel(sel), .d0(d0), .d1(d1), .y(y));\n  initial begin\n    d0=0; d1=1; sel=0; #1; if (y !== 0) $fatal(1, "sel=0");\n    sel=1; #1; if (y !== 1) $fatal(1, "sel=1");\n    $display("PASS: mux2 verified");\n    $finish;\n  end\nendmodule\n`,
    mistakes: ['在 always_comb 中漏寫 else 分支造成無意推論出 Latch'],
    predict: (a, b) => (a ? b : 0),
  },
  {
    id: 'rtl-dff',
    title: 'Lab 3: D Flip-Flop with Async Reset',
    problem: '實作具備低態有效非同步重置（rst_n=0 清零）的 D 型正反器。',
    rtl: `module dff_rst(input logic clk, input logic rst_n, input logic d, output logic q);\n  always_ff @(posedge clk or negedge rst_n)\n    if (!rst_n) q <= 1'b0;\n    else        q <= d;\nendmodule\n`,
    tb: `module tb;\n  logic clk=0, rst_n=0, d=1, q;\n  dff_rst dut(.clk(clk), .rst_n(rst_n), .d(d), .q(q));\n  always #5 clk = ~clk;\n  initial begin\n    #2; if (q !== 0) $fatal(1, "reset");\n    rst_n=1; @(posedge clk); #1; if (q !== 1) $fatal(1, "capture");\n    $display("PASS: dff_rst verified");\n    $finish;\n  end\nendmodule\n`,
    mistakes: ['在 always_ff 中誤用阻塞賦值 = 造成模擬競態', '敏感列表漏寫 negedge rst_n'],
    predict: (a, b) => (a ? b : 0),
  },
  {
    id: 'rtl-cnt4',
    title: 'Lab 4: 4-bit Synchronous Counter',
    problem: '實作 4-bit 同步計數器：rst_n=0 歸零，en=1 時每拍遞增 1 並於 15→0 自動回捲。',
    rtl: `module cnt4(input logic clk, input logic rst_n, input logic en, output logic [3:0] count);\n  always_ff @(posedge clk or negedge rst_n)\n    if (!rst_n) count <= 4'd0;\n    else if (en) count <= count + 4'd1;\nendmodule\n`,
    tb: `module tb;\n  logic clk=0, rst_n=0, en=1; logic [3:0] count;\n  cnt4 dut(.clk(clk), .rst_n(rst_n), .en(en), .count(count));\n  always #5 clk = ~clk;\n  initial begin\n    #2; rst_n=1; repeat(16) @(posedge clk); #1;\n    if (count !== 4'd0) $fatal(1, "wrap");\n    $display("PASS: cnt4 wrap-around verified");\n    $finish;\n  end\nendmodule\n`,
    mistakes: ['忘記測試 4\'hF → 4\'h0 回捲邊界', '未在 en=0 時確認計數值保持不變'],
    predict: (a, b) => ((a * 8 + b) % 16),
  },
]);

export default function FirstRtlLabPage() {
  const [labId, setLabId] = useState(FIRST_RTL_LABS[0].id);
  const [mode, setMode] = useState('browser-interactive');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(1);
  const [simResult, setSimResult] = useState(null);

  const lab = FIRST_RTL_LABS.find(l => l.id === labId) || FIRST_RTL_LABS[0];

  const handleRunLocalSim = async () => {
    const adapter = createSimulationAdapter('local-runner');
    const res = await adapter.run({
      simulator: 'icarus',
      assessmentMode: 'guided-lab',
      topModule: 'tb',
      files: { 'dut.sv': lab.rtl, 'tb.sv': lab.tb },
    });
    setSimResult(res);
  };

  return (
    <div className="content-container animate-in" style={{ maxWidth: '1040px', paddingBottom: '48px' }}>
      <header style={{ marginBottom: '18px' }}>
        <div className="chapter-tag sv" style={{ marginBottom: '8px' }}>My First RTL Lab · 4 組零基礎實戰 RTL 入門實驗</div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', marginBottom: '6px' }}>我的第一個可執行 RTL 實驗室</h1>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
          支援「A. 瀏覽器互動學習（免安裝，僅供教學）」與「B. 本機真實 HDL 模擬（需啟動 127.0.0.1 Runner）」，嚴格區分兩者證據資格。
        </p>
      </header>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {FIRST_RTL_LABS.map(l => (
          <button key={l.id} type="button" className={labId === l.id ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => { setLabId(l.id); setSimResult(null); }}>
            {l.title}
          </button>
        ))}
      </div>

      <section className="card" style={{ padding: '18px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{lab.title}</h2>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" className={mode === 'browser-interactive' ? 'btn btn-primary' : 'btn btn-secondary'} style={{ fontSize: '0.78rem' }} onClick={() => setMode('browser-interactive')}>Mode A: 瀏覽器互動學習</button>
            <button type="button" className={mode === 'local-sim' ? 'btn btn-primary' : 'btn btn-secondary'} style={{ fontSize: '0.78rem' }} onClick={() => setMode('local-sim')}>Mode B: 本機真實模擬</button>
          </div>
        </div>

        <p style={{ color: 'var(--color-text-secondary)' }}>{lab.problem}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px', marginBottom: '14px' }}>
          <div>
            <strong style={{ fontSize: '0.82rem' }}>RTL Source (`dut.sv`)</strong>
            <pre style={{ background: '#0b1120', color: '#e2e8f0', padding: '10px', borderRadius: '8px', fontSize: '0.78rem', overflowX: 'auto' }}>{lab.rtl}</pre>
          </div>
          <div>
            <strong style={{ fontSize: '0.82rem' }}>Testbench (`tb.sv`)</strong>
            <pre style={{ background: '#0b1120', color: '#e2e8f0', padding: '10px', borderRadius: '8px', fontSize: '0.78rem', overflowX: 'auto' }}>{lab.tb}</pre>
          </div>
        </div>

        {mode === 'browser-interactive' ? (
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(0, 212, 255, 0.06)', border: '1px solid rgba(0, 212, 255, 0.25)' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '8px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setInA(v => (v ? 0 : 1))}>Input A = {inA}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setInB(v => (v ? 0 : 1))}>Input B = {inB}</button>
              <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>預期輸出：{lab.predict(inA, inB)}</span>
            </div>
            <small style={{ color: 'var(--color-text-muted)' }}>證據資格：Mode A 屬於瀏覽器互動教學體驗，不計入 Verified HDL Simulation 實作學分。</small>
          </div>
        ) : (
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(6, 214, 160, 0.06)', border: '1px solid rgba(6, 214, 160, 0.25)' }}>
            <button type="button" className="btn btn-primary" onClick={handleRunLocalSim}>透過 127.0.0.1 Local Runner 執行真實 Icarus 模擬</button>
            <Link to="/eda-setup" className="btn btn-secondary" style={{ marginLeft: '8px' }}>查看安裝指南</Link>
            {simResult && (
              <pre style={{ marginTop: '10px', background: '#0b1120', color: '#e2e8f0', padding: '10px', borderRadius: '6px', fontSize: '0.76rem', overflowX: 'auto' }}>
                Status: {simResult.verificationStatus}{'\n'}{simResult.logs}
              </pre>
            )}
          </div>
        )}

        <div style={{ marginTop: '12px', fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
          <strong>常見新手錯誤：</strong>
          <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px' }}>
            {lab.mistakes.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>
      </section>
    </div>
  );
}
