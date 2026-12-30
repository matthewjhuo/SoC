// Real VCD Waveform Viewer MVP (M3-05)
// Renders real simulation VCD data with Signal Tree, Signal Selection, Zoom In/Out,
// Time Cursor, Binary/Decimal/Hex radix, X/Z highlighting, Clock Edge Navigation,
// Failure Timestamp Navigation, and VCD/JSON Export.
import React, { useMemo, useState, useEffect } from 'react';
import {
  parseVcd,
  getSignalValueAt,
  formatSignalValue,
  findAdjacentClockEdge,
  extractFailureTimestamps,
} from '../utils/vcdParser.js';

const CORE_SIGNAL_NAMES = new Set([
  'clk', 'rst_n', 'wr_en', 'rd_en', 'wr_data', 'rd_data',
  'full', 'empty', 'count', 'overflow_flag', 'underflow_flag',
]);

const WORKER_THRESHOLD_BYTES = 64 * 1024;

export default function WaveformViewer({ vcdText, logs = '' }) {
  const [parsedState, setParsedState] = useState({ parsed: null, parseMs: 0, viaWorker: false, parsing: false });
  const [selectedPaths, setSelectedPaths] = useState([]);
  const [radix, setRadix] = useState('hex');
  const [zoom, setZoom] = useState(1);
  const [cursorTime, setCursorTime] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const onKey = e => { if (e.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  useEffect(() => {
    if (!vcdText) {
      setParsedState({ parsed: null, parseMs: 0, viaWorker: false, parsing: false });
      return;
    }
    let cancelled = false;
    const useWorker = typeof Worker !== 'undefined' && vcdText.length >= WORKER_THRESHOLD_BYTES;
    if (useWorker) {
      setParsedState(prev => ({ ...prev, parsing: true }));
      try {
        const worker = new Worker(new URL('../workers/vcdParser.worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = ev => {
          if (!cancelled && ev.data?.ok) {
            setParsedState({ parsed: ev.data.parsed, parseMs: ev.data.parseMs || 0, viaWorker: true, parsing: false });
          }
          worker.terminate();
        };
        worker.onerror = () => {
          if (!cancelled) {
            const t0 = performance.now();
            const parsed = parseVcd(vcdText);
            setParsedState({ parsed, parseMs: Math.round((performance.now() - t0) * 100) / 100, viaWorker: false, parsing: false });
          }
          worker.terminate();
        };
        worker.postMessage({ id: 1, vcdText });
        return () => { cancelled = true; worker.terminate(); };
      } catch {
        // Fallback to synchronous parse
      }
    }
    const t0 = performance.now();
    const parsed = parseVcd(vcdText);
    setParsedState({ parsed, parseMs: Math.round((performance.now() - t0) * 100) / 100, viaWorker: false, parsing: false });
    return () => { cancelled = true; };
  }, [vcdText]);

  const parsed = parsedState.parsed;
  const failurePoints = useMemo(() => extractFailureTimestamps(logs), [logs]);

  useEffect(() => {
    if (!parsed?.ok) {
      setSelectedPaths([]);
      return;
    }
    // Auto-select core DUT/TB signals (up to 12) so waveform is immediately readable
    const preferred = parsed.signals.filter(s => CORE_SIGNAL_NAMES.has(s.name));
    const uniqueByName = [];
    const seen = new Set();
    for (const s of preferred) {
      if (!seen.has(s.name)) {
        seen.add(s.name);
        uniqueByName.push(s.fullPath);
      }
    }
    const defaults = uniqueByName.length > 0
      ? uniqueByName.slice(0, 12)
      : parsed.signals.slice(0, 10).map(s => s.fullPath);
    setSelectedPaths(defaults);
    setCursorTime(parsed.startTime);
    setZoom(1);
  }, [parsed]);

  const clockSignal = useMemo(() => {
    if (!parsed?.ok) return null;
    return parsed.signals.find(s => s.name === 'clk' && s.width === 1) || null;
  }, [parsed]);

  const visibleSignals = useMemo(() => {
    if (!parsed?.ok) return [];
    return selectedPaths.map(p => parsed.signalMap[p]).filter(Boolean).slice(0, 24);
  }, [parsed, selectedPaths]);

  if (!vcdText) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.88rem', border: '1px dashed var(--color-border)', borderRadius: '8px' }}>
        尚無真實模擬 VCD 波形資料。連接本機模擬器並執行 Run 後，將自動解析 <code>sim.vcd</code> 並顯示於此（絕不使用預錄假波形）。
      </div>
    );
  }

  if (!parsed?.ok) {
    return (
      <div style={{ padding: '16px', color: 'var(--color-accent-red)', fontSize: '0.86rem', border: '1px solid var(--color-accent-red)', borderRadius: '8px' }}>
        VCD 解析失敗：{parsed?.error || '未知錯誤'}
      </div>
    );
  }

  const totalSpan = Math.max(1, parsed.endTime - parsed.startTime);
  const svgWidth = Math.max(640, Math.round(760 * zoom));
  const rowHeight = 34;
  const headerHeight = 24;
  const svgHeight = headerHeight + visibleSignals.length * rowHeight + 8;

  const timeToX = t => ((t - parsed.startTime) / totalSpan) * (svgWidth - 20) + 10;
  const xToTime = x => {
    const ratio = Math.max(0, Math.min(1, (x - 10) / (svgWidth - 20)));
    return Math.round(parsed.startTime + ratio * totalSpan);
  };

  const toggleSignal = fullPath => {
    setSelectedPaths(prev => prev.includes(fullPath) ? prev.filter(p => p !== fullPath) : [...prev, fullPath]);
  };

  const handleExportVcd = () => {
    const blob = new Blob([vcdText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'playground-sim.vcd';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJumpClock = dir => {
    const t = findAdjacentClockEdge(clockSignal, cursorTime, dir);
    if (t !== null) setCursorTime(t);
  };

  return (
    <div
      className={`waveform-viewer-root ${expanded ? 'is-expanded' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        ...(expanded ? {
          position: 'fixed',
          inset: '16px',
          zIndex: 1200,
          background: '#090e1c',
          padding: '16px',
          borderRadius: '14px',
          border: '1px solid rgba(76, 201, 240, 0.5)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.88)',
          overflow: 'auto',
        } : {}),
      }}
    >
      {/* Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <button type="button" className="btn-secondary" onClick={() => setZoom(z => Math.min(8, +(z * 1.5).toFixed(2)))}>Zoom +</button>
          <button type="button" className="btn-secondary" onClick={() => setZoom(z => Math.max(1, +(z / 1.5).toFixed(2)))}>Zoom -</button>
          <button type="button" className="btn-secondary" onClick={() => setZoom(1)}>Fit</button>
          <select value={radix} onChange={e => setRadix(e.target.value)} aria-label="Waveform Radix" style={{ padding: '4px 8px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
            <option value="hex">Hex</option>
            <option value="dec">Dec</option>
            <option value="bin">Bin</option>
          </select>
          {clockSignal && (
            <>
              <button type="button" className="btn-secondary" onClick={() => handleJumpClock('prev')}>◀ Prev Clk</button>
              <button type="button" className="btn-secondary" onClick={() => handleJumpClock('next')}>Next Clk ▶</button>
            </>
          )}
          {failurePoints.length > 0 && (
            <button type="button" className="btn-secondary" style={{ color: 'var(--color-accent-red)' }} onClick={() => setCursorTime(failurePoints[0].time)}>
              ⚠ Jump Fail @{failurePoints[0].time}
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>
            Cursor: <strong>{cursorTime}</strong> ({parsed.timescale}) · Span: {parsed.startTime}–{parsed.endTime}
          </span>
          <button type="button" className="btn-secondary" onClick={handleExportVcd}>Export VCD</button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setExpanded(v => !v)}
            data-testid="waveform-fullscreen-btn"
          >
            {expanded ? '退出全螢幕 (Esc)' : '⛶ 全螢幕波型'}
          </button>
        </div>
      </div>

      {/* Signal Tree + Waveform SVG */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 230px) 1fr', gap: '10px', alignItems: 'start' }}>
        {/* Signal Tree */}
        <div style={{ maxHeight: '340px', overflowY: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px', padding: '8px', background: 'var(--color-bg-tertiary)', fontSize: '0.76rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '6px', color: 'var(--color-text-primary)' }}>
            Signals ({selectedPaths.length}/{parsed.signals.length})
          </div>
          {parsed.signals.map(sig => {
            const checked = selectedPaths.includes(sig.fullPath);
            const curVal = formatSignalValue(getSignalValueAt(sig, cursorTime), sig.width, radix);
            const isXZ = curVal.includes('X') || curVal.includes('Z');
            return (
              <label key={sig.fullPath} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', padding: '3px 0', cursor: 'pointer' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={sig.fullPath}>
                  <input type="checkbox" checked={checked} onChange={() => toggleSignal(sig.fullPath)} />
                  <span>{sig.name}{sig.width > 1 ? `[${sig.width - 1}:0]` : ''}</span>
                </span>
                <code style={{ fontSize: '0.72rem', color: isXZ ? '#f87171' : '#38bdf8' }}>{curVal}</code>
              </label>
            );
          })}
        </div>

        {/* Interactive SVG Canvas */}
        <div
          style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px', background: '#0b1120' }}
          onWheel={e => {
            if (expanded || e.ctrlKey || e.metaKey) {
              e.preventDefault();
              setZoom(z => e.deltaY < 0 ? Math.min(8, +(z * 1.25).toFixed(2)) : Math.max(1, +(z / 1.25).toFixed(2)));
            }
          }}
        >
          <svg
            width={svgWidth}
            height={svgHeight}
            role="img"
            aria-label="VCD Waveform Canvas"
            style={{ display: 'block', cursor: 'crosshair' }}
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect();
              setCursorTime(xToTime(e.clientX - rect.left));
            }}
          >
            {/* Time ruler ticks */}
            {Array.from({ length: 9 }, (_, i) => {
              const t = Math.round(parsed.startTime + (totalSpan * i) / 8);
              const x = timeToX(t);
              return (
                <g key={i}>
                  <line x1={x} y1={headerHeight} x2={x} y2={svgHeight} stroke="#1e293b" strokeWidth="1" />
                  <text x={x + 2} y={15} fill="#94a3b8" fontSize="10" fontFamily="monospace">{t}</text>
                </g>
              );
            })}

            {/* Signal rows */}
            {visibleSignals.map((sig, rowIdx) => {
              const yTop = headerHeight + rowIdx * rowHeight + 4;
              const yBot = yTop + rowHeight - 10;
              const yMid = (yTop + yBot) / 2;
              const changes = sig.changes.length > 0 ? sig.changes : [{ time: parsed.startTime, value: 'x' }];

              return (
                <g key={sig.fullPath}>
                  <line x1={0} y1={yBot + 5} x2={svgWidth} y2={yBot + 5} stroke="#1e293b" strokeWidth="0.6" />
                  {changes.map((chg, idx) => {
                    const t0 = chg.time;
                    const t1 = idx + 1 < changes.length ? changes[idx + 1].time : parsed.endTime;
                    const x0 = timeToX(t0);
                    const x1 = Math.max(x0 + 1, timeToX(t1));
                    const val = chg.value;
                    const hasX = val.includes('x');
                    const hasZ = val.includes('z');
                    const stroke = hasX ? '#ef4444' : (hasZ ? '#f59e0b' : (sig.width === 1 ? '#22c55e' : '#38bdf8'));

                    if (sig.width === 1) {
                      const y = hasX || hasZ ? yMid : (val === '1' ? yTop : yBot);
                      const prevVal = idx > 0 ? changes[idx - 1].value : val;
                      const prevY = prevVal.includes('x') || prevVal.includes('z') ? yMid : (prevVal === '1' ? yTop : yBot);
                      return (
                        <g key={idx}>
                          {idx > 0 && prevY !== y && (
                            <line x1={x0} y1={prevY} x2={x0} y2={y} stroke={stroke} strokeWidth="1.5" />
                          )}
                          <line x1={x0} y1={y} x2={x1} y2={y} stroke={stroke} strokeWidth="1.8" />
                        </g>
                      );
                    }

                    // Multi-bit bus box
                    const label = formatSignalValue(val, sig.width, radix);
                    const showLabel = x1 - x0 >= 28;
                    return (
                      <g key={idx}>
                        <rect
                          x={x0}
                          y={yTop}
                          width={x1 - x0}
                          height={yBot - yTop}
                          fill={hasX ? 'rgba(239,68,68,0.18)' : (hasZ ? 'rgba(245,158,11,0.18)' : 'rgba(56,189,248,0.12)')}
                          stroke={stroke}
                          strokeWidth="1.2"
                        />
                        {showLabel && (
                          <text x={x0 + 4} y={yMid + 4} fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                            {label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Time Cursor Line */}
            <line
              x1={timeToX(cursorTime)}
              y1={0}
              x2={timeToX(cursorTime)}
              y2={svgHeight}
              stroke="#facc15"
              strokeWidth="1.5"
              strokeDasharray="4 2"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
