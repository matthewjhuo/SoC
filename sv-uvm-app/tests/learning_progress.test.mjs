import assert from 'node:assert/strict';
import {
    clearLearningProgress,
    exportLearningProgressJson,
    getQuizMetrics,
    getStudyStreak,
    getWrongQuestionCount,
    importLearningProgressJson,
    readLearningProgress,
    recordQuizAttempt,
    resolveWrongQuestion,
    setChapterCompleted,
    PROGRESS_KEY,
    LEGACY_PROGRESS_KEY,
} from '../src/utils/learningProgress.js';

const values = new Map();
const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
};

assert.deepEqual(readLearningProgress(storage), { version: 1, completed: {}, quizzes: {}, wrongQuestions: {}, studyDays: [] });
values.set(LEGACY_PROGRESS_KEY, JSON.stringify({ 'sv-ch1': true, 'sv-ch2': false }));
assert.deepEqual(readLearningProgress(storage).completed, { 'sv-ch1': true });
assert.equal(setChapterCompleted(storage, 'uvm-ch1', true, Date.parse('2026-12-01T10:00:00Z')).saved, true);
assert.deepEqual(readLearningProgress(storage).completed, { 'sv-ch1': true, 'uvm-ch1': true });
assert.equal(setChapterCompleted(storage, 'sv-ch1', false).saved, true);
assert.deepEqual(readLearningProgress(storage).completed, { 'uvm-ch1': true });

recordQuizAttempt(storage, 'uvm-ch1', 2, 5, Date.parse('2026-12-01T12:00:00Z'), [0, 2, 4]);
recordQuizAttempt(storage, 'uvm-ch1', 4, 5, Date.parse('2026-12-02T09:00:00Z'), [2]);
recordQuizAttempt(storage, 'uvm-ch1', 3, 5, Date.parse('2026-12-02T11:00:00Z'), [1, 2]);
const record = readLearningProgress(storage).quizzes['uvm-ch1'];
assert.deepEqual(record.first, { score: 2, total: 5 });
assert.deepEqual(record.latest, { score: 3, total: 5 });
assert.deepEqual(record.best, { score: 4, total: 5 });
assert.equal(record.attempts, 3);
assert.deepEqual(readLearningProgress(storage).wrongQuestions['uvm-ch1'], [1, 2]);
assert.equal(getWrongQuestionCount(readLearningProgress(storage)), 2);

resolveWrongQuestion(storage, 'uvm-ch1', 1, Date.parse('2026-12-02T12:00:00Z'));
assert.deepEqual(readLearningProgress(storage).wrongQuestions['uvm-ch1'], [2]);
assert.equal(getWrongQuestionCount(readLearningProgress(storage)), 1);

const streak = getStudyStreak(readLearningProgress(storage), Date.parse('2026-12-02T15:00:00Z'));
assert.equal(streak.currentStreak, 2);
assert.equal(streak.longestStreak, 2);
assert.equal(streak.totalDays, 2);

assert.deepEqual(getQuizMetrics([{ id: 'uvm-ch1' }], readLearningProgress(storage)),
    { attempted: 1, first: 40, latest: 60, improvement: 20 });
assert.deepEqual(getQuizMetrics([{ id: 'sv-ch2' }], readLearningProgress(storage)),
    { attempted: 0, first: null, latest: null, improvement: null });
assert.throws(() => recordQuizAttempt(storage, 'sv-ch2', 6, 5), RangeError);

const exportedText = exportLearningProgressJson(storage, '2026-12-02T00:00:00.000Z');
const exported = JSON.parse(exportedText);
assert.equal(exported.exportedAt, '2026-12-02T00:00:00.000Z');
assert.equal(exported.storageKey, PROGRESS_KEY);
assert.deepEqual(exported.wrongQuestions['uvm-ch1'], [2]);

assert.equal(clearLearningProgress(storage).cleared, true);
assert.deepEqual(readLearningProgress(storage), { version: 1, completed: {}, quizzes: {}, wrongQuestions: {}, studyDays: [] });

assert.equal(importLearningProgressJson(storage, '{broken').imported, false);
assert.equal(importLearningProgressJson(storage, '{"version": 99}').imported, false);
const restored = importLearningProgressJson(storage, exportedText);
assert.equal(restored.imported, true);
assert.deepEqual(readLearningProgress(storage).wrongQuestions['uvm-ch1'], [2]);
assert.equal(readLearningProgress(storage).quizzes['uvm-ch1'].attempts, 3);

values.set(PROGRESS_KEY, '{broken');
assert.deepEqual(readLearningProgress(storage).completed, {});
values.set(PROGRESS_KEY, JSON.stringify({ version: 1, completed: { 'sv-ch1': true }, quizzes: { broken: { attempts: 1 } } }));
assert.deepEqual(readLearningProgress(storage).quizzes, {});

const blockedStorage = {
    getItem: () => { throw new Error('Storage blocked'); },
    setItem: () => { throw new Error('Storage blocked'); },
    removeItem: () => { throw new Error('Storage blocked'); },
};
assert.equal(clearLearningProgress(blockedStorage).cleared, false);
assert.equal(importLearningProgressJson(blockedStorage, exportedText).imported, false);
assert.deepEqual(readLearningProgress(blockedStorage), { version: 1, completed: {}, quizzes: {}, wrongQuestions: {}, studyDays: [] });
assert.equal(setChapterCompleted(blockedStorage, 'sv-ch1', true).saved, false);
console.log('Learning progress migration, scoring, wrong-question bank, streak, export/import and recovery passed.');
