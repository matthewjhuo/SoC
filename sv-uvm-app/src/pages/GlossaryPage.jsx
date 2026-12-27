import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookMarked, Search, ArrowRight, AlertTriangle } from 'lucide-react';
import { GLOSSARY_DOMAINS, GLOSSARY_TERMS, filterGlossaryTerms } from '../data/glossaryData';

const DOMAIN_BADGE_MAP = Object.fromEntries(GLOSSARY_DOMAINS.map(d => [d.id, d.label]));

function renderInlineCode(text) {
    if (!text) return null;
    return String(text).split(/(`[^`]+`)/g).map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`')) {
            return (
                <code
                    key={idx}
                    style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.88em',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        background: 'rgba(76, 201, 240, 0.12)',
                        color: 'var(--color-accent-cyan)',
                    }}
                >
                    {part.slice(1, -1)}
                </code>
            );
        }
        return part;
    });
}

export default function GlossaryPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [domain, setDomain] = useState(() => searchParams.get('domain') || 'all');
    const [query, setQuery] = useState(() => searchParams.get('q') || '');

    useEffect(() => {
        const paramQ = searchParams.get('q');
        const paramDomain = searchParams.get('domain');
        if (paramQ !== null && paramQ !== query) setQuery(paramQ);
        if (paramDomain && GLOSSARY_DOMAINS.some(d => d.id === paramDomain) && paramDomain !== domain) {
            setDomain(paramDomain);
        }
    }, [searchParams]);

    const filtered = useMemo(
        () => filterGlossaryTerms(GLOSSARY_TERMS, { domain, query }),
        [domain, query],
    );

    const handleDomainChange = nextDomain => {
        setDomain(nextDomain);
        const nextParams = {};
        if (nextDomain !== 'all') nextParams.domain = nextDomain;
        if (query.trim()) nextParams.q = query.trim();
        setSearchParams(nextParams, { replace: true });
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '1040px', margin: '0 auto' }}>
            <div className="chapter-tag" style={{ background: 'rgba(6,214,160,0.1)', color: 'var(--color-accent-cyan)', borderColor: 'rgba(6,214,160,0.28)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <BookMarked size={14} /> 全領域免費開放 · 離線雙語速查辭典
            </div>
            <h1 style={{ marginBottom: '8px' }}>晶片設計與驗證中英雙語術語速查庫</h1>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '20px' }}>
                精選 <strong>{GLOSSARY_TERMS.length}</strong> 個跨 SystemVerilog / UVM、CDC 時序、Peripheral、Interconnect、CPU / Memory 與 High-Speed SerDes 高頻實戰專有名詞；每個詞條均附「實務踩坑要點」並直連對應互動實驗室。
            </p>

            {/* Search bar */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
                <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="搜尋英文縮寫、中文術語或踩坑關鍵字（例如 LTSSM、MOESI、Skid Buffer、tRFC、W1C、亞穩態）..."
                    aria-label="搜尋中英雙語晶片工程術語"
                    style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        borderRadius: '10px',
                        border: '1px solid var(--color-border-hover)',
                        background: 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        fontSize: '0.94rem',
                    }}
                />
            </div>

            {/* Domain Filter Pills */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }} role="tablist" aria-label="術語領域篩選">
                {GLOSSARY_DOMAINS.map(d => {
                    const count = d.id === 'all'
                        ? GLOSSARY_TERMS.length
                        : GLOSSARY_TERMS.filter(t => t.domain === d.id).length;
                    const active = domain === d.id;
                    return (
                        <button
                            key={d.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleDomainChange(d.id)}
                            style={{ fontSize: '0.8rem' }}
                        >
                            {d.label} ({count})
                        </button>
                    );
                })}
            </div>

            <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
                顯示 <strong style={{ color: 'var(--color-text-primary)' }}>{filtered.length}</strong> / {GLOSSARY_TERMS.length} 筆專業術語
            </div>

            {filtered.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '36px', color: 'var(--color-text-muted)' }}>
                    找不到符合「{query}」的術語，請嘗試英文縮寫或切換「全部領域」。
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '14px' }}>
                    {filtered.map(item => (
                        <article key={item.id} className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                                <div>
                                    <h2 style={{ fontSize: '1.05rem', margin: '0 0 3px', color: 'var(--color-accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                                        {item.term}
                                    </h2>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                                        {item.zh}
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '999px', background: 'rgba(255,255,255,0.06)', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                                    {DOMAIN_BADGE_MAP[item.domain] || item.domain}
                                </span>
                            </div>

                            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.68 }}>
                                {renderInlineCode(item.shortDef)}
                            </p>

                            <div style={{ padding: '9px 11px', borderRadius: '8px', background: 'rgba(255, 214, 10, 0.06)', border: '1px solid rgba(255, 214, 10, 0.22)', fontSize: '0.81rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--color-accent-yellow)', fontWeight: 700, marginRight: '6px' }}>
                                    <AlertTriangle size={12} /> 實戰踩坑：
                                </span>
                                {renderInlineCode(item.dvPitfall)}
                            </div>

                            {item.relatedRoute && (
                                <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
                                    <Link
                                        to={item.relatedRoute}
                                        style={{ fontSize: '0.82rem', color: 'var(--color-accent-blue)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
                                    >
                                        前往「{item.relatedLabel}」深入演練 <ArrowRight size={13} />
                                    </Link>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
