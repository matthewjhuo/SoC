// Dynamically Computed Platform Statistics (M4-01D)
// Single source of truth for chapter counts, quiz counts, diagnostic counts, and Bootcamp workload.
// Zero hardcoded outdated figures (275, 1,470, 168).
import { foundationChapters as getFoundationChapters } from './foundationChapters.js';
import { svChapters as getSvChapters } from './svChapters.js';
import { uvmChapters as getUvmChapters } from './uvmChapters.js';
import { socChapters as getSocChapters } from './socChapters.js';
import { DIAGNOSTIC_QUESTIONS } from './diagnosticBank.js';
import { getBootcampWorkloadSummary } from './bootcampPlan.js';

export function computePlatformStats(datasets = null) {
  const fnd = datasets?.foundationChapters ?? getFoundationChapters();
  const sv = datasets?.svChapters ?? getSvChapters();
  const uvm = datasets?.uvmChapters ?? getUvmChapters();
  const soc = datasets?.socChapters ?? getSocChapters();

  const countQuizzes = list => (list || []).reduce((sum, ch) => sum + (ch.quiz?.length || 0), 0);

  const foundationCount = fnd.length;
  const svCount = sv.length;
  const uvmCount = uvm.length;
  const socCount = soc.length;
  const mainCourseChapters = svCount + uvmCount + socCount;
  const totalChapters = foundationCount + mainCourseChapters;

  const foundationQuizzes = countQuizzes(fnd);
  const svQuizzes = countQuizzes(sv);
  const uvmQuizzes = countQuizzes(uvm);
  const socQuizzes = countQuizzes(soc);
  const mainCourseQuizzes = svQuizzes + uvmQuizzes + socQuizzes;
  const totalChapterQuizzes = foundationQuizzes + mainCourseQuizzes;
  const diagnosticQuestions = DIAGNOSTIC_QUESTIONS.length;

  const bootcamp = getBootcampWorkloadSummary();

  return {
    chapters: {
      foundation: foundationCount,
      sv: svCount,
      uvm: uvmCount,
      soc: socCount,
      mainCourse: mainCourseChapters,
      total: totalChapters,
    },
    quizzes: {
      foundation: foundationQuizzes,
      sv: svQuizzes,
      uvm: uvmQuizzes,
      soc: socQuizzes,
      mainCourse: mainCourseQuizzes,
      totalChapterQuizzes,
      diagnosticQuestions,
    },
    bootcamp: {
      standardTrackHours: bootcamp.standardTrackHours,
      professionalTrackHours: bootcamp.professionalTrackHours,
      availableExtraHours: bootcamp.availableExtraHours,
      plannedExtraHours: bootcamp.plannedExtraHours,
    },
  };
}
