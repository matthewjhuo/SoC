// M4-05 Curriculum Graph Alignment, Multi-Component Time Estimation & Adaptive Spaced Repetition Tests
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEARNING_PATHS, getLearningPathById } from '../src/data/learningPaths.js';
import { BOOTCAMP_24_WEEKS } from '../src/data/bootcampPlan.js';
import {
  SPACED_REPETITION_INTERVALS_DAYS,
  estimateLearningTime,
  computeNextReviewSchedule,
  buildAdaptiveLearningPlan,
} from '../src/utils/adaptiveLearningEngine.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'sv-uvm-app', 'public', 'curriculumGraph.json'), 'utf8'));

// 1. M4-05B: Bootcamp Path and 24-Week Required Chapters are 100% aligned (single source of truth)
const bootcampPath = getLearningPathById('verification-engineer-bootcamp');
const uniqueWeekReq = [...new Set(BOOTCAMP_24_WEEKS.flatMap(w => w.requiredChapters))];
assert.deepEqual(bootcampPath.chapterIds, uniqueWeekReq, 'Bootcamp path must match 24-week requiredChapters 1:1');
for (const p of LEARNING_PATHS) {
  assert.ok(p.objective && p.targetAudience && p.entryRequirements);
  assert.ok(Array.isArray(p.requiredChapters) && Array.isArray(p.optionalChapters));
  assert.ok(Array.isArray(p.requiredProjects) && Array.isArray(p.exitCompetencies));
}

// 2. M4-05C: Multi-component time estimation separates Reading/Quiz from Full Training Hours
const timeEst = estimateLearningTime({}, graph, { pathId: 'verification-engineer-bootcamp', weeklyHours: 10 });
assert.ok(timeEst.readingHours > 0 && timeEst.quizHours > 0);
assert.ok(timeEst.practiceHours > 0 && timeEst.debugHours > 0 && timeEst.projectHours > 0);
assert.ok(timeEst.totalTrainingHours >= 169);
assert.ok(timeEst.remainingTrainingHours > timeEst.remainingReadingAndQuizHours, 'Full training hours must exceed reading+quiz hours alone');
assert.equal(timeEst.isEstimateOnly, true);

// 3. M4-05D: Spaced repetition intervals & Adaptive engine (unassessed != weak!)
assert.deepEqual(SPACED_REPETITION_INTERVALS_DAYS, [1, 3, 7, 14, 30]);
const srErr = computeNextReviewSchedule({ latest: { score: 2, total: 5 }, attempts: 3 }, 3);
assert.equal(srErr.intervalDays, 1, 'Active wrong questions must reset interval to 1 day');
const srMastered = computeNextReviewSchedule({ latest: { score: 5, total: 5 }, attempts: 4 }, 0);
assert.equal(srMastered.intervalDays, 30, 'Repeated high accuracy advances to 30-day interval');

const emptyAdaptive = buildAdaptiveLearningPlan({}, graph);
assert.equal(emptyAdaptive.weakSkills.length, 0, 'Unassessed chapters must NEVER be labeled as weak skills');
assert.equal(emptyAdaptive.suggestedNextLab, '/first-rtl-lab');

console.log('M4-05 Curriculum Alignment, Multi-Component Time Estimation & Adaptive Spaced Repetition tests PASSED.');
