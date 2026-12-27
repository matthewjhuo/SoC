export const THEME_KEY = 'soc_ui_theme_v1';
export const THEME_EVENT = 'soc-ui-theme-changed';

export function readTheme(storage) {
    try {
        const target = storage ?? globalThis.localStorage;
        const saved = target?.getItem?.(THEME_KEY);
        if (saved === 'light' || saved === 'dark') return saved;
    } catch {
        // Ignore storage read failures.
    }
    return 'dark';
}

export function applyTheme(theme, doc = typeof document !== 'undefined' ? document : undefined) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    if (doc?.documentElement) {
        doc.documentElement.setAttribute('data-theme', resolved);
        const meta = doc.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', resolved === 'light' ? '#f8fafc' : '#0a0e1a');
    }
    return resolved;
}

export function setThemePreference(theme, storage, doc = typeof document !== 'undefined' ? document : undefined, win = typeof window !== 'undefined' ? window : undefined) {
    const resolved = applyTheme(theme, doc);
    try {
        const target = storage ?? globalThis.localStorage;
        target?.setItem?.(THEME_KEY, resolved);
        if (win?.dispatchEvent) win.dispatchEvent(new Event(THEME_EVENT));
    } catch {
        // Ignore storage write failures.
    }
    return resolved;
}
