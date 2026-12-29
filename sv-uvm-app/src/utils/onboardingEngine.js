// M4-04A Deterministic Beginner Onboarding Recommendation Engine (100% Offline)
import { getLearningPathById } from '../data/learningPaths.js';
import { getBootcampWorkloadSummary } from '../data/bootcampPlan.js';

export const ONBOARDING_STORAGE_KEY = 'soc_dv_onboarding_v1';

export const BACKGROUND_OPTIONS = Object.freeze([
  { id: 'zero-base', label: '完全零基礎（未學過數位邏輯／Verilog）' },
  { id: 'ee-cs-student', label: '電機／資工學生（具基礎程式或邏輯概念）' },
  { id: 'verilog-basic', label: '已具備 Verilog RTL 基礎' },
  { id: 'sv-basic', label: '已具備 SystemVerilog 基礎' },
  { id: 'working-dv', label: '在職 DV Engineer（進階強化）' },
  { id: 'interview-prep', label: '求職面試衝刺準備' },
]);

export const GOAL_OPTIONS = Object.freeze([
  { id: 'semiconductor', label: '認識半導體與數位電路原理' },
  { id: 'rtl-design', label: 'RTL Design 數位設計基礎' },
  { id: 'design-verification', label: '成為 SoC / ASIC Design Verification 工程師' },
  { id: 'uvm', label: '掌握 UVM 驗證方法論' },
  { id: 'soc-verification', label: '進階 SoC / AMBA / RAL 系統驗證' },
  { id: 'job-interview', label: '一線 IC 設計廠求職面試' },
  { id: 'career-growth', label: '在職工程能力進階與作品集' },
]);

export const WEEKLY_HOURS_PRESETS = Object.freeze([3, 5, 10, 15, 20]);

export function computeOnboardingPlan(input = {}) {
  const background = input.background || 'zero-base';
  const goal = input.goal || 'design-verification';
  const weeklyHours = Math.max(1, Math.min(60, Number(input.weeklyHours) || 5));
  const hasLocalEda = Boolean(input.hasLocalEda);
  const workload = getBootcampWorkloadSummary();

  let recommendedPathId = 'verification-engineer-bootcamp';
  let startRoute = '/fundamentals';
  let startLabel = '從互動數位原理（15 個免安裝模組）開始';
  let totalEstimatedHours = workload.standardTrackHours;

  if (background === 'zero-base' || goal === 'semiconductor' || goal === 'rtl-design') {
    recommendedPathId = 'digital-design-foundation';
    startRoute = '/fundamentals';
    startLabel = '先體驗免安裝互動基礎實驗，再進入 Chapter 0 第 1 章';
    totalEstimatedHours = 38;
  } else if (background === 'interview-prep' || goal === 'job-interview') {
    recommendedPathId = 'dv-interview-preparation';
    startRoute = '/diagnostic';
    startLabel = '先完成 20 題程度診斷定位弱項，再進入面試衝刺路線';
    totalEstimatedHours = 42;
  } else if (background === 'working-dv' || goal === 'soc-verification') {
    recommendedPathId = 'advanced-soc-verification';
    startRoute = '/playground';
    startLabel = '直接挑戰 Verification Playground 獨立驗證專案與進階 SoC 路線';
    totalEstimatedHours = 64;
  } else if (background === 'sv-basic' || goal === 'uvm') {
    recommendedPathId = 'verification-engineer-bootcamp';
    startRoute = '/uvm/uvm-ch1';
    startLabel = '從 UVM 核心架構切入 24 週完整培訓路線';
    totalEstimatedHours = workload.standardTrackHours;
  } else if (background === 'verilog-basic') {
    recommendedPathId = 'verification-engineer-bootcamp';
    startRoute = '/sv/sv-ch1';
    startLabel = '從 SystemVerilog 第 1 章切入 24 週完整培訓路線';
    totalEstimatedHours = workload.standardTrackHours;
  } else {
    recommendedPathId = 'verification-engineer-bootcamp';
    startRoute = '/foundation/fnd-ch1';
    startLabel = '從 Chapter 0 零基礎入門開始 24 週培訓';
    totalEstimatedHours = workload.standardTrackHours;
  }

  const pathObj = getLearningPathById(recommendedPathId);
  const estimatedWeeks = Math.max(1, Math.ceil(totalEstimatedHours / weeklyHours));
  const targetDate = new Date(Date.now() + estimatedWeeks * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return {
    background,
    goal,
    weeklyHours,
    hasLocalEda,
    recommendedPathId: pathObj.id,
    recommendedPathName: pathObj.name,
    recommendedPathZh: pathObj.titleZh,
    startRoute,
    startLabel,
    totalEstimatedHours,
    estimatedWeeks,
    estimatedCompletionDate: targetDate,
    isEstimateOnly: true,
    toolGuidance: hasLocalEda
      ? '您已具備本機 EDA 環境，可隨時啟動 `node scripts/local-sim-runner.mjs` 執行真實 Icarus / Verilator 模擬與自動評分。'
      : '您目前尚未安裝本機 EDA 工具——完全沒問題！可以先使用免安裝瀏覽器互動實驗（/fundamentals、/first-rtl-lab），準備好時再到 /eda-setup 依步驟安裝。',
  };
}
