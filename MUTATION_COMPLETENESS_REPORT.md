# Mutation Completeness Gate Report (`MUTATION_COMPLETENESS_REPORT.md`)

> **Bug ID**: `M3.2-BUG-02` (M3.2-02 Mutation Completeness Gate)  
> **Implementation**: `scripts/lib/mutationEngine.mjs` (`REQUIRED_MUTATION_IDS`, `computeMutationMetrics`)  
> **Tests**: `sv-uvm-app/tests/m3_2_assessment_closure.test.mjs` (§2)

---

## 1. Root Cause & Fix Traceability (`M3.2-BUG-02`)

- **Root Cause**: M3.1 `computeMutationMetrics()` computed the denominator strictly from the passed `mutantOutcomes` array length. Submitting `1` mutant (`Required = 12, Executed = 1, Detected = 1`) yielded `100%` Mutation Score and qualified for Project Credit.
- **Failing Test Before Fix**: `computeMutationMetrics(goldenPass, [{ mutationId: 'MUT-01', classification: 'detected', detected: true }])` returned `passed: true, mutationScore: 100`.
- **Implementation Change**:
  1. Enforced mandatory 12-ID manifest (`REQUIRED_MUTATION_IDS = MUT-01..MUT-12`).
  2. Added `requiredMutantCount`, `executedMutantCount`, `executionCompleteness`, `missingMutants`, `duplicateMutants`, `unexpectedMutants`, and `infrastructureErrors`.
  3. Official PASS requires ALL 7 conditions: `goldenEval.passed === true`, `executionCompleteness === 100`, `mutationScore >= 75`, `0` missing, `0` duplicates, `0` unexpected, `0` infrastructure errors, and `!practiceMode`.
  4. Subset runs are explicitly marked `practiceMode: true` (`PRACTICE_ONLY_NO_CREDIT`).
- **Passing Test After Fix**:
  - `1/12` detected (`completeness=8.3%`) → **FAIL**
  - `6/12` detected (`50%`) → **FAIL**
  - `11/12` executed (`missing=['MUT-12']`) → **FAIL**
  - Duplicate `MUT-01` → **FAIL**
  - Unexpected `MUT-99` → **FAIL**
  - Missing Golden evidence (`null`) → **FAIL**
  - `9/12` detected + `12/12` executed (`75%`) → **PASS**
  - `8/12` detected + `12/12` executed (`66.7%`) → **FAIL**
- **Remaining Limitations**: Adding new FIFO mutants in future milestones requires updating `REQUIRED_MUTATION_IDS` in lockstep with `fifoMutants.js`.
