# M3.2 Regression Report (`M3_2_REGRESSION_REPORT.md`)

> **Milestone**: M3.2 — Assessment Qualification & Regression Closure  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8.2-assessment-closure`  
> **Baseline Commit**: `5b445e750a37c574907cd1a84247a95d094336b3`

---

## 1. Before vs. After Defect Closure Matrix

| Bug ID | Issue Found in M3.1 Review | Before Fix (M3.1) | After Fix (M3.2) |
| :---: | :--- | :--- | :--- |
| `M3.2-BUG-01` | Comment-only Golden RTL & renamed Reference TB bypassed credit check | Treated as independent student submission | Canonical source + module-normalized comparison blocks all 7 cheat/incomplete patterns; ambiguous similarity flagged `REVIEW_REQUIRED` |
| `M3.2-BUG-02` | Partial mutant execution (`1/12` detected) yielded `100%` PASS & Credit | Denominator = executed subset only | Mandatory 12-ID manifest (`executionCompleteness === 100%`, `0` missing/dup/unexpected/infra); `9/12 => PASS`, `8/12 => FAIL` |
| `M3.2-BUG-03` | `exitCode=2` simulator crash classified as `detected` | `exitCode !== 0` counted as mutant kill | Strict 10-state taxonomy; crash / generic non-zero exit = `SIMULATION_ERROR` (`detected: false`) |
| `M3.2-BUG-04` | Rubric used static text regex counts & hardcoded `reproducible: true` | Static keyword matches granted full rubric points | Pure dynamic execution evidence (`ASSERTION_CHECK_PASS`, `SCOREBOARD_CHECKS`, 5 `BOUNDARY_EVENT`s); unassessed = `Not Assessed (null)` |
| `M3.2-BUG-05` | `verificationStatus=PASS` + `creditGranted=false` inflated DV skills (`100/100/50`) | Competency rubric ignored `creditGranted` | Unified 4-state Eligibility Engine (`executionPassed`, `assessmentPassed`, `creditGranted`, `competencyVerified`); uncredited PASS = `Not Assessed` |
| `M3.2-BUG-06` | E2E used comment-edited Golden, renamed Ref TB, idle `/api/stop`, loose Dashboard check | Weak E2E coverage on cancellation & credit isolation | Strengthened `RR-04`/`RR-06`/`RR-10`/`RR-12` + 8 new closure scenarios (`RR-15`..`RR-22` = **22/22 Real Runner E2E**) |

---

## 2. Preserved & Expanded Verification Standards

- **Tier 1 Suites**: **31 / 31 PASS** (all M1–M3.1 suites + `m3_2_assessment_closure.test.mjs`)
- **Mandatory Cross-Simulation**: **22 / 22 PASS** (SoC 11 + Foundation 11)
- **FIFO Reference Mutation Detection**: **12 / 12 DETECTED (100% Mutation Score)** + Golden Dual-Sim (`Icarus 12.0` + `Verilator 5.020`)
- **Required Artifact Manifest**: **10 / 10 JSON Artifacts Verified**
- **Core Real-Browser E2E**: **26 / 26 PASS**
- **Real Browser-to-Runner E2E**: **22 / 22 PASS** (all 14 original + 8 new closure cases)
- **Human Content Sign-Off**: `77/164` approved, `87` pending — untouched.
