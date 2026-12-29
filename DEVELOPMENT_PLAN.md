# SoC 驗證學習平台（Silicon Verification Academy）完整開發規劃書（`DEVELOPMENT_PLAN.md`）

> **文件狀態**：技術審查核准版（M1 `CONDITIONAL PASS` 後已完成 **M1.5 Verification Closure & Release Readiness**，開發分支 `feature/v1.6-content-quality`，待人工審查，禁止進入 M2）  
> **核准決策摘要**：
> - **Decision 1（Commercial Strategy）**：`v1.6–v1.9` 維持現有 Free / Pro 商業分級、定價（月 NT$120 / 年 NT$890 / 永久 NT$1,690）與既有使用者權益；`v2.0` 待 Cloud Simulation、AI Tutor、使用成本與市場需求驗證完成後，再評估 `Professional` 方案及定價調整。
> - **Decision 2（M1 / v1.6 核准範疇）**：執行 **P0-01、P0-02、P0-03、P0-04、P0-05、P0-08**，以最新 Git HEAD (`ca8a0456`) 真實工具輸出建立 Baseline Audit，並修正核心題庫統計為 **228 題（SV 1–12 = 64、UVM 1–10 = 54、SoC 1–11 = 110），剩餘 1,242 題**。
> - **Decision 3（Repository）**：於獨立開發分支 `feature/v1.6-content-quality` 開發，絕不修改 `geminicli_dv_agent`（ADV 3.0）既有工程內容，保留所有既有未提交檔案與使用者資料相容性。
> - **Decision 4（Governance）**：採 `Baseline Audit → Implementation → Unit Test → Regression → Evidence Collection → Technical Review → Release Qualification` 流程；嚴禁自動更新人工審查簽核、嚴禁擅自升級正式版本號、未經審查不得 push / merge / deploy；M1 結束後等待人工技術審查，暫不進入 M2。

---

## 0. 現況基線盤點（`ca8a0456` HEAD Baseline Audit）

### 0.1 既有平台基線（`1.5.0-rc.1`）
- **架構**：React `19.1.0` + Vite `6.3.5` + React Router `7.6.2` 離線 PWA + Capacitor 7（18 路由、零後端、零 PII、`localStorage` + JSON 匯出/匯入）。
- **教材規模**：275 章（SV 147、UVM 117、SoC 11）、1,470 題唯一測驗、289 章節程式區塊（52 Icarus 主範例、223 Full-SV/UVM 主範例、3 DPI-C companion C、11 SoC 補充片段）+ 1 獨立專案 RTL（`SocSpiProjectPage.jsx` `apb_spi`）。
- **核心免費題庫精確口徑（對齊 `entitlements.js` 陣列前段免費章節）**：
  - SV 前 12 章（`sv-ch1, sv-ch2, sv-ch35, sv-ch36, sv-cv-51, sv-cv-53..59`）：**64 題**
  - UVM 前 10 章（`uvm-ch1, uvm-ch2, uvm-ch11, uvm-ch47, uvm-cv-53..58`）：**54 題**
  - SoC 全部 11 章（`soc-ch1..11`）：**110 題**
  - **核心合計：228 題；剩餘章節：1,242 題；全庫合計：1,470 題**（已更正初稿之 264 / 1,206 誤算）。

### 0.2 `ca8a0456` 真實工具 Baseline Audit 發現（修正原初稿遺漏）
1. **SV/UVM 保留字與作用域衝突（經 `pyslang 12.3.0` + IEEE 1800.2 實測掃描全 275 主範例，共 12 章）**：
   - SV（8 章）：`sv-ch27` (`matches`)、**`sv-ch29` (`bind`)**、`sv-ch34` (`priority`)、`sv-cv-61` (`priority`)、`sv-cv-80` (`priority`)、**`sv-cv-89` (`checker`)**、`sv-cv-107` (`priority`)、`sv-cv-142` (`sequence`, `matches`)。
   - UVM（4 章，`pyslang 12.3.0` + `UVM-1800.2-2020.3.1` 實測新揪出）：**`uvm-ch8` (`config`)**、**`uvm-ch14` (`instance`)**、**`uvm-ch21` (`cell`)**、**`uvm-cv-68` (`sample` 遭 `covergroup::sample()` 遮蔽)**。
2. **Timeunit / Timeprecision（`pyslang 12.3.0` 實測 6 處編譯錯誤 + 1 處混用風格）**：
   - 實測報錯（`design element does not have a time scale defined but others in the design do`）：`sv-ch1`、`sv-cv-51`、`sv-ch48`、`sv-cv-75`、**`sv-ch8` (`module register_dut` 缺失)**、`sv-ch10`。
   - **`sv-ch7` vs `sv-ch8` 實測差異**：`sv-ch7` 於 `pyslang 12.3.0` 為 0 error（檔頭 `` `timescale 1ns/1ps `` 與 `tb_counter_interface` 內同值 `timeunit 1ns; timeprecision 1ps;` 依 IEEE 1800 相容，但混用易觸發 Verilator/商業 Linter 警告，故移除冗餘 `timeunit` 保持純 `` `timescale ``）；`sv-ch8` 則是真實編譯錯誤（`register_if` 與 `tb_clocking_register` 有 `timeunit`，但 `register_dut` 遺漏）。
3. **Quiz Quality Baseline（`ca8a0456` 實測 6 項指標）**：
   - 全庫 1,470 題：`Unique Longest = 1,333 (90.68%)`、`Tied Longest = 1,375 (93.54%)`、`Answer Hint Leakage = 110`、`Duplicate = 0`、`Distractor/Correct Len Ratio = 0.323`。
   - 核心 228 題：`Unique Longest = 189 (82.89%)`、`Tied Longest = 207 (90.79%)`、`Answer Hint Leakage = 6`、`Distractor/Correct Len Ratio = 0.380`。
4. **APB-to-SPI RTL 缺陷（`SocSpiProjectPage.jsx`）**：
   - `spisr_read` 與 `spif` 讀取清除條件僅檢查 `psel && !pwrite`，缺少 `penable && pready`；且 `spisr_read` 在 `spif == 0` 時也會誤置位、未映射位址與唯讀暫存器寫入未觸發 `pslverr`。

---

## 1. 六個月路線圖（M1–M6 / v1.6–v2.0）

| 里程碑 | 規劃版本 | 狀態 | 核心交付範圍 |
| :---: | :---: | :---: | :--- |
| **M1** | **v1.6** | **CONDITIONAL PASS** | **P0-01**（12 章保留字/作用域修復）、**P0-02**（7 章 timeunit/timescale 統一）、**P0-03**（全庫 0 洩漏＋核心 228 題品質改善）、**P0-04**（APB-to-SPI TDD 修復）、**P0-05**（誠實 L0–L5 矩陣、決定性日誌解析、UI 驗證卡與 CI 管線）、**P0-08**（11 SoC 主實驗負向／邊界強化） |
| **M1.5** | **v1.6-closure** | **實作完成・待人工審查** | **M1.5-01**（Node 22 LTS 正式建置與 `dist/` 完整性）、**M1.5-02**（21/21 真實瀏覽器 E2E＋真實 PWA 離線＋8 截圖）、**M1.5-03**（289 區塊模擬器相容矩陣與 223 未模擬分類；Verilator 本機標示 `BLOCKED`）、**M1.5-04**（SPI 規格追溯矩陣、3 項歧義與 7 列碰撞真值表）、**M1.5-05**（非核心 1,242 題差異根因分析＋45 題語意抽查與 7 題對稱優化）、**M1.5-06**（離線 87 章人工簽核 Dashboard/Report）、**M1.5-07**（10/10 CI Negative Tests＋雜湊綁定與 stale-evidence 拒絕授權）、**M1.5-08**（M1.5 技術審查與 Release Readiness 報告） |
| **M2** | **v1.7** | 暫緩（禁止進入，待 M1.5 審查與 M2 准入條件達成） | P0-06（Chapter 0 Digital Logic + Linux/EDA 先備包）、P0-07（`curriculumGraph.json` 先修依賴圖、24 週主線、`/diagnostic` 程度診斷） |
| **M3** | **v1.8** | 規劃中 | P1-01（隔離模擬後端 FastAPI + Redis + Docker）、P1-02（`/playground` 四區工作區、懶載入 Monaco + VCD 波形檢視器） |
| **M4** | **v1.9** | 規劃中 | P1-03（P03 Synchronous FIFO 端到端專案）、P1-04（5 步實作除錯引擎＋首批 25 題）、P1-05（P01/P02/P04/P07 專案化）＋第一輪試教 |
| **M5** | **v1.10** | 規劃中 | P1-07（ADV Education AI Tutor MVP：Tutor/Hint/Reviewer/Exam 四模式與 `run_id` 證據綁定）、P1-08（APB 延伸 SVA/Coverage/CDC 實驗） |
| **M6** | **v2.0** | 規劃中 | P1-06（8 能力 × 4 證據兩層評量儀表板）、P2-01（IndexedDB＋可選雲端同步）、P2-04（成本遙測與商業方案評估）、P2-05（Tier 4–5 雙商店上架） |

---

## 2. 嚴格 L0–L5 程式碼驗證分級規範（Decision 2.5）

| 級別 | 名稱 | 嚴格判定條件（僅依真實執行證據） | 禁止事項 |
| :---: | :--- | :--- | :--- |
| **L0** | Draft / Unverified | 尚未通過自動化語法解析，或屬非獨立參考片段／DPI-C 搭配檔 | 不得計入驗證通過數 |
| **L1** | Syntax Checked | 實際執行 `pyslang` 通過 IEEE 1800 語法與語意檢查（0 errors） | **禁止**宣稱為 Compile / Simulation Verified |
| **L2** | Compile Verified | 實際執行模擬器前端編譯成功（exit 0），未執行模擬 | **禁止**宣稱為 Simulation Verified |
| **L3** | Simulation Verified | 實際於單一模擬器編譯並執行完畢，決定性日誌解析確認含 `PASS:` 且 0 負面錯誤訊號 | **禁止**宣稱為跨模擬器 L4 |
| **L4** | Cross-Simulator Verified | 實際於 ≥2 套獨立模擬器（如 Icarus + Verilator）編譯並驗證一致且存證 | 本機無 Verilator 時為 `0`，須由 Linux CI 產證 |
| **L5** | Engineering Reviewed | 達 L3/L4 且經人工技術審查與著作權簽核 | **禁止**腳本或 AI 自動寫入人工簽核 |

---

## 3. 五層商業發布資格治理（Five-Tier Release Qualification）

沿用 [AGENTS.md](./AGENTS.md) 與 `scripts/release-qualification.mjs`：
- **Tier 1**：確定性單元測試、13,774+ 教材與題庫品質檢核、授權與著作權人工簽核門檻。
- **Tier 2**：真實瀏覽器 E2E（桌面 + 手機 393×852、Paywall、Mermaid、Theme）。
- **Tier 3**：商業潔淨室白名單（0 參考書 PDF、0 硬編碼路徑、0 密鑰、0 執行期外部 CDN）與 164/164 人工簽核完整率。
- **Tier 4**：實機簽署 iOS/Android QA 與 Sandbox IAP 實測收據（目前 `NOT_EXECUTED`）。
- **Tier 5**：App Store Connect 與 Google Play Console 正式審核上架（目前 `NOT_EXECUTED`）。

> **誠實降級說明**：M1 修正了部分已簽核之 `-cv-` 章節的程式碼與測驗選項；依 Decision 4 Rule 4，未擅自自動重簽 `CONTENT_RIGHTS_AUDIT.json`，因此受影響之 `-cv-` 章節如實標記為 `pending-human-signoff`，商業資格自動降為 `DEVELOPMENT BUILD`，待人工逐章覆核簽核後始可重返 `COMMERCIAL RELEASE CANDIDATE`。

---

## 4. 既有資產與學習進度相容性保護

- 保留全部既有 18 路由、275 章節 ID、1,470 題架構與 `soc_learning_progress_v1` / `soc_entitlement_state_v1` / `soc_ui_theme_v1` 本機儲存相容性。
- `v1.6–v1.9` 維持 100% 離線零 PII 與既有 Free/Pro 權益不變。
