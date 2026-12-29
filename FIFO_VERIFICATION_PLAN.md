# Synchronous FIFO Verification Plan (`FIFO_VERIFICATION_PLAN.md`)

> **Project ID**: `sync-fifo-v1`  
> **Reference Grader TB**: `tb_sync_fifo_grader` (`sv-uvm-app/src/data/fifoPlaygroundProject.js`)  
> **Automated Regression**: `scripts/verify-fifo-project.mjs`

---

## 1. Mandatory Verification Scenarios (10 / 10 Required)

| ID | Scenario | Verification Objective | Expected Scoreboard / Assertion Result |
| :---: | :--- | :--- | :--- |
| `COV-01` | `T01_RESET` | Active-low async reset clears `count=0`, `empty=1`, `full=0`, `rd_data=0` | `SCENARIO_PASS:T01_RESET` |
| `COV-02` | `T02_SINGLE_WR_RD` | Single push followed by single pop verifies 1-cycle sync read latency | `SCENARIO_PASS:T02_SINGLE_WR_RD` |
| `COV-03` | `T03_FILL_TO_FULL` | 16 consecutive writes reach `full=1`, `count=16` | `SCENARIO_PASS:T03_FILL_TO_FULL` |
| `COV-04` | `T04_DRAIN_TO_EMPTY` | 16 consecutive reads preserve strict FIFO order and reach `empty=1` | `SCENARIO_PASS:T04_DRAIN_TO_EMPTY` |
| `COV-05` | `T05_OVERFLOW` | Write while `full && !rd_en` asserts `overflow_flag` and preserves stored data | `SCENARIO_PASS:T05_OVERFLOW` |
| `COV-06` | `T06_UNDERFLOW` | Read while `empty` asserts `underflow_flag` and preserves `count=0` | `SCENARIO_PASS:T06_UNDERFLOW` |
| `COV-07` | `T07_SIMUL_RW` | Simultaneous R/W at empty, mid-level, and full boundaries | `SCENARIO_PASS:T07_SIMUL_RW` |
| `COV-08` | `T08_WRAP_AROUND` | Pointers wrap across `> 3× DEPTH` continuous operations without corruption | `SCENARIO_PASS:T08_WRAP_AROUND` |
| `COV-09` | `T09_RESET_DURING_TRAFFIC` | Async reset during active push/pop traffic immediately clears state and recovers | `SCENARIO_PASS:T09_RESET_DURING_TRAFFIC` |
| `COV-10` | `T10_RANDOM_STRESS` | 80-cycle deterministic LFSR random traffic matches circular-queue reference model | `SCENARIO_PASS:T10_RANDOM_STRESS` |

---

## 2. Invariant Assertions (Checked Every Cycle — 621 Total Checks)

1. **Mutual Exclusion**: `!(full && empty)`
2. **Occupancy Bounds**: `count <= DEPTH`
3. **Flag Consistency**: `empty === (count == 0)` and `full === (count == DEPTH)`

---

## 3. Reproducible Buggy RTL Variants (Mutation Gate)

| Variant ID | Injected Design Defect | Caught By Reference Grader? |
| :--- | :--- | :---: |
| `bug_overflow_corrupt` | Missing overflow guard overwrites oldest entry & suppresses `overflow_flag` | **YES (`FAIL`)** |
| `bug_simul_rw_count` | Simultaneous R/W increments `count` instead of holding steady | **YES (`FAIL`)** |
| `bug_wrap_full_flag` | `empty = (wr_ptr == rd_ptr)` falsely asserts `empty` when `full` after wrap-around | **YES (`FAIL`)** |

---

## 4. Dual-Simulator Qualification Evidence

- **Icarus Verilog 12.0**: Golden RTL **PASS** (`10/10` scenarios, `205` scoreboard checks, `621` assertions, valid `sim.vcd`), **3/3** Buggy Variants **CAUGHT**.
- **Verilator 5.020 (Linux CI)**: Golden RTL **PASS** (`10/10` scenarios, `205` scoreboard checks, `621` assertions — identical to Icarus).
