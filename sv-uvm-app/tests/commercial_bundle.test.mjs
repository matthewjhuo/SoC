import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildBundleManifest, exportCommercialBundle } from '../../scripts/export-commercial-bundle.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = buildBundleManifest(rootDir);
const paths = new Set(manifest.files.map(f => f.path));
const fixture = path.join(rootDir, '.tmp', 'export-test');
for (const invalid of ['outside', 'commercial-releases/rc.1', 'commercial-releases/rc-1/nested']) {
  assert.throws(() => exportCommercialBundle(fixture, path.join(fixture, invalid)), /version directory/);
}
assert.ok(![...paths].some(p => p.startsWith('mx25l1605-spi-flash/')));

assert.ok(manifest.fileCount >= 80, `unexpectedly small commercial bundle: ${manifest.fileCount}`);
assert.ok(paths.has('sv-uvm-app/package.json'));
assert.ok(paths.has('sv-uvm-app/public/svChapters.json'));
assert.ok(paths.has('sv-uvm-app/public/uvmChapters.json'));
assert.ok(paths.has('sv-uvm-app/public/socChapters.json'));
assert.ok(paths.has('CONTENT_RIGHTS_AUDIT.json'));
assert.ok(paths.has('CODE_BLOCKS_AUDIT.json'));
assert.ok(paths.has('STORE_RELEASE_GUIDE.md'));

// Ensure personal reference books, PDFs, legacy scraped sources, third-party archives and scratch logs are excluded.
for (const file of manifest.files) {
  assert.doesNotMatch(file.path, /\.pdf$/i, `PDF must be excluded: ${file.path}`);
  assert.doesNotMatch(file.path, /SoCDesign_referencebook|SystemVerilog验证|UVM实战|芯片验证漫游指南|S12SPIV3|chipverify\.md|^UVM\.md$|UVM-1800\.2/i,
    `Third-party reference file must be excluded: ${file.path}`);
  assert.doesNotMatch(file.path, /^sv-uvm-app\/data_sources\/(?:bookKnowledge|githubCourses|rawUvmSrc)\.js$/i,
    `Legacy unreferenced source file must be excluded: ${file.path}`);
  assert.doesNotMatch(file.path, /(?:CareerManagerPage|WorkExperiencePage|DVCareerPage|workExperience\.js)/i,
    `Personal career/experience file must not enter commercial bundle: ${file.path}`);
  assert.doesNotMatch(file.path, /node_modules\//, `node_modules must be excluded: ${file.path}`);
}

console.log(`Commercial bundle allowlist passed: ${manifest.fileCount} clean files (${(manifest.totalBytes / 1024 / 1024).toFixed(2)} MB), 0 reference PDFs/books.`);
