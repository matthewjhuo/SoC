# sv-uvm-app — SystemVerilog, UVM & SoC 互動式學習前端應用程式

本目錄為 **SoC & SystemVerilog / UVM 互動式學習平台** 的 React + Vite 前端應用程式。完整專案說明請參閱上層根目錄的 [README.md](../README.md)。

## 產品化狀態

- 首次、最近與最佳章節測驗成績會儲存在本裝置；閱讀標記與測驗表現分開計算。舊的閱讀進度會自動匯入新版格式，不會自動上傳或跨裝置同步。
- 章節主範例區分「Icarus 回歸覆蓋」與「需完整 SystemVerilog／UVM 模擬器、尚未實測」；補充語法片段與教材參考輸出不冒充實測結果。
- 範例較多的章節會收合補充片段；首頁新增跨課程實戰路線。
- 商業上架前仍須完成[權利、隱私、原生測試與模擬證據檢查](../COMMERCIAL_RELEASE_CHECKLIST.md)。
- 164 個原本匯入的章節已移除補充教材、改以獨立主範例命名並重新分組排序；它們仍帶有 `pending-originality-review` 標記，不能因此宣稱商業權利已清楚。
- 這 164 章現各有一段原創工程設計說明，並在根目錄 `CONTENT_RIGHTS_AUDIT.json` 有逐章雜湊與相似度紀錄。文字草稿不等於權利核准，仍需人工審查主範例、題目及原始碼歷史。
- iOS 草稿打包使用 `npm run content:warn`：164 章未完成審核時會在 Actions 顯示警告，但不阻擋打包。正式商業上架仍須執行嚴格的 `npm run release:content-check`，待審時會回傳失敗。
- 正式建置使用 Node 22.3+ 或 24.22+；Node 24.4.1 在此工作區曾於 Vite 轉換後異常退出，現在 `prebuild` 會先顯示版本錯誤而不是留下不明原因的失敗。

## 常用指令

```bash
# 安裝套件
npm install

# 啟動開發伺服器 (http://localhost:5173)
npm run dev

# 打包正式環境靜態檔案至 dist/
npm run build

# 本地預覽打包結果
npm run preview
```

