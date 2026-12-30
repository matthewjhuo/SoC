# M4.4.1 Evidence Regression Report (P0-01, P0-02, P0-03)

## 1. Honest Search Disclosure for `M44-Review.mjs`
- **Searched Paths**: `C:\Users\卓\Desktop\antigravity\SoC\M44-Review.mjs` (`False`) and recursive `*M44*` (only `M44_QUIZ_REVIEW.csv` present).
- **Disclosure**: Original external `M44-Review.mjs` is not in this local workspace. We did NOT fabricate or claim a self-written test is the original `M44-Review.mjs`; instead we added `sv-uvm-app/tests/m4_4_1_hotfix_regression.test.mjs` permanently to CI Step 8 using real `mutationEngine.mjs` outputs.

## 2. Spec Delta: Legacy M4.3 Fixture vs M4.4.1 Mandatory Binding
- **Legacy M4.3 Spec**: `reviewedRunId` and `reviewedTbHash` were checked only when present (`!== undefined`), allowing legacy fixtures without those two fields to pass.
- **M4.4.1 Mandatory Spec**: `reviewedRunId` and `reviewedTbHash` are now strictly mandatory; any record missing them is classified `LEGACY_UNBOUND` and rejected by `isVerifiedFinalAssessment()`.
- **Updated CI Fixture**: `m4_3_independent_review.test.mjs` (`M43-04`) positive fixture updated with `reviewedRunId` & `reviewedTbHash` to reflect the stricter M4.4.1 standard (never lowering production rules to keep old fixtures green); `m4_4_1_hotfix_regression.test.mjs` explicitly tests BOTH the new bound positive fixture (`APPROVED_BOUND` -> `true`) AND the legacy unbound fixture (`LEGACY_UNBOUND` -> `false`).

## 3. Verified Regression Suites
- `m4_4_1_hotfix_regression.test.mjs` (real `mutationEngine.mjs` outcomes, 9 rejected classifications, Export/Import + Backup/Restore + Reload + Competency Matrix + W24, mandatory binding + `LEGACY_UNBOUND`): **PASSED**
- `m4_4_closure_regression.test.mjs`, `m4_3_independent_review.test.mjs` (8/8), `m4_2`, `m4_1`, `m4_1..m4_7`, `m3_2_1`, full Tier 1 (`npm test`, 13,774/13,774 data quality), Quiz Quality, Hygiene, Core E2E (26/26), Real Runner E2E (24/24), Cross-Sim (22/22), M4 Projects (15/15 Golden + 25/25 Mutants on Icarus + Verilator), Build, Integrity, Bundle Budget: **PASSED**
