import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditRepoHygiene } from '../../scripts/audit-repo-hygiene.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const report = auditRepoHygiene(rootDir);

assert.equal(report.passed, true, `Hygiene audit failed:\n${JSON.stringify(report.violations, null, 2)}`);
assert.equal(report.violationCount, 0);
assert.ok(report.commercialFiles >= 100, `Unexpectedly few commercial files: ${report.commercialFiles}`);

console.log(`Repo hygiene audit passed: ${report.scannedTextFiles} text files across ${report.commercialFiles} commercial files, 0 violations.`);
