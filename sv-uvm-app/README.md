# sv-uvm-app — SystemVerilog, UVM & SoC 互動式學習前端應用程式

本目錄為 **SoC & SystemVerilog / UVM 互動式學習平台** 的 React + Vite 前端應用程式。完整專案說明請參閱上層根目錄的 [README.md](../README.md)。

## 產品化狀態

- 首次、最近與最佳章節測驗成績會儲存在本裝置；閱讀標記與測驗表現分開計算。舊的閱讀進度會自動匯入新版格式，不會自動上傳或跨裝置同步。
- 章節主範例區分「Icarus 回歸覆蓋」與「需完整 SystemVerilog／UVM 模擬器、尚未實測」；補充語法片段與教材參考輸出不冒充實測結果。
- 範例較多的章節會收合補充片段；首頁新增跨課程實戰路線。
- 商業上架前仍須完成[權利、隱私、原生測試與模擬證據檢查](../COMMERCIAL_RELEASE_CHECKLIST.md)。
- 164 個替換章節已具備審核紀錄；`CONTENT_RIGHTS_AUDIT.json` 的逐章雜湊會檢查內容是否在簽核後變動。這不等於獨立法律授權認證，第三方檔案與歷史仍需處理。
- iOS／Android 草稿打包執行 `npm run content:warn`，待審章節只會顯示警告。正式上架前請另執行 `npm run release:content-check`。
- 新增搜尋、收藏、章節筆記、限時模擬考／白板面試、波形／SVA 教學、RAL 互動教學與 DV 速查表。前端互動教學不等同 HDL 模擬器驗證。
- CI 產出的未簽名 IPA 與 debug APK 僅供後續簽章／測試準備，尚未完成商店發布與原生實機驗收。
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

