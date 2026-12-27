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
| **本機資料儲存** | 僅儲存於裝置 `localStorage`（`soc_learning_progress_v1`、`soc_entitlement_state_v1`、`soc_ui_theme_v1`） | 閱讀標記、前後測分數、錯題本、學習連勝日數與抓蟲紀錄；所有學習資料皆可於 `/privacy` 匯出、還原或清除 |
| **跨 App 追蹤 (ATT)** | **否（不需要 ATT 彈窗）** | 無 IDFA / Advertising ID 存取 |
| **外部網路請求** | 網站下載教材與離線資源，介面使用裝置字型；外部連結另開 | 離線完成後全站 275 章、Mermaid 圖表與 1,470 題可離線操作 |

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

### iPhone 優先驗收（2026-12-03）

先測公開網站的 Safari 與加入主畫面後的 PWA，再另測正式簽章的原生 App。不得把瀏覽器／PWA 通過填入下表的「iOS 實機」原生欄位。現有未簽名 IPA 不能直接當作已安裝、已送審的證據。

每次紀錄：提交 SHA、測試網址或原生版本／build、iPhone 型號、iOS 版本、執行模式（Safari／PWA／原生）、日期、測試人、PASS／FAIL／未測與截圖／錄影檔名。不要在證據中包含帳號密碼、簽章私鑰或個人資料。

1. Safari 開啟公開網站，確認首頁與 SV／UVM／SoC 各一章；依頁面提示加入主畫面。
2. 等待離線教材備妥，從主畫面開啟；切飛航模式，關閉後重開，確認章節、圖表及測驗仍可用。只看已開啟頁面不算通過。
3. 收藏、寫入章節筆記、完成一章測驗；關閉重開後確認資料保留。測一次答錯題，再到錯題本複習。
4. 匯出 JSON 備份並確認檔案可取得，再測匯入到空白測試環境；確認筆記、收藏、成績與考試紀錄。不可先清除唯一一份重要資料。
5. 分別操作模擬考（計時、交卷、診斷）、白板面試、波形／SVA、RAL 與速查表。切背景再返回，檢查計時與顯示是否一致。
6. 檢查橫向／直向、長程式碼捲動及複製、圖表縮放、外部連結、VoiceOver 與文字放大。

目前以上項目均為**待實機執行**。PWA 通過後仍須對原生版本重跑，特別是離線首次啟動、檔案匯入匯出與剪貼簿。

### 原生發布尚缺的外部條件

- 確認 Apple Developer 帳號及 App Store Connect 操作權限；不需要把密碼或私鑰貼到聊天。
- 建立正式簽章、版本／build 管理與測試分發流程；目前 CI 的 unsigned IPA 不是 TestFlight 成功紀錄。
- 商店隱私、年齡分級與定價須由負責人依最終版本確認。上方欄位是準備草案，不是已完成的商店申報。
- 廣告中的生成工程師畫面應與實錄分開標示；不得拿宣傳示意畫面代替商店要求的真實產品截圖。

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

商業原始碼匯出：在根目錄執行 `node scripts/export-commercial-bundle.mjs --out commercial-releases/rc-001`，每次使用新版本名稱。未納入 Flash 第三方檔案時會隱藏對應面板。一般 CI 仍建置完整專案，不能直接當成此精簡版。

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
npm run ios:setup  # 僅首次建立 iOS 專案
npm run ios:sync
npm run ios:open   # Xcode -> Product -> Archive -> Distribute App

# 3. 同步 Android（仍在 sv-uvm-app；需 Android Studio + Upload Keystore）
npm run android:setup   # 首次執行
npm run android:sync
npm run android:open    # Android Studio -> Build -> Generate Signed App Bundle (.aab)
```
