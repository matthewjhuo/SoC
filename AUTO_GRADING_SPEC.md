# Deterministic Auto Grading Specification (`AUTO_GRADING_SPEC.md`)

> **Implementation**: `scripts/lib/autoGrader.mjs`  
> **Reference Grader TB**: `FIFO_REFERENCE_GRADER_TB` in `sv-uvm-app/src/data/fifoPlaygroundProject.js`  
> **Tests**: `sv-uvm-app/tests/playground_suite.test.mjs` (§5) & `scripts/verify-fifo-project.mjs`

---

## 1. Anti-Spoofing Principle

The Auto Grader **never** grants `PASS` based solely on a student testbench printing `PASS:`.
When `gradeWithReference: true`, the runner replaces the student testbench with the trusted, independent reference testbench (`tb_sync_fifo_grader.sv`) containing an independent circular-queue reference model, scoreboard, and 3 per-cycle invariant assertions across 10 mandatory scenarios.

---

## 2. Strict 7-State Verification Taxonomy

| Status | Trigger Condition |
| :--- | :--- |
| **`PASS`** | Live simulator executed (`exitCode === 0`), `usedIndependentGrader === true`, `0` negative log patterns, all 10 required `SCENARIO_PASS:*` markers present, `scoreboardChecks >= 100`, `assertionsPassed >= 300`, and `PASS:` marker present |
| **`FAIL`** | Non-zero exit code, any negative pattern (`ERROR:`, `FAIL:`, `FATAL:`, `Assertion failed`, `UVM_ERROR`, `UVM_FATAL`), missing required scenarios, insufficient scoreboard/assertion checks, OR unverified student TB alone |
| **`COMPILE_ERROR`** | HDL compilation failed (`compiled === false`) |
| **`TIMEOUT`** | Subprocess exceeded compile/simulation timeout limit |
| **`UNSUPPORTED`** | Design requires language/UVM features unsupported by selected simulator |
| **`BLOCKED`** | Selected simulator binary or runner endpoint is unavailable |
| **`NOT_RUN`** | Read-only demo mode or compile-only invocation |

---

## 3. Verified Mutation Detection (Buggy RTL Gate)

`scripts/verify-fifo-project.mjs` proves that the independent Auto Grader passes the Golden RTL (`10/10` scenarios, `205` scoreboard checks, `621` assertions) and **rejects 3/3 Buggy RTL Variants**:
1. `bug_overflow_corrupt` → **CAUGHT (`FAIL`)**
2. `bug_simul_rw_count` → **CAUGHT (`FAIL`)**
3. `bug_wrap_full_flag` → **CAUGHT (`FAIL`)**
