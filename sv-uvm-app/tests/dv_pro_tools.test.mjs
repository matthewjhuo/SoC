import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXAM_PRESETS, generateMockExam, gradeMockExam } from '../src/utils/mockExamEngine.js';
import { WAVEFORM_SCENARIOS } from '../src/data/waveformScenarios.js';
import { readLearningProgress, recordMockExamResult, setChapterNote } from '../src/utils/learningProgress.js';

const svChapters = JSON.parse(fs.readFileSync(new URL('../public/svChapters.json', import.meta.url), 'utf8'));
const uvmChapters = JSON.parse(fs.readFileSync(new URL('../public/uvmChapters.json', import.meta.url), 'utf8'));
const socChapters = JSON.parse(fs.readFileSync(new URL('../public/socChapters.json', import.meta.url), 'utf8'));

// Deterministic PRNG for reproducible tests.
let seed = 42;
const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
};

for (const preset of EXAM_PRESETS) {
    const expectedTotal = preset.distribution.sv + preset.distribution.uvm + preset.distribution.soc;
    const exam = generateMockExam({ presetId: preset.id, svChapters, uvmChapters, socChapters, rng });
    assert.equal(exam.questions.length, expectedTotal, `${preset.id}: unexpected question count`);
    assert.equal(new Set(exam.questions.map(q => q.key)).size, expectedTotal, `${preset.id}: duplicate questions sampled`);

    const answers = {};
    exam.questions.forEach((item, idx) => {
        answers[idx] = idx % 2 === 0 ? item.question.answer : (item.question.answer + 1) % 4;
    });
    const graded = gradeMockExam(exam.questions, answers);
    assert.equal(graded.total, expectedTotal);
    assert.equal(graded.score + graded.wrongPairs.length, expectedTotal);
    assert.ok(graded.domainBreakdown.length > 0);
}

// Verify notes and mock exam history persistence + wrong-question bank sync.
const map = new Map();
const memStorage = {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: k => map.delete(k),
};
assert.equal(setChapterNote(memStorage, 'sv-ch1', '重點：always_ff 用 <=，always_comb 用 =').saved, true);
assert.equal(readLearningProgress(memStorage).notes['sv-ch1'], '重點：always_ff 用 <=，always_comb 用 =');
assert.equal(setChapterNote(memStorage, 'sv-ch1', '   ').saved, true);
assert.equal(readLearningProgress(memStorage).notes['sv-ch1'], undefined);

const examRes = recordMockExamResult(
    memStorage,
    { presetId: 'dv-full', label: 'IC 大廠 DV 全真綜合模擬考', score: 24, total: 30, durationSec: 600 },
    [{ chapterId: 'soc-ch3', questionIndex: 1 }, { chapterId: 'uvm-ch1', questionIndex: 0 }],
    Date.parse('2026-12-02T14:00:00Z'),
);
assert.equal(examRes.saved, true);
const saved = readLearningProgress(memStorage);
assert.equal(saved.examHistory.length, 1);
assert.equal(saved.examHistory[0].percent, 80);
assert.deepEqual(saved.wrongQuestions['soc-ch3'], [1]);
assert.deepEqual(saved.wrongQuestions['uvm-ch1'], [0]);

// Verify every waveform scenario passes in normal mode and catches injected bug in buggy mode.
assert.equal(WAVEFORM_SCENARIOS.length, 5);
for (const scenario of WAVEFORM_SCENARIOS) {
    const normalChecks = scenario.evaluate(scenario.signals.normal);
    assert.ok(normalChecks.length > 0, `${scenario.id}: normal checks empty`);
    assert.ok(normalChecks.every(c => c.pass), `${scenario.id}: normal waveform should pass all SVA checks`);

    const buggyChecks = scenario.evaluate(scenario.signals.buggy);
    assert.ok(buggyChecks.some(c => !c.pass), `${scenario.id}: buggy waveform must trigger at least one SVA failure`);
}

console.log(`DV pro tools passed: ${EXAM_PRESETS.length} exam presets, notes/history sync, and ${WAVEFORM_SCENARIOS.length} protocol waveform SVA labs verified.`);
