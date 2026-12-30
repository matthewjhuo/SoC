# M4.2 P0-04 Quiz Semantic Revision Diff Report (Zero Truncation, Zero Templates)

- **Generated**: 2026-12-30T13:03:27.851Z
- **Policy**: Zero automatic comma/parenthesis/length truncation; zero fixed distractor suffix templates. Technical precision always supersedes length heuristics.
- **Before (c7d27231 clean baseline)**: Unique Longest = 53.59%, Expected Guess = 55.81%, 100%-Longest Chapters = 117
- **After (M4.2 P0-04)**: Unique Longest = 53.59%, Expected Guess = 55.81%, 100%-Longest Chapters = 117
- **Template Leakage**: 0 (PASSED)
- **Semantic/Formatting Integrity Issues (Unbalanced Parens / Backticks / Truncation)**: 0 (PASSED)
- **Hand-Crafted Revised Questions**: 7 across 7 chapters
- **Rights Governance**: 157 unchanged chapters retain original human approval; 7 modified audited chapters marked `pending-human-signoff` (0 stale hashes, never auto-approved).

## Per-Question Before / After Diff

### sv-cv-71 — Q1 (SV)
- **Question**: 在 `int x = 5;` 下，比較 `while (x < 5) x++;` 與 `do x++; while (x < 5);`，執行後兩者的 `x` 值分別為多少？
- **Correct Index**: 0
- **Original Options**: ["前者 `x = 5`（執行 0 次），後者 `x = 6`（先執行一次 `x++` 才檢查條件）","兩者皆為 `6`","兩者皆為 `5`","後者陷入無窮迴圈"]
- **Revised Options**: ["前者為 5、後者為 6（`do...while` 先執行本體再檢查條件）","兩者皆為 6（兩種迴圈都會先執行一次本體再檢查條件）","兩者皆為 5（條件初始為假時兩者均不會進入迴圈本體）","後者因初始條件為假而無法跳出，最終造成模擬無窮迴圈"]
- **Explanation**: `while` 先檢後做、`do-while` 先做後檢；即使條件一開始為假，`do-while` 仍必然執行一次主體。
- **Revision Reason**: 保留完整正解語意，以真實 `while` 與 `do...while` 初始條件誤解強化干擾選項（無截斷、無模板）
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### sv-cv-98 — Q1 (SV)
- **Question**: 在 `class C; rand bit [7:0] x; constraint bad { 10 < x < 20; } endclass` 中，呼叫 `randomize()` 後為何常常抽到 `x = 250` 或 `x = 0`？
- **Correct Index**: 0
- **Original Options**: ["因為 `10 < x < 20` 依左結合解析為 `(10 < x) < 20`；`(10 < x)` 結果只會是 `0` 或 `1`，永遠小於 `20`，整條約束變成恆真式毫無過濾作用！","因為 `x` 是無號數不能比較 10 和 20","這其實只會抽到 11..19","因為求解器會隨機忽略不等式"]
- **Revised Options**: ["因為 `10 < x < 20` 依左結合解析為 `(10 < x) < 20`，而 `(10 < x)` 只會產生 `0` 或 `1`，恆小於 `20` 使約束退化為恆真式","因為無號型別 `bit [7:0]` 禁止在單一約束運算式同時使用兩個比較運算子，求解器會直接略過該約束","這條約束實際上只會抽出 `11..19`，出現 `250` 或 `0` 是因 `x` 未標註 `randc` 導致的未初始化雜訊","因為約束求解器在遇到連續小於運算子時會改用位元遮罩比對，僅保留最高有效位元為 0 的區間"]
- **Explanation**: 超高頻實戰陷阱！千萬別把 Python/數學的連寫不等式 `a < x < b` 搬進 SystemVerilog 約束，一律改寫為 `x inside {[11:19]};`！
- **Revision Reason**: 修正 M4.2 跨題誤植，使正解與干擾選項 100% 對應連寫不等式 `10 < x < 20` 與 `(10 < x) < 20` 左結合語意
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### sv-cv-105 — Q1 (SV)
- **Question**: 在 `rand bit [7:0] a[4]; constraint c { foreach (a[i]) a[i] < a[i+1]; }` 中，沒有加上 `if (i < 3)` 保護會發生什麼問題？
- **Correct Index**: 0
- **Original Options**: ["當 `i == 3` 時 `a[i+1]` 存取到越界的 `a[4]`（視同預設值 `0` 或直接報錯），導致 `a[3] < 0` 在無號數中永遠無解而 UNSAT（或編譯/求解錯誤）","完全正常執行","模擬器會自動只跑到 `i = 2`","自動將 `a[4]` 回繞成 `a[0]`"]
- **Revised Options**: ["當 `i == 3` 時 `a[i+1]` 越界存取 `a[4]`（視同 `0` 或報錯），使無號數比較 `a[3] < 0` 永遠無解而觸發 UNSAT 或求解錯誤","模擬器會自動偵測 `a[i+1]` 的上限並只展開 `i = 0, 1, 2`，不需要額外撰寫邊界條件保護","當 `i == 3` 時 `a[i+1]` 會自動依陣列長度取餘數回繞成 `a[0]`，形成四個元素的環狀遞增約束","這條約束可完全正常求解，只不過 `a[3]` 會被求解器自動固定為 `8'hFF` 以維持嚴格遞增"]
- **Explanation**: 相鄰元素約束永遠必須加上邊界判斷：`if (i > 0) a[i] > a[i-1];` 或 `if (i < a.size() - 1) a[i] < a[i+1];`！
- **Revision Reason**: 修正 M4.2 跨題誤植，使正解與干擾選項 100% 對應 `foreach (a[i]) a[i] < a[i+1]` 越界存取 `a[4]` 問題
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### sv-cv-127 — Q1 (SV)
- **Question**: 在 SystemVerilog 模擬器中，透過 `fork` 派生出的多條並行執行緒，底層實際上是怎麼排程執行的？
- **Correct Index**: 2
- **Original Options**: ["嚴格依照語句字元數由短到長執行","每一條 `fork` 執行緒都對應一個獨立作業系統核心 Thread 真正搶佔式執行","在單一模擬事件佇列上採**協作式多工 (Cooperative Multitasking)**：目前執行緒一直跑到遇見阻塞點（`#`、`@`、`wait`、`get()`）或結束，才把控制權交給下一條就緒執行緒","每執行 1 行程式碼就被強制中斷切換"]
- **Revised Options**: ["每一條 `fork` 執行緒皆必須綁定獨立作業系統核心 Thread 進行硬體搶佔式平行執行","IEEE 1800 強制規定所有模擬器必須依照程式碼字元長度由短到長依序排程各條 `fork` 分支","依 IEEE 1800 排程語意，同一事件區內各並行執行緒順序具不確定性；主流模擬器實作於單一事件佇列採**協作式多工 (Cooperative Multitasking)**，執行至阻塞點（`#`、`@`、`wait`、`get()`）或結束才交出控制權","IEEE 1800 規定模擬器每執行完 1 行 SystemVerilog 敘述就必須強制中斷並輪流切換分支"]
- **Explanation**: 這就是為什麼「不含任何阻塞語句的 `forever` 迴圈會瞬間卡死整個模擬器」的根本原因——協作式排程下它永遠不交出控制權！
- **Revision Reason**: M4.4 P1-03：精確區分 IEEE 1800 排程語意（同事件區順序不確定性）與主流模擬器協作式多工實作細節
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### sv-cv-124 — Q1 (SV)
- **Question**: 在 `tb` 模組內寫了一行獨立語句 `##2;` 企圖等待 2 個時脈週期，但模組內**沒有**宣告 `default clocking`，會發生什麼事？
- **Correct Index**: 0
- **Original Options**: ["編譯期會報錯：獨立的 `##N` 週期延遲語句必須依賴當前作用域的 `default clocking` 才能知道以哪個時脈為準","等待 2 個 delta cycle","自動搜尋模組中名為 `clk` 的訊號","自動變成 `#2` 絕對時間延遲"]
- **Revised Options**: ["編譯期報錯，因獨立的 `##N` 週期延遲語句必須綁定當前作用域有效的 `default clocking`","等待 2 個模擬器 delta cycle 後繼續執行下一個主動區間語句","自動搜尋並綁定模組內第一個名為 `clk` 的時脈訊號作為取樣邊緣","退化為 `#2` 絕對模擬時間單位延遲並略過時脈邊緣同步"]
- **Explanation**: 沒有 `default clocking` 時不能直接寫 `##N;`（應寫 `repeat (N) @(vif.cb);`）；但綁定在特定 clockvar 右側的 `vif.cb.sig <= ##N val;` 則**不需要** `default clocking`！
- **Revision Reason**: 保留完整正解語意，以真實 `default clocking` 與 `#2`/delta cycle 混淆情境強化干擾選項
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### uvm-cv-104 — Q1 (UVM)
- **Question**: 在自訂 `rr_custom_sequencer` 覆寫 `user_priority_arbitration(integer avail_sequences[$])` 時，若忘記呼叫 `set_arbitration(UVM_SEQ_ARB_USER);`，會發生什麼事？
- **Correct Index**: 2
- **Original Options**: ["編譯階段會報錯","UVM 會自動偵測你有覆寫函式並切換成 `USER` 模式","`user_priority_arbitration()` **完全不會被呼叫**，Sequencer 仍會沿用預設的 `UVM_SEQ_ARB_FIFO`！","執行期會觸發 `UVM_FATAL`"]
- **Revised Options**: ["UVM 執行期透過虛擬函式表自動偵測覆寫，並主動將預設仲裁模式切換為 `UVM_SEQ_ARB_USER`","編譯期即會報錯，因 UVM 編譯檢查器要求覆寫自訂仲裁方法前必須靜態宣告 `UVM_SEQ_ARB_USER`","`user_priority_arbitration()` 完全不會被呼叫；未另外設定 arbitration mode 時，Sequencer 會維持預設的 `UVM_SEQ_ARB_FIFO` 仲裁行為","在第一個 sequence 送出請求時立即觸發 `UVM_FATAL`，提示預設仲裁模式與自訂方法不相容"]
- **Explanation**: 必須顯式設定 `set_arbitration(UVM_SEQ_ARB_USER)`，Sequencer 內的仲裁狀態機才會分派到 `user_priority_arbitration()`！
- **Revision Reason**: M4.4 P1-03：明確說明未另外設定 arbitration mode 時的預設 `UVM_SEQ_ARB_FIFO` 行為與 `user_priority_arbitration()` 不被呼叫的結果
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

### uvm-cv-80 — Q1 (UVM)
- **Question**: 撰寫一個「零耗時函式型」的自訂 Phase 時，應該繼承哪兩個標準基底類別之一，並且覆寫哪個分派方法？
- **Correct Index**: 3
- **Original Options**: ["繼承 `uvm_task_phase` 並覆寫 `exec_task()`","繼承 `uvm_component` 並覆寫 `body()`","繼承 `uvm_object` 並覆寫 `do_execute()`","繼承 `uvm_topdown_phase` 或 `uvm_bottomup_phase`，並覆寫 `exec_func(uvm_component comp, uvm_phase phase)`"]
- **Revised Options**: ["繼承 `uvm_object` 並覆寫 `do_execute()` 方法以註冊至全域 `uvm_domain` 排程器","繼承 `uvm_task_phase`（耗時型 Phase 基底）並覆寫 `exec_task(uvm_component comp, uvm_phase phase)`","繼承 `uvm_component` 並覆寫 `body()` 方法以逐層觸發所有子元件的函式回呼","繼承 `uvm_topdown_phase` 或 `uvm_bottomup_phase`，並覆寫 `exec_func(uvm_component comp, uvm_phase phase)`"]
- **Explanation**: Function-based Phase 覆寫 `exec_func()`；Task-based Phase 則繼承 `uvm_task_phase` 並覆寫 `exec_task()`。
- **Revision Reason**: 修正 M4.2 正解誤植為 `uvm_task_phase` 之錯誤，恢復正確零耗時函式型 Phase 繼承與 `exec_func()` 覆寫規則
- **Review Status**: `pending-human-signoff` (AI-Assisted Review)

