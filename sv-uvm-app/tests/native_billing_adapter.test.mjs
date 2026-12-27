import assert from 'node:assert/strict';
import {
    attachForegroundEntitlementSync,
    initializeNativeBilling,
} from '../src/utils/nativeBillingAdapter.js';
import {
    getBillingMode,
    purchasePlan,
    readEntitlement,
    restorePurchases,
    syncEntitlementFromNativeBridge,
} from '../src/utils/entitlements.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
    };
}

// 1. Web browser with no Capacitor plugin stays cleanly in preview-local mode
const webWin = {};
const webInit = initializeNativeBilling({ win: webWin, env: {} });
assert.equal(webInit.attached, false);
assert.equal(getBillingMode(webWin), 'preview-local');

// 2. RevenueCat Capacitor plugin binding on iOS + purchase + restore + expiration downgrade
let activeProduct = null;
let configuredWith = null;
const fakeRcWin = {
    Capacitor: {
        getPlatform: () => 'ios',
        Plugins: {
            Purchases: {
                async configure({ apiKey }) { configuredWith = apiKey; },
                async getCustomerInfo() {
                    return {
                        customerInfo: {
                            entitlements: {
                                active: activeProduct
                                    ? { pro: { productIdentifier: activeProduct, expirationDate: '2027-12-27T00:00:00Z' } }
                                    : {},
                            },
                        },
                    };
                },
                async purchaseStoreProduct({ product }) {
                    activeProduct = product.identifier;
                    return {
                        transaction: { transactionIdentifier: 'rc_txn_999' },
                        customerInfo: {
                            entitlements: {
                                active: { pro: { productIdentifier: activeProduct } },
                            },
                        },
                    };
                },
                async restorePurchases() {
                    return this.getCustomerInfo();
                },
            },
        },
    },
};

const rcStorage = createMemoryStorage();
const rcInit = initializeNativeBilling({
    win: fakeRcWin,
    env: { VITE_RC_IOS_API_KEY: 'appl_test_key_placeholder' },
});
assert.equal(rcInit.attached, true);
assert.equal(rcInit.provider, 'revenuecat');
assert.equal(getBillingMode(fakeRcWin), 'native-store');

const bought = await purchasePlan('yearly', { storage: rcStorage, win: fakeRcWin });
assert.equal(bought.ok, true);
assert.equal(bought.mode, 'native-store');
assert.equal(bought.state.tier, 'pro');
assert.equal(bought.state.planKey, 'yearly');
assert.equal(bought.state.verifiedReceipt, true);
assert.equal(configuredWith, 'appl_test_key_placeholder');

// Restore while active
const restored = await restorePurchases({ storage: rcStorage, win: fakeRcWin });
assert.equal(restored.ok, true);
assert.equal(restored.restored, true);
assert.equal(restored.state.tier, 'pro');

// Simulate subscription expiration/refund -> sync downgrades cleanly back to Free
activeProduct = null;
const syncedAfterExpiry = await syncEntitlementFromNativeBridge({ storage: rcStorage, win: fakeRcWin });
assert.equal(syncedAfterExpiry.ok, true);
assert.equal(syncedAfterExpiry.synced, true);
assert.equal(syncedAfterExpiry.state.tier, 'free');
assert.equal(readEntitlement(rcStorage).tier, 'free');

// 3. Direct native Android Play Billing Capacitor plugin + foreground sync listener
let directTier = 'pro';
const listeners = new Map();
const fakeAndroidWin = {
    Capacitor: {
        getPlatform: () => 'android',
        Plugins: {
            SoCDvBilling: {
                async getEntitlement() {
                    return directTier === 'pro'
                        ? { tier: 'pro', productId: 'com.matthewjhuo.socdv.pro.lifetime' }
                        : { tier: 'free', productId: null };
                },
                async purchase({ productId }) {
                    directTier = 'pro';
                    return { ok: true, productId };
                },
                async restorePurchases() {
                    return this.getEntitlement();
                },
            },
        },
    },
    addEventListener(name, fn) { listeners.set(name, fn); },
    removeEventListener(name) { listeners.delete(name); },
};

const andStorage = createMemoryStorage();
const andInit = initializeNativeBilling({ win: fakeAndroidWin, env: {} });
assert.equal(andInit.attached, true);
assert.equal(andInit.provider, 'google-play-billing');
const cleanup = attachForegroundEntitlementSync({ win: fakeAndroidWin, storage: andStorage });
await new Promise(r => setTimeout(r, 20));
assert.equal(readEntitlement(andStorage).tier, 'pro');
assert.equal(readEntitlement(andStorage).planKey, 'lifetime');
assert.equal(readEntitlement(andStorage).source, 'google-play-billing');

// Trigger resume event after cancellation
directTier = 'free';
listeners.get('resume')?.();
await new Promise(r => setTimeout(r, 20));
assert.equal(readEntitlement(andStorage).tier, 'free');
cleanup();

console.log('Native billing adapter tests passed: RevenueCat iOS, Direct Play Billing Android, foreground sync & expiry downgrade verified.');
