import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut, GitBranch, Move } from 'lucide-react';
import './MermaidChart.css';

let mermaidPromise;

function loadMermaid() {
    if (!mermaidPromise) {
        const loader = import.meta.env.DEV
            ? import('mermaid')
            : import(/* @vite-ignore */ `${import.meta.env.BASE_URL}vendor/mermaid/mermaid.js`);
        mermaidPromise = loader.then(({ default: mermaid }) => {
            mermaid.initialize({
                startOnLoad: false,
                theme: 'base',
                fontFamily: "'Inter', 'Noto Sans TC', system-ui, sans-serif",
                fontSize: 15,
                flowchart: {
                    curve: 'basis',
                    padding: 18,
                    nodeSpacing: 48,
                    rankSpacing: 56,
                    htmlLabels: true,
                    useMaxWidth: false,
                },
                sequence: {
                    mirrorActors: false,
                    actorMargin: 60,
                    boxMargin: 14,
                    messageMargin: 40,
                    useMaxWidth: false,
                },
                state: {
                    dividerMargin: 12,
                    padding: 12,
                },
                themeVariables: {
                    darkMode: true,
                    background: 'transparent',
                    fontFamily: "'Inter', 'Noto Sans TC', system-ui, sans-serif",
                    fontSize: '15px',
                    primaryColor: '#13203b',
                    primaryTextColor: '#f8fafc',
                    primaryBorderColor: '#38bdf8',
                    secondaryColor: '#1e1b4b',
                    secondaryTextColor: '#f8fafc',
                    secondaryBorderColor: '#a78bfa',
                    tertiaryColor: '#0f292b',
                    tertiaryTextColor: '#ecfdf5',
                    tertiaryBorderColor: '#06d6a0',
                    lineColor: '#38bdf8',
                    textColor: '#e2e8f0',
                    mainBkg: '#13203b',
                    nodeBkg: '#13203b',
                    nodeBorder: '#38bdf8',
                    clusterBkg: 'rgba(15, 23, 42, 0.72)',
                    clusterBorder: '#334155',
                    edgeLabelBackground: '#0f172a',
                    titleColor: '#f8fafc',
                    actorBkg: '#162442',
                    actorBorder: '#38bdf8',
                    actorTextColor: '#f8fafc',
                    actorLineColor: '#475569',
                    signalColor: '#4cc9f0',
                    signalTextColor: '#f8fafc',
                    labelBoxBkgColor: '#1e1b4b',
                    labelBoxBorderColor: '#818cf8',
                    labelTextColor: '#e2e8f0',
                    noteBkgColor: '#1e293b',
                    noteBorderColor: '#fbbf24',
                    noteTextColor: '#fef3c7',
                    activationBkgColor: '#1e3a5f',
                    activationBorderColor: '#38bdf8',
                    stateBkg: '#13203b',
                    stateBorder: '#38bdf8',
                    transitionColor: '#38bdf8',
                    transitionLabelColor: '#e2e8f0',
                    classText: '#f8fafc',
                },
                // Chapter data is rendered as SVG. Keep Mermaid's DOM sanitisation enabled.
                securityLevel: 'strict',
            });
            return mermaid;
        }).catch(error => {
            mermaidPromise = null;
            throw error;
        });
    }
    return mermaidPromise;
}

function detectDiagramBadge(chart) {
    const trimmed = (chart || '').trim();
    if (/^sequenceDiagram/i.test(trimmed)) return '時序互動圖';
    if (/^stateDiagram/i.test(trimmed)) return '狀態轉移圖';
    if (/^classDiagram/i.test(trimmed)) return '類別架構圖';
    if (/^erDiagram/i.test(trimmed)) return '資料關聯圖';
    return '系統架構與流程圖';
}

const SIGNAL_RULES = [
    { cls: 'sig-clock', pattern: /\b(clk|clock|sclk|pclk|aclk|posedge|negedge)\b|時脈/i },
    { cls: 'sig-reset', pattern: /\b(rst|rst_n|reset|presetn|aresetn)\b|重置|復位/i },
    { cls: 'sig-error', pattern: /\b(err|error|fail|fault|overflow|underflow|pslverr|mismatch|bug|assert)\b|錯誤|異常|失敗|斷言/i },
    { cls: 'sig-verify', pattern: /\b(scoreboard|checker|reference|ref\s*model|monitor|driver|sequencer|agent|coverage|testbench|tb)\b|計分板|參考模型|檢查器|測試台|覆蓋率/i },
    { cls: 'sig-data', pattern: /\b(data|tx|rx|mosi|miso|pwdata|prdata|wdata|rdata|fifo|dut|rtl|bus|apb|axi|spi|uart)\b|資料|傳輸|匯流排/i },
];

function classifySignalText(text) {
    const str = String(text || '');
    for (const rule of SIGNAL_RULES) {
        if (rule.pattern.test(str)) return rule.cls;
    }
    return '';
}

function enhanceRenderedSvg(container) {
    const svg = container?.querySelector('svg');
    if (!svg) return;

    // 1. Auto-fill available width cleanly while preserving aspect ratio
    svg.style.maxWidth = 'none';
    const vb = svg.viewBox?.baseVal;
    let vbW = vb && vb.width > 0 ? vb.width : 0;
    let vbH = vb && vb.height > 0 ? vb.height : 0;
    if (!vbW || !vbH) {
        const attrW = parseFloat(svg.getAttribute('width') || '0');
        const attrH = parseFloat(svg.getAttribute('height') || '0');
        if (attrW > 0 && attrH > 0) {
            vbW = attrW;
            vbH = attrH;
            svg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
        }
    }
    svg.removeAttribute('height');
    if (vbW > 0 && vbH > 0) {
        const aspect = vbW / vbH;
        // Wide/normal diagrams fill 100% width; tall vertical diagrams still scale generously (up to 760px wide)
        if (aspect >= 1.15) {
            svg.style.width = '100%';
            svg.style.minWidth = '560px';
        } else {
            svg.style.width = '100%';
            svg.style.maxWidth = `${Math.max(680, Math.min(920, Math.round(vbW * 1.65)))}px`;
        }
    } else {
        svg.style.width = '100%';
    }
    svg.style.height = 'auto';

    // 2. Semantic signal-path color coding on nodes & edge labels (pure presentation enhancement)
    svg.querySelectorAll('g.node').forEach(node => {
        const cls = classifySignalText(node.textContent);
        if (cls) node.classList.add(cls);
    });
    svg.querySelectorAll('g.edgeLabel').forEach(label => {
        const cls = classifySignalText(label.textContent);
        if (cls) label.classList.add(cls);
    });
}

export default function MermaidChart({ chart, title }) {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });
    const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 });

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [renderError, setRenderError] = useState('');

    const clampZoom = useCallback(z => Math.min(3.0, Math.max(0.5, +z.toFixed(2))), []);

    const resetView = useCallback(() => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    }, []);

    useEffect(() => {
        let isMounted = true;
        setRenderError('');
        resetView();
        if (chart && containerRef.current) {
            const renderId = `mermaid-${Math.random().toString(36).slice(2, 11)}`;
            loadMermaid()
                .then(mermaid => mermaid.render(renderId, chart))
                .then(({ svg }) => {
                    if (isMounted && containerRef.current) {
                        containerRef.current.innerHTML = svg;
                        enhanceRenderedSvg(containerRef.current);
                    }
                })
                .catch(e => {
                    console.error('Mermaid Render Error:', e);
                    if (isMounted) {
                        setRenderError('圖表渲染發生錯誤，請重新整理頁面。');
                    }
                });
        }
        return () => { isMounted = false; };
    }, [chart, resetView]);

    useEffect(() => {
        if (!expanded) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKeyDown = e => {
            if (e.key === 'Escape') setExpanded(false);
            else if (e.key === '+' || e.key === '=') setZoom(z => clampZoom(z + 0.2));
            else if (e.key === '-') setZoom(z => clampZoom(z - 0.2));
            else if (e.key === '0') resetView();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [expanded, clampZoom, resetView]);

    // Mouse wheel zoom (direct in fullscreen or when holding Ctrl/Cmd; smooth pinch-zoom on trackpad)
    const handleWheel = e => {
        if (expanded || e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.15 : -0.15;
            setZoom(z => clampZoom(z + delta));
        }
    };

    const handlePointerDown = e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragRef.current = {
            active: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            origX: pan.x,
            origY: pan.y,
        };
        setIsDragging(true);
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = e => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            dragRef.current.moved = true;
            setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
        }
    };

    const handlePointerUp = e => {
        const wasMoved = dragRef.current.moved;
        dragRef.current.active = false;
        setIsDragging(false);
        e.currentTarget.releasePointerCapture?.(e.pointerId);
        // Click without drag opens fullscreen directly
        if (!wasMoved && !expanded && e.pointerType !== 'touch') {
            setExpanded(true);
        }
    };

    // Mobile two-finger pinch zoom
    const handleTouchStart = e => {
        if (e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            pinchRef.current = { active: true, startDist: Math.hypot(dx, dy) || 1, startZoom: zoom };
        }
    };

    const handleTouchMove = e => {
        if (pinchRef.current.active && e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            const next = clampZoom(pinchRef.current.startZoom * (dist / pinchRef.current.startDist));
            setZoom(next);
        }
    };

    const handleTouchEnd = () => {
        pinchRef.current.active = false;
    };

    const badge = detectDiagramBadge(chart);

    return (
        <>
            {expanded && <div className="mermaid-backdrop" onClick={() => setExpanded(false)} />}
            <div className={`mermaid-card ${expanded ? 'is-expanded' : ''}`} data-testid="mermaid-diagram-card">
                <div className="mermaid-card-header">
                    <div className="mermaid-card-title-group">
                        <span className="mermaid-type-badge">
                            <GitBranch size={12} /> {badge}
                        </span>
                        {title && <span className="mermaid-card-title">{title}</span>}
                    </div>
                    <div className="mermaid-toolbar">
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title="縮小 (-)"
                            aria-label="縮小圖表"
                            onClick={() => setZoom(z => clampZoom(z - 0.2))}
                        >
                            <ZoomOut size={14} />
                        </button>
                        <span className="mermaid-zoom-label" data-testid="mermaid-zoom-label">{Math.round(zoom * 100)}%</span>
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title="放大 (+)"
                            aria-label="放大圖表"
                            onClick={() => setZoom(z => clampZoom(z + 0.2))}
                        >
                            <ZoomIn size={14} />
                        </button>
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title="重設縮放與位置 (0)"
                            aria-label="重設圖表縮放與位置"
                            onClick={resetView}
                        >
                            <RotateCcw size={14} />
                        </button>
                        <button
                            type="button"
                            className="mermaid-tool-btn mermaid-fullscreen-btn"
                            title={expanded ? '退出全螢幕 (Esc)' : '全螢幕檢視'}
                            aria-label={expanded ? '退出全螢幕' : '全螢幕檢視圖表'}
                            data-testid="mermaid-fullscreen-btn"
                            onClick={() => setExpanded(v => !v)}
                        >
                            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                            <span>{expanded ? '退出全螢幕' : '全螢幕'}</span>
                        </button>
                    </div>
                </div>
                <div
                    ref={canvasRef}
                    className={`mermaid-canvas ${isDragging ? 'is-dragging' : ''}`}
                    onWheel={handleWheel}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    title={expanded ? '滾輪縮放 · 拖曳平移 · Esc 退出' : '點擊進入全螢幕 · 拖曳平移 · Ctrl+滾輪縮放'}
                >
                    {renderError ? (
                        <div className="mermaid-error-box">{renderError}</div>
                    ) : (
                        <div
                            ref={containerRef}
                            className="mermaid-svg-stage"
                            style={{
                                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            }}
                        />
                    )}
                </div>
                <div className="mermaid-card-footer">
                    <div className="mermaid-signal-legend" aria-label="訊號路徑色碼圖例">
                        <span className="legend-dot sig-clock">Clock</span>
                        <span className="legend-dot sig-reset">Reset</span>
                        <span className="legend-dot sig-data">Data / DUT</span>
                        <span className="legend-dot sig-verify">Verification</span>
                        <span className="legend-dot sig-error">Error / Assert</span>
                    </div>
                    <span className="mermaid-hint">
                        <Move size={11} /> {expanded ? '滾輪縮放 · 拖曳平移 · Esc 退出' : '點擊全螢幕 · 拖曳平移 · Ctrl+滾輪縮放'}
                    </span>
                </div>
            </div>
        </>
    );
}
