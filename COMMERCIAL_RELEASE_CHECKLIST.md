# 商業化 App 上架前檢查清單

此文件是產品與工程檢查清單，不是法律意見；目前狀態**不是已可上架**。
原生 iOS 產物流程會先執行 `npm run content:warn`：待審章節會顯示 GitHub Actions 警告，但不阻擋草稿 App 打包。正式商業上架前仍須另外執行會失敗的 `npm run release:content-check`，不能把草稿產物當成已核准版本。

## 發布前阻擋項目

- [ ] **教材權利清查**：已從公開課程資料移除原本擷取的補充程式碼、參考輸出與相應解說，並刪除舊的擷取腳本和來源快照；保留來源 URL 索引供稽核，不把歷史來源偽裝成原創。SV/UVM 的 164 個實驗導向章節仍標記 `pending-originality-review`：須逐章審查留下的主範例、測驗、文字與圖解，必要時再改寫，並盤點其他書籍、資料表、圖片與第三方專案的權利。ChipVerify [官方條款](https://chipverify.com/info/terms-and-conditions)要求重製、再散布或嵌入內容先取得書面許可；改名及重新排序不構成授權。
- [ ] **公開版本歷史清查**：Git 目前仍保留舊教材的歷史版本。即使工作樹已刪除來源快照，公開倉庫歷史與已部署的網站版本可能仍可取得舊內容；在商用發布前，應由權利／發布負責人決定合適的移除、通知與版本處理方式，不要在未審核下直接改寫共享 Git 歷史。
- [x] **相似度自動比對歸零**：已重構原本 3 個 UVM 章節（`uvm-cv-56`、`uvm-cv-66`、`uvm-cv-113`）的建構子與 `build_phase` 實作，`node sv-uvm-app/scripts/audit-source-overlap.mjs` 比對舊快照結果已達 **0 筆整段相符、0 筆 160 字元程式碼重合、0 筆 120 字元解說／測驗重合**。此檢查仍不能證明原創性或取代人工授權審查。
- [ ] **逐章審核紀錄**：[CONTENT_RIGHTS_AUDIT.json](./CONTENT_RIGHTS_AUDIT.json) 列出 164 章各自的內容雜湊、比對命中、模擬類型及待審狀態；任何章節內容更動都會使測試失敗，直到重新產生稽核紀錄。已提供人工逐章審查與單章簽核輔助工具 `node sv-uvm-app/scripts/review-chapter.mjs`（支援 `--status`、`--inspect <id>`、`--signoff <id>` 並禁止批次盲簽）；每章仍須由人類審核者親自審讀並填入審核者、日期與權利依據。
- [ ] **技術審讀**：164 段新寫的工程說明以各章獨立實驗為情境，術語可對照 [IEEE 1800-2023](https://standards.ieee.org/ieee/1800/7743/) 與 [Accellera UVM 使用指南](https://www.accellera.org/images/downloads/standards/uvm/uvm_users_guide_1.2.pdf)。標準資料可供核對技術正確性，但不授權複製其中的文字或圖表；仍須檢查本專案說明、測驗及程式碼的品質與來源。
- [ ] **隱私與資料揭露（App 內頁已建立，待商店頁對齊）**：已在應用內建立 `/privacy`（[PrivacyDisclosurePage.jsx](./sv-uvm-app/src/pages/PrivacyDisclosurePage.jsx)）與側邊欄入口，如實揭露零個人資料收集、`localStorage` 本機儲存邊界、範例模擬實證範圍、支援聯絡方式，並提供學習紀錄匯出（`.json`）與清除功能。正式送審前仍須於 App Store Connect / Google Play Console 填寫一致的隱私權表單與外部聯絡信箱。
- [ ] **模擬證據**：發布流程執行 52 個 Icarus 相容主範例；另外 223 個需要完整 SystemVerilog／UVM 模擬器，目前維持「未實測」標示。若要宣稱全範例驗證，需提供模擬器、UVM 函式庫、授權與可重現的 CI 結果。
- [ ] **原生 App 測試**：在目標 iOS／Android 實機驗證離線下載、更新、剪貼簿、長程式碼閱讀、測驗保存、旋轉與輔助使用功能。PWA／Capacitor 可以打包，不代表商店審核已通過。

## 上架品質門檻

- [x] **前後測分數追蹤與閱讀分離**：已於 [learningProgress.js](./sv-uvm-app/src/utils/learningProgress.js)、[HomePage.jsx](./sv-uvm-app/src/pages/HomePage.jsx) 與 `/privacy` 建立首次／最近／最佳測驗平均與進步幅度追蹤，且明確區分「閱讀進度」與「測驗成績」，不將「標記已閱讀」描述成能力認證，並支援本機紀錄匯出與清除。
- [x] **289 個程式碼區塊來源與驗證清冊**：已建立 [CODE_BLOCKS_AUDIT.json](./CODE_BLOCKS_AUDIT.json) 與自動化測試 [code_blocks_audit.test.mjs](./sv-uvm-app/tests/code_blocks_audit.test.mjs)，精確區分 52 個 Icarus 已實測主範例、223 個需完整 SV/UVM 之未實測主範例、3 個 DPI-C 伴隨檔與 11 個 SoC 參考設計區塊（合計 289 塊），確保不將未實測區塊混算入已驗證數。
- [ ] 執行 `npm test`、`npm run test:labs` 與正式建置／完整性檢查；保留每次正式發布候選版本的 CI 記錄及產物版本。
- [ ] 完成各平台的商店素材、價格／訂閱方案、客服與退款流程審查，並在提交前重新核對當時的官方上架規則。
