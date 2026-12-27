// Commercial repository hygiene scanner (modeled after ADV 3.0 security/hygiene gates).
// Scans all files selected by the commercial bundle allowlist for:
// 1. Hardcoded local user paths
// 2. Embedded private keys or secret tokens
// 3. Disallowed external runtime CDN URLs inside app source/HTML
// 4. Third-party reference PDFs or copyright-sensitive files
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectCommercialFiles } from './export-commercial-bundle.mjs';

const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.json', '.md', '.css', '.html', '.yml', '.yaml', '.webmanifest', '.txt', '.storekit', '.xcprivacy',
]);

// Build patterns dynamically so this scanner file never self-triggers.
const HARDCODED_PATH_PATTERNS = [
  new RegExp('[A-Za-z]:\\\\' + 'Users\\\\[^\\s"\'`<>]+', 'g'),
  new RegExp('[A-Za-z]:/' + 'Users/[^\\s"\'`<>]+', 'g'),
  new RegExp('(?<![a-zA-Z0-9])/' + 'Users/[a-zA-Z0-9._-]+/', 'g'),
  new RegExp('(?<![a-zA-Z0-9])/' + 'home/[a-zA-Z0-9._-]+/', 'g'),
];

const SECRET_PATTERNS = [
  { name: 'private-key-header', re: new RegExp('-----BEGIN ' + '(?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----') },
  { name: 'github-pat', re: new RegExp('gh' + '[pousr]_[A-Za-z0-9]{30,}') },
  { name: 'aws-access-key', re: new RegExp('AK' + 'IA[0-9A-Z]{16}') },
  { name: 'google-api-key', re: new RegExp('AI' + 'za[0-9A-Za-z_-]{35}') },
  { name: 'stripe-live-key', re: new RegExp('sk_' + 'live_[0-9a-zA-Z]{20,}') },
];

const RUNTIME_CDN_PATTERNS = [
  /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i,
];

const FORBIDDEN_FILE_PATTERNS = [
  /\.pdf$/i,
  /\.p12$/i,
  /\.mobileprovision$/i,
  /\.keystore$/i,
  /\.jks$/i,
  /^mx25l1605-spi-flash\//i,
  /^sv-uvm-app\/data_sources\/(?:bookKnowledge|githubCourses|rawUvmSrc)\.js$/i,
  /^sv-uvm-app\/src\/(?:pages\/(?:CareerManagerPage|WorkExperiencePage|DVCareerPage)\.(?:jsx|css)|data\/workExperience\.js)$/i,
];

export function auditRepoHygiene(rootDir) {
  const files = selectCommercialFiles(rootDir, { includeUntracked: true });
  const violations = [];
  let scannedTextFiles = 0;

  for (const rel of files) {
    for (const badFileRe of FORBIDDEN_FILE_PATTERNS) {
      if (badFileRe.test(rel)) {
        violations.push({ file: rel, category: 'forbidden-file', detail: `Matched ${badFileRe}` });
      }
    }

    const ext = path.extname(rel).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;

    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) {
      violations.push({ file: rel, category: 'missing-file', detail: 'File in commercial allowlist does not exist' });
      continue;
    }

    const content = fs.readFileSync(abs, 'utf8');
    scannedTextFiles++;

    // Skip pattern checks on this scanner itself.
    const isSelfScanner = rel === 'scripts/audit-repo-hygiene.mjs';
    if (!isSelfScanner) {
      for (const re of HARDCODED_PATH_PATTERNS) {
        re.lastIndex = 0;
        const match = re.exec(content);
        if (match) {
          violations.push({ file: rel, category: 'hardcoded-path', detail: `Found local path pattern: ${match[0].slice(0, 48)}` });
        }
      }

      for (const { name, re } of SECRET_PATTERNS) {
        if (re.test(content)) {
          violations.push({ file: rel, category: 'embedded-secret', detail: `Matched secret signature: ${name}` });
        }
      }
    }

    // Runtime app files must have zero external CDN dependencies for offline PWA/App compliance.
    if (rel.startsWith('sv-uvm-app/src/') || rel === 'sv-uvm-app/index.html') {
      for (const cdnRe of RUNTIME_CDN_PATTERNS) {
        const match = content.match(cdnRe);
        if (match) {
          violations.push({ file: rel, category: 'runtime-external-cdn', detail: `Disallowed runtime CDN URL: ${match[0]}` });
        }
      }
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    commercialFiles: files.length,
    scannedTextFiles,
    passed: violations.length === 0,
    violationCount: violations.length,
    violations,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const report = auditRepoHygiene(rootDir);
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exitCode = 1;
}
