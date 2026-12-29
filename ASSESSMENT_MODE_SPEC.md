# Playground Assessment Modes & Achievement Protection Specification (`ASSESSMENT_MODE_SPEC.md`)

> **Implementations**: `sv-uvm-app/src/data/fifoPlaygroundProject.js`, `sv-uvm-app/src/utils/dvCompetencyRubric.js`, `sv-uvm-app/src/pages/VerificationPlaygroundPage.jsx`

---

## 1. Strict 3-Axis Separation

Learning/Assessment Mode, Execution Mode, and Grading Mode are strictly decoupled:
- **Assessment Mode**: `demonstration` | `guided-lab` | `rtl-challenge` | `verification-challenge`
- **Execution Mode**: `local-runner` (127.0.0.1) | `remote-runner` (`BLOCKED`) | `read-only-demo` (`NOT_RUN`)
- **Grading Mode**: `none` | `rtl-reference-grader` | `tb-mutation-grader`

---

## 2. Four Assessment Modes

| Mode ID | Grading Mode | Student Artifact Under Test | Independent Project Credit? |
| :--- | :--- | :--- | :---: |
| `demonstration` | `none` | Golden RTL + Starter TB example | **NEVER** (Demo execution logged only) |
| `guided-lab` | `rtl-reference-grader` | Step-by-step guided exercises (`GUIDED_LAB_STEPS` 1–4) | **No** (Lab execution only) |
| `rtl-challenge` | `rtl-reference-grader` | Student-authored `sync_fifo.sv` vs Trusted Reference TB (`10` scenarios + scoreboard) | **YES** (only if non-default, non-reference, verified `PASS`) |
| `verification-challenge` | `tb-mutation-grader` | Student-authored `tb_sync_fifo.sv` (NEVER replaced!) vs Golden DUT + `12` Mutated DUTs | **YES** (only if non-default, `100%` Golden DUT pass + Mutation Score `>= 75%`) |

---

## 3. Student Achievement Protection Matrix (`evaluateCreditEligibility`)

| Scenario | Classification | Project Credit Granted? |
| :--- | :--- | :---: |
| Default Golden RTL + Default Starter TB | `DEMO_EXECUTION_ONLY` | **NO** |
| Reference Solution Loaded (`referenceSolutionLoaded = true`) | `REFERENCE_SOLUTION_NO_CREDIT` | **NO** |
| Compile Only (`mode = 'compile'`) | `COMPILE_ONLY_NO_CREDIT` | **NO** |
| Demo `NOT_RUN` / Runner `BLOCKED` | `DEMO_OR_BLOCKED_NO_CREDIT` | **NO** |
| Simulation `FAIL` / `TIMEOUT` / `COMPILE_ERROR` | `SIMULATION_FAIL_NO_CREDIT` | **NO** |
| Student RTL `PASS` in `rtl-challenge` (verified provenance) | `RTL_CHALLENGE_VERIFIED` | **YES** |
| Student TB `PASS` Golden + Mutants in `verification-challenge` | `VERIFICATION_CHALLENGE_VERIFIED` | **YES** |
