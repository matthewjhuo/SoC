# SoC & SystemVerilog / UVM 互動式學習平台

[![Live Site](https://img.shields.io/badge/🌐_線上學習網站-matthewjhuo.github.io/SoC-06D6A0?style=for-the-badge)](https://matthewjhuo.github.io/SoC/)
[![Deploy Pages](https://github.com/matthewjhuo/SoC/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/matthewjhuo/SoC/actions/workflows/deploy-pages.yml)
![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)
![SystemVerilog](https://img.shields.io/badge/IEEE_1800-SystemVerilog-00B4D8)
![UVM](https://img.shields.io/badge/IEEE_1800.2-UVM-7209B7)
![SoC](https://img.shields.io/badge/AMBA_APB%2FAHB-SoC_Design-FB8500)

> **立即開始學習（免登入、免安裝、支援離線 PWA）**：**<https://matthewjhuo.github.io/SoC/>**

從零開始，系統化掌握 **SystemVerilog (IEEE 1800)**、**UVM (IEEE 1800.2)** 與 **SoC 系統設計** 的互動式學習網站。結合各章節專屬的**實戰 RTL / Testbench 範例程式碼**、**精緻互動式 Mermaid 架構／時序／狀態圖**（支援縮放與全螢幕檢視）、**不重複多樣化章節測驗題庫**，以及 **APB-to-SPI Bridge & MX25L1605 SPI Flash 實戰驗證專案**，協助學習者系統性進階成為專業的 **SoC Design Verification (DV) Engineer**。

---

## ✨ 平台特色與課程模組

| 模組 | 內容規模 | 重點主題 |
| :--- | :--- | :--- |
| **1. SystemVerilog 基礎與進階** (`/sv/:id`) | **147 章節 · 147 張專屬圖表 · 755 題唯一測驗** | 資料型別、Arrays/Queues、OOP 多型、CRV 約束隨機、Concurrency/IPC、Interface & Clocking Block、Functional Coverage、SVA 斷言、DPI-C 與 Callbacks（對標 IEEE 1800 與 [chipverify.md](./chipverify.md)） |
| **2. UVM 驗證方法論** (`/uvm/:id`) | **117 章節 · 117 張專屬圖表 · 605 題唯一測驗** | UVM Component / Object 階層、Factory Override、`uvm_config_db`、12 Run-Time Phases & Objection、TLM 1.0/2.0 通訊、Sequence / Virtual Sequence / Arbitration、Scoreboard 與 RAL 暫存器模型（對標 IEEE 1800.2 與 [UVM.md](./UVM.md)） |
| **3. SoC 系統設計** (`/soc/:id`) | **11 大核心章節 · 22 張專屬圖表 · 110 題唯一測驗** | Arm Cortex-M 架構、記憶體映射與 Bit-Banding、AMBA AHB5/APB4 協議、匯流排基礎設施、CoreSight 除錯系統、WIC/SRPG 低功耗設計、外設開發、DMA 混合訊號與 RTOS 移植（對標 [SoCDesign_referencebook.md](./SoCDesign_referencebook.md)） |
| **4. APB-to-SPI & MX25L1605 實戰驗證專案** (`/soc-spi-project`) | **完整 RTL + UVM/SV TB** | 相容 Motorola S12SPIV3 之 `apb_spi.sv` 橋接器設計、UVM 驗證環境，以及整合自 `mx25l1605-spi-flash/` 的 16Mbit SPI Flash 驗證面板與 smoke test |
| **5. 我的 DV 實務案例** (`/experience`) | **實戰案例 × 課程串聯** | SPI/QSPI ownership、UCIe PHY training、PVT/SCU 低功耗驗證、PLL/Clock/Reset 時序 checker、Frequency Monitor 與系統級整合案例 |
| **6. DV 職涯指南與面試題庫** (`/career`, `/career-manager`, `/interview`) | **技能樹 + 實戰面試題庫** | IC 設計驗證工程師職涯路線、自我技能盤點管理、常見一線 IC 設計公司 SV/UVM 面試真題與詳解 |

### 🎨 教學內容品質亮點
- **章節專屬實戰程式碼（1,500+ 範例區塊）**：依各章主題編寫完整、附詳細註解的 SystemVerilog / UVM / RTL / SVA / C 範例，支援 Prism 語法高亮與一鍵複製；本機開發模式另支援直接呼叫 Icarus Verilog 模擬與 GTKWave 波形檢視。
- **高質感互動式 Mermaid 圖表（全站 286 張）**：全站 275 章皆配有專屬架構流程圖（`flowchart`）、時序互動圖（`sequenceDiagram`）、狀態轉移圖（`stateDiagram-v2`）或類別圖（`classDiagram`），搭配深色藍圖格線卡片、縮放（`60% ~ 200%`）與全螢幕檢視（支援 `Esc` 關閉），全數通過 Mermaid v11 Strict 語法驗證。
- **零重複多樣化測驗題庫（全站 1,470 題 100% 唯一）**：依各章實際語法與工程場景設計四選一測驗（涵蓋觀念辨析、程式碼輸出推演、Bug 除錯與實務取捨），杜絕模板重複題並附完整詳解。

---

## 📂 專案目錄結構

```text
SoC/
├── README.md                            # 專案說明文件
├── data_verify.test.mjs                 # SoC 11 章節結構與 110 題隨堂測驗自動化驗證腳本
├── scripts/
│   └── verify-integrity.mjs             # 全倉庫追蹤檔案（JSON/JS/JSX/PDF）與建置產物完整性稽核腳本
├── .github/workflows/
│   ├── deploy-pages.yml                 # 自動建置、驗證並部署至 GitHub Pages
│   └── ios-build.yml                    # 自動雲端 macOS 打包原生 iOS (.ipa & Xcode 專案)
├── mx25l1605-spi-flash/                 # MX25L1605 SPI Flash SystemVerilog 驗證環境 (iverilog)
│   ├── mx25L1605.v                      # DUT - 16Mbit SPI Flash 模型
│   └── verification/                    # interface / agents / scoreboard / sequences / test_cases / sim
└── sv-uvm-app/                          # 前端互動式學習平台主程式 (React 19 + Vite 6 + PWA)
    ├── index.html
    ├── package.json
    ├── vite.config.js                   # 支援 VITE_BASE_PATH 子路徑部署與本機 EDA API
    ├── scripts/                         # Mermaid 離線打包與 PWA Service Worker / 404 fallback 外掛
    ├── public/                          # 課程資料集 (sv/uvm/socChapters.json, interviewData.json) 與 PWA 圖示
    └── src/
        ├── App.jsx                      # 路由設定 (SV / UVM / SoC / SPI Project / Experience / Career / Interview)
        ├── components/                  # 共用元件 (Sidebar、CodeBlock、MermaidChart、Quiz、PwaControls 等)
        ├── pages/                       # 各功能頁面 (HomePage, ChapterPage, SocSpiProjectPage, ...)
        └── data/                        # 資料存取層與實務案例資料
```

---

## 🌐 線上瀏覽與 GitHub Pages 自動部署

- **公開網址**：<https://matthewjhuo.github.io/SoC/>（公開倉庫，任何人免登入即可直接以瀏覽器開啟）
- **自動部署流程**（[.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml)）：
  - 每次推送至 `main` 分支（或於 Actions 手動觸發），GitHub Actions 會自動執行 `npm ci`、以 `VITE_BASE_PATH=/SoC/` 建置正式版、執行 `node scripts/verify-integrity.mjs sv-uvm-app/dist` 驗證檔案完整性，並自動發佈至 GitHub Pages。
  - 內建 `404.html` SPA 路由 fallback 與 `BASE_URL` 資源解析，直接分享任何章節連結（如 `/SoC/sv/sv-ch1`、`/SoC/uvm/uvm-ch1`、`/SoC/soc/soc-ch3`）皆可正常載入。

---

## 🚀 本機開發與建置 (Getting Started)

### 1. 環境需求
- **Node.js** 建議使用 **22 LTS（>= 22.3）**；目前套件的 Node.js 需求已不適用於 Node 18。
- **npm** `>= 9.x`
- *(選用，僅本機執行模擬時需要)* **Icarus Verilog (`iverilog` / `vvp`)** 與 **GTKWave**

### 2. 安裝與啟動開發伺服器

```bash
cd sv-uvm-app
npm install
npm run dev
```

啟動後打開瀏覽器前往 `http://127.0.0.1:5173` 即可使用（本機開發模式會額外啟用 Verilog 線上編譯模擬與 GTKWave 按鈕）。

### 3. 建置正式版 (Production Build)

```bash
cd sv-uvm-app
npm run build
npm run preview
```

> 若在 Windows Node.js v24 環境遇到 Rollup 堆疊限制，可改以 `node --stack-size=4096 ./node_modules/vite/bin/vite.js build` 建置。

---

## 🧪 自動化資料與檔案完整性驗證

```bash
# 1. 驗證 SoC 11 章節結構、程式碼語言標籤與 110 題測驗完整性
node data_verify.test.mjs

# 2. 執行全課程品質檢查與 SoC 專用驗證
cd sv-uvm-app
npm test
cd ..

# 3. 先建置，再稽核全倉庫追蹤檔案與 PWA precache 清單
cd sv-uvm-app
npm run build
cd ..
node scripts/verify-integrity.mjs sv-uvm-app/dist
```

### 完整性檢查紀錄（2026-12-02）

本次驗證以本機提交 `81a07bba` 加上測試規則修正的工作目錄為基準。驗證結果如下：

| 檢查範圍 | 結果 |
| --- | --- |
| Git 追蹤檔案 | 470 / 470 可讀，無缺檔、無空檔 |
| JSON / Web Manifest | 14 份皆可解析 |
| JavaScript / JSX / MJS | 62 份皆通過 UTF-8 解碼與語法解析 |
| PDF | 8 份皆具備 PDF 檔頭與 EOF 標記；未逐頁檢查內容與排版 |
| 課程資料 | 275 章、1,470 題、286 張 Mermaid 定義、1,538 個程式碼區塊；本機圖片引用無缺檔 |
| SoC 專用驗證 | 11 章、110 題與章節欄位驗證通過 |
| 生產建置 | 成功；1,676 個模組，135 個離線預快取檔案 |
| Flash smoke test | Icarus Verilog 編譯成功；Read ID、Read Status、Write Enable 共 3 / 3 通過，成功產生 VCD |
| 全課程品質測試 | 修正後 13,769 / 13,769 通過，0 項失敗；另通過 SoC 專用驗證 |

先前的 380 項失敗來自 264 個 SV／UVM 章節的舊題數規則，以及 116 個 UVM 章節的固定標題要求。現在明確採用新版課程契約：SV／UVM 各前 10 個核心章節每章 7 題，進階章節每章 5 題，SoC 每章 10 題；IEEE 1800.2 導讀保留於 UVM 第一章驗證。另檢查章節總數、每章程式碼與圖表、全站題目唯一性、四個非空且不同的選項、整數答案索引與詳解。

GitHub Pages workflow 已在建置前加入 `npm test`。品質檢查失敗將阻止該次自動發布。測試資料路徑以腳本位置解析，因此也可從根目錄執行 `node sv-uvm-app/tests/data_quality.test.mjs`。

完整性腳本以 SHA-256 產生整體檔案清單指紋，並檢查建置檔案、PWA 預快取與圖示引用。這可驗證當次檔案可讀性與結構，但沒有原始可信校驗碼時，不能證明所有教材內容正確，亦不代表每段教學程式都已模擬。

GitHub Pages 為目前 README 指定的部署目標；先前另發布的 [Sites 版本](https://soc-dv-learning.felinemirth1.chatgpt.site/) 是獨立部署快照，不會隨本機修改自動更新。本次本機建置不等同已部署至任一公開網站，也未驗證 iOS 簽名安裝與實機離線流程。

---

## 📱 iOS App 安裝與原生打包指南 (PWA & Capacitor)

本專案同時支援 **iOS PWA 全螢幕離線 App** 與 **Capacitor 原生 iOS (Xcode / `.ipa`)** 兩種模式：

### 方式一：Safari / Chrome 安裝 PWA 離線 App（最推薦，免 Mac）
1. 在手機或電腦開啟 **<https://matthewjhuo.github.io/SoC/>**，等待上方狀態列顯示「離線教材已備妥」。
2. **iPhone / iPad Safari**：點擊「分享」➔ 選擇 **「加入主畫面 (Add to Home Screen)」**。
3. **電腦 Chrome / Edge / Android Chrome**：點擊網址列安裝圖示或「安裝 App」，即可獲得全螢幕獨立視窗與完整離線教材快取。

### 方式二：透過 GitHub Actions 自動雲端打包原生 `.ipa` 與 Xcode 專案
本倉庫內建 [.github/workflows/ios-build.yml](./.github/workflows/ios-build.yml)：
1. 推送至 `main` 分支（或手動觸發 workflow），GitHub `macos-latest` 會自動同步 Capacitor 並編譯未簽名 `.ipa`。
2. 至 Actions Artifacts 下載 `SoC-DV-iOS-App`，可透過 **Sideloadly / AltStore** 安裝，或以 Xcode 開啟 `ios/` 專案。

---

## 🛠️ 技術堆疊 (Tech Stack)

- **前端框架**：React 19、React Router v7
- **建置工具**：Vite 6、esbuild（Mermaid 離線分包）
- **程式碼高亮與圖表**：PrismJS（SystemVerilog / Verilog / C / Bash）、Mermaid.js v11（支援縮放與全螢幕）
- **離線與行動支援**：自訂 PWA Service Worker 預快取外掛、Capacitor 7 iOS
- **圖示與進度保存**：Lucide React、LocalStorage 學習進度追蹤 (`sv_uvm_progress`)
