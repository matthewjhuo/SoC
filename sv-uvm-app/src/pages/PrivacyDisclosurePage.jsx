import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Database, Download, Upload, Trash2, ExternalLink, CheckCircle2, AlertTriangle, Crown } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';
import { uvmChapters as getUvmChapters } from '../data/uvmChapters';
import { socChapters as getSocChapters } from '../data/socChapters';
import {
    clearLearningProgress,
    exportLearningProgressJson,
    getQuizMetrics,
    getStudyStreak,
    getWrongQuestionCount,
    importLearningProgressJson,
    PROGRESS_EVENT,
    PROGRESS_KEY,
    readLearningProgress,
} from '../utils/learningProgress';

export default function PrivacyDisclosurePage() {
    const svChapters = getSvChapters();
    const uvmChapters = getUvmChapters();
    const socChapters = getSocChapters();
    const allChapters = [...svChapters, ...uvmChapters, ...socChapters];
    const [progress, setProgress] = useState(() => readLearningProgress());
    const [confirmReset, setConfirmReset] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        const refresh = () => setProgress(readLearningProgress());
        window.addEventListener(PROGRESS_EVENT, refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener(PROGRESS_EVENT, refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    const completedCount = Object.keys(progress.completed || {}).length;
    const metrics = getQuizMetrics(allChapters, progress);
    const wrongCount = getWrongQuestionCount(progress);
    const streak = getStudyStreak(progress);
    const noteCount = Object.keys(progress.notes || {}).length;
    const examCount = (progress.examHistory || []).length;
    const primarySections = allChapters.flatMap(ch => (ch.sections || []).filter(s => s.exampleRole === 'primary'));
    const icarusVerified = primarySections.filter(s => s.simulator !== 'full-systemverilog').length;
    const fullSvUnverified = primarySections.filter(s => s.simulator === 'full-systemverilog').length;

    const handleExport = () => {
        const payload = exportLearningProgressJson();
        const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `soc-dv-learning-progress-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        setStatusMessage('已匯出本機學習與測驗紀錄 JSON 檔案。');
    };

    const handleImportFile = async event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            const text = await file.text();
            if (!window.confirm('還原會取代目前的學習紀錄、筆記和收藏。已備份並確定繼續？')) return;
            const result = importLearningProgressJson(undefined, text);
            if (result.imported) {
                setProgress(result.progress);
                setStatusMessage('已成功還原學習紀錄、測驗分數與錯題本。');
            } else {
                setStatusMessage(`匯入失敗：${result.error}`);
            }
        } catch {
            setStatusMessage('無法讀取所選檔案，請確認檔案為有效 JSON 備份。');
        }
    };

    const handleClear = () => {
        const result = clearLearningProgress();
        setProgress(result.progress);
        setConfirmReset(false);
        setStatusMessage(result.cleared ? '已清除學習紀錄。職涯管理資料仍保留。' : '無法存取瀏覽器儲存空間，請手動清除網站資料。');
    };

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '880px', margin: '0 auto' }}>
            <div className="chapter-tag sv" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={14} /> 隱私權、資料揭露與本機資料管理
            </div>
            <h1 style={{ marginBottom: '12px' }}>隱私政策與平台透明揭露</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px', lineHeight: 1.7 }}>
                本頁如實說明 SoC &amp; SystemVerilog / UVM 互動式學習平台的資料儲存方式、隱私邊界、範例模擬驗證狀態及聯絡管道。
            </p>

            <section className="card" style={{ marginBottom: '20px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Shield size={18} color="var(--color-accent-cyan)" /> 1. 隱私權與零追蹤聲明
                </h2>
                <ul style={{ paddingLeft: '20px', lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
                    <li><strong>不收集個人識別資料</strong>：本平台無需註冊、無需登入帳號，也不會向伺服器上傳姓名、電子郵件或裝置識別碼。</li>
                    <li><strong>無第三方廣告與行為追蹤 SDK</strong>：公開靜態網站與離線 PWA 模式不包含廣告追蹤碼或使用者跨站追蹤。</li>
                    <li><strong>外部資源說明</strong>：介面使用裝置字型；首次下載離線快取完成後，教材、Mermaid 圖表引擎與測驗皆可離線運作。</li>
                </ul>
            </section>

            <section className="card" style={{ marginBottom: '20px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Database size={18} color="var(--color-accent-blue)" /> 2. 本機資料儲存與學習成績揭露
                </h2>
                <ul style={{ paddingLeft: '20px', lineHeight: 1.8, color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                    <li><strong>僅存於此裝置瀏覽器</strong>：所有章節「已閱讀」標記、測驗分數、個人錯題本、書籤收藏、<strong>各章個人工程筆記</strong>、<strong>全真模擬考紀錄</strong>與<strong>白板面試自評紀錄</strong>均僅保存在本機瀏覽器的 <code>localStorage</code>（鍵名：<code>{PROGRESS_KEY}</code>）。</li>
                    <li><strong>無跨裝置雲端同步</strong>：更換裝置、使用無痕視窗或清除瀏覽器網站資料皆會遺失進度；如需留存請使用下方匯出按鈕備份（JSON 備份涵蓋上述全部資料）。</li>
                    <li><strong>職涯管理資料另存</strong>：職缺、面試準備和升遷資料存於 soc_career_manager_v1。下方備份、還原及清除僅適用學習紀錄；職涯資料請到職涯管理站另行匯出或清除。</li>
                    <li><strong>閱讀與測驗分離計算</strong>：「標記為已閱讀」僅供自我閱讀追蹤，不代表能力認證；測驗前後對比僅比較已作答章節的首次與最近一次成績。</li>
                </ul>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '12px',
                    padding: '14px',
                    borderRadius: '10px',
                    background: 'var(--color-bg-tertiary)',
                    border: '1px solid var(--color-border)',
                    marginBottom: '16px',
                }}>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>已標記閱讀</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{completedCount} / {allChapters.length}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>已作答章節</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.attempted} / {allChapters.length}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>首次 / 最近平均</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.first === null ? '—' : `${metrics.first}%`} / {metrics.latest === null ? '—' : `${metrics.latest}%`}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>連續學習 / 錯題</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{streak.currentStreak} 天 · {wrongCount} 題</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>模擬考 / 章節筆記</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{examCount} 次 · {noteCount} 篇</div>
                    </div>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    style={{ display: 'none' }}
                    onChange={handleImportFile}
                />
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button type="button" className="btn btn-secondary" onClick={handleExport} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Download size={15} /> 匯出本機學習紀錄 (.json)
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Upload size={15} /> 匯入還原備份 (.json)
                    </button>
                    {!confirmReset ? (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setConfirmReset(true)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#fca5a5' }}
                        >
                            <Trash2 size={15} /> 清除學習紀錄
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleClear}
                                style={{ background: '#dc2626', color: '#fff', borderColor: 'transparent' }}
                            >
                                確認清除學習紀錄（含筆記與收藏）
                            </button>
                            <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
                                取消
                            </button>
                        </>
                    )}
                </div>
                {statusMessage && (
                    <p role="status" style={{ marginTop: '12px', color: 'var(--color-accent-cyan)', fontSize: '0.9rem' }}>
                        {statusMessage}
                    </p>
                )}
            </section>

            <section className="card" style={{ marginBottom: '20px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <CheckCircle2 size={18} color="var(--color-accent-purple)" /> 3. 範例模擬實證與公開版本範圍揭露
                </h2>
                <ul style={{ paddingLeft: '20px', lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
                    <li><strong>已實際回歸測試之主範例</strong>：{icarusVerified} 個主範例已於自動化流程中透過 Icarus Verilog（<code>iverilog -g2012</code> / <code>vvp</code>）執行並通過自檢。</li>
                    <li><strong>需完整 SystemVerilog / UVM 模擬器之主範例</strong>：{fullSvUnverified} 個主範例涉及 UVM 類別庫、SVA、Covergroup、CRV 或 DPI-C，公開環境未內建商用模擬器，頁面均如實標示為「尚未於此環境實際模擬」。</li>
                    <li><strong>公開版與本機版差異</strong>：公開網頁版與離線 PWA 僅提供程式碼閱讀、圖表檢視與測驗作答；若需在本機執行 Verilog 編譯或 GTKWave 波形檢視，需下載專案於本機開發環境操作。</li>
                </ul>
            </section>

            <section className="card" style={{ marginBottom: '20px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Crown size={18} color="var(--color-accent-yellow)" /> 4. Freemium 訂閱與應用內購（IAP）揭露
                </h2>
                <ul style={{ paddingLeft: '20px', lineHeight: 1.8, color: 'var(--color-text-secondary)', marginBottom: '12px' }}>
                    <li><strong>不接觸信用卡資料</strong>：正式上架 App Store / Google Play 後，所有訂閱與永久買斷交易皆由 Apple StoreKit 2 或 Google Play Billing 處理，本應用不蒐集亦不儲存任何付款卡號。</li>
                    <li><strong>裝置本機授權狀態</strong>：僅於本機 <code>localStorage</code>（鍵名：<code>soc_entitlement_state_v1</code>）快取授權等級，並提供一鍵「恢復購買 (Restore Purchases)」機制。</li>
                    <li><strong>預覽模式透明標示</strong>：於未串接原生商店計費外掛的 Web / 開發環境中，Pro 預覽解鎖僅為免扣款測試模式，不會產生任何費用。</li>
                </ul>
                <Link to="/pro" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Crown size={14} /> 查看 Pro 方案與恢復購買
                </Link>
            </section>

            <section className="card">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <AlertTriangle size={18} color="var(--color-accent-yellow)" /> 5. 技術支援、錯誤回報與聯絡方式
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '12px' }}>
                    如發現教材內容勘誤、程式碼疑問、無障礙操作問題或權利相關反映，請透過 GitHub 專案頁面的 Issues 與維護者聯繫：
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <a
                        href="https://github.com/matthewjhuo/SoC/issues"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                    >
                        GitHub Issues 回報與支援 <ExternalLink size={14} />
                    </a>
                    <a
                        href="https://github.com/matthewjhuo/SoC"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
                    >
                        檢視開源專案倉庫 <ExternalLink size={14} />
                    </a>
                </div>
            </section>
        </div>
    );
}
