export const PROGRESS_KEY = 'soc_learning_progress_v1';
export const LEGACY_PROGRESS_KEY = 'sv_uvm_progress';
export const PROGRESS_EVENT = 'soc-learning-progress-changed';

const emptyProgress = () => ({ version: 1, completed: {}, quizzes: {} });
const isScore = value => Number.isInteger(value?.score) && Number.isInteger(value?.total) &&
    value.total > 0 && value.score >= 0 && value.score <= value.total;

export function readLearningProgress(storage) {
    try {
        const source = storage ?? globalThis.localStorage;
        const saved = source.getItem(PROGRESS_KEY);
        if (saved) {
            let data;
            try { data = JSON.parse(saved); } catch { /* Fall back to legacy progress. */ }
            if (data?.version === 1 && data.completed && data.quizzes &&
                typeof data.completed === 'object' && !Array.isArray(data.completed) &&
                typeof data.quizzes === 'object' && !Array.isArray(data.quizzes)) {
                return {
                    version: 1,
                    completed: Object.fromEntries(Object.entries(data.completed).filter(([, done]) => done === true)),
                    quizzes: Object.fromEntries(Object.entries(data.quizzes).filter(([, record]) =>
                        isScore(record?.first) && isScore(record?.latest) && isScore(record?.best) &&
                        Number.isInteger(record?.attempts) && record.attempts > 0)),
                };
            }
        }
        const legacy = JSON.parse(source.getItem(LEGACY_PROGRESS_KEY) || 'null');
        if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
            return { version: 1, completed: Object.fromEntries(Object.entries(legacy).filter(([, done]) => done === true)), quizzes: {} };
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

export function setChapterCompleted(storage, chapterId, completed) {
    const next = readLearningProgress(storage);
    next.completed = { ...next.completed };
    if (completed) next.completed[chapterId] = true;
    else delete next.completed[chapterId];
    return { progress: next, saved: saveLearningProgress(storage, next) };
}

export function recordQuizAttempt(storage, chapterId, score, total, now = Date.now()) {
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
    return { progress: next, saved: saveLearningProgress(storage, next) };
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
