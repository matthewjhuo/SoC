# Human Content Review Report (`CONTENT_REVIEW_REPORT.md`)

> **Governance Rule (M1.5-06)**: Strictly read-only inspection report. **No chapters were auto-signed or simulated as approved.** Existing 77 unmodified approved records remain untouched.
> **Baseline**: `ca8a0456` → **Branch**: `feature/v1.6-content-quality`  
> **Pending Human Sign-off**: **87 / 164** audited `-cv-` chapters (**P1-HIGH Code**: 8, **P2-MEDIUM Core Quiz**: 13, **P3-STANDARD Hint Leak**: 66)
> **Interactive Offline Dashboard**: Open [CONTENT_REVIEW_DASHBOARD.html](./CONTENT_REVIEW_DASHBOARD.html) directly in any browser (100% offline, zero external CDNs).

---

## 1. Summary Table (All 87 Pending Chapters)

| Priority | Chapter ID | Course | Title | Modified Code | Modified Qs | Originality Check | Technical Verification | Human Status |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| P1-HIGH (Code Modified) | `sv-cv-51` | SV | 同步 Reset 的 D 觸發器 | 1 | 4 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-61` | SV | 陣列篩選、排序與條件總和 | 1 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-75` | SV | 移位暫存器與組合奇偶校驗 | 1 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-80` | SV | 異質訊息共用 Virtual 優先級介面 | 1 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-89` | SV | 抽象比對器的精確與容差策略 | 1 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-107` | SV | Inline 硬約束覆寫 Soft 預設值 | 1 | 0 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `sv-cv-142` | SV | Local 密鑰與 Protected 子類欄位 | 1 | 0 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P1-HIGH (Code Modified) | `uvm-cv-68` | UVM | Env 封裝廣播與比對 | 1 | 0 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-53` | SV | 比較二態與四態的初始化結果 | 0 | 4 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-54` | SV | Logic 控制與 Wire 三態匯流排 | 0 | 5 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-55` | SV | 有號延伸與無號 Byte 回捲 | 0 | 4 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-56` | SV | 由字串解析十進位測試參數 | 0 | 4 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-57` | SV | Enum 指令步進與回退 | 0 | 4 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-58` | SV | Packed Struct 封包欄位與整體位元佈局 | 0 | 5 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `sv-cv-59` | SV | Typedef 宣告陣列與 Alias 網路連結 | 0 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-53` | UVM | UVM 類別庫安裝與 Factory 探測 | 0 | 4 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-54` | UVM | 兩種 Hello UVM Test | 0 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-55` | UVM | Object 與 Component 繼承差異 | 0 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-56` | UVM | 小型 DUT 的端到端 UVM 平台 | 0 | 4 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-57` | UVM | Object Copy、Clone 與實例 ID | 0 | 5 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P2-MEDIUM (Core 228 Quiz Rewrite) | `uvm-cv-58` | UVM | Transaction 約束與回覆欄位 | 0 | 5 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-65` | SV | Dynamic Array 擴容與值複製 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-67` | SV | 多種迴圈完成同一個計數任務 | 0 | 2 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-68` | SV | 雙指標 For 迴圈反轉封包 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-69` | SV | Foreach 掃描二維矩陣 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-70` | SV | Repeat 設定握手等待上限 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-71` | SV | Do-While 輪詢與 While 排空 Queue | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-72` | SV | Continue 略過無效樣本，Break 在首錯停下 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-77` | SV | Handle 共享與物件獨立性 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-78` | SV | 子類建構子正確傳遞父類參數 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-79` | SV | 子類約束與父類約束疊加 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-81` | SV | Virtual 方法跨兩層繼承派發 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-82` | SV | 三層 Super 呼叫累加設定值 | 0 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-83` | SV | This 解決參數遮蔽 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-84` | SV | 型別與深度雙參數泛型 Stack | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-85` | SV | Static 流水號與物件別欄位 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-88` | SV | Static Cast 控制位寬與有號右移 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-90` | SV | Forward Typedef 與延後定義方法 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-91` | SV | Const Ref 校驗輸入緩衝 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-92` | SV | 可重現的約束隨機序列 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-94` | SV | Pre/Post Randomize 切換模式並更新校驗 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-95` | SV | Rand Mode 鎖定固定位址 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-98` | SV | Countones 限制四位元旗標 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-99` | SV | Extern Constraint 類別外定義 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-100` | SV | Inline 約束指定測試要求的位址 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-101` | SV | Inside 避開已佔用的通道 ID | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-102` | SV | 4KB 邊界內的二次冪搬移長度 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-103` | SV | 模式蘊含選擇對應資料範圍 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-104` | SV | 先選交易型別再選資料長度 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-105` | SV | Foreach 建構對角線為零的矩陣 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-108` | SV | 暫停對齊約束以注入一次錯誤 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-110` | SV | 三個 RAM 分區保留安全間距 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-113` | SV | 逐值分箱與整區間分箱差異 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-115` | SV | 管線化重疊請求的一拍回應斷言 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-116` | SV | 即時 Assertion 檢查資料上限 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-117` | SV | SVA Local Variable 保留請求資料 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-119` | SV | 固定兩拍回應 SVA | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-122` | SV | 三個 Interface 實例的獨立資料 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-124` | SV | Default Clocking 等待兩個週期 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-125` | SV | Modport 限定 DUT 與 Monitor 方向 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-130` | SV | Join Any 回應先於 Watchdog | 0 | 2 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-137` | SV | Program Block 觀察 NBA 更新後的值 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-138` | SV | Plusargs 同時解析數量與模式 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-140` | SV | Package 與類別 Static 的作用域解析 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-141` | SV | Extern 類別方法分離宣告與實作 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-143` | SV | Ref 原地交換與具名參數呼叫 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-144` | SV | 兩個 Package 常數的顯式選取 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-146` | SV | 動態掛載與卸載 Callback | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `sv-cv-147` | SV | 帶參數巨集與 Undef 作用域 | 0 | 1 | PASS (0 overlap) | L3 (L3-simulation-verified via Icarus Verilog + pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-60` | UVM | Driver 重置中斷後恢復 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-61` | UVM | Monitor 取樣與 X 檢查 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-73` | UVM | 物件位元組打包與還原 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-75` | UVM | 物件表格與單行列印 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-77` | UVM | 深拷貝、參照與不複製欄位 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-78` | UVM | Common Phase 執行次序 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-79` | UVM | Objection 與 Drain Time | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-81` | UVM | 單一實例 Factory 覆寫 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-82` | UVM | 多個從屬元件共用配置型別 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-84` | UVM | Config DB 四種操作 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-85` | UVM | Sequence 依 Sequencer 讀取配置 | 0 | 2 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-87` | UVM | Blocking Put 背壓 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-89` | UVM | 有界 TLM FIFO 水位與清除 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-101` | UVM | Virtual Sequence 協調兩路 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-104` | UVM | Sequencer 仲裁模式切換 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-107` | UVM | Event Pool 依名稱共用事件 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-114` | UVM | get_next_item 與 item_done 配對 | 0 | 1 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |
| P3-STANDARD (Hint Leak Cleanup) | `uvm-cv-116` | UVM | Driver get／put 回應 | 0 | 3 | PASS (0 overlap) | L1 (L1-syntax-checked via pyslang) | `pending-human-signoff` |

---

## 2. Chapter-by-Chapter Before / After Diffs & Hash Audit

### `sv-cv-51` — 同步 Reset 的 D 觸發器
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix; P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `fd462c63fee687313945fa2c5834db16125f95fc73a9532d20063b05ec50011b` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `5e51f09649b860e3a941f468a7d7b88946be17b058bce67ae29eacddcca48868`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：同步 Reset 的 D 觸發器):
```diff
- L2:   always_ff @(posedge clk) begin
+ L2:   timeunit 1ns; timeprecision 1ps;
- L3:     if (reset) q <= 0;
+ L3:   always_ff @(posedge clk) begin
- L4:     else q <= data;
+ L4:     if (reset) q <= 0;
- L5:   end
+ L5:     else q <= data;
- L6: endmodule
+ L6:   end
- L7: module tb_sync_reset_flop;
+ L7: endmodule
- L8:   timeunit 1ns; timeprecision 1ps;
+ L8: module tb_sync_reset_flop;
- L9:   logic clk = 0, reset = 0, data = 1, q;
+ L9:   timeunit 1ns; timeprecision 1ps;
- L10:   sync_reset_flop dut(.*);
+ L10:   logic clk = 0, reset = 0, data = 1, q;
- L11:   always #5 clk = ~clk;
+ L11:   sync_reset_flop dut(.*);
- L12:   initial begin
+ L12:   always #5 clk = ~clk;
- L13:     @(posedge clk); #1;
+ L13:   initial begin
- L14:     if (q !== 1) $fatal(1, "First data capture failed");
+ L14:     @(posedge clk); #1;
- L15:     @(negedge clk); reset = 1;
+ L15:     if (q !== 1) $fatal(1, "First data capture failed");
- L16:     @(posedge clk); #1;
+ L16:     @(negedge clk); reset = 1;
- L17:     if (q !== 0) $fatal(1, "Synchronous reset failed");
+ L17:     @(posedge clk); #1;
- L18:     @(negedge clk); reset = 0;
+ L18:     if (q !== 0) $fatal(1, "Synchronous reset failed");
- L19:     @(posedge clk); #1;
+ L19:     @(negedge clk); reset = 0;
- L20:     if (q !== 1) $fatal(1, "Capture after reset failed");
+ L20:     @(posedge clk); #1;
- L21:     $display("PASS: data, synchronous reset, data after reset");
+ L21:     if (q !== 1) $fatal(1, "Capture after reset failed");
- L22:     $finish;
+ L22:     $display("PASS: data, synchronous reset, data after reset");
- L23:   end
+ L23:     $finish;
- L24:   initial begin #50; $fatal(1, "Watchdog expired"); end
+ L24:   end
- L25: endmodule
+ L25:   initial begin #50; $fatal(1, "Watchdog expired"); end
+ L26: endmodule
```
- **Modified Questions (4)**:
  - **Q1** (ans=A): 在實例化 `d_ff_sync u_dut (.*);` 時，SystemVerilog 的 `.*`（Implicit Named Port Connection）連線語法需要滿足什麼前提？
    - Option A *(Correct)*:
      - Before: 上層訊號名稱與位寬必須與子模組 Port 名稱及型別完全相容，未連線的埠會自動按名稱對應接上
      - After: 上層訊號名稱與型別須與子模組埠相容，自動按名稱對應連線
    - Option B:
      - Before: 只按照 Port 宣告的位置順序依序連線
      - After: 依子模組埠清單宣告順序由上而下以位置對應方式依序自動連線
    - Option C:
      - Before: 會把所有未連接的輸入埠自動接地為 `0`
      - After: 會自動把所有未顯式連接的輸入埠接地為 `0`、輸出埠維持懸空
    - Option D:
      - Before: 只能用於沒有輸出埠的模組
      - After: 僅適用於純組合邏輯或不含輸出埠與雙向埠的頂層驗證包裝模組
  - **Q2** (ans=B): 比較同步復位 `always_ff @(posedge clk) if (!rst_n) q <= 0;` 與非同步復位 `always_ff @(posedge clk or negedge rst_n)`，當 `rst_n` 在時脈低電位期間拉低 2ns 又立刻拉高時，兩者表現有何不同？
    - Option A:
      - Before: 只有同步復位會立即清零 `q`
      - After: 僅同步復位會立即清零 `q`，非同步復位須等到下個時脈正緣才動作
    - Option B *(Correct)*:
      - Before: 同步復位不會清零 `q`（因正緣未採樣到 `rst_n==0`）；非同步復位在 `rst_n` 下降沿瞬間即刻將 `q` 清零
      - After: 同步復位不動作；非同步復位在 `rst_n` 下降沿立即清零 `q`
    - Option C:
      - Before: 兩者都不會清零 `q`
      - After: 兩者皆須在時脈正緣採樣到 `rst_n == 0`，因此皆不會清零 `q`
    - Option D:
      - Before: 兩者都會立即清零 `q`
      - After: 兩者皆會在 `rst_n` 下降沿即時清零 `q`，僅釋放時機有所差異
  - **Q3** (ans=D): 在 Testbench 中驅動同步 DUT 輸入訊號 `d` 時，為何常選擇在 `@(negedge clk)` 改變 `d`，再於 `@(posedge clk); #1;` 檢查輸出 `q`？
    - Option A:
      - Before: 因為 `always_ff` 是在 `negedge clk` 鎖存資料
      - After: 因為 `always_ff` 實際上是在 `negedge clk` 鎖存輸入並於正緣輸出
    - Option B:
      - Before: 為了讓模擬速度加快兩倍
      - After: 為了減少每個時脈週期的事件排程次數，讓模擬器執行速度提升一倍
    - Option C:
      - Before: 因為模擬器禁止在 `posedge clk` 之後使用 `#1`
      - After: 因為 IEEE 1800 禁止在 `@(posedge clk)` 之後接續使用 `#1` 延遲語句
    - Option D *(Correct)*:
      - Before: 確保在 `posedge clk` 到來前 `d` 已經穩定（避免零延遲競爭），並在正緣觸發且 NBA 更新完成後讀取新 `q`
      - After: 確保正緣前 `d` 已穩定避免競爭，並在正緣 NBA 更新後讀取 `q`
  - **Q5** (ans=C): 執行模擬時若忘記在 Testbench 內呼叫 `$finish`，且頂層含有 `always #5 clk = ~clk;` 振盪時脈，會發生什麼狀況？
    - Option A:
      - Before: 模擬器在跑滿 1000ns 後自動終止
      - After: 模擬器在偵測到所有 `initial` 區塊皆已結束且滿 1000ns 後自動終止
    - Option B:
      - Before: `initial` 區塊跑完就會自動殺掉 `always` 區塊
      - After: `initial` 區塊執行完畢時會自動終止同一模組內的 `always` 振盪區塊
    - Option C *(Correct)*:
      - Before: 時脈事件無窮產生，模擬器將永遠無法自動結束並持續跑到主機超時或磁碟被波形寫爆
      - After: 時脈事件無窮產生，模擬不會自動結束直到超時或磁碟滿
    - Option D:
      - Before: 編譯期直接報錯要求加上 `$finish`
      - After: 編譯器在 Elaboration 階段會直接報錯，強制要求補寫 `$finish`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-51 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-61` — 陣列篩選、排序與條件總和
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix; P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `76d249a05a8ec582b39c462e96d2a78e618814979ddf4ec6852acdadf3c71519` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `75fa3ebda5643842ec9e3e14c9b0f34c959b75efa678853bcc7ed70acd7fd62c`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：陣列篩選、排序與條件總和):
```diff
- L2:   int priority[$] = {5, 2, 7, 4};
+ L2:   int priorities[$] = {5, 2, 7, 4};
- L6:     even_values = priority.find() with (item % 2 == 0);
+ L6:     even_values = priorities.find() with (item % 2 == 0);
- L9:     priority.sort();
+ L9:     priorities.sort();
- L10:     large_sum = priority.sum() with (item > 4 ? item : 0);
+ L10:     large_sum = priorities.sum() with (item > 4 ? item : 0);
- L11:     if (priority[0] != 2 || priority[1] != 4 ||
+ L11:     if (priorities[0] != 2 || priorities[1] != 4 ||
- L12:         priority[2] != 5 || priority[3] != 7 || large_sum != 12)
+ L12:         priorities[2] != 5 || priorities[3] != 7 || large_sum != 12)
```
- **Modified Questions (1)**:
  - **Q3** (ans=C): 如何利用 `sum() with (...)` 一行算出 `int arr[]` 中「所有偶數元素的總和」（奇數不計入）？
    - Option A:
      - Before: `arr.find(x) with (x%2==0).sum()`（鏈式呼叫在許多 SV 模擬器不支援！）
      - After: `arr.find(x) with (x%2==0).sum()`
    - Option D:
      - Before: `arr.sum() with (item % 2 == 0)`（注意：這會變成算有幾個偶數，且 1-bit 還會溢位！）
      - After: `arr.sum() with (item % 2 == 0)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-61 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-75` — 移位暫存器與組合奇偶校驗
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix; P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `9742506b4c43511c59a088623333f7b4f5397e4dcda546f4cfa79c50defdebb4` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `60cbd1a522aa84f749d1a0ef5f68bdc5d66136fb97cb6ac52776902fb7243643`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：移位暫存器與組合奇偶校驗):
```diff
- L3:   always_ff @(posedge clk) begin
+ L3:   timeunit 1ns; timeprecision 1ps;
- L4:     if (!rst_n) stored <= 0;
+ L4:   always_ff @(posedge clk) begin
- L5:     else stored <= {stored[2:0], serial_in};
+ L5:     if (!rst_n) stored <= 0;
- L6:   end
+ L6:     else stored <= {stored[2:0], serial_in};
- L7:   always_comb parity = ^stored;
+ L7:   end
- L8: endmodule
+ L8:   always_comb parity = ^stored;
- L9: module tb_shift_parity;
+ L9: endmodule
- L10:   timeunit 1ns; timeprecision 1ps;
+ L10: module tb_shift_parity;
- L11:   logic clk = 0, rst_n = 0, serial_in = 0;
+ L11:   timeunit 1ns; timeprecision 1ps;
- L12:   logic [3:0] stored;
+ L12:   logic clk = 0, rst_n = 0, serial_in = 0;
- L13:   logic parity;
+ L13:   logic [3:0] stored;
- L14:   shift_parity dut(.*);
+ L14:   logic parity;
- L15:   always #5 clk = ~clk;
+ L15:   shift_parity dut(.*);
- L16:   initial begin
+ L16:   always #5 clk = ~clk;
- L17:     @(posedge clk); #1;
+ L17:   initial begin
- L18:     if (stored !== 0) $fatal(1, "Synchronous reset failed");
+ L18:     @(posedge clk); #1;
- L19:     @(negedge clk); rst_n = 1; serial_in = 1;
+ L19:     if (stored !== 0) $fatal(1, "Synchronous reset failed");
- L20:     @(negedge clk); serial_in = 0;
+ L20:     @(negedge clk); rst_n = 1; serial_in = 1;
- L21:     @(negedge clk); serial_in = 1;
+ L21:     @(negedge clk); serial_in = 0;
- L23:     @(posedge clk); #1;
+ L23:     @(negedge clk); serial_in = 1;
- L24:     if (stored !== 4'b1011 || parity !== 1'b1)
+ L24:     @(posedge clk); #1;
- L25:       $fatal(1, "Shift or parity mismatch: stored=%b parity=%b", stored, parity);
+ L25:     if (stored !== 4'b1011 || parity !== 1'b1)
- L26:     $display("PASS: shifted 1011 and odd parity 1");
+ L26:       $fatal(1, "Shift or parity mismatch: stored=%b parity=%b", stored, parity);
- L27:     $finish;
+ L27:     $display("PASS: shifted 1011 and odd parity 1");
- L28:   end
+ L28:     $finish;
- L29:   initial begin #100; $fatal(1, "Watchdog expired"); end
+ L29:   end
- L30: endmodule
+ L30:   initial begin #100; $fatal(1, "Watchdog expired"); end
+ L31: endmodule
```
- **Modified Questions (1)**:
  - **Q3** (ans=D): 下列關於 `always_ff` 敏感清單的寫法，何者符合可合成非同步低電位復位 (Async Active-Low Reset) 規範？
    - Option A:
      - Before: `always_ff @(clk or rst_n)`（準位敏感，非邊緣觸發！）
      - After: `always_ff @(clk or rst_n)`
    - Option C:
      - Before: `always_ff @(posedge clk or posedge rst_n) if (!rst_n) q <= 0; else q <= d;`（極性接反！）
      - After: `always_ff @(posedge clk or posedge rst_n) if (!rst_n) q <= 0; else q <= d;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-75 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-80` — 異質訊息共用 Virtual 優先級介面
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix; P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `91a5c6e885361fa6b622f8660e7e143ff01bc58cceb023907fc4fbf1b634b54e` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `580f5aa61c053a57876a8826d79a655671dbc1df1d7da80d057f9ae3191f4367`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：異質訊息共用 Virtual 優先級介面):
```diff
- L2:   virtual function int priority(); return 1; endfunction
+ L2:   virtual function int priority_level(); return 1; endfunction
- L5:   virtual function int priority(); return 5; endfunction
+ L5:   virtual function int priority_level(); return 5; endfunction
- L15:     foreach (items[i]) total += items[i].priority();
+ L15:     foreach (items[i]) total += items[i].priority_level();
```
  - *Lesson scenario note updated*: `情境：一般訊息與緊急訊息同放基底類 queue，透過 virtual priority_level() 計算總優先級。單檔完整。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_message_dispatch -do "run...`
- **Modified Questions (1)**:
  - **Q4** (ans=C): 若 `Base b_h = new Child();`（`Child` 有新增方法 `void extra()`，但 `Base` 沒有宣告 `extra()`），直接呼叫 `b_h.extra();` 會發生什麼？
    - Option C *(Correct)*:
      - Before: 編譯期報錯！編譯器只看 `b_h` 的靜態型別 `Base`，`Base` 沒有 `extra()`（必須先 `$cast(c_h, b_h)` 轉回 `Child` 才能呼叫）
      - After: 編譯期會報錯：編譯器只看 `b_h` 的靜態型別 `Base`，`Base` 沒有 `extra()`（必須先 `$cast(c_h, b_h)` 轉回 `Child` 才能呼叫）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-80 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-89` — 抽象比對器的精確與容差策略
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix; P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `bef4082933f9e0d4e71acc8d894fb32d7964295185fa60376a578d6c31a5ea73` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `98e8a103adac20e29dac4df12e471b8b3acdbc82dd2c2ec735201805e9964fa8`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：抽象比對器的精確與容差策略):
```diff
- L15:   Checker checker;
+ L15:   Checker active_checker;
- L20:     checker = exact;
+ L20:     active_checker = exact;
- L21:     if (checker.match(10, 11)) $fatal(1, "Exact checker was too lenient");
+ L21:     if (active_checker.match(10, 11)) $fatal(1, "Exact checker was too lenient");
- L22:     checker = tolerant;
+ L22:     active_checker = tolerant;
- L23:     if (!checker.match(10, 11)) $fatal(1, "Tolerant checker rejected delta one");
+ L23:     if (!active_checker.match(10, 11)) $fatal(1, "Tolerant checker rejected delta one");
```
- **Modified Questions (3)**:
  - **Q1** (ans=B): 如果在一個「普通非抽象」類別 `class NormalCls;` 內部宣告了 `pure virtual function void foo();`，編譯器會如何處理？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！`pure virtual` 方法只能宣告在 `virtual class`（抽象類別）或 `interface class` 內部
      - After: 編譯期會報錯：`pure virtual` 方法只能宣告在 `virtual class`（抽象類別）或 `interface class` 內部
  - **Q2** (ans=B): 撰寫 `pure virtual` 方法原型時，下列哪種語法是正確的？
    - Option C:
      - Before: `virtual pure function void check(int a) = 0;`（C++ 語法在 SV 非法！）
      - After: `virtual pure function void check(int a) = 0;`
  - **Q4** (ans=D): 一個沒有包含任何 `pure virtual` 方法的 `virtual class BaseUtil;`（裡面所有方法都已寫好實作），是否可以直接執行 `BaseUtil u = new();`？
    - Option D *(Correct)*:
      - Before: 不行！只要類別標記了 `virtual class`，無論內部有無 `pure virtual` 方法，一律禁止直接實例化
      - After: 不可行：只要類別標記了 `virtual class`，無論內部有無 `pure virtual` 方法，一律禁止直接實例化
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-89 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-107` — Inline 硬約束覆寫 Soft 預設值
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c55a839dbda026199186527727655bc4ef9c88fd63f683d8074f72db9436b82a` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `9d3bde9b1f21940478344bb31d73ac7ea9ac8feaf7753a51a8d0489714e8ecfe`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：Inline 硬約束覆寫 Soft 預設值):
```diff
- L2:   rand bit [2:0] priority;
+ L2:   rand bit [2:0] prio_level;
- L3:   constraint c_default { soft priority == 1; }
+ L3:   constraint c_default { soft prio_level == 1; }
- L9:     if (!choice.randomize() || choice.priority != 1)
+ L9:     if (!choice.randomize() || choice.prio_level != 1)
- L11:     if (!choice.randomize() with { priority == 3; } || choice.priority != 3)
+ L11:     if (!choice.randomize() with { prio_level == 3; } || choice.prio_level != 3)
```
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-107 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-142` — Local 密鑰與 Protected 子類欄位
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `38de41185a6bdc8fb22a88abaa79f09df06d781c91603ac9111981191a27d9e5` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `e0fbd663fc82164c15a552a3b39fcae55b187b7e8cefc3166aede6556b6fb6f2`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：Local 密鑰與 Protected 子類欄位):
```diff
- L3:   protected int sequence;
+ L3:   protected int seq_num;
- L4:   function new(int secret, int sequence);
+ L4:   function new(int secret, int seq_num);
- L5:     this.secret = secret; this.sequence = sequence;
+ L5:     this.secret = secret; this.seq_num = seq_num;
- L7:   function bit matches(int candidate); return candidate == secret; endfunction
+ L7:   function bit matches_secret(int candidate); return candidate == secret; endfunction
- L8:   function int sequence_value(); return sequence; endfunction
+ L8:   function int sequence_value(); return seq_num; endfunction
- L11:   function new(int secret, int sequence); super.new(secret, sequence); endfunction
+ L11:   function new(int secret, int seq_num); super.new(secret, seq_num); endfunction
- L12:   function void advance(); sequence++; endfunction
+ L12:   function void advance(); seq_num++; endfunction
- L18:     if (!record.matches(77) || record.matches(12)) $fatal(1, "Local secret check failed");
+ L18:     if (!record.matches_secret(77) || record.matches_secret(12)) $fatal(1, "Local secret check failed");
```
  - *Lesson scenario note updated*: `情境：BaseRecord 的 local secret 只能經公開驗證方法讀取；protected seq_num 可供子類加一。單檔只測合法存取路徑。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_access_modif...`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-142 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-68` — Env 封裝廣播與比對
- **Suggested Review Priority**: P1-HIGH (Code Modified)
- **Change Reason**: P0-01/P0-02 SV/UVM reserved keyword or timeunit/scope fix
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `6e7df17995b71f1ae8f82b9540454c2d8e1ef27551e94866e830fd651c1a78fa` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `dce52f3d0ae07768f342e04fb15fae44b59b48a9183c1a243435da0e6c094b50`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Code Blocks**:
  - Section 1 (獨立主範例：Env 封裝廣播與比對):
```diff
- L16:   int count,last,sample;
+ L16:   int count,last,sampled_val;
- L18:     cp: coverpoint sample {bins expected_sample={7};}
+ L18:     cp: coverpoint sampled_val {bins expected_sample={7};}
- L24:     count++; last=value; sample=value; cg.sample();
+ L24:     count++; last=value; sampled_val=value; cg.sample();
```
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-68 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-53` — 比較二態與四態的初始化結果
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c69f7663f4875c17d4309d3b979ba1dd94cedd65576ea2264d4f8c2d3d85fc51` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `1e1245b1e1221cbe26b8c441b4cb531edaf7c2d756338e571153afb569fc06f5`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=C): 在 SystemVerilog 中執行 `real r = 3.7; int n = int'(r);` 後，`n` 的數值為何？
    - Option A:
      - Before: 編譯錯誤，不允許 `real` 轉 `int`
      - After: 編譯期報錯（不允許 `real` 轉 `int`）
    - Option B:
      - Before: `0`
      - After: `0`（溢位歸零）
    - Option C *(Correct)*:
      - Before: `4`（SystemVerilog 將 `real` 轉整數時採**四捨五入**，與 C 語言無條件捨去截斷不同！）
      - After: `4`（四捨五入取整）
    - Option D:
      - Before: `3`
      - After: `3`（向零無條件捨去）
  - **Q2** (ans=C): 在驗證碼中常見 `void'($value$plusargs("CNT=%d", cnt));`，外層包上 `void'(...)` 的目的為何？
    - Option A:
      - Before: 把回傳值強制改成 `0` 並中止模擬
      - After: 將該系統函式的回傳值強制覆寫為 `0` 並在失敗時立即中止模擬
    - Option B:
      - Before: 提升函式執行效能 10 倍
      - After: 告知編譯器略過回傳值記憶體配置，藉此大幅提升函式呼叫效能
    - Option C *(Correct)*:
      - Before: 向編譯器與 Lint 工具明確聲明「刻意忽略此函式的回傳值」，消除 Unused Return Value 警告
      - After: 明確宣告刻意忽略回傳值，消除 Unused Return Value 警告
    - Option D:
      - Before: 將函式強制轉換成 `task` 執行
      - After: 將原本零耗時的 `function` 強制包裝為可等待事件的 `task` 執行
  - **Q3** (ans=A): 關於 `chandle` 資料型別的用途與限制，下列何者正確？
    - Option A *(Correct)*:
      - Before: 用來保存 DPI-C 函式回傳的 C 語言指標，初值為 `null`，支援 `==`/`!=` 比較但禁止對其做加減算術運算
      - After: 保存 DPI-C 指標，初值 `null`，可做 `==`/`!=` 但禁止算術運算
    - Option B:
      - Before: 可在 SV 中直接透過 `*c_ptr` 解參考讀寫主機記憶體
      - After: 可在 SystemVerilog 中直接透過 `*c_ptr` 解參考讀寫主機記憶體位址
    - Option C:
      - Before: 預設初值為 `32'hx`
      - After: 屬於 4-state 32-bit 指標型別，在模擬 `t=0` 時的預設初值為 `32'hx`
    - Option D:
      - Before: 可作為 `always_ff` 的可合成暫存器
      - After: 可用於 `always_ff` 區塊中作為可合成之暫存器位址指標傳遞給硬體
  - **Q4** (ans=A): 比較 `shortreal` 與 `real` 兩種浮點型別，對應到 C 語言分別為何？
    - Option A *(Correct)*:
      - Before: `shortreal` 對應 32-bit IEEE 754 `float`；`real` 對應 64-bit IEEE 754 `double`
      - After: `shortreal` 為 32-bit `float`；`real` 為 64-bit `double`
    - Option B:
      - Before: 兩者皆為 64-bit `double`
      - After: 兩者在 IEEE 1800 中皆對應 64-bit IEEE 754 `double`，僅顯示精度不同
    - Option C:
      - Before: `shortreal` 對應 16-bit、`real` 對應 32-bit
      - After: `shortreal` 對應 16-bit 半精度浮點數，`real` 對應 32-bit 單精度 `float`
    - Option D:
      - Before: `shortreal` 只能存放整數
      - After: `shortreal` 僅能儲存帶小數的定點整數，不支援 IEEE 754 浮點格式
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-53 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-54` — Logic 控制與 Wire 三態匯流排
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `32e67ecb9c70186bcd180be2d35658d619548581beca97c908ce628391a22f19` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `27b54f61ec1fb8a494f26c872775c58030b87362d9bb1ff74e8534b264396622`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (5)**:
  - **Q1** (ans=B): 在 SystemVerilog 中，若將同一個 `logic` 訊號同時放在兩條獨立的 `assign` 語句左側（例如 `assign bus = a; assign bus = b;`），會發生什麼？
    - Option A:
      - Before: 輸出變成 `1'bz`
      - After: 兩條驅動自動進入高阻抗解析，最終輸出為 `1'bz`
    - Option B *(Correct)*:
      - Before: 編譯/Elaboration 報錯（不允許多個連續驅動源驅動同一個 `logic` 變數）
      - After: 編譯／Elaboration 報錯：不允許多個連續驅動源
    - Option C:
      - Before: 後寫的 `assign` 自動覆蓋前者
      - After: 模擬器依據程式碼撰寫順序，以後寫的 `assign` 靜默覆蓋前者
    - Option D:
      - Before: 自動做 Wired-AND 強度解析
      - After: 自動比照 `wand` 規則進行 Wired-AND 強度解析並輸出交集值
  - **Q2** (ans=A): 宣告一個模組埠 `output logic q` 後，模組內部可以直接用 `assign q = a & b;` 驅動它，也可以改用 `always_ff @(posedge clk) q <= d;` 驅動它嗎？
    - Option A *(Correct)*:
      - Before: 可以（二選一單一驅動源即可）！這正是 `logic` 統一傳統 `reg` 與 `wire` 的最大便利性
      - After: 可以，只要維持單一驅動源（二選一）即可
    - Option B:
      - Before: 不可以，`output logic` 只能用於 `always` 區塊
      - After: 不可以，`output logic` 屬於變數型別，只能於 `always` 過程塊中賦值
    - Option C:
      - Before: 不可以，`assign` 左側只能是 `wire`
      - After: 不可以，`assign` 連續賦值語句的左側訊號一律必須宣告為 `wire`
    - Option D:
      - Before: 只有 1-bit `logic` 才能用 `assign`
      - After: 僅 1-bit `logic` 允許用 `assign` 驅動，多位元向量仍須宣告 `wire`
  - **Q3** (ans=B): 為何雙向三態埠（如 `inout wire [7:0] dq`）不能改宣告為 `inout logic [7:0] dq`？
    - Option A:
      - Before: 只是舊版 Verilog 習慣，其實 `inout logic` 完全合法
      - After: 其實 `inout logic` 完全合法，使用 `wire` 僅為延續傳統 Verilog-2001 習慣
    - Option B *(Correct)*:
      - Before: `inout` 埠天生意味著內外部雙向多驅動，`logic` 屬於變數型別不能當作 `inout` 埠（必須使用 `wire` 或明確的 `var` 以外之 net 型別）
      - After: `inout` 具多驅動語意，變數型別 `logic` 不可作 `inout` 埠，須用 `wire`
    - Option C:
      - Before: `logic` 是 2-state 型別
      - After: 因為 `logic` 在 IEEE 1800 規範中屬於 2-state 型別，不具強度解析能力
    - Option D:
      - Before: `logic` 無法表達高阻態 `Z`
      - After: 因為 `logic` 只能表達 `0`/`1`/`X` 三種狀態，無法表示三態高阻值 `Z`
  - **Q4** (ans=C): 關於 `reg` 與 `logic` 在 SystemVerilog (IEEE 1800) 規範中的語意差異，下列何者正確？
    - Option A:
      - Before: `logic` 預設為有號數，`reg` 預設為無號數
      - After: `logic` 預設為有號數（signed），而傳統 `reg` 預設為無號數（unsigned）
    - Option B:
      - Before: `reg` 可以多驅動，`logic` 不行
      - After: `reg` 允許多個連續驅動源同時驅動，`logic` 則嚴格限制為單一驅動源
    - Option C *(Correct)*:
      - Before: 兩者在 IEEE 1800 語法上是完全同義的 4-state 變數型別，現代程式碼全面推薦使用 `logic` 以避免「`reg` 就是暫存器」的誤導
      - After: 兩者同為 4-state 變數型別，現代規範推薦使用 `logic` 避免命名誤導
    - Option D:
      - Before: `reg` 一定會合成為正反器，`logic` 一定會合成為組合邏輯
      - After: `reg` 經合成工具後必產生正反器，`logic` 則必合成為純組合邏輯閘
  - **Q5** (ans=C): 若宣告 `logic [7:0] a;` 且未賦予初值，此時執行 `if (a == 8'h00)`，條件評估的結果為何？
    - Option A:
      - Before: `1'b1`（True）
      - After: `1'b1`（True），因未初始化的 `logic` 預設初值為 `8'h00`
    - Option B:
      - Before: 編譯期報錯
      - After: 編譯期直接報錯，禁止對尚未賦值的 `logic` 進行等值判斷
    - Option C *(Correct)*:
      - Before: `1'bx`（在 `if` 分支中視為 False，不會進入 `if` 主體），因為 `logic` 預設初值為 `8'hxx`
      - After: `1'bx`（在 `if` 中視為 False），因 `logic` 初值為 `8'hxx`
    - Option D:
      - Before: `1'b0`（False），因為 `logic` 初值為 `0`
      - After: `1'b0`（False），因 `logic` 預設初值為 `8'hff` 不等於 `8'h00`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-54 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-55` — 有號延伸與無號 Byte 回捲
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a21a7b17179b179ae9a043c5d087b4ec21443888ba9c054306ea332842cae095` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8ba42a8d32143baa159d283f42786b3dd41e677f6a0df51ef3a737a6b8cd331a`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=B): 在 `int a = -1; int unsigned b = 10;` 中，比較運算 `(a < b)` 的布林結果為何？
    - Option A:
      - Before: `1`（True）
      - After: `1`（True，比較器以有號數規則判斷 `-1 < 10`）
    - Option B *(Correct)*:
      - Before: `0`（False！因有號與無號混算時會全部轉成無號數，`-1` 變成 `32'hFFFF_FFFF`，遠大於 `10`）
      - After: `0`（False，混算轉無號使 `-1` 成為 `32'hFFFF_FFFF`）
    - Option C:
      - Before: 編譯期報錯禁止有號與無號直接比較
      - After: 編譯期報錯，IEEE 1800 禁止有號與無號整數直接比較
    - Option D:
      - Before: `1'bx`
      - After: `1'bx`（因符號位元不一致導致比較結果為未知態）
  - **Q2** (ans=B): 若宣告 `byte buf_arr[4];` 來存放網路封包原始位元組（預期數值範圍 0..255），並寫 `if (buf_arr[0] > 8'd200)`，會潛藏什麼嚴重 Bug？
    - Option A:
      - Before: `byte` 預設初值是 `X`
      - After: `byte` 預設初值為 `X`，未先清零將導致比較條件恆為假
    - Option B *(Correct)*:
      - Before: `byte` 預設為 signed（最大值僅 127），大於 127 的位元組會被當成負數（如 `0xFF = -1`），導致判斷錯亂！封包位元組應一律宣告為 `byte unsigned`
      - After: `byte` 預設為 signed（上限 127），大於 127 會成負數；應改用 `byte unsigned`
    - Option C:
      - Before: 陣列元素不允許使用 `byte` 型別
      - After: SystemVerilog 不允許以 `byte` 作為 Unpacked 陣列的元素型別，須改用 `bit [7:0]`
    - Option D:
      - Before: `byte` 其實只有 4-bit
      - After: `byte` 在與 `8'd200` 比較前會截斷成 7-bit，無法精確比對高位元資料
  - **Q4** (ans=A): 下列哪個 2-state 型別預設是 **unsigned**（無號）的？
    - Option A *(Correct)*:
      - Before: `bit`（以及 `bit [N-1:0]`）
      - After: `bit`
    - Option B:
      - Before: `shortint`
      - After: `shortint`（16-bit 整數）
    - Option C:
      - Before: `byte`
      - After: `byte`（8-bit 整數）
    - Option D:
      - Before: `longint`
      - After: `longint`（64-bit 整數）
  - **Q5** (ans=D): 若將 `bit [7:0] u8 = 8'h80;` 賦值給 `shortint s16 = u8;` 與將 `byte s8 = 8'h80;` 賦值給 `shortint s16_2 = s8;`，兩者結果分別為何？
    - Option A:
      - Before: `s16 = -128`，`s16_2 = 128`
      - After: `s16 = -128`，`s16_2 = 128`（兩者皆依目標型別 `shortint` 符號擴展）
    - Option B:
      - Before: 兩者皆為 `-128`
      - After: 兩者皆為 `-128`（因 `8'h80` 最高位元為 1，賦給有號型別必符號擴展）
    - Option C:
      - Before: 兩者皆為 `128`
      - After: 兩者皆為 `128`（8-bit 賦給 16-bit 變數時一律先做零擴展補位）
    - Option D *(Correct)*:
      - Before: `s16 = 128`（`u8` 為無號故零擴展成 `16'h0080`），`s16_2 = -128`（`s8` 為有號故符號擴展成 `16'hFF80`）
      - After: `s16 = 128`，`s16_2 = -128`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-55 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-56` — 由字串解析十進位測試參數
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `14c44dfc62725065d7bf3ca00f68b7ed1a64ce6310680703bdb8624da370e145` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `71acf4b84fdf00fa104d3b25841ee10a421b63e83588e8b674ea6336476f98a1`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=A): 在 SystemVerilog 中，欲將整數 `255` 轉成十六進位字串 `"ff"` 存入 `string s;`，下列寫法何者正確？
    - Option A *(Correct)*:
      - Before: `s.hextoa(255);`（`hextoa`/`itoa`/`bintoa` 是無回傳值的原地轉換方法，直接改寫 `s`！）
      - After: `s.hextoa(255);`
  - **Q2** (ans=D): 對 `string s = "1010_0011";` 呼叫 `int v = s.atobin();`，結果 `v` 是多少？
    - Option A:
      - Before: `10`（遇到底線 `_` 就停止）
      - After: `10`（解析遇到底線 `_` 字元即提早停止）
    - Option B:
      - Before: 執行期錯誤
      - After: 執行期觸發格式錯誤並中止模擬
    - Option C:
      - Before: `0`
      - After: `0`（含非法字元 `_` 故回傳預設值 0）
    - Option D *(Correct)*:
      - Before: `163`（`8'hA3`，`atobin()` 會自動忽略字串中的底線 `_` 分隔符）
      - After: `163`（`8'hA3`）
  - **Q3** (ans=A): 執行 `string s = "Hello"; byte c = s.getc(1);` 後，`c` 的內容是什麼？
    - Option A *(Correct)*:
      - Before: 字元 `'e'` 的 ASCII 碼（十進位 `101`、`8'h65`）
      - After: 字元 `'e'` 的 ASCII 碼（`101` / `8'h65`）
    - Option B:
      - Before: `0`
      - After: `0`（字串索引須透過 `substr` 才能取得 ASCII 碼）
    - Option C:
      - Before: 字元 `'H'`（索引從 1 開始）
      - After: 字元 `'H'` 的 ASCII 碼（字串方法索引從 1 起算）
    - Option D:
      - Before: 單字元字串 `"e"`
      - After: 單字元字串 `"e"`（型別為 `string` 而非 `byte`）
  - **Q5** (ans=D): 若將一個 24-bit 向量 `bit [23:0] v = "A B";`（中間含空字元 `8'h00`）賦值給 `string s = v;`，依 IEEE 1800 規則，`s` 的長度與內容為何？
    - Option A:
      - Before: 長度為 `3`，保留中間的 `0x00`
      - After: 長度為 `3`，完整保留中間的 `8'h00` 位元組
    - Option B:
      - Before: 長度為 `1`，遇到 ` ` 截斷只剩 `"A"`
      - After: 長度為 `1`，比照 C 字串遇 `\0` 截斷只剩 `"A"`
    - Option C:
      - Before: 編譯錯誤
      - After: 編譯期報錯，禁止將含 NUL 位元組的向量賦值給 `string`
    - Option D *(Correct)*:
      - Before: 長度為 `2`，內容為 `"AB"`（轉成 `string` 時所有內嵌的 `8'h00` NUL 位元組都會被自動忽略去除！）
      - After: 長度為 `2`，內容為 `"AB"`（自動略過內嵌 `8'h00`）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-56 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-57` — Enum 指令步進與回退
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a32443ec6474fd5b509d6f98de9adf8fdc9310000c4b5d5e2c219891270c2d42` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `5ee8c1c0a4e294b1b4545ef76712a94eafac8232553ad19ea17d29b5137b5be5`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=D): 下列哪個 `enum` 宣告會在編譯期直接報錯？
    - Option A:
      - Before: `enum { P[3] = 10 } e;`
      - After: `enum { P[3] = 10 } e;`（具初值的範圍展開宣告）
    - Option B:
      - Before: `enum int { X = -1, Y = 0, Z = 1 } e;`
      - After: `enum int { X = -1, Y = 0, Z = 1 } e;`（含負值成員宣告）
    - Option C:
      - Before: `enum bit [1:0] { A = 0, B = 3 } e;`
      - After: `enum bit [1:0] { A = 0, B = 3 } e;`（不連續數值跳號宣告）
    - Option D *(Correct)*:
      - Before: `enum bit [1:0] { A = 1, B, C = 2 } e;`（`B` 自動遞增成 `2`，與 `C = 2` 數值重複！）
      - After: `enum bit [1:0] { A = 1, B, C = 2 } e;`
  - **Q2** (ans=B): 宣告 `enum bit [1:0] { S0, S1, S2, S3, S4 } st;`（5 個成員但基底只有 2-bit）時，編譯器會怎麼處理？
    - Option A:
      - Before: 自動忽略 `S4`
      - After: 正常編譯，並自動忽略超出 2-bit 範圍的成員 `S4`
    - Option B *(Correct)*:
      - Before: 編譯期報錯，因為 2-bit 最多僅能表示 4 個數值（0~3），`S4` 會溢位回繞成 `0` 與 `S0` 衝突
      - After: 編譯期報錯：2-bit 無法容納 5 個唯一數值，`S4` 溢位衝突
    - Option C:
      - Before: 自動將 `st` 擴寬為 3-bit
      - After: 正常編譯，編譯器會自動將基底位寬擴展為 3-bit 以容納 5 成員
    - Option D:
      - Before: 正常編譯，且 `S4 == S0`
      - After: 正常編譯且不報錯，`S4` 溢位回繞後與 `S0` 共享數值 `0`
  - **Q3** (ans=A): 宣告 `enum { IDLE, RUN, PAUSE, DONE } st = RUN;`，呼叫 `st = st.next(3);` 後，`st` 的值為？
    - Option A *(Correct)*:
      - Before: `IDLE`（依序 RUN -> PAUSE -> DONE -> 回繞到 IDLE）
      - After: `IDLE`
  - **Q4** (ans=B): 在同一個 `module` 作用域內，能否宣告兩個不同型別的 `enum` 卻包含相同的成員名稱（例如 `enum { IDLE, BUSY } a; enum { IDLE, DONE } b;`）？
    - Option A:
      - Before: 可以，呼叫時寫 `a::IDLE` 即可
      - After: 可以，使用時透過變數名稱限定為 `a::IDLE` 與 `b::IDLE` 即可區分
    - Option B *(Correct)*:
      - Before: 不能！列舉成員名稱直接暴露在所屬外層作用域中，同名 `IDLE` 會造成重複宣告編譯錯誤（解法：加前綴如 `TX_IDLE`/`RX_IDLE` 或分裝不同 `package`）
      - After: 不行，列舉成員直接暴露於外層作用域，同名 `IDLE` 會造成重複宣告錯誤
    - Option C:
      - Before: 只會有警告不會報錯
      - After: 編譯器僅發出遮蔽警告，後續宣告的 `b` 會覆蓋 `IDLE` 的意義
    - Option D:
      - Before: 可以，因為 `a` 與 `b` 是不同型別
      - After: 可以，因為 `a` 與 `b` 屬於兩個各自獨立的匿名 `enum` 型別
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-57 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-58` — Packed Struct 封包欄位與整體位元佈局
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `30336a4dbd872240fa9b0e9638e392017b22db96593d5db564cf27ef73015e21` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `47b9f72d8a4cfccf7a67adb2f857755f618f3263a11ae021be6b98db4eb213f8`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (5)**:
  - **Q1** (ans=B): 在 `typedef struct { int a; int b; string s; } rec_t;` 中，執行 `rec_t r = '{a: 10, default: 0};` 時，`r.b` 與 `r.s` 會被設為什麼？
    - Option A:
      - Before: 兩者全部變成 `0`
      - After: 兩者全部設為 `0`，`r.s` 會自動轉為字元 `"0"`
    - Option B *(Correct)*:
      - Before: `r.b = 0`，`r.s` 若型別不相容於整數 `0` 會報錯或須指定 `string: ""`（更安全寫法是 `int: 0, string: ""`）
      - After: `r.b = 0`，但 `r.s` 與整數 `0` 型別不相容須另指定 `string: ""`
    - Option C:
      - Before: 編譯器自動忽略 `default`
      - After: 編譯器忽略 `default` 鍵值，僅賦值具名欄位 `r.a = 10`
    - Option D:
      - Before: 只有 `r.a` 會被賦值，其餘保持未初始化
      - After: 只有 `r.a` 會被賦值，其餘 `r.b` 與 `r.s` 維持未初始化狀態
  - **Q2** (ans=A): 比較 `struct` 與 `class` 的核心差異，下列敘述何者正確？
    - Option A *(Correct)*:
      - Before: `struct` 是值型別 (Value Type、靜態/Stack 配置、無需 `new()`、不可繼承無多型)；`class` 是參照型別 (Heap 配置、需 `new()`、支援繼承/多型/約束)
      - After: `struct` 為值型別（免 `new()`、無繼承）；`class` 為參照型別（支援繼承多型）
    - Option B:
      - Before: `struct` 可以繼承另一個 `struct`
      - After: `struct` 支援透過 `extends` 單一繼承另一個 `struct` 但不支援多型覆寫
    - Option C:
      - Before: `struct` 無法在 `module` 連接埠之間傳遞
      - After: `struct` 僅能在 `class` 內部作為封包欄位使用，無法跨 `module` 連接埠傳遞
    - Option D:
      - Before: `struct` 內部可以撰寫 `constraint` 與 `virtual function`
      - After: `struct` 內部可直接撰寫 `constraint` 隨機約束區塊與 `virtual function` 方法
  - **Q3** (ans=C): 對於 `typedef struct packed signed { bit [3:0] a; bit [3:0] b; } ps_t;`，賦值 `ps_t x = 8'hF0;` 後，以有號十進位 `%0d` 印出 `x` 與 `x.a` 分別為何？
    - Option A:
      - Before: 兩者都是負數
      - After: 兩者皆為負數（`x = -16`，`x.a = -1`）
    - Option B:
      - Before: 兩者都是正數
      - After: 兩者皆為正數（`x = 240`，`x.a = 15`）
    - Option C *(Correct)*:
      - Before: 整體 `x = -16`（因整個 packed struct 宣告為 `signed`，最高位為 1），但單獨欄位 `x.a = 15`（因欄位 `a` 自身宣告為無號 `bit [3:0]`）
      - After: `x = -16`，`x.a = 15`
    - Option D:
      - Before: 編譯錯誤，`struct packed` 不能加 `signed`
      - After: 編譯期報錯，IEEE 1800 禁止於 `struct packed` 加上 `signed`
  - **Q4** (ans=C): 欲比較兩個同型別 Unpacked Struct 變數 `r1` 與 `r2` 的所有欄位是否完全相等，在 SystemVerilog 中應如何撰寫？
    - Option C *(Correct)*:
      - Before: 直接使用 `if (r1 == r2)`（SystemVerilog 原生支援同型別 Unpacked Struct 逐欄位等值比對！）
      - After: 直接使用 `if (r1 == r2)`（支援同型別逐欄位等值比對）
  - **Q5** (ans=B): 為何業界寫法強烈建議用 `'{addr: 8'h10, len: 4}` 具名賦值樣式，而非位置賦值樣式 `'{8'h10, 4}`？
    - Option A:
      - Before: 位置賦值樣式只能用於 `packed` struct
      - After: 因為位置賦值樣式在 IEEE 1800 中僅允許用於 `struct packed` 結構
    - Option B *(Correct)*:
      - Before: 當未來在 `struct` 中間插入新欄位或調整欄位順序時，具名樣式仍能準確對應名稱（或立即編譯報錯提醒），不會靜默把數值塞錯欄位
      - After: 未來新增或重排欄位時仍能依名稱精準對應，避免靜默錯位賦值
    - Option C:
      - Before: 具名賦值樣式模擬速度較快
      - After: 因為具名賦值樣式會在編譯期展平，模擬執行速度明顯高於位置樣式
    - Option D:
      - Before: 位置賦值樣式在 IEEE 1800 中是非法語法
      - After: 因為位置賦值樣式無法搭配 `default` 鍵值為未列欄位設定初值
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-58 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-59` — Typedef 宣告陣列與 Alias 網路連結
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `e749544beed42e43e2454e34b2e9cfdb61f66f45c087f18e366b8c97024ee0a4` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `4c2554f4ad3431d9b3412160d58ce1922638c8b7da527c9688725095606d4d1b`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (3)**:
  - **Q1** (ans=C): 比較 `assign a = b;` 與 `alias a = b;`，兩者最核心的行為差異為何？
    - Option A:
      - Before: 兩者在模擬與合成中完全無差別
      - After: 兩者在 RTL 模擬與邏輯合成中的行為完全一致，僅語法風格不同
    - Option B:
      - Before: `alias` 只能用於 `int` 與 `logic` 變數
      - After: `alias` 僅能用於 `int` 與 `logic` 等變數型別，不可用於 `wire` 線網
    - Option C *(Correct)*:
      - Before: `assign` 是單向連續驅動（`b` 驅動 `a`）；`alias` 是雙向等效線網短路（無論驅動 `a` 或 `b`，另一端都會雙向同步反映）
      - After: `assign` 為單向連續驅動；`alias` 為雙向等效線網短路
    - Option D:
      - Before: `assign` 是雙向的，`alias` 是單向的
      - After: `assign` 支援雙向訊號傳遞；`alias` 則為嚴格的單向緩衝連接
  - **Q3** (ans=D): 使用 `typedef bit [3:0] nibble_t; nibble_t arr[2];` 宣告陣列，與 `bit [3:0] arr[2];` 相比，下列敘述何者正確？
    - Option A:
      - Before: `typedef` 會額外消耗兩倍模擬記憶體
      - After: 使用 `typedef` 宣告陣列會額外建立型別描述表並消耗兩倍模擬記憶體
    - Option B:
      - Before: `nibble_t arr[2]` 會變成 8-bit Packed 陣列
      - After: `nibble_t arr[2]` 會自動合併為單一 8-bit Packed 向量而非 Unpacked 陣列
    - Option C:
      - Before: `nibble_t` 不能再作為 `struct packed` 的成員
      - After: 經 `typedef` 定義的 `nibble_t` 不能再作為 `struct packed` 內部的成員欄位
    - Option D *(Correct)*:
      - Before: 兩者建立出相容的 2 元素 Unpacked 陣列（每個元素為 4-bit Packed 向量），但 `typedef` 讓函式回傳陣列或當成參數型別變得極度清晰合法
      - After: 兩者均為 2 元素 Unpacked 陣列，且 `typedef` 讓陣列可作函式參數或回傳型別
  - **Q4** (ans=A): 撰寫 `typedef logic [7:0] my_byte_t;` 後，若想宣告一個 4 個 `my_byte_t` 組成的 **Packed** 32-bit 向量，正確寫法為？
    - Option A *(Correct)*:
      - Before: `my_byte_t [3:0] word32;`（維度寫在變數名稱左側即為 Packed 維度）
      - After: `my_byte_t [3:0] word32;`
    - Option B:
      - Before: `packed my_byte_t word32[4];`
      - After: `packed my_byte_t word32[4];`（以 `packed` 修飾詞前置宣告）
    - Option C:
      - Before: 不允許對 `typedef` 型別再加 Packed 維度
      - After: 無法宣告，IEEE 1800 禁止對 `typedef` 型別再附加 Packed 維度
    - Option D:
      - Before: `my_byte_t word32 [3:0];`（這是 Unpacked 陣列）
      - After: `my_byte_t word32 [3:0];`（維度置於變數名稱右側）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-59 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-53` — UVM 類別庫安裝與 Factory 探測
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `499956b5ab212fe17d07e8322cc73b4637b37e8f3ea909f1d3ce48469b01ab52` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `cdb9756c20e067d65e4bc910568715a36e7f152c7534271ee8a4f50b046c6e03`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=A): 當使用自行下載的官方 UVM 原始碼套件手動編譯時，除了引入 `uvm_pkg.sv`，為什麼還必須在編譯指令加上 `+incdir+$UVM_HOME/src`？
    - Option A *(Correct)*:
      - Before: 讓模擬器在處理 `` `include "uvm_macros.svh" `` 與內部 `.svh` 標頭檔時能正確搜尋到 `$UVM_HOME/src` 目錄
      - After: 讓編譯器在展開 `` `include "uvm_macros.svh" `` 與內部 `.svh` 時能找到標頭檔
    - Option B:
      - Before: 用來指定輸出波形檔的路徑
      - After: 用來指定模擬器在執行期輸出波形檔與 UVM 覆蓋率資料庫的目標存放目錄
    - Option C:
      - Before: 用來設定預設的 `+UVM_TESTNAME`
      - After: 用來向 UVM 測試執行器註冊預設的 `+UVM_TESTNAME` 與命令列 Plusargs 搜尋路徑
    - Option D:
      - Before: 用來設定模擬時間解析度為 1ns
      - After: 用來強制覆寫所有 UVM 類別檔案的預設時間單位與模擬精度為 `1ns/1ps`
  - **Q2** (ans=B): 如果在編譯 UVM 時加上了 `+define+UVM_NO_DPI`（不編譯連結 `uvm_dpi.cc`），下列哪兩項 UVM 功能會受到直接影響或無法運作？
    - Option A:
      - Before: `uvm_factory` 的 `type_id::create()`
      - After: `uvm_factory` 的 `type_id::create()` 建立機制與型別覆寫功能將全部停用
    - Option B *(Correct)*:
      - Before: 正規表達式匹配（RegEx，如部分複雜路徑比對）與 RAL HDL Backdoor 存取（`uvm_hdl_read` / `uvm_hdl_deposit`）
      - After: RegEx 路徑比對與 RAL HDL Backdoor 存取（`uvm_hdl_read`/`deposit`）
    - Option C:
      - Before: `build_phase` 與 `connect_phase`
      - After: 靜態階層建構期的 `build_phase` 與 `connect_phase` 遍歷排程機制
    - Option D:
      - Before: `uvm_driver` 與 `uvm_monitor` 連線
      - After: `uvm_driver` 與 `uvm_sequencer` 之間的 `seq_item_port` TLM 握手連線
  - **Q3** (ans=C): 在 Synopsys VCS、Cadence Xcelium 與 Siemens Questa 三大商業模擬器中，日常開發最快速啟用內建預編譯 UVM 函式庫的對應參數組合何者正確？
    - Option A:
      - Before: 三家都只能手動編譯 `uvm_dpi.cc`，無法使用內建參數
      - After: 三家模擬器皆無內建預編譯 UVM 參數，必須手動編譯 `uvm_pkg.sv` 與 `uvm_dpi.cc`
    - Option B:
      - Before: 只需在程式碼寫 `import uvm_pkg::*;` 就不需要任何編譯參數
      - After: 只需在原始碼中撰寫 `import uvm_pkg::*;`，三家模擬器均無須額外命令列參數
    - Option C *(Correct)*:
      - Before: VCS 用 `-ntb_opts uvm`、Xcelium 用 `-uvm`、Questa 用 `-uvm`（搭配 `uvm_pkg`）
      - After: VCS 用 `-ntb_opts uvm`、Xcelium 與 Questa 均用 `-uvm`
    - Option D:
      - Before: 三家都使用 `--enable-uvm-js`
      - After: 三家商業模擬器已依 IEEE 1800.2 統一改用 `--enable-uvm-builtin` 命令列旗標
  - **Q4** (ans=D): 在一個獨立的 SystemVerilog `package my_vip_pkg;` 內撰寫 UVM 類別時，`` `include "uvm_macros.svh" `` 與 `import uvm_pkg::*;` 的標準擺放位置為何？
    - Option A:
      - Before: 只需要 `import uvm_pkg::*;`，不需要 `` `include "uvm_macros.svh" ``
      - After: 僅需在 `package` 內部撰寫 `import uvm_pkg::*;`，不需再 `` `include "uvm_macros.svh" ``
    - Option B:
      - Before: 兩者都放在 `endpackage` 之後
      - After: 兩者皆須擺放在 `endpackage` 之後，以免全域巨集定義汙染套件內部命名空間
    - Option C:
      - Before: 巨集會隨著 `import uvm_pkg::*;` 自動匯入，不需另外 include
      - After: 前置處理器巨集會隨 `import uvm_pkg::*;` 自動匯入，無須另外以 `` `include `` 載入
    - Option D *(Correct)*:
      - Before: `` `include "uvm_macros.svh" `` 放在套件開頭（或模組外），`import uvm_pkg::*;` 必須寫在 `package my_vip_pkg;` **內部**，才能讓套件裡所有類別看得見 `uvm_component` 等基底類別
      - After: `` `include "uvm_macros.svh" `` 置於檔頭或套件內，`import uvm_pkg::*;` 置於套件內
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-53 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-54` — 兩種 Hello UVM Test
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `250e57b16f66a730e7e9b9c78ffc89dc41c4f981be025c043dd1eb4f64b77769` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `624ff2363055de2dc04a7586f84488c340288f4463f16a1c5a83b1908b8bcf33`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (3)**:
  - **Q2** (ans=D): 如果 `tb_hello` 中寫成無參數的 `run_test();`，但模擬命令列卻忘記傳入 `+UVM_TESTNAME=...`，會發生什麼結果？
    - Option A:
      - Before: UVM 會自動執行檔案中第一個定義的 `uvm_test`
      - After: UVM 會自動搜尋並建立編譯單元中第一個向 Factory 註冊的 `uvm_test` 子類別
    - Option B:
      - Before: 編譯階段會報語法錯誤
      - After: 編譯階段會直接報語法錯誤，因為 `run_test()` 強制要求傳入非空字串引數
    - Option C:
      - Before: 模擬會空轉直到 Timeout
      - After: 模擬器會跳過所有 UVM Phase 並於 `run_phase` 空轉，直到 Watchdog Timeout 中止
    - Option D *(Correct)*:
      - Before: UVM 會觸發 `UVM_FATAL`（`INVTST` 或無指定測試）並結束模擬，提醒未指定測試名稱
      - After: 觸發 `UVM_FATAL`（未指定測試名稱或 `INVTST`）並結束模擬
  - **Q3** (ans=A): 在 `hello_base_test` 的建構子 `function new(string name = "hello_base_test", uvm_component parent = null);` 中，為什麼兩個參數都建議提供預設值？
    - Option A *(Correct)*:
      - Before: 因為 UVM Factory 內部透過代理類別 `uvm_component_registry::create_component()` 建立實例時相容標準雙參數簽章，提供預設值也能方便直接實例化與繼承呼叫
      - After: 相容 Factory 代理建立簽章，並便於直接實例化與子類繼承呼叫
    - Option B:
      - Before: 否則不能使用 `uvm_info`
      - After: 若未提供預設值，UVM Report Handler 將無法為該元件分配訊息 ID 而禁用 `uvm_info`
    - Option C:
      - Before: 因為沒有預設值就不能寫 `super.new(name, parent)`
      - After: 因為 SystemVerilog 規定若函式參數沒有預設值，子類便無法呼叫 `super.new(name, parent)`
    - Option D:
      - Before: SystemVerilog 強制所有函式參數必須有預設值
      - After: 因為 IEEE 1800 強制所有類別建構子的全部形式參數皆須具備編譯期常數預設值
  - **Q5** (ans=C): 在 `uvm_info("HELLO", "訊息內容", UVM_LOW)` 的三個引數中，第一個字串 `"HELLO"` 代表什麼，以及為何不建議全部都寫死成 `"MY_MSG"`？
    - Option A:
      - Before: 它是該元件的實例名稱，會自動覆蓋 `get_name()`
      - After: 它代表該元件的實例名稱，傳入不同字串會同步覆寫 `get_name()` 的回傳值
    - Option B:
      - Before: 它是模擬器日誌檔案的副檔名
      - After: 它用來指定模擬器將該訊息自動導向輸出的獨立日誌檔案名稱與副檔名
    - Option C *(Correct)*:
      - Before: 它是訊息識別碼（Message ID），具語意的 ID 讓工程師能針對特定模組精準過濾 Verbosity、分流寫檔或用 Report Catcher 攔截！
      - After: 它是 Message ID，可依模組精準過濾 Verbosity、分流寫檔或供 Catcher 攔截
    - Option D:
      - Before: 它只用來計算訊息字數
      - After: 它僅作為文字對齊的填充標籤，不會影響 UVM Report Server 的任何過濾行為
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-54 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-55` — Object 與 Component 繼承差異
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `46d90cdd180c85b2006b5dc67ab2d31576003b6a08d0f0f9c4df7e0985b99750` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `c5a34268c685c583d70217bcc66c52080005d58e1fefabe029bdc55da9317652`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (3)**:
  - **Q1** (ans=A): 在 UVM Class Library 的繼承階層中，`uvm_sequence_base` 的直接父類別是哪一個？這項設計賦予了它什麼重要能力？
    - Option A *(Correct)*:
      - Before: 直接繼承自 `uvm_sequence_item`，因此一個 Sequence 可以像交易項目一樣在父序列中被巢狀啟動與透過 Sequencer 仲裁！
      - After: 繼承自 `uvm_sequence_item`，使序列能被巢狀啟動與受 Sequencer 仲裁
    - Option B:
      - Before: 直接繼承自 `uvm_driver`
      - After: 直接繼承自 `uvm_driver`，使其能直接存取 `virtual interface` 驅動硬體腳位
    - Option C:
      - Before: 直接繼承自 `uvm_void`
      - After: 直接繼承自 `uvm_void`，以避開 `uvm_object` 的複製與比對開銷提升效能
    - Option D:
      - Before: 直接繼承自 `uvm_component`，因此擁有 `build_phase`
      - After: 直接繼承自 `uvm_component`，因此每個序列皆具備獨立的 `build_phase` 與階層路徑
  - **Q4** (ans=D): 下列關於 `uvm_void` 在 UVM Class Library 中扮演角色的敘述，何者正確？
    - Option A:
      - Before: 它負責實作 `copy()` 與 `compare()`
      - After: 它負責實作所有 UVM 物件共用的 `copy()`、`compare()` 與 `pack()` 預設方法
    - Option B:
      - Before: 它是所有 `uvm_driver` 的直接父類別
      - After: 它是所有 `uvm_driver` 與 `uvm_monitor` 元件的直接父類別並管理虛擬介面
    - Option C:
      - Before: 它用來表示 `null` 指標
      - After: 它專用於在 `uvm_config_db` 查詢失敗時作為空指標 `null` 的替代回傳物件
    - Option D *(Correct)*:
      - Before: 它是最頂層的空抽象類別，不包含任何成員變數或方法，用來作為所有 UVM 類別（包含 `uvm_object` 與部分底層結構）的通用容器指標型別
      - After: 最頂層空抽象基底類別，無成員與方法，作為 UVM 類別的通用基底指標型別
  - **Q5** (ans=A): 在 RAL 相關類別中，哪一個類別是繼承自 `uvm_component`（因此必須使用 `` `uvm_component_utils `` 註冊且在 `build_phase` 以 `parent = this` 建立）？
    - Option B:
      - Before: `uvm_reg_adapter`
      - After: `uvm_reg_adapter`（交易轉換器）
    - Option C:
      - Before: `uvm_reg_map`
      - After: `uvm_reg_map`（暫存器位址映射表）
    - Option D:
      - Before: `uvm_reg_block`
      - After: `uvm_reg_block`（暫存器區塊容器）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-55 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-56` — 小型 DUT 的端到端 UVM 平台
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `0c80da2bc44721bae841680c91f4c7c42261a668c73682793d42008899727e11` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `a52e84c3978dfa628f7298a70cac80b51a373be4137b26f7399e42763dbb47cd`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (4)**:
  - **Q1** (ans=C): 在建構第一個完整 UVM Testbench（如 `tb_first_uvm`）時，`uvm_config_db#(virtual reg_if)::set(...)` 應該在 `run_test()` 之前還是之後呼叫？
    - Option A:
      - Before: 放在 `always #5ns clk = ~clk;` 裡面
      - After: 應放在 `always #5ns clk = ~clk;` 時脈產生區塊中，確保每拍重新更新介面參考
    - Option B:
      - Before: 必須在 `run_test()` 之後呼叫
      - After: 必須在 `run_test()` 之後呼叫，等待 `uvm_test_top` 建立完成後才能寫入配置
    - Option C *(Correct)*:
      - Before: 必須在 `run_test()` **之前**呼叫，否則 `uvm_test_top` 及其子元件進入 `build_phase` 執行 `get()` 時資料庫裡還沒有 `reg_vif`！
      - After: 須在 `run_test()` 之前呼叫，供 `build_phase` 的 `get()` 讀取
    - Option D:
      - Before: 前後順序沒有差別
      - After: 前後呼叫順序沒有差別，因為 `uvm_config_db::get()` 會自動阻塞等待 `set()` 完成
  - **Q2** (ans=D): 在 `tb_first_uvm` 的兩個 `initial` 區塊中，第一個負責驅動 `rst_n` 重置訊號，第二個負責 `set()` 與 `run_test()`。為什麼 `Driver` 與 `Monitor` 的 `run_phase` 應該在開始工作前先等待 `@(posedge vif.rst_n)`？
    - Option A:
      - Before: 因為 `uvm_config_db` 要等 `rst_n == 1` 才能讀
      - After: 因為 `uvm_config_db` 必須等到硬體 `rst_n == 1` 釋放後才允許元件讀取介面句柄
    - Option B:
      - Before: 因為 `always` 區塊要等 `rst_n == 1` 才開始產生時脈
      - After: 因為頂層測試平台的 `always` 時脈產生器必須等到 `rst_n == 1` 後才會開始振盪
    - Option C:
      - Before: 因為 `run_phase` 不能在 0ns 啟動
      - After: 因為 UVM 規範禁止任何元件在模擬時間 0ns 就進入 `run_phase` 執行激勵迴圈
    - Option D *(Correct)*:
      - Before: 避免在重置尚未釋放前（`rst_n == 0`）就提早發起讀寫或誤擷取初始化階段的無效訊號
      - After: 避免在重置期間提早發起讀寫或誤擷取初始化階段的無效訊號
  - **Q3** (ans=A): 在 `reg_file_dut` 中，寫入與讀取需要 1 個時脈週期並拉高 `bus.ready <= 1'b1;` 回應。若 `reg_driver` 發出 `wr_en` 後沒等 `ready == 1` 就立刻進入下一筆交易，會造成什麼問題？
    - Option A *(Correct)*:
      - Before: 造成匯流排協定違規與資料覆蓋遺失，因為 DUT 可能尚未完成前筆交易（特別是未來支援多週期 Wait State 時）
      - After: 導致匯流排協定違規與資料覆蓋遺失，特別在 DUT 插入 Wait State 時
    - Option B:
      - Before: 編譯階段會報錯
      - After: 編譯階段會立即偵測到缺少握手迴圈並發出 SystemVerilog 語法錯誤
    - Option C:
      - Before: 沒有問題，UVM 會自動幫 Driver 等待 `ready`
      - After: 不會造成問題，因為 `uvm_driver` 基底類別會自動偵測 `ready` 並插入等待週期
    - Option D:
      - Before: Monitor 會自動重送遺失的交易
      - After: 不會遺失資料，因為 `reg_monitor` 偵測到衝突後會自動透過 TLM 重送該筆交易
  - **Q5** (ans=C): 在建構第一個 UVM 平台除錯時，若發現 `reg_monitor` 總是比 `reg_driver` 晚半拍或早半拍取樣而抓到錯位資料，最根本的改善做法為何？
    - Option A:
      - Before: 在 Monitor 裡亂塞 `#1ns` 延遲
      - After: 在 Monitor 的取樣迴圈前後插入固定 `#1ns` 延遲以避開時脈正緣更新
    - Option B:
      - Before: 把時脈週期改慢十倍
      - After: 將頂層時脈週期放慢十倍，讓所有組合邏輯在下一拍來臨前有足夠時間收斂
    - Option C *(Correct)*:
      - Before: 在 `reg_if` 內定義標準 `clocking drv_cb @(posedge clk)` 與 `clocking mon_cb @(posedge clk)`，透過明確的 Input/Output Skew 消除模擬競爭條件
      - After: 於 `reg_if` 定義 `drv_cb`/`mon_cb` clocking block，以明確 Skew 消除競爭
    - Option D:
      - Before: 關閉 `reg_scoreboard`
      - After: 在 `reg_scoreboard` 內將前兩筆重置後的交易加入忽略清單以避免誤報失配
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-56 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-57` — Object Copy、Clone 與實例 ID
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `480fa2ee946a3b29172dc9ba47e68d012f96481c7703f774aee6effee6173c41` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `f974fbda530ffd16a3cbdfdeb3939803eff976ef48ade195d4089c92409bd7b3`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (5)**:
  - **Q1** (ans=A): 關於 `uvm_object` 的 `copy()` 與 `clone()` 兩者最大的操作差異為何？
    - Option A *(Correct)*:
      - Before: `copy()` 需要目標物件已經預先實例化（非 `null`），僅將欄位值複製過去；`clone()` 則會自動建立一個全新的物件實例並執行 `copy()`，回傳型別為 `uvm_object` 需以 `$cast` 轉型
      - After: `copy()` 寫入既有目標實例；`clone()` 新建實例再複製，回傳 `uvm_object` 需 `$cast`
    - Option B:
      - Before: `copy()` 會改變 `get_inst_id()`，`clone()` 不會
      - After: `copy()` 會重新配置物件並改變 `get_inst_id()`，`clone()` 則沿用原物件實例識別碼
    - Option C:
      - Before: 兩者完全相同，不需使用 `$cast`
      - After: 兩者行為完全相同，且 `clone()` 會自動回傳衍生類別型別而不需要以 `$cast` 轉型
    - Option D:
      - Before: `clone()` 是淺拷貝，`copy()` 是深拷貝
      - After: `clone()` 僅複製頂層物件參考屬於淺拷貝，`copy()` 則會遞迴複製所有巢狀成員屬深拷貝
  - **Q2** (ans=B): 為什麼 `uvm_object` 在宣告時被標記為 `virtual class uvm_object extends uvm_void;`？
    - Option A:
      - Before: 因為它會自動加入 `uvm_component` 階層樹
      - After: 因為加上 `virtual` 宣告後，所有衍生子類別便會自動加入 `uvm_component` 階層樹
    - Option B *(Correct)*:
      - Before: 因為它是抽象基底類別，不可直接執行 `new uvm_object()` 實例化，必須由使用者繼承並定義具體子類別（如 Transaction、Config、Sequence）
      - After: 因它是抽象基底類別，不可直接 `new`，須由衍生子類別具體實作
    - Option C:
      - Before: 因為它的所有方法都不能被覆寫
      - After: 因為標記 `virtual class` 可鎖定類別內所有核心方法，防止使用者任意覆寫行為
    - Option D:
      - Before: 因為它只能在 `virtual interface` 中使用
      - After: 因為只有宣告為 `virtual class` 的型別才能被放入 `uvm_config_db` 與虛擬介面互動
  - **Q3** (ans=C): 每個 `uvm_object` 實例在建立時，UVM 都會自動配發一個全域唯一遞增整數識別碼，可透過哪個方法查詢（對追蹤物件建立次數與除錯極有幫助）？
    - Option A:
      - Before: `get_full_name()`
      - After: `get_full_name()`（完整階層路徑）
    - Option B:
      - Before: `get_object_size()`
      - After: `get_object_size()`（物件位元組數）
    - Option C *(Correct)*:
      - Before: `get_inst_id()`（以及靜態總數 `get_inst_count()`）
      - After: `get_inst_id()`
    - Option D:
      - Before: `get_type_id()`
      - After: `get_type_id()`（Factory 代理型別）
  - **Q4** (ans=D): 在 `uvm_object` 裡，若某個衍生類別的建構子忘記提供預設名稱（寫成 `function new(string name);` 無預設值），在呼叫 `type_id::create()` 或 `clone()` 時可能會發生什麼問題？
    - Option A:
      - Before: 物件名稱會自動變成 `"uvm_test_top"`
      - After: 物件仍可正常建立，但名稱會自動被 Factory 覆寫為 `"uvm_test_top"` 造成路徑衝突
    - Option B:
      - Before: 沒有任何影響
      - After: 對 Factory 與 `clone()` 沒有任何影響，UVM 會自動傳入類別名稱作為第一個引數
    - Option C:
      - Before: 只有 `print()` 會受影響
      - After: 僅有呼叫 `print()` 表格輸出時名稱欄位會留白，其餘複製與比較功能不受影響
    - Option D *(Correct)*:
      - Before: 編譯器可能報錯，因為 Factory 的 `create_object()` 預設會呼叫無參數或單預設參數的建構子 `new(name)`
      - After: 編譯可能報錯，因 Factory 的 `create_object()` 需無參或預設參數建構子
  - **Q5** (ans=A): 當對 `uvm_object` 呼叫 `obj.sprint()` 與 `obj.print()` 時，兩者有何差異？
    - Option A *(Correct)*:
      - Before: `print()` 直接將格式化內容印到標準輸出；`sprint()` 則將格式化後的字串**回傳**，方便包進 `` `uvm_info(ID, obj.sprint(), UVM_HIGH) `` 受 Verbosity 門檻控制！
      - After: `print()` 直接印至標準輸出；`sprint()` 回傳格式化字串供 `uvm_info` 受 Verbosity 控制
    - Option B:
      - Before: `sprint()` 會直接寫入檔案
      - After: `sprint()` 會將格式化結果直接寫入獨立文字日誌檔，`print()` 則只輸出至終端機
    - Option C:
      - Before: `print()` 只能印十六進位，`sprint()` 只能印十進位
      - After: `print()` 預設以十六進位表格輸出所有欄位，`sprint()` 則以十進位單行格式輸出
    - Option D:
      - Before: `sprint()` 比 `print()` 少印一半的欄位
      - After: `sprint()` 為追求效能僅輸出前四個關鍵欄位，`print()` 才會遞迴展開所有巢狀物件
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-57 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-58` — Transaction 約束與回覆欄位
- **Suggested Review Priority**: P2-MEDIUM (Core 228 Quiz Rewrite)
- **Change Reason**: P0-03 Core 228 option quality & distractor improvement
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `78740d31aa4c607985561208239333ef348ba6dab3a32d9b7ec5c2fc87f53ef7` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `ffe3c1a4ba66a6dbcd85c4b25f69eca70b545437bd6e9dd9b37a8077843d20f8`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (5)**:
  - **Q1** (ans=C): 在定義 Transaction 類別時，為什麼應該繼承自 **`uvm_sequence_item`** 而不是直接繼承自 `uvm_object` 或 `uvm_transaction`？
    - Option A:
      - Before: 因為 `uvm_transaction` 沒有 `copy()` 方法
      - After: 因為 `uvm_transaction` 未實作 `copy()` 與 `compare()`，無法與 Scoreboard 搭配
    - Option B:
      - Before: 因為 `uvm_object` 不能使用 `rand` 關鍵字
      - After: 因為直接繼承自 `uvm_object` 的類別在 SystemVerilog 中不允許宣告 `rand` 隨機欄位
    - Option C *(Correct)*:
      - Before: 只有 `uvm_sequence_item` 內建了 Sequencer/Driver 握手與回應追蹤所需的 `sequence_id`、`transaction_id` 與 `set_id_info()` 等欄位，才能被 `uvm_sequencer` 排程發送
      - After: 因 `uvm_sequence_item` 內建 `sequence_id`/`transaction_id` 等排程與回應追蹤欄位
    - Option D:
      - Before: 因為 `uvm_sequence_item` 支援 `build_phase`
      - After: 因為 `uvm_sequence_item` 繼承自 `uvm_component`，具備獨立 `build_phase` 與連線埠
  - **Q2** (ans=D): 在 `reg_tx_pro` 中，為何將 `rdata` 與 `err` 宣告為一般變數（不加 `rand`），而把 `wr_en`、`addr`、`wdata` 宣告為 `rand`？
    - Option A:
      - Before: 加上 `rand` 就無法在 Monitor 中賦值
      - After: 因為加上 `rand` 修飾的欄位在模擬期間會變唯讀，Monitor 無法將取樣值寫回
    - Option B:
      - Before: 沒有任何差別
      - After: 加不加 `rand` 在約束求解與記憶體開銷上無差別，純粹是團隊命名習慣差異
    - Option C:
      - Before: 因為 SystemVerilog 限制每個類別最多只能有 4 個 `rand` 變數
      - After: 因為 IEEE 1800 限制每個 `uvm_sequence_item` 最多僅能宣告四個 `rand` 變數
    - Option D *(Correct)*:
      - Before: `rdata` 與 `err` 是由 DUT 產生並由 Driver/Monitor 採樣填回的「觀測/回應輸出欄位」，不屬於激勵隨機化空間，不加 `rand` 可減輕約束求解器負擔並表達清晰語意
      - After: 兩者屬 DUT 回應觀測欄位而非激勵空間，不加 `rand` 可減輕求解負擔並釐清語意
  - **Q3** (ans=A): 在 `reg_tx_pro` 中對預設比例約束加上 `soft` 關鍵字（`soft wr_en dist { ... };`）的實務好處是什麼？
    - Option A *(Correct)*:
      - Before: 當特定定向 Sequence 需要透過 `req.randomize() with { wr_en == 1'b0; addr == 4'hF; }` 強制產生邊界情境時，`soft` 約束會自動讓位而不會引發約束衝突（Randomization Failure）！
      - After: 定向 Sequence 以 inline 硬約束覆寫邊界情境時，`soft` 約束會自動讓位不衝突
    - Option B:
      - Before: 讓約束永遠不生效
      - After: 讓該約束在未顯式啟用時保持關閉，避免影響預設隨機化分布與求解速度
    - Option C:
      - Before: 加快 `copy()` 速度
      - After: 讓求解器在 `copy()` 與 `clone()` 期間跳過約束複製，藉此加速交易建構效能
    - Option D:
      - Before: 自動停用 `c_rw_mutex`
      - After: 當隨機數命中邊界位址時，自動停用同一類別內的硬約束 `c_rw_mutex` 以便注入錯誤
  - **Q4** (ans=B): 若某次測試想刻意測試「DUT 在非法同時拉高 `wr_en == 1 && rd_en == 1` 時是否會正確報錯」，在不改動 `reg_tx_pro` 原始碼的前提下該如何突破硬約束 `c_rw_mutex`？
    - Option A:
      - Before: 無法做到
      - After: 無法在不修改原類別的情況下突破，必須直接移除原檔中的硬約束 `c_rw_mutex`
    - Option B *(Correct)*:
      - Before: 呼叫 `req.c_rw_mutex.constraint_mode(0);` 暫時關閉該硬約束後再 `randomize()`，或是透過 Factory Override 衍生子類別覆寫同名約束 `constraint c_rw_mutex { ... }`
      - After: 用 `req.c_rw_mutex.constraint_mode(0)` 暫停該約束，或以 Factory 子類覆寫同名約束
    - Option C:
      - Before: 用 `req.randomize() with { wr_en == 1; rd_en == 1; }` 就能自動蓋過硬約束
      - After: 直接在呼叫端寫 `req.randomize() with { wr_en == 1; rd_en == 1; }` 即可自動蓋過硬約束
    - Option D:
      - Before: 只能複製貼上整個類別重寫
      - After: 將 `req` 轉型為基底類別 `uvm_sequence_item` 後再呼叫 `randomize()` 即可略過衍生類約束
  - **Q5** (ans=C): 在 `reg_tx_pro` 中使用 `addr` 作為 `rand bit [3:0]`（2-state）而非 `rand logic [3:0]`（4-state），對隨機化有何影響？
    - Option A:
      - Before: 使用 `logic` 會讓求解器隨機產生 `Z` 態
      - After: 若改用 4-state `logic`，SystemVerilog 求解器會在隨機化時自動產生 `X` 與 `Z` 態
    - Option B:
      - Before: 使用 `bit` 無法放進 `uvm_field_int`
      - After: 使用 2-state `bit` 宣告的變數無法搭配 `` `uvm_field_int `` 巨集進行打包與比對
    - Option C *(Correct)*:
      - Before: SystemVerilog 的隨機化求解器只會產生 `0` 與 `1`（不會隨機出 `X`/`Z`），使用 `bit` 符合二態激勵需求且運算更快；若需要表示從硬體取樣到的 `X`/`Z` 態（例如 Monitor 擷取的 `rdata`），則可改用 `logic` 保留未知態！
      - After: 求解器只產生 `0`/`1`，激勵用 `bit` 較高效；若須保存硬體 `X`/`Z` 採樣則用 `logic`
    - Option D:
      - Before: 兩者對擷取 `X` 態完全無差別
      - After: 兩者對擷取硬體未知態 `X`/`Z` 完全沒有差別，因模擬器會自動保留所有輸入腳位狀態
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-58 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-65` — Dynamic Array 擴容與值複製
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `402660149b79b31e88256d3ad2fc1ecc8982cb04ff90ff78558f1ae06178bfc2` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `9e8379f57f4fc5169495891a49cb12f9d9d1f420792e92bd1e28b5e47e1507a9`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=B): 對 Dynamic Array `int d[] = '{5, 6, 7};` 嘗試呼叫 `d.delete(1);`（試圖只刪除索引 1），會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯報錯！Dynamic Array 的 `delete()` **不接受索引參數**，只能不帶引數 `d.delete()` 清空整個陣列（單點刪除是 Queue 與 Associative Array 才有的方法）
      - After: 編譯期會報錯：Dynamic Array 的 `delete()` 不接受索引參數，只能不帶引數 `d.delete()` 清空整個陣列（單點刪除是 Queue 與 Associative Array 才有的方法）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-65 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-67` — 多種迴圈完成同一個計數任務
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `4fd0f8d7509538fc137f7f1141737f596b502446434ca14171076085acedc682` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `3e2b30be8074787c09dadba3a056df9e822ad974649083f24b84711e637ecd2d`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q3** (ans=B): 欲在「已經驅動訊號後，至少檢查並等待 1 個時脈正緣，若 `pready` 仍為 0 則繼續等」的 APB ACCESS 階段，最適合使用哪種迴圈？
    - Option C:
      - Before: `while (!pready) @(posedge pclk);`（若上一拍殘留 `pready==1` 會一拍都沒等就直接跳過！）
      - After: `while (!pready) @(posedge pclk);`
  - **Q5** (ans=A): 當需要遍歷一個鍵值不連續的稀疏 Associative Array `bit [31:0] mem[bit [31:0]];` 時，應該使用哪種迴圈？
    - Option D:
      - Before: `for (int i = 0; i < mem.size(); i++)`（錯誤！鍵值並非連續的 `0..size-1`！）
      - After: `for (int i = 0; i < mem.size(); i++)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-67 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-68` — 雙指標 For 迴圈反轉封包
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `d443df88da02db42b4cc0a5a929bfa9facd074e7dc399cee1913ff317c7b8300` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `d0cbc58730dd40254bbe068dc96c3a2f9851a69a0e51110e2410219a95513ee4`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=B): 撰寫 `for (int i = 0; i < 5; i++) begin ... end $display("final i = %0d", i);` 會發生什麼事？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！在 `for` 標頭宣告的 `int i` 作用域僅限該 `for` 迴圈內部，迴圈外部無法存取 `i`
      - After: 編譯期會報錯：在 `for` 標頭宣告的 `int i` 作用域僅限該 `for` 迴圈內部，迴圈外部無法存取 `i`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-68 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-69` — Foreach 掃描二維矩陣
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `6aeb7737c6bac7eef0ef507de002dabe31ec7dcfbca3894c3bfccf822804da78` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `83df65e2a60ba5700f3f0a88f7df72fc0d43a73c159c57dda6fd16b4a7b49b8d`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=B): 在 `foreach (arr[i])` 迴圈主體內，若嘗試執行 `i = i + 1;` 想手動跳過下一個元素，會發生什麼事？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！`foreach` 宣告的索引變數 `i` 屬於唯讀迴圈變數，不可在主體內被修改（想跳過應改用 `if (...) continue;` 或改用 `for`）
      - After: 編譯期會報錯：`foreach` 宣告的索引變數 `i` 屬於唯讀迴圈變數，不可在主體內被修改（想跳過應改用 `if (...) continue;` 或改用 `for`）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-69 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-70` — Repeat 設定握手等待上限
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `dbd4a07c679aa1b29f8b971efef6214adeaca01bc86531e36c649ba59c7b8034` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `9f1e4f3e5a9e448ae38f00f4fc45e7d920602bd303403ec24c13fc1c544ae627`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=D): 想讓 Testbench 在驅動 `rst_n = 0` 後精確保持 5 個時脈正緣再釋放 `rst_n = 1`，最簡潔道地的寫法為？
    - Option A:
      - Before: `rst_n = 0; #5; rst_n = 1;`（錯！#5 是 5 時間單位而非 5 個時脈週期）
      - After: `rst_n = 0; #5; rst_n = 1;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-70 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-71` — Do-While 輪詢與 While 排空 Queue
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `05f614af6e462211b884af336e3880c5e3376cc26352fed351a68057ea42d18b` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `0eb11d4901383e9f7d7e0d62f8fdf97cbb788da98e9a3d6115139550ece8c9ab`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=B): 撰寫 `do begin ... end while (cond)` 卻忘記在 `while (cond)` 右括號後方加上分號 `;` 會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期語法錯誤！IEEE 1800 強制要求 `do ... while (cond);` 結尾必須有分號
      - After: 編譯期語法錯誤：IEEE 1800 強制要求 `do ... while (cond);` 結尾必須有分號
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-71 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-72` — Continue 略過無效樣本，Break 在首錯停下
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `ee09736adace7922acfe1eeb018d4976bd9de484006a32242d1407456ee2d494` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `e61d862679548740011e107d504007e12910ca74791af47943ea07da18326eb3`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=B): 如果將 `break;` 寫在一個不屬於任何迴圈的單純 `if (cond) break;` 區塊中，編譯器會如何處理？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！`break` 與 `continue` 只能出現在迴圈（`for`/`foreach`/`while`/`do-while`/`repeat`/`forever`）內部
      - After: 編譯期會報錯：`break` 與 `continue` 只能出現在迴圈（`for`/`foreach`/`while`/`do-while`/`repeat`/`forever`）內部
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-72 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-77` — Handle 共享與物件獨立性
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `855811190a8068cd71f2468e595f48651d7ce1e6c1d05e080ee45454c762c805` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `4953e45378622d44d122026bfe3214c0080a6bbba124f8a224ed0411f310449e`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=A): 執行 `Packet arr[] = new[5]; arr[0].count = 10;` 時會發生什麼錯誤？
    - Option A *(Correct)*:
      - Before: 執行期 Null Object Access 錯誤！`new[5]` 只配置了 5 個值為 `null` 的 Handle 槽位，尚未對 `arr[0]` 呼叫 `arr[0] = new();`
      - After: 執行期發生 Null Object Access 錯誤：`new[5]` 只配置了 5 個值為 `null` 的 Handle 槽位，尚未對 `arr[0]` 呼叫 `arr[0] = new();`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-77 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-78` — 子類建構子正確傳遞父類參數
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a104eac19855e865df6b74cfc589b2a377fd6adb0b2c4f9161b877f123c2a18a` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `bca9747886cef2f91e498b30d0ea53bcf50599b363ab1ec3357c50b5c3ba45ea`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=C): 若父類宣告了 `class Base; function new(int id); ... endclass`（參數 `id` **沒有**預設值），而子類 `class Sub extends Base;` 完全沒有寫 `function new()` 或寫了 `function new()` 但沒寫 `super.new(...)`，會發生什麼？
    - Option C *(Correct)*:
      - Before: 編譯期報錯！因為編譯器隱式插入的 `super.new()` 不帶引數，無法滿足父類的必填參數 `int id`
      - After: 編譯期會報錯：編譯器隱式插入的 `super.new()` 不帶引數，無法滿足父類的必填參數 `int id`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-78 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-79` — 子類約束與父類約束疊加
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `fac84b770fb22a9b993ed1dc659d50d7213714931093ec1f1f9fd734cf0855ec` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8d68965e06ddc3280ae164e6b8884096ce6984ebeacb48343851fddf19f1a223`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=C): 若在父類 `BaseReq` 中宣告 `local int secret = 7;`，子類 `ExtReq extends BaseReq` 內部可以直接存取 `secret` 或 `super.secret` 嗎？
    - Option C *(Correct)*:
      - Before: 都不行！`local` 成員對子類也是完全不可見的（需讓子類存取請宣告為 `protected`）
      - After: 皆不可行：`local` 成員對子類也是完全不可見的（需讓子類存取請宣告為 `protected`）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-79 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-81` — Virtual 方法跨兩層繼承派發
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `d8461a4eb879e7f20736bb8ac1451be86884139a9a700dab74a56a1180c1608c` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `84a1742b87bfbeb97a4873bb460d2d27de0296a1e2f86ad02b4062faf7e46d28`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=D): 覆寫父類 `virtual function void foo(int a, bit b);` 時，若子類寫成 `virtual function void foo(int x, bit y);`（僅改了參數名稱，型別與順序相同），會發生什麼？
    - Option D *(Correct)*:
      - Before: 編譯報錯！IEEE 1800 規定覆寫 `virtual` 方法時，連**形式參數的名稱**也必須與父類完全一致（因 SV 支援按名稱傳參 `.a(1), .b(0)`！）
      - After: 編譯期會報錯：IEEE 1800 規定覆寫 `virtual` 方法時，連形式參數的名稱也必須與父類完全一致（因 SV 支援按名稱傳參 `.a(1), .b(0)`）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-81 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-82` — 三層 Super 呼叫累加設定值
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `53a3db1e317b17877402f243e8675c1c9d2b5f036f0f009ff9b8b8021317d7f1` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `da86d468787ecd2cbae044b77f0dfde7fbc8047aa70fe036e0c4bf31d98ea452`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (3)**:
  - **Q1** (ans=A): 在三層繼承 `A -> B -> C` 中，如果在 `C` 類別的方法裡寫 `super.super.display();` 想直接跳過 `B` 呼叫 `A::display()`，會發生什麼事？
    - Option A *(Correct)*:
      - Before: 編譯期語法錯誤！SystemVerilog 僅允許單層 `super.` 存取直接父類，禁止 `super.super.` 鏈式存取
      - After: 編譯期語法錯誤：SystemVerilog 僅允許單層 `super.` 存取直接父類，禁止 `super.super.` 鏈式存取
  - **Q3** (ans=B): 在子類建構子 `function new(int x);` 中，寫成 `int tmp = x + 1; super.new(tmp);` 會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！IEEE 1800 規定顯式 `super.new(...)` 必須是子類建構子的**第一條語句**（但變數計算可以直接寫在參數裡：`super.new(x + 1);`）
      - After: 編譯期會報錯：IEEE 1800 規定顯式 `super.new(...)` 必須是子類建構子的第一條語句（但變數計算可以直接寫在參數裡：`super.new(x + 1);`）
  - **Q5** (ans=B): 如果父類將 `virtual function void check();` 宣告為 `pure virtual`（無實作本體），子類在覆寫 `check()` 時呼叫 `super.check();` 會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！因為父類的 `pure virtual` 方法沒有實作本體可供 `super` 呼叫
      - After: 編譯期會報錯：父類的 `pure virtual` 方法沒有實作本體可供 `super` 呼叫
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-82 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-83` — This 解決參數遮蔽
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `3b2b0f7525e0938a5a998b8371ce34b48dbd24a51b4e464c9a10d4088e301cde` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `a954db19af962bb8034c0f19b0d19192e77aabed4bf8eab0f41ade1af6aec2ea`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=B): 在類別的非靜態方法內，嘗試撰寫 `this = other_obj;`（企圖改變 `this` 指向另一個物件）會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！`this` 是唯讀的常數 Handle，不可出現在賦值運算子左側
      - After: 編譯期會報錯：`this` 是唯讀的常數 Handle，不可出現在賦值運算子左側
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-83 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-84` — 型別與深度雙參數泛型 Stack
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `bbfd4e48ec60edd126476b1abc1b19459d146d5901d5e9115d70d82bebffbc74` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `2f1a025275444849de237c0a64f39a882b5a61b24208595bdd19e356e1ea1493`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q1** (ans=A): 在 `class Packet #(int W = 8); bit [W-1:0] data; endclass` 中，若執行 `Packet #(8) p8 = new(); Packet #(16) p16 = new(); p16 = p8;`，編譯器會如何反應？
    - Option A *(Correct)*:
      - Before: 編譯期報錯！不同參數特化出的類別彼此完全無繼承關係，不可互相賦值（也無法透過 `$cast` 強轉！）
      - After: 編譯期會報錯：不同參數特化出的類別彼此完全無繼承關係，不可互相賦值（也無法透過 `$cast` 強轉）
  - **Q3** (ans=C): 對於 `class C #(type T = int, int N = 4);`，下列哪一種宣告能正確「只覆寫 `N` 為 `16`，而讓 `T` 保持預設 `int`」？
    - Option D:
      - Before: `C #(16) obj = new();`（錯！位置對應會把 16 當作第一個參數 `type T` 而報錯！）
      - After: `C #(16) obj = new();`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-84 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-85` — Static 流水號與物件別欄位
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `0d7114890224964befe407dca3fb1bc611ca798c8204fde3cf3ad0082d426d54` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `3de345b4566602021b6f4b2f98754a0427f27fbc126273443cf5b88c4468abb1`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=B): 在 `class C; static int s = 0; int n = 0; static function void f(); ... endfunction endclass` 中，下列哪一行寫在 `f()` 內部會導致編譯錯誤？
    - Option A:
      - Before: `C tmp = new(); tmp.n = 5;`（透過新建實例 Handle 存取是合法的！）
      - After: `C tmp = new(); tmp.n = 5;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-85 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-88` — Static Cast 控制位寬與有號右移
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a6b3e196ebf070b4def6caf7f75b8c81035efd40b4a91e6f349d606d8c12cd94` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `03ecd3d8c3f9dc3b64bf92058b5b1707f5c2118c9c6796e9aee588d66bb551d4`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=A): 想計算兩個整數 `int a = 7, b = 2;` 的精確浮點商 `3.5` 並存入 `real r;`，下列哪一行寫法是正確的？
    - Option B:
      - Before: `r = real'(a / b);`（錯！括號內先做整數除法 `7/2 = 3`，再轉成 `3.0`！）
      - After: `r = real'(a / b);`
    - Option C:
      - Before: `r = (real)a / b;`（C 風格轉型語法在 SV 非法！）
      - After: `r = (real)a / b;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-88 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-90` — Forward Typedef 與延後定義方法
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `188cc625ccb464a4473a276286926c709dc9e7b1dc80426bd2dab336036d8e71` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `3eac7618a33df385a81194cc0af0515986889bcd95140d6e50ec338cdcb9c12d`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=D): 在同一個 `module` 中寫了 `typedef class Helper;` 後，接著立刻寫 `class Sub extends Helper; endclass`（此時 `class Helper` 定義還在檔案最下方），會發生什麼？
    - Option D *(Correct)*:
      - Before: 編譯期報錯！在 `Helper` 尚未完整定義前，不能拿前向宣告的不完整型別當作 `extends` 的父類
      - After: 編譯期會報錯：在 `Helper` 尚未完整定義前，不能拿前向宣告的不完整型別當作 `extends` 的父類
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-90 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-91` — Const Ref 校驗輸入緩衝
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c98fe34a3c9c805605bf5485c341244f6714a53935ee7e41dbf252d0edd44d3c` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `bac4c1639d3c1e4cc2ec7ba23f17e07f19064de7b683c787d856a64253a1232b`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=B): 如果在一個 `module` 內的預設靜態（未標 `automatic`）函式中寫 `function void foo(const ref int arr[]);`，編譯器會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！凡是使用 `ref` 或 `const ref` 參數的子程式，其生命週期**必須是 `automatic`**（如 `function automatic` 或位於 `class` 內）
      - After: 編譯期會報錯：凡是使用 `ref` 或 `const ref` 參數的子程式，其生命週期必須是 `automatic`（如 `function automatic` 或位於 `class` 內）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-91 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-92` — 可重現的約束隨機序列
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `e2d558419a8c21a771e84de03a474b1647948262e3d46694ae8247b00b325f6f` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `98275296845f411f4f00de13b1203c02ace2c35ebe85cea487ab5d68a1b7057c`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=C): 若 `class Outer` 包含一個子物件成員 `rand Inner sub;`，呼叫 `outer.randomize()` 時會發生什麼？
    - Option C *(Correct)*:
      - Before: 若 `sub` 在呼叫前已 `new()`（非 `null`），求解器會把 `outer` 與 `sub` 內所有啟用的約束合併起來**一起聯立求解**（注意：求解器不會替你 `new()` 為 `null` 的 `sub`！）
      - After: 若 `sub` 在呼叫前已實例化（非 `null`），求解器會合併 `outer` 與 `sub` 的啟用約束聯立求解，但不會自動建立 `null` 子物件
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-92 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-94` — Pre/Post Randomize 切換模式並更新校驗
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c2309e343323eb15d920e16e90c75283a6d999192099e4d2e81362d5b6a56f1f` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `abce0a90fdefc3eb6a0154c942ebe8c616a7a08b8c3145bb7f669136700e8f11`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=D): 關於 `pre_randomize()` 與 `post_randomize()` 能否宣告為 `task`（包含 `#10` 延遲）或帶有參數，下列敘述何者正確？
    - Option D *(Correct)*:
      - Before: 都不行！IEEE 1800 嚴格固定兩者原型為無參數的 `function void pre_randomize()` 與 `function void post_randomize()`（零模擬時間執行）
      - After: 皆不可行：IEEE 1800 嚴格固定兩者原型為無參數的 `function void pre_randomize()` 與 `function void post_randomize()`（零模擬時間執行）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-94 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-95` — Rand Mode 鎖定固定位址
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `19b16200604ef020ea96fd5734f48753551491e58fc23da4e808c962e64a2ec3` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `73059307e38c38a714708f86b2c626e29735485de97e1df4a836317c4391e8cc`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=B): 能否對一個原本**未宣告為 `rand` 或 `randc`** 的普通變數呼叫 `tr.normal_var.rand_mode(1);` 來開啟它的隨機化？
    - Option B *(Correct)*:
      - Before: 不能！`rand_mode()` 僅能用於宣告為 `rand`/`randc` 的變數（非隨機變數呼叫會報編譯錯誤；若想臨時隨機非 rand 變數應使用 `tr.randomize(normal_var)`）
      - After: 不行，`rand_mode()` 僅適用於 `rand`/`randc` 變數，對非隨機變數呼叫會於編譯期報錯
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-95 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-98` — Countones 限制四位元旗標
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `2906a3005a87fa36b1a29a1b57c8f6434c75a463ecce88ac3abe0eb45d62ffe3` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `28a40e6a5d7c74a2a9bf17b36793ebfe2b2b37c35d6483df6cec1841a1ac7f4e`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=A): 若想約束一個 8-bit 隨機變數 `rand bit [7:0] oh;` 永遠是 One-Hot（恰好只有 1 個位元為 `1`），下列哪條約束最精簡正確？
    - Option B:
      - Before: `oh & (oh - 1) == 0;`（注意：這會把 `oh == 0` 也算進去，需額外加 `oh != 0;`）
      - After: `oh & (oh - 1) == 0;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-98 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-99` — Extern Constraint 類別外定義
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `becee589dc909dfd3260db1af4c8c4aa503f23df46d3fdc191fc3b54b1515ae4` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `20d9b93845978f1c93fcab4d8007d2267d834485530fcbd906b27f699509b190`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=A): 在類別中宣告 `extern constraint c_rule;` 後，於類別外部撰寫其實作主體的正確語法為？
    - Option A *(Correct)*:
      - Before: `constraint MyClass::c_rule { ... }`（注意：外部定義處不再寫 `extern`，也不需要加分號結尾）
      - After: `constraint MyClass::c_rule { ... }`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-99 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-100` — Inline 約束指定測試要求的位址
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `ad4e85c49f6568ffdd892e2c0e0411cea3a70cece6c32943c77eef33d61698eb` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `de26de3a050c83152ad4d9b6ce88faefbd5ae3f845556a3e3336c97b9172271e`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=D): 若 `class Txn` 內有一個成員變數 `rand int len;`，呼叫端也有一個區域變數 `int len = 8;`。若希望 inline 約束限制「物件的 `len` 小於呼叫端的 `len`」，正確寫法為？
    - Option A:
      - Before: `tr.randomize() with { this.len < len; }`（錯！在 `with` 裡 `this` 指向的是呼叫端所在類別而非 `tr`！）
      - After: `tr.randomize() with { this.len < len; }`
    - Option B:
      - Before: `tr.randomize() with { tr.len < len; }`（錯！`len` 仍先解析成 `tr.len`！）
      - After: `tr.randomize() with { tr.len < len; }`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-100 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-101` — Inside 避開已佔用的通道 ID
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `6f20bbe62a121c37a50a79eb28db828c8d70de19be6d1bde004427eea258e8c5` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `243f3147365195b2b40d2340513d1d8e7c2880ab367d047645a4c572af5d28b7`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q3** (ans=B): 如何以最簡潔的約束語法確保 `rand bit [3:0] ch;` 絕對不會抽到佇列 `bit [3:0] blocked_q[$]` 內的任何通道編號？
    - Option D:
      - Before: `ch not inside { blocked_q };`（`not inside` 非法語法！）
      - After: `ch not inside { blocked_q };`
  - **Q5** (ans=D): 除了用於 `constraint` 區塊，能否在一般 `if` 條件判斷中使用 `inside` 運算子（如 `if (opcode inside { 8'h01, [8'h10:8'h1F] })`）？
    - Option D *(Correct)*:
      - Before: 完全可以！在一般過程程式碼中 `inside` 同樣合法且非常好用（而且右側同樣支援 `?` 通配符比對！）
      - After: 可以，在一般過程程式碼中 `inside` 同樣合法且非常好用（而且右側同樣支援 `?` 通配符比對）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-101 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-102` — 4KB 邊界內的二次冪搬移長度
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c4fe6012b44ecf5ec7d71adbdeebc036902e3f2b0857c64792d1da68c0c1e8d1` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `4f36f7905602cee25d491aa30872a5005fc075b57878b0b4abc5e15a010caa91`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q2** (ans=B): 在 AXI 協定中要求單筆 Burst 傳輸不可跨越 4KB 邊界（`0x1000`）。假設起始位址為 `addr`（16-bit）、總傳輸位元組數為 `bytes`（>= 1），哪一條約束精確表達「不跨 4KB 邊界」？
    - Option A:
      - Before: `addr[11:0] == 0;`（過度約束，強迫每次都從 0x000 開始！）
      - After: `addr[11:0] == 0;`
    - Option D:
      - Before: `addr + bytes < 4096;`（錯！限制整個位址只能在第一個 4KB 頁面！）
      - After: `addr + bytes < 4096;`
  - **Q5** (ans=C): 需要隨機產生 5 個相異且皆為「4 的倍數」的 8-bit 數值存入 `rand bit [7:0] a[5];`，最簡潔高效的寫法是？
    - Option B:
      - Before: `randc bit [7:0] a[5];`（錯！`randc` 不能用於陣列！）
      - After: `randc bit [7:0] a[5];`
    - Option D:
      - Before: `foreach (a[i]) a[i] = i * 4;`（錯！約束不能用 `=` 且非隨機！）
      - After: `foreach (a[i]) a[i] = i * 4;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-102 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-103` — 模式蘊含選擇對應資料範圍
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `836640be3c03f4849ee4f5e189731e70affaea8f2cfb021ad8adcba8e914553c` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `1edd067a891ef7c05829278334927b2fa0f672b2447b97b9cc23d29b60484a82`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=C): 假設 `rand bit is_err; rand bit [3:0] code; constraint c { if (is_err) code inside {[1:15]}; else code == 0; }`，在未加 `solve...before` 時，抽到 `is_err == 0`（正常無錯）的機率是多少？
    - Option C *(Correct)*:
      - Before: `1 / 16`（6.25%！因為 `is_err == 1` 有 15 組解而 `is_err == 0` 只有 1 組解，反而 93.75% 都在注入錯誤！）
      - After: `1 / 16`（約 6.25%）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-103 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-104` — 先選交易型別再選資料長度
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `99b138c1596ef24dd44fc934d9d34981ab3955469b383287b595fff32d50d5c2` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `b3d1f9c43cdea49a49c3f6b7dac3a677619df9321942e66cc188c3277878b9ff`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=C): 在 `rand bit [1:0] a, b; constraint c { a == 0 -> b == 0; solve a before b; }` 中，單次 `randomize()` 抽到 `(a == 0, b == 0)` 的機率為何？
    - Option A:
      - Before: `1/13`（那是沒加 `solve a before b` 時的機率！）
      - After: `1/13`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-104 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-105` — Foreach 建構對角線為零的矩陣
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `bf691d51aeb6151292c5bcb5b4b551e69d6f9a38d8594aa82754a34b4af9b7fb` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `b4aee530e912d4b9dd76cb93869b2942f3028462c952809f12410614a0094d01`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q1** (ans=A): 在 `rand bit [7:0] a[4]; constraint c { foreach (a[i]) a[i] < a[i+1]; }` 中，沒有加上 `if (i < 3)` 保護會發生什麼問題？
    - Option A *(Correct)*:
      - Before: 當 `i == 3` 時 `a[i+1]` 存取到越界的 `a[4]`（視同預設值 `0` 或直接報錯），導致 `a[3] < 0` 在無號數中永遠無解而 UNSAT（或編譯/求解錯誤）！
      - After: 當 `i == 3` 時 `a[i+1]` 存取到越界的 `a[4]`（視同預設值 `0` 或直接報錯），導致 `a[3] < 0` 在無號數中永遠無解而 UNSAT（或編譯/求解錯誤）
  - **Q4** (ans=D): 若想對一個 4 元素陣列 `rand int a[4];` 寫出「所有元素兩兩互不相等」，除了使用 IEEE 1800-2012 的 `unique { a };` 之外，用巢狀 `foreach` 該怎麼寫？
    - Option B:
      - Before: `foreach (a[i, j]) a[i] != a[j];`（錯！1D 陣列不能寫 `[i, j]`，且沒排除 `i == j` 會直接 UNSAT！）
      - After: `foreach (a[i, j]) a[i] != a[j];`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-105 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-108` — 暫停對齊約束以注入一次錯誤
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `b560fdbe16317d6ece207e93bd5bacefe6607a7b48560d23fd107f83c289aba9` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `102b26196f3a7ed16163efd63ce80f9181abd2ba98aea519710bb3641b5281cf`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q2** (ans=B): 在物件上呼叫 `int st = tr.constraint_mode();`（物件級不傳引數企圖查詢狀態）會發生什麼？
    - Option B *(Correct)*:
      - Before: 編譯期報錯！物件級 `tr.constraint_mode(bit on_off)` 必須傳入 `0` 或 `1`；唯有單一約束區塊 `tr.c_name.constraint_mode()` 才支援無引數查詢回傳 `0`/`1`
      - After: 編譯期會報錯：物件級 `tr.constraint_mode(bit on_off)` 必須傳入 `0` 或 `1`；唯有單一約束區塊 `tr.c_name.constraint_mode()` 才支援無引數查詢回傳 `0`/`1`
  - **Q4** (ans=C): 若想先關閉物件內全部 10 條約束，再單獨只開啟其中 1 條 `c_range`，最簡潔安全的兩行寫法是？
    - Option B:
      - Before: `tr.c_range.constraint_mode(1); tr.constraint_mode(0);`（順序相反，第二行會把全部又關掉！）
      - After: `tr.c_range.constraint_mode(1); tr.constraint_mode(0);`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-108 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-110` — 三個 RAM 分區保留安全間距
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `90a7a4e0c8ad48a4597ebae66dd8c2087248cac80c3cfeb74d596b8c05c9c128` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `df75fdb1cbfcf481d683d424b6c4dd4cb604b2c0c44cfac89b391703d7bf97de`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=A): 若額外需要確保「最後一個分區結束後，距離 `ram_end` 至少保留 128 bytes 給系統堆疊」，應如何修改容量約束？
    - Option D:
      - Before: `part_gap[$] == 128;`（注意：約束不建議用 `$` 索引，且若只改 gap 仍可能總和超界）
      - After: `part_gap[$] == 128;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-110 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-113` — 逐值分箱與整區間分箱差異
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `29e7d90b2b92cbdbd247e0db0e405a329173ddb7409166b271619f9b6b86143b` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8ef9106a6f8d914f8df2b952e51b1acf5abca6964132c076b2dd4da0a8b5a3af`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=C): 想把 `bit [3:0] mode;` 的所有「偶數」拆成獨立 bins（0,2,4,6,8,10,12,14 各 1 個 bin），且將 `15` 設為 `illegal_bins`，下列哪個寫法最精準？
    - Option B:
      - Before: `bins evens = { [0:14] } with (item % 2 == 0);`（漏了 `[]`，只建 1 個合併 bin！）
      - After: `bins evens = { [0:14] } with (item % 2 == 0);`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-113 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-115` — 管線化重疊請求的一拍回應斷言
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `3ae391efcf80fe12332f8daa18c0c3cee48a747e2253977fbceafd4301b4684a` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `5291a717e8c518835d2ecfa27b5e6dcc4b4745f239e8caa22ea11a559cb6e059`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=C): 當模擬時間走到 `$finish` 結束模擬的瞬間，若有一條 `assert property (@(posedge clk) req |-> ##[1:10] ack)` 才剛在第 2 拍啟動、還沒等到 `ack` 模擬就結束了，它算通過還是未完成？
    - Option C *(Correct)*:
      - Before: 屬於未完成 (Incomplete / Pending)，依強弱運算子 (`strong` vs `weak`) 決定：預設弱序列在模擬結束時不報錯，但若外包 `strong(...)` 則模擬結束時未收尾會報錯！
      - After: 屬於未完成 (Incomplete / Pending)，依強弱運算子 (`strong` vs `weak`) 決定：預設弱序列在模擬結束時不報錯，但若外包 `strong(...)` 則模擬結束時未收尾會報錯
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-115 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-116` — 即時 Assertion 檢查資料上限
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `2f2d508e897f7092d475646fdb92ab4eae93a3570fe9ab7bcd5c04345c0eba9d` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `6decaad9c438dcfed510eee0b8aad9d80bca7651cf8ce4ae1daa8c8310f03843`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=C): 在 Immediate Assertion `assert (sig);` 中，當 `sig` 的值為 `1'bx` 或 `1'bz` 時，該斷言會判定為通過還是失敗？
    - Option C *(Correct)*:
      - Before: 判定為**失敗**！（在 SV 斷言中只有已知的非零值算真，`0`、`x`、`z` 一律判定為假而進入 `else` 報錯）
      - After: 判定為失敗（在 SV 斷言中只有已知的非零值算真，`0`、`x`、`z` 一律判定為假而進入 `else` 報錯）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-116 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-117` — SVA Local Variable 保留請求資料
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `1d10b68b898ca0c7aadbfe1967e2ee935e922244ecf5f0e16cf2070d0b4800ee` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `14e0c3b4e8dd428d2eea4c2642f546c37f377033e89c8d21901bbcd99ce535cd`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=B): 下列哪種系統函式最適合放在 SVA 中檢查「整個匯流排向量 `data` 在有效拍不可出現任何未知態 `X` 或高阻態 `Z`」？
    - Option D:
      - Before: `valid |-> (data != 32'hx)`（大錯！與 `x` 做 `!=` 結果仍是 `x`，會永遠判定失敗！）
      - After: `valid |-> (data != 32'hx)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-117 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-119` — 固定兩拍回應 SVA
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `cd215fd15bebe5272b3b58b27bae2c7d063987a9912da0ff668f7f4b30a89c24` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8d9cef72bde68d718b658e447e183354c7c90f20cade463cbed89f0ba904cc90`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=C): 若寫了斷言 `assert property (@(posedge clk) $rose(req) |-> ##[1:$] ack);`（未加 `strong`），在模擬中 `req` 拉高了但直到呼叫 `$finish` 整場模擬都沒有出現 `ack`，模擬器會報錯嗎？
    - Option C *(Correct)*:
      - Before: 預設不會報錯！因為未標 `strong` 的無界序列屬 `weak`（只要沒明確違反就不報錯）；必須寫成 `strong(##[1:$] ack)` 才能在模擬結束時抓出「未完成即結束」的 Hang 死 Bug！
      - After: 預設不會報錯，因為未標 `strong` 的無界序列屬 `weak`（只要沒明確違反就不報錯）；必須寫成 `strong(##[1:$] ack)` 才能在模擬結束時抓出「未完成即結束」的 Hang 死 Bug
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-119 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-122` — 三個 Interface 實例的獨立資料
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `dcdb03445a1a2f64f5c17e35f9b20182b6b47e636ae948609fcbf54ed98da951` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `14c78724bd4bbf13a76691d8096df851c1cf054deefd8af4e9130d453d758827`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=A): 若想把 `u_lanes[3]` 這 3 個靜態介面陣列傳遞給一個動態驗證環境 `class MultiEnv`，在 `MultiEnv` 內部應該宣告什麼型別的成員陣列來接收？
    - Option D:
      - Before: `lane_if vifs[3];`（少了 `virtual` 編譯必報錯！）
      - After: `lane_if vifs[3];`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-122 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-124` — Default Clocking 等待兩個週期
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `04adbe8980758801eebae29efa7df656121e9cb0396db1910177724d7a1fb6e5` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `940db3e3c05ab35557b3be1c787840025d8a66ca2079a120d2964f376f741fa0`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=A): 在 `tb` 模組內寫了一行獨立語句 `##2;` 企圖等待 2 個時脈週期，但模組內**沒有**宣告 `default clocking`，會發生什麼事？
    - Option A *(Correct)*:
      - Before: 編譯期報錯！獨立的 `##N` 週期延遲語句必須依賴當前作用域的 `default clocking` 才能知道以哪個時脈為準
      - After: 編譯期會報錯：獨立的 `##N` 週期延遲語句必須依賴當前作用域的 `default clocking` 才能知道以哪個時脈為準
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-124 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-125` — Modport 限定 DUT 與 Monitor 方向
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a997ebe8ab8897c3161738836b65b900173447b5d1ff6e92f4a55e0e3d12b16f` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `d395446b77845bd0777937fd4749ea90934c6bc87e9b25af6d271db3f4da7385`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q1** (ans=C): 若模組定義為 `module rx_dut (link_if.RX bus);`，而在頂層實例化時又寫了 `rx_dut u_rx (.bus(u_link.TX));`（指定了不同的 modport），會發生什麼？
    - Option C *(Correct)*:
      - Before: 編譯/Elaboration 期立即報錯！模組埠頭與實例化端不可同時指定相異的 modport（事實上 IEEE 1800 禁止兩處重複指定不同 modport）
      - After: 編譯與 Elaboration 期會報錯：模組埠頭與實例化端不可同時指定相異的 modport（事實上 IEEE 1800 禁止兩處重複指定不同 modport）
  - **Q2** (ans=D): 如果某個訊號 `debug_sig` 存在於 `link_if` 中，但**沒有**列在 `modport RX (...)` 的清單裡，在 `module rx_dut (link_if.RX bus)` 內部嘗試讀取 `bus.debug_sig` 會發生什麼？
    - Option D *(Correct)*:
      - Before: 編譯期報錯！透過 `modport` 連接時，模組**只能看到**該 `modport` 明確列出的訊號（未列出的訊號完全被隱藏保護！）
      - After: 編譯期會報錯：透過 `modport` 連接時，模組只能看到該 `modport` 明確列出的訊號（未列出的訊號完全被隱藏保護）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-125 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-130` — Join Any 回應先於 Watchdog
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `f87e536faf62999b6ced6adc004cacd5644bffc7b07420be7ed87754defbedb4` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `b621a3b4f088d2c077c0a62d925c406211bee86a288f96ce2d81e3f9025f0cd7`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q3** (ans=D): 在寫「等待 `dut_done` 或 100ns 超時」的 `fork...join_any` 時，若在 `dut_done` 率先於 20ns 到達後**忘記**呼叫 `disable fork;`，80ns 後會發生什麼事？
    - Option D *(Correct)*:
      - Before: 原本的 100ns 超時分支依然存活，會在 `t=100ns` 醒來並發出虛假的 `$error("TIMEOUT!")` 假錯誤！
      - After: 原本的 100ns 超時分支依然存活，會在 `t=100ns` 醒來並發出虛假的 `$error("TIMEOUT!")` 假錯誤
  - **Q5** (ans=B): 想在驗證中實作「啟動 3 個獨立 DMA 通道，只要其中**任意 2 個**完成就繼續下一階段」，純靠單一 `fork...join_any` 夠嗎？應該怎麼寫？
    - Option C:
      - Before: 寫成 `fork ... join_any(2)`（SV 沒有此語法！）
      - After: 寫成 `fork ... join_any(2)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-130 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-137` — Program Block 觀察 NBA 更新後的值
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `f342e1403f3bb0628edb86aa070aea8bdab2a6d67795f89d7fa1c8285fc033e2` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8f00e8453e29cf5d6f4f76f5c07ea1a447f2230e471a6d5bdb87a8701d576aad`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=C): 下列哪一種語法結構是 IEEE 1800 明確**禁止**寫在 `program ... endprogram` 內部的？
    - Option B:
      - Before: `forever` 迴圈（寫在 `initial` 內是合法的！）
      - After: `forever` 迴圈
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-137 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-138` — Plusargs 同時解析數量與模式
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `0e9376309e7fed486b70c696e38f4842cc3f1194b848808eeb370ff278104692` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `806d643179c41daf70e3ac7ffa2b00acc9416598122c5cab8e8c4d4e88f4a67d`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=C): 在 `$value$plusargs("ADDR=%0h", addr)` 中，若命令列傳入 `+ADDR=0x1A2B`（多寫了 `0x` 前綴），很多模擬器解析 `%h` 時會發生什麼問題？
    - Option C *(Correct)*:
      - Before: `%h` 期望純十六進位字元，遇到 `0x` 中的 `'x'` 可能提早中止或解析錯誤！業界慣例是命令列直接傳純十六進位 `+ADDR=1A2B`（或先用 `%s` 讀字串再自行剝除 `0x`）
      - After: `%h` 期望純十六進位字元，遇到 `0x` 中的 `'x'` 可能提早中止或解析錯誤；業界慣例是命令列直接傳純十六進位 `+ADDR=1A2B`（或先用 `%s` 讀字串再自行剝除 `0x`）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-138 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-140` — Package 與類別 Static 的作用域解析
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `aac35b0dd32d350039ef50f279420079fb316080c9e8909a93b66cebd96c8621` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `71ab6c0b16e3f88980895249edc175f3b3219dc3b3cb54fe97f4c0bfb47fc32d`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=D): 若 `class Base; static int x = 1; endclass`、`class Sub extends Base; static int x = 2; endclass`，在 `Sub` 類別內部想讀取父類被遮蔽的靜態變數 `Base::x`，應寫成？
    - Option C:
      - Before: `super::x`（SV 沒有 `super::` 語法，只有 `super.`！）
      - After: `super::x`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-140 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-141` — Extern 類別方法分離宣告與實作
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `125e6d09993fb31c999a2ee96557caeca2f0d9d9c6e7b0b521e05ee0eebbe0a2` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `97e38e3f7ada9f610c355e9dd6ec6780079d769597e230d2fc39110080ed2874`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q1** (ans=C): 在類別中宣告了 `extern virtual protected function int calc(int a, int b = 1);`，在類別外部撰寫其實作標頭時，下列哪種寫法是 IEEE 1800 正確且合規的？
    - Option D:
      - Before: `function int MyCls::calc(int x, int y = 1);`（錯！連參數名稱 `a`/`b` 改成 `x`/`y` 都會報簽章不匹配！）
      - After: `function int MyCls::calc(int x, int y = 1);`
  - **Q4** (ans=B): 針對參數化類別 `class Pool #(type T = int); extern function T get_head(); endclass`，於外部實作 `get_head` 時，若函式回傳型別本身是類別內宣告的型別參數 `T` 或內嵌 `typedef item_t`，外部標頭要如何寫？
    - Option D:
      - Before: `function T Pool::get_head();`（漏寫 `#(T)` 會報錯！）
      - After: `function T Pool::get_head();`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-141 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-143` — Ref 原地交換與具名參數呼叫
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a1f195e53fe9cbabf73938a3d896af83faccde272202acf61867481a985791fa` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `e3b28e54914efbc8a4a498516112c799670830ad0cabf1541ca8c25700edd295`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=D): 如果將一個 `bit [7:0] a;` 傳遞給 `function automatic void f(ref int x);`（參數型別不完全相同：`bit [7:0]` vs `int`），編譯器會如何反應？
    - Option D *(Correct)*:
      - Before: 編譯期報錯！`ref` 參數要求實參與形參的資料型別必須**嚴格完全等價 (Equivalent Type)**（不允許隱式位寬轉換，因為兩者要共享同一塊記憶體位址！）
      - After: 編譯期會報錯：`ref` 參數要求實參與形參的資料型別必須嚴格完全等價 (Equivalent Type)（不允許隱式位寬轉換，因為兩者要共享同一塊記憶體位址）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-143 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-144` — 兩個 Package 常數的顯式選取
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c6aa29562e0797224fdfa9690b6c47ce55d5be6210162c305ba3b78da7db561f` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `88435877004ae70c559e6edf34d72692768b52c83af6841c85ffa7068cbb0a8f`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=B): 在模組埠頭 (Module Header) 若要使用某個 Package 內定義的型別 `bus_pkg::pkt_t` 當作埠型別，現代 SystemVerilog-2009+ 提供的最簡潔語法為何？
    - Option C:
      - Before: 在 `module` 裡面寫 `import bus_pkg::*;`（太晚了！埠列表編譯時還看不到 `pkt_t`！）
      - After: 在 `module` 裡面寫 `import bus_pkg::*;`
    - Option D:
      - Before: 在 `module` 之前寫全域 `import bus_pkg::*;`（會汙染 `$unit`！）
      - After: 在 `module` 之前寫全域 `import bus_pkg::*;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-144 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-146` — 動態掛載與卸載 Callback
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `a42f2c2ae0e76ac946a9beedf0fdeda2363714aeb6ae666bc886c405bd0de7b8` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8cb6c0d4af6c6f720661f2f92a2b76482a5f1a2cbac844cf38b396b72de5b369`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=D): 如果 Callback 想要「**決定讓 Driver 直接丟棄 (Drop) 這筆封包不要送上匯流排**」，VIP 作者在設計 `pre_tx` 鉤子時應如何支援此需求？
    - Option B:
      - Before: 讓 Callback 在 `pre_tx` 裡直接寫 `p = null;`（若沒加 `ref`，Driver 看到的 `p` 根本沒變 `null`！）
      - After: 讓 Callback 在 `pre_tx` 裡直接寫 `p = null;`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-146 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `sv-cv-147` — 帶參數巨集與 Undef 作用域
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `997ea8f7073bbec87098178bb2e1f9f6ea64e7f9f72616d2b0cff2f9a504480c` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `bd24786bed0769053d7f5fdfa37b70ccdd1a8be139273cdd903b8f1e74536135`
- **Technical Verification Status**: L3 (L3-simulation-verified via Icarus Verilog + pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=A): 在 SystemVerilog 多行巨集定義中，如果在行尾反斜線 `\` 的後面不小心多打了一個「空格 (Space)」，編譯器會如何反應？
    - Option A *(Correct)*:
      - Before: 直接編譯語法錯誤！因為 `\` 必須緊貼換行符號 (Newline)，中間夾雜任何空白都會導致續行失敗
      - After: 編譯期語法錯誤：`\` 必須緊貼換行符號 (Newline)，中間夾雜任何空白都會導致續行失敗
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff sv-cv-147 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-60` — Driver 重置中斷後恢復
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c7a1fd2dc319542a286913496e07eb6781e0831a7ea523cab2270506a2903a29` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `4c25fe1b036a0bd9a37b72e0df8500e37cd183676e4922c0fb0a7255fb8d9de1`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=D): 若 `uvm_driver` 繼承時漏寫了參數 `#(reg_tx_pro)`（直接寫成 `class my_drv extends uvm_driver;`），在呼叫 `seq_item_port.get_next_item(req)` 時會發生什麼事？
    - Option D *(Correct)*:
      - Before: `seq_item_port` 的預設型別會是基底類別 `uvm_sequence_item`，與 `uvm_sequencer #(reg_tx_pro)` 連線時會發生型別不匹配編譯錯誤！
      - After: `seq_item_port` 的預設型別會是基底類別 `uvm_sequence_item`，與 `uvm_sequencer #(reg_tx_pro)` 連線時會發生型別不匹配編譯錯誤
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-60 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-61` — Monitor 取樣與 X 檢查
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `743834c21d12768637645f8c5333329b6c6b1a5ce4599b6ba8c06c39bb9c2178` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `55f49b16e884f9bf44d9cb54ee338fcc8205d1a592410144bb132277d0973743`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=A): 在 `reg_monitor_pro` 等待 `ready` 的 `do...while` 迴圈之後寫了一行 `if (!vif.rst_n) continue;`，這行防呆程式碼的作用為何？
    - Option A *(Correct)*:
      - Before: 如果在等待 `ready` 的中途突然發生硬體重置（`rst_n` 拉低），立即丟棄該筆被腰斬的半成品交易，避免把殘缺資料廣播給 Scoreboard 造成假報錯！
      - After: 如果在等待 `ready` 的中途突然發生硬體重置（`rst_n` 拉低），立即丟棄該筆被腰斬的半成品交易，避免把殘缺資料廣播給 Scoreboard 造成假報錯
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-61 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-73` — 物件位元組打包與還原
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `3450485a6cb23e87daa049f043aee9a63f94174221684af9d0db036d49d48b55` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `816de884d60f41e488ef36731194304f86fcd0e69f578522b465c18b89c9bb53`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=C): 當物件內含動態陣列（如 `rand byte payload[];`）且使用 `uvm_packer` 進行打包/解包時，`packer.use_metadata = 1` 的作用是什麼？
    - Option C *(Correct)*:
      - Before: 將動態陣列的長度（size）或空物件標記等元資料一併編碼進位元串流中，讓 `unpack()` 不需事先知道陣列大小就能自動還原正確長度（注意：對接真實硬體位元流時通常應設為 `0` 並依封包 `len` 欄位手寫 `do_unpack`！）
      - After: 將動態陣列長度與空物件標記等元資料編碼進位元流，使 `unpack()` 能自動還原長度
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-73 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-75` — 物件表格與單行列印
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `7d0d1460064e80e1d4bb060dc346ab0b8f3532f7161a180c6615cf2b126fef52` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `41eebf4124534b4aedbc348bcf9693ac8bc47dd03cfabaae22c690ea6127f206`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=C): 在 IEEE 1800.2 中，當 `obj.print()` 被呼叫時，UVM 底層依序會自動觸發物件內的哪個虛擬方法，讓不使用 Field Macros 的類別也能完整參與 Table / Tree / Line 列印？
    - Option D:
      - Before: `convert2string()`（注意：`print()` 不會自動呼叫 `convert2string()`）
      - After: `convert2string()`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-75 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-77` — 深拷貝、參照與不複製欄位
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `40d24615c293f51faab7db75be7fe01807be226e6f8f8cd8b718810b2448e048` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `8699f40a4ebd083937af95c8501251389324c23ef34abc4117d8ed2f9f4d5d9d`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=D): 若想讓一個欄位在 `copy()`、`compare()`、`print()`、`pack()` 四項操作中，**只關閉 `pack()` 並以十六進位印出**，以下哪個旗標組合寫法正確？
    - Option B:
      - Before: `UVM_DEFAULT & ~UVM_PACK`（注意：`UVM_NOPACK` 與 `UVM_PACK` 是不同位元！）
      - After: `UVM_DEFAULT & ~UVM_PACK`
    - Option C:
      - Before: `UVM_NOPACK` 單獨使用（這會導致 `COPY`/`COMPARE`/`PRINT` 全都未開啟！）
      - After: `UVM_NOPACK` 單獨使用
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-77 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-78` — Common Phase 執行次序
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c46d3c8fc9406dfdef06d1820085532a73e8c34bee8f5e3ac7223f14e147d539` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `d0407d2c885b94ed40841f6c403e91aed801199bc4eba221c7e8d83386f82341`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q5** (ans=A): 若某個 `uvm_component` 在 `check_phase` 內不小心寫了一行 `#10ns;`，會發生什麼結果？
    - Option A *(Correct)*:
      - Before: 編譯階段直接報錯！因為 `check_phase` 宣告為 `function void`，SystemVerilog 嚴禁在 `function` 中使用耗時延遲語句
      - After: 編譯階段會報錯：`check_phase` 宣告為 `function void`，SystemVerilog 嚴禁在 `function` 中使用耗時延遲語句
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-78 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-79` — Objection 與 Drain Time
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `53e6019eeaebcdb02adfcb138c92303d0048dcd7c95d2a4be357109743205d83` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `fa6f6d01b025b515ac9c642af3f915b32f8f26a90ff17cfae961158b7f93e23a`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=B): 元件 A 在 `run_phase` 呼叫 `phase.raise_objection(this)` 後，能否由另一個不相關的元件 B 呼叫 `phase.drop_objection(this)` 幫元件 A 降下？
    - Option B *(Correct)*:
      - Before: 不行！`uvm_objection` 會分別記錄「每個 `obj` 實例」各自舉起的計數，元件 B 對 `this` 呼叫 `drop_objection` 會因元件 B 自己計數為 0 而觸發 `OBJTN_ZERO` 致命錯誤！
      - After: 不可行：`uvm_objection` 會分別記錄「每個 `obj` 實例」各自舉起的計數，元件 B 對 `this` 呼叫 `drop_objection` 會因元件 B 自己計數為 0 而觸發 `OBJTN_ZERO` 致命錯誤
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-79 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-81` — 單一實例 Factory 覆寫
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `1a75067466d1898fa042df6434eb67abc37d6cd8a7e9f966de20fbecf8f2fa6f` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `f20ce93654b911126843771da916d287d2f23f1ef97a8e5910c8297ccfc6172c`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q1** (ans=D): 在 `wb_inst_ovrd_test` 中，如果 `wb_turbo_agent` **沒有**繼承自 `wb_base_agent`（只是剛好成員名稱長得很像），執行 `wb_base_agent::type_id::create("m_agt1", this)` 時會發生什麼事？
    - Option D *(Correct)*:
      - Before: Factory 回傳的物件在內部進行 `$cast` 轉型成 `wb_base_agent` 時必然失敗，觸發 `UVM_FATAL`（型別不相容錯誤）！
      - After: Factory 回傳的物件在內部進行 `$cast` 轉型成 `wb_base_agent` 時必然失敗，觸發 `UVM_FATAL`（型別不相容錯誤）
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-81 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-82` — 多個從屬元件共用配置型別
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `9ba30fd69fb5ada2a8b90e2439713a47c311e0ff41f22d703399698f2298b962` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `cff89249ec3536860149a586d76500698c7fd38c9f17fdb60fa8b291aef9072a`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=B): 當在 `uvm_env` 內迴圈建立 `wb_slave_agent m_slv[i]` 時，將 `slv_cfg[i]` 注入對應子 Agent 的精準 `set()` 寫法應為？
    - Option D:
      - Before: `uvm_config_db#(wb_slave_cfg)::set(this, "*", "cfg", cfg.slv_cfg[i]);`（注意：這會讓所有 Slave 都拿到最後一個 `i` 的配置！）
      - After: `uvm_config_db#(wb_slave_cfg)::set(this, "*", "cfg", cfg.slv_cfg[i]);`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-82 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-84` — Config DB 四種操作
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `f3855a500066c0ac8372b909cbff92018cc01f61c11e60eae6d23eaa9c18fe85` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `130ee2f43597df0f67423bb0555b685f4f31379f153660f4b50fb3fd6b739c9f`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=A): 在某個全路徑為 `uvm_test_top.m_env` 的元件內部，以下四種 `set()` 呼叫中，哪一種的目標完整路徑**不是** `uvm_test_top.m_env.m_agt`？
    - Option A *(Correct)*:
      - Before: `set(this, "uvm_test_top.m_env.m_agt", "k", v)`（注意：會拼成重複路徑 `uvm_test_top.m_env.uvm_test_top.m_env.m_agt`！）
      - After: `set(this, "uvm_test_top.m_env.m_agt", "k", v)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-84 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-85` — Sequence 依 Sequencer 讀取配置
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `8e5ebcc3404587b1fb38bc1f360c4d62067ec9bb8a1bc0bd0fb1e8d88e8923f3` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `4597527e5a497c76c75b3e329b50e4f84f0474c212a57bf29846441c5f2c8e12`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (2)**:
  - **Q3** (ans=B): 當在 `tb_top` 傳遞帶有參數的 `virtual interface`（例如 `interface axi_if #(int DW=64);`）時，`uvm_config_db` 的型別參數應如何撰寫？
    - Option A:
      - Before: `uvm_config_db#(virtual axi_if)::set(...)`（若 `DW` 不是預設值 64 就會型別不匹配！）
      - After: `uvm_config_db#(virtual axi_if)::set(...)`
  - **Q4** (ans=C): 若有一個 `uvm_sequence` 是以 `vseq.start(null)`（Null Sequencer）啟動的，它在 `body()` 裡若想讀取 `uvm_config_db`，能否傳 `m_sequencer` 並期望匹配特定 Agent 路徑？
    - Option C *(Correct)*:
      - Before: 不行！此時 `m_sequencer` 為 `null`，傳入 `get(null, ...)` 只會從根節點查；建議直接由 Test 在 `init_vseq()` 注入所需句柄或改傳明確完整路徑字串
      - After: 不可行：此時 `m_sequencer` 為 `null`，傳入 `get(null, ...)` 只會從根節點查；建議直接由 Test 在 `init_vseq()` 注入所需句柄或改傳明確完整路徑字串
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-85 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-87` — Blocking Put 背壓
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `79f2268366cbd040478eb53c2350f4023e083b9505761a3e7af82415edd567f5` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `fc9004acbec6c053ca2674db21d399c7fe3044050e67401d904aa8a87c2c0309`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q2** (ans=A): 實作 `uvm_blocking_put_imp #(bp_pkt, bp_consumer)` 的目標類別中，如果把 `virtual task put(bp_pkt pkt);` 誤寫成 `virtual function void put(bp_pkt pkt);`，會發生什麼結果？
    - Option A *(Correct)*:
      - Before: 編譯錯誤！因為 `uvm_blocking_put_imp` 明確綁定呼叫 `task put()`，用 `function` 取代 `task` 違反 SystemVerilog 方法介面相容性
      - After: 編譯期會報錯：`uvm_blocking_put_imp` 明確綁定呼叫 `task put()`，用 `function` 取代 `task` 違反 SystemVerilog 方法介面相容性
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-87 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-89` — 有界 TLM FIFO 水位與清除
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `7fb12a450f9e84ed9dfc68c5570d25d0944398adc9d276493abfa0bdee6e4c52` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `80cca78b70dcea3d5dfe6c150ee6e383b49f014d42f300607bff6cde00dd4728`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=B): 當 DUT 遭遇執行中重置（Reset-on-the-Fly）時，想一次清光 `uvm_tlm_fifo`（或 `uvm_tlm_analysis_fifo`）內尚未消費的殘留交易，最乾淨的單行呼叫為何？
    - Option C:
      - Before: `m_fifo = new("m_fifo", this);`（嚴禁在 `run_phase` 重建元件！）
      - After: `m_fifo = new("m_fifo", this);`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-89 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-101` — Virtual Sequence 協調兩路
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `5b83efe13f0527a5f767817e8cf3d4011ecf348969a0146cbb1a26d44cfc71a7` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `5f580596e54e16e9d0ebb374803cbe7129870d633138e79b9138ecc18aac9fde`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=C): 如果在 `soc_bringup_vseq` 的 `body()` 裡使用 `fork...join` 啟動多個子序列，且子序列啟動時寫成 `s_load.start(reg_sqr, this)`（傳入 `this` 作為父序列），當 `soc_bringup_vseq` 被啟動於 `start(null)` 時會不會報錯？
    - Option C *(Correct)*:
      - Before: 不會報錯！傳入 `this` 代表 `s_load` 的邏輯父序列是 `soc_bringup_vseq`（方便在 Log/追蹤中看到呼叫階層），而實際執行目標仍明確是 `reg_sqr`
      - After: 不會報錯，傳入 `this` 代表 `s_load` 的邏輯父序列是 `soc_bringup_vseq`（方便在 Log/追蹤中看到呼叫階層），而實際執行目標仍明確是 `reg_sqr`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-101 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-104` — Sequencer 仲裁模式切換
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `fb817e2a0f4ff82dbb61a293f1127ccd558f6b6c03211150a6a91c0f8dd4b178` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `b75368d195ac9f57ec05f36b1dc03a5dce6c5a862b8d8430b564bebedab3584f`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=B): 在 `user_priority_arbitration(avail_sequences)` 中，正確的回傳值應該是 `avail_sequences` 的「元素值（`avail_sequences[pick_pos]`）」還是「迴圈下標 `pick_pos`」？
    - Option B *(Correct)*:
      - Before: 必須回傳元素值 **`avail_sequences[pick_pos]`**（它才是 `arb_sequence_q` 裡的真實槽位索引！直接回傳 `pick_pos` 當部分序列被鎖擋住時會對錯槽位！）
      - After: 必須回傳 `avail_sequences[pick_pos]`，以對應 `arb_sequence_q` 中的真實槽位索引
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-104 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-107` — Event Pool 依名稱共用事件
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `2ac5524b059e9a4d91bd046770a5cdf5028c015a9b5f12006d9963b22ab880a6` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `06cf18667a95206feab8b19c327fb6aa1fbe6ea0b1ddca5fad2fef983ac15dee`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q3** (ans=C): 想確認池中是否已經存在鍵名 `"TX_DONE"`，但**不想**在它不存在時不小心順手建立一個新事件，應該呼叫哪個方法？
    - Option D:
      - Before: `pool.get("TX_DONE")`（注意：`get()` 若找不到會自動新建並插入！）
      - After: `pool.get("TX_DONE")`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-107 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-114` — get_next_item 與 item_done 配對
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `d66f99fa83981315d799e80fa878d19af5c6083d373164f2507dd1a0e9d2b71e` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `d66ccbe293633166c2d0397ce66913887ac73f29aad870565866df0c5c4ead19`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (1)**:
  - **Q4** (ans=C): 比較 `seq_item_port.get_next_item(req)` 與 `seq_item_port.try_next_item(req)` 的行為差異，何者正確？
    - Option B:
      - Before: `try_next_item()` 是一個零耗時 `function`（注意：在 UVM 中它其實宣告為 `task` 以走完零延遲 Delta Cycle 仲裁！）
      - After: `try_next_item()` 是一個零耗時 `function`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-114 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

### `uvm-cv-116` — Driver get／put 回應
- **Suggested Review Priority**: P3-STANDARD (Hint Leak Cleanup)
- **Change Reason**: P0-03 Answer hint leakage removal
- **Originality Check Result**: PASS (0 exact / 0 code-160 / 0 lesson-120 / 0 quiz-120 overlaps)
- **Previous Hash (`ca8a0456`)**: `c74a65c93b757313a67e435ed64338f950aeaaee7172dbf01a629844efd499d4` *(prior human review: matthewjhuo @ 2026-12-02)*
- **Current Hash**: `b17cf3b3e994ab57b1520c5ff0df9de59e41cb075801b478d7a8aa36af1464d8`
- **Technical Verification Status**: L1 (L1-syntax-checked via pyslang)
- **Human Review Status**: `editorial=pending, rights=pending-human-signoff`
- **Modified Questions (3)**:
  - **Q1** (ans=D): 在 `pipelined_driver` 中呼叫 `seq_item_port.get(req)` 之後，**還要不要**再呼叫 `seq_item_port.item_done()`？
    - Option D *(Correct)*:
      - Before: **絕對不要**再呼叫 `item_done()`！因為 `get(req)` 在 UVM 底層已經隱含執行了 `item_done` 的握手完成動作，額外呼叫 `item_done()` 反而會觸發協定錯誤！
      - After: 不需要再呼叫 `item_done()`因為 `get(req)` 在 UVM 底層已經隱含執行了 `item_done` 的握手完成動作，額外呼叫 `item_done()` 反而會觸發協定錯誤
  - **Q3** (ans=B): 搭配 `pipelined_driver`（使用 `get()` + `put(rsp)`）運作的 Sequence，若要連續一口氣發送 20 筆重疊請求而不被 `get_response()` 卡住，Sequence 端應如何實作？
    - Option A:
      - Before: 每發一筆就立刻阻塞等 `get_response(rsp)`（這樣就完全失去管線重疊效果了！）
      - After: 每發一筆就立刻阻塞等 `get_response(rsp)`
  - **Q4** (ans=C): 在 `pipelined_driver` 中，使用 `seq_item_port.put(rsp)` 與 `seq_item_port.put_response(rsp)` 兩者在回傳 Response 給 Sequencer 時有何差異？
    - Option C *(Correct)*:
      - Before: `put(rsp)` 是標準阻塞 `task`（若目標端暫滿會等待）；`put_response(rsp)` 是非阻塞 `function`（若 Response Queue 滿直接報 Overflow 錯誤並丟棄），兩者皆須先呼叫 `rsp.set_id_info(req)`！
      - After: `put(rsp)` 是標準阻塞 `task`（若目標端暫滿會等待）；`put_response(rsp)` 是非阻塞 `function`（若 Response Queue 滿直接報 Overflow 錯誤並丟棄），兩者皆須先呼叫 `rsp.set_id_info(req)`
- **Human Sign-Off Command (after independent review)**:
  `node sv-uvm-app/scripts/review-chapter.mjs --signoff uvm-cv-116 --reviewer "<Your Name>" --basis "Reviewed M1 technical/quiz edits against IEEE 1800; verified 0 overlap"`

