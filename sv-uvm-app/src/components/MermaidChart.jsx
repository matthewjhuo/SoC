import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut, GitBranch } from 'lucide-react';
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
                fontSize: 14,
                flowchart: {
                    curve: 'basis',
                    padding: 16,
                    nodeSpacing: 44,
                    rankSpacing: 52,
                    htmlLabels: true,
                    useMaxWidth: true,
                },
                sequence: {
                    mirrorActors: false,
                    actorMargin: 56,
                    boxMargin: 12,
                    messageMargin: 36,
                    useMaxWidth: true,
                },
                state: {
                    dividerMargin: 10,
                    padding: 10,
                },
                themeVariables: {
                    darkMode: true,
                    background: 'transparent',
                    fontFamily: "'Inter', 'Noto Sans TC', system-ui, sans-serif",
                    fontSize: '14px',
                    primaryColor: '#13203b',
                    primaryTextColor: '#f1f5f9',
                    primaryBorderColor: '#38bdf8',
                    secondaryColor: '#1e1b4b',
                    secondaryTextColor: '#f1f5f9',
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
                    signalTextColor: '#f1f5f9',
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
                    classText: '#f1f5f9',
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

export default function MermaidChart({ chart, title }) {
    const containerRef = useRef(null);
    const [zoom, setZoom] = useState(1);
    const [expanded, setExpanded] = useState(false);
    const [renderError, setRenderError] = useState('');

    useEffect(() => {
        let isMounted = true;
        setRenderError('');
        if (chart && containerRef.current) {
            const renderId = `mermaid-${Math.random().toString(36).slice(2, 11)}`;
            loadMermaid()
                .then(mermaid => mermaid.render(renderId, chart))
                .then(({ svg }) => {
                    if (isMounted && containerRef.current) {
                        containerRef.current.innerHTML = svg;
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
    }, [chart]);

    useEffect(() => {
        if (!expanded) return;
        const onKeyDown = e => {
            if (e.key === 'Escape') setExpanded(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [expanded]);

    const badge = detectDiagramBadge(chart);

    return (
        <>
            {expanded && <div className="mermaid-backdrop" onClick={() => setExpanded(false)} />}
            <div className={`mermaid-card ${expanded ? 'is-expanded' : ''}`}>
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
                            title="縮小"
                            onClick={() => setZoom(z => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                        >
                            <ZoomOut size={13} />
                        </button>
                        <span className="mermaid-zoom-label">{Math.round(zoom * 100)}%</span>
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title="放大"
                            onClick={() => setZoom(z => Math.min(2.0, +(z + 0.15).toFixed(2)))}
                        >
                            <ZoomIn size={13} />
                        </button>
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title="重設縮放"
                            onClick={() => setZoom(1)}
                        >
                            <RotateCcw size={13} />
                        </button>
                        <button
                            type="button"
                            className="mermaid-tool-btn"
                            title={expanded ? '退出全螢幕 (Esc)' : '放大檢視'}
                            onClick={() => setExpanded(v => !v)}
                        >
                            {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                        </button>
                    </div>
                </div>
                <div className="mermaid-canvas">
                    {renderError ? (
                        <div className="mermaid-error-box">{renderError}</div>
                    ) : (
                        <div
                            ref={containerRef}
                            className="mermaid-svg-stage"
                            style={{ transform: `scale(${zoom})` }}
                        />
                    )}
                </div>
            </div>
        </>
    );
}
