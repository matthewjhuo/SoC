import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    BUG_HUNT_CHALLENGES,
    SV_EVENT_REGIONS,
    SV_EVENT_SCENARIOS,
    UVM_PHASE_MODES,
} from '../src/data/dvStudioData.js';
import { evaluateBugHuntSubmission, simulateUvmPhaseRun } from '../src/utils/dvStudioEngine.js';
import {
    canAccessDvStudioBugHunt,
    canAccessDvStudioEventScenario,
    createDefaultEntitlement,
} from '../src/utils/entitlements.js';
import {
    exportLearningProgressJson,
    importLearningProgressJson,
    readLearningProgress,
    recordBugHuntSolved,
    recordLastVisitedChapter,
    recordQuizAttempt,
    setChapterCompleted,
} from '../src/utils/learningProgress.js';
import { computeCompetencyRadar, computeStudyTracksProgress, STUDY_TRACKS } from '../src/utils/learningAnalytics.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
    };
}

// 1. SV Event Queue scenarios & Free/Pro boundaries
assert.equal(SV_EVENT_REGIONS.length, 7);
assert.equal(SV_EVENT_SCENARIOS.length, 4);
for (const sc of SV_EVENT_SCENARIOS) {
    assert.equal(sc.steps.length, 7, `${sc.id} must cover all 7 IEEE 1800 regions`);
}
const freeState = createDefaultEntitlement();
const proState = { ...freeState, tier: 'pro', source: 'storekit2', verifiedReceipt: true };
assert.equal(canAccessDvStudioEventScenario(0, freeState), true);
assert.equal(canAccessDvStudioEventScenario(1, freeState), true);
assert.equal(canAccessDvStudioEventScenario(2, freeState), false);
assert.equal(canAccessDvStudioEventScenario(3, proState), true);

// 2. UVM Phase & Objection simulator
assert.equal(UVM_PHASE_MODES.length, 3);
assert.equal(simulateUvmPhaseRun('normal-drain').verdict, 'CLEAN_COMPLETION');
assert.equal(simulateUvmPhaseRun('missing-raise').verdict, 'ZERO_TIME_EXIT_TRAP');
assert.equal(simulateUvmPhaseRun('missing-drop').verdict, 'OBJECTION_HANG_TIMEOUT');

// 3. Bug-Hunt challenges & evaluator
assert.equal(BUG_HUNT_CHALLENGES.length, 6);
assert.equal(canAccessDvStudioBugHunt(0, freeState), true);
assert.equal(canAccessDvStudioBugHunt(1, freeState), true);
assert.equal(canAccessDvStudioBugHunt(2, freeState), false);
assert.equal(canAccessDvStudioBugHunt(5, proState), true);

for (const ch of BUG_HUNT_CHALLENGES) {
    const pass = evaluateBugHuntSubmission(ch, ch.buggyLines[0], ch.correctOptionIndex);
    assert.equal(pass.passed, true, `${ch.id} should pass with exact line + cause`);
    const wrongLine = evaluateBugHuntSubmission(ch, 1, ch.correctOptionIndex);
    if (!ch.buggyLines.includes(1)) {
        assert.equal(wrongLine.passed, false);
        assert.equal(wrongLine.causeCorrect, true);
        assert.equal(wrongLine.lineCorrect, false);
    }
}

// 4. Progress persistence (lastVisited & bugHuntSolved) + backup round-trip
const storage = createMemoryStorage();
recordLastVisitedChapter(storage, { course: 'sv', chapterId: 'sv-ch3', title: '封包陣列' }, 1700000000000);
recordBugHuntSolved(storage, 'bug-blocking-ff', 1700000000000);
setChapterCompleted(storage, 'sv-ch1', true, 1700000000000);
recordQuizAttempt(storage, 'sv-ch1', 7, 7, 1700000000000, []);

const saved = readLearningProgress(storage);
assert.equal(saved.lastVisited?.chapterId, 'sv-ch3');
assert.equal(saved.bugHuntSolved['bug-blocking-ff'], true);

const backupJson = exportLearningProgressJson(storage);
const storage2 = createMemoryStorage();
const imported = importLearningProgressJson(storage2, backupJson);
assert.equal(imported.imported, true);
assert.equal(imported.progress.lastVisited?.chapterId, 'sv-ch3');
assert.equal(imported.progress.bugHuntSolved['bug-blocking-ff'], true);

// 5. Study Tracks & 6-Dimension Competency Radar against real 275-chapter datasets
const svChapters = JSON.parse(fs.readFileSync(new URL('../public/svChapters.json', import.meta.url), 'utf8'));
const uvmChapters = JSON.parse(fs.readFileSync(new URL('../public/uvmChapters.json', import.meta.url), 'utf8'));
const socChapters = JSON.parse(fs.readFileSync(new URL('../public/socChapters.json', import.meta.url), 'utf8'));

const tracks = computeStudyTracksProgress(saved, { svChapters, uvmChapters, socChapters });
assert.equal(tracks.length, STUDY_TRACKS.length);
assert.ok(tracks[0].done >= 1, 'Expected sv-ch1 completion reflected in starter track');

const radar = computeCompetencyRadar(saved, { svChapters, uvmChapters, socChapters });
assert.equal(radar.axes.length, 6);
assert.ok(radar.overall >= 0 && radar.overall <= 100);
assert.ok(radar.recommendedFocus?.route?.startsWith('/'));

console.log(`DV Studio & Learning Analytics tests passed: ${SV_EVENT_SCENARIOS.length} event scenarios, ${UVM_PHASE_MODES.length} UVM phase modes, ${BUG_HUNT_CHALLENGES.length} bug-hunt labs, ${tracks.length} tracks, 6-axis radar verified.`);
