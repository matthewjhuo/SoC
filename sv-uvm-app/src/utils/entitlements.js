// Freemium + In-App Purchase / Subscription Entitlement Engine
// Supports Web/PWA, iOS StoreKit 2 bridge, and Android Google Play Billing bridge.
// Strictly distinguishes verified native store receipts from non-billing local preview mode.

export const ENTITLEMENT_KEY = 'soc_entitlement_state_v1';
export const ENTITLEMENT_EVENT = 'soc-entitlement-changed';

export const FREE_CHAPTER_LIMITS = Object.freeze({
    sv: 12,
    uvm: 10,
    soc: 4,
});

export const FREE_WAVEFORM_LIMIT = 2;
export const FREE_RAL_REGISTER_LIMIT = 1;
export const FREE_MOCK_EXAM_PRESET_IDS = Object.freeze(['soc-focus']);
export const FREE_DV_STUDIO_EVENT_LIMIT = 2;
export const FREE_DV_STUDIO_BUG_LIMIT = 2;
export const FREE_CALCULATOR_TABS = Object.freeze(['async-fifo', 'hs-bw']);
export const FREE_INTERVIEW_TRACKS = Object.freeze(['sv', 'uvm', 'peripheral']);
export const FREE_WHITEBOARD_PRESET_IDS = Object.freeze(['mixed-5', 'sv-5', 'uvm-5', 'full-10', 'ip-protocol-5']);
export const FREE_VPLAN_TEMPLATES = Object.freeze(['axi4-dma', 'spi-qspi-ctrl']);
export const FREE_SVA_PATTERNS = Object.freeze(['valid-ready-stable', 'req-ack-bounded', 'onehot-arbiter']);

export const IAP_PLANS = Object.freeze([
    {
        key: 'monthly',
        productId: 'com.matthewjhuo.socdv.pro.monthly',
        name: 'Pro 月訂閱',
        billingType: 'subscription',
        periodLabel: '每月自動續訂',
        priceTwd: 'NT$120',
        priceUsd: 'US$3.99',
        badge: '彈性方案',
        savings: null,
        description: '適合考前衝刺、短期面試準備與快速體驗全站 275 章與 Pro 實驗室。',
    },
    {
        key: 'yearly',
        productId: 'com.matthewjhuo.socdv.pro.yearly',
        name: 'Pro 年訂閱',
        billingType: 'subscription',
        periodLabel: '每年自動續訂（含 7 天試用規格）',
        priceTwd: 'NT$890',
        priceUsd: 'US$29.99',
        badge: '最推薦 · 省 38%',
        savings: '平均每月僅 NT$74',
        description: '完整學習 SV + UVM + SoC + ADV 3.0 Agentic DV 閉環實戰，涵蓋年度更新。',
    },
    {
        key: 'lifetime',
        productId: 'com.matthewjhuo.socdv.pro.lifetime',
        name: 'Pro 永久買斷',
        billingType: 'non-consumable',
        periodLabel: '一次性購買，無須續訂',
        priceTwd: 'NT$1,690',
        priceUsd: 'US$49.99',
        badge: '一次買斷',
        savings: '永久擁有離線教材與工具',
        description: '一次付費永久解鎖全部 287 章課程、1,530 題測驗、錯題本與 DV Pro 實驗室。',
    },
]);

export const FEATURE_COMPARISON = Object.freeze([
    { feature: 'SystemVerilog 課程與測驗', free: 'Ch 1–12 完整開放', pro: '全部 147 章 · 755 題' },
    { feature: 'UVM 驗證方法論課程', free: 'Ch 1–10 完整開放', pro: '全部 117 章 · 605 題' },
    { feature: 'SoC 系統設計核心課程', free: 'Ch 1–4 完整開放', pro: '全部 11 章 · 110 題' },
    { feature: 'APB-to-SPI 專案 / 速查手冊', free: '完整開放', pro: '完整開放' },
    { feature: '協議波型 & SVA 互動實驗室', free: '前 2 組協定場景', pro: '全部 12 組（含 AXI4 / CDC / I2C / CPU / DDR5 / PCIe）' },
    { feature: 'DV 互動排程引擎與抓蟲工作室', free: '前 2 組事件排程 + UVM 視覺化 + 2 題抓蟲', pro: '全 4 組排程情境 + Objection 故障模擬 + 6 題工業抓蟲' },
    { feature: 'IP Protocol 實戰學院（Peripheral / CPU / High-Speed）', free: '5 大領域代表協議 + 通用 5 步心法', pro: '全部 15 種工業協議（含 CHI / MOESI / USB4 / 100G / UCIe-CXL）' },
    { feature: '晶片工程實戰計算機 & 每日 5 題挑戰 & 術語庫', free: 'FIFO / 高速頻寬計算 + 每日挑戰 + 54 筆雙語術語全開放', pro: '全部 5 大工程計算機（含 UART / DDR 時序 / AXI 4KB 拆包）' },
    { feature: 'UVM RAL 32-bit 暫存器模擬器', free: '第 1 組暫存器（SPI_CTRL）互動體驗', pro: '全部 5 組暫存器（含 W1C/RC/硬體注入）+ 程式碼生成' },
    { feature: 'ADV 3.0 Agentic DV 閉環實驗室', free: 'Stage 1 規格審查體驗', pro: '全 4 階段（Spec / Triage / Waiver / 資格矩陣）' },
    { feature: 'vPlan 驗證計畫與 SVA / Covergroup 產生器', free: 'AXI4-DMA / QSPI 範本 + 3 種 SVA 合成器', pro: '全部 6 大 IP vPlan 範本（含 I3C/PCIe5/DDR5/MOESI）+ 6 種 SVA 合成器' },
    { feature: 'DV 全真模擬考與 6 領域白板面試題庫', free: 'SoC 模擬考 + SV / UVM / Peripheral 面試題庫', pro: '全 4 組計時模擬考 + Interconnect / CPU / High-Speed 高階面試題與全棧白板' },
    { feature: '離線 PWA 快取與 JSON 備份還原', free: '完整開放', pro: '完整開放（零追蹤、本機資料主權）' },
]);

const VALID_PLANS = new Set(IAP_PLANS.map(p => p.key));

export function createDefaultEntitlement() {
    return {
        version: 1,
        tier: 'free',
        planKey: null,
        productId: null,
        source: 'none', // 'none' | 'preview-local' | 'storekit2' | 'google-play-billing' | 'revenuecat' | 'web-checkout'
        verifiedReceipt: false,
        updatedAt: null,
    };
}

export function detectPlatformChannel(win = typeof window !== 'undefined' ? window : undefined) {
    if (!win) return 'web-pwa';
    const capPlatform = win.Capacitor?.getPlatform?.();
    if (capPlatform === 'ios') return 'ios-native';
    if (capPlatform === 'android') return 'android-native';
    const protocol = win.location?.protocol || '';
    if (protocol === 'capacitor:') return 'ios-native';
    return 'web-pwa';
}

export function getNativeBillingBridge(win = typeof window !== 'undefined' ? window : undefined) {
    const bridge = win?.SoCDvBillingBridge;
    if (
        bridge &&
        typeof bridge === 'object' &&
        typeof bridge.purchase === 'function' &&
        typeof bridge.restorePurchases === 'function'
    ) {
        return bridge;
    }
    return null;
}

export function getBillingMode(win = typeof window !== 'undefined' ? window : undefined) {
    return getNativeBillingBridge(win) ? 'native-store' : 'preview-local';
}

export function getSubscriptionManagementUrl(channel = detectPlatformChannel()) {
    if (channel === 'ios-native') return 'https://apps.apple.com/account/subscriptions';
    if (channel === 'android-native') return 'https://play.google.com/store/account/subscriptions';
    return 'https://apps.apple.com/account/subscriptions';
}

function sanitizeEntitlement(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return createDefaultEntitlement();
    const tier = raw.tier === 'pro' ? 'pro' : 'free';
    const planKey = typeof raw.planKey === 'string' && VALID_PLANS.has(raw.planKey) ? raw.planKey : null;
    const matchedPlan = IAP_PLANS.find(p => p.key === planKey) || null;
    const allowedSources = new Set(['none', 'preview-local', 'storekit2', 'google-play-billing', 'revenuecat', 'web-checkout']);
    const source = allowedSources.has(raw.source) ? raw.source : 'none';
    const verifiedReceipt = raw.verifiedReceipt === true && source !== 'preview-local' && source !== 'none';
    return {
        version: 1,
        tier: tier === 'pro' && source !== 'none' ? 'pro' : 'free',
        planKey: tier === 'pro' ? planKey : null,
        productId: tier === 'pro' ? (matchedPlan?.productId || (typeof raw.productId === 'string' ? raw.productId : null)) : null,
        source: tier === 'pro' ? source : 'none',
        verifiedReceipt: tier === 'pro' ? verifiedReceipt : false,
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
    };
}

export function readEntitlement(storage) {
    try {
        const target = storage ?? globalThis.localStorage;
        const raw = target?.getItem?.(ENTITLEMENT_KEY);
        if (!raw) return createDefaultEntitlement();
        return sanitizeEntitlement(JSON.parse(raw));
    } catch {
        return createDefaultEntitlement();
    }
}

export function saveEntitlement(storage, state, win = typeof window !== 'undefined' ? window : undefined) {
    const clean = sanitizeEntitlement(state);
    try {
        const target = storage ?? globalThis.localStorage;
        target?.setItem?.(ENTITLEMENT_KEY, JSON.stringify(clean));
        if (win?.dispatchEvent) win.dispatchEvent(new Event(ENTITLEMENT_EVENT));
        return { saved: true, state: clean };
    } catch {
        return { saved: false, state: clean };
    }
}

export function isProActive(state = readEntitlement()) {
    return state?.tier === 'pro';
}

export function canAccessChapter(courseType, chapterIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    const limit = FREE_CHAPTER_LIMITS[courseType];
    if (typeof limit !== 'number') return true;
    return Number.isInteger(chapterIndex) && chapterIndex >= 0 && chapterIndex < limit;
}

export function canAccessWaveformScenario(scenarioIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return Number.isInteger(scenarioIndex) && scenarioIndex >= 0 && scenarioIndex < FREE_WAVEFORM_LIMIT;
}

export function canAccessAgenticStage(stageIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return stageIndex === 0;
}

export function canAccessRalRegister(regIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return Number.isInteger(regIndex) && regIndex >= 0 && regIndex < FREE_RAL_REGISTER_LIMIT;
}

export function canAccessMockExamPreset(presetId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_MOCK_EXAM_PRESET_IDS.includes(presetId);
}

export function canAccessDvStudioEventScenario(scenarioIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return Number.isInteger(scenarioIndex) && scenarioIndex >= 0 && scenarioIndex < FREE_DV_STUDIO_EVENT_LIMIT;
}

export function canAccessDvStudioBugHunt(bugIndex, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return Number.isInteger(bugIndex) && bugIndex >= 0 && bugIndex < FREE_DV_STUDIO_BUG_LIMIT;
}

export function canAccessIpProtocol(protocol, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return protocol?.tier === 'free';
}

export function canAccessCalculatorTab(tabId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_CALCULATOR_TABS.includes(tabId);
}

export function canAccessInterviewTrack(trackId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_INTERVIEW_TRACKS.includes(trackId);
}

export function canAccessWhiteboardPreset(presetId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_WHITEBOARD_PRESET_IDS.includes(presetId);
}

export function canAccessVplanTemplate(templateId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_VPLAN_TEMPLATES.includes(templateId);
}

export function canAccessSvaPattern(patternId, state = readEntitlement()) {
    if (isProActive(state)) return true;
    return FREE_SVA_PATTERNS.includes(patternId);
}

export function canAccessProFeature(featureKey, state = readEntitlement()) {
    if (isProActive(state)) return true;
    const freeFeatures = new Set(['apb-spi-project', 'cheatsheet', 'privacy', 'mock-exam-quick']);
    return freeFeatures.has(featureKey);
}

export async function purchasePlan(planKey, options = {}) {
    const {
        storage,
        win = typeof window !== 'undefined' ? window : undefined,
        now = new Date().toISOString(),
    } = options;

    const plan = IAP_PLANS.find(p => p.key === planKey);
    if (!plan) {
        return { ok: false, error: `未知的方案代碼：${planKey}`, state: readEntitlement(storage) };
    }

    const bridge = getNativeBillingBridge(win);
    if (bridge) {
        try {
            const res = await bridge.purchase(plan.productId);
            if (!res?.ok) {
                return { ok: false, error: res?.error || '商店交易未完成或已取消。', state: readEntitlement(storage) };
            }
            const next = {
                version: 1,
                tier: 'pro',
                planKey: plan.key,
                productId: plan.productId,
                source: bridge.provider || 'storekit2',
                verifiedReceipt: true,
                updatedAt: now,
            };
            const persisted = saveEntitlement(storage, next, win);
            return {
                ok: true,
                mode: 'native-store',
                message: `已透過商店完成「${plan.name}」訂閱解鎖。`,
                state: persisted.state,
            };
        } catch (err) {
            return { ok: false, error: err?.message || '無法連線至商店計費服務。', state: readEntitlement(storage) };
        }
    }

    // Non-billing preview unlock when running in browser/PWA without an attached store bridge.
    const next = {
        version: 1,
        tier: 'pro',
        planKey: plan.key,
        productId: plan.productId,
        source: 'preview-local',
        verifiedReceipt: false,
        updatedAt: now,
    };
    const persisted = saveEntitlement(storage, next, win);
    return {
        ok: true,
        mode: 'preview-local',
        message: `已啟用「${plan.name}」本機預覽測試模式（未進行真實扣款；正式上架將由 App Store / Google Play 結帳）。`,
        state: persisted.state,
    };
}

export async function restorePurchases(options = {}) {
    const {
        storage,
        win = typeof window !== 'undefined' ? window : undefined,
        now = new Date().toISOString(),
    } = options;

    const bridge = getNativeBillingBridge(win);
    if (bridge) {
        try {
            const res = await bridge.restorePurchases();
            if (res?.tier === 'pro') {
                const matched = IAP_PLANS.find(p => p.productId === res.productId || p.key === res.planKey);
                const persisted = saveEntitlement(storage, {
                    version: 1,
                    tier: 'pro',
                    planKey: matched?.key || 'yearly',
                    productId: matched?.productId || res.productId || null,
                    source: bridge.provider || 'storekit2',
                    verifiedReceipt: true,
                    updatedAt: now,
                }, win);
                return { ok: true, restored: true, mode: 'native-store', message: '已成功恢復您的 Pro 購買資格。', state: persisted.state };
            }
            return { ok: true, restored: false, mode: 'native-store', message: '未在此商店帳號找到有效的 Pro 購買紀錄。', state: readEntitlement(storage) };
        } catch (err) {
            return { ok: false, restored: false, mode: 'native-store', error: err?.message || '恢復購買失敗。', state: readEntitlement(storage) };
        }
    }

    const current = readEntitlement(storage);
    if (current.tier === 'pro') {
        return {
            ok: true,
            restored: true,
            mode: 'preview-local',
            message: '偵測到本機已啟用 Pro 預覽狀態（正式商店版本將向 Apple / Google 核對收據）。',
            state: current,
        };
    }
    return {
        ok: true,
        restored: false,
        mode: 'preview-local',
        message: '目前為瀏覽器預覽環境且無原生商店收據；正式 App 上架後可在此一鍵向 Apple / Google 恢復購買。',
        state: current,
    };
}

export async function syncEntitlementFromNativeBridge(options = {}) {
    const {
        storage,
        win = typeof window !== 'undefined' ? window : undefined,
        now = new Date().toISOString(),
    } = options;

    const bridge = getNativeBillingBridge(win);
    if (!bridge || typeof bridge.getEntitlement !== 'function') {
        return { ok: true, synced: false, mode: getBillingMode(win), state: readEntitlement(storage) };
    }

    try {
        const res = await bridge.getEntitlement();
        if (res?.tier === 'pro') {
            const matched = IAP_PLANS.find(p => p.productId === res.productId || p.key === res.planKey || p.key === res.planId);
            const persisted = saveEntitlement(storage, {
                version: 1,
                tier: 'pro',
                planKey: matched?.key || 'yearly',
                productId: matched?.productId || res.productId || null,
                source: bridge.provider || 'storekit2',
                verifiedReceipt: true,
                updatedAt: now,
            }, win);
            return { ok: true, synced: true, mode: 'native-store', state: persisted.state };
        }
        // Subscription expired, cancelled, or no active entitlement on store account: downgrade cleanly.
        const persisted = saveEntitlement(storage, createDefaultEntitlement(), win);
        return { ok: true, synced: true, mode: 'native-store', state: persisted.state };
    } catch (err) {
        return { ok: false, synced: false, mode: 'native-store', error: err?.message || '同步商店授權狀態失敗。', state: readEntitlement(storage) };
    }
}

export function resetEntitlementToFree(options = {}) {
    const { storage, win = typeof window !== 'undefined' ? window : undefined } = options;
    const persisted = saveEntitlement(storage, createDefaultEntitlement(), win);
    return { ok: persisted.saved, state: persisted.state };
}
