import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Check, RotateCcw, Shield, ExternalLink, RefreshCw, Crown, Info } from 'lucide-react';
import {
    detectPlatformChannel,
    ENTITLEMENT_EVENT,
    FEATURE_COMPARISON,
    getBillingMode,
    getSubscriptionManagementUrl,
    IAP_PLANS,
    purchasePlan,
    readEntitlement,
    resetEntitlementToFree,
    restorePurchases,
} from '../utils/entitlements';

export default function ProUpgradePage() {
    const [entitlement, setEntitlement] = useState(() => readEntitlement());
    const [busyPlan, setBusyPlan] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const channel = detectPlatformChannel();
    const billingMode = getBillingMode();
    const manageUrl = getSubscriptionManagementUrl(channel);

    useEffect(() => {
        const refresh = () => setEntitlement(readEntitlement());
        window.addEventListener(ENTITLEMENT_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(ENTITLEMENT_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const handlePurchase = async planKey => {
        setBusyPlan(planKey);
        setErrorMsg('');
        setStatusMsg('');
        const res = await purchasePlan(planKey);
        setBusyPlan('');
        if (res.ok) {
            setEntitlement(res.state);
            setStatusMsg(res.message);
        } else {
            setErrorMsg(res.error || '購買流程未完成。');
        }
    };

    const handleRestore = async () => {
        setBusyPlan('restore');
        setErrorMsg('');
        setStatusMsg('');
        const res = await restorePurchases();
        setBusyPlan('');
        if (res.ok) {
            setEntitlement(res.state);
            setStatusMsg(res.message);
        } else {
            setErrorMsg(res.error || '恢復購買失敗。');
        }
    };

    const handleResetPreview = () => {
        const res = resetEntitlementToFree();
        setEntitlement(res.state);
        setErrorMsg('');
        setStatusMsg('已切換回 Free 方案（可重新檢視免費章節範圍與 Paywall 鎖定效果）。');
    };

    const isPro = entitlement.tier === 'pro';
    const activePlan = IAP_PLANS.find(p => p.key === entitlement.planKey);

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '960px', margin: '0 auto' }}>
            <div className="chapter-tag sv" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Crown size={14} /> SoC DV Pro · Freemium &amp; 訂閱中心
            </div>
            <h1 style={{ marginBottom: '10px' }}>升級 SoC DV Pro，完整掌握工業級驗證</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.02rem', lineHeight: 1.7, marginBottom: '24px' }}>
                免費版提供 26 章完整精選課程、APB-to-SPI 專案導覽與速查手冊；升級 Pro 解鎖全站 275 章、1,470 題唯一測驗、協議波型 Bug 注入、UVM RAL 模擬器與 ADV 3.0 Agentic DV 閉環實驗室。
            </p>

            {/* Current Entitlement Status */}
            <section
                className="card"
                aria-label="目前方案狀態"
                style={{
                    marginBottom: '24px',
                    borderColor: isPro ? 'rgba(6, 214, 160, 0.45)' : 'var(--color-border-hover)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                }}
            >
                <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                        目前裝置授權狀態 · 通道：{channel} · 計費模式：{billingMode === 'native-store' ? '原生商店計費' : '本機預覽模式（非真實扣款）'}
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {isPro ? (
                            <>
                                <span style={{ color: 'var(--color-accent-cyan)' }}>✓ Pro 已啟用</span>
                                {activePlan && <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>（{activePlan.name} · {entitlement.verifiedReceipt ? '商店收據已驗證' : '本機預覽測試'}）</span>}
                            </>
                        ) : (
                            <span>目前為 Free 免費方案（已開放 26 章試讀與基礎工具）</span>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={Boolean(busyPlan)}
                        onClick={handleRestore}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <RotateCcw size={15} /> {busyPlan === 'restore' ? '查詢中…' : '恢復購買 (Restore Purchases)'}
                    </button>
                    {isPro && billingMode === 'preview-local' && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleResetPreview}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                            <RefreshCw size={14} /> 切回 Free 測試視角
                        </button>
                    )}
                </div>
            </section>

            {statusMsg && (
                <div className="card" role="status" style={{ marginBottom: '20px', borderColor: 'rgba(6, 214, 160, 0.45)', color: 'var(--color-accent-cyan)' }}>
                    {statusMsg}
                </div>
            )}
            {errorMsg && (
                <div className="card" role="alert" style={{ marginBottom: '20px', borderColor: 'rgba(247, 37, 133, 0.45)', color: 'var(--color-accent-pink)' }}>
                    {errorMsg}
                </div>
            )}

            {/* Pricing Grid */}
            <section aria-label="Pro 訂閱與買斷方案" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {IAP_PLANS.map(plan => {
                    const isRecommended = plan.key === 'yearly';
                    const isCurrent = isPro && entitlement.planKey === plan.key;
                    return (
                        <article
                            key={plan.key}
                            className={`card ${isRecommended ? 'card-glow-cyan' : ''}`}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                borderColor: isRecommended ? 'rgba(6, 214, 160, 0.5)' : isCurrent ? 'rgba(255, 214, 10, 0.45)' : undefined,
                            }}
                        >
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        padding: '3px 9px',
                                        borderRadius: '999px',
                                        background: isRecommended ? 'rgba(6, 214, 160, 0.16)' : 'rgba(255, 255, 255, 0.06)',
                                        color: isRecommended ? 'var(--color-accent-cyan)' : 'var(--color-text-secondary)',
                                    }}>
                                        {plan.badge}
                                    </span>
                                    <code style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{plan.key.toUpperCase()}</code>
                                </div>
                                <h2 style={{ fontSize: '1.3rem', marginBottom: '6px' }}>{plan.name}</h2>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>{plan.priceTwd}</span>
                                    <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>/ {plan.priceUsd}</span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-accent-blue)', marginBottom: '10px' }}>
                                    {plan.periodLabel}{plan.savings ? ` · ${plan.savings}` : ''}
                                </div>
                                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '16px' }}>
                                    {plan.description}
                                </p>
                            </div>
                            <button
                                type="button"
                                className={isRecommended ? 'btn btn-primary' : 'btn btn-secondary'}
                                disabled={Boolean(busyPlan) || isCurrent}
                                onClick={() => handlePurchase(plan.key)}
                                style={{ width: '100%', justifyContent: 'center' }}
                            >
                                <Sparkles size={15} />
                                {isCurrent
                                    ? '目前使用中'
                                    : busyPlan === plan.key
                                        ? '處理中…'
                                        : billingMode === 'native-store'
                                            ? `選擇 ${plan.name}`
                                            : `預覽解鎖 ${plan.name}（免扣款）`}
                            </button>
                        </article>
                    );
                })}
            </section>

            {/* Free vs Pro Matrix */}
            <section className="card" style={{ marginBottom: '28px' }} aria-label="Free 與 Pro 功能對照表">
                <h2 style={{ fontSize: '1.2rem', marginBottom: '14px' }}>Free vs. Pro 完整權益對照</h2>
                <div style={{ overflowX: 'auto' }}>
                    <table className="info-table" style={{ margin: 0 }}>
                        <thead>
                            <tr>
                                <th>功能模組</th>
                                <th>Free 免費版</th>
                                <th>Pro 完整版</th>
                            </tr>
                        </thead>
                        <tbody>
                            {FEATURE_COMPARISON.map(row => (
                                <tr key={row.feature}>
                                    <td><strong>{row.feature}</strong></td>
                                    <td>{row.free}</td>
                                    <td style={{ color: 'var(--color-accent-cyan)', fontWeight: 600 }}>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                            <Check size={14} /> {row.pro}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Store Compliance Disclosures (Apple Guideline 3.1.2 & Google Play) */}
            <section className="card" aria-label="訂閱條款與商店合規揭露">
                <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Info size={18} color="var(--color-accent-blue)" /> 訂閱條款、續訂取消與透明揭露
                </h2>
                <ul style={{ paddingLeft: '20px', color: 'var(--color-text-secondary)', lineHeight: 1.8, fontSize: '0.88rem', marginBottom: '16px' }}>
                    <li><strong>計費與自動續訂</strong>：於正式 App Store / Google Play 上架版本中，訂閱費用將由您的 Apple ID 或 Google Play 帳號扣款；月／年訂閱將於到期前 24 小時自動續訂，您可隨時於系統訂閱設定中取消。</li>
                    <li><strong>恢復購買 (Restore Purchases)</strong>：更換裝置或重新安裝 App 後，點擊本頁上方「恢復購買」即可透過官方商店收據同步既有 Pro 資格，無須重複付費。</li>
                    <li><strong>教學模型邊界聲明</strong>：協議波型、UVM RAL 與 ADV 3.0 Agentic DV 實驗室為離線前端教學模擬模型，不等同商用 EDA 工具（VCS / Verdi / Xcelium）簽核結果。</li>
                    <li><strong>零個人資料追蹤</strong>：本應用無須建立帳號，亦不蒐集廣告識別碼或個人敏感資訊。</li>
                </ul>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.86rem' }}>
                    <Link to="/privacy" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Shield size={14} /> 隱私權政策與資料揭露
                    </Link>
                    <a href={manageUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <ExternalLink size={14} /> 管理 App Store / Google Play 訂閱
                    </a>
                </div>
            </section>
        </div>
    );
}
