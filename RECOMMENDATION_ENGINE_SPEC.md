# Deterministic Recommendation & Competency Engine Specification (`RECOMMENDATION_ENGINE_SPEC.md`)

> **Engine**: `sv-uvm-app/src/utils/recommendationEngine.js` (`v1.0.0`, 100% offline, zero external LLM APIs)  
> **UI Route**: `/dashboard` (`sv-uvm-app/src/pages/LearningDashboardPage.jsx`)  
> **Tests**: `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs`, `E2E-24`

---

## 1. Strict Four-Layer Progress & Competency Separation (M2-06 Red Line)

The dashboard NEVER conflates passive reading with verified engineering competency. All 4 metrics are computed independently:

| Layer | Definition | Data Inputs | Anti-Inflation Guard |
| :--- | :--- | :--- | :--- |
| **1. Reading Progress** | `%` of chapters in active path marked read | `progress.completed` | Displayed strictly as reading completion ONLY. |
| **2. Quiz Performance** | Weighted score combining chapters passed (`>= 80%`) and average latest quiz accuracy | `progress.quizzes` | Requires actual quiz attempts; reading alone = `0%`. |
| **3. Practical Evidence** | Weighted score across L3 simulated lab chapters (read + `>=80%` quiz), DV Studio Bug-Hunt solved, IP Protocols mastered, Mock Exams, and Diagnostic completion | `progress.completed`, `quizzes`, `bugHuntSolved`, `protocolsMastered`, `examHistory`, `diagnosticResult` | Measures hands-on/interactive verification evidence. |
| **4. Engineering Competency** | Conservative composite: `50% Quiz + 40% Practical + 10% Reading` | Layers 1–3 | **HARD CAP**: If `Quiz == 0 && Practical == 0`, Engineering Competency is strictly **`0%` (`Unverified`)** even when Reading Progress is **`100%`**! If `Practical == 0`, capped at `45%`. |

---

## 2. Deterministic Recommendation Rules (`R-REC-01..06`, M2-07)

All 6 required inputs (**Prerequisite Completion**, **Quiz Accuracy**, **Wrong Question History**, **Learning Path**, **Learning Objectives**, **Practical Evidence**) are evaluated deterministically in priority order:

| Rule ID | Priority | Trigger Condition | Explainable Action |
| :---: | :---: | :--- | :--- |
| **`R-REC-01`** | 1 (Highest) | Any chapter has `>= 3` unresolved wrong questions in `wrongQuestions` | Recommend reviewing & resolving the high-priority wrong-question chapter before advancing. |
| **`R-REC-02`** | 2 | Diagnostic assessment identified unmastered prerequisite chapters (`diagnosticResult.recommendedPrerequisites`) | Recommend earliest unmastered diagnostic weak-domain prerequisite chapter. |
| **`R-REC-04`** | 2 | Next unmastered chapter in active Learning Path has unmet `prerequisites` in `curriculumGraph.json` | Surface the earliest unmet prerequisite chapter first so graph dependencies are respected. |
| **`R-REC-03`** | 3 | Next unmastered chapter in active Learning Path has all `prerequisites` satisfied | Recommend advancing to that chapter with estimated duration and learning objectives. |
| **`R-REC-05`** | 4 | Active path contains unverified L3 simulated lab chapters (`assessment.hasSimulatedLab === true`) | Recommend next unverified L3 lab chapter to strengthen Practical Evidence & Engineering Competency. |
| **`R-REC-06`** | 5 (Fallback) | All required chapters in active path are mastered | Recommend next unmastered elective chapter or switching to the next Learning Path. |

---

## 3. Additional Deterministic Dashboard Computations
- **10-Domain Skill Radar**: Combines chapter quiz accuracy (65%) + diagnostic accuracy (35%) minus unresolved wrong-question penalty (`3 pts/wrong`, capped at `20`); unassessed domains explicitly display `未評量` (never inferred from reading).
- **Review Queue (`R-REV-WRONG`, `R-REV-LOW-ACC`)**: Aggregates all chapters with unresolved wrong questions OR latest quiz accuracy `< 80%`, sorted high-priority first.
- **24-Week Bootcamp Progress**: Evaluates each of the 24 weeks in `BOOTCAMP_24_WEEKS` requiring BOTH reading AND `>= minAccuracy` quiz pass on every required chapter before marking a week complete.
- **Estimated Remaining Hours**: Sums `estimatedMinutes` from `curriculumGraph.json` for unmastered chapters in the active path (`100%` for untouched, `40%` for partially completed).
