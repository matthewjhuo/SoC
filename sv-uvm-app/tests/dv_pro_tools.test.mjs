import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXAM_PRESETS, generateMockExam, gradeMockExam } from '../src/utils/mockExamEngine.js';
import { WAVEFORM_SCENARIOS } from '../src/data/waveformScenarios.js';
import {
    SPI_RAL_BLOCK,
    createInitialRalState,
    executeRalOp,
    generateUvmRegCode,
    toHex32,
} from '../src/utils/ralSimulator.js';
import {
    WHITEBOARD_PRESETS,
    buildWhiteboardDeck,
    summarizeWhiteboardSession,
} from '../src/utils/interviewWhiteboardEngine.js';
import {
    exportLearningProgressJson,
    importLearningProgressJson,
    readLearningProgress,
    recordInterviewSession,
    recordMockExamResult,
    setChapterNote,
} from '../src/utils/learningProgress.js';

const svChapters = JSON.parse(fs.readFileSync(new URL('../public/svChapters.json', import.meta.url), 'utf8'));
const uvmChapters = JSON.parse(fs.readFileSync(new URL('../public/uvmChapters.json', import.meta.url), 'utf8'));
const socChapters = JSON.parse(fs.readFileSync(new URL('../public/socChapters.json', import.meta.url), 'utf8'));
const interviewData = JSON.parse(fs.readFileSync(new URL('../public/interviewData.json', import.meta.url), 'utf8'));

// Deterministic PRNG for reproducible tests.
let seed = 42;
const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
};

// 1. Mock Exam Engine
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

// 2. Notes, Mock Exam History & Interview Whiteboard Persistence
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

// 3. Protocol Waveform & SVA Scenarios (12 cross-domain protocols: APB/AHB/AXI4/SPI/SVA/CDC/I2C/CPU/DDR5/PCIe)
assert.equal(WAVEFORM_SCENARIOS.length, 12);
for (const scenario of WAVEFORM_SCENARIOS) {
    const normalChecks = scenario.evaluate(scenario.signals.normal);
    assert.ok(normalChecks.length > 0, `${scenario.id}: normal checks empty`);
    assert.ok(normalChecks.every(c => c.pass), `${scenario.id}: normal waveform should pass all SVA checks`);

    const buggyChecks = scenario.evaluate(scenario.signals.buggy);
    assert.ok(buggyChecks.some(c => !c.pass), `${scenario.id}: buggy waveform must trigger at least one SVA failure`);
}

// 4. UVM RAL Simulator Engine (RW, RO, WO, W1C, RC, set/update, mirror, poke/peek, Predictor OFF)
let ral = createInitialRalState(SPI_RAL_BLOCK);
const ctrlReg = SPI_RAL_BLOCK.find(r => r.id === 'CTRL_REG');
const statusReg = SPI_RAL_BLOCK.find(r => r.id === 'STATUS_REG');
const intStatusReg = SPI_RAL_BLOCK.find(r => r.id === 'INT_STATUS_REG');

// Reset checks
assert.equal(toHex32(ral.STATUS_REG.dut), '0xA3000002');
assert.equal(toHex32(ral.CTRL_REG.dut), '0x00000308');

// RO ignores frontdoor write, poke overrides RO
({ nextState: ral } = executeRalOp(ral, statusReg, 'write', 0x00000000));
assert.equal(toHex32(ral.STATUS_REG.dut), '0xA3000002', 'RO field REV_ID must ignore frontdoor write');

// HW inject sets OVR_ERR (RC bit 4); peek does NOT clear RC; frontdoor mirror_check detects mismatch AND clears RC
({ nextState: ral } = executeRalOp(ral, statusReg, 'hw_inject', 1 << 4));
assert.equal((ral.STATUS_REG.dut & (1 << 4)) !== 0, true);
let peekRes = executeRalOp(ral, statusReg, 'peek');
assert.equal((peekRes.nextState.STATUS_REG.dut & (1 << 4)) !== 0, true, 'peek() must not trigger RC side-effect');
let mirrorRes = executeRalOp(ral, statusReg, 'mirror_check');
ral = mirrorRes.nextState;
assert.equal(mirrorRes.logEntry.mismatch, true, 'mirror(UVM_CHECK) must detect HW drift');
assert.equal((ral.STATUS_REG.dut & (1 << 4)) === 0, true, 'frontdoor read/mirror must clear RC bit');

// W1C behavior on INT_STATUS_REG
({ nextState: ral } = executeRalOp(ral, intStatusReg, 'hw_inject', 0b0101));
({ nextState: ral } = executeRalOp(ral, intStatusReg, 'write', 0b0001));
assert.equal(ral.INT_STATUS_REG.dut, 0b0100, 'W1C must clear bit 0 while leaving bit 2 intact');

// set() + update() behavior and WO read-as-0
({ nextState: ral } = executeRalOp(ral, ctrlReg, 'set', 0x00000319));
assert.equal(toHex32(ral.CTRL_REG.dut), '0x00000308', 'set() alone must not write DUT');
({ nextState: ral } = executeRalOp(ral, ctrlReg, 'update'));
assert.equal(toHex32(ral.CTRL_REG.dut), '0x00000319', 'update() must write desired value to DUT');
const readCtrl = executeRalOp(ral, ctrlReg, 'read');
assert.equal((readCtrl.logEntry.readData & (1 << 4)), 0, 'WO bit FIFO_CLR must read back as 0');

// Auto-predict OFF causes mirror drift
({ nextState: ral } = executeRalOp(ral, ctrlReg, 'write', 0x00000101, { autoPredict: false }));
assert.notEqual(ral.CTRL_REG.dut, ral.CTRL_REG.mirrored, 'Predictor OFF must leave mirror stale');

// Generated UVM RAL code contains configure calls for all fields
const svCode = generateUvmRegCode(intStatusReg);
assert.ok(svCode.includes('extends uvm_reg') && svCode.includes('"W1C"'));

// 5. Interview Whiteboard Engine & Persistence
for (const preset of WHITEBOARD_PRESETS) {
    const built = buildWhiteboardDeck(interviewData, preset.id, rng);
    assert.equal(built.deck.length, preset.count, `${preset.id}: unexpected whiteboard deck count`);
    assert.equal(new Set(built.deck.map(d => d.id)).size, preset.count, `${preset.id}: duplicate whiteboard questions`);
    const ratings = Object.fromEntries(built.deck.map((item, idx) => [item.id, (idx % 3) + 1]));
    const summary = summarizeWhiteboardSession(built.deck, ratings, 420);
    assert.equal(summary.strong + summary.medium + summary.weak, preset.count);
    assert.equal(summary.weakQuestions.length, summary.weak);
}

const wbRec = recordInterviewSession(memStorage, {
    presetId: 'mixed-5',
    label: '綜合白板衝刺',
    total: 5,
    strong: 3,
    medium: 1,
    weak: 1,
    readinessPercent: 80,
    durationSec: 510,
}, Date.parse('2026-12-02T15:00:00Z'));
assert.equal(wbRec.saved, true);
assert.equal(readLearningProgress(memStorage).interviewHistory[0].readinessPercent, 80);

// Export/Import roundtrip retains interviewHistory
const exported = exportLearningProgressJson(memStorage);
const reimported = importLearningProgressJson(memStorage, exported);
assert.equal(reimported.imported, true);
assert.equal(reimported.progress.interviewHistory.length, 1);

console.log(`DV pro tools passed: ${EXAM_PRESETS.length} exam presets, ${WAVEFORM_SCENARIOS.length} protocol waveform SVA labs, ${SPI_RAL_BLOCK.length} UVM RAL registers, and ${WHITEBOARD_PRESETS.length} whiteboard interview presets verified.`);
