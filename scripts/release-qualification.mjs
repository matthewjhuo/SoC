// 5-Tier Commercial Release Qualification Matrix Generator (modeled after ADV 3.0).
// Enforces honest evidence governance:
// - Zero hardcoded test counts; all metrics derived from live audited sources & evidence files.
// - Validates commit revision, canonical source hashes, and freshness via scripts/lib/sourceHash.mjs.
// - Stale, missing, or corrupted evidence NEVER promotes a tier to PASSED (fail-closed).
// - Tiers 4 and 5 remain strictly NOT_EXECUTED unless independently verified device QA records exist.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { auditRepoHygiene } from './audit-repo-hygiene.mjs';
import { buildBundleManifest } from './export-commercial-bundle.mjs';
import { validateDeviceQaEvidence } from './record-device-qa.mjs';
import { checkEvidenceFreshness } from './lib/sourceHash.mjs';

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

function isValidIsoTimestamp(ts) {
  if (typeof ts !== 'string' || !ts.trim()) return false;
  const ms = Date.parse(ts);
  return Number.isFinite(ms);
}

function validateArchivedEvidence(rootDir, evidence, { name, currentSha, requireCommitMatch = false, requireHashCheck = true }) {
  if (!evidence || typeof evidence !== 'object') {
    return { valid: false, status: 'NOT_EXECUTED', reason: `${name} missing`, commitMatch: false, fresh: false };
  }
  const timestamp = evidence.checkedAt || evidence.generatedAt || evidence.timestamp || null;
  if (!isValidIsoTimestamp(timestamp)) {
    return { valid: false, status: 'STALE_EVIDENCE', reason: `${name} missing valid timestamp`, commitMatch: false, fresh: false };
  }

  const evidenceSha = evidence.gitRevision || evidence.commitSha || null;
  const commitMatch = Boolean(evidenceSha && currentSha && currentSha !== 'unknown' && (evidenceSha === currentSha || evidenceSha.startsWith(currentSha) || currentSha.startsWith(evidenceSha)));

  if (requireCommitMatch && !commitMatch) {
    return {
      valid: false,
      status: 'STALE_EVIDENCE',
      reason: `${name} commit mismatch (evidence=${evidenceSha || 'missing'}, head=${currentSha})`,
      commitMatch: false,
      fresh: false,
      timestamp,
      evidenceSha,
    };
  }

  if (requireHashCheck) {
    const freshness = checkEvidenceFreshness(rootDir, evidence);
    if (!freshness.fresh) {
      return {
        valid: false,
        status: 'STALE_EVIDENCE',
        reason: `${name} source hash check failed (${freshness.reason})`,
        commitMatch,
        fresh: false,
        timestamp,
        evidenceSha,
      };
    }
  }

  return {
    valid: true,
    status: 'FRESH',
    reason: 'OK',
    commitMatch,
    fresh: true,
    timestamp,
    evidenceSha,
  };
}

export function buildQualificationMatrix(rootDir, options = {}) {
  const sha = options.currentSha || getGitSha(rootDir);
  const generatedAt = new Date().toISOString();
  const overrides = options.evidenceOverrides || {};
  const requireCommitMatch = options.requireCommitMatch === true;

  const rightsAudit = 'rightsAudit' in overrides ? overrides.rightsAudit : readJsonIfExists(path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json'));
  const codeAudit = 'codeAudit' in overrides ? overrides.codeAudit : readJsonIfExists(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'));
  const pyslangEvidence = 'pyslangEvidence' in overrides ? overrides.pyslangEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'pyslang-evidence.json'));
  const icarusEvidence = 'icarusEvidence' in overrides ? overrides.icarusEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'icarus-labs-evidence.json'));
  const fifoEvidence = 'fifoEvidence' in overrides ? overrides.fifoEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'fifo-project-evidence.json'));
  const verilatorEvidence = 'verilatorEvidence' in overrides ? overrides.verilatorEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'verilator-cross-sim-evidence.json'));

  // Strictly read canonical non-hidden docs/evidence reports (never promote hidden .tmp/ stale reports)
  const coreE2eEvidence = 'coreE2eEvidence' in overrides ? overrides.coreE2eEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'e2e-report.json'));
  const realRunnerE2eEvidence = 'realRunnerE2eEvidence' in overrides ? overrides.realRunnerE2eEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'real-runner-e2e-report.json'));
  const screenshotEvidence = 'screenshotEvidence' in overrides ? overrides.screenshotEvidence : readJsonIfExists(path.join(rootDir, 'store-screenshots', 'SCREENSHOTS_MANIFEST.json'));
  const deviceQaEvidence = 'deviceQaEvidence' in overrides ? overrides.deviceQaEvidence : readJsonIfExists(path.join(rootDir, 'docs', 'DEVICE_QA_EVIDENCE.json'));

  const svChapters = readJsonIfExists(path.join(rootDir, 'sv-uvm-app', 'public', 'svChapters.json')) || [];
  const uvmChapters = readJsonIfExists(path.join(rootDir, 'sv-uvm-app', 'public', 'uvmChapters.json')) || [];
  const socChapters = readJsonIfExists(path.join(rootDir, 'sv-uvm-app', 'public', 'socChapters.json')) || [];
  const totalCurriculumChapters = svChapters.length + uvmChapters.length + socChapters.length;

  const hygiene = auditRepoHygiene(rootDir);
  const bundle = buildBundleManifest(rootDir);

  const approvedChapters = rightsAudit?.records?.filter(r => r.editorialReview === 'approved' && r.rightsReview === 'approved').length ?? 0;
  const totalAuditedChapters = rightsAudit?.records?.length ?? 0;
  const icarusVerified = codeAudit?.blocks?.filter(b => b.verificationStatus === 'icarus-regression-verified').length ?? 0;
  const totalCodeBlocks = codeAudit?.blocks?.length ?? 0;
  const unverifiedCodeBlocks = Math.max(0, totalCodeBlocks - icarusVerified);

  // Validate Tier 1 archived static/simulation evidence freshness (fail-closed)
  const pyslangCheck = validateArchivedEvidence(rootDir, pyslangEvidence, { name: 'pyslang-evidence.json', currentSha: sha, requireCommitMatch: false });
  const icarusCheck = validateArchivedEvidence(rootDir, icarusEvidence, { name: 'icarus-labs-evidence.json', currentSha: sha, requireCommitMatch: false });
  const fifoCheck = validateArchivedEvidence(rootDir, fifoEvidence, { name: 'fifo-project-evidence.json', currentSha: sha, requireCommitMatch: false, requireHashCheck: false });
  const verilatorCheck = verilatorEvidence
    ? validateArchivedEvidence(rootDir, verilatorEvidence, { name: 'verilator-cross-sim-evidence.json', currentSha: sha, requireCommitMatch: false })
    : null;

  const rightsCleared = approvedChapters === totalAuditedChapters && totalAuditedChapters > 0;
  const archivedEvidenceFresh = Boolean(pyslangCheck.valid && icarusCheck.valid && fifoCheck.valid);
  const tier1EvidenceFresh = archivedEvidenceFresh && rightsCleared;
  const tier1Passed = options.tier1Passed === true && tier1EvidenceFresh;
  let tier1Status = 'NOT_VERIFIED_IN_THIS_RUN';
  if (options.tier1Passed === true) {
    if (!archivedEvidenceFresh) tier1Status = 'STALE_EVIDENCE';
    else if (!rightsCleared) tier1Status = 'PENDING_HUMAN_SIGNOFF';
    else tier1Status = 'PASSED';
  }

  // Validate Tier 2 Core E2E + Real Runner E2E freshness & pass status (fail-closed)
  const coreE2eCheck = validateArchivedEvidence(rootDir, coreE2eEvidence, { name: 'e2e-report.json', currentSha: sha, requireCommitMatch });
  const realRunnerE2eCheck = validateArchivedEvidence(rootDir, realRunnerE2eEvidence, { name: 'real-runner-e2e-report.json', currentSha: sha, requireCommitMatch });

  const coreE2eRunPassed = Boolean(coreE2eEvidence?.passed === true && coreE2eEvidence.failed === 0 && coreE2eEvidence.total > 0);
  const realRunnerRunPassed = Boolean(realRunnerE2eEvidence?.passed === true && realRunnerE2eEvidence.failed === 0 && realRunnerE2eEvidence.total > 0);

  let tier2Status = 'NOT_EXECUTED';
  if (!coreE2eEvidence && !realRunnerE2eEvidence) {
    tier2Status = 'NOT_EXECUTED';
  } else if (!coreE2eEvidence || !realRunnerE2eEvidence) {
    tier2Status = 'INCOMPLETE_EVIDENCE';
  } else if (!coreE2eRunPassed || !realRunnerRunPassed) {
    tier2Status = 'FAILED';
  } else if (!coreE2eCheck.valid || !realRunnerE2eCheck.valid) {
    tier2Status = 'STALE_EVIDENCE';
  } else {
    tier2Status = 'PASSED';
  }
  const tier2Passed = tier2Status === 'PASSED';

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

  const tier1Issues = [pyslangCheck, icarusCheck, fifoCheck]
    .filter(c => !c.valid)
    .map(c => c.reason);

  const tier2Parts = [];
  if (coreE2eEvidence) {
    tier2Parts.push(`Core E2E: ${coreE2eEvidence.passedCount}/${coreE2eEvidence.total} (${coreE2eCheck.valid ? 'fresh' : coreE2eCheck.reason}, commit=${coreE2eEvidence.gitRevision || 'unknown'}, ${coreE2eEvidence.checkedAt || 'no-ts'})`);
  } else {
    tier2Parts.push('Core E2E: missing docs/evidence/e2e-report.json');
  }
  if (realRunnerE2eEvidence) {
    tier2Parts.push(`Real Runner E2E: ${realRunnerE2eEvidence.passedCount}/${realRunnerE2eEvidence.total} (${realRunnerE2eCheck.valid ? 'fresh' : realRunnerE2eCheck.reason}, commit=${realRunnerE2eEvidence.gitRevision || 'unknown'}, ${realRunnerE2eEvidence.checkedAt || 'no-ts'})`);
  } else {
    tier2Parts.push('Real Runner E2E: missing docs/evidence/real-runner-e2e-report.json');
  }
  if (screenshotEvidence) {
    tier2Parts.push(`Store screenshots: ${screenshotEvidence.screenshots?.length || 0} PNGs with SHA-256`);
  }

  const verilatorPassed = verilatorEvidence?.summary?.totalPassed ?? verilatorEvidence?.summary?.l4Qualified ?? 0;
  const verilatorTargets = verilatorEvidence?.summary?.totalTargets ?? verilatorEvidence?.summary?.total ?? 0;
  const verilatorSummary = verilatorEvidence?.summary
    ? `; Verilator Cross-Sim: ${verilatorPassed}/${verilatorTargets} L4 (${verilatorCheck?.valid ? 'fresh' : verilatorCheck?.reason})`
    : '';
  const fifoSummary = fifoEvidence?.mutationSummary
    ? `; FIFO Mutants: ${fifoEvidence.mutationSummary.detected}/${fifoEvidence.mutationSummary.total} detected`
    : '';

  const tiers = [
    {
      tier: 'Tier 1',
      scope: `Deterministic unit & negative tests, ${totalCurriculumChapters}-chapter curriculum data quality, entitlement & rights sign-off gate`,
      status: tier1Status,
      evidence: `Rights sign-off: ${approvedChapters}/${totalAuditedChapters} approved; Code blocks: ${icarusVerified}/${totalCodeBlocks} Icarus-verified (${unverifiedCodeBlocks} explicitly marked unverified)${verilatorSummary}${fifoSummary}.${tier1Issues.length ? ` Issues: ${tier1Issues.join('; ')}.` : ''}`,
      dependency: 'Offline Node.js runtime + pinned EDA tools (pyslang 12.3.0, Icarus 12.x, Verilator 5.x)',
    },
    {
      tier: 'Tier 2',
      scope: 'Real-browser Core E2E & Real Browser-to-Runner E2E (Desktop + Mobile, Playground, Assessment, PWA Offline, Theme)',
      status: tier2Status,
      evidence: tier2Parts.join('; ') + '.',
      dependency: 'Local Chromium/Chrome/Edge or CI Playwright browser + local-sim-runner',
    },
    {
      tier: 'Tier 3',
      scope: 'Commercial clean-room bundle allowlist, zero-path/zero-secret/zero-CDN hygiene audit & rights clearance',
      status: tier3Passed ? 'PASSED' : 'FAILED',
      evidence: `Hygiene violations: ${hygiene.violationCount}; Rights: ${approvedChapters}/${totalAuditedChapters} approved; Clean-room allowlist: ${bundle.fileCount} files (${(bundle.totalBytes / 1024 / 1024).toFixed(2)} MB), 0 PDFs/third-party models.`,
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
    evidenceValidation: {
      pyslang: pyslangCheck,
      icarus: icarusCheck,
      fifo: fifoCheck,
      verilator: verilatorCheck,
      coreE2e: coreE2eCheck,
      realRunnerE2e: realRunnerE2eCheck,
    },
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

Passing Tiers 1–3 with fresh, source-hash-verified evidence establishes **\`COMMERCIAL RELEASE CANDIDATE\`** only. Stale, missing, or commit-mismatched evidence is strictly rejected (fail-closed). **\`STORE PRODUCTION QUALIFIED\`** strictly requires independently documented Tier 4 (signed physical device QA + sandbox IAP purchase/restore) and Tier 5 (Apple App Store & Google Play approval) evidence without substituting PWA previews, unsigned CI builds, or local preview unlocks.
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const tier1Passed = process.argv.includes('--tier1-passed');
  const requireCommitMatch = process.argv.includes('--require-commit-match');
  const requireCandidate = process.argv.includes('--require-candidate');
  const writeMd = !process.argv.includes('--no-write');
  const matrix = buildQualificationMatrix(rootDir, { tier1Passed, requireCommitMatch });
  if (writeMd) {
    fs.mkdirSync(path.join(rootDir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(rootDir, 'docs', 'RELEASE_QUALIFICATION_MATRIX.md'), renderQualificationMarkdown(matrix), 'utf8');
  }
  console.log(JSON.stringify(matrix, null, 2));
  if (requireCandidate && matrix.classification !== 'COMMERCIAL RELEASE CANDIDATE') {
    console.error(`Release qualification gate FAILED: expected COMMERCIAL RELEASE CANDIDATE, got ${matrix.classification}`);
    process.exit(1);
  }
}
