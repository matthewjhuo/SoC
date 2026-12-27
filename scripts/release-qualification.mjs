// 5-Tier Commercial Release Qualification Matrix Generator (modeled after ADV 3.0).
// Enforces honest evidence governance: Tiers 4 and 5 remain NOT_EXECUTED unless
// independently verified evidence records are provided.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { auditRepoHygiene } from './audit-repo-hygiene.mjs';
import { buildBundleManifest } from './export-commercial-bundle.mjs';
import { validateDeviceQaEvidence } from './record-device-qa.mjs';

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function getGitSha(rootDir) {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: rootDir, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

export function buildQualificationMatrix(rootDir, options = {}) {
  const sha = getGitSha(rootDir);
  const generatedAt = new Date().toISOString();

  const rightsAudit = readJsonIfExists(path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json'));
  const codeAudit = readJsonIfExists(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'));
  const e2eEvidence = readJsonIfExists(path.join(rootDir, '.tmp', 'e2e-report.json'));
  const screenshotEvidence = readJsonIfExists(path.join(rootDir, 'store-screenshots', 'SCREENSHOTS_MANIFEST.json'));
  const deviceQaEvidence = readJsonIfExists(path.join(rootDir, 'docs', 'DEVICE_QA_EVIDENCE.json'));

  const hygiene = auditRepoHygiene(rootDir);
  const bundle = buildBundleManifest(rootDir);

  const approvedChapters = rightsAudit?.records?.filter(r => r.editorialReview === 'approved' && r.rightsReview === 'approved').length ?? 0;
  const totalAuditedChapters = rightsAudit?.records?.length ?? 0;
  const icarusVerified = codeAudit?.blocks?.filter(b => b.verificationStatus === 'icarus-regression-verified').length ?? 0;
  const totalCodeBlocks = codeAudit?.blocks?.length ?? 0;
  const unverifiedCodeBlocks = Math.max(0, totalCodeBlocks - icarusVerified);

  const tier1Passed = options.tier1Passed === true;
  const tier2Passed = Boolean(e2eEvidence?.passed && e2eEvidence.failed === 0 && e2eEvidence.total > 0);
  const tier3Passed = Boolean(hygiene.passed && bundle.fileCount >= 80 && approvedChapters === totalAuditedChapters && totalAuditedChapters > 0);

  const deviceQaValidation = deviceQaEvidence ? validateDeviceQaEvidence(deviceQaEvidence) : null;
  const tier4Passed = Boolean(deviceQaValidation?.tier4Qualified);
  const tier5Passed = Boolean(deviceQaValidation?.tier5Qualified);

  let classification = 'DEVELOPMENT BUILD';
  if (tier1Passed && tier2Passed && tier3Passed && tier4Passed && tier5Passed) {
    classification = 'STORE PRODUCTION QUALIFIED';
  } else if (tier1Passed && tier2Passed && tier3Passed && tier4Passed) {
    classification = 'STORE SUBMISSION READY';
  } else if (tier1Passed && tier2Passed && tier3Passed) {
    classification = 'COMMERCIAL RELEASE CANDIDATE';
  } else if (tier1Passed && tier3Passed) {
    classification = 'TIER-1/3 VERIFIED CANDIDATE (PENDING E2E)';
  }

  const tiers = [
    {
      tier: 'Tier 1',
      scope: 'Deterministic unit tests, 13,769 curriculum checks, entitlement & rights sign-off gate',
      status: tier1Passed ? 'PASSED' : 'NOT_VERIFIED_IN_THIS_RUN',
      evidence: `Rights sign-off: ${approvedChapters}/${totalAuditedChapters} approved; Code blocks: ${icarusVerified}/${totalCodeBlocks} Icarus-verified (${unverifiedCodeBlocks} explicitly marked unverified).`,
      dependency: 'Offline Node.js runtime',
    },
    {
      tier: 'Tier 2',
      scope: 'Real-browser E2E regression (Desktop + Mobile 393x852, Paywall, Agentic DV Lab, Mermaid, Theme)',
      status: e2eEvidence ? (tier2Passed ? 'PASSED' : 'FAILED') : 'NOT_EXECUTED',
      evidence: e2eEvidence
        ? `${e2eEvidence.passedCount}/${e2eEvidence.total} E2E checks passed via ${e2eEvidence.browser || 'Chromium'} (${e2eEvidence.checkedAt}).${screenshotEvidence ? ` Real store screenshots: ${screenshotEvidence.screenshots?.length || 0} PNGs with SHA-256.` : ''}`
        : 'Run `cd sv-uvm-app && npm run test:e2e` to generate `.tmp/e2e-report.json`.',
      dependency: 'Local Chromium/Chrome/Edge or CI Playwright browser',
    },
    {
      tier: 'Tier 3',
      scope: 'Commercial clean-room bundle allowlist, zero-path/zero-secret/zero-CDN hygiene audit',
      status: tier3Passed ? 'PASSED' : 'FAILED',
      evidence: `Hygiene violations: ${hygiene.violationCount}; Clean-room allowlist: ${bundle.fileCount} files (${(bundle.totalBytes / 1024 / 1024).toFixed(2)} MB), 0 PDFs/third-party models.`,
      dependency: 'Git tracked workspace & clean-room allowlist',
    },
    {
      tier: 'Tier 4',
      scope: 'Signed iOS (TestFlight/Xcode) & Android (signed AAB/APK) physical device QA + Sandbox IAP purchase/restore',
      status: tier4Passed ? 'PASSED' : 'NOT_EXECUTED',
      evidence: tier4Passed
        ? 'Verified physical device QA & sandbox IAP records archived in docs/DEVICE_QA_EVIDENCE.json.'
        : 'Unsigned CI artifacts do not qualify. Requires Apple Developer signing, Android Upload Keystore, physical iPhone/Android QA, and StoreKit 2 / Play Billing sandbox receipts.',
      dependency: 'Apple Developer Program, Google Play Console, physical iOS & Android devices',
    },
    {
      tier: 'Tier 5',
      scope: 'App Store Connect & Google Play Console production review approval & live release',
      status: tier5Passed ? 'PASSED' : 'NOT_EXECUTED',
      evidence: tier5Passed
        ? 'Both Apple App Store and Google Play production builds approved.'
        : 'Pending store metadata submission, privacy nutrition labels, IAP SKU review, and human store review approval.',
      dependency: 'App Store Connect & Google Play Console production approval',
    },
  ];

  return {
    product: 'SoC DV — SV & UVM 驗證實戰 (com.matthewjhuo.socdv)',
    commitSha: sha,
    generatedAt,
    classification,
    storeProductionQualified: tier5Passed,
    tiers,
  };
}

export function renderQualificationMarkdown(matrix) {
  const rows = matrix.tiers
    .map(t => `| **${t.tier}** | ${t.scope} | **${t.status}** | ${t.evidence} | ${t.dependency} |`)
    .join('\n');

  return `# SoC DV Commercial Release Qualification Matrix

Generated by \`scripts/release-qualification.mjs\` (modeled after ADV 3.0 5-Tier Qualification Governance).

## Release Classification

- **Product**: ${matrix.product}
- **Commit SHA**: \`${matrix.commitSha}\`
- **Generated At**: \`${matrix.generatedAt}\`
- **Current Classification**: **\`${matrix.classification}\`**
- **Store Production Qualified**: **\`${matrix.storeProductionQualified}\`**

## Five Independent Qualification Tiers

| Tier | Validation Scope | Status | Observed Evidence | Required Dependency |
| :---: | :--- | :---: | :--- | :--- |
${rows}

## Qualification Policy

Passing Tiers 1–3 establishes **\`COMMERCIAL RELEASE CANDIDATE\`** only. **\`STORE PRODUCTION QUALIFIED\`** strictly requires independently documented Tier 4 (signed physical device QA + sandbox IAP purchase/restore) and Tier 5 (Apple App Store & Google Play approval) evidence without substituting PWA previews, unsigned CI builds, or local preview unlocks.
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const tier1Passed = process.argv.includes('--tier1-passed');
  const writeMd = !process.argv.includes('--no-write');
  const matrix = buildQualificationMatrix(rootDir, { tier1Passed });
  if (writeMd) {
    fs.mkdirSync(path.join(rootDir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(rootDir, 'docs', 'RELEASE_QUALIFICATION_MATRIX.md'), renderQualificationMarkdown(matrix), 'utf8');
  }
  console.log(JSON.stringify(matrix, null, 2));
}
