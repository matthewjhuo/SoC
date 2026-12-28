export const PROGRESS_KEY = 'soc_learning_progress_v1';
export const LEGACY_PROGRESS_KEY = 'sv_uvm_progress';
export const PROGRESS_EVENT = 'soc-learning-progress-changed';

const emptyProgress = () => ({
    version: 1,
    completed: {},
    quizzes: {},
    wrongQuestions: {},
    studyDays: [],
    bookmarks: {},
    notes: {},
    examHistory: [],
    interviewHistory: [],
    lastVisited: null,
    bugHuntSolved: {},
    protocolsMastered: {},
    dailyChallenges: {},
});
const isScore = value => Number.isInteger(value?.score) && Number.isInteger(value?.total) &&
    value.total > 0 && value.score >= 0 && value.score <= value.total;
const isDateKey = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function formatDateKey(now = Date.now()) {
    const d = new Date(now);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function sanitizeWrongQuestions(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const [chapterId, indices] of Object.entries(raw)) {
        if (!Array.isArray(indices)) continue;
        const clean = [...new Set(indices.filter(n => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b);
        if (clean.length) out[chapterId] = clean;
    }
    return out;
}

function sanitizeStudyDays(raw) {
    if (!Array.isArray(raw)) return [];
    return [...new Set(raw.filter(isDateKey))].sort();
}

function sanitizeBookmarks(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([, saved]) => saved === true));
}

function sanitizeNotes(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const [chapterId, text] of Object.entries(raw)) {
        if (typeof text !== 'string') continue;
        const trimmed = text.slice(0, 4000);
        if (trimmed.trim()) out[chapterId] = trimmed;
    }
    return out;
}

function sanitizeExamHistory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter(item =>
            item && typeof item === 'object' &&
            typeof item.presetId === 'string' &&
            typeof item.label === 'string' &&
            Number.isInteger(item.score) &&
            Number.isInteger(item.total) &&
            item.total > 0 &&
            item.score >= 0 &&
            item.score <= item.total)
        .slice(0, 30);
}

function sanitizeInterviewHistory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter(item =>
            item && typeof item === 'object' &&
            typeof item.presetId === 'string' &&
            typeof item.label === 'string' &&
            Number.isInteger(item.total) &&
            item.total > 0 &&
            Number.isInteger(item.readinessPercent) &&
            item.readinessPercent >= 0 &&
            item.readinessPercent <= 100)
        .slice(0, 30);
}

function sanitizeLastVisited(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!['foundation', 'sv', 'uvm', 'soc'].includes(raw.course)) return null;
    if (typeof raw.chapterId !== 'string' || !raw.chapterId.trim()) return null;
    return {
        course: raw.course,
        chapterId: raw.chapterId.trim().slice(0, 80),
        title: typeof raw.title === 'string' ? raw.title.slice(0, 140) : raw.chapterId.trim(),
        visitedAt: Number.isFinite(raw.visitedAt) ? raw.visitedAt : 0,
    };
}

function sanitizeBugHuntSolved(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([k, v]) => typeof k === 'string' && k.length > 0 && v === true));
}

function sanitizeProtocolsMastered(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([k, v]) => typeof k === 'string' && k.length > 0 && v === true));
}

function sanitizeDailyChallenges(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    for (const [dateKey, rec] of Object.entries(raw)) {
        if (!isDateKey(dateKey) || !isScore(rec)) continue;
        out[dateKey] = {
            score: rec.score,
            total: rec.total,
            completedAt: Number.isFinite(rec.completedAt) ? rec.completedAt : 0,
        };
    }
    return out;
}

function sanitizeProgressObject(data) {
    if (data?.version !== 1 || !data.completed || !data.quizzes ||
        typeof data.completed !== 'object' || Array.isArray(data.completed) ||
        typeof data.quizzes !== 'object' || Array.isArray(data.quizzes)) {
        return null;
    }
    return {
        version: 1,
        completed: Object.fromEntries(Object.entries(data.completed).filter(([, done]) => done === true)),
        quizzes: Object.fromEntries(Object.entries(data.quizzes).filter(([, record]) =>
            isScore(record?.first) && isScore(record?.latest) && isScore(record?.best) &&
            Number.isInteger(record?.attempts) && record.attempts > 0)),
        wrongQuestions: sanitizeWrongQuestions(data.wrongQuestions),
        studyDays: sanitizeStudyDays(data.studyDays),
        bookmarks: sanitizeBookmarks(data.bookmarks),
        notes: sanitizeNotes(data.notes),
        examHistory: sanitizeExamHistory(data.examHistory),
        interviewHistory: sanitizeInterviewHistory(data.interviewHistory),
        lastVisited: sanitizeLastVisited(data.lastVisited),
        bugHuntSolved: sanitizeBugHuntSolved(data.bugHuntSolved),
        protocolsMastered: sanitizeProtocolsMastered(data.protocolsMastered),
        dailyChallenges: sanitizeDailyChallenges(data.dailyChallenges),
    };
}

function appendStudyDay(days, now) {
    const key = formatDateKey(now);
    return days.includes(key) ? days : [...days, key].sort();
}

export function readLearningProgress(storage) {
    try {
        const source = storage ?? globalThis.localStorage;
        const saved = source.getItem(PROGRESS_KEY);
        if (saved) {
            let data;
            try { data = JSON.parse(saved); } catch { /* Fall back to legacy progress. */ }
            const clean = sanitizeProgressObject(data);
            if (clean) return clean;
        }
        const legacy = JSON.parse(source.getItem(LEGACY_PROGRESS_KEY) || 'null');
        if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
            return {
                ...emptyProgress(),
                completed: Object.fromEntries(Object.entries(legacy).filter(([, done]) => done === true)),
            };
        }
    } catch {
        // Corrupt or unavailable browser storage must never prevent a lesson from loading.
    }
    return emptyProgress();
}

function saveLearningProgress(storage, progress) {
    try {
        (storage ?? globalThis.localStorage).setItem(PROGRESS_KEY, JSON.stringify(progress));
        if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROGRESS_EVENT));
        return true;
    } catch {
        return false;
    }
}

export function setChapterCompleted(storage, chapterId, completed, now = Date.now()) {
    const next = readLearningProgress(storage);
    next.completed = { ...next.completed };
    if (completed) {
        next.completed[chapterId] = true;
        next.studyDays = appendStudyDay(next.studyDays, now);
    } else {
        delete next.completed[chapterId];
    }
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordQuizAttempt(storage, chapterId, score, total, now = Date.now(), wrongIndices = null) {
    if (!Number.isInteger(score) || !Number.isInteger(total) || total <= 0 || score < 0 || score > total) {
        throw new RangeError('Invalid quiz score');
    }
    const next = readLearningProgress(storage);
    const previous = next.quizzes[chapterId];
    const result = { score, total };
    next.quizzes = {
        ...next.quizzes,
        [chapterId]: {
            first: previous?.first ?? result,
            latest: result,
            best: !previous?.best || score / total >= previous.best.score / previous.best.total ? result : previous.best,
            attempts: (previous?.attempts ?? 0) + 1,
            lastAt: now,
        },
    };
    if (Array.isArray(wrongIndices)) {
        const cleanWrong = [...new Set(wrongIndices.filter(n => Number.isInteger(n) && n >= 0 && n < total))].sort((a, b) => a - b);
        next.wrongQuestions = { ...next.wrongQuestions };
        if (cleanWrong.length) next.wrongQuestions[chapterId] = cleanWrong;
        else delete next.wrongQuestions[chapterId];
    }
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function resolveWrongQuestion(storage, chapterId, questionIndex, now = Date.now()) {
    const next = readLearningProgress(storage);
    const current = next.wrongQuestions[chapterId] || [];
    const remaining = current.filter(i => i !== questionIndex);
    next.wrongQuestions = { ...next.wrongQuestions };
    if (remaining.length) next.wrongQuestions[chapterId] = remaining;
    else delete next.wrongQuestions[chapterId];
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function getWrongQuestionCount(progress) {
    return Object.values(progress?.wrongQuestions || {}).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
}

export function toggleChapterBookmark(storage, chapterId) {
    const next = readLearningProgress(storage);
    next.bookmarks = { ...next.bookmarks };
    if (next.bookmarks[chapterId]) delete next.bookmarks[chapterId];
    else next.bookmarks[chapterId] = true;
    return { progress: next, bookmarked: Boolean(next.bookmarks[chapterId]), saved: saveLearningProgress(storage, next) };
}

export function getBookmarkCount(progress) {
    return Object.keys(progress?.bookmarks || {}).length;
}

export function setChapterNote(storage, chapterId, text, now = Date.now()) {
    const next = readLearningProgress(storage);
    next.notes = { ...next.notes };
    const clean = String(text || '').slice(0, 4000);
    if (clean.trim()) {
        next.notes[chapterId] = clean;
        next.studyDays = appendStudyDay(next.studyDays, now);
    } else {
        delete next.notes[chapterId];
    }
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordMockExamResult(storage, summary, wrongPairs = [], now = Date.now()) {
    if (!Number.isInteger(summary?.score) || !Number.isInteger(summary?.total) || summary.total <= 0) {
        throw new RangeError('Invalid mock exam summary');
    }
    const next = readLearningProgress(storage);
    const entry = {
        id: `exam-${now}`,
        presetId: String(summary.presetId || 'custom'),
        label: String(summary.label || 'DV 模擬考'),
        score: summary.score,
        total: summary.total,
        percent: Math.round((summary.score / summary.total) * 100),
        durationSec: Math.max(0, Math.round(summary.durationSec || 0)),
        completedAt: now,
    };
    next.examHistory = [entry, ...(next.examHistory || [])].slice(0, 30);
    if (Array.isArray(wrongPairs) && wrongPairs.length) {
        next.wrongQuestions = { ...next.wrongQuestions };
        for (const pair of wrongPairs) {
            if (!pair?.chapterId || !Number.isInteger(pair.questionIndex) || pair.questionIndex < 0) continue;
            const merged = [...new Set([...(next.wrongQuestions[pair.chapterId] || []), pair.questionIndex])].sort((a, b) => a - b);
            next.wrongQuestions[pair.chapterId] = merged;
        }
    }
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, entry, saved: saveLearningProgress(storage, next) };
}

export function recordInterviewSession(storage, summary, now = Date.now()) {
    if (!Number.isInteger(summary?.total) || summary.total <= 0) {
        throw new RangeError('Invalid interview session summary');
    }
    const next = readLearningProgress(storage);
    const entry = {
        id: `interview-${now}`,
        presetId: String(summary.presetId || 'whiteboard'),
        label: String(summary.label || '白板面試實戰'),
        total: summary.total,
        strong: Math.max(0, Math.round(summary.strong || 0)),
        medium: Math.max(0, Math.round(summary.medium || 0)),
        weak: Math.max(0, Math.round(summary.weak || 0)),
        readinessPercent: Math.max(0, Math.min(100, Math.round(summary.readinessPercent || 0))),
        durationSec: Math.max(0, Math.round(summary.durationSec || 0)),
        completedAt: now,
    };
    next.interviewHistory = [entry, ...(next.interviewHistory || [])].slice(0, 30);
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, entry, saved: saveLearningProgress(storage, next) };
}

export function recordLastVisitedChapter(storage, entry, now = Date.now()) {
    const clean = sanitizeLastVisited({ ...entry, visitedAt: now });
    if (!clean) return { progress: readLearningProgress(storage), saved: false };
    const next = readLearningProgress(storage);
    next.lastVisited = clean;
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordBugHuntSolved(storage, bugId, now = Date.now()) {
    if (typeof bugId !== 'string' || !bugId.trim()) {
        return { progress: readLearningProgress(storage), saved: false };
    }
    const next = readLearningProgress(storage);
    next.bugHuntSolved = { ...(next.bugHuntSolved || {}), [bugId.trim()]: true };
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordProtocolMastered(storage, protocolId, now = Date.now()) {
    if (typeof protocolId !== 'string' || !protocolId.trim()) {
        return { progress: readLearningProgress(storage), saved: false };
    }
    const next = readLearningProgress(storage);
    next.protocolsMastered = { ...(next.protocolsMastered || {}), [protocolId.trim()]: true };
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordDailyChallengeResult(storage, dateKey, summary, wrongPairs = [], now = Date.now()) {
    if (!isDateKey(dateKey) || !isScore(summary)) {
        throw new RangeError('Invalid daily challenge result');
    }
    const next = readLearningProgress(storage);
    next.dailyChallenges = {
        ...(next.dailyChallenges || {}),
        [dateKey]: { score: summary.score, total: summary.total, completedAt: now },
    };
    if (Array.isArray(wrongPairs) && wrongPairs.length) {
        next.wrongQuestions = { ...next.wrongQuestions };
        for (const pair of wrongPairs) {
            if (!pair?.chapterId || !Number.isInteger(pair.questionIndex) || pair.questionIndex < 0) continue;
            const merged = [...new Set([...(next.wrongQuestions[pair.chapterId] || []), pair.questionIndex])].sort((a, b) => a - b);
            next.wrongQuestions[pair.chapterId] = merged;
        }
    }
    next.studyDays = appendStudyDay(next.studyDays, now);
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function getStudyStreak(progress, now = Date.now()) {
    const days = sanitizeStudyDays(progress?.studyDays);
    if (!days.length) return { currentStreak: 0, longestStreak: 0, totalDays: 0 };
    const toEpochDay = key => Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000);
    const epochDays = days.map(toEpochDay);
    let longest = 1;
    let run = 1;
    for (let i = 1; i < epochDays.length; i++) {
        if (epochDays[i] === epochDays[i - 1] + 1) {
            run++;
            if (run > longest) longest = run;
        } else {
            run = 1;
        }
    }
    const today = toEpochDay(formatDateKey(now));
    const last = epochDays[epochDays.length - 1];
    let current = 0;
    if (last === today || last === today - 1) {
        current = 1;
        for (let i = epochDays.length - 2; i >= 0; i--) {
            if (epochDays[i] === epochDays[i + 1] - 1) current++;
            else break;
        }
    }
    return { currentStreak: current, longestStreak: longest, totalDays: days.length };
}

export function getQuizMetrics(chapters, progress) {
    const records = chapters.map(chapter => progress.quizzes?.[chapter.id]).filter(record =>
        record?.first?.total > 0 && record?.latest?.total > 0);
    const average = key => records.length
        ? Math.round(records.reduce((sum, record) => sum + record[key].score / record[key].total, 0) / records.length * 100)
        : null;
    const first = average('first');
    const latest = average('latest');
    return { attempted: records.length, first, latest, improvement: records.length ? latest - first : null };
}

export function exportLearningProgressJson(storage, exportedAt = new Date().toISOString()) {
    const progress = readLearningProgress(storage);
    return JSON.stringify({ exportedAt, storageKey: PROGRESS_KEY, ...progress }, null, 2);
}

export function importLearningProgressJson(storage, rawJson) {
    let parsed;
    try {
        parsed = JSON.parse(String(rawJson || ''));
    } catch {
        return { imported: false, error: '檔案不是有效的 JSON 格式。' };
    }
    const clean = sanitizeProgressObject(parsed);
    if (!clean) {
        return { imported: false, error: 'JSON 缺少有效的學習進度結構（需為 version: 1）。' };
    }
    const saved = saveLearningProgress(storage, clean);
    return saved
        ? { imported: true, progress: clean }
        : { imported: false, error: '無法寫入此裝置瀏覽器的儲存空間。' };
}

export function clearLearningProgress(storage) {
    try {
        const target = storage ?? globalThis.localStorage;
        target.removeItem?.(PROGRESS_KEY);
        target.removeItem?.(LEGACY_PROGRESS_KEY);
        if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROGRESS_EVENT));
        return { progress: emptyProgress(), cleared: true };
    } catch {
        return { progress: readLearningProgress(storage), cleared: false };
    }
}
