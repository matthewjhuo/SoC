// Native iOS StoreKit 2 / Android Google Play Billing Bridge Adapter for Capacitor 7.
// Automatically binds window.SoCDvBillingBridge when a supported native Capacitor billing
// plugin (RevenueCat Purchases or custom SoCDvBilling plugin) is installed.
// Remains a strict no-op in Web/PWA preview environments with zero network calls.
import {
    detectPlatformChannel,
    getNativeBillingBridge,
    IAP_PLANS,
    syncEntitlementFromNativeBridge,
} from './entitlements.js';

const PRO_ENTITLEMENT_ID = 'pro';

function extractRevenueCatEntitlement(customerInfo) {
    const active = customerInfo?.entitlements?.active || {};
    const proEntry = active[PRO_ENTITLEMENT_ID] || Object.values(active)[0] || null;
    if (!proEntry) {
        return { tier: 'free', planKey: null, productId: null, status: 'none', expiresAt: null };
    }
    const productId = proEntry.productIdentifier || proEntry.productId || null;
    const matched = IAP_PLANS.find(p => p.productId === productId);
    return {
        tier: 'pro',
        planKey: matched?.key || 'yearly',
        productId,
        status: 'active',
        expiresAt: proEntry.expirationDate || null,
    };
}

export function createRevenueCatBridge(purchasesPlugin, options = {}) {
    const { apiKey, platform = 'ios-native' } = options;
    let configured = false;

    const ensureConfigured = async () => {
        if (configured) return;
        if (typeof purchasesPlugin.configure === 'function') {
            if (!apiKey) {
                throw new Error('RevenueCat API key not configured in build environment.');
            }
            await purchasesPlugin.configure({ apiKey });
        }
        configured = true;
    };

    return {
        provider: 'revenuecat',
        async getEntitlement() {
            await ensureConfigured();
            const res = await purchasesPlugin.getCustomerInfo();
            return extractRevenueCatEntitlement(res?.customerInfo || res);
        },
        async purchase(productId) {
            await ensureConfigured();
            const res = await purchasesPlugin.purchaseStoreProduct({ product: { identifier: productId } });
            const info = extractRevenueCatEntitlement(res?.customerInfo || res);
            if (info.tier !== 'pro') {
                return { ok: false, error: '商店交易未啟用 Pro 權限。' };
            }
            return {
                ok: true,
                productId: info.productId || productId,
                transactionId: res?.transaction?.transactionIdentifier || null,
            };
        },
        async restorePurchases() {
            await ensureConfigured();
            const res = await purchasesPlugin.restorePurchases();
            return extractRevenueCatEntitlement(res?.customerInfo || res);
        },
        getManagementUrl() {
            return platform === 'android-native'
                ? 'https://play.google.com/store/account/subscriptions'
                : 'https://apps.apple.com/account/subscriptions';
        },
    };
}

export function createDirectCapacitorBillingBridge(plugin, platform = 'ios-native') {
    const provider = platform === 'android-native' ? 'google-play-billing' : 'storekit2';
    return {
        provider,
        async getEntitlement() {
            return plugin.getEntitlement();
        },
        async purchase(productId) {
            return plugin.purchase({ productId });
        },
        async restorePurchases() {
            return plugin.restorePurchases();
        },
        getManagementUrl() {
            return platform === 'android-native'
                ? 'https://play.google.com/store/account/subscriptions'
                : 'https://apps.apple.com/account/subscriptions';
        },
    };
}

export function initializeNativeBilling(options = {}) {
    const {
        win = typeof window !== 'undefined' ? window : undefined,
        env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {},
    } = options;

    if (!win) return { attached: false, provider: null, mode: 'preview-local' };
    const existing = getNativeBillingBridge(win);
    if (existing) {
        return { attached: true, provider: existing.provider || 'custom', mode: 'native-store' };
    }

    const channel = detectPlatformChannel(win);
    const plugins = win.Capacitor?.Plugins || {};

    if (plugins.SoCDvBilling && typeof plugins.SoCDvBilling.purchase === 'function') {
        win.SoCDvBillingBridge = createDirectCapacitorBillingBridge(plugins.SoCDvBilling, channel);
        return { attached: true, provider: win.SoCDvBillingBridge.provider, mode: 'native-store' };
    }

    if (plugins.Purchases && typeof plugins.Purchases.purchaseStoreProduct === 'function') {
        const apiKey = channel === 'android-native'
            ? env.VITE_RC_ANDROID_API_KEY
            : env.VITE_RC_IOS_API_KEY;
        if (apiKey) {
            win.SoCDvBillingBridge = createRevenueCatBridge(plugins.Purchases, { apiKey, platform: channel });
            return { attached: true, provider: 'revenuecat', mode: 'native-store' };
        }
    }

    return { attached: false, provider: null, mode: 'preview-local' };
}

export function attachForegroundEntitlementSync(options = {}) {
    const {
        win = typeof window !== 'undefined' ? window : undefined,
        doc = typeof document !== 'undefined' ? document : undefined,
        storage,
    } = options;

    if (!win) return () => {};
    const sync = () => {
        if (getNativeBillingBridge(win)) {
            syncEntitlementFromNativeBridge({ storage, win }).catch(() => {});
        }
    };

    const onVisibilityChange = () => {
        if (!doc || doc.visibilityState === 'visible') sync();
    };
    const onResume = () => sync();

    sync();
    doc?.addEventListener?.('visibilitychange', onVisibilityChange);
    win.addEventListener?.('resume', onResume);

    return () => {
        doc?.removeEventListener?.('visibilitychange', onVisibilityChange);
        win.removeEventListener?.('resume', onResume);
    };
}
