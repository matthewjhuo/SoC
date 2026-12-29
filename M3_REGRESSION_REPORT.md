# M3 Regression Report (`M3_REGRESSION_REPORT.md`)

> **Milestone**: M3 / v1.8 — Interactive Verification Playground  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8-verification-playground`  
> **Base Commit**: `65587dc79b1c84e4f6e38176a9fb7b5737ca608e`  
> **CI Validation Workflow**: `.github/workflows/ci-validation.yml` (Non-Deployment Engineering CI)

---

## 1. M3-00 Follow-up Verification Results

| Follow-up | Verification Gate | Result |
| :--- | :--- | :---: |
| **M3-00A (E2E Artifact)** | `run-e2e.mjs` writes non-hidden `docs/evidence/e2e-report.json`; `scripts/verify-ci-artifacts.mjs --write` validates all 8 required artifacts (exists, non-empty, valid JSON, required keys) before upload | **PASS** |
| **M3-00B (Mandatory 22/22 Cross-Sim)** | `verify-verilator-cross-sim.mjs` upgraded Phase 2 Foundation 11 labs to mandatory blocking gate (SoC 11 + Foundation 11 = **22/22 PASS** in CI) + `cross_sim_negative_gates.test.mjs` 5/5 negative cases PASS | **PASS** |
| **M3-00C (Project vs Knowledge Evidence)** | `protocolsMastered` & `examHistory` moved to Knowledge Evidence; `diagnostic_and_recommendation.test.mjs` NEG-B2 verifies `Project Evidence = 0`, `Engineering Competency <= 40%`, `Tier = Theoretical-Only` | **PASS** |

---

## 2. M3-01..M3-09 Automated Regression Summary

| Suite / Gate | Scope | Observed Result |
| :--- | :--- | :---: |
| **Tier 1 Suites (29 suites)** | All M1–M2.1 suites + `cross_sim_negative_gates.test.mjs` + `playground_suite.test.mjs` | **29 / 29 PASS** (`13,774/13,774` data quality assertions) |
| **M3-02/03/04/05/06/07 Suite** | Workspace, Adapters, Isolation Security, VCD Parser, Auto Grader Negative Tests, Schema v4 Migration | **PASS** |
| **M3-08 Synchronous FIFO Regression** | Golden RTL (`Icarus 12.0` + `Verilator 5.020`): `10/10` scenarios, `205` scoreboard checks, `621` assertions, valid `sim.vcd`; **3/3 Buggy RTL Variants CAUGHT** | **PASS** |
| **Bundle Size & Lazy-Loading Gate** | `verify-bundle-size.mjs` on Vite Node 22 build: `entryRaw = 535,962 B`, `entryGzip = 179,479 B`, **`hasCodeMirrorInEntry = false`**, lazy `VerificationPlaygroundPage` = `114,598 B` gzip | **PASS** |
| **Real-Browser E2E (`run-e2e.mjs`)** | All M1–M2.1 E2E cases + `E2E-17` (`/playground` Desktop 1440px + CodeMirror 6 + Read-Only Demo `NOT_RUN` + Mobile 375px `0` overflow) | **PASS** |
| **Commercial Hygiene & Clean-Room** | `audit-repo-hygiene.mjs` (`0` violations) + `commercial_bundle.test.mjs` (`0` reference PDFs/books) | **PASS** |
| **Human Sign-Off Governance** | `77/164` approved, `87` pending — untouched | **PRESERVED** |
