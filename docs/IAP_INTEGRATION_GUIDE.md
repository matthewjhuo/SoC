# Freemium & In-App Purchase (IAP) Integration Guide

This guide specifies the **Freemium + IAP/Subscription** product catalog, Free vs. Pro boundaries, native bridge contract, and App Store / Google Play compliance requirements for **SoC DV (`com.matthewjhuo.socdv`)**.

---

## 1. Product SKU Catalog

| Plan Key | Store Product ID (iOS & Android) | Type | Suggested Price (TWD / USD) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `monthly` | `com.matthewjhuo.socdv.pro.monthly` | Auto-Renewable Subscription | NT$120 / US$3.99 / mo | Flexible monthly access |
| `yearly` | `com.matthewjhuo.socdv.pro.yearly` | Auto-Renewable Subscription | NT$890 / US$29.99 / yr | Recommended (~38% savings), optional 7-day introductory trial |
| `lifetime` | `com.matthewjhuo.socdv.pro.lifetime` | Non-Consumable IAP | NT$1,690 / US$49.99 | One-time permanent unlock |

---

## 2. Free vs. Pro Entitlement Boundaries

Defined canonically in `sv-uvm-app/src/utils/entitlements.js`:

| Capability | Free Tier | Pro Tier |
| :--- | :---: | :---: |
| SystemVerilog Curriculum | Ch 1–12 (12 full chapters + quizzes) | All 147 chapters + 755 quizzes |
| UVM Curriculum | Ch 1–10 (10 full chapters + quizzes) | All 117 chapters + 605 quizzes |
| SoC System Design | Ch 1–4 (4 full chapters + quizzes) | All 11 chapters + 110 quizzes |
| APB-to-SPI Project, Cheat Sheet, Command Palette, Competency Radar, Privacy Backup | Full access | Full access |
| Protocol Waveform & SVA Lab | First 2 scenarios | All 12 cross-domain scenarios (APB/AHB/AXI4/SPI/SVA/CDC/I2C/CPU/DDR5/PCIe) + Bug Injection |
| DV Interactive Studio (`/dv-studio`) | SV Event Queue 1–2, UVM Phase normal/missing-raise, Bug-Hunt #1–2 | All 4 Event Queue scenarios, Objection hang mode, all 6 Bug-Hunt labs |
| IP Protocol Academy (`/ip-protocols`) | 5-Step Universal Playbook + 5 domain flagship protocols (I2C/I3C, AXI4, CPU Pipeline, DDR4/5, PCIe) | All 15 industrial protocols (adds UART, QSPI, CAN-FD, CHI, MOESI, GIC/MSI-X, DMA, USB4, 100G Ethernet, UCIe/CXL) |
| Silicon Calculators (`/dv-calculators`) & Daily Challenge (`/daily-challenge`) | Async FIFO, High-Speed Link Bandwidth & Daily 5-Question Sprint | All 5 calculators (adds UART Drift, DDR ns↔CK Timing, AXI 4KB Boundary Splitter) |
| Timed Mock Exam | `soc-focus` (15-question SoC preset) | All 4 presets (including 30-question full DV exam) + full diagnostics |
| UVM RAL Interactive Simulator | Register #1 (`SPI_CTRL`) 32-bit interactive simulation | All 5 registers (`RW/RO/WO/W1C/RC` + HW event injection) & IEEE 1800.2 codegen |
| **ADV 3.0 Agentic DV Closed-Loop Lab** | Stage 1 (Spec-to-Obligation) | All 4 industrial stages + qualification scoring |
| Wrong-Question Bank & Whiteboard Interview Mode | Standard preview | Full mastery loop & history |

---

## 3. Native Store Bridge Contract (`window.SoCDvBillingBridge`)

The React UI does not couple directly to any vendor SDK. To wire **Apple StoreKit 2** (via Capacitor plugin / RevenueCat / Glassfy) or **Google Play Billing 5+**, expose `window.SoCDvBillingBridge` before or during app bootstrap:

```js
window.SoCDvBillingBridge = {
  provider: 'storekit2', // or 'google-play-billing' | 'revenuecat' | 'web-stripe'
  async getEntitlement() {
    // Return { tier: 'free' | 'pro', planId: string | null, status: 'active' | 'expired' | 'none', expiresAt: string | null }
  },
  async purchase(productId) {
    // Launch native Apple/Google payment sheet and return updated entitlement + { ok: true, transactionId }
  },
  async restorePurchases() {
    // Sync active App Store / Play Store receipts and return updated entitlement
  },
  getManagementUrl() {
    // Optional platform subscription management URL
  },
};
```

When `window.SoCDvBillingBridge` is present:
- `entitlements.js` automatically switches from `preview-local` to `native-store` mode.
- The local preview unlock toggle is automatically hidden so production store builds strictly enforce verified store receipts.
- `src/utils/nativeBillingAdapter.js` automatically attaches `window.SoCDvBillingBridge` when Capacitor RevenueCat (`Capacitor.Plugins.Purchases` + `VITE_RC_IOS_API_KEY`/`VITE_RC_ANDROID_API_KEY`) or a direct Capacitor billing plugin (`Capacitor.Plugins.SoCDvBilling`) is present, and re-syncs live entitlements on app startup and foreground `visibilitychange` / `resume` events (downgrading expired/refunded subscriptions cleanly back to `free`).
- For Xcode local StoreKit 2 testing, load `sv-uvm-app/ios-config/SoCDv.storekit` in the Xcode Run Scheme.
- Apple's mandatory iOS Privacy Manifest is bundled at `sv-uvm-app/ios-config/PrivacyInfo.xcprivacy` and copied automatically by `.github/workflows/ios-build.yml` and `.github/workflows/store-release-signed.yml`.

---

## 4. Store Review Compliance Checklist (Apple Guideline 3.1.2 & Google Play)

- [x] Clear Free vs. Pro feature matrix on `/pro`
- [x] Visible subscription duration, price, auto-renewal, and cancellation notice on `/pro`
- [x] Accessible **Restore Purchases** action on `/pro` and in Paywall banner
- [x] Direct link to Privacy Policy (`/privacy`) and Subscription Management URLs (`apps.apple.com/account/subscriptions` / `play.google.com/store/account/subscriptions`)
- [ ] Register all 3 Product IDs in App Store Connect and Google Play Console
- [ ] Verify StoreKit 2 sandbox purchase, renewal, cancellation, and restore on physical iPhone (Tier 4)
- [ ] Verify Google Play License Testing purchase and restore on physical Android device (Tier 4)
