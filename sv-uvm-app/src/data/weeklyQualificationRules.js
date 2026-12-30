// Machine-Readable 24-Week Bootcamp Qualification Rules (M4-02A)
// Every week defines explicit coursework, lab, practical assignment, assessment,
// and direct action-link criteria. Reading + Quiz alone NEVER qualifies any week.
import { BOOTCAMP_24_WEEKS } from './bootcampPlan.js';

const WEEK_SPECIFIC_RULES = {
  1: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/foundation/fnd-ch1', actionLabel: '前往 Week 1 實作章節' },
  2: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/foundation/fnd-ch4', actionLabel: '前往 Week 2 RTL 實作' },
  3: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/foundation/fnd-ch7', actionLabel: '前往 Week 3 FSM/STA 實作' },
  4: { verificationType: 'diagnostic-and-sim', requireSimLabs: true, minDiagnosticScore: 70, actionRoute: '/diagnostic', actionLabel: '執行 Chapter 0 階段診斷' },
  5: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/sv/sv-ch1', actionLabel: '前往 SV 核心實作' },
  6: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/sv/sv-cv-54', actionLabel: '前往 SV 陣列與 Queue 實作' },
  7: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/sv/sv-ch3', actionLabel: '前往 SV Core 編碼評量' },
  8: { verificationType: 'debug-and-sim', requireSimLabs: false, minBugHunts: 1, actionRoute: '/dv-studio', actionLabel: '前往 DV Studio 抓蟲驗證' },
  9: { verificationType: 'review-required', requireSimLabs: false, actionRoute: '/sv/sv-ch4', actionLabel: '前往 OOP 實作任務' },
  10: { verificationType: 'review-required', requireSimLabs: false, actionRoute: '/sv/sv-ch5', actionLabel: '前往 CRV 實作任務' },
  11: { verificationType: 'interactive-deliverable', requireSimLabs: false, actionRoute: '/vplan-studio', actionLabel: '前往 vPlan & Coverage 藍圖' },
  12: { verificationType: 'midterm-assessment', requireSimLabs: false, minExams: 1, actionRoute: '/mock-exam', actionLabel: '進行 SV 期中檢核' },
  13: { verificationType: 'interactive-deliverable', requireSimLabs: false, actionRoute: '/dv-studio', actionLabel: '前往 UVM Phase 視覺化實驗' },
  14: { verificationType: 'review-required', requireSimLabs: false, minCumulativeUvmChapters: 10, actionRoute: '/uvm/uvm-cv-55', actionLabel: '前往 Factory / ConfigDB 任務' },
  15: { verificationType: 'interactive-deliverable', requireSimLabs: false, actionRoute: '/dv-studio', actionLabel: '演練 Objection 機制' },
  16: { verificationType: 'review-required', requireSimLabs: false, actionRoute: '/uvm/uvm-ch10', actionLabel: '前往 TLM & Scoreboard 任務' },
  17: { verificationType: 'review-required', requireSimLabs: false, actionRoute: '/uvm/uvm-ch6', actionLabel: '前往 Sequence 仲裁任務' },
  18: { verificationType: 'review-required', requireSimLabs: false, actionRoute: '/uvm/uvm-ch27', actionLabel: '前往 Virtual Sequence 任務' },
  19: { verificationType: 'interactive-deliverable', requireSimLabs: false, actionRoute: '/ral-lab', actionLabel: '前往 UVM RAL 互動實驗室' },
  20: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/soc/soc-ch1', actionLabel: '前往 SoC 基礎架構實作' },
  21: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/soc/soc-ch3', actionLabel: '前往 AMBA 協議實作' },
  22: { verificationType: 'automated-sim', requireSimLabs: true, actionRoute: '/soc/soc-ch8', actionLabel: '前往 SoC 整合閉環實作' },
  23: { verificationType: 'project-challenge', requireSimLabs: false, minVerifiedProjects: 1, actionRoute: '/playground', actionLabel: '前往獨立驗證專案挑戰' },
  24: { verificationType: 'final-qualification', requireSimLabs: false, minVerifiedProjects: 1, minExams: 1, actionRoute: '/portfolio', actionLabel: '前往最終資格與作品集' },
};

export const WEEKLY_QUALIFICATION_RULES = Object.freeze(
  BOOTCAMP_24_WEEKS.map(w => {
    const spec = WEEK_SPECIFIC_RULES[w.week] || {
      verificationType: 'review-required',
      requireSimLabs: false,
      actionRoute: '/dashboard',
      actionLabel: '查看本週任務',
    };
    return Object.freeze({
      week: w.week,
      phase: w.phase,
      title: w.title,
      requiredChapters: w.requiredChapters,
      optionalChapters: w.optionalChapters,
      minQuizAccuracy: w.weeklyAssessment?.minAccuracy || 80,
      assessmentType: w.weeklyAssessment?.type || 'chapter-quizzes',
      ...spec,
    });
  })
);

export function getWeeklyQualificationRule(weekNumber) {
  return WEEKLY_QUALIFICATION_RULES.find(r => r.week === weekNumber) || null;
}
