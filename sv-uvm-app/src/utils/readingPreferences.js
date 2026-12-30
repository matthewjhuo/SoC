// Offline Reading Preferences & Chapter Text Highlights (M5-02)
// Pure UI/reading ergonomics stored in localStorage; never modifies curriculum data or assessment evidence.

export const READING_PREFS_KEY = 'soc-dv-reading-prefs-v1';
export const READING_HIGHLIGHTS_KEY = 'soc-dv-reading-highlights-v1';
export const READING_PREFS_EVENT = 'soc-dv-reading-prefs-changed';

export const DEFAULT_READING_PREFS = Object.freeze({
    focusMode: false,
    fontSize: 16,      // 14..22 px
    lineHeight: 1.75,  // 1.5..2.1
    splitLab: false,
});

function getStorage(storage) {
    if (storage) return storage;
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    return null;
}

export function readReadingPrefs(storage) {
    const store = getStorage(storage);
    if (!store) return { ...DEFAULT_READING_PREFS };
    try {
        const raw = store.getItem(READING_PREFS_KEY);
        if (!raw) return { ...DEFAULT_READING_PREFS };
        const parsed = JSON.parse(raw);
        return {
            focusMode: Boolean(parsed.focusMode),
            fontSize: Math.min(22, Math.max(14, Number(parsed.fontSize) || DEFAULT_READING_PREFS.fontSize)),
            lineHeight: Math.min(2.1, Math.max(1.5, Number(parsed.lineHeight) || DEFAULT_READING_PREFS.lineHeight)),
            splitLab: Boolean(parsed.splitLab),
        };
    } catch {
        return { ...DEFAULT_READING_PREFS };
    }
}

export function updateReadingPrefs(patch, storage) {
    const current = readReadingPrefs(storage);
    const next = {
        focusMode: patch.focusMode !== undefined ? Boolean(patch.focusMode) : current.focusMode,
        fontSize: patch.fontSize !== undefined ? Math.min(22, Math.max(14, Number(patch.fontSize))) : current.fontSize,
        lineHeight: patch.lineHeight !== undefined ? Math.min(2.1, Math.max(1.5, Number(patch.lineHeight))) : current.lineHeight,
        splitLab: patch.splitLab !== undefined ? Boolean(patch.splitLab) : current.splitLab,
    };
    const store = getStorage(storage);
    if (store) {
        try {
            store.setItem(READING_PREFS_KEY, JSON.stringify(next));
        } catch {
            // Non-fatal quota error
        }
    }
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(READING_PREFS_EVENT, { detail: next }));
    }
    return next;
}

export function readChapterHighlights(chapterId, storage) {
    const store = getStorage(storage);
    if (!store || !chapterId) return [];
    try {
        const raw = store.getItem(READING_HIGHLIGHTS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        return Array.isArray(map[chapterId]) ? map[chapterId] : [];
    } catch {
        return [];
    }
}

export function addChapterHighlight(chapterId, text, storage) {
    const clean = String(text || '').trim().slice(0, 400);
    if (!chapterId || !clean) return readChapterHighlights(chapterId, storage);
    const store = getStorage(storage);
    if (!store) return [];
    try {
        const raw = store.getItem(READING_HIGHLIGHTS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const list = Array.isArray(map[chapterId]) ? map[chapterId] : [];
        const entry = {
            id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: clean,
            createdAt: new Date().toISOString(),
        };
        map[chapterId] = [entry, ...list].slice(0, 30);
        store.setItem(READING_HIGHLIGHTS_KEY, JSON.stringify(map));
        return map[chapterId];
    } catch {
        return [];
    }
}

export function removeChapterHighlight(chapterId, highlightId, storage) {
    const store = getStorage(storage);
    if (!store || !chapterId) return [];
    try {
        const raw = store.getItem(READING_HIGHLIGHTS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const list = Array.isArray(map[chapterId]) ? map[chapterId] : [];
        map[chapterId] = list.filter(h => h.id !== highlightId);
        store.setItem(READING_HIGHLIGHTS_KEY, JSON.stringify(map));
        return map[chapterId];
    } catch {
        return [];
    }
}
