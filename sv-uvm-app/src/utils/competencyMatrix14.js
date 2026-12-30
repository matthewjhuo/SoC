// M4-07A/B + M4.1 P0-01/P0-02: Strict Evidence-Based 14-Dimension DV Competency Matrix & Levels (0..5)
// RED LINES:
//   - NEVER use `creditGranted !== false` (must be explicit `creditGranted === true`).
//   - NEVER use `score ?? 85` fallback (missing formal numeric score => null / Not Assessed).
//   - Self-Reported projects, missing provenance, stale, or revoked evidence NEVER earn independent scores or Level 3..5.
//   - Properly consumes the ARRAY returned by computeDvCompetencyBreakdown(progress).
//   - Functional Coverage stays Not Assessed unless genuine coverage evidence is present.
import { computeDvCompetencyBreakdown } from './dvCompetencyRubric.js';
import { VERIFICATION_PROJECTS } from '../data/verificationProjects.js';
import { TRUSTED_MUTATION_MANIFEST, FINAL_ASSESSMENT_DUT_ID } from '../data/trustedMutationManifest.js';

export const VERIFIED_INDEPENDENT_PROVENANCE = Object.freeze(new Set([
  'Local Simulation Verified',
  'Remote Simulation Verified',
  'Instructor Reviewed',
]));

export const ASSESSMENT_LEVELS = Object.freeze([
  { level: 0, id: 'level-0', label: 'Level 0 — Not Assessed', description: '尚未累積任何經核驗之學習或實作證據。' },
  { level: 1, id: 'level-1', label: 'Level 1 — Foundation Knowledge', description: '已具備理論知識與測驗紀錄（尚未包含獨立實作證據）。' },
  { level: 2, id: 'level-2', label: 'Level 2 — Guided Practice', description: '已完成引導式實驗或基礎除錯練習。' },
  { level: 3, id: 'level-3', label: 'Level 3 — Independent Implementation', description: '至少完成 1 項具獨立學分（creditGranted=true + 模擬器核驗來源）之 Challenge 專案。' },
  { level: 4, id: 'level-4', label: 'Level 4 — Integrated Verification', description: '完成至少 2 項不同之獨立核驗專案且跨至少 3 項獨立能力維度。' },
  { level: 5, id: 'level-5', label: 'Level 5 — Advanced Project Evidence', description: '完成核驗之 Mini SoC 專案、獨立最終評量、必要工程交付物與人工複審確認。' },
]);

export const ASSESSMENT_LEVEL_DISCLAIMER =
  '本等級（Level 0–5）僅代表平台內部已驗證之學習成果，絕不等同 Junior/Senior/Staff/Principal Engineer 職級、實際職場年資、公司錄取資格或正式專業證照。';

export const FOURTEEN_COMPETENCY_DIMENSIONS = Object.freeze([
  { id: 'digital-logic', label: 'Digital Logic', labelZh: '數位邏輯與時序基礎', projects: [], base8Name: null, evidenceKey: 'digital-logic' },
  { id: 'rtl-design', label: 'RTL Design', labelZh: 'RTL 硬體設計', projects: ['sync-fifo-v1', 'apb-regbank-v1', 'uart-ctrl-v1', 'spi-ctrl-v1', 'axi4lite-slave-v1'], base8Name: 'RTL Design', requiredMode: 'rtl-challenge' },
  { id: 'systemverilog', label: 'SystemVerilog', labelZh: 'SystemVerilog 語言與驗證架構', projects: ['sync-fifo-v1', 'uart-ctrl-v1', 'spi-ctrl-v1'], base8Name: 'Testbench Development', requiredMode: 'verification-challenge' },
  { id: 'oop', label: 'Object-Oriented Programming', labelZh: '物件導向驗證設計', projects: [], base8Name: null, evidenceKey: 'oop' },
  { id: 'crv', label: 'Constrained Random Verification', labelZh: '約束隨機驗證 (CRV)', projects: [], base8Name: null, evidenceKey: 'crv' },
  { id: 'uvm-architecture', label: 'UVM Architecture', labelZh: 'UVM 驗證架構', projects: [], base8Name: null, evidenceKey: 'uvm-architecture' },
  { id: 'assertion-based-verification', label: 'Assertion-Based Verification', labelZh: '斷言驗證 (SVA / Checker)', projects: [], base8Name: 'Assertion Development' },
  { id: 'functional-coverage', label: 'Functional Coverage', labelZh: '功能覆蓋率分析', projects: [], base8Name: 'Coverage Analysis' },
  { id: 'scoreboard-ref-model', label: 'Scoreboard / Reference Model', labelZh: 'Scoreboard 與參考模型', projects: [], base8Name: 'Scoreboard Design' },
  { id: 'debugging', label: 'Debugging', labelZh: '波形與日誌除錯', projects: [], base8Name: 'Debugging' },
  { id: 'amba-protocol', label: 'AMBA Protocol', labelZh: 'AMBA APB / AHB / AXI 協議', projects: ['apb-regbank-v1', 'axi4lite-slave-v1', 'mini-soc-v1'], base8Name: null },
  { id: 'register-verification', label: 'Register Verification', labelZh: '暫存器模型與 RAL 驗證', projects: ['apb-regbank-v1', 'mini-soc-v1'], base8Name: null },
  { id: 'soc-integration', label: 'SoC Integration', labelZh: 'SoC 子系統整合驗證', projects: ['mini-soc-v1', 'spi-ctrl-v1'], base8Name: null },
  { id: 'regression-closure', label: 'Regression & Verification Closure', labelZh: '回歸測試與驗證收斂', projects: [], base8Name: 'Mutation Detection' },
]);

const KNOWN_PROJECT_IDS = new Set(VERIFICATION_PROJECTS.map(p => p.id));
const SIM_ASSESSMENT_MODES = new Set(['rtl-challenge', 'verification-challenge']);
const SHA256_RE = /^[0-9a-f]{64}$/i;

export const STORAGE_INTEGRITY_DISCLAIMER =
  'Browser LocalStorage 僅供本機學習紀錄保存，不構成防竄改或第三方認證之正式工程證據。';

const ALLOWED_VALID_MUTANT_CLASSIFICATIONS = new Set([
  'DETECTED',
  'SURVIVING',
]);

const REJECTED_MUTANT_CLASSIFICATIONS = new Set([
  'TIMEOUT',
  'COMPILE_ERROR',
  'INFRA_ERROR',
  'SIMULATION_ERROR',
  'RESOURCE_ERROR',
  'INVALID_TESTBENCH',
  'UNEXECUTED',
  'EQUIVALENT_REVIEW_REQUIRED',
  'UNKNOWN',
]);

/**
 * M4.4.1 P0-01: Canonical Mutant Outcome Classification Resolver.
 * Uses `classification` (canonical from mutationEngine.mjs), retains legacy `status` compatibility,
 * rejects contradictions between `classification` and `status`, rejects any non-DETECTED/SURVIVING state,
 * and enforces `detected` boolean consistency.
 */
export function resolveCanonicalMutantClassification(item) {
  if (!item || typeof item !== 'object') return null;
  const hasClass = typeof item.classification === 'string' && item.classification.trim().length > 0;
  const hasStatus = typeof item.status === 'string' && item.status.trim().length > 0;
  if (!hasClass && !hasStatus) return null;

  const normClass = hasClass ? item.classification.trim().toUpperCase() : null;
  const normStatus = hasStatus ? item.status.trim().toUpperCase() : null;

  // Contradiction check: if both classification and status exist, they MUST agree!
  if (normClass && normStatus && normClass !== normStatus) return null;

  const effective = normClass || normStatus;
  if (REJECTED_MUTANT_CLASSIFICATIONS.has(effective)) return null;
  if (!ALLOWED_VALID_MUTANT_CLASSIFICATIONS.has(effective)) return null;

  // Verify `detected` boolean consistency when present
  if ('detected' in item) {
    if (typeof item.detected !== 'boolean') return null;
    if (effective === 'DETECTED' && item.detected !== true) return null;
    if (effective === 'SURVIVING' && item.detected !== false) return null;
  }

  return effective;
}

/**
 * M4.4.1 P0-01: Validate mutationReport against the TRUSTED project manifest AND recompute
 * detectedCount, executedMutantCount, executionCompleteness, and mutationScore from per-mutant
 * canonical `classification` outcomes (never blindly trusting summary fields!).
 */
export function isValidMutationReport(projectId, mut, expectedScore = null) {
  const manifest = TRUSTED_MUTATION_MANIFEST[projectId];
  if (!manifest) return false;
  if (!mut || typeof mut !== 'object') return false;

  const req = mut.requiredMutantCount;
  const exe = mut.executedMutantCount;
  const det = mut.detectedCount;
  // Strictly enforce trusted manifest count (rejects 1/1 masquerading as 5/5, 4/4, or 12/12!)
  if (!Number.isInteger(req) || req !== manifest.requiredCount) return false;
  if (!Number.isInteger(exe) || exe !== manifest.requiredCount) return false;
  if (!Number.isInteger(det) || det < 0 || det > manifest.requiredCount) return false;
  if (mut.executionCompleteness !== 100) return false;
  if (mut.goldenDutPassRate !== 100) return false;
  if ('goldenPassed' in mut && mut.goldenPassed !== true) return false;
  if (mut.passed !== true) return false;

  // Reject any missing, duplicate, unexpected, or infrastructure errors
  if (Array.isArray(mut.missingMutants) && mut.missingMutants.length > 0) return false;
  if (Array.isArray(mut.duplicateMutants) && mut.duplicateMutants.length > 0) return false;
  if (Array.isArray(mut.unexpectedMutants) && mut.unexpectedMutants.length > 0) return false;
  if (Array.isArray(mut.infrastructureErrors) && mut.infrastructureErrors.length > 0) return false;

  // Validate per-mutant ID set, canonical classification, and recompute summary metrics
  const outcomes = mut.outcomes || mut.mutants || mut.results;
  let effectiveDetected = det;
  let effectiveExecuted = exe;
  if (Array.isArray(outcomes)) {
    if (outcomes.length !== manifest.requiredCount) return false;
    const expectedSet = new Set(manifest.requiredIds);
    const seen = new Set();
    let recomputedDetected = 0;
    let recomputedExecuted = 0;
    for (const item of outcomes) {
      if (!item || typeof item !== 'object') return false;
      const mid = item.mutationId || item.id;
      if (typeof mid !== 'string' || !expectedSet.has(mid) || seen.has(mid)) return false;
      seen.add(mid);
      const cls = resolveCanonicalMutantClassification(item);
      if (!cls) return false; // Rejects TIMEOUT/INFRA_ERROR/COMPILE_ERROR/SIMULATION_ERROR/UNKNOWN/contradictions!
      recomputedExecuted++;
      if (cls === 'DETECTED') recomputedDetected++;
    }
    if (seen.size !== manifest.requiredCount) return false;
    if (recomputedExecuted !== manifest.requiredCount) return false;
    if (recomputedExecuted !== exe) return false;
    if (recomputedDetected !== det) return false;
    effectiveDetected = recomputedDetected;
    effectiveExecuted = recomputedExecuted;
  }

  const recomputedCompleteness = Math.round((effectiveExecuted / manifest.requiredCount) * 1000) / 10;
  if (recomputedCompleteness !== 100) return false;

  if (typeof mut.mutationScore !== 'number' || !Number.isFinite(mut.mutationScore)) return false;
  const recomputedScore = Math.round((effectiveDetected / manifest.requiredCount) * 10000) / 100;
  if (Math.abs(recomputedScore - mut.mutationScore) > 0.5) return false;
  if (expectedScore !== null && Math.abs(recomputedScore - expectedScore) > 0.5) return false;
  return true;
}

/**
 * Strict fail-closed validator for a credited independent project record (M4.3 P0-04).
 * Enforces projectId presence & match, mode-aware hash equality (submittedTbHash === executedTbHash
 * for verification-challenge; submittedRtlHash === executedRtlHash for rtl-challenge),
 * strict mutationScore (no score fallback), and mutationReport count/score consistency.
 */
export function isVerifiedCreditedProject(projectId, record, options = {}) {
  if (!projectId || !KNOWN_PROJECT_IDS.has(projectId)) return false;
  if (!record || typeof record !== 'object') return false;
  // M4.3 P0-04: record.projectId MUST exist and strictly equal projectId
  if (typeof record.projectId !== 'string' || record.projectId !== projectId) return false;
  if (record.status !== 'completed') return false;
  if (record.creditGranted !== true) return false;
  if (record.competencyVerified !== true) return false;
  if (record.revoked === true || record.stale === true) return false;
  if (record.compiled === false || record.executionPassed === false || record.assessmentPassed === false) return false;

  const prov = record.provenance || record.evidenceProvenance;
  if (!VERIFIED_INDEPENDENT_PROVENANCE.has(prov)) return false;

  if (typeof record.score !== 'number' || !Number.isFinite(record.score) || record.score < 0 || record.score > 100) {
    return false;
  }

  const maxAgeDays = options.maxAgeDays ?? 365;
  const nowMs = options.nowMs ?? Date.now();
  const FUTURE_SKEW_MS = 60 * 1000;

  // Separate explicit specification for Instructor Reviewed (manual audit) vs Simulation Verified
  if (prov === 'Instructor Reviewed') {
    if (!record.reviewId || typeof record.reviewId !== 'string') return false;
    if (!record.reviewer || typeof record.reviewer !== 'string') return false;
    const revTs = record.reviewedAt || record.verifiedAt;
    if (!revTs || typeof revTs !== 'string') return false;
    const revMs = Date.parse(revTs);
    if (!Number.isFinite(revMs) || revMs > nowMs + FUTURE_SKEW_MS) return false;
    if ((nowMs - revMs) / (1000 * 60 * 60 * 24) > maxAgeDays) return false;
    return true;
  }

  // Formal simulation evidence mandatory fields
  if (!SIM_ASSESSMENT_MODES.has(record.assessmentMode)) return false;
  if (typeof record.runId !== 'string' || !record.runId.trim()) return false;
  if (record.verificationStatus !== 'PASS') return false;
  if (typeof record.graderVersion !== 'string' || !record.graderVersion.trim()) return false;
  if (typeof record.simulatorVersion !== 'string' || !record.simulatorVersion.trim()) return false;

  const ts = record.executionTimestamp || record.verifiedAt || record.completedAt || record.timestamp;
  if (!ts || typeof ts !== 'string') return false;
  const tsMs = Date.parse(ts);
  if (!Number.isFinite(tsMs)) return false;
  if (tsMs > nowMs + FUTURE_SKEW_MS) return false;
  if ((nowMs - tsMs) / (1000 * 60 * 60 * 24) > maxAgeDays) return false;

  const subRtl = String(record.submittedRtlHash || '');
  const subTb = String(record.submittedTbHash || '');
  const exeRtl = String(record.executedRtlHash || '');
  const exeTb = String(record.executedTbHash || '');
  if (!SHA256_RE.test(subRtl) || !SHA256_RE.test(subTb)) return false;
  if (!SHA256_RE.test(exeRtl) || !SHA256_RE.test(exeTb)) return false;

  // M4.3 P0-04: Mode-aware controlled reference replacement validation
  if (record.assessmentMode === 'rtl-challenge') {
    if (subRtl.toLowerCase() !== exeRtl.toLowerCase()) return false;
  }
  if (record.assessmentMode === 'verification-challenge') {
    if (subTb.toLowerCase() !== exeTb.toLowerCase()) return false;
    // STRICT: NEVER fall back to general record.score when mutationScore is missing!
    if (typeof record.mutationScore !== 'number' || !Number.isFinite(record.mutationScore) || record.mutationScore < 75 || record.mutationScore > 100) {
      return false;
    }
    // M4.4 P0-02: Project score MUST match canonical mutationScore (rejects mutationScore=80 with score=100!)
    if (Math.abs(record.score - record.mutationScore) > 0.5) return false;
    if (!isValidMutationReport(projectId, record.mutationReport, record.mutationScore)) {
      return false;
    }
  }
  return true;
}

/**
 * M4.4.1 P0-02: Classify Final Assessment human review state honestly.
 * Legacy records lacking mandatory reviewedRunId/reviewedTbHash preserve history as LEGACY_UNBOUND
 * and NEVER earn formal competency qualification.
 */
export function classifyFinalAssessmentReviewState(fa) {
  if (!fa || typeof fa !== 'object') return 'NOT_STARTED';
  if (fa.humanReviewCompleted !== true || fa.reviewStatus !== 'APPROVED') return 'PENDING_REVIEW';
  const hasBinding =
    typeof fa.reviewedRunId === 'string' && fa.reviewedRunId.trim().length > 0 &&
    typeof fa.reviewedTbHash === 'string' && SHA256_RE.test(fa.reviewedTbHash);
  if (!hasBinding) return 'LEGACY_UNBOUND';
  return isVerifiedFinalAssessment(fa) ? 'APPROVED_BOUND' : 'INVALID_OR_UNBOUND';
}

/**
 * Strict fail-closed validator for Independent Final Assessment (M4.4.1 P0-02).
 * Mandatory human review binding: reviewer, reviewId, reviewedAt, reviewedRunId, reviewedTbHash.
 * Strictly requires reviewedRunId === simulationEvidence.runId AND
 * reviewedTbHash === submittedTbHash === executedTbHash.
 */
export function isVerifiedFinalAssessment(fa, options = {}) {
  if (!fa || typeof fa !== 'object') return false;
  if (fa.dutId !== FINAL_ASSESSMENT_DUT_ID) return false;
  if (fa.qualified !== true || fa.creditGranted !== true) return false;
  if (fa.revoked === true || fa.stale === true) return false;
  if (!VERIFIED_INDEPENDENT_PROVENANCE.has(fa.provenance || fa.evidenceProvenance)) return false;

  // Mandatory human review record + mandatory binding fields (M4.4.1 P0-02)
  if (fa.humanReviewCompleted !== true || fa.reviewStatus !== 'APPROVED') return false;
  if (typeof fa.reviewer !== 'string' || !fa.reviewer.trim()) return false;
  if (typeof fa.reviewId !== 'string' || !fa.reviewId.trim()) return false;
  if (typeof fa.reviewedRunId !== 'string' || !fa.reviewedRunId.trim()) return false;
  if (typeof fa.reviewedTbHash !== 'string' || !SHA256_RE.test(fa.reviewedTbHash)) return false;

  const maxAgeDays = options.maxAgeDays ?? 365;
  const nowMs = options.nowMs ?? Date.now();
  const FUTURE_SKEW_MS = 60 * 1000;
  const revMs = Date.parse(fa.reviewedAt || '');
  if (!Number.isFinite(revMs) || revMs > nowMs + FUTURE_SKEW_MS) return false;
  if ((nowMs - revMs) / (1000 * 60 * 60 * 24) > maxAgeDays) return false;

  const deliv = fa.deliverables || {};
  if (!deliv.verificationPlan || !deliv.testbench || !deliv.verificationReport) return false;

  // Full simulationEvidence validation
  const sim = fa.simulationEvidence;
  if (!sim || typeof sim !== 'object') return false;
  if (typeof sim.runId !== 'string' || !sim.runId.trim()) return false;
  if (typeof sim.graderVersion !== 'string' || !sim.graderVersion.trim()) return false;
  if (typeof sim.simulatorVersion !== 'string' || !sim.simulatorVersion.trim()) return false;
  if (sim.verificationStatus !== 'PASS' || sim.creditGranted !== true) return false;

  const simMs = Date.parse(sim.timestamp || '');
  if (!Number.isFinite(simMs) || simMs > nowMs + FUTURE_SKEW_MS) return false;
  if ((nowMs - simMs) / (1000 * 60 * 60 * 24) > maxAgeDays) return false;
  if (simMs > revMs + 1000) return false;

  const subTb = String(sim.submittedTbHash || '');
  const exeRtl = String(sim.executedRtlHash || '');
  const exeTb = String(sim.executedTbHash || '');
  if (!SHA256_RE.test(subTb) || !SHA256_RE.test(exeRtl) || !SHA256_RE.test(exeTb)) return false;
  if (subTb.toLowerCase() !== exeTb.toLowerCase()) return false;

  // Strict mandatory human approval binding (M4.4.1 P0-02)
  if (fa.reviewedRunId !== sim.runId) return false;
  if (fa.reviewedTbHash.toLowerCase() !== subTb.toLowerCase()) return false;
  if (fa.reviewedTbHash.toLowerCase() !== exeTb.toLowerCase()) return false;

  if (!isValidMutationReport(FINAL_ASSESSMENT_DUT_ID, sim.mutationReport)) return false;
  if (sim.mutationReport.mutationScore < 75) return false;
  return true;
}

export function computeFourteenDimensionCompetency(progress = {}, options = {}) {
  // Properly map ARRAY returned by computeDvCompetencyBreakdown(progress)
  const base8Array = computeDvCompetencyBreakdown(progress);
  const base8ByName = new Map(
    (Array.isArray(base8Array) ? base8Array : []).map(item => [item.dimension, item])
  );

  const seenRunIds = new Set();
  const creditedProjects = Object.entries(progress.projectEvidence || {})
    .filter(([id, rec]) => {
      if (!isVerifiedCreditedProject(id, rec, options)) return false;
      const dedupeKey = rec.runId || rec.reviewId;
      if (dedupeKey && seenRunIds.has(dedupeKey)) return false; // Reject duplicate evidence
      if (dedupeKey) seenRunIds.add(dedupeKey);
      return true;
    })
    .map(([id, rec]) => ({ id, ...rec }));
  const creditedProjectIds = new Set(creditedProjects.map(p => p.id));

  const dimensions = FOURTEEN_COMPETENCY_DIMENSIONS.map(dim => {
    const baseEntry = dim.base8Name ? base8ByName.get(dim.base8Name) : null;
    const baseScore = (baseEntry && baseEntry.status === 'Assessed' && typeof baseEntry.score === 'number')
      ? baseEntry.score
      : null;

    // Only match credited projects that specifically belong to this dimension AND (if requiredMode is set) match mode
    const matchingProjects = creditedProjects.filter(p => {
      if (!dim.projects.includes(p.id)) return false;
      if (dim.requiredMode && p.assessmentMode && p.assessmentMode !== dim.requiredMode) return false;
      return true;
    });

    // Strict per-dimension score: prefer base8 rubric when mapped; otherwise explicit credited project score (NEVER ?? 85!)
    let score = baseScore;
    let evidenceCount = (baseScore !== null ? 1 : 0) + matchingProjects.length;
    let evidenceSource = baseScore !== null ? 'Verified Challenge Rubric' : 'None';
    let lastVerifiedTime = matchingProjects[0]?.verifiedAt || matchingProjects[0]?.completedAt || null;

    if (score === null && matchingProjects.length > 0) {
      const avg = Math.round(matchingProjects.reduce((s, p) => s + p.score, 0) / matchingProjects.length);
      score = Math.max(0, Math.min(100, avg));
      evidenceSource = `Verified Project (${matchingProjects.map(p => p.id).join(', ')})`;
    }

    // Functional Coverage strictly stays Not Assessed unless explicit IEEE coverage evidence exists
    if (dim.id === 'functional-coverage' && score === null) {
      evidenceCount = 0;
      evidenceSource = 'None';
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
        ? (dim.projects.length ? `完成具核驗來源之獨立專案（${dim.projects[0]}）以取得實作證據` : '需於支援對應檢核或完整 SV/UVM 模擬器之環境取得實作證據')
        : '持續累積多專案跨種子回歸證據',
      missingEvidence: !assessed ? ['尚無經核驗之獨立實作或專案證據'] : [],
      confidence: !assessed ? 'None' : (evidenceCount >= 2 ? 'High' : 'Moderate'),
    };
  });

  const assessedDimensions = dimensions.filter(d => d.status === 'Assessed');
  const hasQuiz = Object.keys(progress.quizzes || {}).length > 0 || Boolean(progress.diagnosticResult);
  const hasGuidedOrDebug = Object.keys(progress.labExecutions || {}).length > 0 || Object.keys(progress.bugHuntSolved || {}).length > 0;
  const finalVerified = isVerifiedFinalAssessment(progress.finalAssessment, options);

  // Strict P0-02 Level 0..5 progression (Self-Reported projects NEVER qualify for Level 3..5!)
  let levelNum = 0;
  if (creditedProjectIds.has('mini-soc-v1') && finalVerified && assessedDimensions.length >= 4) {
    levelNum = 5;
  } else if (creditedProjectIds.size >= 2 && assessedDimensions.length >= 3) {
    levelNum = 4;
  } else if (creditedProjectIds.size >= 1) {
    levelNum = 3;
  } else if (hasGuidedOrDebug) {
    levelNum = 2;
  } else if (hasQuiz) {
    levelNum = 1;
  }

  return {
    dimensions,
    assessedCount: assessedDimensions.length,
    totalDimensions: dimensions.length,
    creditedProjectCount: creditedProjectIds.size,
    finalAssessmentVerified: finalVerified,
    assessmentLevel: ASSESSMENT_LEVELS[levelNum],
    levelDisclaimer: ASSESSMENT_LEVEL_DISCLAIMER,
  };
}
