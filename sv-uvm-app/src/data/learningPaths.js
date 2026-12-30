// Four Switchable Structured Learning Paths (M2-04 + M4-01D + M4-05B Single Source of Truth)
// Switching paths updates active path preference ONLY — 100% of historical chapter progress,
// quiz scores, wrong questions, bookmarks, and practical evidence are preserved.
import { BOOTCAMP_24_WEEKS, getBootcampWorkloadSummary } from './bootcampPlan.js';

const BOOTCAMP_WORKLOAD = getBootcampWorkloadSummary();

// Single source of truth: deduplicated ordered union of all 24-week Bootcamp required chapters
const BOOTCAMP_REQUIRED_CHAPTERS = Object.freeze(
  [...new Set(BOOTCAMP_24_WEEKS.flatMap(w => w.requiredChapters))]
);
const BOOTCAMP_OPTIONAL_CHAPTERS = Object.freeze(
  [...new Set(BOOTCAMP_24_WEEKS.flatMap(w => w.optionalChapters))].filter(id => !BOOTCAMP_REQUIRED_CHAPTERS.includes(id))
);

export const LEARNING_PATHS = Object.freeze([
  {
    id: 'digital-design-foundation',
    name: 'Digital Design Foundation',
    titleZh: '數位設計與 RTL 零基礎入門路線',
    badge: '入門打底 · 6–8 週',
    objective: '從半導體與數位邏輯零基礎起步，建立可獨立閱讀並撰寫可合成 RTL 與基礎 Self-Checking Testbench 的能力。',
    audience: '電機／資工學生、轉職工程師與需要鞏固數位邏輯、時序與 RTL 基礎者',
    targetAudience: '電機／資工學生、轉職工程師與零基礎入門者',
    entryRequirements: '無須任何電子電機、Linux 或 Verilog 背景（Assumed Prior Knowledge: 無）',
    prerequisitePolicy: 'All foundational prerequisites included sequentially inside Chapter 0.',
    estimatedHours: 38,
    targetSkills: ['digital-logic', 'verilog-rtl', 'debugging', 'systemverilog'],
    chapterIds: [
      'fnd-ch1', 'fnd-ch2', 'fnd-ch3', 'fnd-ch4', 'fnd-ch5', 'fnd-ch6',
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10', 'fnd-ch11', 'fnd-ch12',
      'sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36', 'sv-cv-51', 'sv-ch48',
      'soc-ch1', 'soc-ch2',
    ],
    requiredChapters: [
      'fnd-ch1', 'fnd-ch2', 'fnd-ch3', 'fnd-ch4', 'fnd-ch5', 'fnd-ch6',
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10', 'fnd-ch11', 'fnd-ch12',
      'sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36', 'sv-cv-51', 'sv-ch48',
      'soc-ch1', 'soc-ch2',
    ],
    optionalChapters: ['sv-ch37', 'sv-ch38'],
    requiredLabs: ['/fundamentals', '/first-rtl-lab', '/dv-studio'],
    recommendedLabs: ['/fundamentals', '/first-rtl-lab', '/dv-studio', '/waveform-lab', '/dv-calculators'],
    requiredProjects: ['sync-fifo-v1'],
    requiredAssessments: ['Chapter 0 Quizzes (>=80%)', 'Entry/Exit Diagnostic'],
    exitCompetencies: ['Digital Logic', 'RTL Design', 'Basic Self-Checking Testbench'],
  },
  {
    id: 'verification-engineer-bootcamp',
    name: 'Verification Engineer Bootcamp',
    titleZh: 'IC 驗證工程師 24 週完整培訓路線',
    badge: '核心主線 · 24 週',
    objective: '完整對齊 24 週 Bootcamp 必修範圍，系統化培養獨立撰寫 Verification Plan、SV/UVM Testbench、Assertion、Scoreboard 與獨立驗證專案之能力。',
    audience: '目標成為一線 IC / SoC DV 驗證工程師之完整系統化學習者',
    targetAudience: '目標成為 ASIC / SoC DV 驗證工程師之完整系統化學習者',
    entryRequirements: '零基礎可從 Week 1（Chapter 0）開始，或透過 20 題診斷跳過已熟練之先修單元',
    prerequisitePolicy: 'Aligned 1:1 with BOOTCAMP_24_WEEKS requiredChapters (single source of truth).',
    estimatedHours: BOOTCAMP_WORKLOAD.standardTrackHours,
    professionalEstimatedHours: BOOTCAMP_WORKLOAD.professionalTrackHours,
    targetSkills: ['digital-logic', 'verilog-rtl', 'systemverilog', 'oop', 'randomization', 'sva', 'uvm', 'amba', 'soc', 'debugging'],
    chapterIds: BOOTCAMP_REQUIRED_CHAPTERS,
    requiredChapters: BOOTCAMP_REQUIRED_CHAPTERS,
    optionalChapters: BOOTCAMP_OPTIONAL_CHAPTERS,
    requiredLabs: ['/playground', '/dv-studio', '/ral-lab', '/vplan-studio'],
    recommendedLabs: ['/playground', '/soc-spi-project', '/ral-lab', '/waveform-lab', '/dv-studio', '/vplan-studio', '/agentic-dv-lab'],
    requiredProjects: ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1', 'mini-soc-v1'],
    requiredAssessments: ['24-Week Qualification Engine', 'Midterm Mock Exam', 'Independent Final Assessment'],
    exitCompetencies: ['RTL Design', 'SystemVerilog', 'CRV', 'UVM', 'SVA', 'Coverage', 'Scoreboard', 'AMBA', 'SoC Integration'],
  },
  {
    id: 'advanced-soc-verification',
    name: 'Advanced SoC Verification',
    titleZh: '進階 SoC 子系統與 UVM RAL／協議實戰路線',
    badge: '進階實戰 · 8–10 週',
    objective: '針對已具備數位邏輯與 SV 基礎者，專攻 SVA、UVM RAL、AMBA 協議、低功耗與 SoC 子系統整合閉環驗證。',
    audience: '已具備 SV/UVM 基礎，專攻 AMBA、RAL、低功耗、中斷與系統級閉環驗證者',
    targetAudience: '已具備 SV / Verilog 基礎之進階學習者與在職工程師',
    entryRequirements: 'Assumed Prior Knowledge: Digital Logic, Verilog RTL, SV Core (or Diagnostic >= 75% in Foundation + SV Core)',
    prerequisitePolicy: 'Earlier Foundation/SV chapters are classified as Assumed Prior Knowledge / Diagnostic Bypass.',
    estimatedHours: 64,
    targetSkills: ['sva', 'uvm', 'amba', 'soc', 'debugging', 'randomization'],
    chapterIds: [
      'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19', 'sv-ch20', 'sv-ch23', 'sv-ch31', 'sv-ch33', 'sv-ch34',
      'uvm-ch10', 'uvm-ch17', 'uvm-ch22', 'uvm-ch27', 'uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch31', 'uvm-ch34', 'uvm-ch35',
      'uvm-cv-101', 'uvm-cv-105', 'uvm-cv-109', 'uvm-cv-113',
      'soc-ch1', 'soc-ch2', 'soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch6', 'soc-ch7', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11',
    ],
    requiredChapters: [
      'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19', 'sv-ch20', 'sv-ch23', 'sv-ch31', 'sv-ch33', 'sv-ch34',
      'uvm-ch10', 'uvm-ch17', 'uvm-ch22', 'uvm-ch27', 'uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch31', 'uvm-ch34', 'uvm-ch35',
      'uvm-cv-101', 'uvm-cv-105', 'uvm-cv-109', 'uvm-cv-113',
      'soc-ch1', 'soc-ch2', 'soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch6', 'soc-ch7', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11',
    ],
    optionalChapters: ['soc-ch5', 'uvm-ch32', 'uvm-ch33'],
    requiredLabs: ['/playground', '/ral-lab', '/ip-protocols', '/vplan-studio'],
    recommendedLabs: ['/playground', '/soc-spi-project', '/ral-lab', '/ip-protocols', '/vplan-studio', '/agentic-dv-lab'],
    requiredProjects: ['apb-regbank-v1', 'axi4lite-slave-v1', 'mini-soc-v1'],
    requiredAssessments: ['Protocol & RAL Verification', 'Mini SoC Regression'],
    exitCompetencies: ['AMBA Protocol', 'Register Verification', 'SoC Integration', 'Regression & Closure'],
  },
  {
    id: 'dv-interview-preparation',
    name: 'DV Interview Preparation',
    titleZh: '一線 IC 設計廠 DV 面試衝刺路線',
    badge: '求職衝刺 · 4–6 週',
    objective: '高密度複習一線 IC 設計廠 DV 筆試、白板題與架構問答，並透過模擬考與作品集驗證實戰表達能力。',
    audience: '準備聯發科、NVIDIA、AMD、Qualcomm 等 DV 技術筆試與白板面試者',
    targetAudience: '具備基礎知識、準備求職面試衝刺者',
    entryRequirements: 'Assumed Prior Knowledge: Foundation RTL + SV/UVM core concepts (Remedial links provided on weak diagnostic domains)',
    prerequisitePolicy: 'Fast-track review path; earlier prerequisite chapters are classified as Assumed Prior Knowledge / Remedial Learning.',
    estimatedHours: 42,
    targetSkills: ['verilog-rtl', 'systemverilog', 'oop', 'randomization', 'sva', 'uvm', 'amba', 'debugging'],
    chapterIds: [
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10',
      'sv-ch1', 'sv-ch2', 'sv-ch4', 'sv-ch5', 'sv-ch7', 'sv-ch8', 'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch25', 'sv-ch31', 'sv-ch33', 'sv-ch40', 'sv-ch48',
      'uvm-ch1', 'uvm-ch2', 'uvm-ch6', 'uvm-ch10', 'uvm-ch11', 'uvm-ch22', 'uvm-ch28', 'uvm-ch30', 'uvm-cv-56', 'uvm-cv-101',
      'soc-ch1', 'soc-ch3', 'soc-ch6', 'soc-ch7', 'soc-ch8',
    ],
    requiredChapters: [
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10',
      'sv-ch1', 'sv-ch2', 'sv-ch4', 'sv-ch5', 'sv-ch7', 'sv-ch8', 'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch25', 'sv-ch31', 'sv-ch33', 'sv-ch40', 'sv-ch48',
      'uvm-ch1', 'uvm-ch2', 'uvm-ch6', 'uvm-ch10', 'uvm-ch11', 'uvm-ch22', 'uvm-ch28', 'uvm-ch30', 'uvm-cv-56', 'uvm-cv-101',
      'soc-ch1', 'soc-ch3', 'soc-ch6', 'soc-ch7', 'soc-ch8',
    ],
    optionalChapters: ['sv-ch18', 'sv-ch19', 'uvm-ch29'],
    requiredLabs: ['/interview', '/mock-exam', '/dv-studio', '/portfolio'],
    recommendedLabs: ['/interview', '/mock-exam', '/dv-studio', '/waveform-lab', '/dv-calculators', '/daily-challenge', '/portfolio'],
    requiredProjects: ['sync-fifo-v1'],
    requiredAssessments: ['Mock Exams (>=80%)', 'Whiteboard Interview Prep', 'Engineering Portfolio Export'],
    exitCompetencies: ['Debugging', 'SystemVerilog', 'UVM Architecture', 'AMBA Protocol', 'Technical Communication'],
  },
]);

export const DEFAULT_LEARNING_PATH_ID = 'verification-engineer-bootcamp';

export function getLearningPathById(pathId) {
  return LEARNING_PATHS.find(p => p.id === pathId) || LEARNING_PATHS[1];
}
