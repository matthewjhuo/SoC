// M4-07C Independent Final Assessment — Unseen Original DUT (4-Port Credit Arbiter) & 100% Rubric
// Human-only criteria stay PENDING_REVIEW; unsupported tool metrics stay NOT_ASSESSED (never auto-full or silently reweighted).

export const FINAL_ASSESSMENT_DUT = Object.freeze({
  id: 'final-credit-arbiter-v1',
  title: 'Independent Final Assessment: 4-Port Credit-Based Round-Robin Arbiter',
  titleZh: '獨立最終驗證評量：4 埠信用額度輪詢仲裁器（未公開解答原創 DUT）',
  specification: [
    '4 個獨立請求埠 req[3:0]，每埠具備 4-bit 信用額度 credit[3:0]（重置預設值為 4\'d4）。',
    '僅具備 req[i]=1 且 credit[i]>0 之埠可參與 Round-Robin 仲裁，每拍至多核發 1 個 one-hot grant[3:0]。',
    '獲得 grant[i] 後該埠 credit[i] 遞減 1；refill_en[i]=1 時該埠 credit[i] 遞增 1（飽和上限 4\'d15）。',
    '同步遞減與 refill 發生於同一拍時，credit[i] 維持不變（不得漏計或下溢）。',
    '低態有效非同步重置 rst_n=0 立即清除 grant=0、回復輪詢指標至 Port 0、重設所有 credit=4。',
  ],
  requiredDeliverables: [
    'Specification Understanding & Requirement List',
    'Verification Plan (vPlan)',
    'Independent Testbench & Stimulus Generator',
    'Cycle-Accurate Reference Model & Scoreboard',
    'One-Hot / Starvation / Credit-Bounds Assertions',
    'Boundary & Negative Tests + Injected Bug Detection',
    'Multi-Seed Regression & Final Verification Report',
  ],
});

export const FINAL_ASSESSMENT_RUBRIC = Object.freeze([
  { id: 'spec-understanding', label: 'Specification Understanding', weight: 10, evalMode: 'human-review' },
  { id: 'verification-plan', label: 'Verification Plan', weight: 10, evalMode: 'human-review' },
  { id: 'testbench-architecture', label: 'Testbench Architecture', weight: 15, evalMode: 'human-review' },
  { id: 'stimulus-quality', label: 'Stimulus Quality', weight: 10, evalMode: 'automated' },
  { id: 'scoreboard-ref-model', label: 'Scoreboard / Reference Model', weight: 15, evalMode: 'automated' },
  { id: 'assertion-checker', label: 'Assertion / Checker', weight: 10, evalMode: 'automated' },
  { id: 'coverage-analysis', label: 'Coverage Analysis', weight: 10, evalMode: 'tool-dependent' },
  { id: 'debugging', label: 'Debugging (Bug Detection)', weight: 10, evalMode: 'automated' },
  { id: 'regression-report', label: 'Regression & Report', weight: 10, evalMode: 'human-review' },
]);

export function evaluateFinalAssessmentRubric(evidence = {}) {
  const items = FINAL_ASSESSMENT_RUBRIC.map(r => {
    const provided = evidence[r.id];
    if (r.evalMode === 'human-review' && !provided?.humanReviewed) {
      return { ...r, status: 'PENDING_REVIEW', score: null, earnedPoints: 0 };
    }
    if (r.evalMode === 'tool-dependent' && provided?.toolSupported === false) {
      return { ...r, status: 'NOT_ASSESSED', score: null, earnedPoints: 0, note: 'Simulator lacks IEEE covergroup; weight NOT silently redistributed.' };
    }
    if (typeof provided?.score === 'number' && provided.score >= 0 && provided.score <= 100) {
      const earned = Number(((provided.score / 100) * r.weight).toFixed(2));
      return { ...r, status: 'ASSESSED', score: provided.score, earnedPoints: earned };
    }
    return { ...r, status: 'NOT_ASSESSED', score: null, earnedPoints: 0 };
  });

  const totalWeight = items.reduce((s, i) => s + i.weight, 0);
  const scoredMaxWeight = items.filter(i => i.status === 'ASSESSED').reduce((s, i) => s + i.weight, 0);
  const scoredPoints = Number(items.reduce((s, i) => s + i.earnedPoints, 0).toFixed(2));
  const pendingReviewWeight = items.filter(i => i.status === 'PENDING_REVIEW').reduce((s, i) => s + i.weight, 0);
  const notAssessedWeight = items.filter(i => i.status === 'NOT_ASSESSED').reduce((s, i) => s + i.weight, 0);

  return {
    dutId: FINAL_ASSESSMENT_DUT.id,
    totalWeight,
    scoredPoints,
    scoredMaxWeight,
    pendingReviewWeight,
    notAssessedWeight,
    items,
  };
}
