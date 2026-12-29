#!/usr/bin/env node
// M3-09 Bundle Size & Lazy-Loading Regression Gate
// Verifies:
//   1. Main entry bundle (index-*.js) stays lean (<= 350 KB raw, <= 115 KB gzip) and does NOT contain CodeMirror!
//   2. VerificationPlaygroundPage-*.js is emitted as a separate lazy-loaded chunk.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const distDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'sv-uvm-app', 'dist');
const assetsDir = path.join(distDir, 'assets');

if (!fs.existsSync(assetsDir)) {
  console.error(`Bundle assets directory not found: ${assetsDir}`);
  process.exit(1);
}

const jsFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.js'));
const entryFile = jsFiles.find(f => /^index-[A-Za-z0-9_-]+\.js$/.test(f));
const playgroundFile = jsFiles.find(f => /VerificationPlaygroundPage-[A-Za-z0-9_-]+\.js$/.test(f));

if (!entryFile) {
  console.error('Main entry JS bundle (index-*.js) not found!');
  process.exit(1);
}
if (!playgroundFile) {
  console.error('Lazy-loaded VerificationPlaygroundPage-*.js chunk not found!');
  process.exit(1);
}

const entryBuf = fs.readFileSync(path.join(assetsDir, entryFile));
const entryGzip = zlib.gzipSync(entryBuf).length;
const entryText = entryBuf.toString('utf8');
const hasCodeMirrorInEntry = /cm-editor|@codemirror|EditorView\.theme/.test(entryText);

const pgBuf = fs.readFileSync(path.join(assetsDir, playgroundFile));
const pgGzip = zlib.gzipSync(pgBuf).length;

const report = {
  entryFile,
  entryRawBytes: entryBuf.length,
  entryGzipBytes: entryGzip,
  hasCodeMirrorInEntry,
  playgroundFile,
  playgroundRawBytes: pgBuf.length,
  playgroundGzipBytes: pgGzip,
  budgets: {
    entryRawMax: 350 * 1024,
    entryGzipMax: 115 * 1024,
    playgroundGzipMax: 180 * 1024,
  },
};

console.log(JSON.stringify(report, null, 2));

const errors = [];
if (hasCodeMirrorInEntry) errors.push('RED LINE: CodeMirror leaked into main index-*.js entry bundle!');
if (entryBuf.length > report.budgets.entryRawMax) errors.push(`Entry raw size ${entryBuf.length} exceeds ${report.budgets.entryRawMax}`);
if (entryGzip > report.budgets.entryGzipMax) errors.push(`Entry gzip size ${entryGzip} exceeds ${report.budgets.entryGzipMax}`);
if (pgGzip > report.budgets.playgroundGzipMax) errors.push(`Playground gzip size ${pgGzip} exceeds ${report.budgets.playgroundGzipMax}`);

if (errors.length > 0) {
  console.error('Bundle size regression FAILED:\n  - ' + errors.join('\n  - '));
  process.exit(1);
}
console.log('Bundle size & lazy-loading regression PASSED.');
