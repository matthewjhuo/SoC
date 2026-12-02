# 商業化 App 上架前檢查清單

此文件是產品與工程檢查清單，不是法律意見。
所有 164 個實驗導向章節已由 `matthewjhuo` 完成逐章審讀簽核（`npm run release:content-check` 已通過）；**正式上架商店前仍須完成下方的歷史清查決策、實機 QA 與商店表單送審**。

## 發布前檢查項目

- [x] **相似度自動比對歸零**：已重構原本 3 個 UVM 章節（`uvm-cv-56`、`uvm-cv-66`、`uvm-cv-113`），`node sv-uvm-app/scripts/audit-source-overlap.mjs` 比對舊快照結果已達 **0 筆整段相符、0 筆 160 字元程式碼重合、0 筆 120 字元解說／測驗重合**。
- [x] **164 章逐章審核與技術初審簽核**：[CONTENT_RIGHTS_AUDIT.json](./CONTENT_RIGHTS_AUDIT.json) 全部 **164 / 164** 章已完成逐批技術審讀（對照 [IEEE 1800-2023](https://standards.ieee.org/ieee/1800/7743/) 與 [Accellera UVM 1.2](https://www.accellera.org/images/downloads/standards/uvm/uvm_users_guide_1.2.pdf)）並由 `matthewjhuo` 透過 [review-chapter.mjs](./sv-uvm-app/scripts/review-chapter.mjs) 完成逐章簽核（`npm run release:content-check` 通過）。任何章節內容若後續異動，雜湊檢查會自動重新攔截要求複審。
- [ ] **公開版本歷史與第三方檔案清查決策**：Git 目前仍保留舊教材的歷史提交，且倉庫根目錄另存有個人學習參考書 PDF/MD 檔案。在商業發布前，建議另建乾淨的商業發布分支／私有倉庫（僅含原創前端、測試與課程 JSON），由權利負責人決定舊歷史處理方式。
- [ ] **隱私與資料揭露（App 內頁已完成，待商店表單填報）**：已在應用內建立 `/privacy`（[PrivacyDisclosurePage.jsx](./sv-uvm-app/src/pages/PrivacyDisclosurePage.jsx)），如實揭露零個人資料收集、`localStorage` 本機儲存邊界、模擬實證範圍、支援聯絡方式，並支援學習紀錄匯出（`.json`）、匯入還原與清除；雙平台填報規格已整理於 [STORE_RELEASE_GUIDE.md](./STORE_RELEASE_GUIDE.md)。送審前請於 App Store Connect / Google Play Console 填寫一致表單。
- [ ] **模擬證據邊界**：發布流程實際執行 52 個 Icarus 相容主範例並全部 PASS；另外 223 個需完整 SystemVerilog／UVM 模擬器的主範例明確標示「尚未實際模擬」。若未來要宣稱全範例模擬驗證，需另接商用或支援 UVM 之 CI 模擬器並保留可重現日誌。
- [ ] **原生 App 實機 QA 測試**：請依 [STORE_RELEASE_GUIDE.md](./STORE_RELEASE_GUIDE.md) 第 5 節於 iOS／Android 實機逐項驗證離線快取、Safe Area、長程式碼剪貼簿、錯題本、JSON 備份匯出還原與螢幕旋轉。

## 上架品質門檻

- [x] **前後測分數追蹤、錯題本與學習連勝**：已於 [learningProgress.js](./sv-uvm-app/src/utils/learningProgress.js)、[HomePage.jsx](./sv-uvm-app/src/pages/HomePage.jsx)、[WrongQuestionBankPage.jsx](./sv-uvm-app/src/pages/WrongQuestionBankPage.jsx)（`/review`）與 `/privacy` 實作首次／最近／最佳分數前後測、個人錯題本複習、連續學習天數與 JSON 匯出／還原；明確區分「已閱讀標記」與「測驗成績」。
- [x] **289 個程式碼區塊來源與驗證清冊**：已建立 [CODE_BLOCKS_AUDIT.json](./CODE_BLOCKS_AUDIT.json) 與自動化測試 [code_blocks_audit.test.mjs](./sv-uvm-app/tests/code_blocks_audit.test.mjs)，精確區分 52 個 Icarus 已實測主範例與 237 個未實測區塊（合計 289 塊）。
- [x] **商業打包設定與上架指南**：已於 [capacitor.config.json](./sv-uvm-app/capacitor.config.json)、[package.json](./sv-uvm-app/package.json) 補齊 iOS / Android 雙平台 Capacitor 設定，強化 [CodeBlock.jsx](./sv-uvm-app/src/components/CodeBlock.jsx) WebView 剪貼簿備援，並完成 [STORE_RELEASE_GUIDE.md](./STORE_RELEASE_GUIDE.md)。
- [ ] 完成最終發布候選版本（RC）的商店截圖素材、定價／訂閱（若加 IAP 則補 StoreKit / Billing 與恢復購買）及官方上架規範終審。
