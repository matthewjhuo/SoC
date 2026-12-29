# M2.1 Technical Review & Closure Report (`M2_1_TECHNICAL_REVIEW.md`)

> **Milestone**: M2.1 — CI Stabilization & Learning Evidence Correction  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.7-learning-intelligence`  
> **Governance Posture**: No merge to `main`, no deployment, no version bump, no synthetic human sign-off, no entry into M3.

---

## 1. Workstream Completion Matrix

| ID | Requirement | Status | Primary Artifacts / Code Changes |
| :---: | :--- | :---: | :--- |
| **P0-01** | Cross-Platform Evidence Hash (`schemaVersion = 2`, `.gitattributes`, LF text + raw binary, 8+ positive/negative tests) | **CLOSED** | `.gitattributes`, `scripts/lib/sourceHash.mjs`, `scripts/verify-sv-pyslang.py`, `sv-uvm-app/scripts/audit-code-blocks.mjs`, `sv-uvm-app/tests/source_hash_governance.test.mjs`, `CROSS_PLATFORM_HASH_SPEC.md` |
| **P0-02** | GitHub Actions 16-Step Dependency Order & Pinned Tool Versions | **CLOSED** | `.github/workflows/ci-validation.yml` (`ubuntu-24.04`, Node `22.14.0`, Python `3.12`, `pyslang==12.3.0`, `iverilog` + `verilator` + `build-essential` before tests, fail-closed version gate, `ci-runner-env.json`), `CI_ROOT_CAUSE_ANALYSIS.md` |
| **P0-03** | Real Verilator Binary Cross-Simulation (L4) | **CLOSED** | `scripts/verify-verilator-cross-sim.mjs` (Phase 1: 11/11 SoC labs PASS & matched Icarus → **L4**; Phase 2: 11/11 Foundation SV labs PASS & matched Icarus), `SIMULATOR_COMPATIBILITY_MATRIX.md` |
| **P1-01** | 5-Dimension Learning Evidence Model & Strict Textbook/Student Separation | **CLOSED** | `sv-uvm-app/src/utils/recommendationEngine.js` (v2.0.0), `sv-uvm-app/src/utils/learningProfileStorage.js` (Schema v3 migration), `sv-uvm-app/src/pages/LearningDashboardPage.jsx`, negative test (`100% Reading + 100% Quiz + Zero Lab Execution => Lab Execution = 0`), `LEARNING_EVIDENCE_SPEC.md` |
| **P1-02** | Dual-Track 24-Week Bootcamp Workload (`169h` Standard / `350h` Professional) | **CLOSED** | `sv-uvm-app/src/data/bootcampPlan.js` (48 itemized deliverables across 6 categories: `+57h available` backed by verified routes + `+124h planned` explicitly marked `Planned`), `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs` |
| **P1-03** | Evidence Provenance Governance & Programmatic Platform Metrics | **CLOSED** | `scripts/lib/evidenceProvenance.mjs`, `scripts/compute-platform-metrics.mjs`, CI Artifact `ci-validation-evidence-52535557390`, `source_hash_governance.test.mjs` Cases 9–10 |

---

## 2. CI Evidence Verification Summary

- **Verified Green Workflow Run**: [`52535557390`](https://github.com/matthewjhuo/SoC/actions/runs/52535557390) (Job `162539810632`, Commit `6f7853a72a04a785ffe02843c1b0f46db636c5be`)
- **Result**: **16 / 16 Steps PASS** (`3m22s`), Artifact `ci-validation-evidence-52535557390` uploaded.
- **L0–L5 Qualification Snapshot (CI Run `52535557390`, 289 legacy chapter blocks + 1 standalone project)**:
  - **L4** (`L4-cross-simulator-verified`): **11** (all 11 SoC primary labs passing both Icarus 12.0 & Verilator 5.020 binary simulation with matching `PASS:` output; additionally **11 / 11** Foundation SV labs verified dual-simulator PASS in `verilator-cross-sim-evidence.json`)
  - **L3** (`L3-simulation-verified`): **41** legacy SV chapter labs + **1** standalone APB-SPI project RTL
  - **L1** (`L1-syntax-checked`): **223** full-SV / UVM primary labs (verified by `pyslang 12.3.0`)
  - **L0** (`L0-unverified-reference`): **14** (3 DPI-C companion C files + 11 non-standalone supplementary snippets)
  - **L5** (`L5-human-signed-off`): **0** (untouched)

---

## 3. Remaining Issues & Known Limitations

1. **Human Content Sign-Off (87 / 164 chapters pending)**: Intentionally untouched in M2.1; commercial release qualification remains fail-closed until manual engineering review completes.
2. **Full-SV / UVM Runtime Simulation (223 chapters)**: Remain `L1-syntax-checked` (`Icarus = UNSUPPORTED`); full UVM runtime simulation requires commercial EDA or future Verilator UVM support.
3. **Standalone APB-SPI Verilator Cross-Simulation**: Currently `L3` (Icarus 12.0 + pyslang 12.3.0); adding APB-SPI RTL/TB to `verify-verilator-cross-sim.mjs` is a candidate follow-up in M3.
4. **Professional Track Planned Labs (`124 / 181` extension hours)**: Explicitly marked `Planned` in UI and data until interactive labs/exercises are implemented in future milestones.
5. **GitHub Actions Node 20 Deprecation Warning**: `actions/checkout@v4`, `setup-node@v4`, `setup-python@v5`, `upload-artifact@v4` emit a non-blocking platform annotation (forced onto Node 24 by GitHub runner). Upgrading action majors can be scheduled in a future CI maintenance pass.

---

## 4. Merge Readiness Assessment

- **CI Gate Status**: **GREEN** (pending final docs-only commit CI confirmation).
- **Governance & Red-Line Compliance**: **PASS** (zero quality gate reductions, zero synthetic lab evidence, zero modified human sign-off, zero deployment or version bump).
- **Merge Readiness**: **READY FOR TECHNICAL REVIEW** (awaiting reviewer authorization before any merge to `main` or transition to M3).
