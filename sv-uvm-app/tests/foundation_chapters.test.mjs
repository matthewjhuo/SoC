// Chapter 0 Foundation Curriculum Automated Verification Suite (M2-01)
// Validates all 12 original chapters, all 10 required pedagogical sections/fields,
// quiz quality metrics (0 leaks, 0 dupes, balanced lengths), and real Icarus L3 simulation
// for all 11 applicable SystemVerilog labs (fnd-ch1..fnd-ch11).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FOUNDATION_CHAPTERS } from '../data_sources/foundationChaptersSource.js';
import { assertDeterministicSimPass } from './independent_labs.test.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const jsonPath = path.join(rootDir, 'sv-uvm-app', 'public', 'foundationChapters.json');
const chapters = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const expectedNormalized = FOUNDATION_CHAPTERS.map(ch => ({
  ...ch,
  quiz: (ch.quiz || []).map(item => ({
    question: item.question ?? item.q,
    options: item.options,
    answer: item.answer ?? item.ans,
    explanation: item.explanation ?? item.exp,
  })),
}));
assert.deepEqual(chapters, expectedNormalized, 'foundationChapters.json is out of sync with foundationChaptersSource.js');
assert.equal(chapters.length, 12, 'Chapter 0 must contain exactly 12 chapters');

const expectedTopics = [
  'Semiconductor Introduction',
  'Transistor and CMOS',
  'Binary and Hexadecimal',
  'Boolean Algebra and Logic Gates',
  'Combinational Logic',
  'Sequential Logic',
  'Clock and Reset',
  'Setup and Hold Time',
  'Finite State Machine',
  'RTL and HDL',
  'Simulation and Waveform',
  'Linux and EDA Fundamentals',
];

const seenIds = new Set();
const seenQuestions = new Set();
let totalQuizzes = 0;
let uniqueLongest = 0;
let simPassed = 0;

const tmpBase = path.join(rootDir, '.tmp');
fs.mkdirSync(tmpBase, { recursive: true });
const tmpDir = fs.mkdtempSync(path.join(tmpBase, 'soc-fnd-labs-'));
const createdFiles = [];

try {
  chapters.forEach((ch, idx) => {
    assert.equal(ch.id, `fnd-ch${idx + 1}`, `Unexpected chapter id at index ${idx}`);
    assert.ok(!seenIds.has(ch.id), `Duplicate chapter id: ${ch.id}`);
    seenIds.add(ch.id);
    assert.ok(ch.title.includes(expectedTopics[idx]), `${ch.id} title missing topic "${expectedTopics[idx]}"`);

    // Verify all 10 required pedagogical elements
    assert.ok(Array.isArray(ch.learningObjectives) && ch.learningObjectives.length >= 3, `${ch.id}: missing learningObjectives`);
    assert.ok(Array.isArray(ch.prerequisites), `${ch.id}: missing prerequisites`);
    assert.ok(Number.isInteger(ch.estimatedMinutes) && ch.estimatedMinutes >= 20, `${ch.id}: invalid estimatedMinutes`);
    assert.ok(ch.masteryCriteria && typeof ch.masteryCriteria.minQuizAccuracy === 'number' && ch.masteryCriteria.summary, `${ch.id}: missing masteryCriteria`);
    assert.ok(Array.isArray(ch.sections) && ch.sections.length >= 3, `${ch.id}: expected Theory, Practical Example, Common Mistakes sections`);
    assert.ok(ch.sections.some(s => typeof s.mermaid === 'string' && s.mermaid.trim().length > 20), `${ch.id}: missing interactive Mermaid diagram`);
    assert.ok(ch.sections.some(s => typeof s.code === 'string' && s.code.trim().length > 40), `${ch.id}: missing practical code example`);
    assert.ok(ch.sections.some(s => /常見誤區/.test(s.title)), `${ch.id}: missing Common Mistakes section`);

    // Quiz checks (strict Quiz.jsx schema: question, options, answer, explanation)
    assert.ok(Array.isArray(ch.quiz) && ch.quiz.length >= 5, `${ch.id}: expected >= 5 quizzes`);
    for (const q of ch.quiz) {
      totalQuizzes++;
      assert.ok(typeof q.question === 'string' && q.question.trim().length >= 10);
      assert.ok(!seenQuestions.has(q.question.trim()), `Duplicate foundation quiz: ${q.question}`);
      seenQuestions.add(q.question.trim());
      assert.ok(Array.isArray(q.options) && q.options.length === 4);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
      assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length >= 15, `${ch.id}: missing detailed explanation`);
      for (const opt of q.options) {
        assert.doesNotMatch(opt, /[（(]\s*(?:正解|正確答案|答案|錯[!！]|錯誤)/, `${ch.id}: hint leakage detected in "${opt}"`);
      }
      const lens = q.options.map(o => o.trim().length);
      const maxLen = Math.max(...lens);
      if (lens[q.answer] === maxLen && lens.filter(l => l === maxLen).length === 1) uniqueLongest++;
    }

    // Real Icarus L3 simulation for all executable SV labs
    const simSec = ch.sections.find(s => s.simulator === 'icarus' && s.code && s.top);
    if (simSec) {
      const svFile = path.join(tmpDir, `${ch.id}.sv`);
      const vvpFile = path.join(tmpDir, `${ch.id}.vvp`);
      fs.writeFileSync(svFile, simSec.code, 'utf8');
      createdFiles.push(svFile, vvpFile);
      execFileSync('iverilog', ['-g2012', '-s', simSec.top, '-o', vvpFile, svFile], {
        cwd: tmpDir, timeout: 15000, stdio: 'pipe',
      });
      const out = execFileSync('vvp', [vvpFile], {
        cwd: tmpDir, timeout: 15000, encoding: 'utf8', stdio: 'pipe',
      });
      assertDeterministicSimPass(ch.id, out);
      simPassed++;
    }
  });

  assert.equal(simPassed, 11, 'Expected 11 simulated Icarus SV labs in Chapter 0 (fnd-ch1..fnd-ch11)');
  const uniqueRate = (uniqueLongest / totalQuizzes) * 100;
  assert.ok(uniqueRate <= 35, `Foundation quizzes Unique Longest rate ${uniqueRate.toFixed(2)}% exceeds 35% threshold`);

  console.log(`Foundation Chapter 0 passed: 12 chapters, ${totalQuizzes} original quizzes (Unique Longest=${uniqueRate.toFixed(2)}%, 0 leaks, 0 dupes), ${simPassed}/11 SV labs L3 simulated PASS.`);
} finally {
  try {
    for (const f of createdFiles) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    if (fs.existsSync(tmpDir)) fs.rmdirSync(tmpDir);
  } catch {}
}
