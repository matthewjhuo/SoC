# M3 Technical Review & Handoff (`M3_TECHNICAL_REVIEW.md`)

> **Milestone**: M3 / v1.8 — Interactive Verification Playground  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8-verification-playground`  
> **Governance Compliance**: Zero push to `main`, zero merge, zero deployment, zero version bump, zero synthetic human sign-off, zero public execution deployment, zero paid cloud resources, zero ADV project modification, zero entry into M4.

---

## 1. Scope Completion Matrix

| Workstream | Status | Primary Code & Spec Artifacts |
| :---: | :---: | :--- |
| **M3-00A** | **CLOSED** | `sv-uvm-app/tests_e2e/run-e2e.mjs` (`docs/evidence/e2e-report.json`), `scripts/verify-ci-artifacts.mjs`, `.github/workflows/ci-validation.yml` |
| **M3-00B** | **CLOSED** | `scripts/verify-verilator-cross-sim.mjs` (22/22 mandatory), `sv-uvm-app/tests/cross_sim_negative_gates.test.mjs` (5/5 negative cases) |
| **M3-00C** | **CLOSED** | `sv-uvm-app/src/utils/recommendationEngine.js`, `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs` (NEG-B2), `STUDENT_EVIDENCE_SPEC.md` |
| **M3-01** | **CLOSED** | `sv-uvm-app/src/pages/VerificationPlaygroundPage.jsx`, `/playground` lazy route in `App.jsx` & `Sidebar.jsx`, `PLAYGROUND_ARCHITECTURE.md` |
| **M3-02** | **CLOSED** | `sv-uvm-app/src/components/SvCodeEditor.jsx` (CodeMirror 6, MIT, lazy-loaded, 0 bytes on Home), `sv-uvm-app/src/utils/playgroundWorkspace.js` |
| **M3-03** | **CLOSED** | `sv-uvm-app/src/utils/simulationAdapter.js` (Local / Remote / Demo, 11 evidence fields, zero fake PASS), `SIMULATION_ADAPTER_SPEC.md` |
| **M3-04** | **CLOSED** | `scripts/local-sim-runner.mjs` (127.0.0.1 loopback, `shell:false`, sanitizer, timeouts, caps), `SIMULATION_ISOLATION_SPEC.md` |
| **M3-05** | **CLOSED** | `sv-uvm-app/src/utils/vcdParser.js`, `sv-uvm-app/src/components/WaveformViewer.jsx`, `WAVEFORM_VIEWER_SPEC.md` |
| **M3-06** | **CLOSED** | `scripts/lib/autoGrader.mjs` (7-state taxonomy, independent reference TB, anti-spoofing), `AUTO_GRADING_SPEC.md` |
| **M3-07** | **CLOSED** | `sv-uvm-app/src/utils/learningProfileStorage.js` (Schema v4, 4 provenance tiers, non-destructive migration), `STUDENT_EVIDENCE_SPEC.md` |
| **M3-08** | **CLOSED** | `sv-uvm-app/src/data/fifoPlaygroundProject.js`, `scripts/verify-fifo-project.mjs` (Golden Icarus+Verilator PASS + 3/3 Buggy Mutants caught), `FIFO_DESIGN_SPEC.md`, `FIFO_VERIFICATION_PLAN.md` |
| **M3-09** | **CLOSED** | `sv-uvm-app/tests/playground_suite.test.mjs`, `scripts/verify-bundle-size.mjs`, `E2E-17`, `M3_REGRESSION_REPORT.md` |

---

## 2. Remaining Issues & Honest Limitations

1. **Remote Simulation Runner (`RemoteSimulationAdapter`)**: Intentionally returns `BLOCKED` (`NOT_DEPLOYED`) in M3 per governance authorization (no public execution API or paid cloud resources without separate approval).
2. **Local Verilator on Windows**: Verilator cross-simulation runs in Ubuntu 24.04 GitHub Actions (`Verilator 5.020`) and reports `BLOCKED` honestly on Windows hosts without Verilator/WSL.
3. **Large VCD (> 512 KB) Web Worker Offloading**: Evaluated in `WAVEFORM_VIEWER_SPEC.md`; current synchronous parser handles typical learning VCDs (35 KB) in `< 5 ms` with a `2 MB` safety cap; Web Worker streaming is planned for M4+ multi-megabyte SoC traces.
4. **Human Content Sign-Off (87 / 164 chapters pending)**: Preserved untouched; commercial release gate remains fail-closed.
5. **GitHub Actions Node 20 Deprecation Warning**: Non-blocking runner annotation on `@v4`/`@v5` actions.

---

## 3. Release Readiness

- **Engineering CI**: Full non-deployment pipeline verified on `feature/v1.8-verification-playground`.
- **Commercial Release**: Remains gated on pending human content sign-off (Tier 3) and physical device / StoreKit / Play Billing QA (Tier 4/5).
- **Status**: **READY FOR M3 TECHNICAL REVIEW** (stopped; awaiting reviewer authorization before any merge or M4 work).
