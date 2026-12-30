// Explainable Deterministic Diagnostic Assessment Engine (M2-05)
// Evaluates 20 original questions across 10 domains and produces deterministic,
// auditable placement recommendations (starting chapter, prerequisites, weak skills, learning path).
import { DIAGNOSTIC_DOMAINS, DIAGNOSTIC_QUESTIONS } from '../data/diagnosticBank.js';

export const DIAGNOSTIC_ENGINE_VERSION = '2.0.0';

/**
 * Evaluate answers object: { [questionId]: selectedOptionIndex (0..3) }
 * Returns explainable scoring, domain breakdown, recommended path, starting chapter,
 * prerequisites, weak skills, and human-readable decision trace.
 */
export function evaluateDiagnostic(answers = {}) {
  const domainStats = {};
  for (const d of DIAGNOSTIC_DOMAINS) {
    domainStats[d.id] = {
      id: d.id,
      label: d.label,
      labelZh: d.labelZh,
      correct: 0,
      total: 0,
      accuracy: 0,
      status: 'unassessed', // 'mastered' (100%) | 'developing' (50%) | 'weak' (0%)
      entryChapter: d.entryChapter,
      prereqChapters: [...d.prereqChapters],
    };
  }

  let totalCorrect = 0;
  let answeredCount = 0;
  const itemResults = [];

  for (const q of DIAGNOSTIC_QUESTIONS) {
    const selected = answers[q.id];
    const isAnswered = Number.isInteger(selected) && selected >= 0 && selected < 4;
    const isCorrect = isAnswered && selected === q.ans;
    if (isAnswered) answeredCount++;
    if (isCorrect) totalCorrect++;

    const ds = domainStats[q.domain];
    ds.total += 1;
    if (isCorrect) ds.correct += 1;

    itemResults.push({
      id: q.id,
      domain: q.domain,
      selected: isAnswered ? selected : null,
      expected: q.ans,
      correct: isCorrect,
    });
  }

  const domainBreakdown = DIAGNOSTIC_DOMAINS.map(d => {
    const ds = domainStats[d.id];
    ds.accuracy = ds.total > 0 ? Math.round((ds.correct / ds.total) * 100) : 0;
    ds.status = ds.accuracy >= 100 ? 'mastered' : (ds.accuracy >= 50 ? 'developing' : 'weak');
    return ds;
  });

  const totalQuestions = DIAGNOSTIC_QUESTIONS.length;
  const overallAccuracy = Math.round((totalCorrect / totalQuestions) * 100);

  const weakDomains = domainBreakdown.filter(d => d.accuracy < 50);
  const developingDomains = domainBreakdown.filter(d => d.accuracy >= 50 && d.accuracy < 100);
  const masteredDomains = domainBreakdown.filter(d => d.accuracy >= 100);

  const foundationScore = Math.round(
    ((domainStats['digital-logic'].correct + domainStats['verilog-rtl'].correct) /
      (domainStats['digital-logic'].total + domainStats['verilog-rtl'].total)) * 100
  );
  const svCoreScore = Math.round(
    ((domainStats['systemverilog'].correct + domainStats['oop'].correct + domainStats['randomization'].correct) /
      (domainStats['systemverilog'].total + domainStats['oop'].total + domainStats['randomization'].total)) * 100
  );
  const advancedScore = Math.round(
    ((domainStats['sva'].correct + domainStats['uvm'].correct + domainStats['amba'].correct + domainStats['soc'].correct) /
      (domainStats['sva'].total + domainStats['uvm'].total + domainStats['amba'].total + domainStats['soc'].total)) * 100
  );

  // Deterministic, explainable placement rules (Rule IDs R-DIAG-01..05)
  let level = 'beginner';
  let levelLabel = '入門階段（需從數位邏輯與 RTL 打底）';
  let recommendedPathId = 'digital-design-foundation';
  let recommendedStartChapter = 'fnd-ch1';
  let ruleApplied = 'R-DIAG-01';
  const decisionTrace = [];

  if (foundationScore < 75) {
    level = 'beginner';
    levelLabel = '數位與 RTL 入門階段（Foundation Track）';
    recommendedPathId = 'digital-design-foundation';
    recommendedStartChapter = domainStats['digital-logic'].accuracy < 100 ? 'fnd-ch1' : 'fnd-ch7';
    ruleApplied = 'R-DIAG-01';
    decisionTrace.push(
      `[R-DIAG-01] 數位邏輯與 Verilog RTL 基礎平均 ${foundationScore}% (< 75%)，優先推薦從 Chapter 0（${recommendedStartChapter}）建立硬體與時序底層基礎。`
    );
  } else if (svCoreScore < 67) {
    level = 'elementary';
    levelLabel = 'SystemVerilog 驗證核心建立期';
    recommendedPathId = 'verification-engineer-bootcamp';
    recommendedStartChapter = domainStats['systemverilog'].accuracy < 100
      ? 'sv-ch1'
      : (domainStats['oop'].accuracy < 100 ? 'sv-ch4' : 'sv-ch5');
    ruleApplied = 'R-DIAG-02';
    decisionTrace.push(
      `[R-DIAG-02] 數位／RTL 基礎已達 ${foundationScore}% (>= 75%)，但 SV/OOP/CRV 核心為 ${svCoreScore}% (< 67%)，推薦 24 週 Bootcamp 並從 ${recommendedStartChapter} 切入。`
    );
  } else if (advancedScore < 75) {
    level = 'intermediate';
    levelLabel = 'UVM / SVA / AMBA 系統驗證進階期';
    recommendedPathId = 'advanced-soc-verification';
    recommendedStartChapter = domainStats['sva'].accuracy < 100
      ? 'sv-ch10'
      : (domainStats['uvm'].accuracy < 100 ? 'uvm-ch1' : 'soc-ch3');
    ruleApplied = 'R-DIAG-03';
    decisionTrace.push(
      `[R-DIAG-03] 基礎 (${foundationScore}%) 與 SV 核心 (${svCoreScore}%) 均已達標，但 SVA/UVM/AMBA/SoC 進階為 ${advancedScore}% (< 75%)，推薦「Advanced SoC Verification」路線從 ${recommendedStartChapter} 開始。`
    );
  } else if (overallAccuracy < 90) {
    level = 'upper-intermediate';
    levelLabel = '準工程師實戰與面試強化期';
    recommendedPathId = 'dv-interview-preparation';
    const firstNonMastered = domainBreakdown.find(d => d.accuracy < 100);
    recommendedStartChapter = firstNonMastered ? firstNonMastered.entryChapter : 'soc-ch3';
    ruleApplied = 'R-DIAG-04';
    decisionTrace.push(
      `[R-DIAG-04] 基礎 (${foundationScore}%)、SV (${svCoreScore}%) 與進階 (${advancedScore}%) 均達 75% 以上，總分 ${overallAccuracy}%，推薦「DV Interview Preparation」針對殘留弱項（${recommendedStartChapter}）與白板面試衝刺。`
    );
  } else {
    level = 'advanced-knowledge';
    levelLabel = '進階理論知識測驗達標（待獨立驗證專案確認工程實作能力）';
    recommendedPathId = 'dv-interview-preparation';
    recommendedStartChapter = 'soc-ch8';
    ruleApplied = 'R-DIAG-05';
    decisionTrace.push(
      `[R-DIAG-05] 全 10 領域理論知識診斷得分 ${overallAccuracy}% (>= 90%)，進階理論知識測驗達標，建議進行獨立驗證專案以確認工程實作能力（本測驗不直接等同職場資深工程師資格）。`
    );
  }

  // Collect ordered prerequisite chapters for weak & developing domains (deduplicated)
  const prereqSet = new Set();
  for (const d of [...weakDomains, ...developingDomains]) {
    for (const chId of d.prereqChapters.slice(0, 2)) prereqSet.add(chId);
  }
  if (prereqSet.size === 0) prereqSet.add(recommendedStartChapter);
  const recommendedPrerequisites = [...prereqSet].slice(0, 8);

  if (weakDomains.length > 0) {
    decisionTrace.push(
      `[R-DIAG-WEAK] 偵測到 ${weakDomains.length} 項弱點領域（0%）：${weakDomains.map(d => d.labelZh).join('、')}，已自動加入先修補強清單。`
    );
  } else if (developingDomains.length > 0) {
    decisionTrace.push(
      `[R-DIAG-DEV] 無 0% 嚴重弱項，另有 ${developingDomains.length} 項待鞏固領域（50%）：${developingDomains.map(d => d.labelZh).join('、')}。`
    );
  } else {
    decisionTrace.push('[R-DIAG-FULL] 全部 10 項診斷領域皆達 100%，無阻斷性先修缺口。');
  }

  const knowledgeReadiness = {
    status: overallAccuracy >= 90 ? 'ADVANCED_KNOWLEDGE_PASSED' : (overallAccuracy >= 75 ? 'INTERMEDIATE_KNOWLEDGE' : (overallAccuracy >= 50 ? 'DEVELOPING_KNOWLEDGE' : 'FOUNDATION_NEEDED')),
    score: overallAccuracy,
    summary: overallAccuracy >= 90
      ? '進階理論知識測驗達標，建議進行獨立驗證專案以確認工程實作能力。'
      : `目前理論知識診斷正確率為 ${overallAccuracy}%，請依推薦路線補強待強化領域。`,
  };

  const practicalReadiness = {
    status: 'NOT_ASSESSED',
    score: null,
    summary: '20 題選擇題無法評量 RTL 撰寫、Testbench 架構、Waveform Debug、Assertion 與 Regression 實作能力；需完成獨立驗證專案始可取得實作評量。',
  };

  const engineeringEvidence = {
    verifiedLabs: 0,
    verifiedProjects: 0,
    status: 'NOT_ASSESSED',
    note: '入學診斷僅產出 Knowledge Evidence，不產生任何 Lab Execution 或 Project Evidence。',
  };

  const assessmentLimitations = [
    '本評量為 20 題選擇題理論知識快篩，僅反映觀念理解程度，不代表實際 HDL 編寫與除錯能力。',
    '即使 20/20 全對，也不等同 Senior DV Engineer、Production Ready 或一線 IC 設計廠錄取資格。',
    '工程實作能力須透過 Verification Playground 獨立挑戰模式（含 Golden DUT + Mutation Testing）另行驗收。',
  ];

  return {
    engineVersion: DIAGNOSTIC_ENGINE_VERSION,
    totalQuestions,
    answeredCount,
    totalCorrect,
    overallAccuracy,
    tierScores: {
      foundationScore,
      svCoreScore,
      advancedScore,
    },
    level,
    levelLabel,
    ruleApplied,
    recommendedPathId,
    recommendedLearningPath: recommendedPathId,
    recommendedStartChapter,
    recommendedPrerequisites,
    missingPrerequisites: recommendedPrerequisites,
    knowledgeReadiness,
    practicalReadiness,
    engineeringEvidence,
    assessmentLimitations,
    weakSkills: weakDomains.map(d => ({ id: d.id, label: d.label, labelZh: d.labelZh, accuracy: d.accuracy })),
    developingSkills: developingDomains.map(d => ({ id: d.id, label: d.label, labelZh: d.labelZh, accuracy: d.accuracy })),
    masteredSkills: masteredDomains.map(d => ({ id: d.id, label: d.label, labelZh: d.labelZh, accuracy: d.accuracy })),
    domainBreakdown,
    decisionTrace,
    itemResults,
  };
}
