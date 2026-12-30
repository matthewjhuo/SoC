# M4.4 Real Export / Import Verification Report (P0-04)

## 1. Product UI Controls (`sv-uvm-app/src/pages/PortfolioPage.jsx`)
- Added official **匯出學習檔案備份** (`[data-testid="portfolio-export-profile-btn"]` -> `exportUnifiedProgressJson`) and **匯入學習檔案備份** (`[data-testid="portfolio-import-profile-input"]` -> `importUnifiedProgressJson`).

## 2. Real Browser-to-Runner E2E (`RR-24` in `tests_e2e/run-real-runner-e2e.mjs`)
Removed all `localStorage.getItem/removeItem/setItem` shortcuts. `RR-24` now executes:
1. Submit independent `tb_credit_arbiter` in `/portfolio` UI.
2. Execute Golden DUT + 4 real Mutants via unified `LocalSimulationAdapter` (`127.0.0.1:4179`).
3. Verify `Mutation Score=100%`, `deliverables.testbench === true`, `reviewStatus === 'PENDING_REVIEW'`, and `debugging.score === null` (`Not Assessed`).
4. Click `[data-testid="portfolio-export-profile-btn"]` to run official `exportUnifiedProgressJson`.
5. Wipe to a completely clean browser profile (`localStorage.clear()`) and navigate fresh (`NOT_VERIFIED`).
6. Dispatch real `File` import into `[data-testid="portfolio-import-profile-input"]` (`importUnifiedProgressJson`).
7. Reload `/portfolio` and verify exact field equality of `dutId`, `runId`, `submittedTbHash`, `mutationReport.mutationScore`, `creditGranted`, and `reviewStatus === 'PENDING_REVIEW'`.

## 3. Function-Level Positive & Negative Tests (`m4_4_closure_regression.test.mjs`)
- Verified `exportUnifiedProgressJson` -> `importUnifiedProgressJson` -> `createLearningBackup` -> `restoreLearningBackup` round-trip.
- Verified tampered/contradictory imported JSON (`dutId: 'wrong-dut'`, `requiredMutantCount: 1`, forged `APPROVED`) is strictly rejected by `isVerifiedFinalAssessment`, `computeFourteenDimensionCompetency` (`level < 5`), and `evaluateWeeklyQualification` (`W24 === false`).
