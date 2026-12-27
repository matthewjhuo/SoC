# Security, Privacy & Hygiene Model

## 1. Zero-PII & Data-Not-Collected Architecture

The platform is engineered to qualify for Apple App Store **Data Not Collected** and Google Play **No data collected** declarations (until optional cloud sync is introduced in a future major version):

- **No user registration or login accounts**
- **No analytics, ad networks, or cross-app tracking (IDFA / AAID / ATT not required)**
- **Device-local storage only**:
  - `soc_learning_progress_v1`: Reading status, quiz scores, wrong-question bank, notes, bookmarks, exam/interview history.
  - `soc_career_manager_v1`: Career manager entries.
  - `soc_entitlement_state_v1`: Cached subscription/unlock tier metadata (never stores credit card data or raw private keys).
  - `soc_ui_theme_v1`: User theme preference (`dark` / `light`).
- **Full user data sovereignty**: Users can export (`.json`), import/restore, or permanently wipe local learning data at `/privacy`.

---

## 2. In-App Purchase (IAP) Privacy & Security Boundary

- When connected to **Apple StoreKit 2** or **Google Play Billing 5+**, payment processing and receipt validation are handled exclusively by Apple / Google platform services (or an authorized receipt validation provider documented prior to store launch).
- The app never collects, transmits, or stores payment card numbers.
- Local preview mode (`mode: 'preview-local'`) is strictly a non-billing evaluation convenience when no native store bridge is attached; it cannot forge or assert verified store receipts.

---

## 3. Repository Hygiene & Runtime Security Controls

Enforced automatically by `scripts/audit-repo-hygiene.mjs` and `sv-uvm-app/tests/repo_hygiene.test.mjs`:

1. **Zero Hardcoded User Paths**: Commercial source files must not contain machine-specific absolute home paths.
2. **Zero Embedded Secrets**: Scans for API keys, private keys (`BEGIN ... PRIVATE KEY`), tokens, and signing credentials.
3. **Zero Runtime External CDN Dependencies**: `index.html`, stylesheets, and JS modules must not load executable scripts or fonts from external CDNs at runtime (all assets bundled locally for offline PWA & Capacitor operation).
4. **Zero Third-Party Copyright Leakage**: Commercial allowlist strictly blocks `.pdf` files, personal reference book markdowns, and third-party SPI Flash models.
5. **Development-Only Local EDA API**: `vite.config.js` binds strictly to `127.0.0.1`, enforces a 256 KiB payload limit, single-flight lock, and 10s execution timeout. It is never bundled into production `dist/` builds or mobile apps.
