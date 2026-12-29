#!/usr/bin/env node
// Required CI Artifact Manifest & Pre-Upload Verification Gate (M3-00A)
// Verifies every required CI evidence file exists in a non-hidden path, is non-empty,
// and (for JSON artifacts) parses cleanly with required schema keys before upload-artifact@v4 runs.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const REQUIRED_CI_ARTIFACTS = Object.freeze([
  {
    path: 'docs/evidence/ci-runner-env.json',
    type: 'json',
    requiredKeys: ['recordedAt', 'githubSha', 'tools'],
  },
  {
    path: 'docs/evidence/pyslang-evidence.json',
    type: 'json',
    requiredKeys: ['hashSchemaVersion', 'sourceHashes', 'summary', 'exitCode'],
  },
  {
    path: 'docs/evidence/icarus-labs-evidence.json',
    type: 'json',
    requiredKeys: ['hashSchemaVersion', 'sourceHashes', 'summary', 'exitCode'],
  },
  {
    path: 'docs/evidence/apb-spi-evidence.json',
    type: 'json',
    requiredKeys: ['hashSchemaVersion', 'sourceHashes', 'rtlSha256', 'exitCode'],
  },
  {
    path: 'docs/evidence/verilator-cross-sim-evidence.json',
    type: 'json',
    requiredKeys: ['hashSchemaVersion', 'sourceHashes', 'summary', 'exitCode'],
  },
  {
    path: 'docs/evidence/fifo-project-evidence.json',
    type: 'json',
    requiredKeys: ['hashSchemaVersion', 'sourceHashes', 'projectId', 'goldenIcarus', 'mutantsCaught', 'mutationScore', 'exitCode'],
  },
  {
    path: 'docs/evidence/vcd-benchmark-evidence.json',
    type: 'json',
    requiredKeys: ['benchmarkedAt', 'totalCases', 'allPassed', 'cases'],
  },
  {
    path: 'docs/evidence/e2e-report.json',
    type: 'json',
    requiredKeys: ['checkedAt', 'total', 'passedCount', 'failed', 'passed', 'cases'],
  },
  {
    path: 'docs/evidence/real-runner-e2e-report.json',
    type: 'json',
    requiredKeys: ['checkedAt', 'total', 'passedCount', 'failed', 'passed', 'cases'],
  },
  {
    path: 'CODE_BLOCKS_AUDIT.json',
    type: 'json',
    requiredKeys: ['summary', 'projectBlocks', 'blocks'],
  },
]);

export function verifyArtifactManifest(rootDir, manifest = REQUIRED_CI_ARTIFACTS) {
  const entries = [];
  const errors = [];

  for (const item of manifest) {
    // Reject hidden path segments (starting with '.') so upload-artifact@v4 never silently drops them
    const segments = item.path.split('/');
    if (segments.some(seg => seg.startsWith('.'))) {
      errors.push(`${item.path}: hidden path segment not allowed in CI artifact manifest`);
    }

    const fullPath = path.join(rootDir, item.path);
    if (!fs.existsSync(fullPath)) {
      errors.push(`${item.path}: MISSING required artifact`);
      entries.push({ path: item.path, exists: false, bytes: 0, sha256: null, valid: false });
      continue;
    }

    const raw = fs.readFileSync(fullPath);
    if (raw.length === 0) {
      errors.push(`${item.path}: EMPTY file (0 bytes)`);
      entries.push({ path: item.path, exists: true, bytes: 0, sha256: null, valid: false });
      continue;
    }

    const sha256 = createHash('sha256').update(raw).digest('hex');
    let valid = true;

    if (item.type === 'json') {
      try {
        const parsed = JSON.parse(raw.toString('utf8'));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          valid = false;
          errors.push(`${item.path}: JSON root must be an object`);
        } else {
          for (const key of item.requiredKeys || []) {
            if (!(key in parsed) || parsed[key] === undefined || parsed[key] === null) {
              valid = false;
              errors.push(`${item.path}: missing required JSON key "${key}"`);
            }
          }
          if (item.path === 'docs/evidence/e2e-report.json' && parsed.passed !== true) {
            valid = false;
            errors.push(`${item.path}: E2E report indicates passed !== true (failed=${parsed.failed})`);
          }
        }
      } catch (err) {
        valid = false;
        errors.push(`${item.path}: invalid JSON (${err.message})`);
      }
    }

    entries.push({ path: item.path, exists: true, bytes: raw.length, sha256, valid });
  }

  return {
    verifiedAt: new Date().toISOString(),
    passed: errors.length === 0,
    totalRequired: manifest.length,
    verifiedCount: entries.filter(e => e.valid).length,
    errors,
    artifacts: entries,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const writeManifest = process.argv.includes('--write');
  const report = verifyArtifactManifest(rootDir);
  if (writeManifest) {
    const outPath = path.join(rootDir, 'docs', 'evidence', 'artifact-manifest.json');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) {
    console.error(`Artifact manifest verification FAILED (${report.errors.length} error(s)).`);
    process.exit(1);
  }
}
