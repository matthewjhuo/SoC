# M2 Regression Report (`M2_REGRESSION_REPORT.md`)

> **Branch**: `feature/v1.7-learning-intelligence`  
> **Official Version**: `1.5.0-rc.1` *(unchanged)*  
> **Executed Date**: `2026-12-28`  
> **Toolchain**: `Node.js v22.14.0 LTS`, `Vite 6.4.6`, `Chrome/159.0.8154.113` (native CDP driver), `Icarus Verilog 12.0`, `pyslang 12.3.0`. **Verilator: `BLOCKED` locally; GitHub Actions: `NOT_RUN`.**

---

## 1. Comprehensive Regression Matrix (Part A + Part B)

| Verification Suite | Scope / Cases | Result | Exit Code | Strict 6-State Classification |
| :--- | :--- | :---: | :---: | :---: |
| **Tier 1 — Unit, Integration, Negative & Compat Suite** | **27 scripts** (incl. `foundation_chapters`, `curriculum_graph`, `diagnostic_and_recommendation`, `backward_compatibility`, `ci_negative_gates`, `data_quality`, `code_blocks_audit`, `repo_hygiene`, `commercial_bundle`, `learning_progress`) | **26 PASS / 1 Expected Block** (`release_qualification.test.mjs`) | `0` (26) / `1` (1) | **PASS** (engineering) / **BLOCKED** (human sign-off) |
| **Part A.1 — APB-to-SPI Regression (`AMB-SPI-01..03`)** | `WAIT_CYCLES = 0, 1, 2, 5, 10`, 3 continuous protocol assertions, 5 scoreboard checks, illegal read `32'h0` & zero side effects, `TT-01..TT-07` | **PASS** | `0` | **PASS (L3)** |
| **M2-01 — Chapter 0 Foundation Verification** | 12 original chapters, 10 pedagogical elements each, 60 quizzes (`Unique Longest = 28.33%`, `0` leaks, `0` dupes), **11/11 SV labs** simulated in Icarus + checked in `pyslang` | **PASS** | `0` | **PASS (L3 + L1)** |
| **M2-02 — 287-Chapter Curriculum Graph** | 287/287 nodes valid (`12 + 147 + 117 + 11`, `0` errors) + **6/6 negative defect tests** (`MISSING_DEPENDENCY`, `CIRCULAR_DEPENDENCY`, `DUPLICATE_ID`, `UNREACHABLE_CHAPTER`, `INVALID_NEXT_CHAPTER`, `INVALID_ASSESSMENT_MAPPING`) | **PASS** | `0` | **PASS** |
| **M2-03 / 04 / 05 / 06 / 07 — Bootcamp, Paths, Diagnostic & Recommendation** | 24 weeks validated, 4 paths validated, 20 original diagnostic questions (`0` reuse, `30%` Unique Longest), `R-DIAG-01..05`, `R-REC-01..06`, red-line negative test (100% reading-only = `0%` Engineering Competency) | **PASS** | `0` | **PASS** |
| **M2-08 — Strict Quiz Quality Gate (`audit-quiz-quality.mjs --strict`)** | Full 1,470: **`Unique Longest = 54.63%`** (`<= 60%`), **`Expected Longest Guess = 56.64%`** (`<= 65%`), Core 228: **`27.19%`** (`<= 35%`), **`Leaks = 0`**, **`Dup = 0`**, 100% explanations | **PASS** | `0` | **PASS** |
| **M2-09 — Backward Compatibility & Schema v2 Migration** | Unmodified `learning_progress.test.mjs` + `backward_compatibility.test.mjs` (idempotent v1→v2 migration, auto-backup, corruption recovery, path-switch preservation, v1+v2 JSON export/import, Pro entitlement intact) | **PASS** | `0` | **PASS** |
| **M2-01..10 — Node 22 LTS Production Build & Dist Integrity** | `vite build` (`1729` modules in `6.97s`, `270` PWA offline precache files) + `verify-integrity.mjs sv-uvm-app/dist` (`0` errors) | **PASS** | `0` | **PASS** |
| **Tier 2 — Real-Browser E2E + Offline PWA + 6-Viewport UX (`M2-10`)** | **25 / 25 PASS** (`E2E-01..E2E-25`, `0` pageErrors, `0` consoleErrors, real `dist/` Service Worker offline nav + `375 / 390 / 430 / 768 / 1024 / 1440px` × 3 M2 routes) | **25 / 25 PASS** | `0` | **PASS** *(native CDP driver)* |
| **Static Elaboration (`pyslang 12.3.0`)** | `275/275` primary labs + `11/11` Chapter 0 labs + `APB_SPI_RTL` (`0` parse/elab errors, hash-bound) | **PASS** | `0` | **PASS (L1 ONLY)** |
| **Icarus Chapter Labs (`independent_labs.test.mjs`)** | `52/52` compatible chapter labs PASS; `223` full-SV/UVM labs explicitly **`UNSUPPORTED`** (never `PASS`) | **52 PASS / 223 UNSUPPORTED** | `0` | **PASS (L3) / UNSUPPORTED** |
| **CI Negative Gates (`ci_negative_gates.test.mjs`)** | `10 / 10` failure modes caught (`NEG-01..NEG-10`, incl. stale-evidence rejection to `L0`) | **10 / 10 PASS** | `0` | **PASS** |
| **Tier 3 — Commercial Hygiene (`audit-repo-hygiene.mjs`)** | Full commercial allowlist incl. all M1.5 & M2 deliverables & workflows | **0 Violations** | `0` | **PASS** |
| **Commercial Rights Sign-off Gate (`release:content-check`)** | Exact `77/164 approved`, **`87/164 pending-human-signoff`** (0 `-cv-` chapters modified in M2) | **Expected Fail-Closed Block** | `1` | **BLOCKED (Human Sign-off)** |
| **Verilator Cross-Simulator (L4) / GitHub Actions CI** | Local host has no Verilator / WSL Linux / Docker; workflows `ci-validation.yml`, `deploy-pages.yml`, `release-qualification.yml` unpushed | Local `BLOCKED` / CI `NOT_RUN` | N/A | **BLOCKED / NOT_RUN** |

---

## 2. M2-08 Quiz Quality Progression (Baseline `ca8a0456` → M1.5 → M2)

| Metric | Baseline (`ca8a0456`) | After M1.5 | After M2 (`439` original non-core curated) | M2 Target | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Full 1,470 Unique Longest Rate** | `90.68%` (1,333) | `82.65%` (1,215) | **`54.63%` (803)** | **`<= 60%`** | **PASS** |
| **Full 1,470 Expected Longest Guess** | `91.84%` | `84.21%` | **`56.64%`** | **`<= 65%`** | **PASS** |
| **Full 1,470 Tied+Unique Longest** | `93.54%` (1,375) | `86.39%` (1,270) | **`59.39%` (873)** | Tracked | Improved |
| **Full 1,470 Distractor Length Ratio** | `0.323` | `0.366` | **`0.494`** (57.0 vs 28.2 chars) | Zero filler | **PASS** |
| **Core 228 Unique Longest Rate** | `82.89%` (189) | `27.19%` (62) | **`27.19%` (62)** | **`<= 35%`** | **PASS** |
| **Explicit Answer Hint Leakage** | `110` | `0` | **`0 / 1,470`** | **`0`** | **PASS** |
| **Duplicate Questions** | `0` | `0` | **`0 / 1,470`** | **`0`** | **PASS** |
| **Chapter 0 (60 new original quizzes)** | N/A | N/A | **`28.33%`** Unique Longest, `0` leaks | `<= 35%` | **PASS** |
| **Diagnostic Bank (20 new original quizzes)** | N/A | N/A | **`30.00%`** Unique Longest, `0` reuse | `<= 35%` | **PASS** |

> **Review Attribution (Part A.3)**: Spot-checks of the 439 curated non-core quizzes (12 sampled across all 4 batches) and the M1.5 45-item core sample are explicitly classified as **`AI-Assisted Semantic Review`** (not Human Review).

---

## 3. M2-10 Multi-Viewport UX Verification (`E2E-25`)

Verified in real headless `Chrome/159.0.8154.113` across all **6 required widths** (`375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`) on `/dashboard`, `/foundation/fnd-ch5`, and `/diagnostic`:
- **Bug Caught & Fixed**: Initial run flagged `iPhone-SE-375 on /foundation/fnd-ch5 code block not scrollable` because `.code-block-wrapper pre` lacked `overflow-x: auto`; fixed in `sv-uvm-app/src/index.css`, rebuilt on Node 22, and re-verified **`25 / 25 PASS`**.
- **Captured New M2 Screenshots** (`docs/evidence/m1_5-screenshots/`):
  - `e2e-m2-diagnostic-result.png`
  - `e2e-m2-dashboard-desktop.png`
  - `e2e-m2-dashboard-mobile-375.png`
  - `e2e-m2-dashboard-ipad-768.png`
