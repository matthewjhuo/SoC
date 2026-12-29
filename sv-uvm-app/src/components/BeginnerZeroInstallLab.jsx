import { useState } from 'react';
import { CheckCircle, Cpu, Sparkles } from 'lucide-react';

const MODES = [
  { id: 'AND', label: 'AND 閘 (a & b)', sv: 'assign y = a & b;', desc: '只有當 A 與 B 同時為 1 時，輸出才為 1。' },
  { id: 'OR', label: 'OR 閘 (a | b)', sv: 'assign y = a | b;', desc: '只要 A 或 B 任一為 1，輸出即為 1。' },
  { id: 'XOR', label: 'XOR 閘 (a ^ b)', sv: 'assign y = a ^ b;', desc: '當 A 與 B 相異時輸出 1，相同時輸出 0。' },
  { id: 'HALF_ADDER', label: '半加器 (Half Adder)', sv: 'assign {carry, sum} = a + b;', desc: '數位加法最小單元：Sum = A ^ B，Carry = A & B。' },
];

export default function BeginnerZeroInstallLab() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [mode, setMode] = useState('AND');
  const [stepsDone, setStepsDone] = useState({ s1: false, s2: false, s3: false });

  const evaluate = (nextA, nextB, nextMode) => {
    setStepsDone(prev => ({
      s1: prev.s1 || (nextMode === 'AND' && (nextA & nextB) === 1),
      s2: prev.s2 || (nextMode === 'XOR' && nextA === 1 && nextB === 1),
      s3: prev.s3 || (nextMode === 'HALF_ADDER' && nextA === 1 && nextB === 1),
    }));
  };

  const toggleA = () => {
    const next = a ? 0 : 1;
    setA(next);
    evaluate(next, b, mode);
  };
  const toggleB = () => {
    const next = b ? 0 : 1;
    setB(next);
    evaluate(a, next, mode);
  };
  const changeMode = nextMode => {
    setMode(nextMode);
    evaluate(a, b, nextMode);
  };

  const activeMode = MODES.find(m => m.id === mode) || MODES[0];
  const y = mode === 'AND' ? (a & b) : mode === 'OR' ? (a | b) : (a ^ b);
  const carry = a & b;
  const completedCount = Object.values(stepsDone).filter(Boolean).length;
  const allDone = completedCount === 3;

  return (
    <section
      className="card"
      aria-label="零基礎免安裝第一個互動引導實驗"
      style={{
        padding: '18px',
        marginBottom: '24px',
        borderColor: allDone ? 'rgba(6, 214, 160, 0.5)' : 'rgba(0, 212, 255, 0.35)',
        background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.06) 0%, rgba(139, 92, 246, 0.05) 100%)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1rem', color: 'var(--color-accent-cyan)' }}>
          <Cpu size={18} />
          免安裝第一步：瀏覽器互動邏輯閘與半加器引導實驗
        </div>
        <span
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            padding: '3px 10px',
            borderRadius: '999px',
            background: allDone ? 'rgba(6, 214, 160, 0.16)' : 'rgba(255, 255, 255, 0.06)',
            color: allDone ? 'var(--color-accent-green)' : 'var(--color-text-secondary)',
          }}
        >
          {allDone ? '✓ 已完成 3/3 引導任務' : `進度 ${completedCount}/3`}
        </span>
      </div>

      <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', margin: '0 0 12px 0', lineHeight: 1.6 }}>
        剛開始學數位電路不需要先安裝 EDA 工具！直接在下方切換輸入 <code>A</code>、<code>B</code> 與邏輯模式，即時觀察輸出結果與對應的 SystemVerilog 語法。
      </p>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
        {MODES.map(m => (
          <button
            key={m.id}
            type="button"
            className={mode === m.id ? 'btn btn-primary' : 'btn btn-secondary'}
            style={{ fontSize: '0.78rem', padding: '5px 10px' }}
            onClick={() => changeMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Interactive Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', marginBottom: '8px', fontWeight: 700 }}>1. 切換輸入訊號（點擊切換 0 / 1）</div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={toggleA}
              className={a ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ flex: 1, justifyContent: 'center', fontFamily: 'monospace', fontWeight: 700 }}
            >
              A = {a}
            </button>
            <button
              type="button"
              onClick={toggleB}
              className={b ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ flex: 1, justifyContent: 'center', fontFamily: 'monospace', fontWeight: 700 }}
            >
              B = {b}
            </button>
          </div>
        </div>

        <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', marginBottom: '6px', fontWeight: 700 }}>2. 即時硬體輸出</div>
          {mode === 'HALF_ADDER' ? (
            <div style={{ display: 'flex', gap: '12px', fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: 700 }}>
              <span style={{ color: carry ? 'var(--color-accent-green)' : 'var(--color-text-secondary)' }}>Carry = {carry}</span>
              <span style={{ color: y ? 'var(--color-accent-cyan)' : 'var(--color-text-secondary)' }}>Sum = {y}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', alignSelf: 'center' }}>({a} + {b} = {a + b})</span>
            </div>
          ) : (
            <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700, color: y ? 'var(--color-accent-green)' : 'var(--color-text-secondary)' }}>
              Y = {y} <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--color-text-muted)' }}>({y ? 'HIGH / 導通' : 'LOW / 關閉'})</span>
            </div>
          )}
          <div style={{ marginTop: '6px', fontSize: '0.76rem', color: 'var(--color-text-secondary)' }}>{activeMode.desc}</div>
        </div>

        <div style={{ padding: '12px', borderRadius: '8px', background: '#0b1120', border: '1px solid var(--color-border)', color: '#e2e8f0' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: '4px' }}>3. 對應 SystemVerilog 寫法</div>
          <code style={{ fontSize: '0.84rem', color: '#38bdf8' }}>{activeMode.sv}</code>
        </div>
      </div>

      {/* 3-Step Guided Checklist */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px', fontSize: '0.78rem' }}>
        {[
          [stepsDone.s1, '任務 1：在 AND 模式下讓輸出 Y = 1'],
          [stepsDone.s2, '任務 2：切到 XOR 並輸入 A=1, B=1 觀察 Y = 0'],
          [stepsDone.s3, '任務 3：切到半加器並輸入 A=1, B=1 觸發進位 Carry = 1'],
        ].map(([done, text], idx) => (
          <div
            key={idx}
            style={{
              padding: '5px 10px',
              borderRadius: '6px',
              border: `1px solid ${done ? 'rgba(6, 214, 160, 0.45)' : 'var(--color-border)'}`,
              color: done ? 'var(--color-accent-green)' : 'var(--color-text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <CheckCircle size={13} /> {text}
          </div>
        ))}
      </div>

      {allDone && (
        <div style={{ marginTop: '8px', padding: '8px 12px', borderRadius: '6px', background: 'rgba(6, 214, 160, 0.12)', color: 'var(--color-accent-green)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={15} /> 太棒了！你已完成第一個零安裝數位電路互動實驗。接下來可繼續閱讀本章內容，並在準備好時再安裝 Icarus Verilog 進行正式模擬。
        </div>
      )}

      <p style={{ margin: '8px 0 0 0', fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
        註：此區為 100% 離線瀏覽器教學互動模型，協助初學者無痛建立硬體直覺；正式 HDL 模擬實作證據仍須以 Icarus / Verilator 實際執行取得。
      </p>
    </section>
  );
}
