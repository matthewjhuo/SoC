import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Sparkles, RotateCcw, ArrowRight, ShieldCheck } from 'lucide-react';
import { getBillingMode, purchasePlan, restorePurchases } from '../utils/entitlements';

export default function PaywallBanner({
    title = '此內容屬於 SoC DV Pro 方案',
    description = '升級 Pro 即可解鎖全部 287 章課程（含 12 章入門 + 275 章主課程）、1,530 題唯一測驗、12 組協議波型與 SVA Bug 注入、UVM RAL 實驗室及 ADV 3.0 Agentic DV 閉環實戰。',
    highlights = [],
    onUnlocked,
}) {
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState('');
    const billingMode = getBillingMode();

    const handlePreviewUnlock = async () => {
        setBusy(true);
        const res = await purchasePlan('yearly');
        setBusy(false);
        setStatus(res.message || res.error || '');
        if (res.ok && onUnlocked) onUnlocked(res.state);
    };

    const handleRestore = async () => {
        setBusy(true);
        const res = await restorePurchases();
        setBusy(false);
        setStatus(res.message || res.error || '');
        if (res.restored && onUnlocked) onUnlocked(res.state);
    };

    return (
        <section
            className="card paywall-banner"
            role="region"
            aria-label="Pro 方案解鎖提示"
            style={{
                borderColor: 'rgba(255, 214, 10, 0.42)',
                background: 'linear-gradient(135deg, rgba(255, 214, 10, 0.08) 0%, rgba(155, 93, 229, 0.12) 55%, rgba(6, 214, 160, 0.08) 100%)',
                margin: '24px 0',
                padding: '24px',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'rgba(255, 214, 10, 0.18)',
                    color: 'var(--color-accent-yellow)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                }}>
                    <Lock size={13} /> PRO 專享內容
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                    {billingMode === 'native-store' ? '透過 App Store / Google Play 安全結帳' : '目前為 Web/本機預覽模式（非真實扣款）'}
                </span>
            </div>

            <h2 style={{ fontSize: '1.35rem', marginBottom: '8px' }}>{title}</h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>{description}</p>

            {highlights.length > 0 && (
                <ul style={{ paddingLeft: '20px', color: 'var(--color-text-secondary)', marginBottom: '18px', lineHeight: 1.7 }}>
                    {highlights.map((item, idx) => <li key={idx}>{item}</li>)}
                </ul>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <Link to="/pro" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={16} /> 查看 Pro 方案與價格 <ArrowRight size={15} />
                </Link>
                {billingMode === 'preview-local' && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={busy}
                        onClick={handlePreviewUnlock}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderColor: 'rgba(6, 214, 160, 0.45)', color: 'var(--color-accent-cyan)' }}
                    >
                        <ShieldCheck size={15} /> {busy ? '啟用中…' : '免費開啟本機預覽 Pro（測試用）'}
                    </button>
                )}
                <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={busy}
                    onClick={handleRestore}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                    <RotateCcw size={14} /> 恢復購買 (Restore)
                </button>
            </div>

            {status && (
                <p role="status" style={{ marginTop: '12px', fontSize: '0.86rem', color: 'var(--color-accent-cyan)' }}>
                    {status}
                </p>
            )}
        </section>
    );
}
