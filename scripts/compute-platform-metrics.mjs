#!/usr/bin/env node
// Programmatic Platform Metrics Calculator (M2.1 P1-03)
// Computes ALL totals directly from live source JSONs and verified audit artifacts —
// NEVER hardcodes summary counts!
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIAGNOSTIC_QUESTIONS } from '../sv-uvm-app/src/data/diagnosticBank.js';
import { getBootcampWorkloadSummary } from '../sv-uvm-app/src/data/bootcampPlan.js';

export function computePlatformMetrics(rootDir) {
  const pub = path.join(rootDir, 'sv-uvm-app', 'public');
  const fnd = JSON.parse(fs.readFileSync(path.join(pub, 'foundationChapters.json'), 'utf8'));
  const sv = JSON.parse(fs.readFileSync(path.join(pub, 'svChapters.json'), 'utf8'));
  const uvm = JSON.parse(fs.readFileSync(path.join(pub, 'uvmChapters.json'), 'utf8'));
  const soc = JSON.parse(fs.readFileSync(path.join(pub, 'socChapters.json'), 'utf8'));
  const graph = JSON.parse(fs.readFileSync(path.join(pub, 'curriculumGraph.json'), 'utf8'));
  const audit = JSON.parse(fs.readFileSync(path.join(rootDir, 'CODE_BLOCKS_AUDIT.json'), 'utf8'));

  const quizCount = list => list.reduce((sum, ch) => sum + (ch.quiz?.length || 0), 0);
  const fndSimLabs = fnd.filter(ch => (ch.sections || []).some(s => s.simulator === 'icarus' && s.code)).length;
  const legacySimLabs = audit.summary.icarusVerifiedPrimary;
  const bootcamp = getBootcampWorkloadSummary();

  return {
    computedAt: new Date().toISOString(),
    chapters: {
      foundation: fnd.length,
      sv: sv.length,
      uvm: uvm.length,
      soc: soc.length,
      total: fnd.length + sv.length + uvm.length + soc.length,
      graphIndexed: graph.chapters.length,
    },
    quizzes: {
      foundation: quizCount(fnd),
      sv: quizCount(sv),
      uvm: quizCount(uvm),
      soc: quizCount(soc),
      chapterQuizzesTotal: quizCount(fnd) + quizCount(sv) + quizCount(uvm) + quizCount(soc),
      independentDiagnosticQuestions: DIAGNOSTIC_QUESTIONS.length,
    },
    labs: {
      reportedSimulatedLegacyChapterLabs: legacySimLabs,
      reportedSimulatedFoundationLabs: fndSimLabs,
      reportedSimulatedChapterLabsTotal: legacySimLabs + fndSimLabs,
      standaloneProjectRtl: audit.projectBlocks.length,
      byVerificationLevelLegacy289: audit.summary.byVerificationLevel,
    },
    bootcampWorkload: bootcamp,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  console.log(JSON.stringify(computePlatformMetrics(rootDir), null, 2));
}
