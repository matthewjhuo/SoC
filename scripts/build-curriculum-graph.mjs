#!/usr/bin/env node
// Deterministic 287-Chapter Curriculum Graph Builder (M2-02)
// Combines 12 Foundation + 147 SV + 117 UVM + 11 SoC chapters into sv-uvm-app/public/curriculumGraph.json
// without modifying any existing chapter IDs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCurriculumGraph } from '../sv-uvm-app/src/utils/curriculumGraphValidator.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'sv-uvm-app', 'public');

const fnd = JSON.parse(fs.readFileSync(path.join(publicDir, 'foundationChapters.json'), 'utf8'));
const sv = JSON.parse(fs.readFileSync(path.join(publicDir, 'svChapters.json'), 'utf8'));
const uvm = JSON.parse(fs.readFileSync(path.join(publicDir, 'uvmChapters.json'), 'utf8'));
const soc = JSON.parse(fs.readFileSync(path.join(publicDir, 'socChapters.json'), 'utf8'));

function classifySvDomainAndSkills(ch, idx) {
  const txt = `${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase();
  if (/assert|sva|property|sequence/.test(txt)) return { domain: 'sva', skills: ['sva', 'debugging'] };
  if (/random|constraint|dist|solve|rand/.test(txt)) return { domain: 'randomization', skills: ['randomization', 'systemverilog'] };
  if (/cover|bin|cross/.test(txt)) return { domain: 'systemverilog', skills: ['coverage', 'systemverilog'] };
  if (/class|oop|virtual|polymorph|inherit|handle|object|clone|copy/.test(txt)) return { domain: 'oop', skills: ['oop', 'systemverilog'] };
  if (/interface|modport|clocking/.test(txt)) return { domain: 'systemverilog', skills: ['systemverilog', 'verilog-rtl'] };
  if (/dpi|file|plusarg|debug|trace|time/.test(txt)) return { domain: 'debugging', skills: ['debugging', 'systemverilog'] };
  if (/rtl|always|latch|fsm|comb|seq|case|gate/.test(txt)) return { domain: 'verilog-rtl', skills: ['verilog-rtl', 'digital-logic'] };
  return {
    domain: idx < 12 ? 'systemverilog' : 'systemverilog',
    skills: idx < 12 ? ['systemverilog', 'verilog-rtl'] : ['systemverilog'],
  };
}

function classifyUvmDomainAndSkills(ch) {
  const txt = `${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase();
  if (/ral|register|reg_|mirror|predictor|backdoor/.test(txt)) return { domain: 'uvm', skills: ['uvm', 'soc'] };
  if (/sequence|sequencer|arbitr|virtual seq/.test(txt)) return { domain: 'uvm', skills: ['uvm', 'randomization'] };
  if (/tlm|fifo|analysis|scoreboard|monitor/.test(txt)) return { domain: 'uvm', skills: ['uvm', 'debugging'] };
  if (/factory|object|override|config_db|resource_db/.test(txt)) return { domain: 'uvm', skills: ['uvm', 'oop'] };
  return { domain: 'uvm', skills: ['uvm'] };
}

function classifySocDomainAndSkills(ch) {
  const txt = `${ch.title} ${ch.group || ''} ${ch.desc || ''}`.toLowerCase();
  if (/apb|ahb|axi|amba|bus|bridge|arbiter/.test(txt)) return { domain: 'amba', skills: ['amba', 'soc'] };
  if (/debug|coresight|rom table|swd|jtag/.test(txt)) return { domain: 'debugging', skills: ['debugging', 'soc'] };
  return { domain: 'soc', skills: ['soc', 'verilog-rtl'] };
}

function classifyFndDomain(ch) {
  if (ch.num <= 6) return 'digital-logic';
  if (ch.num <= 10) return 'verilog-rtl';
  return 'debugging';
}

function buildObjectives(ch) {
  if (Array.isArray(ch.learningObjectives) && ch.learningObjectives.length >= 2) {
    return ch.learningObjectives;
  }
  const secTitles = (ch.sections || []).slice(0, 3).map(s => String(s.title || '').replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  const out = [];
  if (ch.desc) out.push(`理解並應用本章核心目標：${ch.desc}`);
  for (const t of secTitles) {
    if (out.length < 3) out.push(`掌握「${t}」的技術原理與常見驗證陷阱。`);
  }
  while (out.length < 2) out.push(`完成 ${ch.title} 的實作範例與章節測驗。`);
  return out;
}

function hasSimulatedLab(ch) {
  return (ch.sections || []).some(s => s.simulator === 'icarus' && s.code);
}

const nodes = [];

// 1. Foundation (12 chapters): linear DAG fnd-ch1 -> fnd-ch12
fnd.forEach((ch, i) => {
  const prereqs = i === 0 ? [] : [fnd[i - 1].id];
  const nextIds = i < fnd.length - 1 ? [fnd[i + 1].id] : [sv[0].id, soc[0].id];
  nodes.push({
    id: ch.id,
    course: 'foundation',
    num: ch.num,
    title: ch.title,
    domain: classifyFndDomain(ch),
    difficulty: ch.difficulty || 'beginner',
    estimatedMinutes: ch.estimatedMinutes || 35,
    prerequisites: prereqs,
    objectives: buildObjectives(ch),
    skills: ch.skills || [classifyFndDomain(ch)],
    recommendedNext: nextIds,
    assessment: {
      chapterId: ch.id,
      quizCount: (ch.quiz || []).length,
      minPassAccuracy: 80,
      hasSimulatedLab: hasSimulatedLab(ch),
    },
    masteryCriteria: ch.masteryCriteria || {
      requireReadingComplete: true,
      minQuizAccuracy: 80,
      requirePracticalEvidence: hasSimulatedLab(ch),
      summary: '完成閱讀、實作範例與測驗達 80% 以上。',
    },
  });
});

// 2. SystemVerilog (147 chapters): entry from fnd-ch12, progressive prerequisite chain
sv.forEach((ch, i) => {
  const { domain, skills } = classifySvDomainAndSkills(ch, i);
  const prereqs = i === 0 ? ['fnd-ch12'] : [sv[i - 1].id];
  const difficulty = i < 20 ? 'beginner' : (i < 85 ? 'intermediate' : 'advanced');
  const nextIds = i < sv.length - 1 ? [sv[i + 1].id] : [uvm[0].id];
  if (i === 11) nextIds.push(uvm[0].id); // After SV Core 12, UVM track opens cleanly
  nodes.push({
    id: ch.id,
    course: 'sv',
    num: ch.num,
    title: ch.title,
    domain,
    difficulty,
    estimatedMinutes: difficulty === 'beginner' ? 25 : (difficulty === 'intermediate' ? 35 : 40),
    prerequisites: prereqs,
    objectives: buildObjectives(ch),
    skills,
    recommendedNext: [...new Set(nextIds)],
    assessment: {
      chapterId: ch.id,
      quizCount: (ch.quiz || []).length,
      minPassAccuracy: 80,
      hasSimulatedLab: hasSimulatedLab(ch),
    },
    masteryCriteria: {
      requireReadingComplete: true,
      minQuizAccuracy: 80,
      requirePracticalEvidence: hasSimulatedLab(ch),
      summary: hasSimulatedLab(ch)
        ? '完成閱讀、通過 Icarus L3 範例與章節測驗達 80% 以上。'
        : '完成閱讀、研讀 L1 語法驗證範例並通過章節測驗達 80% 以上。',
    },
  });
});

// 3. UVM (117 chapters): entry depends on SV core mastery (sv[11], i.e., 12th SV chapter)
uvm.forEach((ch, i) => {
  const { domain, skills } = classifyUvmDomainAndSkills(ch);
  const prereqs = i === 0 ? [sv[11].id] : [uvm[i - 1].id];
  const difficulty = i < 15 ? 'intermediate' : 'advanced';
  const nextIds = i < uvm.length - 1 ? [uvm[i + 1].id] : [soc[0].id];
  nodes.push({
    id: ch.id,
    course: 'uvm',
    num: ch.num,
    title: ch.title,
    domain,
    difficulty,
    estimatedMinutes: difficulty === 'intermediate' ? 35 : 45,
    prerequisites: prereqs,
    objectives: buildObjectives(ch),
    skills,
    recommendedNext: nextIds,
    assessment: {
      chapterId: ch.id,
      quizCount: (ch.quiz || []).length,
      minPassAccuracy: 80,
      hasSimulatedLab: hasSimulatedLab(ch),
    },
    masteryCriteria: {
      requireReadingComplete: true,
      minQuizAccuracy: 80,
      requirePracticalEvidence: hasSimulatedLab(ch),
      summary: '完成 UVM 概念閱讀、範例研究並達成章節測驗 80% 以上。',
    },
  });
});

// 4. SoC (11 chapters): entry depends on fnd-ch12 & sv[0] (basic RTL + SV)
soc.forEach((ch, i) => {
  const { domain, skills } = classifySocDomainAndSkills(ch);
  const prereqs = i === 0 ? ['fnd-ch12', sv[0].id] : [soc[i - 1].id];
  const difficulty = i < 4 ? 'intermediate' : 'advanced';
  const nextIds = i < soc.length - 1 ? [soc[i + 1].id] : [];
  nodes.push({
    id: ch.id,
    course: 'soc',
    num: ch.num,
    title: ch.title,
    domain,
    difficulty,
    estimatedMinutes: 45,
    prerequisites: prereqs,
    objectives: buildObjectives(ch),
    skills,
    recommendedNext: nextIds,
    assessment: {
      chapterId: ch.id,
      quizCount: (ch.quiz || []).length,
      minPassAccuracy: 80,
      hasSimulatedLab: hasSimulatedLab(ch),
    },
    masteryCriteria: {
      requireReadingComplete: true,
      minQuizAccuracy: 80,
      requirePracticalEvidence: true,
      summary: '完成 SoC 系統理論閱讀、通過 Icarus L3 負向／邊界實驗並達測驗 80% 以上。',
    },
  });
});

const graph = {
  schemaVersion: 1,
  totalChapters: nodes.length,
  countsByCourse: {
    foundation: fnd.length,
    sv: sv.length,
    uvm: uvm.length,
    soc: soc.length,
  },
  chapters: nodes,
};

const actualQuizMap = new Map();
for (const ch of [...fnd, ...sv, ...uvm, ...soc]) {
  actualQuizMap.set(ch.id, (ch.quiz || []).length);
}

const validation = validateCurriculumGraph(graph, actualQuizMap);
if (!validation.valid) {
  console.error('Curriculum graph validation FAILED:', JSON.stringify(validation.errors.slice(0, 10), null, 2));
  process.exit(1);
}

const outPath = path.join(publicDir, 'curriculumGraph.json');
fs.writeFileSync(outPath, `${JSON.stringify(graph, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  outPath: 'sv-uvm-app/public/curriculumGraph.json',
  totalChapters: graph.totalChapters,
  countsByCourse: graph.countsByCourse,
  validation: { valid: validation.valid, roots: validation.rootCount, errors: validation.errorCount },
}, null, 2));
