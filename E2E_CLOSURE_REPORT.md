# Real Runner E2E & Cancellation Closure Report (`E2E_CLOSURE_REPORT.md`)

> **Bug ID**: `M3.2-BUG-06` (M3.2-06 E2E Strengthening)  
> **Suite**: `sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs` (**22 Scenarios, ZERO Mocks**)

---

## 1. Root Cause & Fix Traceability (`M3.2-BUG-06`)

- **Root Cause**: M3.1 `RR-04` used Golden RTL + comment, `RR-06` used renamed Reference Grader TB, `RR-10` only pinged `/api/stop` with a non-active ID, and `RR-12` checked generic substrings (`'Project'`, `'50%'`).
- **Implementation Change**:
  - `RR-04`: Executes genuinely independent 5-bit MSB-extended pointer RTL (`INDEPENDENT_STUDENT_RTL_FIXTURE`).
  - `RR-06`: Executes genuinely independent Student TB (`INDEPENDENT_STUDENT_TB_FIXTURE`) across Golden + 12 Mutants.
  - `RR-10`: Launches real `LONG_RUNNING_CANCEL_TB`, cancels mid-execution via `POST /api/stop`, verifies `cancelled === true`, `getActiveProcessCount() === 0`, temp dir cleaned, and `creditGranted === false`.
  - `RR-12`: Asserts exact `data-project-id="sync-fifo-v1"`, exact `data-run-id`, `Local Simulation Verified`, exact `Engineering Competency: <N>%`, and reload persistence.
  - Added 8 new closure scenarios (`RR-15`..`RR-22`): Partial Mutation Practice, Incomplete Assessment, Runtime Failure (`exitCode=2`), Credit Denied But Simulation PASS, Renamed Reference TB No Credit, Golden DUT False Positive, Surviving Mutants, and Active 12-Mutant Regression Cancellation.
- **Remaining Limitations**: Browser E2E runs against local loopback runner (`127.0.0.1:4179`); Remote Runner remains `BLOCKED` by governance policy.
