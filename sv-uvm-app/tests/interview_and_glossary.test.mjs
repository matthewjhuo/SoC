import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    CROSS_DOMAIN_INTERVIEW_DATA,
    CROSS_DOMAIN_INTERVIEW_TRACKS,
} from '../src/data/crossDomainInterviewData.js';
import {
    GLOSSARY_DOMAINS,
    GLOSSARY_TERMS,
    filterGlossaryTerms,
} from '../src/data/glossaryData.js';
import {
    WHITEBOARD_PRESETS,
    buildWhiteboardDeck,
    mergeInterviewBanks,
} from '../src/utils/interviewWhiteboardEngine.js';
import {
    canAccessInterviewTrack,
    canAccessWhiteboardPreset,
    createDefaultEntitlement,
} from '../src/utils/entitlements.js';

const baseInterviewData = JSON.parse(fs.readFileSync(new URL('../public/interviewData.json', import.meta.url), 'utf8'));

// 1. Cross-Domain Interview Question Bank Integrity
assert.equal(CROSS_DOMAIN_INTERVIEW_TRACKS.length, 4, 'Expected 4 cross-domain interview tracks');
const allQuestions = new Set();
let totalCrossDomain = 0;
for (const track of CROSS_DOMAIN_INTERVIEW_TRACKS) {
    const items = CROSS_DOMAIN_INTERVIEW_DATA[track.id];
    assert.ok(Array.isArray(items) && items.length >= 8, `Track ${track.id} must have at least 8 questions`);
    for (const item of items) {
        assert.ok(item.q && item.q.length >= 20, `Track ${track.id}: question too short`);
        assert.ok(item.a && item.a.length >= 80, `Track ${track.id}: answer too short`);
        assert.equal(allQuestions.has(item.q), false, `Duplicate question found: ${item.q}`);
        allQuestions.add(item.q);
        totalCrossDomain += 1;
    }
}
assert.equal(totalCrossDomain, 32, 'Expected 32 cross-domain interview questions across 4 tracks');

// 2. Merged Interview Banks & 6 Whiteboard Presets
const merged = mergeInterviewBanks(baseInterviewData);
assert.ok(merged.sv.length > 0 && merged.uvm.length > 0);
assert.equal(merged.peripheral.length, 8);
assert.equal(merged.interconnect.length, 8);
assert.equal(merged.cpu_mem.length, 8);
assert.equal(merged.highspeed.length, 8);

assert.equal(WHITEBOARD_PRESETS.length, 6, 'Expected 6 whiteboard interview presets');
const ipDeck = buildWhiteboardDeck(baseInterviewData, 'ip-protocol-5', () => 0.42);
assert.equal(ipDeck.deck.length, 5);
assert.ok(ipDeck.deck.every(item => ['PERIPHERAL', 'INTERCONNECT', 'CPU / MEM', 'HIGH-SPEED'].includes(item.track)));

const staffDeck = buildWhiteboardDeck(baseInterviewData, 'senior-staff-10', () => 0.37);
assert.equal(staffDeck.deck.length, 10);

// 3. Free vs Pro Entitlement Boundaries for Interview & Whiteboard
const freeEnt = createDefaultEntitlement();
const proEnt = { ...freeEnt, tier: 'pro', source: 'preview-local', planKey: 'yearly' };

assert.equal(canAccessInterviewTrack('sv', freeEnt), true);
assert.equal(canAccessInterviewTrack('uvm', freeEnt), true);
assert.equal(canAccessInterviewTrack('peripheral', freeEnt), true);
assert.equal(canAccessInterviewTrack('interconnect', freeEnt), false);
assert.equal(canAccessInterviewTrack('cpu_mem', freeEnt), false);
assert.equal(canAccessInterviewTrack('highspeed', freeEnt), false);
assert.equal(canAccessInterviewTrack('highspeed', proEnt), true);

assert.equal(canAccessWhiteboardPreset('ip-protocol-5', freeEnt), true);
assert.equal(canAccessWhiteboardPreset('senior-staff-10', freeEnt), false);
assert.equal(canAccessWhiteboardPreset('senior-staff-10', proEnt), true);

// 4. Bilingual Silicon & DV Glossary Integrity
assert.equal(GLOSSARY_DOMAINS.length, 7, 'Expected all + 6 glossary domains');
assert.ok(GLOSSARY_TERMS.length >= 50, `Expected >= 50 glossary terms, got ${GLOSSARY_TERMS.length}`);
const termIds = new Set();
const validDomains = new Set(GLOSSARY_DOMAINS.filter(d => d.id !== 'all').map(d => d.id));
for (const entry of GLOSSARY_TERMS) {
    assert.equal(termIds.has(entry.id), false, `Duplicate glossary id: ${entry.id}`);
    termIds.add(entry.id);
    assert.ok(validDomains.has(entry.domain), `Invalid domain for ${entry.id}: ${entry.domain}`);
    assert.ok(entry.term.length >= 3 && entry.zh.length >= 2);
    assert.ok(entry.shortDef.length >= 20, `Short definition too brief for ${entry.id}`);
    assert.ok(entry.dvPitfall.length >= 20, `DV pitfall too brief for ${entry.id}`);
    assert.ok(entry.relatedRoute.startsWith('/'), `Invalid relatedRoute for ${entry.id}`);
}

// Search & filter checks
assert.ok(filterGlossaryTerms(GLOSSARY_TERMS, { query: 'LTSSM' }).some(t => t.id === 'pcie-ltssm'));
assert.ok(filterGlossaryTerms(GLOSSARY_TERMS, { query: '亞穩態' }).some(t => t.id === 'metastability'));
assert.ok(filterGlossaryTerms(GLOSSARY_TERMS, { domain: 'highspeed' }).every(t => t.domain === 'highspeed'));
assert.equal(filterGlossaryTerms(GLOSSARY_TERMS, { query: 'nonexistent-xyz-999' }).length, 0);

console.log(`Interview & Glossary tests passed: ${totalCrossDomain} cross-domain Q&As, ${WHITEBOARD_PRESETS.length} whiteboard presets, ${GLOSSARY_TERMS.length} bilingual glossary terms verified.`);
