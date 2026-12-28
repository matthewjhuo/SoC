# Regression Summary — M1.5 Verification Closure (`feature/v1.6-content-quality`)

> **Branch**: `feature/v1.6-content-quality` (base commit `ca8a0456`, official release version unchanged at `1.5.0-rc.1`)  
> **Executed Date**: `2026-12-28`  
> **Evidence Governance**: Every PASS/FAIL/BLOCKED/NOT_RUN entry below reflects an actual command run in this workspace with zero threshold lowering, zero auto-signoff, and zero silent promotion across verification tiers.

---

## 1. Executive Summary Matrix

| Verification Category | Passed | Failed (Unexpected) | Expected Fail-Closed Block | Blocked (Missing Tool) | Not Run (Remote CI / Device) | Overall Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Tier 1 — Deterministic Unit & Governance Tests (23 scripts)** | **22** | **0** | **1** (`release_qualification.test.mjs`) | 0 | 0 | **PASS (with expected human-signoff block)** |
| **Tier 1 — Quiz Quality Strict Gate & Data Quality** | **2** | **0** | 0 | 0 | 0 | **PASS** |
| **Tier 1 — Commercial Rights Sign-off Gate (`release:content-check`)** | 0 | **0** | **1** (`87/164 pending-human-signoff`) | 0 | 0 | **BLOCKED BY HUMAN SIGNOFF (Expected)** |
| **M1.5-01 — Node 22 LTS Production Build & `dist/` Integrity** | **2** | **0** | 0 | 0 | 0 | **PASS** |
| **M1.5-02 — Real-Browser E2E Suite (Chrome Headless CDP)** | **21 / 21** | **0** | 0 | 0 | 0 | **PASS** *(CDP driver; npm `playwright` not installed)* |
| **M1.5-03 — `pyslang 12.3.0` IEEE 1800 / 1800.2 L1 Gate** | **275 + 1 RTL** | **0** | 0 | 0 | 0 | **PASS (L1 Syntax/Elaboration ONLY)** |
| **M1.5-03 — `Icarus Verilog 12.0` L3 Simulation (`52` labs + `apb_spi`)** | **53 / 53** | **0** | 0 | 0 | 0 | **PASS (L3 Single-Simulator)** *(223 labs `UNSUPPORTED`)* |
| **M1.5-03 — `Verilator` Cross-Simulator L4 Gate** | 0 | 0 | 0 | **1** | **1** (GitHub Actions) | **BLOCKED (Local) / NOT_RUN (CI)** |
| **M1.5-07 — CI Negative Gate Tests (`NEG-01..NEG-10`)** | **10 / 10** | **0** | 0 | 0 | 0 | **PASS** |
| **Tier 3 — Commercial Hygiene & Bundle Isolation** | **2** | **0** | 0 | 0 | 0 | **PASS (`0` hygiene violations)** |
| **Tier 4–5 — Physical iOS/Android Device QA & Store Submission** | 0 | 0 | 0 | 0 | **2** | **NOT_RUN** |

---

## 2. M1.5-01 Production Build & Asset Integrity (Node.js `v22.14.0` LTS)

| Check | Tool & Version | Command | Exit Code | Actual Result |
| :--- | :--- | :--- | :---: | :--- |
| Node Version Guard | `Node.js v22.14.0` LTS | `node sv-uvm-app/scripts/check-build-node.mjs` (via `npm run build` prebuild) | `0` | Passed without lowering `.nvmrc` / `check-build-node.mjs` Node 22 LTS requirement |
| Vite + React + PWA Production Build | `Vite 6.4.6` / `React 19.1.0` | `npm run build` (in `sv-uvm-app/`) | `0` | `1719 modules transformed` in `17.25s`; `PWA: 264 local files prepared for offline use (base: /)` |
| Build & Repository Integrity | `Node.js v22.14.0` | `node scripts/verify-integrity.mjs sv-uvm-app/dist` | `0` | `266` dist files, `264` precache URLs, `0` JSON/JS/HTML parse errors, `errors: []` |
| Static Assets, Mermaid & Capacitor | File inspection | Verified `dist/manifest.webmanifest`, `dist/sw.js`, `dist/vendor/mermaid/*`, `dist/{sv,uvm,soc}Chapters.json`, `sv-uvm-app/capacitor.config.json` (`webDir: "dist"`) | `0` | All 3 curriculum JSONs, offline Mermaid vendor chunks, PWA Service Worker, and Capacitor `webDir` verified compatible |

> **Clean-room build note**: Local dev workspace includes `mx25l1605-spi-flash/`, causing `dist/assets/mx25L1605-*.js` to bundle locally; `scripts/export-commercial-bundle.mjs` strictly excludes `mx25l1605-spi-flash/` so commercial clean-room exports never ship third-party flash models.

---

## 3. M1.5-02 Real-Browser E2E Regression (`21 / 21 PASS`)

> **Tooling Transparency Note**: Executed using the repository's native zero-dependency Chrome DevTools Protocol (CDP) runner (`sv-uvm-app/tests_e2e/run-e2e.mjs` + `cdp-driver.mjs`) driving real headless **`Chrome/159.0.8154.113`** on **`Node.js v22.14.0`**. The external npm `playwright` package is not installed in this offline workspace; all 14 M1.5-02 functional areas were executed against live Vite dev server AND live production `dist/` static server with real Service Worker offline emulation (`Network.emulateNetworkConditions({ offline: true })`).

| Case ID | Covered M1.5-02 Area | Result | Screenshot / Evidence |
| :---: | :--- | :---: | :--- |
| `E2E-01` | Home Page (275 chapters, 0 errors) | **PASS** | `docs/evidence/m1_5-screenshots/e2e-home-desktop.png` |
| `E2E-02` | SV / UVM / SoC Free Chapters + Mermaid SVG | **PASS** | Rendered live SVG & code block |
| `E2E-03` | Free / Pro Entitlements (Pro chapter PaywallBanner) | **PASS** | Confirmed preview lock + paywall |
| `E2E-04` | `/pro` Upgrade Preview Unlock & Restore Free | **PASS** | Confirmed unlock + clean restore |
| `E2E-05` | Agentic DV Lab (`/agentic-dv-lab`) Stage 1 Free + Stage 2 Pro Gate | **PASS** | Confirmed grading + Pro gate |
| `E2E-06` | Waveform Lab (`/waveform-lab`) Bug Injection & SVA Violation | **PASS** | Confirmed live violation alert |
| `E2E-07` | Mock Exam (`/mock-exam`), RAL Lab (`/ral-lab`), Privacy (`/privacy`) | **PASS** | Confirmed rendering & gates |
| `E2E-08` | Dark / Light Theme Toggle & Persistence | **PASS** | `data-theme` persisted across reload |
| `E2E-09` | Mobile Responsive Layout (393×852, MobileTabBar, 0 horizontal overflow) | **PASS** | Confirmed `scrollWidth <= innerWidth` |
| `E2E-10` | DV Studio (`/dv-studio`: Event Queue, UVM Phase, Bug-Hunt) | **PASS** | Confirmed interactive tabs & gates |
| `E2E-11` | Command Palette (`⌘K`), Home Radar/Tracks, Chapter TOC & Resume | **PASS** | Confirmed navigation & persistence |
| `E2E-12` | IP Protocol Academy (`/ip-protocols`) + PCIe Mermaid + Paywall | **PASS** | Confirmed 5-step playbook & SVG |
| `E2E-13` | Silicon Calculators (`/dv-calculators`) & Daily Challenge (`/daily-challenge`) | **PASS** | Confirmed Free/Pro tabs & daily flow |
| `E2E-14` | Interview Bank (`/interview`) & Bilingual Glossary (`/glossary`) | **PASS** | Confirmed 6 domains & live search |
| `E2E-15` | vPlan & SVA Studio (`/vplan-studio`) | **PASS** | Confirmed Covergroup & SVA synthesizer |
| `E2E-16` | Zero Uncaught Page Errors or Console Errors across full suite | **PASS** | `0` page errors, `0` console errors |
| `E2E-17` | Quiz Submission & Scoring, Learning Progress Persistence & Wrong Question Bank (`/review`) | **PASS** | `e2e-quiz-scored-sv-ch1.png`, `e2e-wrong-question-bank.png` |
| `E2E-18` | CodeBlock Qualification Badges (`L3`, `L1`, `L0`) across SV, UVM, SoC | **PASS** | `e2e-codeblock-l3-sv-ch1.png`, `e2e-codeblock-l1-uvm-ch1.png` |
| `E2E-19` | SPI Project (`/soc-spi-project`) Fixed RTL (`PREADY`/`WAIT_CYCLES`/`PSLVERR`) | **PASS** | `e2e-spi-project-desktop.png` |
| `E2E-20` | Mobile Responsive (393×852) & Desktop Home Visual Evidence | **PASS** | `e2e-home-mobile-393x852.png`, `e2e-home-desktop.png` |
| `E2E-21` | Production `dist/` PWA Service Worker Registration & Real Offline Navigation | **PASS** | `e2e-pwa-offline-sv-ch1.png` |

---

## 4. Tier 1 Deterministic Unit, Simulation & Governance Test Log

All 23 scripts in `sv-uvm-app/package.json` `"test"` plus simulator/audit scripts were executed individually so no early failure masked downstream tests:

| Script | Exit Code | Status | Notes |
| :--- | :---: | :---: | :--- |
| `tests/learning_progress.test.mjs` | `0` | **PASS** | Backward-compatible `soc_learning_progress_v1` schema |
| `tests/dv_pro_tools.test.mjs` | `0` | **PASS** | Waveform, RAL, Mock Exam logic |
| `tests/entitlements.test.mjs` | `0` | **PASS** | Free/Pro boundary intact (`v1.6–v1.9` Decision 1) |
| `tests/native_billing_adapter.test.mjs` | `0` | **PASS** | Billing adapter bridge & restore flow |
| `tests/agentic_dv_lab.test.mjs` | `0` | **PASS** | ADV 3.0 4-stage interactive scenarios |
| `tests/dv_studio_and_analytics.test.mjs` | `0` | **PASS** | Event queue, UVM phase, analytics |
| `tests/ip_protocols.test.mjs` | `0` | **PASS** | 15 IP protocols + 30 quizzes |
| `tests/calculators_and_daily.test.mjs` | `0` | **PASS** | 5 calculators + daily challenge |
| `tests/interview_and_glossary.test.mjs` | `0` | **PASS** | 6 domains + 54 glossary terms |
| `tests/vplan_studio.test.mjs` | `0` | **PASS** | 6 vPlan blueprints + 6 SVA templates |
| `tests/store_readiness.test.mjs` | `0` | **PASS** | Store metadata & SKUs |
| `tests/content_warning.test.mjs` | `0` | **PASS** | `--warn-only` content gate |
| `tests/curriculum_provenance.test.mjs` | `0` | **PASS** | `0` overlaps, `0` stale hashes across 164 audited chapters |
| `tests/review_chapter.test.mjs` | `0` | **PASS** | Human review CLI workflow |
| `tests/code_blocks_audit.test.mjs` | `0` | **PASS** | `289` blocks (`L3=52, L1=223, L0=14, L4=0, L5=0`) + `apb_spi L3`, all 3 evidence files hash-fresh |
| `tests/ci_negative_gates.test.mjs` | `0` | **PASS** | **10 / 10** negative failure modes caught (`NEG-01..NEG-10`) |
| `tests/commercial_bundle.test.mjs` | `0` | **PASS** | Clean-room allowlist excludes all PDFs, reference books, `mx25l1605-spi-flash/` |
| `tests/repo_hygiene.test.mjs` | `0` | **PASS** | `0` hardcoded paths, `0` secrets, `0` runtime external CDNs |
| `tests/code_highlight.test.mjs` | `0` | **PASS** | PrismJS highlighter integrity |
| `tests/data_quality.test.mjs` | `0` | **PASS** | `13,774 / 13,774` checks passed including strict quiz quality gate |
| `tests/independent_labs_data.test.mjs` | `0` | **PASS** | 275 lab metadata sync verified |
| `../data_verify.test.mjs` | `0` | **PASS** | Full curriculum cross-consistency |
| `tests/release_qualification.test.mjs` | **`1`** | **EXPECTED BLOCK** | Intentionally fails closed because `87/164` `-cv-` chapters await human sign-off (`DEVELOPMENT BUILD`) |
| `npm run release:content-check` | **`1`** | **EXPECTED BLOCK** | Intentionally fails closed (`77/164 approved`, `87 pending-human-signoff`) |
| `scripts/audit-quiz-quality.mjs --strict` | `0` | **PASS** | Core 228 `Unique Longest = 27.19%` (`<= 35%`), `Expected Guess = 32.35%`, `Leaks = 0/1470`, `Dup = 0` |
| `scripts/verify-sv-pyslang.py --write-evidence` | `0` | **PASS (L1)** | `275/275` primary labs + `APB_SPI_RTL` (`pyslang 12.3.0`), hash-bound in `docs/evidence/pyslang-evidence.json` |
| `tests/independent_labs.test.mjs --write-evidence` | `0` | **PASS (L3)** | `52/52` Icarus labs PASS, `223` explicitly `UNSUPPORTED`, hash-bound in `docs/evidence/icarus-labs-evidence.json` |
| `tests/apb_spi_regression.test.mjs --write-evidence` | `0` | **PASS (L3)** | All 9 APB-SPI scenarios (`SPI-TC-01..09`, incl. `TT-01`, `TT-02`, `TT-06`) PASS, hash-bound in `docs/evidence/apb-spi-evidence.json` |
| `scripts/audit-repo-hygiene.mjs` | `0` | **PASS** | `0` violations across entire commercial allowlist (including all M1.5 deliverables) |

---

## 5. CI Negative Gate Verification (`M1.5-07` — `10 / 10 CAUGHT`)

Verified deterministically by `sv-uvm-app/tests/ci_negative_gates.test.mjs`:

1. **`NEG-01` Compilation Failure**: Invalid SV syntax rejected by both `iverilog -g2012` and `pyslang 12.3.0` (non-zero exit).
2. **`NEG-02` Simulation Failure**: Testbench `$fatal(1, "FAIL: ...")` caught with non-zero exit & rejected by `assertDeterministicSimPass`.
3. **`NEG-03` Timeout**: Infinite loop (`forever #10`) killed by runner timeout (`ETIMEDOUT` / `killed=true`).
4. **`NEG-04` Missing Expected Output**: Exit-0 simulation omitting `PASS:` throws `did not report required PASS: marker`.
5. **`NEG-05` `UVM_ERROR`**: Exit-0 log containing `UVM_ERROR` alongside fake `PASS:` throws `matched failure pattern`.
6. **`NEG-06` `UVM_FATAL`**: Exit-0 log containing `UVM_FATAL` alongside fake `PASS:` throws `matched failure pattern`.
7. **`NEG-07` Assertion Failure**: Exit-0 log containing `Assertion failed` alongside fake `PASS:` throws `matched failure pattern`.
8. **`NEG-08` Missing Tool**: Invoking nonexistent simulator returns `ENOENT` and maps strictly to **`BLOCKED`** (never `PASS`).
9. **`NEG-09` Unsupported Feature**: Running `iverilog -g2012` on `class`/`covergroup` fails compile and maps strictly to **`UNSUPPORTED`** (never `PASS`).
10. **`NEG-10` Stale Evidence**: Tampering `sourceHashes` in any evidence JSON is detected by `checkEvidenceFreshness()`, causing `buildCodeBlocksAudit()` to refuse L1/L3 promotion and downgrade affected blocks to `L0` with explicit `STALE EVIDENCE` warning.

---

## 6. Hash-Bound Evidence Inventory & Remote CI Status

| Evidence File | Bound Fields | Freshness | Remote GitHub Actions |
| :--- | :--- | :---: | :---: |
| `docs/evidence/pyslang-evidence.json` | `toolName`, `toolVersion`, `command`, `exitCode`, `timestamp`, `gitRevision`, `sourceHashes` (4 files) | **FRESH (`true`)** | **`NOT_RUN`** |
| `docs/evidence/icarus-labs-evidence.json` | `toolName`, `toolVersion`, `command`, `exitCode`, `timestamp`, `gitRevision`, `sourceHashes` (5 files) | **FRESH (`true`)** | **`NOT_RUN`** |
| `docs/evidence/apb-spi-evidence.json` | `toolName`, `toolVersion`, `command`, `exitCode`, `timestamp`, `gitRevision`, `sourceHashes` + `rtlSha256` | **FRESH (`true`)** | **`NOT_RUN`** |
| `docs/evidence/m1_5-screenshots/*.png` | 8 real headless Chrome screenshots from `E2E-17..E2E-21` | **CURRENT** | **`NOT_RUN`** |
| `.github/workflows/deploy-pages.yml` | Includes `npm test`, `audit-quiz-quality --strict`, `release:content-check`, `pyslang`, `iverilog`, `verilator`, `vite build` | Local edit only | **`NOT_RUN`** (branch not pushed) |
