// M5-03 Chinese-First Sidebar Title Formatter
// Pure presentation layer: keeps underlying chapter JSON untouched (preserves 164/164 signed hashes)
// while putting readable Traditional Chinese first in the 287-chapter sidebar and moving English terms to subtitle/tooltip.

const HAS_CJK = /[\u4e00-\u9fff]/;
const HAS_LATIN = /[A-Za-z]/;

/**
 * Splits a bilingual title into { primary, subtitle, full } so Chinese appears first.
 * Examples:
 *  - "Semiconductor Introduction（半導體與晶片流程）" -> { primary: "半導體與晶片流程", subtitle: "Semiconductor Introduction" }
 *  - "Sequential Logic (時序邏輯)" -> { primary: "時序邏輯", subtitle: "Sequential Logic" }
 *  - "時序邏輯 (Sequential Logic)" -> { primary: "時序邏輯", subtitle: "Sequential Logic" }
 *  - "Data Types — 資料型態" -> { primary: "資料型態", subtitle: "Data Types" }
 */
export function formatSidebarChapterTitle(rawTitle) {
    const full = String(rawTitle || '').trim();
    if (!full) return { primary: '', subtitle: '', full: '' };

    // Pattern 1: "Prefix（Inside）" or "Prefix (Inside)"
    const parenMatch = full.match(/^(.+?)\s*[（(]([^）)]+)[）)]\s*$/);
    if (parenMatch) {
        const outer = parenMatch[1].trim();
        const inner = parenMatch[2].trim();
        const outerHasCjk = HAS_CJK.test(outer);
        const innerHasCjk = HAS_CJK.test(inner);
        if (!outerHasCjk && innerHasCjk) {
            return { primary: inner, subtitle: outer, full };
        }
        if (outerHasCjk && !innerHasCjk && HAS_LATIN.test(inner)) {
            return { primary: outer, subtitle: inner, full };
        }
        // Both have CJK or neither: prefer outer primary, inner subtitle
        return { primary: outer, subtitle: inner, full };
    }

    // Pattern 2: "English — 中文" or "English: 中文"
    const dashMatch = full.match(/^([A-Za-z0-9\s/_.,&+-]+?)\s*(?:—|–|:|：|-)\s*(.+)$/);
    if (dashMatch && !HAS_CJK.test(dashMatch[1]) && HAS_CJK.test(dashMatch[2])) {
        return { primary: dashMatch[2].trim(), subtitle: dashMatch[1].trim(), full };
    }

    // Pattern 3: "中文 — English"
    const revDashMatch = full.match(/^(.+?)\s*(?:—|–)\s*([A-Za-z0-9\s/_.,&+-]+)$/);
    if (revDashMatch && HAS_CJK.test(revDashMatch[1]) && !HAS_CJK.test(revDashMatch[2])) {
        return { primary: revDashMatch[1].trim(), subtitle: revDashMatch[2].trim(), full };
    }

    return { primary: full, subtitle: '', full };
}
