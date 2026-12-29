# Verification Report — M1 & M1.5 Closure (`feature/v1.6-content-quality`)

> **Baseline Commit**: `ca8a0456` (`1.5.0-rc.1`)  
> **Working Branch**: `feature/v1.6-content-quality` (official release version unchanged at `1.5.0-rc.1`)  
> **Verification Date**: `2026-12-28`  
> **Honest Evidence Governance**: All results below reflect real commands executed in this workspace with hash-bound evidence (`sourceHashes`, `timestamp`, `gitRevision`, `exitCode`). Lint/syntax checks (`L1`) are never promoted to compile (`L2`) or simulation (`L3`); `UNSUPPORTED` is never promoted to `PASS`; Verilator is honestly marked **`BLOCKED`** locally; GitHub Actions is honestly marked **`NOT_RUN`**; human sign-offs were **never** auto-updated.

---

## 1. Before / After Comparison (`ca8a0456` Baseline vs. M1.5 Final State)

### 1.1 SystemVerilog / UVM Code & Simulation Verification (`pyslang 12.3.0` + `Icarus Verilog 12.0`)

| Metric | Baseline (`ca8a0456`) | After M1.5 | Delta / Notes |
| :--- | :---: | :---: | :--- |
| Primary labs with `pyslang` parse errors | **12 / 275** (8 SV + 3 UVM + 1 scope) | **0 / 275** | Fixed all 12 chapters (incl. `sv-ch29` `bind`, `sv-cv-89` `checker`, `sv-cv-142` `sequence`/`matches`, `uvm-ch8` `config`, `uvm-ch14` `instance`, `uvm-ch21` `cell`, `uvm-cv-68` `sample`) |
| Primary labs with `pyslang` elaboration errors | **18 / 275** (14 SV + 4 UVM) | **0 / 275** | Fixed 6 real timescale errors (`sv-ch1`, `sv-cv-51`, `sv-ch48`, `sv-cv-75`, `sv-ch8`, `sv-ch10`) + removed redundant mix in `sv-ch7` |
| `APB_SPI_RTL` (`SocSpiProjectPage.jsx`) `pyslang` + Icarus | Pre-fix **FAIL** (`spisr_read` set on Setup `penable=0`) | **PASS (L1 + L3, 9/9 scenarios)** | Reset, Setup guard, Access, 2-cycle Wait States, Back-to-Back, Invalid Addr/RO Write, `TT-01`, `TT-02`, `TT-06` HW-priority collision (`SPI_SPEC_TRACEABILITY.md`) |
| Icarus L3 chapter labs (`independent_labs.test.mjs`) | 52 passed (naive `PASS:` check) | **52 / 52 PASS** (`223 UNSUPPORTED`) | Hardened deterministic log parser + all 11 SoC labs strengthened with negative/boundary checks |
| Chapter blocks L0–L5 matrix (`CODE_BLOCKS_AUDIT.json`) | Legacy binary (`52` / `237`) | **L3=52, L1=223, L0=14, L4=0, L5=0** | Plus 1 project RTL (`apb_spi`, **L3**); all 3 evidence JSONs hash-fresh (`evidenceFreshness: true`) |
| CI Negative Gates (`ci_negative_gates.test.mjs`) | Not implemented | **10 / 10 CAUGHT** | Compile fail, sim fail, timeout, missing `PASS:`, `UVM_ERROR`, `UVM_FATAL`, assertion fail, missing tool (`BLOCKED`), unsupported (`UNSUPPORTED`), stale evidence (`L0`) |

### 1.2 Real Tool Diagnostic Comparison: `sv-ch7` vs. `sv-ch8`

- **`sv-ch7:sec1`**: Baseline had file-level `` `timescale 1ns/1ps `` AND redundant `timeunit 1ns; timeprecision 1ps;` inside `tb_counter_interface`. Real `pyslang 12.3.0` reported `0` errors (matching override allowed by IEEE 1800-2017 §3.14.2.3), while Verilator/commercial linters warn on mixed styles. Removed redundant `timeunit` to keep clean file-level `` `timescale 1ns/1ps ``.
- **`sv-ch8:sec1`**: Baseline had `timeunit 1ns; timeprecision 1ps;` in `register_if` and `tb_clocking_register`, but omitted it in `module register_dut` (line 13). Real `pyslang 12.3.0` reported **1 elaboration error** (`design element does not have a time scale defined but others in the design do`). Added `timeunit 1ns; timeprecision 1ps;` inside `module register_dut` (`0` errors after fix).

### 1.3 Quiz Quality Metrics (M1.5 Final — Including 45-Item Semantic Audit & 7-Item Symmetry Polish)

| Quality Metric | ALL 1,470 (Before) | ALL 1,470 (After M1.5) | CORE 228 (Before) | CORE 228 (After M1.5) | Target (CORE 228) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Unique Longest Correct Answer Rate** | `90.68%` (1,333) | `82.65%` (1,215) | `82.89%` (189) | **`27.19%` (62)** | **`<= 35%` (PASS)** |
| **Tied Longest Correct Only** | `2.86%` (42) | `3.74%` (55) | `7.89%` (18) | **`12.72%` (29)** | Tracked |
| **Longest Correct Including Ties** | `93.54%` (1,375) | `86.39%` (1,270) | `90.79%` (207) | **`39.91%` (91)** | Tracked |
| **Expected Longest-Option Guess Accuracy** | `91.84%` | `84.21%` | `85.89%` | **`32.35%`** | Near random (`~25–35%`) |
| **Answer Position Distribution (A / B / C / D)** | 27.3 / 22.9 / 26.7 / 23.2% | 27.3 / 22.9 / 26.7 / 23.2% | 28.1 / 23.7 / 25.0 / 23.2% | 28.1 / 23.7 / 25.0 / 23.2% | Balanced |
| **Answer Hint Leakage** | `110` | **`0`** | `6` | **`0`** | **`0` across ALL 1,470 (PASS)** |
| **Duplicate Questions** | `0` | **`0`** | `0` | **`0`** | **`0` (PASS)** |
| **Distractor Length Ratio (Distractor / Correct)** | `0.323` | `0.366` | `0.380` | **`0.963`** (SV `1.000`, UVM `0.938`, SoC `0.959`) | Zero filler, technical distractors |
| **Explanation Completeness** | `100%` | **`100%`** | `100%` | **`100%`** | `100%` (PASS) |

Full root-cause breakdown of the non-core 1,242 delta (`1,144→1,153` Unique, `1,168→1,179` Incl Ties across 15 question IDs) and the 45-question semantic audit (`SV 15 + UVM 15 + SoC 15`) are archived in `QUIZ_QUALITY_REGRESSION.md`.

---

## 2. Detailed Tool Execution Evidence Table (Decision 2.5 & M1.5-07 Required Fields)

| Test / Gate | Tool Name | Tool Version | Command | Exit Code | Expected Result | Actual Result | Evidence Path | Verification Level | Known Limitations |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| **Production Build (M1.5-01)** | `Node.js` + `Vite` | `Node v22.14.0 LTS` / `Vite 6.4.6` | `npm run build` (in `sv-uvm-app/`) | `0` | Pass `check-build-node.mjs` & bundle React/Mermaid/PWA offline assets | `1719` modules transformed in `17.25s`; `264` PWA precache files (`base: /`) | `REGRESSION_SUMMARY.md` §2 | **Tier 2 Build** | Non-fatal chunk warning (`index-*.js` 517 kB); clean-room export excludes local `mx25l1605-spi-flash/`. |
| **Build & Repo Integrity** | `Node.js` | `v22.14.0 LTS` | `node scripts/verify-integrity.mjs sv-uvm-app/dist` | `0` | 0 JSON/JS/HTML parse errors, valid precache manifest | `266` dist files, `264` precache URLs, `errors: []` | `scripts/verify-integrity.mjs` | **Tier 3 Integrity** | Local build verification; GitHub Pages `/SoC/` CI build is `NOT_RUN`. |
| **Real-Browser E2E (M1.5-02)** | `Chrome Headless` + CDP Driver | `Chrome/159.0.8154.113` / `Node v22.14.0` | `node sv-uvm-app/tests_e2e/run-e2e.mjs` | `0` | All 14 M1.5-02 functional areas pass with 0 runtime errors & real offline PWA nav | **`21 / 21` PASSED**, `0` console/page errors, 8 real PNG screenshots captured | `docs/evidence/m1_5-screenshots/*.png`, `REGRESSION_SUMMARY.md` §3 | **Tier 2 E2E** | Executed via repo's native zero-dep CDP driver (npm `playwright` not installed). |
| **SV/UVM/SoC Syntax & Elab** | `pyslang` | `12.3.0` | `python scripts/verify-sv-pyslang.py --write-evidence` | `0` | 275/275 primary labs + `APB_SPI_RTL` 0 errors | `275/275` + `apb_spi` passed (`0` errors, `46` warning blocks); hash-bound | `docs/evidence/pyslang-evidence.json`, `SIMULATOR_COMPATIBILITY_MATRIX.md` | **L1-syntax-checked** | Static IEEE 1800/1800.2 elaboration ONLY; never L2/L3 simulation. |
| **Chapter Labs Sim (52 labs)** | `Icarus Verilog` | `12.0 (devel) (s20150603-1539-g2693dd32b)` | `node sv-uvm-app/tests/independent_labs.test.mjs --write-evidence` | `0` | 52 PASS with 0 negative patterns; 223 explicitly unsimulated | `52 passed`, `223 UNSUPPORTED` (explicit skip); hash-bound | `docs/evidence/icarus-labs-evidence.json` | **L3-simulation-verified** | Single-simulator L3 only; 223 full-SV/UVM labs unsupported by Icarus. |
| **APB-to-SPI Regression (9 cases)** | `Icarus Verilog` | `12.0 (devel)` | `node sv-uvm-app/tests/apb_spi_regression.test.mjs --write-evidence` | `0` | All 9 scenarios (`SPI-TC-01..09`, incl. `TT-01`, `TT-02`, `TT-06`) PASS | `PASS: APB-to-SPI reset, setup, access, wait-state, back-to-back, collision, and invalid-address checks passed`; hash-bound | `docs/evidence/apb-spi-evidence.json`, `SPI_SPEC_TRACEABILITY.md` | **L3-simulation-verified** | 3 spec ambiguities (`AMB-SPI-01..03`) flagged for human confirmation. |
| **CI Negative Gates (M1.5-07)** | `Node.js` + `Icarus` + `pyslang` | `Node v22/24`, `Icarus 12.0`, `pyslang 12.3.0` | `node sv-uvm-app/tests/ci_negative_gates.test.mjs` | `0` | Catch all 10 failure modes (`NEG-01..NEG-10`) | **`10 / 10` CAUGHT** (including stale-evidence downgrade to `L0`) | `sv-uvm-app/tests/ci_negative_gates.test.mjs` | **Tier 1 / CI Governance** | Runs locally; GitHub Actions execution is `NOT_RUN`. |
| **Quiz Quality 6-Metric Gate** | `Node.js` | `v22.14.0` / `v24.4.1` | `node scripts/audit-quiz-quality.mjs --strict` | `0` | Leaks=0/1470, Dup=0, Core(228) UniqueLongest <= 35% | `Leaks=0/1470`, `Dup=0`, `Core(228) UniqueLongest=27.19%`, `ExpectedGuess=32.35%` | `QUIZ_QUALITY_REGRESSION.md` | **Tier 1 Deterministic** | Non-core 1,242 chapters remain `92.83%` Unique Longest (scheduled M2–M3). |
| **Tier 1 Functional & Governance Suite** | `Node.js` | `v22.14.0` / `v24.4.1` | 23 scripts in `sv-uvm-app/package.json` | `0` (22/23) | All functional, provenance, code-audit, negative, bundle, hygiene pass | **`22/23` PASS** (`13,774` data quality checks, `0` hygiene violations); only `release_qualification.test.mjs` exits `1` | `REGRESSION_SUMMARY.md` §4 | **Tier 1 Deterministic** | Intentional fail-closed block on `release_qualification.test.mjs` (see below). |
| **Commercial Hygiene Gate** | `Node.js` | `v22.14.0` | `node scripts/audit-repo-hygiene.mjs` | `0` | 0 hardcoded paths, 0 secrets, 0 CDNs, 0 forbidden files | `violationCount=0` across full commercial allowlist including all M1.5 deliverables | `scripts/audit-repo-hygiene.mjs` | **Tier 3 Hygiene** | Covers allowlisted commercial files only (local PDFs excluded from allowlist). |
| **Strict Rights Sign-off Gate** | `Node.js` | `v22.14.0` | `npm run release:content-check` & `tests/release_qualification.test.mjs` | **`1` (Expected Block)** | Fail closed until all 164 audited `-cv-` chapters have human sign-off | `77/164 approved`, **`87 pending-human-signoff`** (`0` overlaps, `0` stale hashes) | `CONTENT_RIGHTS_AUDIT.json`, `CONTENT_REVIEW_DASHBOARD.html` | **Human Review Gate** | **Intentional fail-closed block**: AI never auto-signs chapters. |
| **Verilator Cross-Simulator (L4)** | `Verilator` | *Not installed locally* | `.github/workflows/deploy-pages.yml` | **`BLOCKED`** (local) / **`NOT_RUN`** (CI) | Cross-lint/sim in Linux environment | No `verilator`, no WSL Linux distro, no Docker on Windows host; GitHub Actions `NOT_RUN` | `SIMULATOR_COMPATIBILITY_MATRIX.md` | **L4 BLOCKED / NOT_RUN** | Never claimed as PASS; requires Ubuntu CI run after push authorization. |

---

## 3. Release Readiness Verdict

- **Qualification Classification**: **`DEVELOPMENT BUILD`** *(see full checklist and M2 entry criteria in `RELEASE_READINESS.md`)*
- **Merge Ready**: **CONDITIONAL / PENDING HUMAN REVIEW** (87 pending `-cv-` chapter sign-offs + 3 SPI ambiguities + remote Linux CI run).
- **Release Ready**: **NO** (blocked by human content sign-off, unexecuted Linux CI / Verilator, and Tier 4–5 device QA).
- **Next Step**: **STOP and await human technical review** of `M1_5_TECHNICAL_REVIEW.md` and `CONTENT_REVIEW_DASHBOARD.html`. Do **NOT** enter M2, push, merge, deploy, or bump version.
