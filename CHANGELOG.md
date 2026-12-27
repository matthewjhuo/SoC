# Changelog

All notable changes to the **SoC DV Commercial Learning Platform** (`com.matthewjhuo.socdv`) are documented in this file.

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
