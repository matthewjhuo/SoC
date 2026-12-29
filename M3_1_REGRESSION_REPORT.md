# M3.1 Regression Report (`M3_1_REGRESSION_REPORT.md`)

> **Milestone**: M3.1 — Verification Assessment & Evidence Integrity  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8.1-verification-assessment`  
> **Baseline Commit**: `d1b2b3ba62e6b1bb33ec03e108edb9611da52bae`

---

## 1. Automated Regression Summary

| Category | Test Suite / Script | Scope | Result |
| :--- | :--- | :--- | :---: |
| **M3.1 Assessment & Mutation** | `sv-uvm-app/tests/m3_1_assessment_suite.test.mjs` | 4 Assessment Modes, Credit Protection Negative Tests, 12-Mutant Metadata, Golden-First & Anti-Inflation Guards, 15-Field Execution Manifest, Schema v5 Migration, Runner Isolation Metadata, 8-Dim DV Rubric (`Not Assessed`) | **PASS** |
| **12-Mutant FIFO Gate** | `scripts/verify-fifo-project.mjs --write-evidence` | Golden FIFO (`Icarus 12.0` + `Verilator 5.020` in CI: `10/10` scenarios, `205` sb checks, `621` assertions) + **12/12 Mutants (`MUT-01`..`MUT-12`) DETECTED (Mutation Score = 100%, 0 compile errors)** | **PASS** |
| **VCD Performance Benchmarks** | `scripts/benchmark-vcd-parser.mjs --write-evidence` | 8/8 cases (35 KB, 512 KB, 1 MB, 2 MB, Malformed, 256 signals, 50k timestamps, X/Z) | **PASS** |
| **Real Browser-to-Runner E2E** | `sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs` | 14/14 live Browser-to-Runner scenarios (zero mocks, clean process & workspace teardown) | **PASS (CI)** |
| **Core E2E + Playground UI** | `sv-uvm-app/tests_e2e/run-e2e.mjs` | 26/26 scenarios incl. offline PWA, 6 viewports, `/playground` Desktop + Mobile 375px | **PASS (CI)** |
| **M1–M3 Baseline Gates** | All 30 Tier 1 suites + Mandatory 22/22 Cross-Sim + Quiz Strict Gate + Bundle Size + Integrity + Artifact Manifest (10/10 required JSONs) | Zero regressions; `87/164` pending human sign-offs untouched | **PASS** |
