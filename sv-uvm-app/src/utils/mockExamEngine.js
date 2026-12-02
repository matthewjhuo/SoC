export const EXAM_PRESETS = [
    {
        id: 'dv-full',
        label: 'IC 大廠 DV 全真綜合模擬考',
        description: '比照一線 IC 設計公司筆試配比（SV 12 題 + UVM 12 題 + SoC 6 題），限時 30 分鐘全面診斷強弱項。',
        durationMinutes: 30,
        distribution: { sv: 12, uvm: 12, soc: 6 },
    },
    {
        id: 'sv-focus',
        label: 'SystemVerilog 核心與 CRV/SVA 專項',
        description: '聚焦型別、OOP、約束隨機化、並行執行緒、覆蓋率與 SVA 斷言。',
        durationMinutes: 20,
        distribution: { sv: 20, uvm: 0, soc: 0 },
    },
    {
        id: 'uvm-focus',
        label: 'UVM 架構、TLM、Sequence 與 RAL 專項',
        description: '深入檢驗 Phase、Factory、Config DB、TLM、Virtual Sequence 與暫存器模型掌握度。',
        durationMinutes: 20,
        distribution: { sv: 0, uvm: 20, soc: 0 },
    },
    {
        id: 'soc-focus',
        label: 'SoC 系統設計與 AMBA / 低功耗專項',
        description: '涵蓋 Cortex-M、記憶體映射、AHB/APB、CoreSight、WIC/SRPG 低功耗與 RTOS。',
        durationMinutes: 15,
        distribution: { sv: 0, uvm: 0, soc: 15 },
    },
];

function shuffle(items, rng = Math.random) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function sampleCourseQuestions(course, courseLabel, chapters, count, rng) {
    if (!count || !chapters?.length) return [];
    const shuffledChapters = shuffle(chapters.filter(ch => Array.isArray(ch.quiz) && ch.quiz.length > 0), rng);
    const picked = [];
    const usedKeys = new Set();

    // First pass: at most 1 question per chapter for broad syllabus coverage.
    for (const ch of shuffledChapters) {
        if (picked.length >= count) break;
        const qIdx = Math.floor(rng() * ch.quiz.length);
        const key = `${ch.id}:${qIdx}`;
        if (usedKeys.has(key)) continue;
        usedKeys.add(key);
        picked.push({
            key,
            course,
            courseLabel,
            chapterId: ch.id,
            chapterNum: ch.num,
            chapterTitle: ch.title,
            group: ch.group || courseLabel,
            questionIndex: qIdx,
            question: ch.quiz[qIdx],
        });
    }

    // Second pass if count > number of chapters (e.g. SoC 15 questions across 11 chapters).
    if (picked.length < count) {
        const remainingPool = [];
        for (const ch of shuffledChapters) {
            ch.quiz.forEach((q, qIdx) => {
                const key = `${ch.id}:${qIdx}`;
                if (!usedKeys.has(key)) {
                    remainingPool.push({
                        key,
                        course,
                        courseLabel,
                        chapterId: ch.id,
                        chapterNum: ch.num,
                        chapterTitle: ch.title,
                        group: ch.group || courseLabel,
                        questionIndex: qIdx,
                        question: q,
                    });
                }
            });
        }
        for (const item of shuffle(remainingPool, rng)) {
            if (picked.length >= count) break;
            picked.push(item);
        }
    }
    return picked;
}

export function generateMockExam({ presetId = 'dv-full', svChapters = [], uvmChapters = [], socChapters = [], rng = Math.random }) {
    const preset = EXAM_PRESETS.find(p => p.id === presetId) || EXAM_PRESETS[0];
    const items = [
        ...sampleCourseQuestions('sv', 'SystemVerilog', svChapters, preset.distribution.sv, rng),
        ...sampleCourseQuestions('uvm', 'UVM', uvmChapters, preset.distribution.uvm, rng),
        ...sampleCourseQuestions('soc', 'SoC 系統設計', socChapters, preset.distribution.soc, rng),
    ];
    return {
        preset,
        questions: shuffle(items, rng),
    };
}

export function gradeMockExam(questions, answers) {
    let score = 0;
    const wrongPairs = [];
    const domainMap = new Map();

    questions.forEach((item, idx) => {
        const chosen = answers[idx];
        const correct = chosen === item.question.answer;
        if (correct) score++;
        else wrongPairs.push({ chapterId: item.chapterId, questionIndex: item.questionIndex });

        const domainKey = `${item.courseLabel} · ${item.group}`;
        const prev = domainMap.get(domainKey) || {
            domain: domainKey,
            course: item.course,
            correct: 0,
            total: 0,
            weakChapters: [],
        };
        prev.total++;
        if (correct) prev.correct++;
        else if (!prev.weakChapters.some(c => c.chapterId === item.chapterId)) {
            prev.weakChapters.push({ course: item.course, chapterId: item.chapterId, title: item.chapterTitle });
        }
        domainMap.set(domainKey, prev);
    });

    const domainBreakdown = [...domainMap.values()]
        .map(d => ({ ...d, percent: Math.round((d.correct / d.total) * 100) }))
        .sort((a, b) => a.percent - b.percent || b.total - a.total);

    return {
        score,
        total: questions.length,
        percent: questions.length ? Math.round((score / questions.length) * 100) : 0,
        wrongPairs,
        domainBreakdown,
    };
}
