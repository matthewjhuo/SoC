---
description: SoC DV Commercial Learning Platform engineering governance, release gates, and AI collaboration rules (modeled after ADV 3.0).
---

# SoC DV Platform — Engineering & AI Workspace Rules (`AGENTS.md`)

This repository contains the **SoC & SystemVerilog / UVM Commercial Learning Platform** (`com.matthewjhuo.socdv`) targeting three synchronized channels: **Web / PWA**, **iOS App Store**, and **Google Play** under a **Freemium + IAP/Subscription** business model.

All engineering changes, content edits, tests, and release artifacts must follow the governance standards modeled after `matthewjhuo/geminicli_dv_agent` (ADV 3.0).

---

## 1. Non-Negotiable Governance Red Lines

1. **Honest Evidence Governance (No Silent Promotion)**
   - Never claim a validation tier has passed unless it was actually executed and observed in the current workspace or CI run.
   - Distinguish strictly between:
     - **Tier 1**: Deterministic Node unit & curriculum data tests (`npm test`, `npm run release:content-check`)
     - **Tier 2**: Real browser E2E & responsive/PWA verification (`tests_e2e/`)
     - **Tier 3**: Commercial bundle isolation, repo hygiene & integrity verification (`audit-repo-hygiene.mjs`, `export-commercial-bundle.mjs`, `verify-integrity.mjs`)
     - **Tier 4**: Signed iOS / Android physical-device QA & sandbox IAP receipt verification
     - **Tier 5**: App Store Connect & Google Play Console production submission & approval
   - Never represent frontend interactive teaching models (Waveform Lab, RAL Lab, Agentic DV Lab) as commercial EDA (VCS/Verdi/Xcelium) simulation results.
   - Never represent local preview IAP mode as a verified StoreKit 2 / Google Play Billing transaction.

2. **Commercial Clean-Room & Copyright Isolation**
   - Personal reference PDFs, converted book markdown files, and `mx25l1605-spi-flash/` third-party models must **never** enter the commercial release allowlist (`scripts/export-commercial-bundle.mjs`).
   - Any modification to the 164 audited lab-led chapters requires re-running `npm run release:content-check` and updating review records via `sv-uvm-app/scripts/review-chapter.mjs`.

3. **Zero Hardcoded Paths, Zero Secrets, Zero External Runtime CDNs**
   - Never commit user-specific absolute paths, API keys, private signing keys, keystores, `.p12`/`.mobileprovision` files, or credentials.
   - Runtime UI must function 100% offline after initial PWA/App asset installation without relying on third-party CDN scripts or fonts.

4. **Store Compliance (Apple Guideline 3.1.2 & Google Play Billing)**
   - Any Freemium paywall must clearly state free vs. Pro boundaries, pricing tiers, renewal/cancellation terms, Privacy Policy URL, and a working **Restore Purchases** action.
   - Store listing screenshots must be captured from the real running product (`scripts/capture-store-screenshots.mjs`), never substituted with synthetic marketing renders.

---

## 2. Standard Verification Commands

Run from repository root or `sv-uvm-app/`:

```bash
# Tier 1: Deterministic unit, curriculum, entitlement & audit checks
cd sv-uvm-app && npm test && npm run release:content-check

# Tier 2: Real browser E2E verification
cd sv-uvm-app && npm run test:e2e

# Tier 3: Hygiene, integrity & commercial clean-room dry run
node scripts/audit-repo-hygiene.mjs
node scripts/verify-integrity.mjs
node scripts/export-commercial-bundle.mjs

# Refresh 5-Tier Release Qualification Matrix
node scripts/release-qualification.mjs
```

---

## 3. Repository Layout & Ownership Boundaries

- `sv-uvm-app/src/` — React 19 + Vite 6 commercial web & Capacitor mobile application
- `sv-uvm-app/tests/` — Tier 1 deterministic unit & curriculum provenance tests
- `sv-uvm-app/tests_e2e/` — Tier 2 real-browser E2E test suite
- `scripts/` — Integrity, hygiene, commercial export, screenshot capture & qualification tools
- `docs/` — Architecture, Security & Privacy, IAP Integration, Known Limitations, and generated Release Qualification Matrix
- `.agents/skills/` — Reusable commercial release and QA engineering procedures
