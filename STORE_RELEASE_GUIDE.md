# App Store & Google Play 商業上架規格與實機 QA 指南

本文件整合 **SoC DV**（Bundle ID / Application ID：`com.matthewjhuo.socdv`）提交至 Apple App Store 與 Google Play 的上架資訊、隱私權營養標示、定價／商業模式規劃，以及送審前實機 QA 驗收表。

---

## 1. 雙平台基本識別與網址

| 欄位 | 建議設定值 |
| :--- | :--- |
| **App 名稱** | `SoC DV — SV & UVM 驗證實戰`（桌面簡稱：`SoC DV`） |
| **副標題（30 字內）** | `SystemVerilog、UVM 與 SoC 互動課` |
| **Bundle ID / Package Name** | `com.matthewjhuo.socdv` |
| **主分類 / 次分類** | Education（教育） / Developer Tools（開發者工具） |
| **年齡分級** | `4+`（App Store） / `Everyone`（Google Play） |
| **隱私權政策 URL** | `https://matthewjhuo.github.io/SoC/privacy` |
| **技術支援 URL** | `https://github.com/matthewjhuo/SoC/issues` |
| **官方網站 URL** | `https://matthewjhuo.github.io/SoC/` |

---

## 2. 隱私權營養標示（App Privacy / Data Safety）

| 項目 | 申報內容 | 對應實作依據 |
| :--- | :--- | :--- |
| **資料收集 (Data Collected)** | **不收集任何使用者資料 (Data Not Collected)** | 無登入帳號、無後端遙測、無第三方廣告 SDK |
| **本機資料儲存** | 僅儲存於裝置 `localStorage`（`soc_learning_progress_v1`） | 閱讀標記、前後測分數、錯題本、學習連勝日數；可於 `/privacy` 匯出與還原 `.json` 或清除 |
| **跨 App 追蹤 (ATT)** | **否（不需要 ATT 彈窗）** | 無 IDFA / Advertising ID 存取 |
| **外部網路請求** | 僅首次下載離線快取與字型（Google Fonts）；無使用者資料上傳 | 離線完成後全站 275 章、Mermaid 圖表與 1,470 題可離線操作 |

---

## 3. 商店說明與誠實揭露要點（避免審核退件）

- **核心價值賣點**：
  - 275 個系統化章節：SystemVerilog（147 章）、UVM（117 章）、SoC 系統設計（11 章）＋ APB-to-SPI / MX25L1605 實戰專案。
  - 286 張可縮放／全螢幕互動式硬體架構、時序與狀態機 Mermaid 圖。
  - 1,470 題唯一章節測驗、前後測進步追蹤、個人錯題本與每日學習連勝。
  - 完整離線教材與本機 JSON 備份匯出／還原。
- **如實揭露邊界**：
  - 明確說明行動 App 提供完整程式碼閱讀、複製、架構圖與互動測驗；RTL/UVM 模擬器（Icarus Verilog / 商用 EDA）須於桌面端執行。
  - 不將「已標記閱讀」宣傳為官方認證或模擬器驗證替代品。

---

## 4. 商業模式與定價規劃（可選方案）

| 方案 | 免費內容（Free） | 付費解鎖（Pro，建議一次性買斷或年訂閱） |
| :--- | :--- | :--- |
| **方案 A（買斷制，維護最單純）** | 公開 Web 版基礎免費試讀 | App 商店一次性買斷（例如 NT$290 / US$9.99）：完整離線 275 章、錯題本、面試題庫與未來更新 |
| **方案 B（Freemium + IAP）** | SV/UVM/SoC 前段基礎章節 + APB-SPI 專案導覽 | 解鎖全 275 章進階實驗、1,470 題完整題庫、個人錯題本與 DV 實務案例（需串接 StoreKit 2 / Google Play Billing 與「恢復購買」按鈕） |

> 若採用方案 B（IAP），送審前必須實作「恢復購買 (Restore Purchases)」並於 App 內清楚標示價格與自動續訂／退款條款（Apple Guideline 3.1.2）。

---

## 5. 送審前實機 QA 驗收清單（iOS & Android）

| 編號 | 測試項目 | 驗收標準 | iOS 實機 | Android 實機 |
| :--- | :--- | :--- | :---: | :---: |
| QA-01 | 首次啟動與離線快取 | 開啟首頁載入 275 章無白屏；切飛航模式仍可瀏覽 SV/UVM/SoC、圖表與作答 | [ ] | [ ] |
| QA-02 | 安全區域與旋轉適配 | 瀏海／動態島／底部 Home Indicator 無遮擋；直向與橫向旋轉不破版 | [ ] | [ ] |
| QA-03 | 長程式碼閱讀與複製 | 橫向捲動流暢；點擊「複製」按鈕於 WebView 成功寫入系統剪貼簿 | [ ] | [ ] |
| QA-04 | Mermaid 圖表互動 | 縮放（60%~200%）與全螢幕展開／關閉按鈕在觸控螢幕操作順暢 | [ ] | [ ] |
| QA-05 | 測驗、前後測與錯題本 | 交卷後正確記錄首次／最近／最佳分數；答錯題自動出現在 `/review` 並可重練移出 | [ ] | [ ] |
| QA-06 | 備份匯出、匯入與清除 | 於 `/privacy` 匯出 `.json`、清除紀錄、再匯入同一檔案可完整還原所有進度 | [ ] | [ ] |
| QA-07 | 外部連結與輔助使用 | GitHub Issues 連結正確開起外部瀏覽器；動態字體縮放與鍵盤／VoiceOver 焦點可用 | [ ] | [ ] |

---

## 6. 正式簽章打包指令

```bash
# 1. 送審前完整自動化門檻（全部須 0 錯誤）
cd sv-uvm-app
npm test
npm run test:labs
npm run release:content-check
cd ..
node scripts/verify-integrity.mjs

# 2. 同步 iOS（需 macOS + Xcode + Apple Developer 憑證）
cd sv-uvm-app
npm run ios:sync
npm run ios:open   # Xcode -> Product -> Archive -> Distribute App

# 3. 同步 Android（需 Android Studio + Upload Keystore）
cd sv-uvm-app
npm run android:setup   # 首次執行
npm run android:sync
npm run android:open    # Android Studio -> Build -> Generate Signed App Bundle (.aab)
```
