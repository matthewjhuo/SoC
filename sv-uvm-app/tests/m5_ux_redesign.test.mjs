// M5 Learning Experience & UI/UX Redesign — Deterministic Unit Tests
import assert from 'node:assert/strict';
import test from 'node:test';
import { formatSidebarChapterTitle } from '../src/utils/chapterTitleFormat.js';
import {
    readReadingPrefs,
    updateReadingPrefs,
    readChapterHighlights,
    addChapterHighlight,
    removeChapterHighlight,
    DEFAULT_READING_PREFS,
} from '../src/utils/readingPreferences.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => { map.set(k, String(v)); },
        removeItem: k => { map.delete(k); },
    };
}

test('M5-03 formatSidebarChapterTitle prioritizes Chinese over English prefix', () => {
    const r1 = formatSidebarChapterTitle('Semiconductor Introduction（半導體與晶片流程）');
    assert.equal(r1.primary, '半導體與晶片流程');
    assert.equal(r1.subtitle, 'Semiconductor Introduction');

    const r2 = formatSidebarChapterTitle('Sequential Logic (時序邏輯與正反器)');
    assert.equal(r2.primary, '時序邏輯與正反器');
    assert.equal(r2.subtitle, 'Sequential Logic');

    const r3 = formatSidebarChapterTitle('Simulation and Waveform — 模擬與波形除錯');
    assert.equal(r3.primary, '模擬與波形除錯');
    assert.equal(r3.subtitle, 'Simulation and Waveform');

    const r4 = formatSidebarChapterTitle('時序邏輯與正反器 (Sequential Logic)');
    assert.equal(r4.primary, '時序邏輯與正反器');
    assert.equal(r4.subtitle, 'Sequential Logic');
});

test('M5-02 readingPreferences persists and clamps fontSize/lineHeight/focusMode/splitLab', () => {
    const store = createMemoryStorage();
    assert.deepEqual(readReadingPrefs(store), DEFAULT_READING_PREFS);

    const updated = updateReadingPrefs({ focusMode: true, fontSize: 19, lineHeight: 1.95, splitLab: true }, store);
    assert.equal(updated.focusMode, true);
    assert.equal(updated.fontSize, 19);
    assert.equal(updated.lineHeight, 1.95);
    assert.equal(updated.splitLab, true);

    const clamped = updateReadingPrefs({ fontSize: 99, lineHeight: 0.5 }, store);
    assert.equal(clamped.fontSize, 22);
    assert.equal(clamped.lineHeight, 1.5);
});

test('M5-02 chapterHighlights adds, persists, and removes text snippets cleanly', () => {
    const store = createMemoryStorage();
    assert.deepEqual(readChapterHighlights('fnd-ch11', store), []);

    const list1 = addChapterHighlight('fnd-ch11', 'Self-Checking Testbench 使用 Reference Model 自動比對輸出', store);
    assert.equal(list1.length, 1);
    assert.equal(readChapterHighlights('fnd-ch11', store).length, 1);

    const list2 = removeChapterHighlight('fnd-ch11', list1[0].id, store);
    assert.equal(list2.length, 0);
});
