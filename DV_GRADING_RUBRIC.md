# DV Competency & Verification Challenge Grading Rubric (`DV_GRADING_RUBRIC.md`)

> **Implementations**: `sv-uvm-app/src/utils/dvCompetencyRubric.js`, `scripts/lib/mutationEngine.mjs`, `sv-uvm-app/src/utils/recommendationEngine.js`

---

## 1. Eight Independent DV Competency Dimensions (M3.1-08)

| # | Dimension | Evidence Source | Unsupported / Unexecuted Handling |
| :---: | :--- | :--- | :--- |
| 1 | **RTL Design** | Verified `rtl-challenge` passes & verified lab executions | `Not Assessed` (`score: null`) |
| 2 | **Testbench Development** | Verified `verification-challenge` runs & Golden DUT pass rate | `Not Assessed` (`score: null`) |
| 3 | **Assertion Development** | Immediate/SVA assertion checks in verified runs | `Not Assessed` (`score: null`) |
| 4 | **Scoreboard Design** | Reference & student scoreboard verification runs | `Not Assessed` (`score: null`) |
| 5 | **Protocol Verification** | Protocol mastery & protocol bench verification | `Not Assessed` (`score: null`) |
| 6 | **Debugging** | DV Studio Bug-Hunt & waveform debug completions | `Not Assessed` (`score: null`) |
| 7 | **Coverage Analysis** | IEEE 1800 covergroup closure (requires full-SV simulator) | **`Not Assessed`** under Icarus 12.0 (never awarded 100%) |
| 8 | **Mutation Detection** | Best verified Mutation Score (`MUT-01..MUT-12`) | `Not Assessed` (`score: null`) |

Every dimension returns an inspectable `evidenceBreakdown` object.

---

## 2. Verification Challenge Weighted Rubric (Total = 100%)

| Component | Weight | Evaluation Rule |
| :--- | :---: | :--- |
| **Golden DUT Correctness** | **20%** | Mandatory gate: must pass Golden DUT with `0%` false positive rate |
| **Mutation Detection** | **35%** | Proportional to Mutation Score (`detected / (detected + surviving)`) |
| **Functional Coverage** | **15%** | Explicitly marked **`Not Assessed`** when simulator lacks IEEE 1800 covergroups (excluded from denominator rather than awarding unearned points) |
| **Assertion Quality** | **15%** | Presence & execution of invariant assertions |
| **Boundary Testing** | **10%** | Coverage of Full/Empty/Overflow/Underflow/Wrap/Simul-RW boundaries |
| **Reproducibility** | **5%** | Deterministic seed & canonical manifest hash verification |
