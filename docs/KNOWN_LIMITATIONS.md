# Known Limitations & Honest Boundaries

In accordance with **Honest Evidence Governance** (modeled after ADV 3.0), this document explicitly states the current engineering and commercial boundaries of the platform.

1. **HDL / UVM Simulation Evidence Scope**
   - Of 275 primary chapter examples, **52** are verified via Icarus Verilog (`npm run test:labs`).
   - The remaining **223** primary examples rely on full IEEE 1800 / UVM 1.2 language features and are explicitly marked unverified in `CODE_BLOCKS_AUDIT.json` and the UI.
   - Interactive frontend laboratories (`/waveform-lab`, `/ral-lab`, `/agentic-dv-lab`) are deterministic educational models running in JavaScript, not commercial EDA simulators (VCS, Xcelium, Questa, Verdi).

2. **Billing & In-App Purchase Runtime State**
   - The Freemium entitlement engine (`src/utils/entitlements.js`), SKU catalog, Paywall UI, and `window.SoCDvBillingBridge` contract are implemented and unit/E2E tested.
   - Until Apple Developer / Google Play Console product IDs and a native Capacitor billing plugin (e.g., RevenueCat or StoreKit 2 / Play Billing plugin) are configured, the app runs in **`preview-local`** mode (non-billing demonstration). No real payments are processed in preview mode.

3. **Native Signing & Physical Device QA (Tier 4)**
   - GitHub Actions currently produces an **unsigned iOS `.ipa`** and an **Android debug `.apk`**.
   - Neither artifact substitutes for signed TestFlight / Google Play Internal Testing physical device QA.

4. **Local Development Node.js Version Note**
   - CI builds run on **Node 22 LTS**. On Windows workstations running `Node 24.4.1`, Vite production build is blocked by `sv-uvm-app/scripts/check-build-node.mjs` due to an observed Rollup/Vite transform exit issue; switch to Node 22.3+ or 24.22+ for local production builds.

5. **Repository Clean-Room Separation**
   - The working Git repository retains personal study reference PDFs and `mx25l1605-spi-flash/`. Before public commercial source publishing or store release, cut a clean release candidate via `node scripts/export-commercial-bundle.mjs --out commercial-releases/rc-<tag>` into an isolated private release repository.
