// Personalized Study Tracks & 6-Dimension DV Competency Analytics Engine
// Pure deterministic client-side computation from real learningProgress records.

export const STUDY_TRACKS = Object.freeze([
    {
        id: 'dv-zero-to-one',
        title: '0 → 1 晶片驗證新手入門路線',
        audience: '大四 / 研一 / 轉職 DV 工程師',
        estimatedHours: '20 小時',
        accent: 'var(--color-accent-cyan)',
        summary: '打通 SystemVerilog 型別與執行緒、AMBA APB 協定與 UVM 基礎元件，建立第一套可運作的驗證觀念。',
        chapterIds: ['sv-ch1', 'sv-ch2', 'sv-ch3', 'sv-ch6', 'sv-ch7', 'uvm-ch1', 'uvm-ch2', 'uvm-ch3', 'uvm-ch4', 'uvm-ch5', 'soc-ch1', 'soc-ch3'],
        launchRoute: '/sv/sv-ch1',
        labLink: { label: '搭配 SV 排程引擎', to: '/dv-studio' },
    },
    {
        id: 'ic-interview-sprint',
        title: 'IC 大廠 DV 面試 14 天衝刺',
        audience: '聯發科 / 瑞昱 / NVIDIA / 國際大廠求職者',
        estimatedHours: '14 天衝刺',
        accent: 'var(--color-accent-yellow)',
        summary: '直攻大廠筆試與白板最高頻考點：OOP 多型、CRV 約束求解、SVA 斷言、UVM Phase/Factory/TLM 與實戰抓蟲。',
        chapterIds: ['sv-ch4', 'sv-ch5', 'sv-ch8', 'sv-ch9', 'sv-ch10', 'uvm-ch6', 'uvm-ch7', 'uvm-ch9', 'uvm-ch10', 'soc-ch2'],
        launchRoute: '/mock-exam',
        labLink: { label: '進入全真模擬考', to: '/mock-exam' },
    },
    {
        id: 'uvm-ral-architect',
        title: '資深 UVM / RAL / 協定驗證進階',
        audience: '1–5 年 DV 工程師 / IP Owner',
        estimatedHours: '24 小時',
        accent: 'var(--color-accent-purple)',
        summary: '深入 Virtual Sequence、TLM-2.0、RAL Predictor 飄移除錯、AXI4/CDC 波型斷言與 APB-to-SPI 整合專案。',
        chapterIds: ['sv-ch11', 'sv-ch12', 'uvm-ch11', 'uvm-ch12', 'uvm-ch22', 'uvm-ch28', 'uvm-ch31', 'uvm-ch35', 'soc-ch4', 'soc-ch6'],
        launchRoute: '/ral-lab',
        labLink: { label: '開啟 UVM RAL 實驗室', to: '/ral-lab' },
    },
    {
        id: 'adv-closed-loop',
        title: 'ADV 3.0 閉環與 AI 輔助驗證工程師',
        audience: '資深 DV / 驗證方法學導入者',
        estimatedHours: '8 小時',
        accent: 'var(--color-accent-blue)',
        summary: '系統掌握 Spec-to-Obligation HITL、波形證據鏈 Triage、Coverage/Waiver 防靜默晉升與安全護欄五層矩陣。',
        chapterIds: ['sv-ch10', 'sv-ch12', 'uvm-ch10', 'soc-ch3'],
        launchRoute: '/agentic-dv-lab',
        labLink: { label: '進入 ADV 3.0 閉環實驗室', to: '/agentic-dv-lab' },
    },
]);

function coursePrefix(chapterId) {
    if (chapterId.startsWith('uvm-')) return 'uvm';
    if (chapterId.startsWith('soc-')) return 'soc';
    return 'sv';
}

export function computeStudyTracksProgress(progress = {}, datasets = {}) {
    const completed = progress?.completed || {};
    const quizzes = progress?.quizzes || {};
    const allChapters = new Map();
    for (const ch of [...(datasets.svChapters || []), ...(datasets.uvmChapters || []), ...(datasets.socChapters || [])]) {
        allChapters.set(ch.id, ch);
    }

    return STUDY_TRACKS.map(track => {
        const validIds = track.chapterIds.filter(id => allChapters.size === 0 || allChapters.has(id));
        const total = validIds.length;
        let done = 0;
        let nextChapterId = null;

        for (const id of validIds) {
            const isDone = Boolean(completed[id] || quizzes[id]);
            if (isDone) done++;
            else if (!nextChapterId) nextChapterId = id;
        }

        const percent = total > 0 ? Math.round((done / total) * 100) : 0;
        const nextRoute = nextChapterId
            ? `/${coursePrefix(nextChapterId)}/${nextChapterId}`
            : track.launchRoute;
        const nextChapterTitle = nextChapterId ? (allChapters.get(nextChapterId)?.title || nextChapterId) : '已完成核心章節，建議進入綜合實驗室';

        return {
            ...track,
            done,
            total,
            percent,
            nextRoute,
            nextChapterTitle,
        };
    });
}

function scoreBucket(chapters, progress) {
    if (!chapters.length) return 0;
    let earned = 0;
    for (const ch of chapters) {
        const readDone = progress?.completed?.[ch.id] ? 0.45 : 0;
        const quiz = progress?.quizzes?.[ch.id];
        const quizRatio = quiz?.best?.total > 0 ? (quiz.best.score / quiz.best.total) * 0.55 : 0;
        earned += Math.min(1, readDone + quizRatio);
    }
    return Math.round((earned / chapters.length) * 100);
}

export function computeCompetencyRadar(progress = {}, datasets = {}) {
    const sv = datasets.svChapters || [];
    const uvm = datasets.uvmChapters || [];
    const soc = datasets.socChapters || [];

    const svCore = sv.filter(c => c.num <= 3 || (c.num >= 35 && c.num <= 75));
    const oopCrv = sv.filter(c => c.num === 4 || c.num === 5 || (c.num >= 25 && c.num <= 34) || (c.num >= 76 && c.num <= 110));
    const svaCov = sv.filter(c => (c.num >= 9 && c.num <= 20) || (c.num >= 111 && c.num <= 125));
    const uvmCore = uvm.filter(c => c.num <= 27 || (c.num >= 51 && c.num <= 105));
    const ralSoc = [...uvm.filter(c => (c.num >= 28 && c.num <= 40) || c.num >= 106), ...soc];

    const bugCount = Object.keys(progress?.bugHuntSolved || {}).length;
    const examAvg = (progress?.examHistory || []).length
        ? Math.round(progress.examHistory.reduce((s, e) => s + (e.percent || 0), 0) / progress.examHistory.length)
        : 0;
    const debugScore = Math.min(100, Math.round(bugCount * 12 + examAvg * 0.45 + Math.min(20, (progress?.studyDays?.length || 0) * 4)));

    const axes = [
        {
            id: 'sv-core',
            label: 'SV 核心語法',
            score: scoreBucket(svCore, progress),
            route: '/sv/sv-ch1',
            tip: '強化 2-state/4-state、封包結構與執行緒排程',
        },
        {
            id: 'oop-crv',
            label: 'OOP 與 CRV',
            score: scoreBucket(oopCrv, progress),
            route: '/sv/sv-ch4',
            tip: '練習多型、deep copy 與約束求解順序（solve...before）',
        },
        {
            id: 'sva-cov',
            label: 'SVA 與覆蓋率',
            score: scoreBucket(svaCov, progress),
            route: '/waveform-lab',
            tip: '搭配協議波型實驗室熟悉 |-> / |=> 與 Cross Coverage',
        },
        {
            id: 'uvm-tlm',
            label: 'UVM 與 TLM',
            score: scoreBucket(uvmCore, progress),
            route: '/uvm/uvm-ch1',
            tip: '掌握 Phase 順序、Factory Override、Config DB 與 TLM 連線',
        },
        {
            id: 'ral-soc',
            label: 'RAL 與匯流排',
            score: scoreBucket(ralSoc, progress),
            route: '/ral-lab',
            tip: '操作 RAL 實驗室理解 Predictor 飄移與 APB/AHB/AXI 規則',
        },
        {
            id: 'debug-adv',
            label: '除錯與閉環',
            score: debugScore,
            route: '/dv-studio',
            tip: '透過抓蟲挑戰、模擬考與 ADV 3.0 閉環實驗室提升實戰力',
        },
    ];

    const overall = Math.round(axes.reduce((sum, a) => sum + a.score, 0) / axes.length);
    const recommendedFocus = [...axes].sort((a, b) => a.score - b.score)[0];

    return { axes, overall, recommendedFocus };
}
