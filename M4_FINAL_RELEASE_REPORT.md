# M4 Final Release Report — Web Release Closure

- **Repository**: `matthewjhuo/SoC`
- **Branch**: `feature/m4-learning-quality` (`main` untouched; PR #2 `OPEN` / `MERGEABLE`, 0 conflicts)
- **Previous Approved Baseline**: `816c169841a4467775d81726d6ebf2f5cc197481` (external `M44-Review.mjs` **7/7 PASS**, `M43-Review.mjs` **9/9 PASS**, `M42-Review.mjs` **8/8 PASS**)
- **Release Freeze Status**: **MAINTAINED** — zero new features, zero M5 work, zero version bump, zero auto-merge/deploy.

## 1. Human Content Sign-Off Closure (PART A)
- Verified exact `contentSha256` match against `816c1698` for all 7 authorized chapters:
  - `sv-cv-71`: `064a2a3703e36eebbb500ee31544cdaa5cc9310ec45f87e0c1b4573578e714d1`
  - `sv-cv-98`: `e4968f7461cdeaa9dccc838924d08732de2761f747fb044607440ccbf45e6aa4`
  - `sv-cv-105`: `a76b87e963eabb38f090881d00d735a691abd90af85f5b2f7b404f4e8db8b544`
  - `sv-cv-127`: `56e45c5c56fb641af13880aa3ee0ecfa80aed017f0952e3eb39ba4d935a71578`
  - `sv-cv-124`: `befd53f7a534ab92ffbf6261b0c9f455bf39107a4ddaf3c3111eb21e5cbcb9c0`
  - `uvm-cv-104`: `9a98bab65645c74a50350ce95efcb97075668171a454199955681cd5fb81c49c`
  - `uvm-cv-80`: `28835ef672a06e87440964ae779529531b0f6c7b61c01d7ff037067bec820f9c`
- Applied authorized human sign-off via `sv-uvm-app/scripts/review-chapter.mjs --signoff` (`Reviewer: Matthew Jhuo`, `Date: 2026-12-30`), preserving all 157 existing approvals.
- Result: **164/164 approved, 0 pending, 0 stale hashes, 0 overlap pending**; `npm run release:content-check` **PASS**.

## 2. Release Qualification Fix (PART B)
- Fixed `scripts/release-qualification.mjs` to read `verilatorEvidence.summary.totalPassed` and `verilatorEvidence.summary.totalTargets` (accurately reporting **22/22 L4** without hardcoding).
- Separated `PENDING_HUMAN_SIGNOFF` from true `STALE_EVIDENCE` in Tier 1 status reporting.
- Enabled `--require-candidate` enforcement in `.github/workflows/ci-validation.yml` Step 15a so CI strictly asserts `COMMERCIAL RELEASE CANDIDATE` (Tiers 1–3 PASSED, Tiers 4–5 `NOT_EXECUTED`).

## 3. Verification Summary (PART C & D)
- **Tier 1**: All 46+ unit, negative, integrity, curriculum (13,774/13,774 data quality), quiz strict gate, and rights clearance checks **PASSED**.
- **Tier 2**: Real-browser Core E2E (**26/26**) + Real Browser-to-Runner E2E (**24/24**, including official Export/Import `RR-24`) **PASSED**.
- **Tier 3**: Commercial clean-room hygiene (0 violations), bundle allowlist, Verilator Cross-Sim (**22/22 L4**), M4 Projects (5 projects × 3 seeds = 15/15 Golden + 25/25 Mutants, 8/8 SPI Matrix, actual DUT-sampled `irq_cov_bitmap == 8'hFF` on Icarus & Verilator), Production Build, GitHub Pages dry-run (`VITE_BASE_PATH=/SoC/`), Bundle Budget, and Artifact Manifest **PASSED**.
- **Tier 4 / Tier 5**: Strictly **`NOT_EXECUTED`** (honestly reported).
