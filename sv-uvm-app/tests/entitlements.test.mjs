import assert from 'node:assert/strict';
import {
    canAccessAgenticStage,
    canAccessChapter,
    canAccessMockExamPreset,
    canAccessProFeature,
    canAccessRalRegister,
    canAccessWaveformScenario,
    createDefaultEntitlement,
    detectPlatformChannel,
    FREE_CHAPTER_LIMITS,
    getBillingMode,
    IAP_PLANS,
    isProActive,
    purchasePlan,
    readEntitlement,
    resetEntitlementToFree,
    restorePurchases,
} from '../src/utils/entitlements.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
    };
}

// 1. Catalog & default Free state
assert.equal(IAP_PLANS.length, 3);
assert.deepEqual(IAP_PLANS.map(p => p.key), ['monthly', 'yearly', 'lifetime']);
const storage = createMemoryStorage();
const initial = readEntitlement(storage);
assert.deepEqual(initial, createDefaultEntitlement());
assert.equal(isProActive(initial), false);

// 2. Free vs Pro gating boundaries
assert.equal(canAccessChapter('sv', 0, initial), true);
assert.equal(canAccessChapter('sv', FREE_CHAPTER_LIMITS.sv - 1, initial), true);
assert.equal(canAccessChapter('sv', FREE_CHAPTER_LIMITS.sv, initial), false);
assert.equal(canAccessChapter('uvm', FREE_CHAPTER_LIMITS.uvm - 1, initial), true);
assert.equal(canAccessChapter('uvm', FREE_CHAPTER_LIMITS.uvm, initial), false);
assert.equal(canAccessChapter('soc', FREE_CHAPTER_LIMITS.soc - 1, initial), true);
assert.equal(canAccessChapter('soc', FREE_CHAPTER_LIMITS.soc, initial), false);

assert.equal(canAccessWaveformScenario(0, initial), true);
assert.equal(canAccessWaveformScenario(1, initial), true);
assert.equal(canAccessWaveformScenario(2, initial), false);
assert.equal(canAccessAgenticStage(0, initial), true);
assert.equal(canAccessAgenticStage(1, initial), false);
assert.equal(canAccessRalRegister(0, initial), true);
assert.equal(canAccessRalRegister(1, initial), false);
assert.equal(canAccessMockExamPreset('soc-focus', initial), true);
assert.equal(canAccessMockExamPreset('dv-full', initial), false);
assert.equal(canAccessProFeature('cheatsheet', initial), true);
assert.equal(canAccessProFeature('ral-lab', initial), false);

// 3. Preview local mode (no store bridge -> never marks verifiedReceipt)
assert.equal(getBillingMode({}), 'preview-local');
const previewPurchase = await purchasePlan('yearly', { storage, win: {} });
assert.equal(previewPurchase.ok, true);
assert.equal(previewPurchase.mode, 'preview-local');
assert.equal(previewPurchase.state.tier, 'pro');
assert.equal(previewPurchase.state.verifiedReceipt, false);
assert.equal(canAccessChapter('sv', 100, previewPurchase.state), true);
assert.equal(canAccessWaveformScenario(7, previewPurchase.state), true);
assert.equal(canAccessAgenticStage(3, previewPurchase.state), true);
assert.equal(canAccessRalRegister(4, previewPurchase.state), true);
assert.equal(canAccessMockExamPreset('dv-full', previewPurchase.state), true);

// 4. Reset back to Free
const resetRes = resetEntitlementToFree({ storage, win: {} });
assert.equal(resetRes.ok, true);
assert.equal(isProActive(readEntitlement(storage)), false);

// 5. Native StoreKit 2 bridge integration contract
const fakeNativeWin = {
    Capacitor: { getPlatform: () => 'ios' },
    SoCDvBillingBridge: {
        provider: 'storekit2',
        async purchase(productId) {
            return { ok: true, productId, transactionId: 'txn_test_001' };
        },
        async restorePurchases() {
            return { tier: 'pro', productId: 'com.matthewjhuo.socdv.pro.lifetime' };
        },
    },
};
assert.equal(detectPlatformChannel(fakeNativeWin), 'ios-native');
assert.equal(getBillingMode(fakeNativeWin), 'native-store');
const nativePurchase = await purchasePlan('monthly', { storage, win: fakeNativeWin });
assert.equal(nativePurchase.ok, true);
assert.equal(nativePurchase.mode, 'native-store');
assert.equal(nativePurchase.state.verifiedReceipt, true);
assert.equal(nativePurchase.state.source, 'storekit2');

const nativeRestore = await restorePurchases({ storage, win: fakeNativeWin });
assert.equal(nativeRestore.ok, true);
assert.equal(nativeRestore.restored, true);
assert.equal(nativeRestore.state.planKey, 'lifetime');
assert.equal(nativeRestore.state.verifiedReceipt, true);

// 6. Reject unknown plan
const badPlan = await purchasePlan('nonexistent', { storage, win: {} });
assert.equal(badPlan.ok, false);

console.log('Entitlements & IAP bridge tests passed: 3 SKUs, Free/Pro boundaries, preview-local vs native-store verified.');
