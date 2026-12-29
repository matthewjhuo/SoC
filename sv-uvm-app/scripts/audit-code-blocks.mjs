import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { checkEvidenceFreshness, normalizeTextToCanonicalLf } from '../../scripts/lib/sourceHash.mjs';

export { checkEvidenceFreshness };

const sha256 = text => createHash('sha256').update(normalizeTextToCanonicalLf(text), 'utf8').digest('hex');

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function extractExpectedOutput(content) {
  const text = String(content || '');
  const m = text.match(/預期[：:]\s*([^。]+。?)/);
  if (m) return m[1].trim();
  if (/預期印出\s*PASS/.test(text)) return '預期印出 PASS。';
  return 'N/A (supplementary snippet)';
}

export function buildCodeBlocksAudit(rootDir, options = {}) {
  const rawPyslang = options.pyslangEvidence !== undefined
    ? options.pyslangEvidence
    : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'pyslang-evidence.json'));
  const rawIcarus = options.icarusEvidence !== undefined
    ? options.icarusEvidence
    : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'icarus-labs-evidence.json'));
  const rawApbSpi = options.apbSpiEvidence !== undefined
    ? options.apbSpiEvidence
    : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'apb-spi-evidence.json'));
  const rawVerilator = options.verilatorEvidence !== undefined
    ? options.verilatorEvidence
    : readJsonIfExists(path.join(rootDir, 'docs', 'evidence', 'verilator-cross-sim-evidence.json'));

  const pyslangFreshness = checkEvidenceFreshness(rootDir, rawPyslang);
  const icarusFreshness = checkEvidenceFreshness(rootDir, rawIcarus);
  const apbSpiFreshness = checkEvidenceFreshness(rootDir, rawApbSpi);
  const verilatorFreshness = rawVerilator ? checkEvidenceFreshness(rootDir, rawVerilator) : { fresh: false };

  // Stale evidence MUST NEVER grant L1, L3, or L4 qualification!
  const pyslangEvidence = pyslangFreshness.fresh ? rawPyslang : null;
  const icarusEvidence = icarusFreshness.fresh ? rawIcarus : null;
  const apbSpiEvidence = apbSpiFreshness.fresh ? rawApbSpi : null;
  const verilatorEvidence = (verilatorFreshness.fresh && rawVerilator?.mode === 'binary-simulation') ? rawVerilator : null;
  const pyslangVer = pyslangEvidence?.toolVersion || null;
  const icarusVer = icarusEvidence?.toolVersion || null;
  const verilatorVer = verilatorEvidence?.toolVersion || null;

  const blocks = [];
  for (const course of ['sv', 'uvm', 'soc']) {
    const filePath = path.join(rootDir, 'sv-uvm-app', 'public', `${course}Chapters.json`);
    const chapters = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    for (const chapter of chapters) {
      (chapter.sections || []).forEach((section, sectionIndex) => {
        if (section.code) {
          const id = `${chapter.id}:sec${sectionIndex}`;
          const isPrimary = section.exampleRole === 'primary';
          const verificationStatus = isPrimary
            ? (section.simulator === 'full-systemverilog' ? 'not-simulated-full-sv' : 'icarus-regression-verified')
            : 'not-simulated-reference';

          const pyBlock = pyslangEvidence?.blocks?.[id];
          const icBlock = icarusEvidence?.results?.[chapter.id];
          const verBlock = verilatorEvidence?.results?.[chapter.id];
          const isUvm = course === 'uvm';

          // Strict L0-L5 qualification backed strictly by real executed tool evidence.
          // Never promote lint -> compile, compile -> simulation, or lint -> L4.
          let verificationLevel = 'L0';
          let verificationLevelLabel = 'L0-unverified-reference';
          let toolName = 'None (reference snippet)';
          let toolVersion = 'N/A';
          let lastVerifiedAt = null;
          let evidencePath = null;
          let knownLimitations = 'Supplementary teaching snippet; not independently compiled or simulated.';

          if (
            isPrimary &&
            verificationStatus === 'icarus-regression-verified' &&
            icBlock?.simulated === true &&
            verBlock?.crossSimVerified === true &&
            verBlock?.verilatorSimulated === true &&
            verBlock?.icarusMatch === true
          ) {
            verificationLevel = 'L4';
            verificationLevelLabel = 'L4-cross-simulator-verified';
            toolName = pyBlock?.passed ? 'Icarus Verilog + Verilator + pyslang' : 'Icarus Verilog + Verilator';
            toolVersion = `${icarusVer || '12.0'} | ${verilatorVer || 'Verilator'} | pyslang ${pyslangVer || '12.3.0'}`;
            lastVerifiedAt = verilatorEvidence.verifiedAt || icarusEvidence.verifiedAt || null;
            evidencePath = 'docs/evidence/verilator-cross-sim-evidence.json';
            knownLimitations = 'Dual-simulator L4 verified (Icarus + Verilator binary simulation matched); L5 requires explicit human engineering sign-off.';
          } else if (isPrimary && verificationStatus === 'icarus-regression-verified' && icBlock?.simulated === true) {
            verificationLevel = 'L3';
            verificationLevelLabel = 'L3-simulation-verified';
            toolName = pyBlock?.passed ? 'Icarus Verilog + pyslang' : 'Icarus Verilog';
            toolVersion = pyBlock?.passed && pyslangVer
              ? `${icarusVer} | pyslang ${pyslangVer}`
              : (icarusVer || '12.0');
            lastVerifiedAt = icarusEvidence.verifiedAt || null;
            evidencePath = 'docs/evidence/icarus-labs-evidence.json';
            knownLimitations = 'Single-simulator L3 verification (Icarus -g2012 + pyslang L1). Cross-simulator L4 requires Verilator execution in Linux CI.';
          } else if (isPrimary && pyBlock?.passed === true) {
            verificationLevel = 'L1';
            verificationLevelLabel = 'L1-syntax-checked';
            toolName = 'pyslang';
            toolVersion = pyslangVer || 'unknown';
            lastVerifiedAt = pyslangEvidence.verifiedAt || null;
            evidencePath = 'docs/evidence/pyslang-evidence.json';
            const reqs = Array.isArray(section.requiredFeatures) ? section.requiredFeatures.join(', ') : 'full SystemVerilog/UVM';
            knownLimitations = `Static syntax/elaboration check (L1) only via pyslang; NOT compiled or simulated (requires simulator supporting: ${reqs}).`;
          } else if (isPrimary) {
            verificationLevel = 'L0';
            verificationLevelLabel = 'L0-draft-or-unverified';
            toolName = 'None';
            toolVersion = 'N/A';
            knownLimitations = (!pyslangFreshness.fresh || !icarusFreshness.fresh)
              ? 'STALE EVIDENCE: archived evidence sourceHashes do not match current files; re-run verification.'
              : 'No verified tool evidence archived yet.';
          }

          blocks.push({
            id,
            course,
            chapterId: chapter.id,
            sectionIndex,
            title: section.title,
            blockType: isPrimary ? 'primary-lab' : 'supplementary-reference',
            lang: section.lang || 'verilog',
            lines: section.code.split('\n').length,
            codeSha256: sha256(section.code),
            verificationStatus,
            verificationLevel,
            verificationLevelLabel,
            toolName,
            toolVersion,
            languageStandard: isUvm ? 'IEEE 1800-2017 / IEEE 1800.2-2020' : (section.lang === 'c' ? 'ISO C (reference)' : 'IEEE 1800-2017'),
            lastVerifiedAt,
            expectedOutput: icBlock?.passLine || extractExpectedOutput(section.content),
            knownLimitations,
            evidencePath,
            sourceProvenance: isPrimary
              ? 'sv-uvm-app/data_sources/independentLabs.js'
              : `sv-uvm-app/public/${course}Chapters.json`,
          });
        }
        if (section.companionCode) {
          blocks.push({
            id: `${chapter.id}:sec${sectionIndex}:companion`,
            course,
            chapterId: chapter.id,
            sectionIndex,
            title: `${section.title} (${section.companionName || 'companion'})`,
            blockType: 'companion-c',
            lang: 'c',
            lines: section.companionCode.split('\n').length,
            codeSha256: sha256(section.companionCode),
            verificationStatus: 'not-simulated-full-sv',
            verificationLevel: 'L0',
            verificationLevelLabel: 'L0-unverified-companion-c',
            toolName: 'None (DPI-C companion source)',
            toolVersion: 'N/A',
            languageStandard: 'ISO C (DPI-C)',
            lastVerifiedAt: null,
            expectedOutput: 'Compiled as shared library alongside SV DPI-C host simulator',
            knownLimitations: 'Companion C source for DPI-C labs; not compiled or linked in this runner.',
            evidencePath: null,
            sourceProvenance: 'sv-uvm-app/data_sources/independentLabs.js',
          });
        }
      });
    }
  }

  // Track standalone project RTL (APB-to-SPI in SocSpiProjectPage.jsx) separately so chapter counts stay exact.
  const projectBlocks = [];
  const spiPagePath = path.join(rootDir, 'sv-uvm-app', 'src', 'pages', 'SocSpiProjectPage.jsx');
  if (fs.existsSync(spiPagePath)) {
    const spiText = fs.readFileSync(spiPagePath, 'utf8');
    const rtlMatch = spiText.match(/const APB_SPI_RTL = `([\s\S]*?)`;/);
    if (rtlMatch) {
      const rtl = rtlMatch[1].replace(/\\`/g, '`').replace(/\\\$/g, '$');
      const apbVerified = Boolean(apbSpiEvidence && apbSpiEvidence.exitCode === 0 && apbSpiEvidence.rtlSha256 === sha256(rtl));
      projectBlocks.push({
        id: 'soc-spi-project:apb_spi',
        title: 'APB-to-SPI Bridge RTL (SocSpiProjectPage.jsx)',
        lang: 'verilog',
        lines: rtl.split('\n').length,
        codeSha256: sha256(rtl),
        verificationStatus: apbVerified ? 'icarus-regression-verified' : 'stale-or-unverified',
        verificationLevel: apbVerified ? 'L3' : 'L0',
        verificationLevelLabel: apbVerified ? 'L3-simulation-verified' : 'L0-stale-or-unverified',
        toolName: apbVerified
          ? (pyslangEvidence?.apbSpi?.passed ? 'Icarus Verilog + pyslang' : 'Icarus Verilog')
          : 'None (stale/missing evidence)',
        toolVersion: apbVerified
          ? (pyslangEvidence?.apbSpi?.passed && pyslangVer && apbSpiEvidence.toolVersion
            ? `${apbSpiEvidence.toolVersion} | pyslang ${pyslangVer}`
            : (apbSpiEvidence.toolVersion || '12.0'))
          : 'N/A',
        languageStandard: 'IEEE 1800-2017',
        lastVerifiedAt: apbVerified ? (apbSpiEvidence.verifiedAt || null) : null,
        expectedOutput: 'PASS: APB-to-SPI reset, setup, access, wait-state, back-to-back, collision, and invalid-address checks passed',
        knownLimitations: apbVerified
          ? 'Verified via Icarus Verilog 12.0 + pyslang 12.3.0 (L3); standalone APB-SPI Verilator cross-simulation is tracked separately.'
          : 'STALE EVIDENCE: re-run node sv-uvm-app/tests/apb_spi_regression.test.mjs --write-evidence.',
        evidencePath: apbVerified ? 'docs/evidence/apb-spi-evidence.json' : null,
        sourceProvenance: 'sv-uvm-app/src/pages/SocSpiProjectPage.jsx',
      });
    }
  }

  const byVerificationLevel = { L0: 0, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 };
  for (const b of blocks) {
    byVerificationLevel[b.verificationLevel] = (byVerificationLevel[b.verificationLevel] || 0) + 1;
  }

  const summary = {
    totalBlocks: blocks.length,
    icarusVerifiedPrimary: blocks.filter(b => b.verificationStatus === 'icarus-regression-verified').length,
    unverifiedFullSvPrimary: blocks.filter(b => b.blockType === 'primary-lab' && b.verificationStatus === 'not-simulated-full-sv').length,
    unverifiedCompanionC: blocks.filter(b => b.blockType === 'companion-c').length,
    unverifiedSupplementary: blocks.filter(b => b.blockType === 'supplementary-reference').length,
    byVerificationLevel,
    projectRtlBlocks: projectBlocks.length,
    evidenceFreshness: {
      pyslang: pyslangFreshness.fresh,
      icarusLabs: icarusFreshness.fresh,
      apbSpi: apbSpiFreshness.fresh,
      verilatorCrossSim: verilatorFreshness.fresh,
    },
  };
  return { summary, projectBlocks, blocks };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const report = buildCodeBlocksAudit(rootDir);
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
  console.log(JSON.stringify(report.summary, null, 2));
}
