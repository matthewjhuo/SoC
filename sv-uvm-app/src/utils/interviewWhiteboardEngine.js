import { CROSS_DOMAIN_INTERVIEW_DATA } from '../data/crossDomainInterviewData.js';

export const TRACK_LABELS = Object.freeze({
    sv: 'SV',
    uvm: 'UVM',
    peripheral: 'PERIPHERAL',
    interconnect: 'INTERCONNECT',
    cpu_mem: 'CPU / MEM',
    highspeed: 'HIGH-SPEED',
});

export const WHITEBOARD_PRESETS = [
    {
        id: 'mixed-5',
        label: '綜合白板衝刺（5 題 · 每題 3 分鐘）',
        desc: '混合抽取 SystemVerilog 與 UVM 核心面試題，模擬高密度技術口試節奏。',
        tracks: ['sv', 'uvm'],
        count: 5,
        perQuestionSec: 180,
    },
    {
        id: 'sv-5',
        label: 'SystemVerilog 深度白板（5 題 · 每題 3 分鐘）',
        desc: '聚焦 OOP、Randomization/Constraint、SVA 與 Race Condition 觀念。',
        tracks: ['sv'],
        count: 5,
        perQuestionSec: 180,
    },
    {
        id: 'uvm-5',
        label: 'UVM 架構白板（5 題 · 每題 4 分鐘）',
        desc: '聚焦 UVM Phase、Factory Override、TLM、Sequence 與 RAL 架構設計。',
        tracks: ['uvm'],
        count: 5,
        perQuestionSec: 240,
    },
    {
        id: 'full-10',
        label: '全真 40 分鐘 DV 技術面試（10 題 · 每題 4 分鐘）',
        desc: '模擬一線 IC 設計公司一輪完整 DV 技術面試，涵蓋 SV 與 UVM 雙軌題型。',
        tracks: ['sv', 'uvm'],
        count: 10,
        perQuestionSec: 240,
    },
    {
        id: 'ip-protocol-5',
        label: '跨領域 IP 協議白板（5 題 · 每題 4 分鐘）',
        desc: '抽考 Peripheral（I2C/UART/SPI/CAN）、AXI4/CHI、CPU/DDR5 與 PCIe/SerDes 實戰架構題。',
        tracks: ['peripheral', 'interconnect', 'cpu_mem', 'highspeed'],
        count: 5,
        perQuestionSec: 240,
    },
    {
        id: 'senior-staff-10',
        label: '資深晶片 DV / 架構全棧面試（10 題 · 每題 4 分鐘）',
        desc: '一線晶片大廠 Senior / Staff 等級綜合白板：涵蓋 SV、UVM 與全 4 大 IP 協議領域。',
        tracks: ['sv', 'uvm', 'peripheral', 'interconnect', 'cpu_mem', 'highspeed'],
        count: 10,
        perQuestionSec: 240,
    },
];

export const WHITEBOARD_RUBRIC_STEPS = [
    { id: 'scope', label: '先釐清題目邊界（Reset、時脈域、4-State X/Z、多執行緒並發）' },
    { id: 'arch', label: '口述或草繪核心架構／執行順序（如 UVM Phase 或握手流程）' },
    { id: 'code', label: '在草稿區寫出關鍵 SV / SVA / UVM 語法骨架' },
    { id: 'corner', label: '主動補充實戰 Corner Case 與除錯經驗（Race / Deadlock / Leak）' },
];

function shuffleWithRng(list, rng) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

export function mergeInterviewBanks(baseInterviewData) {
    return {
        sv: baseInterviewData?.sv || [],
        uvm: baseInterviewData?.uvm || [],
        peripheral: baseInterviewData?.peripheral || CROSS_DOMAIN_INTERVIEW_DATA.peripheral,
        interconnect: baseInterviewData?.interconnect || CROSS_DOMAIN_INTERVIEW_DATA.interconnect,
        cpu_mem: baseInterviewData?.cpu_mem || CROSS_DOMAIN_INTERVIEW_DATA.cpu_mem,
        highspeed: baseInterviewData?.highspeed || CROSS_DOMAIN_INTERVIEW_DATA.highspeed,
    };
}

export function buildWhiteboardDeck(interviewData, presetId = 'mixed-5', rng = Math.random) {
    const preset = WHITEBOARD_PRESETS.find(p => p.id === presetId) || WHITEBOARD_PRESETS[0];
    const merged = mergeInterviewBanks(interviewData);
    const pool = [];
    for (const track of preset.tracks) {
        const items = merged[track] || [];
        items.forEach((item, idx) => {
            if (!item?.q || !item?.a) return;
            pool.push({
                id: `${track}-${idx}`,
                track: TRACK_LABELS[track] || track.toUpperCase(),
                q: item.q,
                a: item.a,
            });
        });
    }
    return {
        preset,
        deck: shuffleWithRng(pool, rng).slice(0, Math.min(preset.count, pool.length)),
    };
}

export function summarizeWhiteboardSession(deck, ratings, durationSec = 0) {
    let strong = 0;
    let medium = 0;
    let weak = 0;
    let points = 0;
    const weakQuestions = [];

    for (const item of deck) {
        const score = ratings?.[item.id] || 1;
        if (score === 3) {
            strong += 1;
            points += 3;
        } else if (score === 2) {
            medium += 1;
            points += 2;
        } else {
            weak += 1;
            points += 1;
            weakQuestions.push(item);
        }
    }

    const total = deck.length;
    const readinessPercent = total > 0 ? Math.round((points / (total * 3)) * 100) : 0;
    return {
        total,
        strong,
        medium,
        weak,
        readinessPercent,
        weakQuestions,
        durationSec: Math.max(0, Math.round(durationSec || 0)),
    };
}
