# M1.5 Technical Review — Verification Closure & Release Readiness

> **Branch**: `feature/v1.6-content-quality` (base `ca8a0456`, version unchanged `1.5.0-rc.1`)  
> **Review Cycle**: M1.5 Closure following M1 `CONDITIONAL PASS`  
> **Date**: `2026-12-28`  
> **Status**: **M1.5 Engineering Deliverables Complete — Stopped & Awaiting Human Technical Review (M2 Not Entered)**

---

## 1. M1.5 Workstream Completion Overview (`M1.5-01` through `M1.5-08`)

| Task | Objective | Completion Status | Primary Deliverable(s) | Key Verified Result |
| :---: | :--- | :---: | :--- | :--- |
| **M1.5-01** | Production Build on Node.js 22 LTS | **DONE** | `REGRESSION_SUMMARY.md` §2 | Portable **Node.js `v22.14.0` LTS** passed `check-build-node.mjs`, `vite v6.4.6` transformed `1719` modules in `17.25s`, PWA precached `264` local files, `verify-integrity.mjs sv-uvm-app/dist` `0` errors. Zero version downgrades. |
| **M1.5-02** | Full E2E Regression & Screenshots | **DONE** | `sv-uvm-app/tests_e2e/{run-e2e,cdp-driver}.mjs`, `docs/evidence/m1_5-screenshots/*.png` (8 PNGs) | **`21 / 21` PASS**, `0` console/page errors on real headless **`Chrome/159.0.8154.113`** covering all 14 mandated areas including real `dist/` PWA Service Worker offline navigation. *(Transparently executed via repo's native zero-dependency CDP driver; npm `playwright` is not installed.)* |
| **M1.5-03** | Simulator Verification & Compatibility Matrix | **DONE** *(Verilator `BLOCKED` locally)* | `SIMULATOR_COMPATIBILITY_MATRIX.md`, `docs/evidence/{pyslang,icarus-labs,apb-spi}-evidence.json` | All 289 chapter blocks + `apb_spi` classified across Syntax/Elab/Compile/Sim/Cross-Sim using strict `PASS/FAIL/UNSUPPORTED/NOT_RUN/BLOCKED` taxonomy; full 223-lab feature breakdown; `pyslang 12.3.0` UVM library path & workarounds documented; Verilator honestly marked **`BLOCKED`** locally (no WSL distro / Docker / Verilator) and **`NOT_RUN`** in CI. |
| **M1.5-04** | SPI Specification Review & Traceability | **DONE** *(3 ambiguities flagged)* | `SPI_SPEC_TRACEABILITY.md`, `sv-uvm-app/tests/apb_spi_regression.test.mjs` | All 7 behaviors (`PENABLE`, `PREADY`, `WAIT_CYCLES`, `PSLVERR`, `SPIF Arm`, `HW Priority`, `Read Clear`) classified into the 5 mandated categories; 3 ambiguities (`AMB-SPI-01..03`) flagged for human decision; 7-row HW-vs-SW Truth Table (`TT-01..TT-07`) + 9 passing Icarus regression tests (`SPI-TC-01..09`). |
| **M1.5-05** | Quiz Quality Regression & 45-Item Semantic Audit | **DONE** | `QUIZ_QUALITY_REGRESSION.md`, `scripts/audit-quiz-quality.mjs`, `sv-uvm-app/public/{sv,uvm,soc}Chapters.json` | Exact non-core 1,242 delta (`1,144→1,153` Unique, `1,168→1,179` Incl Ties) fully traced across 15 question IDs; added `Tied Only` & `Expected Longest-Option Guess Accuracy` metrics; audited 45 modified core items (`SV 15 + UVM 15 + SoC 15`) and polished 7 token-style items to symmetric parallel format (`Core 228 Unique Longest = 27.19%`, `Expected Guess = 32.35%`, `Leaks = 0/1470`). |
| **M1.5-06** | Offline Human Content Review Dashboard | **DONE** | `scripts/generate-content-review-dashboard.mjs`, `CONTENT_REVIEW_DASHBOARD.html`, `CONTENT_REVIEW_REPORT.md` | 100% offline self-contained HTML dashboard + Markdown report covering all **87 pending `-cv-` chapters** (`P1-HIGH=8`, `P2-MEDIUM=13`, `P3-STANDARD=66`) with Before/After diffs, SHA-256 hashes, originality checks, and CLI sign-off commands. **0 auto-signoffs; 77 existing approvals untouched.** |
| **M1.5-07** | CI Negative Tests & Evidence Hash Binding | **DONE** | `sv-uvm-app/tests/ci_negative_gates.test.mjs`, `scripts/verify-sv-pyslang.py`, `sv-uvm-app/scripts/audit-code-blocks.mjs`, `sv-uvm-app/tests/{independent_labs,apb_spi_regression}.test.mjs` | **10 / 10** negative failure modes (`NEG-01..NEG-10`: compile fail, sim fail, timeout, missing PASS, `UVM_ERROR`, `UVM_FATAL`, assertion fail, missing tool→`BLOCKED`, unsupported feature→`UNSUPPORTED`, stale evidence→downgraded to `L0`) verified; all 3 evidence JSONs bound to `sourceHashes`, `timestamp`, `gitRevision`, and `ciWorkflowStatus: "NOT_RUN"`. |
| **M1.5-08** | Final Deliverables & Governance Closure | **DONE** | `M1_5_TECHNICAL_REVIEW.md`, `REGRESSION_SUMMARY.md`, `RELEASE_READINESS.md`, updated `DEVELOPMENT_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `VERIFICATION_REPORT.md`, `CHANGELOG.md` | Full suite re-verified after final quiz polish & evidence binding; hygiene **`0` violations** across entire allowlist. |

---

## 2. Key Technical Findings & Corrections Made During M1.5

1. **Quiz AI-Assisted Semantic Review Caught 7 Asymmetric Distractor Patterns**:
   - **AI-Assisted Semantic Review** *(not Human Review)* of 45 sampled Core 228 questions confirmed `45/45` technical accuracy and single correct answers, and detected reverse parenthetical asymmetry on 7 token-style questions (`sv-cv-53[0]`, `sv-cv-56[0]`, `sv-cv-57[2]`, `uvm-cv-55[1]`, `soc-ch1[1]`, `soc-ch5[5]`, `soc-ch6[1]`) where distractors carried parenthetical explanations while the correct answer remained bare.
   - All 7 were polished into symmetric parallel phrasing; Core 228 ended at `Unique Longest = 27.19%` (`<= 35%`), `Expected Longest-Option Guess Accuracy = 32.35%` (down from `85.89%`), `Distractor Length Ratio = 0.963`, and `0` hint leaks across all 1,470 questions.
2. **Non-Core 1,242 Drift Root-Cause Proven**:
   - The `+9` Unique Longest (`1,144 → 1,153`) and `+11` Including Ties (`1,168 → 1,179`) shift in untouched non-core chapters was caused strictly by P0-03's mandatory removal of explicit distractor spoiler suffixes (`（錯！...）`) on 13 questions (shortening the spoiled distractor so the unchanged correct answer became longest), partially offset by 2 questions where stripping answer parentheticals removed bias. No regressions or quality degradations occurred.
3. **APB-to-SPI Truth Table Hardened (`TT-01`, `TT-02`, `TT-06`)**:
   - Expanded `apb_spi_regression.test.mjs` with explicit assertions for `TT-01` (reading `SPISR` while `spif=0` must never arm `spisr_read`), `TT-02` (unarmed `SPIDR` read must never clear `spif`), and `TT-06` (same-cycle HW `DONE` + SW clear guarantees `spif=1`, `spisr_read=0`, `irq=1`).
   - Clearly separated spec requirements from proposed design enhancements (`WAIT_CYCLES`, `PSLVERR`, `SPIF` arm/collision policy) so unconfirmed choices are never represented as existing spec requirements.
4. **Fail-Closed Stale Evidence Enforcement**:
   - `sv-uvm-app/scripts/audit-code-blocks.mjs` now validates `sourceHashes` in `pyslang-evidence.json`, `icarus-labs-evidence.json`, and `apb-spi-evidence.json` on every run. If any bound source file changes without re-running verification, affected blocks are automatically downgraded to `L0` with `STALE EVIDENCE`.
   - Fixed a hygiene risk in `apb_spi_regression.test.mjs` where `$finish` printed an absolute temp path; `apb-spi-evidence.json` now stores only the clean `PASS:` marker (`0` hygiene violations).

---

## 3. Remaining Technical Debt

1. **1,242 Non-Core Quiz Questions (`Unique Longest = 92.83%`, `Expected Longest Guess = 93.73%`)**: Answer Hint Leakage is already `0/1,470`, but balanced distractor rewriting for non-core chapters remains scheduled for M2–M3.
2. **223 Full-SV / UVM Primary Labs (`L1` Static Only, Not Simulated)**: Require a full IEEE 1800 / UVM simulator (Verilator 5+ partial / commercial EDA / Questa / VCS / Xcelium); `Icarus Verilog 12.0` cannot simulate SV classes, constraints, covergroups, concurrent SVA, or UVM.
3. **Verilator Local Unavailability & Unexecuted Linux CI**: Verilator is **`BLOCKED`** on this Windows host (no WSL Linux distro / Docker); `.github/workflows/deploy-pages.yml` is **`NOT_RUN`** until branch push is authorized.
4. **Browser E2E Runner Engine**: Uses the repository's native zero-dependency CDP driver (`Chrome/159.0.8154.113`) rather than npm `@playwright/test`; if cross-browser (WebKit/Firefox) matrix testing is desired in M2+, Playwright can be added in CI.
5. **Vite Bundle Chunk Warning**: `dist/assets/index-*.js` is `517.09 kB` (`174.30 kB` gzip) — triggers a non-fatal Vite chunk size warning (>500 kB); manual chunking optimization can be addressed in M2/M3.
6. **Tier 4–5 Native Mobile Verification**: Physical iOS/Android signed builds and real StoreKit 2 / Google Play Billing sandbox receipts remain **`NOT_RUN`**.

---

## 4. Human Review Required Items

| Priority | Item | Count | Location / Tool |
| :---: | :--- | :---: | :--- |
| **P1-HIGH** | Modified `-cv-` Chapters with Code Changes (SV/UVM keyword & timescale fixes) | **8 chapters** | `CONTENT_REVIEW_DASHBOARD.html` (filter `P1-HIGH`) + `review-chapter.mjs` |
| **P1-HIGH** | APB-to-SPI Specification Ambiguities (`AMB-SPI-01`, `AMB-SPI-02`, `AMB-SPI-03`) | **3 decisions** | `SPI_SPEC_TRACEABILITY.md` §4 |
| **P2-MEDIUM** | Modified `-cv-` Core Free-Tier Chapters (Quiz curation) | **13 chapters** | `CONTENT_REVIEW_DASHBOARD.html` (filter `P2-MEDIUM`) |
| **P3-STANDARD** | Modified `-cv-` Non-Core Chapters (Answer Hint Leakage removal only) | **66 chapters** | `CONTENT_REVIEW_DASHBOARD.html` (filter `P3-STANDARD`) |
| **Governance** | Authorize Git commit / push to trigger Ubuntu CI (`Verilator` + `Node 22` + `pyslang`) | **1 approval** | `.github/workflows/deploy-pages.yml` |

---

## 5. Links to All M1.5 Deliverables

- `M1_5_TECHNICAL_REVIEW.md` (this report)
- `REGRESSION_SUMMARY.md`
- `SIMULATOR_COMPATIBILITY_MATRIX.md`
- `SPI_SPEC_TRACEABILITY.md`
- `QUIZ_QUALITY_REGRESSION.md`
- `CONTENT_REVIEW_DASHBOARD.html` (100% offline interactive review dashboard)
- `CONTENT_REVIEW_REPORT.md`
- `RELEASE_READINESS.md`
- Updated governance records: `DEVELOPMENT_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `VERIFICATION_REPORT.md`, `CHANGELOG.md`, `CODE_BLOCKS_AUDIT.json`
