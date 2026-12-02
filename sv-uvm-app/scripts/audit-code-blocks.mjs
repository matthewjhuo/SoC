import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const sha256 = text => createHash('sha256').update(String(text || ''), 'utf8').digest('hex');

export function buildCodeBlocksAudit(rootDir) {
  const blocks = [];
  for (const course of ['sv', 'uvm', 'soc']) {
    const filePath = path.join(rootDir, 'sv-uvm-app', 'public', `${course}Chapters.json`);
    const chapters = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    for (const chapter of chapters) {
      (chapter.sections || []).forEach((section, sectionIndex) => {
        if (section.code) {
          const isPrimary = section.exampleRole === 'primary';
          const verificationStatus = isPrimary
            ? (section.simulator === 'full-systemverilog' ? 'not-simulated-full-sv' : 'icarus-regression-verified')
            : 'not-simulated-reference';
          blocks.push({
            id: `${chapter.id}:sec${sectionIndex}`,
            course,
            chapterId: chapter.id,
            sectionIndex,
            title: section.title,
            blockType: isPrimary ? 'primary-lab' : 'supplementary-reference',
            lang: section.lang || 'verilog',
            lines: section.code.split('\n').length,
            codeSha256: sha256(section.code),
            verificationStatus,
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
            sourceProvenance: 'sv-uvm-app/data_sources/independentLabs.js',
          });
        }
      });
    }
  }

  const summary = {
    totalBlocks: blocks.length,
    icarusVerifiedPrimary: blocks.filter(b => b.verificationStatus === 'icarus-regression-verified').length,
    unverifiedFullSvPrimary: blocks.filter(b => b.blockType === 'primary-lab' && b.verificationStatus === 'not-simulated-full-sv').length,
    unverifiedCompanionC: blocks.filter(b => b.blockType === 'companion-c').length,
    unverifiedSupplementary: blocks.filter(b => b.blockType === 'supplementary-reference').length,
  };
  return { summary, blocks };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const report = buildCodeBlocksAudit(rootDir);
  if (process.argv.includes('--write')) {
    fs.writeFileSync(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
  console.log(JSON.stringify(report.summary, null, 2));
}
