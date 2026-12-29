# Competency Evidence Matrix & Unified Eligibility (`COMPETENCY_EVIDENCE_MATRIX.md`)

> **Bug IDs**: `M3.2-BUG-04` (Evidence-Based Rubric) & `M3.2-BUG-05` (Unified Credit Eligibility)  
> **Implementations**: `scripts/lib/mutationEngine.mjs`, `scripts/local-sim-runner.mjs`, `sv-uvm-app/src/utils/dvCompetencyRubric.js`, `sv-uvm-app/src/utils/learningProfileStorage.js`, `sv-uvm-app/src/pages/LearningDashboardPage.jsx`  
> **Tests**: `sv-uvm-app/tests/m3_2_assessment_closure.test.mjs` (§4–§5)

---

## 1. Root Cause & Fix Traceability

### `M3.2-BUG-04` (Static Keyword Scoring in Rubric)
- **Root Cause**: `local-sim-runner.mjs` counted regex occurrences of `assert`/`overflow`/`full` in raw source text and hardcoded `reproducible: true`.
- **Failing Test Before Fix**: A testbench containing comments mentioning `assert` and `overflow` received rubric points without executing assertions or boundary monitors.
- **Implementation Change**: Removed static source regex scoring and hardcoded `reproducible: true`. Implemented `extractDynamicExecutionEvidence()` reading dynamic `ASSERTION_CHECK_PASS:<n>`, `SCOREBOARD_CHECKS:<n>`, `SCENARIO_PASS:<name>`, and 5 mandatory `BOUNDARY_EVENT` markers (`EMPTY_READ`, `FULL_WRITE`, `SIMUL_RW`, `PTR_WRAP`, `RESET_TRAFFIC`). Dimensions without dynamic evidence return `status: 'Not Assessed', score: null`.
- **Passing Test After Fix**: Runs without dynamic markers return `Not Assessed` (`score: null`) for `assertionQuality`, `boundaryTesting`, `reproducibility`, and `functionalCoverage`.

### `M3.2-BUG-05` (Uncredited PASS Inflated DV Competency)
- **Root Cause**: `computeDvCompetencyBreakdown()` filtered on `verificationStatus === 'PASS'` without checking `creditGranted === true`, allowing uncredited `PASS` runs to award `Testbench Development = 100`, `Assertion Development = 100`, `Scoreboard Design = 50`.
- **Failing Test Before Fix**: `{ verificationStatus: 'PASS', creditGranted: false }` yielded `100 / 100 / 50`.
- **Implementation Change**: Unified `evaluateCreditEligibility()` now returns 4 distinct states (`executionPassed`, `assessmentPassed`, `creditGranted`, `competencyVerified`). `computeDvCompetencyBreakdown()` strictly filters on `creditGranted === true && competencyVerified !== false` and scores each dimension independently from its own dynamic evidence.
- **Passing Test After Fix**: `{ verificationStatus: 'PASS', creditGranted: false, competencyVerified: false }` yields `Not Assessed` (`score: null`) across ALL 5 independent DV dimensions (`RTL Design`, `Testbench Development`, `Assertion Development`, `Scoreboard Design`, `Mutation Detection`).
- **Remaining Limitations**: `Coverage Analysis` remains `Not Assessed` under Icarus Verilog 12.0 until an IEEE 1800 covergroup-capable simulator is integrated.
