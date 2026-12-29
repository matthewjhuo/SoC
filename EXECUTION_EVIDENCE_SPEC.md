# Execution Evidence Integrity & Schema v5 Specification (`EXECUTION_EVIDENCE_SPEC.md`)

> **Implementations**: `scripts/local-sim-runner.mjs`, `sv-uvm-app/src/utils/simulationAdapter.js`, `sv-uvm-app/src/utils/learningProfileStorage.js` (`PROFILE_SCHEMA_VERSION = 5`)

---

## 1. Defect Corrected (M3 → M3.1-05)

In M3, `local-sim-runner.mjs` computed `testbenchHash` before injecting the trusted Reference Grader testbench, obscuring which testbench was actually compiled and simulated.

In M3.1-05, every execution record explicitly separates **submitted** artifacts from **actually executed** artifacts and hashes the complete compilation manifest.

---

## 2. Mandatory 15-Field Execution Evidence Manifest

| Field | Semantics |
| :--- | :--- |
| `submittedRtlHash` | Canonical LF SHA-256 of student-submitted `sync_fifo.sv` |
| `submittedTbHash` | Canonical LF SHA-256 of student-submitted `tb_sync_fifo.sv` |
| `executedRtlHash` | Canonical LF SHA-256 of RTL actually passed to the simulator |
| `executedTbHash` | Canonical LF SHA-256 of TB actually passed to the simulator (equals `referenceGraderHash` in `rtl-challenge`; equals `submittedTbHash` in `verification-challenge`) |
| `referenceGraderHash` | Canonical LF SHA-256 of `FIFO_REFERENCE_GRADER_TB` (`null` in `verification-challenge` & `demonstration`) |
| `workspaceManifestHash` | Sorted-key SHA-256 over `executionManifest` (every file actually compiled) |
| `assessmentMode` | `demonstration` \| `guided-lab` \| `rtl-challenge` \| `verification-challenge` |
| `graderVersion` | Deterministic grader/engine version (e.g., `2.0.0` or `2.0.0+mut-1.0.0`) |
| `simulationSeed` | Deterministic seed recorded for reproducibility |
| `compileOptions` | Exact CLI flags passed to `iverilog` / `verilator` |
| `simulatorVersion` | Exact simulator version banner |
| `runId` | Unique UUID v4 per execution |
| `timestamp` | ISO-8601 UTC timestamp |
| `exitCode` | Simulator exit code (`integer` or `null`) |
| `verificationStatus` | `PASS` \| `FAIL` \| `COMPILE_ERROR` \| `TIMEOUT` \| `UNSUPPORTED` \| `BLOCKED` \| `NOT_RUN` |

---

## 3. Schema v5 Storage & Backward Compatibility

- Supports non-destructive migration from `v1`, `v2`, `v3`, and `v4` → `v5` (`migratedFromV4At` recorded, automatic pre-migration backup snapshot created in `soc_learning_backup_v2`).
- Preserves all legacy chapters, quizzes, wrong-question bank, bookmarks, diagnostic results, bootcamp tracks, `labExecutions`, `projectEvidence`, and entitlements.
