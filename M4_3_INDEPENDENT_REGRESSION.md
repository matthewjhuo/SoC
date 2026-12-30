# M4.3 Independent Regression Report (P0-01)

- **Workspace Check**: `M42-Review.mjs` not present in workspace (`False`); reconstructed exact 8-check independent review suite in `sv-uvm-app/tests/m4_3_independent_review.test.mjs` and permanently added to `.github/workflows/ci-validation.yml` Step 8.
- **Before (at baseline `340c6813`, 0 modifications)**: **3 PASS / 5 FAIL**
  - `FAIL [M43-01]` Quiz semantic alignment (`sv-cv-98 Q1` had `$countones`, `sv-cv-105 Q1` had `mat[i, j]`, `uvm-cv-80 Q1` had `uvm_task_phase`)
  - `FAIL [M43-02]` `PortfolioPage.jsx` hardcoded port `4177` and called `fetch()` directly
  - `FAIL [M43-03]` `isVerifiedCreditedProject()` allowed missing `record.projectId`, skipped mode-aware hash equality, and fell back to `score` when `mutationScore` was missing
  - `FAIL [M43-04]` `isVerifiedFinalAssessment()` accepted boolean-only payload without `simulationEvidence` or human review record
  - `FAIL [M43-05]` `PortfolioPage.jsx` copied single `mutScore` 4 times across distinct rubric criteria
  - `PASS [M43-06]` Canonical run score extraction (4/5=`80`, 9/12=`75`, missing=`null`)
  - `PASS [M43-07]` Fail-closed `recordStudentLabExecution`
  - `PASS [M43-08]` All 6 projects canonical `qualifySubmission()`
- **After (zero edits to test expectations)**: **8 PASS / 0 FAIL (8/8 PASS)**
