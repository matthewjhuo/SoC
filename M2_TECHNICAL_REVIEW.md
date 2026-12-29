# M2 / v1.7 Technical Review — Learning Intelligence & Foundation (`M2_TECHNICAL_REVIEW.md`)

> **Branch**: `feature/v1.7-learning-intelligence` (created cleanly from verified M1.5 local baseline)  
> **Official Release Version**: `1.5.0-rc.1` *(unchanged per Part C governance)*  
> **Date**: `2026-12-28`  
> **Status**: **Part A & Part B (`M2-01`..`M2-10`) Locally Completed & Verified — Stopped & Awaiting Human Review (No Push / No Merge / No Deploy / No M3)**

---

## 1. Executive Verdict

All approved **Part A (M1.5 Remaining Closure)** and **Part B (`M2-01` through `M2-10`)** workstreams have been implemented incrementally on `feature/v1.7-learning-intelligence` without modifying `geminicli_dv_agent` (ADV 3.0), without breaking any of the 275 existing chapter IDs, without altering any of the 77 human-approved `-cv-` records (`CONTENT_RIGHTS_AUDIT.json` remains exact `77 approved / 87 pending-human-signoff`), and without lowering any test or release qualification threshold.

- **Engineering Completion**: **100%** of local M2 deliverables complete (`26/27` Tier 1 scripts PASS + `1` expected fail-closed human sign-off block; **`25/25` real-browser E2E PASS**; Node `v22.14.0` LTS production build `0` errors; `0` hygiene violations).
- **Merge Readiness**: **CONDITIONAL / PENDING HUMAN REVIEW & SIGNOFF** (same human gate as M1.5: 87 pending `-cv-` chapters + remote Linux CI execution).
- **Commercial / Store Release Readiness**: **NO (`DEVELOPMENT BUILD`)** until 87 human sign-offs, Linux CI Verilator execution, and Tier 4–5 physical device QA are closed.

---

## 2. Highlights by Workstream

### Part A — M1.5 Closure
1. **SPI Decisions (`AMB-SPI-01..03`) Closed as Approved Teaching IP Decisions**: Updated `SocSpiProjectPage.jsx`, `SPI_SPEC_TRACEABILITY.md`, and `apb_spi_regression.test.mjs` with parameterized `WAIT_CYCLES = 0, 1, 2, 5, 10`, 3 continuous protocol assertions, a 5-checkpoint reference scoreboard, and explicit illegal-read=`32'h0` + zero-side-effects verification. Attribution strictly distinguishes Teaching IP Decisions from original Motorola/NXP S12SPIV3 requirements.
2. **CI Separation**: Created `.github/workflows/ci-validation.yml` (feature branches & PRs — zero deployment permissions) and `.github/workflows/release-qualification.yml` (manual / tag qualification gate) while keeping `.github/workflows/deploy-pages.yml` strictly for `main` / manual Pages deployment.
3. **Strict 6-State Evidence & AI Review Attribution**: Enforced `PASS / FAIL / UNSUPPORTED / NOT_RUN / BLOCKED / SKIPPED` in `SIMULATOR_COMPATIBILITY_MATRIX.md` and explicitly labeled AI quiz reviews as **`AI-Assisted Semantic Review`** (never `Human Review`).
4. **Human Sign-Off Preserved**: Exact `77 approved / 87 pending-human-signoff` untouched.

### Part B — M2 Learning Intelligence & Foundation
- **`M2-01` Chapter 0 (`fnd-ch1..12`)**: 12 original beginner-to-RTL/EDA chapters with all 10 required elements, 60 original quizzes (`28.33%` Unique Longest, `0` leaks), and **11/11 SV labs verified L3 in Icarus + L1 in `pyslang 12.3.0`**.
- **`M2-02` Curriculum Graph (`287` chapters)**: `curriculumGraph.json` validated with `0` errors across all 6 structural checks + 6 negative tests proving missing deps, cycles, duplicates, unreachable chapters, invalid next pointers, and bad assessment mappings are caught.
- **`M2-03` & `M2-04` 24-Week Bootcamp + 4 Learning Paths**: Complete 24-week curriculum and 4 switchable learning paths (`Digital Design Foundation`, `Verification Engineer Bootcamp`, `Advanced SoC Verification`, `DV Interview Preparation`) preserving 100% of historical user progress on path switches.
- **`M2-05` Original 20-Question Entry Diagnostic (`/diagnostic`)**: 10 domains × 2 original questions (`0` reuse from chapter quizzes, `30%` Unique Longest, `0` leaks) with explainable placement rules (`R-DIAG-01..05`) and prerequisite recommendations.
- **`M2-06` & `M2-07` Learning Dashboard (`/dashboard`) & Deterministic Offline Recommendation Engine**: Strict 4-layer separation (`Reading Progress`, `Quiz Performance`, `Practical Evidence`, `Engineering Competency`) verified by negative test confirming 100% reading-only yields `0%` Engineering Competency; 100% offline deterministic rules `R-REC-01..06` with zero external LLM APIs.
- **`M2-08` Non-Core Quiz Quality Improvement**: Hand-curated 439 original non-core SV/UVM unique-longest questions (zero `-cv-` chapters modified, zero filler), lowering Full 1,470 `Unique Longest` from **`82.65% → 54.63%`** (`<= 60%`) and `Expected Longest Guess` from **`84.21% → 56.64%`** (`<= 65%`), with `0` leaks and `0` duplicates.
- **`M2-09` Backward Compatibility & Schema v2**: Idempotent v1→v2 migration (`learningProfileStorage.js`) with automatic pre-migration snapshot backup, corruption recovery, v1+v2 JSON import/export, and unmodified `learning_progress.test.mjs` PASS.
- **`M2-10` Mobile & Tablet UX (`375 / 390 / 430 / 768 / 1024 / 1440px`)**: Caught and fixed narrow-screen `.code-block-wrapper pre` scrollability; all 6 viewports × 3 M2 routes passed `E2E-25` with `0` horizontal overflow.

---

## 3. Remaining Technical Debt & Human Review Items

1. **87 Pending Human Content Sign-Offs** (`CONTENT_REVIEW_DASHBOARD.html`): Parallel human review track (`P1-HIGH=8`, `P2-MEDIUM=13`, `P3-STANDARD=66`).
2. **Remaining ~750 Uncurated Non-Core `-cv-` Quizzes**: Full bank now meets M2 targets (`54.63% <= 60%`, `56.64% <= 65%`), while further reducing non-core `-cv-` chapters toward `<= 35%` can be scheduled cleanly alongside human content review in M3+.
3. **Verilator Local `BLOCKED` & GitHub Actions `NOT_RUN`**: Authorize push to run `.github/workflows/ci-validation.yml` on Ubuntu CI (Node 22 + `pyslang` + `iverilog` + `verilator`).
4. **Vite Main Chunk Warning**: `dist/assets/index-*.js` is `531.62 kB` (`178.38 kB` gzip); non-fatal chunk-splitting optimization deferred to M3.
5. **AI-Assisted Semantic Review vs. Human Review**: The 439 curated non-core quizzes + 12 new Chapter 0 chapters + 20 diagnostic questions have passed automated verification and AI-Assisted Semantic Review; human technical review is still required before commercial release sign-off.

---

## 4. Index of M2 Governance Artifacts

- [M2_DEVELOPMENT_PLAN.md](./M2_DEVELOPMENT_PLAN.md)
- [M2_IMPLEMENTATION_STATUS.md](./M2_IMPLEMENTATION_STATUS.md)
- [CURRICULUM_GRAPH_SPEC.md](./CURRICULUM_GRAPH_SPEC.md)
- [DIAGNOSTIC_ENGINE_SPEC.md](./DIAGNOSTIC_ENGINE_SPEC.md)
- [RECOMMENDATION_ENGINE_SPEC.md](./RECOMMENDATION_ENGINE_SPEC.md)
- [M2_REGRESSION_REPORT.md](./M2_REGRESSION_REPORT.md)
- [M2_TECHNICAL_REVIEW.md](./M2_TECHNICAL_REVIEW.md)
- Updated Part A artifacts: [SPI_SPEC_TRACEABILITY.md](./SPI_SPEC_TRACEABILITY.md), [SIMULATOR_COMPATIBILITY_MATRIX.md](./SIMULATOR_COMPATIBILITY_MATRIX.md), [QUIZ_QUALITY_REGRESSION.md](./QUIZ_QUALITY_REGRESSION.md), `.github/workflows/ci-validation.yml`, `.github/workflows/release-qualification.yml`
