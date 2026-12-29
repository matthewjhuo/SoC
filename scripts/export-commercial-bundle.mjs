import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT_ALLOWLIST = new Set([
  '.gitignore',
  '.gitattributes',
  '.nvmrc',
  'AGENTS.md',
  'CHANGELOG.md',
  'DEVELOPMENT_PLAN.md',
  'IMPLEMENTATION_STATUS.md',
  'VERIFICATION_REPORT.md',
  'M1_5_TECHNICAL_REVIEW.md',
  'REGRESSION_SUMMARY.md',
  'SIMULATOR_COMPATIBILITY_MATRIX.md',
  'SPI_SPEC_TRACEABILITY.md',
  'QUIZ_QUALITY_REGRESSION.md',
  'CONTENT_REVIEW_REPORT.md',
  'CONTENT_REVIEW_DASHBOARD.html',
  'RELEASE_READINESS.md',
  'M2_DEVELOPMENT_PLAN.md',
  'M2_IMPLEMENTATION_STATUS.md',
  'CURRICULUM_GRAPH_SPEC.md',
  'DIAGNOSTIC_ENGINE_SPEC.md',
  'RECOMMENDATION_ENGINE_SPEC.md',
  'M2_REGRESSION_REPORT.md',
  'M2_TECHNICAL_REVIEW.md',
  'M2_1_TECHNICAL_REVIEW.md',
  'CI_ROOT_CAUSE_ANALYSIS.md',
  'CROSS_PLATFORM_HASH_SPEC.md',
  'LEARNING_EVIDENCE_SPEC.md',
  'M2_1_REGRESSION_REPORT.md',
  'M3_DEVELOPMENT_PLAN.md',
  'PLAYGROUND_ARCHITECTURE.md',
  'SIMULATION_ADAPTER_SPEC.md',
  'SIMULATION_ISOLATION_SPEC.md',
  'WAVEFORM_VIEWER_SPEC.md',
  'AUTO_GRADING_SPEC.md',
  'FIFO_DESIGN_SPEC.md',
  'FIFO_VERIFICATION_PLAN.md',
  'STUDENT_EVIDENCE_SPEC.md',
  'M3_REGRESSION_REPORT.md',
  'M3_TECHNICAL_REVIEW.md',
  'M3_1_DEVELOPMENT_PLAN.md',
  'ASSESSMENT_MODE_SPEC.md',
  'MUTATION_TESTING_SPEC.md',
  'DV_GRADING_RUBRIC.md',
  'EXECUTION_EVIDENCE_SPEC.md',
  'RUNNER_ISOLATION_REPORT.md',
  'REAL_RUNNER_E2E_REPORT.md',
  'M3_1_REGRESSION_REPORT.md',
  'M3_1_TECHNICAL_REVIEW.md',
  'M3_2_TECHNICAL_REVIEW.md',
  'ASSESSMENT_QUALIFICATION_SPEC.md',
  'MUTATION_COMPLETENESS_REPORT.md',
  'RUNTIME_FAILURE_CLASSIFICATION.md',
  'COMPETENCY_EVIDENCE_MATRIX.md',
  'E2E_CLOSURE_REPORT.md',
  'M3_2_REGRESSION_REPORT.md',
  'M3_2_1_FINAL_REVIEW.md',
  'README.md',
  'COMMERCIAL_RELEASE_CHECKLIST.md',
  'STORE_RELEASE_GUIDE.md',
  'CONTENT_RIGHTS_AUDIT.json',
  'CODE_BLOCKS_AUDIT.json',
  'data_verify.test.mjs',
  'scripts/lib/sourceHash.mjs',
  'scripts/lib/evidenceProvenance.mjs',
  'scripts/lib/autoGrader.mjs',
  'scripts/lib/mutationEngine.mjs',
  'scripts/local-sim-runner.mjs',
  'scripts/verify-fifo-project.mjs',
  'scripts/benchmark-vcd-parser.mjs',
  'scripts/verify-ci-artifacts.mjs',
  'scripts/verify-bundle-size.mjs',
  'scripts/verify-integrity.mjs',
  'scripts/export-commercial-bundle.mjs',
  'scripts/audit-repo-hygiene.mjs',
  'scripts/audit-quiz-quality.mjs',
  'scripts/generate-content-review-dashboard.mjs',
  'scripts/generate-foundation-chapters.mjs',
  'scripts/build-curriculum-graph.mjs',
  'scripts/compute-platform-metrics.mjs',
  'scripts/verify-verilator-cross-sim.mjs',
  'scripts/verify-sv-pyslang.py',
  'scripts/release-qualification.mjs',
  'scripts/capture-store-screenshots.mjs',
  'scripts/record-device-qa.mjs',
  '.github/workflows/ci-validation.yml',
  '.github/workflows/deploy-pages.yml',
  '.github/workflows/release-qualification.yml',
  '.github/workflows/ios-build.yml',
  '.github/workflows/android-build.yml',
  '.github/workflows/store-release-signed.yml',
]);

const APP_ROOT_ALLOWLIST = new Set([
  'sv-uvm-app/.gitignore',
  'sv-uvm-app/.nvmrc',
  'sv-uvm-app/README.md',
  'sv-uvm-app/capacitor.config.json',
  'sv-uvm-app/index.html',
  'sv-uvm-app/package.json',
  'sv-uvm-app/package-lock.json',
  'sv-uvm-app/vite.config.js',
]);

const APP_DIR_PREFIXES = [
  'docs/',
  '.agents/skills/',
  'sv-uvm-app/src/',
  'sv-uvm-app/public/',
  'sv-uvm-app/ios-config/',
  'sv-uvm-app/scripts/',
  'sv-uvm-app/tests/',
  'sv-uvm-app/tests_e2e/',
  'sv-uvm-app/data_sources/',
];

const EXCLUDED_PATTERNS = [
  /\.pdf$/i,
  /(?:^|\/)node_modules\//,
  /(?:^|\/)dist\//,
  /(?:^|\/)public\/vendor\/mermaid\//,
  /(?:^|\/)sim_workspace\//,
  /(?:^|\/)tmp_github\//,
  /\.(?:log|vcd|vvp)$/i,
  /^sv-uvm-app\/src\/scripts\//,
  /^sv-uvm-app\/data_sources\/(?:bookKnowledge|githubCourses|rawUvmSrc)\.js$/i,
];

export function selectCommercialFiles(rootDir, options = {}) {
  const { includeUntracked = false } = options;
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: rootDir, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);

  const candidates = new Set(tracked);
  if (includeUntracked) {
    const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { cwd: rootDir, encoding: 'utf8' })
      .split('\0')
      .filter(Boolean);
    for (const rel of untracked) candidates.add(rel);
  }

  const selected = [];
  for (const rel of candidates) {
    if (EXCLUDED_PATTERNS.some(re => re.test(rel))) continue;
    const allowed =
      ROOT_ALLOWLIST.has(rel) ||
      APP_ROOT_ALLOWLIST.has(rel) ||
      APP_DIR_PREFIXES.some(prefix => rel.startsWith(prefix));
    if (allowed) selected.push(rel);
  }
  return selected.sort();
}

export function buildBundleManifest(rootDir) {
  const files = selectCommercialFiles(rootDir);
  let totalBytes = 0;
  const entries = files.map(rel => {
    const data = fs.readFileSync(path.join(rootDir, rel));
    totalBytes += data.length;
    return {
      path: rel,
      bytes: data.length,
      sha256: createHash('sha256').update(data).digest('hex'),
    };
  });
  return {
    generatedAt: new Date().toISOString(),
    fileCount: entries.length,
    totalBytes,
    files: entries,
  };
}

export function exportCommercialBundle(rootDir, outDir) {
  const resolvedOut = path.resolve(outDir);
  const parent = path.resolve(rootDir, 'commercial-releases');
  if (path.dirname(resolvedOut) !== parent || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(path.basename(resolvedOut))) {
    throw new Error('Use a new version directory under commercial-releases/ (e.g. rc-001).');
  }
  const manifest = buildBundleManifest(rootDir);
  fs.mkdirSync(parent, { recursive: true });
  if (fs.lstatSync(parent).isSymbolicLink()) throw new Error('Release directory cannot be a symlink or junction.');
  fs.mkdirSync(resolvedOut); // Exclusive: never replace an existing release.
  for (const entry of manifest.files) {
    const src = path.join(rootDir, entry.path);
    const dst = path.join(resolvedOut, entry.path);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL);
    if (createHash('sha256').update(fs.readFileSync(dst)).digest('hex') !== entry.sha256) {
      throw new Error('Release copy mismatch: ' + entry.path);
    }
  }
  fs.writeFileSync(path.join(resolvedOut, 'RELEASE_MANIFEST.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const outIdx = process.argv.indexOf('--out');
  if (outIdx >= 0 && process.argv[outIdx + 1]) {
    const manifest = exportCommercialBundle(rootDir, process.argv[outIdx + 1]);
    console.log(JSON.stringify({ outDir: path.resolve(process.argv[outIdx + 1]), fileCount: manifest.fileCount, totalBytes: manifest.totalBytes }, null, 2));
  } else {
    const manifest = buildBundleManifest(rootDir);
    console.log(JSON.stringify({ dryRun: true, fileCount: manifest.fileCount, totalBytes: manifest.totalBytes }, null, 2));
  }
}
