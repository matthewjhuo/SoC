// Deterministic Daily 5-Question Cross-Domain DV Challenge Engine (/daily-challenge).
// Seeded by local YYYY-MM-DD date so every learner gets a balanced 5-question daily sprint
// across SV, UVM, SoC, and IP Protocols (Peripheral / CPU / Memory / High-Speed).

function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
}

function createSeededRng(seedStr) {
    let state = hashSeed(seedStr) || 1;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

function pickFromChapters(chapters, course, courseLabel, rng, excludeKeys) {
    const pool = [];
    for (const ch of chapters || []) {
        (ch.quiz || []).forEach((q, qIdx) => {
            const key = `${ch.id}:${qIdx}`;
            if (!excludeKeys.has(key)) {
                pool.push({
                    key,
                    sourceType: 'chapter',
                    course,
                    badge: courseLabel,
                    sourceTitle: ch.title,
                    sourceRoute: `/${course}/${ch.id}`,
                    chapterId: ch.id,
                    questionIndex: qIdx,
                    question: q.question,
                    options: q.options,
                    answer: q.answer,
                    explanation: q.explanation,
                });
            }
        });
    }
    if (!pool.length) return null;
    const picked = pool[Math.floor(rng() * pool.length)];
    excludeKeys.add(picked.key);
    return picked;
}

function pickFromIpProtocols(ipProtocols, rng, excludeKeys) {
    const pool = [];
    for (const proto of ipProtocols || []) {
        (proto.quiz || []).forEach((q, qIdx) => {
            const key = `proto:${proto.id}:${qIdx}`;
            if (!excludeKeys.has(key)) {
                pool.push({
                    key,
                    sourceType: 'ip-protocol',
                    course: 'ip-protocol',
                    badge: `IP · ${proto.name.split('（')[0].split(' /')[0]}`,
                    sourceTitle: proto.name,
                    sourceRoute: `/ip-protocols?protocol=${proto.id}`,
                    chapterId: null,
                    questionIndex: qIdx,
                    question: q.question,
                    options: q.options,
                    answer: q.answer,
                    explanation: q.explanation,
                });
            }
        });
    }
    if (!pool.length) return null;
    const picked = pool[Math.floor(rng() * pool.length)];
    excludeKeys.add(picked.key);
    return picked;
}

export function buildDailyChallenge({
    dateKey = '2026-12-27',
    svChapters = [],
    uvmChapters = [],
    socChapters = [],
    ipProtocols = [],
}) {
    const rng = createSeededRng(`socdv-daily-${dateKey}`);
    const used = new Set();
    const items = [
        pickFromChapters(svChapters, 'sv', 'SystemVerilog', rng, used),
        pickFromChapters(uvmChapters, 'uvm', 'UVM', rng, used),
        pickFromChapters(socChapters, 'soc', 'SoC 系統', rng, used),
        pickFromIpProtocols(ipProtocols, rng, used),
        pickFromIpProtocols(ipProtocols, rng, used) || pickFromChapters(svChapters, 'sv', 'SystemVerilog', rng, used),
    ].filter(Boolean);

    return {
        dateKey,
        total: items.length,
        items,
    };
}

export function gradeDailyChallenge(items, answers = {}) {
    let score = 0;
    const wrongPairs = [];
    const details = (items || []).map((item, idx) => {
        const chosen = answers[idx];
        const isCorrect = Number.isInteger(chosen) && chosen === item.answer;
        if (isCorrect) score++;
        else if (item.chapterId) {
            wrongPairs.push({ chapterId: item.chapterId, questionIndex: item.questionIndex });
        }
        return {
            key: item.key,
            chosen: Number.isInteger(chosen) ? chosen : null,
            answer: item.answer,
            isCorrect,
        };
    });
    const total = items?.length || 0;
    return {
        score,
        total,
        percent: total > 0 ? Math.round((score / total) * 100) : 0,
        wrongPairs,
        details,
    };
}
