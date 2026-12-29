# M2.1 Regression Report (`M2_1_REGRESSION_REPORT.md`)

> **Milestone**: M2.1 — CI Stabilization & Learning Evidence Correction  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.7-learning-intelligence`  
> **Verified CI Commit**: `6f7853a72a04a785ffe02843c1b0f46db636c5be`  
> **Verified GitHub Actions Run**: [`52535557390`](https://github.com/matthewjhuo/SoC/actions/runs/52535557390) (Job `162539810632`, `ubuntu-24.04`, **16/16 Steps PASS**, Duration `3m22s`)

---

## 1. Programmatically Computed Platform Scope (P1-03)

Computed live via `node scripts/compute-platform-metrics.mjs` (zero hardcoded totals):

| Metric | Programmatic Value | Source Breakdown |
| :--- | :---: | :--- |
| **Total Chapters** | **287** | Foundation `12` + SV `147` + UVM `117` + SoC `11` (`graphIndexed = 287`) |
| **Chapter Quizzes** | **1,530** | Foundation `60` + SV `755` + UVM `605` + SoC `110` |
| **Independent Diagnostic Questions** | **20** | `sv-uvm-app/src/data/diagnosticBank.js` (0% reuse with chapter quizzes) |
| **Reported Simulated Chapter Labs** | **63** | Legacy SV/SoC `52` + Foundation SV `11` |
| **Standalone APB-SPI Project RTL** | **1** | `soc-spi-project:apb_spi` (`WAIT_CYCLES=0,1,2,5,10`; `AMB-SPI-01..03`) |
| **Bootcamp Workload** | **169h / 350h** | Standard `169h`; Professional `350h` (`+57h available`, `+124h planned`) |

---

## 2. GitHub Actions Runner Environment (`ci-runner-env.json`, Run `52535557390`)

| Component | Actual Recorded Version |
| :--- | :--- |
| **Runner OS** | `linux 7.0.0-1020-azure (x64)` (`ubuntu-24.04`, 4 vCPU, 15.61 GB RAM) |
| **Node.js / npm** | `v22.14.0` / `10.9.2` |
| **Python / pyslang** | `Python 3.12.16` / `pyslang 12.3.0` |
| **Icarus Verilog / vvp** | `Icarus Verilog version 12.0 (stable) ()` / `Icarus Verilog runtime version 12.0 (stable) ()` |
| **Verilator** | `Verilator 5.020 2024-01-01 rev (Debian 5.020-1)` |
| **C++ Compiler** | `g++ (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0` |
| **Browser (E2E)** | `Google Chrome 158.0.8127.88` |

---

## 3. GitHub Actions 16-Step Pipeline Results (Run `52535557390`)

| Step | Stage | Result | Key Observed Output |
| :---: | :--- | :---: | :--- |
| 1 | Checkout repository | **PASS** | Clean checkout of `6f7853a72a04a785ffe02843c1b0f46db636c5be` |
| 2 | Setup Node.js 22.14.0 LTS | **PASS** | `v22.14.0` pinned |
| 3 | Setup Python 3.12 | **PASS** | `Python 3.12.16` |
| 4 | Install Node dependencies (`npm ci`) | **PASS** | Clean lockfile install |
| 5 | Install pinned `pyslang==12.3.0` | **PASS** | `pyslang 12.3.0` |
| 6 | Install Icarus Verilog, Verilator & `build-essential` | **PASS** | Installed **before** all tests |
| 7 | Verify all tool versions & record Runner environment | **PASS** | Fail-closed version gate passed; `ci-runner-env.json` written |
| 8 | Tier 1 Tests (27 suites) | **PASS** | `source_hash_governance` 10/10, `code_blocks_audit`, `ci_negative_gates` 10/10, `foundation_chapters` 11/11, `diagnostic_and_recommendation`, `backward_compatibility`, `data_quality` 13,774/13,774, `commercial_bundle`, `repo_hygiene` |
| 9 | Quiz Quality Strict Gate & Commercial Hygiene | **PASS** | `leaks=0/1470`, `0` hygiene violations |
| 10 | Static Analysis (`pyslang 12.3.0` L1) | **PASS** | `275/275` primary + `11/11` foundation + `APB_SPI` PASS |
| 11 | Simulation Regression (Icarus L3 + APB-SPI + Real Verilator Cross-Sim L4) | **PASS** | Icarus `52/52` PASS; APB-SPI PASS; **Verilator Binary Cross-Sim: Phase 1 SoC `11/11` PASS + Phase 2 Foundation `11/11` PASS (`22/22` exact Icarus output match)** |
| 12 | Evidence Validation (`CODE_BLOCKS_AUDIT` + L4 check) | **PASS** | `L4=11`, `L3=41`, `L1=223`, `L0=14`, `L5=0`; all 4 evidence freshness checks `true` |
| 13 | Production Build (Vite + React + PWA) | **PASS** | Node 22.14.0 production bundle built cleanly |
| 14 | Build & Repository Integrity | **PASS** | `scripts/verify-integrity.mjs sv-uvm-app/dist` PASS |
| 15 | Real-Browser E2E Suite (25 cases) | **PASS** | Chrome 158 headless E2E incl. offline PWA & 6 viewports PASS |
| 16 | Upload CI Validation Evidence & Reports | **PASS** | Artifact `ci-validation-evidence-52535557390` uploaded (30-day retention) |

---

## 4. Verilator Binary Cross-Simulation Results (P0-03, `verilator-cross-sim-evidence.json`)

- **Command**: `node scripts/verify-verilator-cross-sim.mjs --require-verilator --write-evidence`
- **Mode**: `binary-simulation` (`verilator --binary --timing --sv` → C++ binary `V<top>` → actual execution → deterministic `PASS:` check → exact string comparison against `iverilog`/`vvp`)
- **Phase 1 — 11 SoC Primary Labs (Blocking Gate)**: **11 / 11 PASS** (`soc-ch1` .. `soc-ch11`), `icarusMatch = true`, promoted to **`L4-cross-simulator-verified`**.
- **Phase 2 — 11 Foundation SV Labs (Evaluation)**: **11 / 11 PASS** (`fnd-ch1` .. `fnd-ch11`), `icarusMatch = true`, `crossSimVerified = true`.

---

## 5. Local Windows Regression Results

Executed locally on Windows (`Node v24.4.1`, `Python 3.13`, `pyslang 12.3.0`, `Icarus Verilog 12.0`):
- **Tier 1 (27 CI suites)**: **27 / 27 PASS** (including `source_hash_governance.test.mjs` 10/10, `ci_negative_gates.test.mjs` 10/10, `data_quality.test.mjs` 13,774/13,774).
- **Quiz Quality Strict Gate & Repo Hygiene**: **PASS** (`0` violations across commercial files).
- **Local Production Build**: Explicitly blocked by `scripts/check-build-node.mjs` on local Node `24.4.1`; verified in CI on Node `22.14.0 LTS` (Step 13 PASS).
- **Local Verilator Cross-Sim**: `BLOCKED` locally (no Windows Verilator/WSL); verified in Ubuntu 24.04 CI (`Verilator 5.020`, `22/22` PASS).
- **Human Sign-Off Gate (`release_qualification.test.mjs`)**: Intentionally untouched (`77/164` approved, `87` pending human sign-off).
