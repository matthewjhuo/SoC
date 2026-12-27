import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IAP_PLANS } from '../src/utils/entitlements.js';
import { createDeviceQaTemplate, validateDeviceQaEvidence } from '../../scripts/record-device-qa.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const appDir = path.join(rootDir, 'sv-uvm-app');

// 1. Validate Apple mandatory PrivacyInfo.xcprivacy
const privacyManifestPath = path.join(appDir, 'ios-config', 'PrivacyInfo.xcprivacy');
assert.ok(fs.existsSync(privacyManifestPath), 'PrivacyInfo.xcprivacy must exist');
const privacyXml = fs.readFileSync(privacyManifestPath, 'utf8');
assert.ok(privacyXml.includes('<key>NSPrivacyTracking</key>'));
assert.ok(privacyXml.includes('<false/>'));
assert.ok(privacyXml.includes('<key>NSPrivacyCollectedDataTypes</key>'));
assert.ok(privacyXml.includes('NSPrivacyAccessedAPICategoryUserDefaults'));

// 2. Validate Xcode StoreKit 2 configuration matches canonical entitlements SKUs
const storekitPath = path.join(appDir, 'ios-config', 'SoCDv.storekit');
const storekit = JSON.parse(fs.readFileSync(storekitPath, 'utf8'));
const storekitIds = new Set([
  ...(storekit.products || []).map(p => p.productID),
  ...(storekit.subscriptionGroups || []).flatMap(g => (g.subscriptions || []).map(s => s.productID)),
]);
for (const plan of IAP_PLANS) {
  assert.ok(storekitIds.has(plan.productId), `SoCDv.storekit missing productID: ${plan.productId}`);
}

// 3. Validate bilingual store metadata limits & SKU consistency
const metaPath = path.join(rootDir, 'docs', 'store-metadata', 'STORE_LISTING_METADATA.json');
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
assert.equal(meta.bundleId, 'com.matthewjhuo.socdv');
assert.equal(meta.privacyDeclarations.iosDataNotCollected, true);
assert.equal(meta.privacyDeclarations.iosTrackingEnabled, false);
assert.equal(meta.privacyDeclarations.androidNoDataCollected, true);
assert.deepEqual(
  meta.inAppProducts.map(p => p.productId),
  IAP_PLANS.map(p => p.productId),
);
for (const [locale, loc] of Object.entries(meta.locales)) {
  assert.ok(loc.appName.length <= 30, `${locale} appName exceeds 30 chars (${loc.appName.length})`);
  assert.ok(loc.iosSubtitle.length <= 30, `${locale} iosSubtitle exceeds 30 chars (${loc.iosSubtitle.length})`);
  assert.ok(loc.androidShortDescription.length <= 80, `${locale} androidShortDescription exceeds 80 chars (${loc.androidShortDescription.length})`);
  assert.ok(loc.iosKeywords.length <= 100, `${locale} iosKeywords exceeds 100 chars (${loc.iosKeywords.length})`);
}

// 4. Validate fail-closed Tier 4/5 physical device QA evidence gate
const blankTemplate = createDeviceQaTemplate('b8e4c848');
const blankResult = validateDeviceQaEvidence(blankTemplate);
assert.equal(blankResult.tier4Qualified, false);
assert.equal(blankResult.tier5Qualified, false);

// Reject unsigned CI / preview-local forgery attempt
const forged = createDeviceQaTemplate('b8e4c848');
forged.tester = 'matthewjhuo';
forged.iosSignedPassed = true;
forged.androidSignedPassed = true;
forged.sandboxIapPassed = true;
forged.ios.signedBuildId = 'unsigned-ci-ipa';
forged.ios.iapMode = 'preview-local';
forged.ios.sandboxPurchaseVerified = true;
forged.ios.sandboxRestoreVerified = true;
for (const k of Object.keys(forged.ios.qaChecklist)) forged.ios.qaChecklist[k] = 'PASS';
forged.android.sandboxPurchaseVerified = true;
forged.android.sandboxRestoreVerified = true;
for (const k of Object.keys(forged.android.qaChecklist)) forged.android.qaChecklist[k] = 'PASS';
const forgedResult = validateDeviceQaEvidence(forged);
assert.equal(forgedResult.tier4Qualified, false, 'Unsigned / preview-local evidence must be rejected');

// Accept complete signed evidence for Tier 4 (while keeping Tier 5 false until store approved)
const validTier4 = structuredClone(forged);
validTier4.ios.signedBuildId = 'TestFlight-1.1.0-110';
validTier4.ios.iapMode = 'native-store';
const tier4Result = validateDeviceQaEvidence(validTier4);
assert.equal(tier4Result.valid, true);
assert.equal(tier4Result.tier4Qualified, true);
assert.equal(tier4Result.tier5Qualified, false);

// Accept Tier 5 only when both stores approved with live versions
const validTier5 = structuredClone(validTier4);
validTier5.appStoreApproved = true;
validTier5.appStoreLiveVersion = '1.1.0';
validTier5.googlePlayApproved = true;
validTier5.googlePlayLiveVersion = '1.1.0';
const tier5Result = validateDeviceQaEvidence(validTier5);
assert.equal(tier5Result.tier5Qualified, true);

console.log('Store readiness tests passed: PrivacyInfo.xcprivacy, StoreKit 2 config, bilingual listing limits, and fail-closed Tier 4/5 QA gate verified.');
