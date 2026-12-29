// M4-07A & M4-07B 14-Dimension DV Competency Matrix & Internal Assessment Levels (Level 0..5)
// Strictly evidence-based: zero evidence -> score: null, status: 'Not Assessed'.
// Single chapter or single project NEVER grants unrelated dimensions full score.
import { computeDvCompetencyBreakdown } from './dvCompetencyRubric.js';
import { VERIFICATION_PROJECTS } from '../data/verificationProjects.js';

export const ASSESSMENT_LEVELS = Object.freeze([
  { level: 0, id: 'level-0', label: 'Level 0 — Not Assessed', description: '尚未累積任何經核驗之學習或實作證據。' },
  { level: 1, id: 'level-1', label: 'Level 1 — Foundation Knowledge', description: '已具備理論知識與測驗紀錄（尚未包含獨立實作證據）。' },
  { level: 2, id: 'level-2', label: 'Level 2 — Guided Practice', description: '已完成引導式實驗或基礎除錯練習。' },
  { level: 3, id: 'level-3', label: 'Level 3 — Independent Implementation', description: '至少完成 1 項具獨立學分之 RTL 或 Verification Challenge 專案。' },
  { level: 4, id: 'level-4', label: 'Level 4 — Integrated Verification', description: '完成至少 2 項跨領域獨立驗證專案並涵蓋多項核心能力維度。' },
  { level: 5, id: 'level-5', label: 'Level 5 — Advanced Project Evidence', description: '完成系統級整合驗證專案（如 Mini SoC）與獨立最終評量。' },
]);

export const ASSESSMENT_LEVEL_DISCLAIMER =
  '本等級（Level 0–5）僅代表平台內部已驗證之學習成果，絕不等同 Junior/Senior/Staff/Principal Engineer 職級、實際職場年資、公司錄取資格或正式專業證照。';

export const FOURTEEN_COMPETENCY_DIMENSIONS = Object.freeze([
  { id: 'digital-logic', label: 'Digital Logic', labelZh: '數位邏輯與時序基礎', projects: ['sync-fifo-v1'], chapterPrefix: 'fnd-' },
  { id: 'rtl-design', label: 'RTL Design', labelZh: 'RTL 硬體設計', projects: ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1'], rubricKey: 'rtlDesign' },
  { id: 'systemverilog', label: 'SystemVerilog', labelZh: 'SystemVerilog 語言與驗證架構', projects: ['sync-fifo-v1', 'uart-ctrl-v1', 'spi-ctrl-v1'], rubricKey: 'testbenchDevelopment' },
  { id: 'oop', label: 'Object-Oriented Programming', labelZh: '物件導向驗證設計', projects: [], chapterPrefix: 'sv-ch4' },
  { id: 'crv', label: 'Constrained Random Verification', labelZh: '約束隨機驗證 (CRV)', projects: ['sync-fifo-v1', 'apb-regbank-v1', 'axi4lite-slave-v1'] },
  { id: 'uvm-architecture', label: 'UVM Architecture', labelZh: 'UVM 驗證架構', projects: [], chapterPrefix: 'uvm-' },
  { id: 'assertion-based-verification', label: 'Assertion-Based Verification', labelZh: '斷言驗證 (SVA / Checker)', projects: ['sync-fifo-v1', 'axi4lite-slave-v1'], rubricKey: 'assertionDevelopment' },
  { id: 'functional-coverage', label: 'Functional Coverage', labelZh: '功能覆蓋率分析', projects: ['sync-fifo-v1'], rubricKey: 'coverageAnalysis' },
  { id: 'scoreboard-ref-model', label: 'Scoreboard / Reference Model', labelZh: 'Scoreboard 與參考模型', projects: ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1', 'mini-soc-v1'], rubricKey: 'scoreboardDesign' },
  { id: 'debugging', label: 'Debugging', labelZh: '波形與日誌除錯', projects: ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1', 'mini-soc-v1'], rubricKey: 'debugging' },
  { id: 'amba-protocol', label: 'AMBA Protocol', labelZh: 'AMBA APB / AHB / AXI 協議', projects: ['apb-regbank-v1', 'axi4lite-slave-v1', 'mini-soc-v1'], rubricKey: 'protocolVerification' },
  { id: 'register-verification', label: 'Register Verification', labelZh: '暫存器模型與 RAL 驗證', projects: ['apb-regbank-v1', 'mini-soc-v1'] },
  { id: 'soc-integration', label: 'SoC Integration', labelZh: 'SoC 子系統整合驗證', projects: ['mini-soc-v1', 'spi-ctrl-v1'] },
  { id: 'regression-closure', label: 'Regression & Verification Closure', labelZh: '回歸測試與驗證收斂', projects: ['sync-fifo-v1', 'mini-soc-v1'], rubricKey: 'mutationDetection' },
]);

export function computeFourteenDimensionCompetency(progress = {}) {
  const base8 = computeDvCompetencyBreakdown(progress);
  const creditedProjects = Object.entries(progress.projectEvidence || {})
    .filter(([, p]) => p?.status === 'completed' && p?.creditGranted !== false)
    .map(([id, p]) => ({ id, ...p }));
  const creditedProjectIds = new Set(creditedProjects.map(p => p.id));

  const dimensions = FOURTEEN_COMPETENCY_DIMENSIONS.map(dim => {
    const matchingProjects = creditedProjects.filter(p => dim.projects.includes(p.id));
    const baseEntry = dim.rubricKey ? base8[dim.rubricKey] : null;
    const baseScore = (baseEntry && baseEntry.status === 'Assessed' && typeof baseEntry.score === 'number') ? baseEntry.score : null;

    let score = baseScore;
    let evidenceCount = matchingProjects.length + (baseScore !== null ? 1 : 0);
    let evidenceSource = baseScore !== null ? 'Verified Challenge Rubric' : (matchingProjects.length > 0 ? 'Credited Verification Project' : 'None');
    let lastVerifiedTime = matchingProjects[0]?.verifiedAt || matchingProjects[0]?.completedAt || null;

    if (score === null && matchingProjects.length > 0) {
      const avg = Math.round(matchingProjects.reduce((s, p) => s + (p.score ?? 85), 0) / matchingProjects.length);
      score = Math.min(100, avg);
    }

    const assessed = score !== null;
    return {
      id: dim.id,
      label: dim.label,
      labelZh: dim.labelZh,
      score,
      status: assessed ? 'Assessed' : 'Not Assessed',
      evidenceCount,
      evidenceSource,
      lastVerifiedTime,
      applicableProjects: dim.projects.map(pid => VERIFICATION_PROJECTS.find(vp => vp.id === pid)?.name || pid),
      weaknessAnalysis: !assessed ? '尚未評量（不得視為能力不足）' : (score < 70 ? '分數低於 70%，建議補強對應實驗與錯題' : '目前表現穩健'),
      suggestedImprovement: !assessed
        ? (dim.projects.length ? `完成對應獨立專案（${dim.projects[0]}）以取得實作證據` : '需於支援完整 SV/UVM 模擬器之環境取得實作證據')
        : '持續累積多專案跨種子回歸證據',
      missingEvidence: !assessed ? ['尚無經核驗之獨立實作或專案證據'] : [],
      confidence: !assessed ? 'None' : (evidenceCount >= 2 ? 'High' : 'Moderate'),
    };
  });

  // Determine internal Level 0..5 conservatively
  const hasQuiz = Object.keys(progress.quizzes || {}).length > 0 || Boolean(progress.diagnosticResult);
  const hasGuidedOrDebug = Object.keys(progress.labExecutions || {}).length > 0 || Object.keys(progress.bugHuntSolved || {}).length > 0;
  let levelNum = 0;
  if (creditedProjectIds.has('mini-soc-v1') && creditedProjects.length >= 2) levelNum = 5;
  else if (creditedProjects.length >= 2) levelNum = 4;
  else if (creditedProjects.length >= 1) levelNum = 3;
  else if (hasGuidedOrDebug) levelNum = 2;
  else if (hasQuiz) levelNum = 1;

  return {
    dimensions,
    assessedCount: dimensions.filter(d => d.status === 'Assessed').length,
    totalDimensions: dimensions.length,
    assessmentLevel: ASSESSMENT_LEVELS[levelNum],
    levelDisclaimer: ASSESSMENT_LEVEL_DISCLAIMER,
  };
}
