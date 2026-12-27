# App Store Connect & Google Play Console 上架送審資料包（v1.1.0）

本文件對應機器驗證檔 [STORE_LISTING_METADATA.json](./STORE_LISTING_METADATA.json)，所有欄位長度、SKU 代碼、隱私聲明皆已透過 `sv-uvm-app/tests/store_readiness.test.mjs` 自動驗證與程式碼 100% 一致。

---

## 1. 雙平台基本資訊

| 欄位 | App Store Connect (iOS) | Google Play Console (Android) |
| :--- | :--- | :--- |
| **Bundle ID / Application ID** | `com.matthewjhuo.socdv` | `com.matthewjhuo.socdv` |
| **繁中名稱（≤ 30 字）** | `SoC DV — SV & UVM 驗證實戰` | `SoC DV — SV & UVM 驗證實戰` |
| **英文名稱（≤ 30 字）** | `SoC DV — SV & UVM Lab` | `SoC DV — SV & UVM Lab` |
| **iOS 副標題（≤ 30 字）** | `SystemVerilog、UVM 與 SoC 互動課` / `SystemVerilog, UVM & SoC Labs` | *(不適用)* |
| **Android 簡短說明（≤ 80 字）** | *(不適用)* | `275 章 SV/UVM/SoC 離線課程、1470 題測驗、協議波型 SVA 與 RAL 實驗室` |
| **主分類 / 次分類** | Education / Developer Tools | Education |
| **年齡分級** | `4+` | `Everyone` |
| **隱私權政策 URL** | `https://matthewjhuo.github.io/SoC/privacy` | `https://matthewjhuo.github.io/SoC/privacy` |
| **技術支援 URL** | `https://github.com/matthewjhuo/SoC/issues` | `https://github.com/matthewjhuo/SoC/issues` |
| **Apple Privacy Manifest** | `sv-uvm-app/ios-config/PrivacyInfo.xcprivacy`（自動複製進 Xcode 專案） | *(不適用)* |

---

## 2. In-App Purchase / Subscription SKU 設定清單

請於 App Store Connect（Subscriptions / In-App Purchases）與 Google Play Console（Monetize → Products）建立**完全相同**的 Product ID：

| Plan Key | Product ID | 類型 | 週期 / 試用 | 建議定價（TWD / USD） |
| :--- | :--- | :--- | :--- | :--- |
| `monthly` | `com.matthewjhuo.socdv.pro.monthly` | Auto-Renewable Subscription | 每月（`P1M`） | NT$120 / US$3.99 |
| `yearly` | `com.matthewjhuo.socdv.pro.yearly` | Auto-Renewable Subscription | 每年（`P1Y`）· 7 天免費試用 | NT$890 / US$29.99 |
| `lifetime` | `com.matthewjhuo.socdv.pro.lifetime` | Non-Consumable IAP | 一次性永久買斷 | NT$1,690 / US$49.99 |

> **Xcode 本地沙盒測試**：直接將 [SoCDv.storekit](../../sv-uvm-app/ios-config/SoCDv.storekit) 加入 Xcode Scheme → Run → Options → StoreKit Configuration，即可在無需 App Store Connect 網路連線下完整測試購買、續訂、取消與 Restore Purchases。

---

## 3. App Privacy & Google Play Data Safety 填報標準答案

- **Does this app collect user data?**：**No (`Data Not Collected`)**
- **Does this app share data with third parties?**：**No**
- **App Tracking Transparency (ATT) / IDFA / AAID**：**No（無須 ATT 彈窗）**
- **Account Creation / Account Deletion**：**不需要建立帳號**（因此不觸發 App Store 帳號刪除強制規定）
- **本機儲存說明**：所有進度、測驗、錯題本、筆記與授權快取皆存於裝置本機 `localStorage`，並於 App 內 `/privacy` 提供完整 JSON 匯出、還原與一鍵清除。

---

## 4. 商店截圖素材清單（真實產品截圖，非合成廣告）

由 `npm run release:screenshots` 自實際執行網站擷取並產生 SHA-256 校驗（`store-screenshots/SCREENSHOTS_MANIFEST.json`）：

- **App Store iPhone 6.7" (`1290×2796`)**：`store-screenshots/ios-iphone67/01-home.png` ~ `05-pro-upgrade.png`
- **Google Play Phone (`824×1830`)**：`store-screenshots/android-phone/01-home.png` ~ `05-pro-upgrade.png`
- **Web / Tablet 參考 (`1440×900`)**：`store-screenshots/desktop-web/01-home.png` ~ `05-pro-upgrade.png`

---

## 5. 送審人員說明（App Review Notes — 可直接貼上）

```text
No login or demo account is required.
- Free tier provides immediate offline access to SystemVerilog Ch 1-12, UVM Ch 1-10, SoC Design Ch 1-4, APB-to-SPI walkthrough, Cheat Sheet, Interview Flashcards, DV Interactive Studio starter labs, Waveform Lab scenarios 1-2, UVM RAL register 1 (SPI_CTRL), Agentic DV Lab Stage 1, and SoC Mock Exam.
- Tap any locked Pro chapter (e.g., SV Ch 15) or the Pro tab (/pro) to inspect subscription tiers (Monthly, Yearly with 7-day trial, Lifetime), auto-renewal/cancellation disclosures, Privacy Policy (/privacy), and Restore Purchases.
- All interactive Waveform/SVA, UVM RAL, and Agentic DV labs are clearly disclosed as offline educational models rather than commercial EDA simulators.
```
