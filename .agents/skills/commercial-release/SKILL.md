---
name: commercial-release
description: Standard operating procedure for developing, verifying, capturing real screenshots, auditing hygiene, and exporting commercial release candidates for the SoC DV Learning Platform (Web/PWA + iOS + Android).
---

# SoC DV Commercial Release SOP

Use this skill whenever preparing a feature release, commercial clean-room export, or App Store / Google Play readiness audit.

## 1. Pre-Release Checklist

1. **Architecture & Entitlements**
   - Confirm Free vs. Pro tier gating in `sv-uvm-app/src/utils/entitlements.js`.
   - Verify `/pro` displays clear pricing tiers, auto-renewal disclosures, Restore Purchases, and Privacy Policy links.
   - Confirm no local preview bypass is left active when a native StoreKit 2 / Google Play Billing bridge is attached.

2. **Tier 1 — Deterministic Verification**
   - Run `cd sv-uvm-app && npm test && npm run release:content-check`.
   - Confirm 0 test failures, 164/164 approved chapters, 0 stale hashes, 0 overlaps.

3. **Tier 2 — Real Browser E2E Verification**
   - Run `cd sv-uvm-app && npm run test:e2e`.
   - Verify desktop and mobile viewports (`393x852`), dark/light theme toggle, search, Mermaid rendering, Freemium paywall + unlock preview, Agentic DV Lab, Mock Exam, Waveform Lab, RAL Lab, and Privacy JSON export.

4. **Tier 3 — Commercial Hygiene & Clean-Room Bundle**
   - Run `node scripts/audit-repo-hygiene.mjs` (zero hardcoded paths, zero secrets, zero runtime CDN leaks, zero PDFs in commercial allowlist).
   - Run `node scripts/verify-integrity.mjs`.
   - Run `node scripts/export-commercial-bundle.mjs --out commercial-releases/rc-<tag>` when cutting a release candidate.

5. **Store Screenshots (Real Product Only)**
   - Run `node scripts/capture-store-screenshots.mjs` to capture real product screenshots for iPhone, Android, and Desktop listings with SHA-256 manifest.

6. **Qualification Matrix Update**
   - Run `node scripts/release-qualification.mjs` to regenerate `docs/RELEASE_QUALIFICATION_MATRIX.md`.
   - Keep Tier 4 (signed iOS/Android physical device QA) and Tier 5 (Store review/approval) strictly marked `NOT_EXECUTED` until independently verified and evidenced.
