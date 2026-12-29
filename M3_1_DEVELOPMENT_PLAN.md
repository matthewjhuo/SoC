# M3.1 Development Plan (`M3_1_DEVELOPMENT_PLAN.md`)

> **Milestone**: M3.1 — Verification Assessment & Evidence Integrity  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8.1-verification-assessment` (branched from M3 baseline `d1b2b3ba62e6b1bb33ec03e108edb9611da52bae`)  
> **Governance Posture**: No push to `main`, no merge, no deployment, no version bump, no synthetic sign-off on 87 pending chapters, no paid cloud resources, no public Remote Runner, no ADV modification, no entry into M4.

---

## 1. Workstreams (M3.1-01 .. M3.1-10)

| ID | Scope | Key Implementation Files |
| :---: | :--- | :--- |
| **M3.1-01** | 4 Separated Assessment Modes (`demonstration`, `guided-lab`, `rtl-challenge`, `verification-challenge`) | `sv-uvm-app/src/data/fifoPlaygroundProject.js`, `sv-uvm-app/src/pages/VerificationPlaygroundPage.jsx` |
| **M3.1-02** | Student Achievement Credit Protection (blocks unmodified Golden RTL, Reference Solution, Compile-Only, Demo `NOT_RUN`, `FAIL`) | `sv-uvm-app/src/utils/dvCompetencyRubric.js`, `sv-uvm-app/src/utils/learningProfileStorage.js` |
| **M3.1-03** | Dual-Direction Auto Grading (RTL Challenge + Verification Challenge without replacing student TB) | `scripts/lib/mutationEngine.mjs`, `scripts/local-sim-runner.mjs` |
| **M3.1-04** | 12-Mutant FIFO Mutation Testing Engine (`MUT-01`..`MUT-12`, anti-inflation guards, full metrics) | `sv-uvm-app/src/data/fifoMutants.js`, `scripts/lib/mutationEngine.mjs`, `scripts/verify-fifo-project.mjs` |
| **M3.1-05** | Execution Evidence Integrity (15-field manifest, submitted vs executed hashes) & Schema v5 Migration | `scripts/local-sim-runner.mjs`, `sv-uvm-app/src/utils/simulationAdapter.js`, `sv-uvm-app/src/utils/learningProfileStorage.js` |
| **M3.1-06** | Real Browser-to-Runner E2E (14 live scenarios, zero mocks, clean teardown) | `sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs`, `.github/workflows/ci-validation.yml` |
| **M3.1-07** | Local Runner Isolation Hardening (concurrency/queue/request caps, process-tree kill, honest 3-layer classification) | `scripts/local-sim-runner.mjs` |
| **M3.1-08** | 8-Dimension DV Competency Rubric (`Not Assessed` guard for unsupported tools) | `sv-uvm-app/src/utils/dvCompetencyRubric.js`, `sv-uvm-app/src/utils/recommendationEngine.js` |
| **M3.1-09** | Web Worker Async VCD Parsing + 8-Case Performance & Memory Benchmarks | `sv-uvm-app/src/workers/vcdParser.worker.js`, `sv-uvm-app/src/components/WaveformViewer.jsx`, `scripts/benchmark-vcd-parser.mjs` |
| **M3.1-10** | M3.1 Regression Suite & 9 Technical Deliverables | `sv-uvm-app/tests/m3_1_assessment_suite.test.mjs`, 9 root specs/reports |
