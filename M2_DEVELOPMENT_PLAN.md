# M2 / v1.7 Development Plan — Learning Intelligence & Foundation (`M2_DEVELOPMENT_PLAN.md`)

> **Branch**: `feature/v1.7-learning-intelligence` (branched from verified local M1.5 baseline; official version unchanged at `1.5.0-rc.1`)  
> **Authorization**: Conditional Engineering Acceptance of M1.5; authorized for local M2 development & testing ONLY (**No Push, No Merge, No Deploy, No Version Bump, No Auto-Signoff, No M3**).  
> **Date**: `2026-12-28`

---

## 1. Scope Architecture

### Part A — M1.5 Remaining Closure
1. **SPI Specification Decisions (`AMB-SPI-01..03`)**: Lock approved **Teaching IP Design Decisions** (explicitly NOT claimed as original Motorola/NXP S12SPIV3 requirements) across RTL (`SocSpiProjectPage.jsx`), specification (`SPI_SPEC_TRACEABILITY.md`), assertions, scoreboard, and parameterized regression (`WAIT_CYCLES = 0, 1, 2, 5, 10`; illegal read returns `32'h0` with zero side effects; HW set priority + `SPIF=1` arm + valid clear/new HW `DONE` disarm).
2. **CI Architecture Separation**: Split workflows cleanly into:
   - `.github/workflows/ci-validation.yml` (feature branches & PRs — engineering validation ONLY, zero deployment permissions)
   - `.github/workflows/deploy-pages.yml` (`main` / manual production deployment ONLY)
   - `.github/workflows/release-qualification.yml` (`workflow_dispatch` / `v*` tags — strict 5-tier qualification gate, zero auto-deployment)
3. **Strict 6-State Evidence Taxonomy & Review Attribution**: Enforce `PASS`, `FAIL`, `UNSUPPORTED`, `NOT_RUN`, `BLOCKED`, `SKIPPED`; re-confirm 223 unsimulated lab classification basis; explicitly label AI-conducted quiz reviews as **`AI-Assisted Semantic Review`** (never `Human Review`).
4. **Human Sign-Off Preservation**: Maintain exact `77 approved / 87 pending-human-signoff` in `CONTENT_RIGHTS_AUDIT.json` (zero auto-signoff, zero threshold lowering).

### Part B — M2 Feature Deliverables (`M2-01` .. `M2-10`)
- **`M2-01` Chapter 0 Foundation (12 Original Chapters)**: `fnd-ch1`..`fnd-ch12` (`sv-uvm-app/public/foundationChapters.json`) covering Semiconductor Introduction through Linux & EDA Fundamentals, with all 10 required pedagogical elements, 60 original balanced quizzes, and 11 executable SystemVerilog labs verified via `Icarus Verilog 12.0` (L3) and `pyslang 12.3.0` (L1).
- **`M2-02` Curriculum Graph (`287` Chapters)**: `sv-uvm-app/public/curriculumGraph.json` (`12 Foundation + 147 SV + 117 UVM + 11 SoC`) with deterministic 6-check integrity validator + 6 negative tests (`curriculum_graph.test.mjs`).
- **`M2-03` 24-Week Bootcamp**: `sv-uvm-app/src/data/bootcampPlan.js` mapping all 24 weeks to real verified chapter IDs with objectives, required/optional chapters, hours, practical assignments, assessments, completion criteria, and review advice.
- **`M2-04` 4 Switchable Learning Paths**: `sv-uvm-app/src/data/learningPaths.js` (`Digital Design Foundation`, `Verification Engineer Bootcamp`, `Advanced SoC Verification`, `DV Interview Preparation`) with 100% progress preservation across switches.
- **`M2-05` Original 20-Question Entry Diagnostic (`/diagnostic`)**: `diagnosticBank.js` + `diagnosticEngine.js` + `DiagnosticPage.jsx` covering 10 domains × 2 original questions (zero reuse of unimproved non-core quizzes), deterministic rules `R-DIAG-01..05`.
- **`M2-06` Learning Dashboard (`/dashboard`)**: `LearningDashboardPage.jsx` enforcing strict 4-layer separation (`Reading Progress`, `Quiz Performance`, `Practical Evidence`, `Engineering Competency`) — reading alone NEVER inflates Engineering Competency.
- **`M2-07` Deterministic Offline Recommendation Engine**: `recommendationEngine.js` (`R-REC-01..06`), 100% offline, explainable rule trace, zero external LLM APIs.
- **`M2-08` Non-Core Quiz Quality Improvement**: Hand-curate 439 original non-core SV/UVM unique-longest questions (zero `-cv-` chapters touched, zero filler) to achieve Full 1,470 `Unique Longest <= 60%`, `Expected Longest Guess <= 65%`, Core `<= 35%`, `0` leaks, `0` duplicates.
- **`M2-09` Backward Compatibility & Schema v2 Migration/Backup/Recovery**: `learningProfileStorage.js` (`schemaVersion: 2`, idempotent v1→v2 migration with automatic pre-migration backup snapshot, corruption recovery, v1+v2 JSON export/import) without altering `soc_learning_progress_v1` or weakening `learning_progress.test.mjs`.
- **`M2-10` Mobile & Tablet UX Hardening**: CSS hardening & automated 6-viewport E2E verification across `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px` (`0` horizontal overflow, scrollable code/tables, unclipped charts, 44px touch targets).

---

## 2. Non-Negotiable Governance Rules (Part C)
1. Incremental extension only — zero architectural rewrite, zero modification of existing 275 chapter IDs, zero modification of `geminicli_dv_agent` (ADV 3.0).
2. Zero external paid services / zero external LLM APIs / zero runtime CDNs.
3. Comprehensive test coverage: Unit, Integration, E2E, Negative, Backward Compatibility, and Offline PWA tests.
4. Stop cleanly after M2 verification & review report; await explicit authorization before Push, Merge, Deploy, Version Bump, or M3.
