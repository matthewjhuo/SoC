# Implementation Status — M1 & M1.5 (`feature/v1.6-content-quality`)

> **Branch**: `feature/v1.6-content-quality` (branched from `ca8a0456`, official release version kept unchanged at `1.5.0-rc.1` per Decision 4 Rule 5)  
> **Stage**: M1 (`CONDITIONAL PASS`) + **M1.5 Verification Closure Complete** — **Stopped & Awaiting Human Technical Review & Content Re-Signoff (Do Not Enter M2)**  
> **Last Updated**: 2026-12-28

---

## 1. M1 P0 Task Matrix (Approved & Completed — Conditional Pass)

| Task ID | Scope | Status | Key Changed Files | Primary Evidence |
| :---: | :--- | :---: | :--- | :--- |
| **Baseline** | Clean `HEAD (ca8a0456)` audit across 275 chapters, 1,470 quizzes, `apb_spi`, and existing tests | **DONE** | `DEVELOPMENT_PLAN.md`, `VERIFICATION_REPORT.md` | Real `pyslang 12.3.0` + `audit-quiz-quality.mjs` + `npm test` on `ca8a0456` |
| **P0-01** | Fix all 12 SV/UVM reserved keywords & scope collisions (8 SV + 4 UVM) found by `pyslang 12.3.0` + IEEE 1800.2 | **DONE** | `sv-uvm-app/data_sources/*Labs.js`, `sv-uvm-app/public/{sv,uvm}Chapters.json` | `docs/evidence/pyslang-evidence.json` (`275/275` primary labs 0 errors) |
| **P0-02** | Fix 6 real `pyslang` timescale errors + remove redundant mixed `timeunit` in `sv-ch7` | **DONE** | `sv-uvm-app/data_sources/{independent,foundations,rtl,controlFlow}Labs.js`, `sv-uvm-app/public/svChapters.json` | `docs/evidence/pyslang-evidence.json` + `docs/evidence/icarus-labs-evidence.json` |
| **P0-03** | Establish Quiz Quality Metrics (`scripts/audit-quiz-quality.mjs`), clear all Answer Hint Leakage (`110 → 0`), improve Core 228 (`SV 64 + UVM 54 + SoC 110`) | **DONE** | `scripts/audit-quiz-quality.mjs`, `sv-uvm-app/public/{sv,uvm,soc}Chapters.json`, `sv-uvm-app/tests/data_quality.test.mjs` | `QUIZ_QUALITY_REGRESSION.md` + `node scripts/audit-quiz-quality.mjs --strict` (exit 0) |
| **P0-04** | TDD APB-to-SPI fix (`PSEL && PENABLE && PREADY && !PWRITE`, `spif` arming, `WAIT_CYCLES`, `pslverr`, HW-priority collision) | **DONE** | `sv-uvm-app/src/pages/SocSpiProjectPage.jsx`, `sv-uvm-app/tests/apb_spi_regression.test.mjs` | `docs/evidence/apb-spi-evidence.json` + `SPI_SPEC_TRACEABILITY.md` |
| **P0-08** | Strengthen all 11 SoC independent labs with negative & boundary assertions | **DONE** | `sv-uvm-app/data_sources/socIndependentLabs.js`, `sv-uvm-app/public/socChapters.json` | `docs/evidence/icarus-labs-evidence.json` (`11/11` SoC labs L3 PASS) |
| **P0-05** | Build honest L0–L5 verification matrix, deterministic log parser, UI verification cards & CI gates | **DONE** | `scripts/verify-sv-pyslang.py`, `sv-uvm-app/scripts/audit-code-blocks.mjs`, `CODE_BLOCKS_AUDIT.json`, `CodeBlock.jsx`, `ChapterPage.jsx`, `.github/workflows/deploy-pages.yml` | `CODE_BLOCKS_AUDIT.json` (`L3=52, L1=223, L0=14, L4=0, L5=0` + `apb_spi L3`) |

---

## 2. M1.5 Verification Closure & Release Readiness Task Matrix

| Task ID | Scope | Status | Key Deliverables / Changed Files | Verified Outcome |
| :---: | :--- | :---: | :--- | :--- |
| **M1.5-01** | Production Build on Node.js 22 LTS (no version downgrade) | **DONE** | `REGRESSION_SUMMARY.md` §2 | Node `v22.14.0` LTS `npm run build` (`vite v6.4.6`, `1719` modules, `264` PWA precache files) + `verify-integrity.mjs sv-uvm-app/dist` (`0` errors) |
| **M1.5-02** | Full E2E Regression across all 14 areas + real PNG screenshots | **DONE** | `sv-uvm-app/tests_e2e/{cdp-driver,run-e2e}.mjs`, `docs/evidence/m1_5-screenshots/*.png` (8 PNGs) | **`21 / 21 PASS`**, `0` console/page errors (`Chrome/159.0.8154.113` via repo's zero-dep CDP runner; real `dist/` PWA offline verified) |
| **M1.5-03** | Simulator Verification & 289-Block Compatibility Matrix | **DONE** *(Verilator `BLOCKED` locally)* | `SIMULATOR_COMPATIBILITY_MATRIX.md` | All 289 blocks + `apb_spi` classified (`PASS/FAIL/UNSUPPORTED/NOT_RUN/BLOCKED`), 223 unsimulated labs broken down by feature, `pyslang 12.3.0` UVM library documented, Verilator marked **`BLOCKED`** locally & **`NOT_RUN`** in CI |
| **M1.5-04** | SPI Specification Traceability & Collision Truth Table | **DONE** *(3 ambiguities flagged)* | `SPI_SPEC_TRACEABILITY.md`, `sv-uvm-app/tests/apb_spi_regression.test.mjs` | 7 behaviors classified across 5 spec categories, 3 ambiguities (`AMB-SPI-01..03`) flagged, 7-row HW-vs-SW truth table (`TT-01..TT-07`), 9 Icarus tests (`SPI-TC-01..09`) PASS |
| **M1.5-05** | Quiz Quality Regression (non-core delta + 45-item semantic audit) | **DONE** | `QUIZ_QUALITY_REGRESSION.md`, `scripts/audit-quiz-quality.mjs`, `sv-uvm-app/public/{sv,uvm,soc}Chapters.json` | Traced all 15 non-core changed questions (`+9` Unique / `+11` Incl Ties from distractor spoiler removal); audited 45 core items (`SV 15 + UVM 15 + SoC 15`) & polished 7 token items; Core 228 `Unique Longest = 27.19%`, `Expected Guess = 32.35%`, `Ratio = 0.963`, `Leaks = 0/1470` |
| **M1.5-06** | Offline Human Content Review Dashboard (87 pending chapters) | **DONE** | `scripts/generate-content-review-dashboard.mjs`, `CONTENT_REVIEW_DASHBOARD.html`, `CONTENT_REVIEW_REPORT.md` | 100% offline HTML dashboard & Markdown report covering all 87 pending `-cv-` chapters (`P1-HIGH=8`, `P2-MEDIUM=13`, `P3-STANDARD=66`), 0 auto-signoffs, 77 existing approvals untouched |
| **M1.5-07** | CI Negative Gate Tests (10 modes) & Evidence Hash Binding | **DONE** | `sv-uvm-app/tests/ci_negative_gates.test.mjs`, `scripts/verify-sv-pyslang.py`, `sv-uvm-app/scripts/audit-code-blocks.mjs`, `sv-uvm-app/tests/{independent_labs,apb_spi_regression,code_blocks_audit}.test.mjs`, `sv-uvm-app/package.json` | **`10 / 10` negative failure modes caught** (`NEG-01..NEG-10`); all 3 evidence JSONs bound to `sourceHashes`, `timestamp`, `gitRevision`, `ciWorkflowStatus: "NOT_RUN"`; stale evidence fails closed to `L0` |
| **M1.5-08** | Final M1.5 Deliverables & Governance Closure | **DONE** | `M1_5_TECHNICAL_REVIEW.md`, `REGRESSION_SUMMARY.md`, `RELEASE_READINESS.md`, `DEVELOPMENT_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `VERIFICATION_REPORT.md`, `CHANGELOG.md`, `scripts/export-commercial-bundle.mjs` | Full rebuild, E2E, Tier 1, and hygiene (`0` violations) verified; stopped awaiting human review |

---

## 3. Explicit Human Review & Release Gates (Not Auto-Approved)

Per **Decision 2.5**, **Decision 4 Rule 4**, and **M1.5-06**:
- `CONTENT_RIGHTS_AUDIT.json` preserves all **77 / 164** unmodified human-approved `-cv-` chapters untouched.
- **87 / 164** modified `-cv-` chapters remain transparently marked `pending-human-signoff` (`0` overlaps, `0` stale hashes) and are reviewable offline via `CONTENT_REVIEW_DASHBOARD.html` and `CONTENT_REVIEW_REPORT.md`.
- Strict `npm run release:content-check` and `tests/release_qualification.test.mjs` intentionally fail closed (exit 1) until human sign-off completes — no test standard was lowered.
- **3 SPI specification ambiguities (`AMB-SPI-01..03`)** in `SPI_SPEC_TRACEABILITY.md` require human architecture confirmation.
