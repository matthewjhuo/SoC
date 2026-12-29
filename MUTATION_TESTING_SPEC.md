# Mutation Testing Engine Specification (`MUTATION_TESTING_SPEC.md`)

> **Mutant Bank**: `sv-uvm-app/src/data/fifoMutants.js` (`12` deterministic FIFO mutants)  
> **Engine**: `scripts/lib/mutationEngine.mjs` (`MUTATION_ENGINE_VERSION = 1.0.0`)  
> **Regression Gate**: `scripts/verify-fifo-project.mjs`

---

## 1. Complete 12-Mutant Catalog (`MUT-01` .. `MUT-12`)

| ID | Category | Severity | Affected Spec | Reference Test | Reference Grader Result |
| :---: | :--- | :---: | :--- | :--- | :---: |
| `MUT-01` | Overflow Corruption | `critical` | `FIFO_DESIGN_SPEC §2.3` | `T05_OVERFLOW, T04_DRAIN_TO_EMPTY` | **DETECTED** |
| `MUT-02` | Underflow Read | `critical` | `FIFO_DESIGN_SPEC §2.4` | `T06_UNDERFLOW` | **DETECTED** |
| `MUT-03` | Simultaneous RW Count | `critical` | `FIFO_DESIGN_SPEC §2.5` | `T07_SIMUL_RW` | **DETECTED** |
| `MUT-04` | Write Pointer Wrap | `high` | `FIFO_DESIGN_SPEC §2.6` | `T08_WRAP_AROUND` | **DETECTED** |
| `MUT-05` | Read Pointer Wrap | `high` | `FIFO_DESIGN_SPEC §2.6` | `T08_WRAP_AROUND` | **DETECTED** |
| `MUT-06` | Full Flag Early | `high` | `FIFO_DESIGN_SPEC §1, §2.3` | `T03_FILL_TO_FULL` | **DETECTED** |
| `MUT-07` | Full Flag Late | `critical` | `FIFO_DESIGN_SPEC §1, §2.3` | `T03_FILL_TO_FULL, T05_OVERFLOW` | **DETECTED** |
| `MUT-08` | Empty Flag Early | `high` | `FIFO_DESIGN_SPEC §1, §2.4` | `T02_SINGLE_WR_RD, T04_DRAIN_TO_EMPTY` | **DETECTED** |
| `MUT-09` | Empty Flag Late | `critical` | `FIFO_DESIGN_SPEC §1, §2.6` | `T03_FILL_TO_FULL, T08_WRAP_AROUND` | **DETECTED** |
| `MUT-10` | Reset Count Failure | `critical` | `FIFO_DESIGN_SPEC §2.1` | `T01_RESET, T09_RESET_DURING_TRAFFIC` | **DETECTED** |
| `MUT-11` | Data Ordering Failure | `critical` | `FIFO_DESIGN_SPEC §1` | `T04_DRAIN_TO_EMPTY, T10_RANDOM_STRESS` | **DETECTED** |
| `MUT-12` | Read Data Latency | `high` | `FIFO_DESIGN_SPEC §2.2` | `T02_SINGLE_WR_RD, T04_DRAIN_TO_EMPTY` | **DETECTED** |

Every mutant carries all 8 required metadata fields: `mutationId`, `description`, `affectedRequirement`, `expectedDetection`, `referenceTest`, `severity`, `activationCondition`, `detectionEvidence`.

---

## 2. Anti-Inflation & Golden-DUT-First Rules

1. **Golden DUT Gate**: In Verification Challenge, the student's `tb_sync_fifo.sv` is **never replaced** and is executed against the Golden DUT first. If Golden DUT fails (`falsePositiveRate = 100%`), the Verification Challenge **MUST FAIL** (`normalizedScore = 0`) even if all 12 mutants fail.
2. **No Compile-Error / Timeout Score Inflation**: Any mutant whose run ends in `COMPILE_ERROR` or `TIMEOUT` is classified as **`unexecuted`** (never `detected`).
3. **Mutation Score Formula**: `detected / (detected + surviving) × 100%`. Equivalent mutants require explicit engineering review records (`equivalentMutants: []` — `0` equivalent mutants in `MUT-01..MUT-12`).
4. **Verified Baseline**: `scripts/verify-fifo-project.mjs` achieves **12 / 12 DETECTED (Mutation Score = 100%)**, `0` surviving, `0` unexecuted, `0` compile errors.
