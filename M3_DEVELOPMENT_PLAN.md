# M3 / v1.8 Development Plan (`M3_DEVELOPMENT_PLAN.md`)

> **Milestone**: M3 / v1.8 — Interactive Verification Playground  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.8-verification-playground` (branched from M2.1 verified Commit `65587dc79b1c84e4f6e38176a9fb7b5737ca608e`)  
> **Governance Posture**: No push to `main`, no merge, no production deployment, no version bump, no synthetic human sign-off, no public remote execution service, no paid cloud resources, no entry into M4.

---

## 1. Execution Sequence & Milestones

| Phase | Scope | Key Deliverables |
| :---: | :--- | :--- |
| **M3-00** | M2.1 Technical Review Follow-up (Mandatory Pre-Work) | A: Non-hidden `docs/evidence/e2e-report.json` + Required Artifact Manifest (`scripts/verify-ci-artifacts.mjs`); B: Mandatory 22/22 Cross-Sim (`SoC 11 + Foundation 11`) + 5 negative tests; C: Move `protocolsMastered` & `examHistory` to Knowledge Evidence, strictly isolate Project Evidence + negative test |
| **M3-01** | Interactive Verification Playground (`/playground`) | Integrated Desktop/Tablet/Mobile UI: Spec Panel, File Explorer, RTL/TB Editor, Compile/Run/Stop/Reset, Console, Test Results, Waveform Viewer, Evidence Summary |
| **M3-02** | Code Editor Selection & Lazy Integration | Technical comparison (CodeMirror 6 vs Monaco) → CodeMirror 6 lazy-loaded exclusively on `/playground` (0 bytes on Home) |
| **M3-03** | Unified Simulation Adapter | `LocalSimulationAdapter`, `RemoteSimulationAdapter` (blocked/unconfigured), `ReadOnlyDemoAdapter` (`NOT_RUN`, never fakes `PASS`), 11 required run evidence fields |
| **M3-04** | Isolated Local Simulation Execution Service | Loopback-only (`127.0.0.1:4179`) Node runner supporting Icarus Verilog & Verilator with workspace isolation, static sanitizer, zero shell execution, timeouts, output/VCD caps |
| **M3-05** | VCD Waveform Viewer MVP | Real IEEE 1364 VCD parser + interactive SVG waveform viewer (Signal Tree, Zoom, Cursor, Hex/Dec/Bin, X/Z, Clock Edge & Failure Timestamp Navigation, Export VCD) |
| **M3-06** | Deterministic Auto Grader | Independent reference TB & scoreboard grading, 7-state taxonomy (`PASS`/`FAIL`/`COMPILE_ERROR`/`TIMEOUT`/`UNSUPPORTED`/`BLOCKED`/`NOT_RUN`), never trusts student `PASS` string alone |
| **M3-07** | Student Evidence Integration (Schema v4) | 4 provenance tiers (`Self-Reported`, `Local Simulation Verified`, `Remote Simulation Verified`, `Instructor Reviewed`) + non-destructive v1/v2/v3→v4 migration |
| **M3-08** | First Project: Synchronous FIFO Verification | Complete spec, Golden RTL, Starter TB, Independent Reference Grader TB, 10 mandatory scenarios, coverage plan, 3 reproducible Buggy RTL variants |
| **M3-09** | Regression & Release Governance | Preserve all M1–M2.1 gates + 22 mandatory Cross-Sim + 87 pending human sign-offs + new Playground, Isolation, VCD, Auto Grader, FIFO, Bundle Size & E2E gates |
