# SoC DV Commercial Learning Platform — Development Plan

Modeled after the engineering discipline, honest evidence governance, and multi-tier qualification framework of `matthewjhuo/geminicli_dv_agent` (ADV 3.0).

**Target Product**: `SoC DV — SV & UVM 驗證實戰` (`com.matthewjhuo.socdv`)  
**Business Model**: Freemium + In-App Purchase / Subscription (Monthly / Yearly / Lifetime)  
**Target Channels**: Synchronized Web / PWA + iOS App Store + Google Play

---

## 1. Phase 0 Architecture Audit (`KEEP / EXTEND / CONSOLIDATE / DEFER`)

| Component | Audit Decision | Rationale & Action |
| :--- | :---: | :--- |
| React 19 + Vite 6 SPA (`sv-uvm-app`) | **KEEP & EXTEND** | Fast, zero-backend, offline-capable PWA foundation; extend with Entitlement engine, Theme system, Mobile bottom nav, and Agentic DV Lab. |
| 275 Chapters + 1,470 Quizzes + Provenance Audits | **KEEP** | 164/164 lab-led chapters reviewed and hash-locked; 13,769 data assertions green. |
| DV Pro Tools (`MockExam`, `WaveformLab`, `RalLab`, `CheatSheet`) | **EXTEND** | Wire cleanly into Freemium entitlement tiers and add ADV 3.0-inspired **Agentic DV Closed-Loop Lab** (`/agentic-dv-lab`). |
| `scripts/export-commercial-bundle.mjs` | **CONSOLIDATE** | Upgrade allowlist to include `AGENTS.md`, `DEVELOPMENT_PLAN.md`, `CHANGELOG.md`, `docs/`, hygiene/qualification scripts, and `tests_e2e/`. |
| Local `vite.config.js` Icarus API | **KEEP (DEV ONLY)** | Strictly localhost-only development convenience; clearly excluded from mobile App/Web production claims. |
| `mx25l1605-spi-flash/` & Root Reference PDFs | **ISOLATE** | Keep excluded from commercial release bundle; never publish into store source repo. |
| Commercial Cloud Backend / Account Sync | **DEFER (v2.0)** | Preserve zero-PII / Data-Not-Collected App Privacy posture for fast initial App Store & Play Store review; JSON backup/restore satisfies cross-device migration. |

---

## 2. Implementation Roadmap (Phases 0–5)

| Phase | Scope | Status | Key Deliverables |
| :--- | :--- | :---: | :--- |
| **Phase 0** | Governance, docs suite, repo hygiene scanner & 5-Tier Qualification Matrix | **Completed** | `AGENTS.md`, `.agents/skills/commercial-release/`, `DEVELOPMENT_PLAN.md`, `CHANGELOG.md`, `docs/*`, `scripts/audit-repo-hygiene.mjs`, `scripts/release-qualification.mjs` |
| **Phase 1** | Browser E2E test suite & store screenshot automation | **Completed** | `sv-uvm-app/tests_e2e/run-e2e.mjs` (10/10 real-browser PASS), `sv-uvm-app/tests_e2e/cdp-driver.mjs`, `scripts/capture-store-screenshots.mjs` (15 real PNGs + SHA-256 manifest) |
| **Phase 2** | Freemium + IAP Entitlement Architecture, Commercial UI/UX, Dark/Light Theme & Native Mobile Polish | **Completed** | `src/utils/entitlements.js`, `src/pages/ProUpgradePage.jsx`, `src/components/PaywallBanner.jsx`, `src/components/MobileTabBar.jsx`, Free/Pro gating across Chapter/Waveform/RAL/MockExam/Agentic labs, Dark/Light Theme & Safe Area polish |
| **Phase 3** | ADV 3.0 Industrial Differentiator: Agentic DV Closed-Loop Lab | **Completed** | `src/data/agenticDvLabData.js`, `src/utils/agenticDvEngine.js`, `src/pages/AgenticDvLabPage.jsx` (`/agentic-dv-lab`) |
| **Phase 4** | Clean-room commercial bundle hardening, hygiene tests & RC verification | **Completed** | Hardened `export-commercial-bundle.mjs` (excludes legacy `bookKnowledge.js`/`githubCourses.js`/`rawUvmSrc.js`), `tests/entitlements.test.mjs`, `tests/agentic_dv_lab.test.mjs`, `tests/repo_hygiene.test.mjs`, `tests/release_qualification.test.mjs`, `docs/RELEASE_QUALIFICATION_MATRIX.md` |
| **Phase 5** | Signed iOS / Android physical device QA, StoreKit 2 / Play Billing credentials & Store submission | **Pending External Ops** | Apple Developer & Play Console setup, Sandbox IAP receipts, real device QA sign-off (`Tier 4–5 NOT_EXECUTED`) |

---

## 3. Five-Tier Release Qualification Policy

1. **Tier 1 (Unit, Data & Provenance Gate)**: All Node unit tests, 13,769 data assertions, 164/164 rights reviews, and entitlement/lab logic checks pass with 0 failures.
2. **Tier 2 (Browser E2E & Responsive Gate)**: Real browser E2E suite verifies desktop + mobile viewports, zero console/page errors, Freemium flows, all labs, Mermaid rendering, and theme switching.
3. **Tier 3 (Commercial Hygiene & Clean-Room Gate)**: Zero hardcoded user paths, zero secrets, zero runtime external CDNs, zero third-party PDFs in commercial allowlist, and SHA-256 manifest verified.
4. **Tier 4 (Signed Native Device & Sandbox IAP QA)**: Physical iPhone (TestFlight/Xcode signed) + Android (signed AAB/APK) QA checklist + real StoreKit 2 / Play Billing sandbox purchase & restore.
5. **Tier 5 (Store Production Qualification)**: App Store Connect & Google Play Console review approved and live.

Passing Tiers 1–3 qualifies a build as **`COMMERCIAL RELEASE CANDIDATE`**, never **`STORE PRODUCTION QUALIFIED`** until Tiers 4–5 are independently executed and archived.
