# Learning Evidence & Competency Model Specification (`LEARNING_EVIDENCE_SPEC.md`)

> **Version**: Engine `2.0.0` / Profile Storage Schema `v3`  
> **Scope**: M2.1 P1-01 (Practical Evidence Correction) & P1-02 (Bootcamp Dual-Track Workload)  
> **Implementations**:
> - `sv-uvm-app/src/utils/recommendationEngine.js`
> - `sv-uvm-app/src/utils/learningProfileStorage.js`
> - `sv-uvm-app/src/data/bootcampPlan.js`
> - `sv-uvm-app/src/pages/LearningDashboardPage.jsx`
> - Tests: `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs`, `sv-uvm-app/tests/backward_compatibility.test.mjs`

---

## 1. Defect Corrected (M2 → M2.1 P1-01)

In M2, `recommendationEngine.js` counted `completed[chapter] && quiz >= 80%` on a chapter with `assessment.hasSimulatedLab === true` as `verifiedLabChapters`. That design conflated **textbook verification qualification (L3)** with **student hands-on execution evidence**.

Under M2.1 P1-01, **textbook L3/L4 qualification is strictly metadata about curriculum quality** and is **never** counted as student lab completion.

---

## 2. Five-Dimension Student Evidence Model

`computeFourLayerProgress()` computes five strictly separated dimensions under `fiveEvidenceModel` (while maintaining backward-compatible aliases for existing consumers):

| Dimension | Storage Source | Calculation Rule | Textbook Qualification Bleed? |
| :--- | :--- | :--- | :---: |
| **1. Reading Evidence** | `progress.completed[chapterId]` | `% of active path chapters marked read` | **None** (`0%` direct weight on Engineering Competency) |
| **2. Knowledge Evidence** | `progress.quizzes[chapterId]` + `diagnosticResult` | `60% × (passed / scope) + 40% × avgAccuracy` (0 if no quiz attempted) | **None** |
| **3. Lab Execution Evidence** | `progress.labExecutions[chapterId]` where `status === 'PASS'` | `executedLabsInPath / totalTextbookSimLabsInPath` | **ZERO** — reading + 100% quiz yields **0%** without explicit `labExecutions` PASS records |
| **4. Debug Evidence** | `progress.bugHuntSolved` | `min(1, bugHuntSolvedCount / 6) × 100%` | **None** |
| **5. Project Evidence** | `progress.projectEvidence` (`status === 'completed'`), `protocolsMastered`, `examHistory` | `45%` explicit projects + `35%` protocols mastered + `20%` timed mock exams | **None** |

### Conservative Engineering Competency Guard
- Composite weights: **Knowledge 40% + Lab Execution 30% + Debug 15% + Project 15%** (**Reading = 0%**).
- **Red Line 1 (Reading-Only)**: `100% Reading + 0% Quiz + 0% Hands-on` → `Engineering Competency = 0%`, Tier = **`Unverified`**.
- **Red Line 2 (Theory-Only / Zero Lab Execution)**: `100% Reading + 100% Quiz + Zero Lab Execution + Zero Debug + Zero Project` →
  - `labExecutionEvidence.executedLabsInPath === 0`
  - `labExecutionEvidence.score === 0`
  - `practicalEvidence.score === 0`
  - `engineeringCompetency.score <= 40`
  - Tier = **`Theoretical-Only`** (capped at 40% until real hands-on evidence is recorded).
- **No Synthetic Records**: Reading chapters or passing quizzes **never** writes or fabricates entries in `progress.labExecutions`.

---

## 3. Storage Schema Migration (`v1 → v2 → v3`)

`sv-uvm-app/src/utils/learningProfileStorage.js` implements non-destructive schema migration (`PROFILE_SCHEMA_VERSION = 3`):
- Preserves all legacy `v1` and `v2` fields (`completed`, `quizzes`, `wrongQuestions`, `bookmarks`, `streak`, `activeLearningPath`, `diagnosticResult`, `bugHuntSolved`, `protocolsMastered`, `examHistory`).
- Initializes new `v3` fields cleanly:
  - `labExecutions: {}` (sanitized per-chapter execution records `{ status, simulator, passLine, executedAt }`)
  - `projectEvidence: {}` (sanitized per-project records `{ status, title, completedAt }`)
  - `bootcampTrack: 'standard' | 'professional'` (defaults to `'standard'`)
  - `migratedFromV1At`, `migratedFromV2At` timestamps
- Verified by `sv-uvm-app/tests/backward_compatibility.test.mjs` (v1→v3 migration, v2→v3 migration, zero fabricated `labExecutions`, corruption recovery, JSON export/import).

---

## 4. Dual-Track 24-Week Bootcamp Workload (P1-02)

`sv-uvm-app/src/data/bootcampPlan.js` defines two intensity tracks computed programmatically via `getBootcampWorkloadSummary()`:

| Track | Duration | Total Hours | Breakdown |
| :--- | :---: | :---: | :--- |
| **Standard Track** | 24 Weeks | **169 hrs** | Core reading, quizzes, weekly practical assignments, assessments |
| **Professional Track** | 24 Weeks | **350 hrs** | Standard `169 hrs` + **48 itemized engineering deliverables** (`+181 hrs`) |

### Professional Track Extension Breakdown (`+181 hrs`)
| Category | Hours |
| :--- | :---: |
| Coding Lab | 89 hrs |
| Debug Challenge | 28 hrs |
| Regression | 21 hrs |
| Verification Plan | 16 hrs |
| Final Project | 15 hrs |
| Coverage Closure | 12 hrs |
| **Total Extension** | **181 hrs** |

### Availability Honesty Rule (Enforced by Automated Test)
Every Professional Track deliverable declares `availability: 'available' | 'planned'`:
- **`available` (`57 hrs`)**: **Must** specify a `resource` pointing to an actual shipped route in `sv-uvm-app/src/App.jsx` or chapter ID in `curriculumGraph.json` (verified by `diagnostic_and_recommendation.test.mjs`).
- **`planned` (`124 hrs`)**: Explicitly labeled **`Planned`** in both data and `LearningDashboardPage.jsx` UI; must **not** claim a shipped resource.
