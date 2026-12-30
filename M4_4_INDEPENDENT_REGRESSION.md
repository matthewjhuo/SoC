# M4.4 Independent Regression Report (P0-01 & P0-05)

## 1. Honest Search Report for `M43-Review.mjs`
- **Searched Paths**:
  - `C:\Users\卓\Desktop\antigravity\SoC\M43-Review.mjs` (`Test-Path` -> `False`)
  - Recursive search `Get-ChildItem -Path . -Filter "*M43*" -Recurse` -> only `C:\Users\卓\Desktop\antigravity\SoC\M43_QUIZ_REVIEW.csv` found.
- **Honest Disclosure**: Because the external `M43-Review.mjs` file is not present in this local workspace, we did NOT fabricate or claim a reconstructed test is the original `M43-Review.mjs`. All existing M4.3 tests (`m4_3_independent_review.test.mjs`, 8/8 PASS) remain untouched, and a clearly labeled M4.4 closure suite (`sv-uvm-app/tests/m4_4_closure_regression.test.mjs`) was added permanently to CI Step 8 to lock down every P0-02..P1-03 fix.

## 2. Full Regression Summary
- `m4_4_closure_regression.test.mjs`: **PASSED**
- `m4_3_independent_review.test.mjs`: **8/8 PASSED** (untouched)
- `m4_2_closure_regression.test.mjs`, `m4_1_closure_regression.test.mjs`, `m4_1..m4_7`, `m3_2_1`: **PASSED**
- `verify-m4-projects.mjs` (Icarus + Verilator CI): **5/5 projects × 3 seeds = 15/15 Golden PASS + 25/25 Mutants (100%)**, including 8/8 SPI Matrix, 8/8 IRQ Collision Truth Table, and Wrong-Priority Mutant `SOC-M03`.
- Full Tier 1 (`npm test`, 13,774/13,774 data quality), Quiz Quality Strict Gate, Commercial Hygiene (0 violations), Core E2E (26/26), Real Runner E2E (**24/24** including real Export/Import `RR-24`), Build, Integrity, Bundle Size, and Non-Deploy CI: **PASSED**.
