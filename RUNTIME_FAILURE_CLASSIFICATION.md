# Runtime Failure Classification Specification (`RUNTIME_FAILURE_CLASSIFICATION.md`)

> **Bug ID**: `M3.2-BUG-03` (M3.2-03 Runtime Failure Classification)  
> **Implementation**: `scripts/lib/mutationEngine.mjs` (`MUTANT_CLASSIFICATIONS`, `classifyMutantOutcome`)  
> **Tests**: `sv-uvm-app/tests/m3_2_assessment_closure.test.mjs` (§3)

---

## 1. Root Cause & Fix Traceability (`M3.2-BUG-03`)

- **Root Cause**: M3.1 `classifyMutantOutcome()` treated any `exitCode !== 0` as a detected mutant. A simulator crash (`compiled = true, exitCode = 2, logs = "Unexpected simulator shutdown"`) was misclassified as `detected`.
- **Failing Test Before Fix**: `classifyMutantOutcome(mut, { compiled: true, exitCode: 2, logs: 'Unexpected simulator shutdown' })` returned `{ classification: 'detected', detected: true }`.
- **Implementation Change**:
  1. Introduced strict 10-state `MUTANT_CLASSIFICATIONS`: `DETECTED`, `SURVIVING`, `UNEXECUTED`, `COMPILE_ERROR`, `SIMULATION_ERROR`, `INFRA_ERROR`, `TIMEOUT`, `RESOURCE_ERROR`, `INVALID_TESTBENCH`, `EQUIVALENT_REVIEW_REQUIRED`.
  2. `DETECTED` now requires traceable functional failure evidence (`CHECKER_FAIL:`, `SCOREBOARD_MISMATCH`, `Assertion failed`, `ERROR: [T...]`, `FAIL: ... mismatch/failed/error`, `UVM_ERROR`, `UVM_FATAL`) and absence of crash/infra/resource patterns.
  3. Non-zero `exitCode` without traceable functional checker evidence is classified `SIMULATION_ERROR` (`detected: false`) and recorded in `infrastructureErrors`.
- **Passing Test After Fix**: `exitCode = 2, logs = "Unexpected simulator shutdown"` → `SIMULATION_ERROR` (`detected: false`); generic non-zero exit → `SIMULATION_ERROR`; `CHECKER_FAIL:` → `DETECTED`.
- **Remaining Limitations**: Custom student testbenches must emit structured checker/assertion failure lines (`CHECKER_FAIL:` / `Assertion failed` / `FAIL: ... mismatch`) to be recognized as traceable detections.
