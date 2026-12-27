import assert from 'node:assert/strict';
import {
    getProtocolById,
    IP_PROTOCOL_DOMAINS,
    IP_PROTOCOLS,
    UNIVERSAL_PROTOCOL_PLAYBOOK,
} from '../src/data/ipProtocolsData.js';
import { canAccessIpProtocol, createDefaultEntitlement } from '../src/utils/entitlements.js';
import {
    exportLearningProgressJson,
    importLearningProgressJson,
    readLearningProgress,
    recordProtocolMastered,
} from '../src/utils/learningProgress.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
    };
}

// 1. Structure & domain coverage
assert.equal(UNIVERSAL_PROTOCOL_PLAYBOOK.length, 5);
assert.equal(IP_PROTOCOL_DOMAINS.length, 5);
assert.equal(IP_PROTOCOLS.length, 15);
assert.equal(new Set(IP_PROTOCOLS.map(p => p.id)).size, 15, 'All protocol IDs must be unique');

const domainIds = new Set(IP_PROTOCOL_DOMAINS.map(d => d.id));
const freeState = createDefaultEntitlement();
const proState = { ...freeState, tier: 'pro', source: 'storekit2', verifiedReceipt: true };

let freeCount = 0;
let proCount = 0;
const seenQuestions = new Set();

for (const proto of IP_PROTOCOLS) {
    assert.ok(domainIds.has(proto.domainId), `Unknown domainId: ${proto.domainId}`);
    assert.ok(proto.learningTips.length >= 3, `${proto.id}: expected >=3 learning tips`);
    assert.ok(proto.keySignals.length >= 3, `${proto.id}: expected >=3 key signals`);
    assert.ok(proto.bugTraps.length >= 3, `${proto.id}: expected >=3 bug traps`);
    assert.ok(proto.mermaid && proto.mermaid.trim().length > 20, `${proto.id}: missing Mermaid chart`);
    assert.ok(proto.svaChecklist && proto.svaChecklist.trim().length > 20, `${proto.id}: missing SVA checklist`);
    assert.ok(proto.quiz.length >= 2, `${proto.id}: expected >=2 scenario quiz questions`);

    for (const q of proto.quiz) {
        assert.ok(!seenQuestions.has(q.question), `Duplicate question: ${q.question}`);
        seenQuestions.add(q.question);
        assert.equal(q.options.length, 4, `${proto.id}: expected 4 options`);
        assert.equal(new Set(q.options).size, 4, `${proto.id}: options must be distinct`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
        assert.ok(q.explanation && q.explanation.length > 10);
    }

    if (proto.tier === 'free') {
        freeCount++;
        assert.equal(canAccessIpProtocol(proto, freeState), true);
    } else {
        proCount++;
        assert.equal(canAccessIpProtocol(proto, freeState), false);
    }
    assert.equal(canAccessIpProtocol(proto, proState), true);
}

// Each of the 5 domains has 1 flagship free protocol (5 Free + 10 Pro)
assert.equal(freeCount, 5);
assert.equal(proCount, 10);
assert.equal(getProtocolById('pcie-gen456').name, 'PCIe Gen4 / Gen5 / Gen6');

// 2. Progress persistence & backup round-trip
const storage = createMemoryStorage();
const res = recordProtocolMastered(storage, 'pcie-gen456', 1700000000000);
assert.equal(res.saved, true);
assert.equal(readLearningProgress(storage).protocolsMastered['pcie-gen456'], true);

const backup = exportLearningProgressJson(storage);
const storage2 = createMemoryStorage();
const imported = importLearningProgressJson(storage2, backup);
assert.equal(imported.imported, true);
assert.equal(imported.progress.protocolsMastered['pcie-gen456'], true);

console.log(`IP Protocol Academy tests passed: ${IP_PROTOCOL_DOMAINS.length} domains, ${IP_PROTOCOLS.length} protocols (${freeCount} Free / ${proCount} Pro), ${seenQuestions.size} unique scenario quizzes verified.`);
