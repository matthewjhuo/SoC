# Changelog

All notable changes to the **SoC DV Commercial Learning Platform** (`com.matthewjhuo.socdv`) are documented in this file.

## [Unreleased] — M2 / v1.7-dev (`feature/v1.7-learning-intelligence`)

> Official release version remains unchanged (`1.5.0-rc.1`) pending human review, 87 chapter content sign-offs, and Linux CI execution.

### Added (Part A Closure & M2 — Learning Intelligence & Foundation)
- **SPI Approved Teaching IP Decisions & Regression Closure (`Part A.1`)**: Locked `AMB-SPI-01` (`WAIT_CYCLES` default `0`, parameterized wait states tested at `0, 1, 2, 5, 10`), `AMB-SPI-02` (`PSLVERR`, illegal read returns `32'h0` with zero side effects), and `AMB-SPI-03` (HW set priority over SW clear, `SPIF=1` arm, valid clear & new HW `DONE` disarm) across `SocSpiProjectPage.jsx`, `SPI_SPEC_TRACEABILITY.md`, and `apb_spi_regression.test.mjs` (3 continuous protocol assertions + 5-checkpoint reference scoreboard). Explicitly attributed as Teaching IP Design Decisions (never original NXP S12SPIV3 requirements).
- **Separated CI & Qualification Workflows (`Part A.2`)**: Added `.github/workflows/ci-validation.yml` (feature branch/PR validation with zero deployment permissions) and `.github/workflows/release-qualification.yml` (strict 5-tier qualification without deployment), keeping `.github/workflows/deploy-pages.yml` strictly for `main`/manual deployment.
- **Chapter 0 Foundation Curriculum (`M2-01`)**: Added 12 original beginner-to-RTL/EDA chapters (`fnd-ch1..12` in `foundationChapters.json`) with all 10 required pedagogical sections, 60 original quizzes (`28.33%` Unique Longest, `0` leaks), and 11 executable SystemVerilog labs verified L3 in `Icarus Verilog 12.0` + L1 in `pyslang 12.3.0`.
- **287-Chapter Curriculum Graph & 6-Check Validator (`M2-02`)**: Added `curriculumGraph.json` (`12 + 147 + 117 + 11` chapters, zero broken legacy IDs), `build-curriculum-graph.mjs`, `curriculumGraphValidator.js`, and `curriculum_graph.test.mjs` (6/6 positive & negative checks).
- **24-Week Bootcamp & 4 Switchable Learning Paths (`M2-03`, `M2-04`)**: Added `bootcampPlan.js` (24 complete weeks) and `learningPaths.js` (4 switchable paths preserving 100% of historical progress).
- **20-Question Original Entry Diagnostic (`M2-05`)**: Added `/diagnostic` (`diagnosticBank.js`, `diagnosticEngine.js`, `DiagnosticPage.jsx`) covering 10 domains × 2 original questions (`0` reuse, `30%` Unique Longest, explainable rules `R-DIAG-01..05`).
- **Learning Dashboard & Offline Deterministic Recommendation Engine (`M2-06`, `M2-07`)**: Added `/dashboard` (`LearningDashboardPage.jsx`, `recommendationEngine.js`) enforcing strict 4-layer separation (`Reading Progress`, `Quiz Performance`, `Practical Evidence`, `Engineering Competency`) and offline explainable rules `R-REC-01..06`.
- **Non-Core Quiz Quality Improvement (`M2-08`)**: Hand-curated 439 original non-core SV/UVM quizzes (zero `-cv-` chapters touched, preserving exact `77/87` rights audit state), lowering Full 1,470 `Unique Longest` from `82.65%` to **`54.63%`** (`<= 60%`) and `Expected Longest Guess` from `84.21%` to **`56.64%`** (`<= 65%`), enforced in `audit-quiz-quality.mjs --strict`.
- **Backward Compatibility, Schema v2 Migration, Backup & Recovery (`M2-09`)**: Added `learningProfileStorage.js` (`schemaVersion: 2`, idempotent v1→v2 migration with auto-backup, corruption recovery, v1+v2 JSON export/import) + `backward_compatibility.test.mjs` while keeping `learning_progress.test.mjs` 100% unmodified.
- **Mobile & Tablet UX Hardening (`M2-10`)**: Hardened responsive CSS across `375 / 390 / 430 / 768 / 1024 / 1440px` and expanded real-browser E2E suite to **25/25 PASS** (`E2E-01..E2E-25`).

## [Unreleased] — M1 & M1.5 / v1.6-dev (`feature/v1.6-content-quality`)

> Official release version remains unchanged (`1.5.0-rc.1`) pending M1.5 technical review, human re-signoff of 87 modified audited chapters, and Ubuntu CI execution.

### Added (M1.5 — Verification Closure & Release Readiness)
- **Node 22 LTS Production Build & Real-Browser E2E Closure (`M1.5-01`, `M1.5-02`)**: Verified production `vite build` (`1719` modules, `264` PWA precache files) and `verify-integrity.mjs` (`0` errors) on portable Node.js `v22.14.0` LTS without lowering `.nvmrc` requirements. Expanded `sv-uvm-app/tests_e2e/` (`cdp-driver.mjs`, `run-e2e.mjs`) to **21 real-browser E2E cases** (`21/21 PASS`, `0` errors on headless `Chrome/159.0.8154.113`) including real `dist/` Service Worker offline navigation (`E2E-21`), quiz/progress/wrong-question-bank (`E2E-17`), L3/L1/L0 code badges (`E2E-18`), fixed APB-SPI RTL (`E2E-19`), mobile 393×852 (`E2E-20`), and 8 real PNG screenshots in `docs/evidence/m1_5-screenshots/`.
- **Simulator Compatibility Matrix (`M1.5-03`)**: Added `SIMULATOR_COMPATIBILITY_MATRIX.md` classifying all 289 chapter code blocks + `apb_spi` across Syntax, Elaboration, Compile, Simulation, and Cross-Simulator (`PASS / FAIL / UNSUPPORTED / NOT_RUN / BLOCKED`), breaking down all 223 unsimulated full-SV/UVM labs by feature category, documenting `pyslang 12.3.0` + `UVM-1800.2-2020.3.1` configuration, and transparently recording Verilator as `BLOCKED` locally and GitHub Actions as `NOT_RUN`.
- **SPI Specification Traceability & Collision Truth Table (`M1.5-04`)**: Added `SPI_SPEC_TRACEABILITY.md` classifying all 7 APB-to-SPI behaviors into Existing Spec Requirement, Protocol Compliance Fix, Design Enhancement, Proposed Design Decision, and 3 Unresolved Ambiguities (`AMB-SPI-01..03`), plus a 7-row Hardware-vs-Software Truth Table (`TT-01..TT-07`) and expanded `apb_spi_regression.test.mjs` (`SPI-TC-01..09`, including explicit `TT-01`, `TT-02`, and tightened `TT-06` checks).
- **Quiz Quality Regression Audit & 45-Item Semantic Review (`M1.5-05`)**: Added `QUIZ_QUALITY_REGRESSION.md`, expanded `scripts/audit-quiz-quality.mjs` with `Tied Longest Only` and `Expected Longest-Option Guess Accuracy`, traced the exact 15 non-core questions causing the `+9` Unique / `+11` Incl Ties shift (distractor spoiler removal), audited 45 sampled Core 228 items (`SV 15 + UVM 15 + SoC 15`), and polished 7 token-style questions to symmetric parallel format (`Core 228 Unique Longest = 27.19%`, `Expected Guess Accuracy = 32.35%`, `Distractor Ratio = 0.963`, `Leaks = 0/1,470`).
- **Offline Human Content Review Dashboard (`M1.5-06`)**: Added read-only generator `scripts/generate-content-review-dashboard.mjs` producing `CONTENT_REVIEW_REPORT.md` and 100% offline self-contained `CONTENT_REVIEW_DASHBOARD.html` covering all 87 pending `-cv-` chapters (`P1-HIGH=8`, `P2-MEDIUM=13`, `P3-STANDARD=66`) with Before/After diffs, SHA-256 hashes, originality status, and CLI sign-off commands (zero auto-signoff; 77 existing human approvals untouched).
- **CI Negative Gate Tests & Hash-Bound Evidence Governance (`M1.5-07`)**: Added `sv-uvm-app/tests/ci_negative_gates.test.mjs` deterministically verifying all 10 failure modes (`NEG-01..NEG-10`: compile failure, `$fatal`, timeout, missing `PASS:`, `UVM_ERROR`, `UVM_FATAL`, assertion failure, missing tool→`BLOCKED`, unsupported feature→`UNSUPPORTED`, stale evidence→downgraded to `L0`). Bound `sourceHashes`, `timestamp`, `gitRevision`, and `ciWorkflowStatus: "NOT_RUN"` into `docs/evidence/{pyslang,icarus-labs,apb-spi}-evidence.json`, and enforced fail-closed stale-evidence rejection in `sv-uvm-app/scripts/audit-code-blocks.mjs`.
- **M1.5 Executive Deliverables (`M1.5-08`)**: Added `M1_5_TECHNICAL_REVIEW.md`, `REGRESSION_SUMMARY.md`, and `RELEASE_READINESS.md`, and updated commercial allowlist in `scripts/export-commercial-bundle.mjs` (`0` hygiene violations).

### Fixed (M1 / P0-01, P0-02, P0-04 — Technical Correctness)
- **SystemVerilog & UVM Reserved Keywords / Scope Collisions (12 primary labs)**: Fixed IEEE 1800 reserved-word and scope collisions identified by real `pyslang 12.3.0` + IEEE 1800.2 elaboration across 8 SV chapters (`sv-ch27` `matches`, `sv-ch29` `bind`, `sv-ch34` `priority`, `sv-cv-61` `priority`, `sv-cv-80` `priority`, `sv-cv-89` `checker`, `sv-cv-107` `priority`, `sv-cv-142` `sequence`/`matches`) and 4 UVM chapters (`uvm-ch8` `config`, `uvm-ch14` `instance`, `uvm-ch21` `cell`, `uvm-cv-68` `sample` shadowed by `covergroup::sample()`).
- **Timeunit / Timeprecision Uniformity (7 SV labs)**: Added missing `timeunit 1ns; timeprecision 1ps;` to DUT modules in `sv-ch1`, `sv-cv-51`, `sv-ch48`, `sv-cv-75`, `sv-ch8`, and `sv-ch10` (fixing 6 real `pyslang` elaboration errors) and removed redundant mixed `timeunit` in `sv-ch7` (retaining clean file-level `` `timescale 1ns/1ps ``).
- **APB-to-SPI Bridge RTL (`SocSpiProjectPage.jsx`)**: Fixed premature `spisr_read` assertion and `spif` clear during APB Setup Phase by gating read/write state transitions on full APB Transfer Completion (`psel && penable && pready && !pwrite` / `pwrite`), arming `spisr_read` only when `spif == 1`, adding parameterized `WAIT_CYCLES` wait-state support, asserting `pslverr` on unmapped offsets and read-only `SPISR` writes, and guaranteeing hardware `DONE` priority on concurrent interrupt collision.

### Added (P0-03, P0-04, P0-05, P0-08 — Verification & Quality Gates)
- **Quiz Quality Metrics & Gate (`scripts/audit-quiz-quality.mjs`)**: Added automated 6-metric quiz auditor (Unique Longest, Tied Longest, Position Distribution, Answer Hint Leakage, Distractor Quality, Explanation Completeness) enforced in `data_quality.test.mjs`. Eliminated all answer hint leakage across all 1,470 quizzes (`110 → 0`) and improved Core 228 Free-tier quizzes (`SV 64 + UVM 54 + SoC 110`) from `82.89%` down to `26.32%` Unique Longest Correct Answer Rate (`<= 35%` target) with balanced technical distractors (`distractor/correct ratio 0.380 → 0.973`).
- **APB-to-SPI TDD Regression (`sv-uvm-app/tests/apb_spi_regression.test.mjs`)**: Extracts live `APB_SPI_RTL` from `SocSpiProjectPage.jsx` and simulates 7 scenarios (Reset, Setup Phase guard, Access Phase, 2-cycle Wait States, Back-to-Back transfers, Interrupt Collision, and Invalid Address/RO Write errors) via Icarus Verilog.
- **SoC Negative & Boundary Lab Coverage (11/11 SoC labs)**: Expanded all 11 primary labs in `socIndependentLabs.js` with negative and boundary assertions (glitch re-assert, `we=0`/`byte_en=0`, unmapped write guard, address boundary edges, ROM terminator stop, spurious wake/OFF reset, AHB IDLE/BUSY OKAY guard, disabled timer, invalid boot vectors, empty/sparse DMA arbitration, non-SRAM MSP & `commit=0` hold).
- **Honest L0–L5 Verification Matrix & UI Metadata Cards**: Added `scripts/verify-sv-pyslang.py` (`pyslang 12.3.0` L1 gate), hardened deterministic log parser in `independent_labs.test.mjs` (rejecting `UVM_ERROR`/`UVM_FATAL`/`ERROR:`/`FAIL:`/timeout even on exit 0), enriched `CODE_BLOCKS_AUDIT.json` with per-block L0–L5 level, tool version, standard, expected output, limitations, and evidence paths (`L3=52, L1=223, L0=14` + `apb_spi L3`), rendered verification metadata cards in `CodeBlock.jsx`/`ChapterPage.jsx`, and upgraded `.github/workflows/deploy-pages.yml` with `pyslang`, `verilator`, and strict quiz quality checks.
- **Governance Artifacts**: Added `IMPLEMENTATION_STATUS.md`, `VERIFICATION_REPORT.md`, `docs/evidence/pyslang-evidence.json`, and `docs/evidence/icarus-labs-evidence.json`, and aligned `DEVELOPMENT_PLAN.md` with technical review decisions 1–4.

## [1.5.0-rc.1] — 2026-12-27

### Added (vPlan & SVA / Covergroup Blueprint Studio)
- **Verification Plan (vPlan) & Covergroup Generator (`/vplan-studio`)**: Added 6 industrial IP vPlan blueprints — **AXI4 + SG-DMA** (Free), **SPI/QSPI Flash** (Free), **I2C/MIPI I3C Master** (Pro), **PCIe Gen5 Endpoint** (Pro), **DDR5 Memory Controller** (Pro), and **Multi-Core MOESI Cache Coherency** (Pro) — with interactive scope toggles, methodology switcher (UVM / Formal SVA / Hybrid), one-click Markdown `.md` export, and auto-generated SystemVerilog `covergroup` `.sv` export.
- **Parameterized SVA Assertion Synthesizer (`/vplan-studio`)**: Added 6 configurable SVA templates (Valid/Ready stability, Bounded Req→Ack, `$onehot0` arbiter, FIFO Overflow, CDC MCP data freeze, AXI4 4KB boundary check) with signal-name sanitization and mandatory anti-vacuous-pass `cover property` generation.

## [1.4.0-rc.1] — 2026-12-27

### Added (Cross-Domain Interview Bank & Bilingual Silicon Glossary)
- **Cross-Domain Silicon & IP Interview Bank (`/interview`)**: Expanded from 2 domains (SV / UVM) to **6 engineering domains** by adding **32 senior-level structured Q&As** across **Peripheral** (I2C/I3C, UART/RS-485, SPI/QSPI, CAN-FD, WDT), **Interconnect** (AXI4 4KB, Skid Buffer, OoO/Deadlock, AHB 2-Cycle Error, AXI-Stream, CHI CompAck/PCrd, Exclusive Access, QoS), **CPU & Memory** (Load-Use Hazard, ROB/Precise Exception, MOESI/False Sharing, MSI-X Ordering, DDR5 Row Conflict/tFAW, SG-DMA/IOMMU, CDC), and **High-Speed** (PCIe Ordering, Ack/Nak Replay, LTSSM, PAM4, 128b/130b, USB4, 100G/400G RS-FEC, UCIe/CXL), plus in-bank search, rich inline code formatting, and 2 new whiteboard presets (`ip-protocol-5` Free + `senior-staff-10` Pro).
- **Bilingual Silicon Design & Verification Glossary (`/glossary`)**: Added **54 offline EN + 繁體中文** engineering terms across 6 domains with real-silicon DV pitfall callouts, live bilingual search, `⌘K` Command Palette integration, and direct deep-links into matching interactive labs & calculators (100% Free).

## [1.3.0-rc.1] — 2026-12-27

### Added (Cross-Domain Silicon Calculators, Daily Challenge & 12-Protocol Waveform Lab)
- **Protocol Waveform & SVA Lab Expansion (8 → 12 scenarios)**: Added interactive bug-injection & SVA waveform labs for **I2C Start/ACK/Glitch**, **CPU 5-Stage Pipeline Load-Use Hazard**, **DDR4/DDR5 Row Conflict (`tRP/tRCD/tCL`)**, and **PCIe Data Link LCRC NAK Replay & Flow Control Credits**, with URL deep-linking (`?scenario=<id>`) directly from `/ip-protocols`.
- **Silicon Engineering Calculators Workbench (`/dv-calculators`)**: Added 5 offline deterministic calculators — Async FIFO Depth & Gray Pointer (Free), High-Speed SerDes/DDR Bandwidth & Bus Sizing (Free), UART Baud Drift Margin (Pro), DDR ns↔CK Timing & Refresh Overhead (Pro), and AXI4 4KB Boundary Auto-Splitter (Pro).
- **Daily 5-Question Cross-Domain DV Challenge (`/daily-challenge`)**: Added date-seeded 5-question daily sprint blending SV, UVM, SoC, and IP Protocol questions with streak tracking (`dailyChallenges` in `learningProgress.js`) and automatic wrong-question bank sync.

## [1.2.1-rc.1] — 2026-12-27

### Added (Cross-Domain IP Protocol Academy)
- **IP Protocol Academy (`/ip-protocols`)**: Added Universal 5-Step IP Protocol Mastery Playbook plus 15 deep-dive industrial protocol guides across 5 domains — **Peripheral** (I2C/I3C, UART/RS-485, SPI/QSPI/OSPI, CAN/CAN-FD), **On-Chip Interconnect** (AMBA AXI4/Stream, AMBA CHI), **CPU & System** (RISC-V/ARM Pipeline & Hazards, MOESI Cache Coherency & Memory Ordering, GIC/PLIC/MSI-X Interrupts), **Memory & DMA** (DDR4/DDR5/LPDDR5, Scatter-Gather DMA), and **High-Speed SerDes / Chiplet** (PCIe Gen4/5/6, USB 3.x/USB4, 100G/400G Ethernet & RS-FEC, UCIe & CXL) — complete with 15 Mermaid diagrams, real-silicon bug traps, SVA checklists, 30 unique scenario quiz questions, mastery persistence (`protocolsMastered`), `⌘K` Command Palette deep-links, and mixed Free (5 flagship) / Pro (all 15) gating.

## [1.2.0-rc.1] — 2026-12-27

### Added (Learning Platform Experience & Interactive Engine Upgrade)
- **DV Interactive Studio (`/dv-studio`)**: Added 7-region IEEE 1800 SystemVerilog Event Scheduling Visualizer (4 scenarios), UVM Phase & Objection Drain-Time Visualizer (3 modes including zero-time exit and timeout hang traps), and 6 industrial RTL/SV/UVM/SVA/CDC line-click Bug-Hunt challenges persisted in local learning progress.
- **Global Command Palette (`Ctrl+K` / `⌘K`)**: Added instant fuzzy search across all 275 chapters, interactive labs, interview questions, and theme toggle with full keyboard navigation.
- **Personalized Learning Analytics on Home**: Added Last-Visited Chapter Resume CTA, 4 goal-oriented DV Study Tracks with live completion bars, and a bespoke 6-Dimension SVG DV Competency Radar Chart with weakest-domain recommendations.
- **Chapter Reading & Quiz Ergonomics**: Added sticky top reading progress bar, in-chapter Table of Contents (TOC) quick-jump strip, `Alt + ←/→` keyboard chapter navigation, and Quiz instant-explanation vs exam-grade mode toggle.
- **Visual & Accessibility Polish**: Refined Home hero visual hierarchy, tabular numerals, explicit CSS property transitions, and `@media (prefers-reduced-motion: reduce)` support.

### Removed (Personal Info & Commercial Clean-Room Isolation)
- Removed personal Career Manager (`/career-manager`), Personal DV Work Experience (`/experience`), and DV Career Guide (`/career`) pages and datasets (`CareerManagerPage.*`, `WorkExperiencePage.*`, `DVCareerPage.jsx`, `workExperience.js`) so the commercial learning platform contains zero personal career/work history; legacy routes redirect cleanly to `/`, and hygiene/bundle tests now permanently block re-inclusion.

## [1.1.0-rc.2] — 2026-12-27

### Added (Phase 5 Store Submission & Native Billing Readiness)
- **Native Billing Bridge & Foreground Sync**: Added `sv-uvm-app/src/utils/nativeBillingAdapter.js` (auto-binds RevenueCat or direct Capacitor StoreKit 2 / Google Play Billing plugins via `window.SoCDvBillingBridge`), `syncEntitlementFromNativeBridge()` expiration/renewal sync in `entitlements.js`, and foreground resume wiring in `App.jsx`.
- **Apple Privacy Manifest & Local StoreKit 2 Config**: Added mandatory `sv-uvm-app/ios-config/PrivacyInfo.xcprivacy` (`NSPrivacyTracking = false`, `NSPrivacyCollectedDataTypes = []`) and `sv-uvm-app/ios-config/SoCDv.storekit` for local Xcode StoreKit 2 sandbox testing.
- **Bilingual Store Listing & Submission Pack**: Added `docs/store-metadata/STORE_LISTING_METADATA.json` and `docs/store-metadata/APP_STORE_AND_PLAY_SUBMISSION_PACK.md` (`zh-TW` & `en-US`) with automated character-limit and SKU verification.
- **Fail-Closed Signed Store CI & Tier 4/5 QA Gate**: Added `.github/workflows/store-release-signed.yml` (manual dispatch, refuses unsigned releases if signing secrets are absent), `scripts/record-device-qa.mjs` fail-closed evidence validator, and `sv-uvm-app/tests/native_billing_adapter.test.mjs` + `sv-uvm-app/tests/store_readiness.test.mjs`.

## [1.1.0-rc.1] — 2026-12-27

### Added (ADV 3.0 Engineering Governance & Commercialization Upgrade)
- **Engineering Governance & Docs Suite**: Added `AGENTS.md`, `.agents/skills/commercial-release/SKILL.md`, `DEVELOPMENT_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY_AND_PRIVACY_MODEL.md`, `docs/IAP_INTEGRATION_GUIDE.md`, `docs/KNOWN_LIMITATIONS.md`, and automated `docs/RELEASE_QUALIFICATION_MATRIX.md`.
- **Automated Hygiene & 5-Tier Qualification Gate**: Added `scripts/audit-repo-hygiene.mjs` (zero hardcoded paths, zero secrets, zero runtime CDN leaks, zero copyright PDFs or legacy scraped sources in commercial allowlist), `scripts/release-qualification.mjs`, and `sv-uvm-app/tests/release_qualification.test.mjs`.
- **Freemium + IAP Entitlement Architecture**: Added `sv-uvm-app/src/utils/entitlements.js`, `ProUpgradePage` (`/pro`), and `PaywallBanner` with consistent Free vs. Pro tier gating across chapters, `/waveform-lab`, `/ral-lab`, `/mock-exam`, and `/agentic-dv-lab`, Monthly/Yearly/Lifetime SKUs, native StoreKit 2 / Google Play Billing bridge contract, Restore Purchases flow, and transparent non-billing preview mode.
- **ADV 3.0 Agentic DV Closed-Loop Lab (`/agentic-dv-lab`)**: Added 4 interactive industrial DV engineering scenarios (Spec-to-Obligation & HITL Ambiguity Resolution, Evidence-Backed Regression Triage, Coverage Closure & Anti-Silent-Promotion Waiver Gate, and Agentic DV Safety & 5-Tier Qualification Matrix) plus honest frontend teaching-model boundary notices across all interactive labs.
- **Commercial UI/UX & Mobile Polish**: Added Dark/Light theme system with persistence and light-theme contrast fixes, native-like Mobile Bottom Tab Bar with Safe Area & mobile header spacing polish, skip-to-content accessibility link, and updated IAP transparency in `/privacy`.
- **Real-Browser E2E & Store Screenshot Pipeline**: Added `sv-uvm-app/tests_e2e/` zero-dependency CDP browser verification suite (10/10 PASS, 0 console/page errors, live Mermaid SVG check) and `scripts/capture-store-screenshots.mjs` real-product screenshot pipeline (15 PNGs across iPhone 6.7", Android Phone, Desktop with SHA-256 manifest).

### Fixed
- Scoped `sv-uvm-app/vite.config.js` `optimizeDeps.entries` to `index.html` and ignored `tmp_github/` so Vite dev server and E2E startup never stall crawling extraneous HTML folders.
- Updated `MermaidChart.jsx` and `mermaid-vendor-plugin.mjs` so Mermaid loads cleanly in Vite dev mode (`import('mermaid')`) while preserving Rollup-isolated offline `/vendor/mermaid/` bundling in production builds.
- Excluded unreferenced legacy scraped files (`bookKnowledge.js`, `githubCourses.js`, `rawUvmSrc.js`) from `scripts/export-commercial-bundle.mjs` and verified 0 hygiene violations across all 163 commercial files.

## [1.0.0] — 2026-12-03

### Added
- Complete 275-chapter curriculum (SV 147, UVM 117, SoC 11), 286 interactive Mermaid diagrams, and 1,470 unique quizzes.
- 164/164 chapter originality & technical sign-off records (`CONTENT_RIGHTS_AUDIT.json`) and 289-block simulation audit (`CODE_BLOCKS_AUDIT.json`).
- DV Pro Tools: Timed Mock Exam (`/mock-exam`), Protocol Waveform & SVA Lab (`/waveform-lab`), UVM RAL Simulator (`/ral-lab`), DV Cheat Sheet (`/cheatsheet`), Wrong-Question Bank (`/review`), and Privacy Disclosure (`/privacy`).
- GitHub Actions pipelines for GitHub Pages, unsigned iOS IPA, and Android Debug APK, plus clean-room commercial bundle exporter (`scripts/export-commercial-bundle.mjs`).
