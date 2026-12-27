import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function polarPoint(cx, cy, radius, index, total) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
    return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
    };
}

export default function CompetencyRadar({ radar }) {
    const axes = radar?.axes || [];
    if (axes.length < 3) return null;

    const size = 280;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 92;
    const rings = [25, 50, 75, 100];

    const dataPoints = axes
        .map((axis, idx) => {
            const ratio = Math.max(8, Math.min(100, axis.score)) / 100;
            const pt = polarPoint(cx, cy, maxR * ratio, idx, axes.length);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ');

    const focus = radar.recommendedFocus;

    return (
        <section className="card competency-radar-card" aria-label="六維 DV 工程能力雷達圖">
            <div className="competency-radar-layout">
                <div className="competency-radar-svg-wrap">
                    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="六維 DV 能力雷達圖">
                        {rings.map(pct => {
                            const pts = axes
                                .map((_, idx) => {
                                    const pt = polarPoint(cx, cy, (maxR * pct) / 100, idx, axes.length);
                                    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                                })
                                .join(' ');
                            return (
                                <polygon
                                    key={pct}
                                    points={pts}
                                    fill="none"
                                    stroke="var(--color-border-hover)"
                                    strokeWidth="1"
                                    strokeDasharray={pct === 100 ? '' : '3 3'}
                                />
                            );
                        })}

                        {axes.map((axis, idx) => {
                            const outer = polarPoint(cx, cy, maxR, idx, axes.length);
                            const labelPt = polarPoint(cx, cy, maxR + 24, idx, axes.length);
                            return (
                                <g key={axis.id}>
                                    <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="var(--color-border-hover)" strokeWidth="1" />
                                    <text
                                        x={labelPt.x}
                                        y={labelPt.y + 4}
                                        textAnchor="middle"
                                        fill="var(--color-text-secondary)"
                                        fontSize="10.5"
                                        fontWeight="600"
                                    >
                                        {axis.label}
                                    </text>
                                </g>
                            );
                        })}

                        <polygon
                            points={dataPoints}
                            fill="rgba(6, 214, 160, 0.2)"
                            stroke="var(--color-accent-cyan)"
                            strokeWidth="2.2"
                        />

                        {axes.map((axis, idx) => {
                            const ratio = Math.max(8, Math.min(100, axis.score)) / 100;
                            const pt = polarPoint(cx, cy, maxR * ratio, idx, axes.length);
                            return (
                                <circle
                                    key={`${axis.id}-dot`}
                                    cx={pt.x}
                                    cy={pt.y}
                                    r="4"
                                    fill="var(--color-accent-cyan)"
                                    stroke="var(--color-bg-secondary)"
                                    strokeWidth="1.5"
                                />
                            );
                        })}
                    </svg>
                </div>

                <div className="competency-radar-details">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>DV 六維能力雷達</h2>
                        <span style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                            綜合就緒度 <strong style={{ color: 'var(--color-accent-cyan)', fontSize: '1.1rem' }}>{radar.overall}%</strong>
                        </span>
                    </div>

                    <div className="competency-axis-list">
                        {axes.map(axis => (
                            <div key={axis.id} className="competency-axis-row">
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                                    <span>{axis.label}</span>
                                    <strong style={{ fontVariantNumeric: 'tabular-nums', color: axis.score >= 60 ? 'var(--color-accent-cyan)' : 'var(--color-text-primary)' }}>
                                        {axis.score}%
                                    </strong>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${axis.score}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {focus && (
                        <div className="competency-recommendation">
                            <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                                <strong style={{ color: 'var(--color-text-primary)' }}>建議優先補強：{focus.label}（{focus.score}%）</strong>
                                — {focus.tip}
                            </div>
                            <Link to={focus.route} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px', flexShrink: 0 }}>
                                立即強化 <ArrowRight size={14} />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
