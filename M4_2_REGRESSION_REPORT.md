# M4.2 Independent Regression Report (P0-09)

- **External Script Check**: `M41-Review.mjs` not present in workspace (`False`); equivalent Before FAIL & After PASS independent regression reconstructed in `sv-uvm-app/tests/m4_2_closure_regression.test.mjs` and wired into `.github/workflows/ci-validation.yml` Step 8.
- **Verified Suites**:
  - `m4_2_closure_regression.test.mjs` (P0-01..P0-08 positive & negative regression, including live Final Assessment Runner Golden + 4/4 mutants & all 6 projects canonical qualification): **PASSED**
  - `m4_1_closure_regression.test.mjs` (10 Level/Competency neg, Bootcamp neg, 0 template leakage, 5×4=20 runner runs, Portfolio traceability): **PASSED**
  - `m4_1_assessment_integrity.test.mjs` .. `m4_7_competency_portfolio.test.mjs`: **PASSED**
  - `verify-m4-projects.mjs` (5 projects × 3 seeds = 15/15 Golden PASS + 25/25 Mutants = 100%, including upgraded real APB4 + UART/SPI Mini SoC; Icarus + Verilator in CI): **PASSED**
  - Full Tier 1 (`npm test`, 13,774/13,774 data quality assertions, `independent_labs_data`, `data_verify`, `m3_2_1_integrity_fix`): **PASSED**
  - Quiz Quality Strict Gate (`audit-quiz-quality.mjs --strict`, `detectTemplateLeakage` = 0, `auditQuizSemanticIntegrity` = 0): **PASSED**
  - Commercial Repo Hygiene (`audit-repo-hygiene.mjs`, 0 violations): **PASSED**
  - Non-deployment GitHub Actions CI (`ci-validation.yml`): Verified 19/19 steps green (including Node 22 build, bundle budget, Verilator cross-sim L4, Core E2E, Real Runner E2E, Release Qualification, Artifact Manifest, and non-deploy Pages dry-run).
