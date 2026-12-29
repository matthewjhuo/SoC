// Four Switchable Structured Learning Paths (M2-04 + M4-01D dynamic hours)
// Switching paths updates active path preference ONLY — 100% of historical chapter progress,
// quiz scores, wrong questions, bookmarks, and practical evidence are preserved.
import { getBootcampWorkloadSummary } from './bootcampPlan.js';

const BOOTCAMP_WORKLOAD = getBootcampWorkloadSummary();

export const LEARNING_PATHS = Object.freeze([
  {
    id: 'digital-design-foundation',
    name: 'Digital Design Foundation',
    titleZh: '數位設計與 RTL 零基礎入門路線',
    badge: '入門打底 · 6–8 週',
    audience: '電機／資工學生、轉職工程師與需要鞏固數位邏輯、時序與 RTL 基礎者',
    estimatedHours: 38,
    targetSkills: ['digital-logic', 'verilog-rtl', 'debugging', 'systemverilog'],
    chapterIds: [
      'fnd-ch1', 'fnd-ch2', 'fnd-ch3', 'fnd-ch4', 'fnd-ch5', 'fnd-ch6',
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10', 'fnd-ch11', 'fnd-ch12',
      'sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36', 'sv-cv-51', 'sv-ch48',
      'soc-ch1', 'soc-ch2',
    ],
    recommendedLabs: ['/dv-studio', '/waveform-lab', '/dv-calculators'],
  },
  {
    id: 'verification-engineer-bootcamp',
    name: 'Verification Engineer Bootcamp',
    titleZh: 'IC 驗證工程師 24 週完整培訓路線',
    badge: '核心主線 · 24 週',
    audience: '目標成為一線 IC / SoC DV 驗證工程師之完整系統化學習者',
    estimatedHours: BOOTCAMP_WORKLOAD.standardTrackHours,
    professionalEstimatedHours: BOOTCAMP_WORKLOAD.professionalTrackHours,
    targetSkills: ['digital-logic', 'verilog-rtl', 'systemverilog', 'oop', 'randomization', 'sva', 'uvm', 'amba', 'soc', 'debugging'],
    chapterIds: [
      'fnd-ch1', 'fnd-ch2', 'fnd-ch3', 'fnd-ch4', 'fnd-ch5', 'fnd-ch6',
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10', 'fnd-ch11', 'fnd-ch12',
      'sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36', 'sv-cv-51', 'sv-cv-53', 'sv-cv-54', 'sv-cv-55', 'sv-cv-56', 'sv-cv-57', 'sv-cv-58', 'sv-cv-59',
      'sv-ch3', 'sv-ch4', 'sv-ch5', 'sv-ch7', 'sv-ch8', 'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch25', 'sv-ch31', 'sv-ch33', 'sv-ch40', 'sv-ch48',
      'uvm-ch1', 'uvm-ch2', 'uvm-ch11', 'uvm-ch47', 'uvm-cv-53', 'uvm-cv-54', 'uvm-cv-55', 'uvm-cv-56', 'uvm-cv-57', 'uvm-cv-58',
      'uvm-ch5', 'uvm-ch6', 'uvm-ch10', 'uvm-ch17', 'uvm-ch22', 'uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch34',
      'soc-ch1', 'soc-ch2', 'soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch6', 'soc-ch7', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11',
    ],
    recommendedLabs: ['/soc-spi-project', '/ral-lab', '/waveform-lab', '/dv-studio', '/vplan-studio', '/agentic-dv-lab'],
  },
  {
    id: 'advanced-soc-verification',
    name: 'Advanced SoC Verification',
    titleZh: '進階 SoC 子系統與 UVM RAL／協議實戰路線',
    badge: '進階實戰 · 8–10 週',
    audience: '已具備 SV/UVM 基礎，專攻 AMBA、RAL、低功耗、中斷與系統級閉環驗證者',
    estimatedHours: 64,
    targetSkills: ['sva', 'uvm', 'amba', 'soc', 'debugging', 'randomization'],
    chapterIds: [
      'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19', 'sv-ch20', 'sv-ch23', 'sv-ch31', 'sv-ch33', 'sv-ch34',
      'uvm-ch10', 'uvm-ch17', 'uvm-ch22', 'uvm-ch27', 'uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch31', 'uvm-ch34', 'uvm-ch35',
      'uvm-cv-101', 'uvm-cv-105', 'uvm-cv-109', 'uvm-cv-113',
      'soc-ch1', 'soc-ch2', 'soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch6', 'soc-ch7', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11',
    ],
    recommendedLabs: ['/soc-spi-project', '/ral-lab', '/ip-protocols', '/vplan-studio', '/agentic-dv-lab'],
  },
  {
    id: 'dv-interview-preparation',
    name: 'DV Interview Preparation',
    titleZh: '一線 IC 設計廠 DV 面試衝刺路線',
    badge: '求職衝刺 · 4–6 週',
    audience: '準備聯發科、NVIDIA、AMD、Qualcomm 等 DV 技術筆試與白板面試者',
    estimatedHours: 42,
    targetSkills: ['verilog-rtl', 'systemverilog', 'oop', 'randomization', 'sva', 'uvm', 'amba', 'debugging'],
    chapterIds: [
      'fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10',
      'sv-ch1', 'sv-ch2', 'sv-ch4', 'sv-ch5', 'sv-ch7', 'sv-ch8', 'sv-ch9', 'sv-ch10', 'sv-ch17', 'sv-ch25', 'sv-ch31', 'sv-ch33', 'sv-ch40', 'sv-ch48',
      'uvm-ch1', 'uvm-ch2', 'uvm-ch6', 'uvm-ch10', 'uvm-ch11', 'uvm-ch22', 'uvm-ch28', 'uvm-ch30', 'uvm-cv-56', 'uvm-cv-101',
      'soc-ch1', 'soc-ch3', 'soc-ch6', 'soc-ch7', 'soc-ch8',
    ],
    recommendedLabs: ['/interview', '/mock-exam', '/dv-studio', '/waveform-lab', '/dv-calculators', '/daily-challenge'],
  },
]);

export const DEFAULT_LEARNING_PATH_ID = 'verification-engineer-bootcamp';

export function getLearningPathById(pathId) {
  return LEARNING_PATHS.find(p => p.id === pathId) || LEARNING_PATHS[1];
}
