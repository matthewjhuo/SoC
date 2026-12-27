// Fail-Closed Tier 4 / Tier 5 Physical Device QA & Store Approval Evidence Validator / Recorder.
// Modeled after ADV 3.0 Honest Evidence Governance:
// - Rejects unsigned CI artifacts, debug APKs, PWA-only runs, and preview-local unlocks.
// - Only promotes Tier 4 / Tier 5 in release-qualification.mjs when signed physical device
//   records and verified native store IAP receipts are explicitly documented.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DISALLOWED_BUILD_TOKENS = /(?:unsigned|debug|preview-local|pwa-only|simulator-only)/i;
const SHA_RE = /^[0-9a-f]{7,40}$/i;
const REQUIRED_QA_IDS = ['QA-01', 'QA-02', 'QA-03', 'QA-04', 'QA-05', 'QA-06', 'QA-07'];

function isValidIsoDate(val) {
  return typeof val === 'string' && !Number.isNaN(Date.parse(val));
}

function validatePlatformRecord(record, platformName) {
  const errors = [];
  if (!record || typeof record !== 'object') {
    return [`Missing ${platformName} physical device QA record`];
  }
  if (!record.deviceModel || typeof record.deviceModel !== 'string' || record.deviceModel.trim().length < 3) {
    errors.push(`${platformName}.deviceModel is required`);
  }
  if (!record.osVersion || typeof record.osVersion !== 'string') {
    errors.push(`${platformName}.osVersion is required`);
  }
  if (!record.signedBuildId || typeof record.signedBuildId !== 'string' || DISALLOWED_BUILD_TOKENS.test(record.signedBuildId)) {
    errors.push(`${platformName}.signedBuildId must identify a signed store/TestFlight/AAB build (unsigned/debug/pwa-only rejected)`);
  }
  if (record.iapMode !== 'native-store') {
    errors.push(`${platformName}.iapMode must be "native-store" (preview-local rejected)`);
  }
  if (record.sandboxPurchaseVerified !== true || record.sandboxRestoreVerified !== true) {
    errors.push(`${platformName} must verify both sandboxPurchaseVerified and sandboxRestoreVerified`);
  }
  const checklist = record.qaChecklist || {};
  for (const id of REQUIRED_QA_IDS) {
    if (checklist[id] !== 'PASS') {
      errors.push(`${platformName}.qaChecklist.${id} must be "PASS"`);
    }
  }
  return errors;
}

export function validateDeviceQaEvidence(evidence) {
  const errors = [];
  if (!evidence || typeof evidence !== 'object' || Array.isArray(evidence)) {
    return { valid: false, tier4Qualified: false, tier5Qualified: false, errors: ['Evidence payload must be a JSON object'] };
  }
  if (!SHA_RE.test(String(evidence.commitSha || ''))) {
    errors.push('commitSha must be a 7-40 character git hex SHA');
  }
  if (!evidence.tester || typeof evidence.tester !== 'string' || evidence.tester.trim().length < 2) {
    errors.push('tester name/handle is required');
  }
  if (!isValidIsoDate(evidence.testedAt)) {
    errors.push('testedAt must be a valid ISO-8601 timestamp');
  }

  const iosErrors = validatePlatformRecord(evidence.ios, 'ios');
  const androidErrors = validatePlatformRecord(evidence.android, 'android');
  errors.push(...iosErrors, ...androidErrors);

  const iosSignedPassed = iosErrors.length === 0 && evidence.iosSignedPassed === true;
  const androidSignedPassed = androidErrors.length === 0 && evidence.androidSignedPassed === true;
  const sandboxIapPassed =
    iosSignedPassed &&
    androidSignedPassed &&
    evidence.sandboxIapPassed === true &&
    evidence.ios?.iapMode === 'native-store' &&
    evidence.android?.iapMode === 'native-store';

  const tier4Qualified = errors.length === 0 && iosSignedPassed && androidSignedPassed && sandboxIapPassed;

  const appStoreApproved =
    tier4Qualified &&
    evidence.appStoreApproved === true &&
    typeof evidence.appStoreLiveVersion === 'string' &&
    evidence.appStoreLiveVersion.trim().length > 0;
  const googlePlayApproved =
    tier4Qualified &&
    evidence.googlePlayApproved === true &&
    typeof evidence.googlePlayLiveVersion === 'string' &&
    evidence.googlePlayLiveVersion.trim().length > 0;

  const tier5Qualified = appStoreApproved && googlePlayApproved;

  return {
    valid: errors.length === 0,
    tier4Qualified,
    tier5Qualified,
    iosSignedPassed,
    androidSignedPassed,
    sandboxIapPassed,
    appStoreApproved,
    googlePlayApproved,
    errors,
  };
}

export function createDeviceQaTemplate(commitSha = '00000000') {
  return {
    schemaVersion: 1,
    commitSha,
    tester: 'REPLACE_WITH_OPERATOR_HANDLE',
    testedAt: new Date().toISOString(),
    iosSignedPassed: false,
    androidSignedPassed: false,
    sandboxIapPassed: false,
    appStoreApproved: false,
    googlePlayApproved: false,
    appStoreLiveVersion: '',
    googlePlayLiveVersion: '',
    ios: {
      deviceModel: 'iPhone 15 Pro',
      osVersion: 'iOS 18.x',
      signedBuildId: 'TestFlight-1.1.0-110',
      iapMode: 'native-store',
      sandboxPurchaseVerified: false,
      sandboxRestoreVerified: false,
      qaChecklist: Object.fromEntries(REQUIRED_QA_IDS.map(id => [id, 'NOT_EXECUTED'])),
    },
    android: {
      deviceModel: 'Pixel 8',
      osVersion: 'Android 15',
      signedBuildId: 'PlayInternal-AAB-1.1.0-110',
      iapMode: 'native-store',
      sandboxPurchaseVerified: false,
      sandboxRestoreVerified: false,
      qaChecklist: Object.fromEntries(REQUIRED_QA_IDS.map(id => [id, 'NOT_EXECUTED'])),
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  if (process.argv.includes('--print-template')) {
    console.log(JSON.stringify(createDeviceQaTemplate(), null, 2));
  } else {
    const fileArgIdx = process.argv.indexOf('--validate');
    const targetFile = fileArgIdx >= 0 && process.argv[fileArgIdx + 1]
      ? path.resolve(process.argv[fileArgIdx + 1])
      : path.join(rootDir, 'docs', 'DEVICE_QA_EVIDENCE.json');
    if (!fs.existsSync(targetFile)) {
      console.log(JSON.stringify({ exists: false, tier4Qualified: false, tier5Qualified: false, file: path.relative(rootDir, targetFile) }, null, 2));
    } else {
      const parsed = JSON.parse(fs.readFileSync(targetFile, 'utf8'));
      const res = validateDeviceQaEvidence(parsed);
      console.log(JSON.stringify(res, null, 2));
      if (!res.valid) process.exitCode = 1;
    }
  }
}
