import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    calcAsyncFifoDepth,
    calcDdrTimingCycles,
    calcHighSpeedBandwidth,
    calcUartTimingMargin,
    LINK_PROTOCOL_PRESETS,
    splitAxi4KbBursts,
} from '../src/utils/siliconCalculatorsEngine.js';
import { buildDailyChallenge, gradeDailyChallenge } from '../src/utils/dailyChallengeEngine.js';
import { IP_PROTOCOLS } from '../src/data/ipProtocolsData.js';
import { canAccessCalculatorTab, createDefaultEntitlement } from '../src/utils/entitlements.js';
import {
    exportLearningProgressJson,
    importLearningProgressJson,
    readLearningProgress,
    recordDailyChallengeResult,
} from '../src/utils/learningProgress.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
    };
}

// 1. Async FIFO Depth & Gray Pointer
const fifo = calcAsyncFifoDepth({ writeMhz: 200, readMhz: 100, burstLen: 64, writeIdleCycles: 0, readIdleCycles: 0 });
assert.equal(fifo.readsDuringBurst, 32);
assert.equal(fifo.minDepth, 32);
assert.equal(fifo.safePowerOf2, 32);
assert.equal(fifo.grayPointerBits, 6);

// 2. High-Speed Bandwidth
assert.ok(LINK_PROTOCOL_PRESETS.length >= 8);
const pcie5 = calcHighSpeedBandwidth({ presetId: 'pcie-g5', lanes: 8, internalBusBits: 256 });
assert.equal(pcie5.rawLineRateGbps, 256);
assert.ok(pcie5.effectiveGBps > 31 && pcie5.effectiveGBps < 32);
assert.ok(pcie5.requiredInternalClkMhz > 980 && pcie5.requiredInternalClkMhz < 1000);

// 3. UART Drift Margin (pass vs fail)
const uartPass = calcUartTimingMargin({ sysClkMhz: 50, targetBaud: 115200, txOscErrorPct: 1.0, rxOscErrorPct: 1.0 });
assert.equal(uartPass.pass, true);
const uartFail = calcUartTimingMargin({ sysClkMhz: 50, targetBaud: 115200, txOscErrorPct: 3.0, rxOscErrorPct: 3.0 });
assert.equal(uartFail.pass, false);

// 4. DDR Timing Cycles
const ddr = calcDdrTimingCycles({ dataRateMtps: 6400, tClNs: 13.75, tRcdNs: 13.75, tRpNs: 13.75, tRasNs: 32, tRfcNs: 295, tRefiUs: 3.9 });
assert.equal(ddr.ckMhz, 3200);
assert.equal(ddr.cycles.nCL, 44);
assert.ok(ddr.latencyNs.rowConflictNs > ddr.latencyNs.rowHitNs);
assert.ok(ddr.refreshOverheadPct > 7 && ddr.refreshOverheadPct < 8);

// 5. AXI 4KB Boundary Auto-Splitter
const split = splitAxi4KbBursts({ startAddrHex: '0x10000FFC', totalBytes: 64, beatBytes: 4 });
assert.equal(split.crossed4KB, true);
assert.equal(split.burstCount, 2);
assert.equal(split.bursts[0].bytes, 4);
assert.equal(split.bursts[1].addrHex, '0x10001000');
assert.equal(split.bursts[1].bytes, 60);
assert.equal(split.bursts.reduce((s, b) => s + b.bytes, 0), 64);

// 6. Calculator Free/Pro Entitlement Boundaries
const freeState = createDefaultEntitlement();
const proState = { ...freeState, tier: 'pro', source: 'storekit2', verifiedReceipt: true };
assert.equal(canAccessCalculatorTab('async-fifo', freeState), true);
assert.equal(canAccessCalculatorTab('hs-bw', freeState), true);
assert.equal(canAccessCalculatorTab('uart-margin', freeState), false);
assert.equal(canAccessCalculatorTab('ddr-timing', freeState), false);
assert.equal(canAccessCalculatorTab('axi-4kb', proState), true);

// 7. Daily 5-Question Challenge Determinism, Grading & Persistence
const svChapters = JSON.parse(fs.readFileSync(new URL('../public/svChapters.json', import.meta.url), 'utf8'));
const uvmChapters = JSON.parse(fs.readFileSync(new URL('../public/uvmChapters.json', import.meta.url), 'utf8'));
const socChapters = JSON.parse(fs.readFileSync(new URL('../public/socChapters.json', import.meta.url), 'utf8'));

const dayA1 = buildDailyChallenge({ dateKey: '2026-12-27', svChapters, uvmChapters, socChapters, ipProtocols: IP_PROTOCOLS });
const dayA2 = buildDailyChallenge({ dateKey: '2026-12-27', svChapters, uvmChapters, socChapters, ipProtocols: IP_PROTOCOLS });
const dayB = buildDailyChallenge({ dateKey: '2026-12-28', svChapters, uvmChapters, socChapters, ipProtocols: IP_PROTOCOLS });

assert.equal(dayA1.total, 5);
assert.deepEqual(dayA1.items.map(i => i.key), dayA2.items.map(i => i.key), 'Same date must be deterministic');
assert.notDeepEqual(dayA1.items.map(i => i.key), dayB.items.map(i => i.key), 'Different dates must produce different sprints');
assert.ok(dayA1.items.some(i => i.sourceType === 'ip-protocol'), 'Daily sprint must include IP Protocol questions');

const answers = Object.fromEntries(dayA1.items.map((item, idx) => [idx, idx === 0 ? (item.answer + 1) % 4 : item.answer]));
const graded = gradeDailyChallenge(dayA1.items, answers);
assert.equal(graded.score, 4);
assert.equal(graded.percent, 80);
assert.equal(graded.wrongPairs.length, 1);

const storage = createMemoryStorage();
recordDailyChallengeResult(storage, '2026-12-27', { score: graded.score, total: graded.total }, graded.wrongPairs, 1700000000000);
assert.equal(readLearningProgress(storage).dailyChallenges['2026-12-27'].score, 4);
const backup = exportLearningProgressJson(storage);
const storage2 = createMemoryStorage();
assert.equal(importLearningProgressJson(storage2, backup).progress.dailyChallenges['2026-12-27'].score, 4);

console.log('Silicon Calculators & Daily Challenge tests passed: 5 calculators, 4KB splitter, Free/Pro gates & deterministic daily sprint verified.');
