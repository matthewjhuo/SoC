# SoC & SystemVerilog / UVM 互動式學習平台

[![Live Site](https://img.shields.io/badge/🌐_線上學習網站-matthewjhuo.github.io/SoC-06D6A0?style=for-the-badge)](https://matthewjhuo.github.io/SoC/)
[![CI Validation](https://github.com/matthewjhuo/SoC/actions/workflows/ci-validation.yml/badge.svg)](https://github.com/matthewjhuo/SoC/actions/workflows/ci-validation.yml)
[![Deploy Pages](https://github.com/matthewjhuo/SoC/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/matthewjhuo/SoC/actions/workflows/deploy-pages.yml)
![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)
![SystemVerilog](https://img.shields.io/badge/IEEE_1800-SystemVerilog-00B4D8)
![UVM](https://img.shields.io/badge/IEEE_1800.2-UVM-7209B7)
![SoC](https://img.shields.io/badge/AMBA_APB%2FAHB-SoC_Design-FB8500)

> **立即開始學習（免登入、免安裝、支援離線 PWA）**：**<https://matthewjhuo.github.io/SoC/>**

> **商業化與發布狀態（2026-12-30 · ADV 3.0 五層資格分級 · M1–M5 Web Release）**：Web / PWA 正式學習網站已上線，目前為 **`COMMERCIAL RELEASE CANDIDATE`**（Tier 1 單元／負向／評量／課程資料／UX 單元測試與 EDA 回歸、Tier 2 實機瀏覽器 Core E2E 26/26 + Real Browser-to-Runner E2E 24/24 + 線上 20/20 Production Smoke Test、Tier 3 乾淨室衛生稽核 0 violations 皆已通過；**Tier 4 簽章實機與 Sandbox IAP 驗收、Tier 5 雙平台商店審查上線嚴格維持 `NOT_EXECUTED`**）。
> - **原創性與版權簽核**：164 / 164 改編章節已完成人工審核簽核（`0` pending、`0` stale hashes、`npm run release:content-check` PASS）。
> - **多層 EDA 驗證狀態**：`pyslang 12.3.0`（L1）275/275 主範例 + 11/11 Foundation + APB-SPI 通過；`Icarus Verilog 12.x`（L3）52 章主實驗 + 11 章 Foundation + APB-SPI 通過（另 223 個完整 SV/UVM 主範例誠實標示為未經 Icarus 模擬）；`Verilator 5.x`（L4）22/22 Mandatory Cross-Simulation（11 SoC + 11 Foundation）雙模擬器實測通過；FIFO Mutation Engine 12/12 Mutants 100% 偵測；Mini SoC SPI 8/8 Cross Matrix 與 IRQ 8/8 Actual Coverage 雙模擬器實測通過。
>
> **工程治理與規格文件總覽**：[開發計畫](./DEVELOPMENT_PLAN.md) · [系統架構](./docs/ARCHITECTURE.md) · [五層發布資格矩陣](./docs/RELEASE_QUALIFICATION_MATRIX.md) · [M5 UI/UX 改造報告](./M5_UX_REDESIGN_REPORT.md) · [M4 最終發布報告](./M4_FINAL_RELEASE_REPORT.md) · [Playground 架構](./PLAYGROUND_ARCHITECTURE.md) · [評量模式規格](./ASSESSMENT_MODE_SPEC.md) · [Mutation Testing 規格](./MUTATION_TESTING_SPEC.md) · [五維學習證據規格](./LEARNING_EVIDENCE_SPEC.md) · [跨平台 Hash 規格](./CROSS_PLATFORM_HASH_SPEC.md) · [模擬器相容矩陣](./SIMULATOR_COMPATIBILITY_MATRIX.md) · [Freemium 與 IAP 指南](./docs/IAP_INTEGRATION_GUIDE.md) · [資安與隱私模型](./docs/SECURITY_AND_PRIVACY_MODEL.md) · [已知限制](./docs/KNOWN_LIMITATIONS.md) · [變更日誌](./CHANGELOG.md) · [實機上架指南](./STORE_RELEASE_GUIDE.md)

### 最新功能與里程碑（2026-12-30 · M4 評量可信度閉環 + M5 Learning Experience & UI/UX Redesign）

- **M5 — 學習體驗與 UI/UX 全面升級**：
  - **架構圖與波形圖可讀性升級**：所有 Mermaid 架構／時序／狀態圖預設自動填滿可用寬度、字級 ≥ 14px，支援滑鼠滾輪縮放（`50%–300%`）、拖曳平移、雙指縮放、點擊一鍵全螢幕與訊號路徑語意色碼（Clock／Reset／Data／Verification／Error）圖例；`WaveformViewer` 同步支援全螢幕與滾輪縮放。
  - **沉浸式閱讀模式**：章節頁內建一鍵**專注模式**（隱藏側邊欄）、自訂字級（`14–22px`）與行距、即時閱讀進度條、桌面版右側浮動 ScrollSpy 目錄、程式碼全螢幕閱讀、文字反白一鍵標記重點同步筆記，以及教材與實驗左右分割畫面。
  - **個人化首頁與中文優先導覽列**：首頁上方聚焦「**繼續學習** / **今天的學習任務** / **目前能力與進度**」3 大核心卡片；287 章側邊欄改為中文標題優先、英文專有名詞移至副標與 Tooltip，並標示閱讀（`✓`）與測驗達標（`Q`）狀態。
  - **Playground 類 VS Code 三欄 IDE 工作區（`/playground`）**：頂部精簡工具列（Simulator / Compile / Run & Grade / Stop / 面板開關）、左側（Project / Files / Specification）、中央（CodeMirror 6 Editor）、右側（Assessment / Verification Plan / RTL Mutants）與底部 Console / Results / Waveform / Evidence Dock；安裝精靈於 Runner 連線或收合後自動收斂。
- **M4 — 6 大互動驗證專案、Mini SoC 整合與 14 維度工程能力矩陣（`/playground` · `/portfolio`）**：
  - 6 個完整互動驗證專案全面接入 Verification Playground，支援四種評量模式（Demonstration / Guided Lab / RTL Challenge / Verification Challenge）、Canonical Source Comparison、Trusted Mutation Manifest 與 Fail-Closed 學分資格引擎。
  - **Mini SoC 完整整合驗證**：真實 3-state APB Bridge FSM、UART/SPI Controller、SPI Mode 0–3 × MSB/LSB 8/8 Cross Matrix 與 IRQ HW-Set / SW-W1C 8/8 Actual Coverage（Icarus + Verilator 雙模擬器實測通過）。
  - **14 維度 DV 工程能力矩陣與 Final Assessment（`/portfolio`）**：綁定 `final-credit-arbiter-v1`、真實黃金 DUT + 4 Mutants 模擬、強制綁定 `reviewedRunId` / `reviewedTbHash` 人工核准與正式 JSON Export/Import。
  - 本機隔離模擬服務（`scripts/local-sim-runner.mjs`，嚴格僅綁定 `127.0.0.1:4179`，支援 Icarus Verilog & Verilator；Remote Runner 維持 `BLOCKED`）。
- **學習智慧引擎與五維證據模型（`/dashboard` · `/diagnostic` · `/bootcamp`）**：
  - **Foundation Chapter 0（`/foundation/:id`）**：12 章零基礎數位邏輯與 SystemVerilog 入門（60 題原創測驗、11/11 雙模擬器 L4 通過）。
  - **20 題獨立入學診斷**、**4 條職涯路徑**、**24 週 Bootcamp 雙軌制**（Standard Track ~169h / Professional Track ~350h）。
  - **五維學習證據分離**（Reading / Knowledge / Lab Execution / Debug / Project）：閱讀與測驗 100% 絕不自動換算為實作或專案學分；支援 Schema v1 → v5 無損遷移與備份還原。
- **既有商業與進階實戰模組**：
  - **Freemium + IAP 訂閱中心（`/pro`）**、**ADV 3.0 Agentic DV Lab（`/agentic-dv-lab`）**、**IP Protocol Academy（`/protocols`）**、**vPlan & SVA Studio（`/vplan-studio`）**、**DV Studio（`/dv-studio`）**、**Silicon Calculators & Daily Challenge（`/calculators`）**、深淺色主題切換與行動版 Safe Area 適配。
- **誠實邊界聲明**：
  - `/waveform-lab`、`/ral-lab` 與 `/agentic-dv-lab` 為 100% 離線前端確定性教學模型，不等同商用 EDA（VCS / Verdi / Xcelium）簽核結果。
  - `scripts/local-sim-runner.mjs` 僅供開發者本機 `127.0.0.1` 執行，非公開多租戶 OS-level 沙盒；未授權前絕不對外公開部署程式碼執行 API。
  - GitHub Actions 產出之未簽名 iOS IPA 與 Android APK 不得替代 Tier 4 實體機簽章 QA 與 Tier 5 商店審查。

從零開始，系統化掌握 **SystemVerilog (IEEE 1800)**、**UVM (IEEE 1800.2)** 與 **SoC 系統設計** 的互動式學習網站。結合各章節專屬的**實戰 RTL / Testbench 範例程式碼**、**精緻互動式 Mermaid 架構／時序／狀態圖**（支援縮放與全螢幕檢視）、**不重複多樣化章節測驗題庫**，以及 **APB-to-SPI Bridge & MX25L1605 SPI Flash 實戰驗證專案**，協助學習者系統性進階成為專業的 **SoC Design Verification (DV) Engineer**。

---

## ✨ 平台特色與課程模組

| 模組 | 內容規模 | 重點主題 |
| :--- | :--- | :--- |
| **0. Foundation 數位邏輯與 SV 入門** (`/foundation/:id`) | **12 章節 · 11 個 L4 實作 · 60 題測驗** | 專為零基礎與轉職者設計的數位邏輯、二進位／補數、組合／時序電路與 SystemVerilog 基礎，11/11 實作通過 Icarus + Verilator 雙模擬器實測 |
| **1. SystemVerilog 基礎與進階** (`/sv/:id`) | **147 章節 · 147 張圖表 · 755 題測驗** | 以數位電路、資料容器、可複用物件、激勵、並行控制、介面、覆蓋率及斷言組成工程能力路線；舊版外部教材來源索引只保留在[權利清查資料](./chipverify.md)，不作為課程大綱。 |
| **2. UVM 驗證方法論** (`/uvm/:id`) | **117 章節 · 117 張圖表 · 605 題測驗** | 以交易物件、代理元件、序列、生命週期、工廠與組態、TLM、RAL 和報告機制組成工程能力路線；技術術語依 IEEE 1800.2。 |
| **3. SoC 系統設計** (`/soc/:id`) | **11 大核心章節 · 22 張專屬圖表 · 110 題唯一測驗** | Arm Cortex-M 架構、記憶體映射與 Bit-Banding、AMBA AHB5/APB4 協議、匯流排基礎設施、CoreSight 除錯系統、WIC/SRPG 低功耗設計、外設開發、DMA 混合訊號與 RTOS 移植（11/11 雙模擬器 L4 實測通過） |
| **4. Interactive Verification Playground** (`/playground`) | **6 大驗證專案 + Mutation Engine + VCD IDE** | 類 VS Code 三欄工作區、CodeMirror 6 多檔編輯、四種評量模式、雙向自動評分、完整 Mutation Manifest 與全螢幕 Web Worker VCD 波形檢視器 |
| **5. 學習智慧儀表板、診斷與作品集** (`/dashboard`, `/diagnostic`, `/portfolio`) | **20 題診斷 · 4 路徑 · 24 週雙軌 · 14 維能力** | 五維證據模型（Reading / Knowledge / Lab / Debug / Project）、14 維度 DV 工程能力矩陣、Final Assessment 流程、Standard (~169h) / Professional (~350h) 雙軌 Bootcamp |
| **6. APB-to-SPI & MX25L1605 實戰驗證專案** (`/soc-spi-project`) | **完整 RTL + UVM/SV TB** | 相容 Motorola S12SPIV3 之 `apb_spi.sv` 橋接器設計、UVM 驗證環境，以及整合自 `mx25l1605-spi-flash/` 的 16Mbit SPI Flash 驗證面板與 smoke test |
| **7. DV 互動工作室、協議學院與面試模擬考** (`/dv-studio`, `/protocols`, `/agentic-dv-lab`, `/interview`, `/mock-exam`) | **15 協議 · 4 模擬考 · 4 ADV 關卡** | IEEE 1800 排程模擬、UVM Phase/Objection、6 題抓蟲實戰、15 種主流 IP 協議、vPlan & SVA Studio、面試翻卡與限時白板 |

### 🎨 教學內容品質亮點
- **全站 287 章節與 164/164 原創性人工簽核**：包含 12 章 Foundation、147 章 SV、117 章 UVM、11 章 SoC；全部 164 篇改編章節均已完成人工審核簽核且 `0` stale hashes。
- **多層級真實 EDA 驗證**：`pyslang 12.3.0`（L1）全數通過 275 主範例 + 11 Foundation + APB-SPI；`Icarus Verilog 12.x`（L3）回歸通過 52 主範例 + 11 Foundation + APB-SPI；`Verilator 5.x`（L4）強制雙模擬器 Cross-Simulation 通過 22/22（11 SoC + 11 Foundation）；另有 223 個完整 SV/UVM 主範例誠實標示為需完整商用 SV/UVM 模擬器驗證。
- **互動式 Mermaid 圖表（全站 286 張）**：預設滿寬渲染、字級 ≥ 14px，支援滾輪縮放（`50% ~ 300%`）、拖曳平移、雙指縮放、點擊全螢幕檢視（`Esc` 關閉）與訊號路徑語意配色圖例。
- **零重複多樣化測驗題庫（1,530 題章節測驗 + 20 題獨立診斷題）**：通過嚴格 Quiz Quality Gate（`0` Answer Hint Leakage、`0` 重複題、Core 題組 `Unique Longest = 27.19%`），杜絕模板重複題並附完整詳解。

---

## 📂 專案目錄結構

```text
SoC/
├── README.md                            # 專案說明文件
├── AGENTS.md                            # ADV 3.0 商業工程治理與 AI 協作規範
├── CONTENT_RIGHTS_AUDIT.json            # 164/164 章節原創性與人工簽核稽核紀錄
├── CODE_BLOCKS_AUDIT.json               # 全站程式碼區塊 L0–L4 驗證等級清冊
├── data_verify.test.mjs                 # SoC 11 章節結構與 110 題隨堂測驗自動化驗證腳本
├── docs/
│   ├── RELEASE_QUALIFICATION_MATRIX.md  # ADV 3.0 五層發布資格矩陣
│   └── evidence/                        # pyslang / Icarus / Verilator / FIFO / E2E 實測證據
├── scripts/
│   ├── local-sim-runner.mjs             # 本機 127.0.0.1 隔離模擬與評分服務 (Icarus + Verilator)
│   ├── release-qualification.mjs        # Fail-Closed 五層發布資格矩陣產生與新鮮度驗證器
│   ├── verify-sv-pyslang.py             # pyslang 12.3.0 L1 靜態解析與展開驗證
│   ├── verify-verilator-cross-sim.mjs   # 22/22 Mandatory Verilator 雙模擬器實測回歸
│   ├── verify-fifo-project.mjs          # FIFO Golden RTL + 12 Mutants 自動評分回歸
│   ├── audit-quiz-quality.mjs           # 測驗品質嚴格閘門 (Leakage / Unique Longest)
│   ├── audit-repo-hygiene.mjs           # 商業乾淨室零密鑰／零絕對路徑／零外部 CDN 稽核
│   ├── verify-integrity.mjs             # 全倉庫追蹤檔案與建置產物完整性稽核
│   └── lib/                             # sourceHash / mutationEngine / autoGrader / evidenceProvenance
├── .github/workflows/
│   ├── ci-validation.yml                # 19-Step 完整工程 CI 驗證（非部署，含 Pages Dry-Run）
│   ├── deploy-pages.yml                 # 固定工具版本之 GitHub Pages 正式建置與部署
│   ├── ios-build.yml                    # 自動雲端 macOS 打包原生 iOS (.ipa & Xcode 專案)
│   └── android-build.yml                # 自動雲端打包原生 Android (.apk & Android 專案)
├── mx25l1605-spi-flash/                 # MX25L1605 SPI Flash SystemVerilog 驗證環境（商業精簡版排除）
└── sv-uvm-app/                          # 前端互動式學習平台主程式 (React 19 + Vite 6 + PWA)
    ├── index.html
    ├── package.json
    ├── vite.config.js                   # 支援 VITE_BASE_PATH 子路徑部署
    ├── scripts/                         # Mermaid 離線打包、PWA Service Worker、review-chapter.mjs
    ├── public/                          # 課程資料集 (foundation/sv/uvm/socChapters.json, curriculumGraph.json)
    ├── tests/                           # 34 支 Tier 1 單元、負向、評量、資格與資料品質測試套件
    ├── tests_e2e/                       # Core E2E (26 例) 與 Real Browser-to-Runner E2E (23 例)
    └── src/
        ├── App.jsx                      # 路由設定 (Foundation/SV/UVM/SoC/Playground/Dashboard/Diagnostic/Pro/...)
        ├── components/                  # 共用元件 (SvCodeEditor, WaveformViewer, MermaidChart, Quiz, ...)
        ├── pages/                       # 各功能頁面 (VerificationPlaygroundPage, LearningDashboardPage, ...)
        ├── utils/                       # dvCompetencyRubric, submissionQualification, vcdParser, learningProfileStorage
        ├── workers/                     # Web Worker 非同步 VCD 解析器 (vcdParser.worker.js)
        └── data/                        # FIFO 專案、12 Mutants、評量 Fixtures、24 週 Bootcamp 與診斷題庫
```

---

## 🌐 線上瀏覽與 GitHub Pages 自動部署

- **公開網址**：<https://matthewjhuo.github.io/SoC/>（公開倉庫，任何人免登入即可直接以瀏覽器開啟）
- **雙軌 CI / 部署流程**：
  - **非部署完整工程 CI**（[.github/workflows/ci-validation.yml](./.github/workflows/ci-validation.yml)）：所有 PR 與開發分支皆在固定環境 `ubuntu-24.04` + Node `22.14.0` + Python `3.12` + `pyslang 12.3.0` + `iverilog 12.x` + `verilator 5.x` 上執行 19 個驗證步驟（含全部 Tier 1、Quiz Strict Gate、164/164 Rights Check、Hygiene、L1/L3/L4 模擬、FIFO 12 Mutants、Core E2E + Real Runner E2E、Fail-Closed Release Qualification 與非部署 Pages `/SoC/` Dry-Run），並上傳完整證據 Artifact。
  - **正式網站部署**（[.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml)）：推送至 `main` 後，於相同固定工具鏈下先完整通過全部品質、版權、靜態解析與雙模擬器回歸閘門，再以 `VITE_BASE_PATH=/SoC/` 建置正式版、驗證檔案完整性與 Bundle Size，並發佈至 GitHub Pages。
  - 內建 `404.html` SPA 路由 fallback 與 `BASE_URL` 資源解析，直接分享任何章節或工具連結（如 `/SoC/playground`、`/SoC/dashboard`、`/SoC/sv/sv-ch1`、`/SoC/soc/soc-ch3`）皆可正常載入。

---

## 🚀 本機開發與建置 (Getting Started)

### 1. 環境需求
- **Node.js** 使用 **22 LTS（>= 22.3）**；本機已驗證 24.22.3 可建置，24.4.1 會在 Vite 轉換後無訊息退出。根目錄 `.nvmrc` 固定 22，`prebuild` 會對未驗證的版本給出明確錯誤。
- `scripts/verify-integrity.mjs` 只會把五個已知退役的來源檔列於 `deletedTracked`；其他追蹤檔若缺失仍列入 `errors`，避免掩蓋真正的檔案損壞。
- **npm** `>= 9.x`
- *(選用，僅本機執行模擬時需要)* **Icarus Verilog (`iverilog` / `vvp`)** 與 **GTKWave**

完整專案可從根目錄執行 `node scripts/test-flash.mjs`，驗證 Flash ID、狀態暫存器與寫入致能。輸出留在 `.tmp/flash-*`。商業精簡版不包含這個第三方模型，匯出步驟見 [上架指南](STORE_RELEASE_GUIDE.md)。

### 2. 安裝與啟動開發伺服器（含選用本機模擬服務）

```bash
# 啟動前端學習平台 (http://127.0.0.1:5173)
cd sv-uvm-app
npm install
npm run dev

# (選用) 於另一終端機啟動 /playground 專用本機模擬與自動評分服務 (僅綁定 127.0.0.1:4179)
node scripts/local-sim-runner.mjs
```

啟動後打開瀏覽器前往 `http://127.0.0.1:5173` 即可使用；若同時啟動 `local-sim-runner.mjs`，`/playground` 會自動偵測連線並支援真實 Icarus / Verilator 編譯模擬、VCD 波形載入與 FIFO 12-Mutant 評量。

### 3. 建置正式版 (Production Build)

```bash
cd sv-uvm-app
npm run build
npm run preview
```

> 若在 Windows Node.js v24 環境遇到 Rollup 堆疊限制，可改以 `node --stack-size=4096 ./node_modules/vite/bin/vite.js build` 建置。

---

## 🧪 自動化資料與檔案完整性驗證

### 獨立主範例重編進度

目標是每章 1–2 個完整主範例，必要的語法片段保留；測驗題幹必須自備情境與程式片段，不依賴章內範例或其他題目。

目前保留 **275 / 275 章**（SV 147 章、UVM 117 章、SoC 11 章）。其中 164 章已移除舊版擷取素材、改為實驗導向框架並具備審核紀錄；52 章主範例有實際模擬通過紀錄、223 章待完整 SV／UVM 模擬器驗證。結構及簽核紀錄檢查不等於全範例 HDL 驗證或獨立商用授權認證。

| 章節 | 獨立主範例 | 驗證狀態 |
| --- | --- | --- |
| SV 1–3 | 飽和加法器、感測器型別與 X 值轉換、封包 Byte 矩陣 | Icarus 編譯及自檢驗通過 |
| SV 4 | 配送計價策略：多型、靜態派發與 handle 別名 | 已重寫；待 class／virtual 方法模擬 |
| SV 5 | 不跨頁的 DMA 描述子與 soft 約束覆寫 | 已重寫；待約束求解器模擬 |
| SV 6 | 隔離 timeout 與背景工作 | Icarus 編譯及自檢驗通過（5ns／25ns／60ns） |
| SV 7 | Interface／modport／virtual handle 計數器 | 已重寫；待完整介面及 class 模擬 |
| SV 8 | Clocking block 取樣及驅動暫存器 | 已重寫；待 clocking block 模擬 |
| SV 9 | 四組儲存交易的交叉覆蓋率 | 已重寫；待功能覆蓋率模擬 |
| SV 10 | 一拍回應 SVA 與非空洞通過檢查 | 已重寫；待 concurrent SVA 模擬 |
| SV 11 | 校準位址分箱與兩次命中門檻 | 已重寫；待功能覆蓋率模擬 |
| SV 12 | 快取操作的有效交叉組合 | 已重寫；待 cross coverage 模擬 |
| SV 13 | 感測器轉換路徑與命令遮罩 | 已重寫；待 transition／wildcard bins 模擬 |
| SV 14 | 單鑰匙共享記憶體通道 | 已重寫；待 semaphore 模擬 |
| SV 15 | 有界感測器樣本信箱 | 已重寫；待 typed mailbox 模擬 |
| SV 16 | 感測器校準事件的同時槽等待 | 已重寫；待 named event 模擬 |
| SV 17 | 授權訊號的即時與跨拍斷言 | 已重寫；待 concurrent SVA 模擬 |
| SV 18 | 同拍與隔拍蘊含差異 | 已重寫；待 concurrent SVA 模擬 |
| SV 19 | 三個連續 Beat 的 burst 序列 | 已重寫；待 sequence repetition 模擬 |
| SV 20 | 晶片選擇保持整段傳輸 | 已重寫；待 throughout 模擬 |
| SV 21 | 隔離交易 timeout 與背景工作 | Icarus 編譯及自檢驗通過（10ns／40ns） |
| SV 22 | Process handle 精準中止單一工作者 | 已重寫；待 process class 模擬 |
| SV 23 | DPI-C 計算設定字啟用位元 | 已重寫 SV／C 雙檔；待 DPI 模擬 |
| SV 24 | C 回呼 SV 寄存器模型 | 已重寫 SV／C 雙檔；待 DPI 模擬 |
| SV 25 | 異質警報多型與安全動態轉型 | 已重寫；待 class／cast 模擬 |
| SV 26 | 抽象設備與 interface class 契約 | 已重寫；待 abstract／interface class 模擬 |
| SV 27 | 定位重複交易 ID 與去重 | 已重寫；待 array locator 模擬 |
| SV 28 | 優先級排序與總權重 | 已重寫；待 array ordering／reduction 模擬 |
| SV 29 | 雙通道 virtual interface 綁定 | 已重寫；待完整介面模擬 |
| SV 30 | Modport 與 clocking block 的資料傳送 | 已重寫；待完整介面模擬 |
| SV 31 | 隨機交易的 pre／post hooks 與校驗碼 | 已重寫；待約束求解器模擬 |
| SV 32 | soft 預設位址與 inline 覆寫 | 已重寫；待約束求解器模擬 |
| SV 33 | 模式蘊含約束與求解順序 | 已重寫；待約束求解器模擬 |
| SV 34 | 加權長度與互異優先級 | 已重寫；待約束求解器模擬 |
| SV 35 | Packed union 控制暫存器雙視角 | Icarus 編譯及自檢驗通過 |
| SV 36 | Enum 狀態巡覽 | 已重寫；待 enum method 模擬 |
| SV 37 | 格式化日誌與字串欄位擷取 | Icarus 編譯及自檢驗通過 |
| SV 38 | Queue 彈出與 Dynamic Array 擴容 | Icarus 編譯及自檢驗通過 |
| SV 39 | Associative Array 稀疏暫存器 | 已重寫；待 associative array 模擬 |
| SV 40 | Automatic task 的兩執行緒隔離 | Icarus 編譯及自檢驗通過 |
| SV 41 | 泛型容器與 static 成員隔離 | 已重寫；待參數化 class 模擬 |
| SV 42 | 巢狀物件的淺複製與深複製 | 已重寫；待 class 模擬 |
| SV 43 | Forward typedef 的雙向物件關係 | 已重寫；待 class 模擬 |
| SV 44 | 兩個 package 的同名常數 | Icarus 編譯及自檢驗通過 |
| SV 45 | 自產 Hex 測試向量與雙讀取路徑 | Icarus 編譯及自檢驗通過 |
| SV 46 | Plusargs 控制迴圈與日誌 | Icarus 編譯及自檢驗通過 |
| SV 47 | Generate 建立三條加法通道 | Icarus 編譯及自檢驗通過 |
| SV 48 | 組合 mux 與時序寄存器分工 | Icarus 編譯及自檢驗通過 |
| SV 49 | Unique／priority 解碼意圖 | 已重寫；待完整語意模擬 |
| SV 50 | Callback 鉤子注入一筆錯誤 | 已重寫；待 class 模擬 |
| SV 進階 51 | 同步 Reset D 觸發器 | Icarus 編譯及自檢驗通過 |
| SV 進階 52 | 四元件並行迷你 Testbench | 已重寫；待 typed mailbox 模擬 |
| SV 進階 53 | 二態／四態初始化與型別寬度 | Icarus 編譯及自檢驗通過 |
| SV 進階 54 | Logic 控制與 Wire 三態匯流排 | Icarus 編譯及自檢驗通過 |
| SV 進階 55 | 有號延伸與無號 Byte 回捲 | Icarus 編譯及自檢驗通過 |
| SV 進階 56 | 字串解析與十進位轉換 | Icarus 編譯及自檢驗通過 |
| SV 進階 57 | Enum 跳步與回退 | 已重寫；待 enum method 模擬 |
| SV 進階 58 | Packed Struct 封包欄位 | Icarus 編譯及自檢驗通過 |
| SV 進階 59 | Typedef 陣列與 Alias Net | 已重寫；待 alias 模擬 |
| SV 進階 60 | 三維 Packed 陣列與切片 | Icarus 編譯及自檢驗通過 |
| SV 進階 61 | 陣列篩選、排序與條件總和 | 已重寫；待完整陣列方法模擬 |
| SV 進階 62 | 二維 Unpacked 記憶矩陣 | Icarus 編譯及自檢驗通過 |
| SV 進階 63 | 陣列邊界與 Streaming 打包 | 已重寫；待 streaming operator 模擬 |
| SV 進階 64 | 四深度 Queue FIFO | Icarus 編譯及自檢驗通過 |
| SV 進階 65 | Dynamic Array 擴容與值複製 | Icarus 編譯及自檢驗通過 |
| SV 進階 66 | Associative Array 名稱表反向巡覽 | 已重寫；待 associative array 模擬 |
| SV 進階 67 | 六種迴圈的計數與停止條件 | Icarus 編譯及自檢驗通過 |
| SV 進階 68 | 雙指標 For 迴圈反轉封包 | Icarus 編譯及自檢驗通過 |
| SV 進階 69 | Foreach 掃描二維矩陣 | Icarus 編譯及自檢驗通過 |
| SV 進階 70 | Repeat 限制握手等待拍數 | Icarus 編譯及自檢驗通過 |
| SV 進階 71 | Do-While 輪詢與 While 排空 | Icarus 編譯及自檢驗通過 |
| SV 進階 72 | Continue 過濾與 Break 首錯即停 | 已重寫；待完整流程控制模擬 |
| SV 進階 73 | Unique／Priority If 合法選擇 | 已重寫；待執行期語意模擬 |
| SV 進階 74 | Unique Case Inside 位址解碼 | 已重寫；待 case inside 模擬 |
| SV 進階 75 | 同步 Reset 移位暫存器與奇偶校驗 | Icarus 編譯及自檢驗通過 |
| SV 進階 76 | 封包類別建構與欄位自檢 | 已重寫；待 class 模擬 |
| SV 進階 77 | Handle 共享與物件獨立性 | 已重寫；待 class 模擬 |
| SV 進階 78 | 子類建構子參數傳遞 | 已重寫；待 class 模擬 |
| SV 進階 79 | 父子約束疊加 | 已重寫；待 class／constraint 模擬 |
| SV 進階 80 | 異質訊息的 virtual 優先級 | 已重寫；待 class 模擬 |
| SV 進階 81 | Virtual 方法跨兩層繼承 | 已重寫；待 class 模擬 |
| SV 進階 82 | 三層 super 呼叫 | 已重寫；待 class 模擬 |
| SV 進階 83 | this 解決參數遮蔽 | 已重寫；待 class 模擬 |
| SV 進階 84 | 雙參數泛型 Stack | 已重寫；待 parameterized class 模擬 |
| SV 進階 85 | Static 流水號與物件欄位 | 已重寫；待 class 模擬 |
| SV 進階 86 | 巢狀物件 Deep Copy | 已重寫；待 class 模擬 |
| SV 進階 87 | 安全 Dynamic Downcast | 已重寫；待 class／cast 模擬 |
| SV 進階 88 | Static Cast 位寬與有號右移 | Icarus 編譯及自檢驗通過 |
| SV 進階 89 | 抽象比對器策略 | 已重寫；待 abstract class 模擬 |
| SV 進階 90 | Forward Typedef 與 extern 方法 | 已重寫；待 class 模擬 |
| SV 進階 91 | Const Ref 緩衝校驗 | 已重寫；待 const ref 模擬 |
| SV 進階 92 | 同種子約束隨機序列 | 已重寫；待約束求解器模擬 |
| SV 進階 93 | Randc 八值完整循環 | 已重寫；待 randc 模擬 |
| SV 進階 94 | Pre/Post Randomize Hooks | 已重寫；待 class 模擬 |
| SV 進階 95 | Rand Mode 固定位址 | 已重寫；待 rand_mode 模擬 |
| SV 進階 96 | Randcase 讀寫派送 | 已重寫；待 randcase 模擬 |
| SV 進階 97 | 四段動態長度總和 100 | 已重寫；待約束求解器模擬 |
| SV 進階 98 | Countones 旗標約束 | 已重寫；待約束求解器模擬 |
| SV 進階 99 | Extern Constraint 通道範圍 | 已重寫；待約束求解器模擬 |
| SV 進階 100 | Inline 兩筆位址指定 | 已重寫；待約束求解器模擬 |
| SV 進階 101 | Inside 排除已佔用 ID | 已重寫；待約束求解器模擬 |
| SV 進階 102 | 4KB 頁內二次冪搬移 | 已重寫；待約束求解器模擬 |
| SV 進階 103 | 模式蘊含資料範圍 | 已重寫；待約束求解器模擬 |
| SV 進階 104 | Solve Before 交易長度 | 已重寫；待約束求解器模擬 |
| SV 進階 105 | Foreach 3×3 矩陣 | 已重寫；待約束求解器模擬 |
| SV 進階 106 | Static Constraint 多物件限制 | 已重寫；待約束求解器模擬 |
| SV 進階 107 | Soft 預設與 Inline 覆寫 | 已重寫；待約束求解器模擬 |
| SV 進階 108 | Constraint Mode 注入對齊錯誤 | 已重寫；待約束求解器模擬 |
| SV 進階 109 | 4KB 頁內匯流排交易 | 已重寫；待約束求解器模擬 |
| SV 進階 110 | 三個 RAM 分區安全間距 | 已重寫；待約束求解器模擬 |
| SV 進階 111 | Covergroup Stop/Start 控制 | 已重寫；待 coverage 模擬 |
| SV 進階 112 | FIFO 水位邊界覆蓋 | 已重寫；待 coverage 模擬 |
| SV 進階 113 | 逐值與整區間分箱 | 已重寫；待 coverage 模擬 |
| SV 進階 114 | 操作／模式 Cross 過濾 | 已重寫；待 coverage 模擬 |
| SV 進階 115 | 重疊請求一拍回應斷言 | 已重寫；待 SVA 模擬 |
| SV 進階 116 | 即時 Assertion 資料範圍 | Icarus 編譯及自檢驗通過 |
| SV 進階 117 | SVA Local Variable 資料快照 | 已重寫；待 SVA 模擬 |
| SV 進階 118 | Rose/Fell/Stable 取樣 | 已重寫；待 SVA 模擬 |
| SV 進階 119 | 固定兩拍回應 SVA | 已重寫；待 SVA 模擬 |
| SV 進階 120 | Interface 內建寫入 Task | 已重寫；待完整介面模擬 |
| SV 進階 121 | Interface 雙端點回環 | 已重寫；待完整介面模擬 |
| SV 進階 122 | 三個 Interface 實例的資料隔離 | 已重寫；待介面陣列模擬 |
| SV 進階 123 | Clocking Output Skew | 已重寫；待 clocking block 模擬 |
| SV 進階 124 | Default Clocking 兩週期延遲 | 已重寫；待 clocking block 模擬 |
| SV 進階 125 | Modport DUT／Monitor 方向 | 已重寫；待完整介面模擬 |
| SV 進階 126 | Fork Join 三通道初始化 | Icarus 編譯及自檢驗通過 |
| SV 進階 127 | 巢狀執行緒收尾 | Icarus 編譯及自檢驗通過 |
| SV 進階 128 | Forever Monitor 安全退出 | 已重寫；待 break 語法模擬 |
| SV 進階 129 | Join None Automatic 索引快照 | 已重寫；待完整執行緒模擬 |
| SV 進階 130 | Join Any 回應與 Watchdog 競速 | Icarus 編譯及自檢驗通過 |
| SV 進階 131 | Disable Fork 保護罩 | Icarus 編譯及自檢驗通過 |
| SV 進階 132 | Wait Fork 等待背景作業 | Icarus 編譯及自檢驗通過 |
| SV 進階 133 | Event／Mailbox／Semaphore 協同 | 已重寫；待完整 IPC 模擬 |
| SV 進階 134 | Event 別名與非阻塞觸發 | 已重寫；待 named event 模擬 |
| SV 進階 135 | 四鑰匙 Semaphore 配額 | 已重寫；待 semaphore 模擬 |
| SV 進階 136 | Mailbox 非阻塞容量與讀取 | 已重寫；待 typed mailbox 模擬 |
| SV 進階 137 | Program Block 觀察 NBA 更新 | 已重寫；待 reactive scheduling 模擬 |
| SV 進階 138 | Plusargs 數量與模式解析 | Icarus 編譯及自檢驗通過 |
| SV 進階 139 | CSV 報告寫入與解析 | Icarus 編譯及自檢驗通過 |
| SV 進階 140 | Package／Static Scope Resolution | 已重寫；待 class 模擬 |
| SV 進階 141 | Extern 類別方法 | 已重寫；待 class 模擬 |
| SV 進階 142 | Local／Protected 封裝 | 已重寫；待 class 模擬 |
| SV 進階 143 | Ref 交換與具名參數 | 已重寫；待 ref 語法模擬 |
| SV 進階 144 | 雙 Package 顯式選取 | Icarus 編譯及自檢驗通過 |
| SV 進階 145 | DPI-C 純計算與 Context 回呼 | 已重寫 SV／C 雙檔；待 DPI 模擬 |
| SV 進階 146 | Callback 動態掛載與卸載 | 已重寫；待 class 模擬 |
| SV 進階 147 | 參數巨集與 undef 作用域 | Icarus 編譯及自檢驗通過 |
| UVM 1–5 | 最小 Test、Component 階層、Driver、Monitor、Agent | 已重寫；待 UVM 模擬器驗證 |
| UVM 6–10 | Sequence／Sequencer、Environment、Test 繼承、TLM Put、Scoreboard | 已重寫；待 UVM 模擬器驗證 |
| UVM 11–15 | 建構階段、Run-Time 子階段、Phase Jump、Custom Domain、Objection Drain | 已重寫；待 UVM 模擬器驗證 |
| UVM 16–20 | Heartbeat、Blocking Get、Nonblocking Put、Analysis Subscriber、雙路 FIFO 比對 | 已重寫；待 UVM 模擬器驗證 |
| UVM 21–25 | TLM 2.0、Virtual Sequence／Sequencer、仲裁、Lock／Grab | 已重寫；待 UVM 模擬器驗證 |
| UVM 26–30 | Layered Sequence、Sequence Library、RAL Field／Block／Address Map | 已重寫；待 UVM 模擬器驗證 |
| UVM 31–35 | RAL Adapter、Predictor、Frontdoor、Backdoor、Mirror／Desired | 已重寫；待 UVM 模擬器驗證 |
| UVM 36–40 | RAL Built-in Sequences、Callbacks、Factory 覆寫／除錯、參數化 Factory | 已重寫；待 UVM 模擬器驗證 |
| UVM 41–45 | Config DB 優先權／追蹤、Resource DB、命令列、Reporting | 已重寫；待 UVM 模擬器驗證 |
| UVM 46–50 | Report Catcher、Copy／Compare、Event／Barrier、亂序 Scoreboard | 已重寫；待 UVM 模擬器驗證 |
| UVM 51–55 | TLP 交易、組合式 Sequence、安裝探測、Hello Test、類別庫 | 已重寫；待 UVM 模擬器驗證 |
| UVM 56–60 | 端到端 DUT 平台、Object Copy／Clone、Transaction、Component、重置 Driver | 已重寫；待 UVM 模擬器驗證 |
| UVM 61–65 | Monitor、Subscriber、Sequencer、Sequence 生命週期與啟動 | 已重寫；待 UVM 模擬器驗證 |
| UVM 66–70 | Scoreboard、Agent、Environment、Test 繼承、Testbench Top | 已重寫；待 UVM 模擬器驗證 |
| UVM 71–75 | Transaction、Root、Pack／Unpack、Compare、Print | 已重寫；待 UVM 模擬器驗證 |
| UVM 76–80 | Utility／Field 巨集、Common Phases、Objection、Custom Phase | 已重寫；待 UVM 模擬器驗證 |
| UVM 81–85 | Factory Override、配置物件、Resource DB、Config DB、Sequence 配置 | 已重寫；待 UVM 模擬器驗證 |
| UVM 86–90 | Blocking Transport／Put／Get、TLM FIFO、階層化 TLM 連線 | 已重寫；待 UVM 模擬器驗證 |
| UVM 91–95 | Analysis Port、TLM-2.0 Socket、雙 Imp 巨集、Nonblocking Put、Export | 已重寫；待 UVM 模擬器驗證 |
| UVM 96–100 | Nonblocking Get、巢狀 Sequence、do_with／local::／send 巨集 | 已重寫；待 UVM 模擬器驗證 |
| UVM 101–105 | Virtual Sequence／Sequencer、Sequence Library、仲裁、Callback | 已重寫；待 UVM 模擬器驗證 |
| UVM 106–110 | Event／Event Pool、RAL 映射／類別／Environment | 已重寫；待 UVM 模擬器驗證 |
| UVM 111–117 | Predictor 接線、RAL Backdoor、APB 暫存器、Driver 握手、交易物件、HDL 存取 | 已重寫；待 UVM 模擬器驗證 |
| SoC 1–5 | 重置、Byte-Lane SRAM、APB、位址重映射、Debug ROM | Icarus 編譯及自檢驗通過 |
| SoC 6–11 | 低功耗、AHB Default Slave、Timer、開機向量、DMA、向量重定位 | Icarus 編譯及自檢驗通過 |

已完成 **50 處題目／詳解修訂**，補齊型別、時序單位、隨機化前置條件、virtual interface、process handle、約束求解範圍、UVM phase 與 forward class 情境，移除對舊主範例／前題的依賴。既有必要語法片段保留。

主範例來源為 `sv-uvm-app/data_sources/independentLabs.js`，按主題拆至 `coverageLabs.js`、`ipcLabs.js`、`svaLabs.js`、`processLabs.js`、`collectionLabs.js`、`dpiLabs.js`、`interfaceLabs.js`、`randomizationLabs.js`、`containerLabs.js`、`objectModelLabs.js`、`rtlLabs.js`、`foundationsLabs.js`、`advancedTypeLabs.js`、`advancedArrayLabs.js`、`loopLabs.js`、`controlFlowLabs.js`、`classLabs.js`、`advancedClassLabs.js`、`constraintLabs.js`、`coverageConstraintLabs.js`、`advancedAssertionLabs.js`、`advancedInterfaceLabs.js`、`threadLabs.js`、`advancedUtilityLabs.js`、`finalSvLabs.js`、`uvmBasicsLabs.js`、`uvmPhasingLabs.js`、`uvmSequenceRalLabs.js`、`uvmRalFactoryLabs.js`、`uvmServicesLabs.js`、`uvmTutorialLabs.js`、`uvmComponentLabs.js`、`uvmObjectPhaseLabs.js`、`uvmConfigTlmLabs.js`、`uvmTlmMacroLabs.js`、`uvmVirtualEventLabs.js`、`uvmRalOverviewLabs.js`、`uvmFinalLabs.js` 與 `socIndependentLabs.js`；題目修訂來源為 `sv-uvm-app/data_sources/independentQuizEdits.js`。於 `sv-uvm-app` 執行：

- `node scripts/apply-independent-labs.mjs`：套用已重編範例及題目，可重複執行。
- `npm test`：檢查全課程資料，以及主範例來源與公開 JSON 是否一致；**不代表執行過 HDL**。
- `npm run test:labs`：在回報的暫存目錄下，為每章建立獨立子目錄，匯出 275 份 `lab.sv`（DPI 章另附 `lab.c`）；以 Icarus 編譯並執行其可支援的 52 份（plusargs 章使用所需啟動參數）。另 223 份會列為 `SKIP / NOT VERIFIED`，不計為通過。
- `npm run test:labs -- --require-all`：只要存在跳過項目便回傳非零狀態，防止將部分驗證當成全部通過。

需完整 SV 模擬器的章節已附執行方式與預期結果；使用 Questa 時，首次在新工作目錄執行前先以 `vlib work` 建立 library，將該章完整程式存為 `lab.sv` 再依章節命令編譯與模擬（需自行具備模擬器及授權）。網站不會對這些主範例顯示不適用的 Icarus 執行按鈕。課程編排可由 `sv-uvm-app/scripts/rebuild-original-curriculum.mjs` 重建。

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

### 完整性與發布資格驗證紀錄（2026-12-29 · Web Release Closure）

本次正式網站發布基準為 `main` 合併提交 `ba241a89`（PR #1，`ci-validation.yml` Run #52556586984 19/19 PASS、`deploy-pages.yml` Run #52557983850 `build` & `deploy` PASS）。驗證結果如下：

| 檢查範圍 | 結果 |
| --- | --- |
| 課程與測驗規模 | 287 章（Foundation 12 + SV 147 + UVM 117 + SoC 11）、1,530 章節測驗 + 20 獨立診斷題、286 張 Mermaid 圖表 |
| 原創性與版權簽核 | **164 / 164** 改編章節完成人工簽核（`0` pending、`0` stale hashes、`npm run release:content-check` PASS） |
| Tier 1 資料與評量測試 | 13,774 / 13,774 data quality checks + 全部單元／負向／Hash 治理／M3.x 評量回歸 PASS |
| Quiz Quality Strict Gate | `0` Answer Hint Leakage、`0` 重複題、Core 題組 `Unique Longest = 27.19%` |
| 靜態分析 (`pyslang 12.3.0`) | L1 通過：275 / 275 主範例 + 11 / 11 Foundation + APB-SPI |
| 模擬回歸 (`Icarus` + `Verilator`) | Icarus L3 通過 52 主範例 + 11 Foundation + APB-SPI；Verilator 雙模擬器 L4 通過 **22 / 22**；FIFO Mutation Engine **12 / 12**（100%） |
| Tier 2 實機瀏覽器 E2E | Core E2E **26 / 26** + Real Browser-to-Runner E2E **23 / 23** PASS（皆綁定 commit 與 source hash） |
| Tier 3 商業乾淨室稽核 | `317` clean files（`14.97 MB`）、`0` hygiene violations、`0` 第三方參考 PDF／模型 |
| 五層發布資格判級 | **`COMMERCIAL RELEASE CANDIDATE`**（Tier 1–3 `PASSED`；Tier 4 & Tier 5 誠實維持 **`NOT_EXECUTED`**） |
| 正式網站部署 | GitHub Pages [https://matthewjhuo.github.io/SoC/](https://matthewjhuo.github.io/SoC/) HTTP 200 上線驗證通過 |

---

## 📱 iOS App 安裝與原生打包指南 (PWA & Capacitor)

本專案同時支援 **iOS PWA 全螢幕離線 App** 與 **Capacitor 原生 iOS (Xcode / `.ipa`)** 兩種模式：

### 方式一：Safari / Chrome 安裝 PWA 離線 App（最推薦，免 Mac）
1. 在手機或電腦開啟 **<https://matthewjhuo.github.io/SoC/>**，等待上方狀態列顯示「離線教材已備妥」。
2. **iPhone / iPad Safari**：點擊「分享」➔ 選擇 **「加入主畫面 (Add to Home Screen)」**。
3. **電腦 Chrome / Edge / Android Chrome**：點擊網址列安裝圖示或「安裝 App」，即可獲得全螢幕獨立視窗與完整離線教材快取。

### 方式二：透過 GitHub Actions 自動雲端打包原生 `.ipa` 與 Xcode 專案
本倉庫內建 [.github/workflows/ios-build.yml](./.github/workflows/ios-build.yml)：
1. 推送至 `main` 且變動涉及 `sv-uvm-app/**` 或 iOS workflow（或手動觸發），GitHub `macos-latest` 會同步 Capacitor 並編譯未簽名 `.ipa`。草稿打包以 `content:warn` 提醒待審章節，正式上架前另跑 `npm run release:content-check`；新提交可取消同分支舊工作。這與執行機器分配失敗造成的取消是不同情況。
2. 至 Actions Artifacts 下載 `SoC-DV-iOS-App`，可透過 **Sideloadly / AltStore** 安裝，或以 Xcode 開啟 `ios/` 專案。

---

## 🛠️ 技術堆疊 (Tech Stack)

- **前端框架**：React 19、React Router v7
- **建置工具**：Vite 6、esbuild（Mermaid 離線分包）
- **程式碼編輯、高亮與波形**：CodeMirror 6（Lazy Loaded）、PrismJS（SystemVerilog / Verilog / C / Bash）、Mermaid.js v13（縮放與全螢幕）、Web Worker 非同步 VCD Waveform Viewer
- **EDA 與自動化驗證工具鏈**：pyslang 12.3.0（IEEE 1800 L1）、Icarus Verilog 12.x（L3）、Verilator 5.x（L4 Cross-Simulation）、Node.js 22.14.0 LTS
- **離線與行動支援**：自訂 PWA Service Worker 預快取外掛、Capacitor 7（iOS / Android）
- **圖示與進度保存**：Lucide React、LocalStorage 學習檔案（Schema v5 五維證據模型，支援 v1–v4 無損遷移與 JSON 備份還原）
