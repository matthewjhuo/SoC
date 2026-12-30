# M4.1 P0-04 Quiz Semantic Revision Diff Report (Zero-Template, AI-Assisted Review)

- **Total Revised Questions**: 630
- **Modified Chapters**: 163
- **Template Leakage Suspicious Suffixes**: 0 (PASS=true)
- **Preserved Human Approvals**: 17 / 164
- **Audited Chapters Marked `pending-human-signoff`**: 147

### 1. `sv-cv-71` Q1 (SV)
- **Question**: 在 `int x = 5;` 下，比較 `while (x < 5) x++;` 與 `do x++; while (x < 5);`，執行後兩者的 `x` 值分別為多少？
- **Before**: [0*] 前者 `x = 5`（執行 0 次），後者 `x = 6`（先執行一次 `x++` 才檢查條件） | [1] 兩者皆為 `6` | [2] 兩者皆為 `5` | [3] 後者陷入無窮迴圈
- **After**: [0*] 前者為 5、後者為 6 | [1] 兩者皆為 6（皆先遞增） | [2] 兩者皆為 5（條件為假皆不執行） | [3] 後者因條件恆假而進入無窮迴圈

### 2. `sv-cv-98` Q1 (SV)
- **Question**: 在 `class C; rand bit [7:0] x; constraint bad { 10 < x < 20; } endclass` 中，呼叫 `randomize()` 後為何常常抽到 `x = 250` 或 `x = 0`？
- **Before**: [0*] 因為 `10 < x < 20` 依左結合解析為 `(10 < x) < 20`；`(10 < x)` 結果只會是 `0` 或 `1`，永遠小於 `20`，整條約束變成恆真式毫無過濾作用！ | [1] 因為 `x` 是無號數不能比較 10 和 20 | [2] 這其實只會抽到 11..19 | [3] 因為求解器會隨機忽略不等式
- **After**: [0*] 左結合解析為 (10 < x) < 20 恆真 | [1] 無號數 bit [7:0] 在約束中無法與常數 10 和 20 比較 | [2] 該寫法等價於 x inside {[11:19]} 並只會抽到範圍內數值 | [3] 隨機求解器在無 solve-before 時會直接忽略所有不等式

### 3. `sv-cv-105` Q1 (SV)
- **Question**: 在 `rand bit [7:0] a[4]; constraint c { foreach (a[i]) a[i] < a[i+1]; }` 中，沒有加上 `if (i < 3)` 保護會發生什麼問題？
- **Before**: [0*] 當 `i == 3` 時 `a[i+1]` 存取到越界的 `a[4]`（視同預設值 `0` 或直接報錯），導致 `a[3] < 0` 在無號數中永遠無解而 UNSAT（或編譯/求解錯誤） | [1] 完全正常執行 | [2] 模擬器會自動只跑到 `i = 2` | [3] 自動將 `a[4]` 回繞成 `a[0]`
- **After**: [0*] i==3 時存取越界 a[4] 導致報錯或 UNSAT | [1] 模擬器會完全正常執行並自動忽略最後一筆相鄰比較 | [2] foreach 迴圈在偵測到 i+1 時會自動提早於 i=2 停止 | [3] SystemVerilog 會自動將越界的 a[4] 環狀回繞對應到 a[0]

### 4. `sv-cv-127` Q1 (SV)
- **Question**: 在 SystemVerilog 模擬器中，透過 `fork` 派生出的多條並行執行緒，底層實際上是怎麼排程執行的？
- **Before**: [0] 嚴格依照語句字元數由短到長執行 | [1] 每一條 `fork` 執行緒都對應一個獨立作業系統核心 Thread 真正搶佔式執行 | [2*] 在單一模擬事件佇列上採**協作式多工 (Cooperative Multitasking)**：目前執行緒一直跑到遇見阻塞點（`#`、`@`、`wait`、`get()`）或結束，才把控制權交給下一條就緒執行緒 | [3] 每執行 1 行程式碼就被強制中斷切換
- **After**: [0] 嚴格依照語句字元數由短到長依序排程 | [1] 每條 fork 執行緒各自對應獨立 OS 核心執行緒搶佔執行 | [2*] 單一事件佇列上的協作式多工排程 | [3] 每執行完單一敘述即被模擬器強制搶佔切換

### 5. `sv-cv-124` Q1 (SV)
- **Question**: 在 `tb` 模組內寫了一行獨立語句 `##2;` 企圖等待 2 個時脈週期，但模組內**沒有**宣告 `default clocking`，會發生什麼事？
- **Before**: [0*] 編譯期會報錯：獨立的 `##N` 週期延遲語句必須依賴當前作用域的 `default clocking` 才能知道以哪個時脈為準 | [1] 等待 2 個 delta cycle | [2] 自動搜尋模組中名為 `clk` 的訊號 | [3] 自動變成 `#2` 絕對時間延遲
- **After**: [0*] 編譯報錯（缺少 default clocking） | [1] 等待 2 個模擬器 delta cycle 後繼續執行 | [2] 自動綁定模組內名為 clk 的時脈訊號 | [3] 退化為 #2 絕對模擬時間單位延遲

### 6. `uvm-cv-104` Q1 (UVM)
- **Question**: 在自訂 `rr_custom_sequencer` 覆寫 `user_priority_arbitration(integer avail_sequences[$])` 時，若忘記呼叫 `set_arbitration(UVM_SEQ_ARB_USER);`，會發生什麼事？
- **Before**: [0] 編譯階段會報錯 | [1] UVM 會自動偵測你有覆寫函式並切換成 `USER` 模式 | [2*] `user_priority_arbitration()` **完全不會被呼叫**，Sequencer 仍會沿用預設的 `UVM_SEQ_ARB_FIFO`！ | [3] 執行期會觸發 `UVM_FATAL`
- **After**: [0] 編譯階段會直接報錯提示缺少仲裁模式設定 | [1] UVM 會自動偵測覆寫方法並切換成 USER 仲裁模式 | [2*] 該覆寫函式不會被呼叫（仍用預設 FIFO） | [3] 模擬執行期會立即觸發 UVM_FATAL 中止測試

### 7. `uvm-cv-80` Q1 (UVM)
- **Question**: 撰寫一個「零耗時函式型」的自訂 Phase 時，應該繼承哪兩個標準基底類別之一，並且覆寫哪個分派方法？
- **Before**: [0] 繼承 `uvm_task_phase` 並覆寫 `exec_task()` | [1] 繼承 `uvm_component` 並覆寫 `body()` | [2] 繼承 `uvm_object` 並覆寫 `do_execute()` | [3*] 繼承 `uvm_topdown_phase` 或 `uvm_bottomup_phase`，並覆寫 `exec_func(uvm_component comp, uvm_phase phase)`
- **After**: [0] 繼承 uvm_task_phase 並覆寫耗時的 exec_task() 分派方法 | [1] 繼承 uvm_component 並覆寫測試序列的 body() 執行方法 | [2] 繼承 uvm_object 並覆寫底層排程的 do_execute() 方法 | [3*] 繼承 topdown/bottomup 並覆寫 exec_func()

### 8. `sv-cv-61` Q1 (SV)
- **Question**: 在 `int arr[4] = '{4, 8, 4, 2};` 上呼叫 `int idx[$] = arr.unique_index();`，其回傳結果為何？
- **Before**: [0*] 回傳每個不重複數值的其中一個索引組成的 Queue（長度為 3，對應 4、8、2 各自的索引） | [1] 回傳所有重複元素的索引 `'{0, 2}` | [2] 回傳整數 `3` | [3] 回傳不重複數值本身 `'{4, 8, 2}`
- **After**: [0*] 回傳每個不重複數值的其中一個索引組成的 Queue | [1] 回傳所有重複元素的索引 `'{0, 2}` | [2] 回傳整數 `3` | [3] 回傳不重複數值本身 `'{4, 8, 2}`

### 9. `sv-cv-61` Q2 (SV)
- **Question**: 在 `bit [7:0] f[3] = '{8'b1101_0010, 8'b1011_0010, 8'b1111_0010};` 上呼叫 `f.and()`，其運算意義與結果為何？
- **Before**: [0*] 對所有陣列元素做逐位元 AND（`f[0] & f[1] & f[2]`），結果為 `8'b1001_0010` | [1] 編譯錯誤，`and` 只能當作邏輯運算子 | [2] 對每個元素內部做縮減 AND，回傳 3-bit 向量 | [3] 判斷所有元素是否都非零，回傳 1-bit `1'b1`
- **After**: [0*] 對所有陣列元素做逐位元 AND | [1] 編譯錯誤，`and` 只能當作邏輯運算子 | [2] 對每個元素內部做縮減 AND，回傳 3-bit 向量 | [3] 判斷所有元素是否都非零，回傳 1-bit `1'b1`

### 10. `sv-cv-61` Q4 (SV)
- **Question**: 對一個空的動態陣列 `int empty_d[];` 呼叫 `empty_d.sum()`，會發生什麼事？
- **Before**: [0*] 安全回傳 `0`（不會崩潰） | [1] 編譯期報錯 | [2] 觸發除以零或空指標錯誤 | [3] 回傳 `32'hx`
- **After**: [0*] 安全回傳 `0` | [1] 編譯期報錯 | [2] 觸發除以零或空指標錯誤 | [3] 回傳 `32'hx`

### 11. `sv-cv-62` Q1 (SV)
- **Question**: 在混合維度宣告 `bit [7:0] mem [0:3][0:1];` 中，欲存取第 2 列、第 1 欄元素的最高位元（bit 7），正確的索引順序為何？
- **Before**: [0] `mem[1][2][7]` | [1] `mem[7][2][1]` | [2*] `mem[2][1][7]`（先由左至右索引 Unpacked 維度，最後才索引 Packed 維度） | [3] `mem[2][7][1]`
- **After**: [0] `mem[1][2][7]` | [1] `mem[7][2][1]` | [2*] `mem[2][1][7]` | [3] `mem[2][7][1]`

### 12. `sv-cv-62` Q2 (SV)
- **Question**: 宣告 `int a[4];` 與 `int b[3:0];`（注意 `b` 是降序 `[3:0]`！），若執行 `a = '{10, 20, 30, 40}; b = a;`，請問 `b[3]` 的值為何？
- **Before**: [0] `40` | [1] `0` | [2*] `10`（陣列整體賦值採「由左到右元素對齊」，`a[0]` 映射到 `b` 的左邊界 `b[3]`！） | [3] 編譯錯誤，索引方向不同不能賦值
- **After**: [0] `40` | [1] `0` | [2*] `10`（陣列整體賦值採「由左到右元素對齊」 | [3] 編譯錯誤，索引方向不同不能賦值

### 13. `sv-cv-62` Q3 (SV)
- **Question**: 能否將一個 32-bit Packed 陣列 `bit [3:0][7:0] p;` 直接用賦值語句 `u = p;` 賦給一個 4 元素 Unpacked 陣列 `bit [7:0] u[4];`？
- **Before**: [0] 完全合法且自動拆成 4 個 Byte | [1] 只有在 `always_comb` 內才合法 | [2*] 不能直接 `u = p;`（Packed 與 Unpacked 陣列型別不相容，須用 Streaming Operator `{>>{p}}` 或 `foreach` 逐元素轉換） | [3] 只在 2-state 時合法
- **After**: [0] 完全合法且自動拆成 4 個 Byte | [1] 只有在 `always_comb` 內才合法 | [2*] 不能直接 `u = p;` | [3] 只在 2-state 時合法

### 14. `sv-cv-62` Q4 (SV)
- **Question**: 對 `logic [7:0] arr [2][4];` 呼叫系統函式 `$unpacked_dimensions(arr)` 與 `$dimensions(arr)`，分別回傳多少？
- **Before**: [0*] `$unpacked_dimensions` 回傳 `2`，`$dimensions` 回傳 `3` | [1] 分別回傳 `1` 與 `2` | [2] 兩者皆回傳 `3` | [3] 兩者皆回傳 `2`
- **After**: [0*] `$unpacked_dimensions` 回傳 `2` | [1] 分別回傳 `1` 與 `2` | [2] 兩者皆回傳 `3` | [3] 兩者皆回傳 `2`

### 15. `sv-cv-62` Q5 (SV)
- **Question**: 在 SystemVerilog 中，對兩個同維度 Unpacked 陣列 `int a[3], b[3];` 執行 `a = b;` 與 `if (a == b)` 是否合法？
- **Before**: [0*] 完全合法！SV 原生支援固定 Unpacked 陣列的整體複製與整體等值比較（無需手寫 `for` 迴圈） | [1] 只有 1-bit 陣列才支援 | [2] 僅 `a = b;` 合法，`a == b` 非法 | [3] 兩者皆非法，必須逐元素寫 `for` 迴圈
- **After**: [0*] 完全合法，SV 原生支援固定 Unpacked 陣列的整體複製與整體等值比較 | [1] 只有 1-bit 陣列才支援 | [2] 僅 `a = b;` 合法，`a == b` 非法 | [3] 兩者皆非法，必須逐元素寫 `for` 迴圈

### 16. `sv-cv-70` Q1 (SV)
- **Question**: 執行 `int k = 3; repeat (k) begin $display("hi"); k = 0; end` 時，螢幕上會印出幾次 `"hi"`？
- **Before**: [0] `0` 次 | [1*] `3` 次（`repeat` 只在進入迴圈時求值一次 `k = 3`，迴圈內把 `k` 歸零不影響剩餘次數） | [2] 無窮多次 | [3] `1` 次
- **After**: [0] `0` 次 | [1*] `3` 次（`repeat` 只在進入迴圈時求值一次 `k = 3` | [2] 無窮多次 | [3] `1` 次

### 17. `sv-cv-70` Q4 (SV)
- **Question**: 在 `repeat (10)` 迴圈內部，能否使用 `break` 提早終止剩餘迭代，或用 `continue` 跳到下一次迭代？
- **Before**: [0] 兩者皆不支援，`repeat` 必須固定跑滿 10 次 | [1*] 兩者皆完全支援！`break` 立刻跳出 `repeat`，`continue` 略過本次剩餘語句並扣除一次剩餘計數進入下一輪 | [2] 只能用 `break`，不能用 `continue` | [3] 必須改用 `disable` 才能跳出 `repeat`
- **After**: [0] 兩者皆不支援，`repeat` 必須固定跑滿 10 次 | [1*] 兩者皆完全支援 | [2] 只能用 `break`，不能用 `continue` | [3] 必須改用 `disable` 才能跳出 `repeat`

### 18. `sv-cv-70` Q5 (SV)
- **Question**: 當 `int n = -5;` 時，執行 `repeat (n) begin ... end` 會發生什麼事？
- **Before**: [0] 執行 5 次 | [1] 把 `-5` 當無號數執行 42 億次 | [2] 編譯期報錯 | [3*] 執行 `0` 次並安靜跳過（因為 `n` 為有號負整數）
- **After**: [0] 執行 5 次 | [1] 把 `-5` 當無號數執行 42 億次 | [2] 編譯期報錯 | [3*] 執行 `0` 次並安靜跳過

### 19. `sv-cv-71` Q4 (SV)
- **Question**: 撰寫硬體狀態輪詢 `while (vif.status_busy) @(posedge vif.clk);` 時，業界標準防呆作法一定會再補上什麼保護條件？
- **Before**: [0] 把 `status_busy` 改為 `bit` | [1] 將 `while` 改成 `forever` | [2] 把 `@(posedge vif.clk)` 刪掉加快輪詢 | [3*] 加上最大超時拍數保護（如 `&& (cycs++ < MAX_TIMEOUT)`）並在超時後報 `$error`/`$fatal`，避免 DUT 死鎖導致整場回歸卡死
- **After**: [0] 把 `status_busy` 改為 `bit` | [1] 將 `while` 改成 `forever` | [2] 把 `@(posedge vif.clk)` 刪掉加快輪詢 | [3*] 加上最大超時拍數保護並在超時後報 `$error`/`$fatal`

### 20. `sv-cv-71` Q5 (SV)
- **Question**: 當需要透過 `while` 迴圈持續等待直到某一筆 `mailbox` 收到停止訊號，若迴圈條件寫成 `while (!stop)`，內部至少要有什麼語句才不會卡死模擬器？
- **Before**: [0] 必須包含 `$display` | [1] 必須包含 `return` | [2*] 必須包含至少一個會讓出執行權或推進時間的阻塞語句（如 `@(posedge clk)`、`#delay` 或 `mbx.get(tr)`） | [3] 必須包含 `continue`
- **After**: [0] 必須包含 `$display` | [1] 必須包含 `return` | [2*] 必須包含至少一個會讓出執行權或推進時間的阻塞語句 | [3] 必須包含 `continue`

### 21. `sv-cv-72` Q1 (SV)
- **Question**: 在 `for (int i = 0; i < 5; i++) begin if (i == 2) continue; $write("%0d ", i); end` 中，執行 `continue` 後是否仍會執行步進式 `i++`？
- **Before**: [0*] 會！`continue` 會跳到 `for` 迴圈的步進式 `i++` 與條件檢查，因此印出 `0 1 3 4`（不會陷入死迴圈） | [1] 會直接跳出整個 `for` 迴圈，只印出 `0 1` | [2] 不會！會跳過 `i++` 造成無窮迴圈 | [3] 在 `for` 迴圈中不允許使用 `continue`
- **After**: [0*] 會，`continue` 會跳到 `for` 迴圈的步進式 `i++` 與條件檢查 | [1] 會直接跳出整個 `for` 迴圈，只印出 `0 1` | [2] 不會！會跳過 `i++` 造成無窮迴圈 | [3] 在 `for` 迴圈中不允許使用 `continue`

### 22. `sv-cv-72` Q2 (SV)
- **Question**: 在 SystemVerilog 的 `case (sel)` 分支中，為何不需要也不應該在每個分支結尾寫 `break;`？
- **Before**: [0*] SV 的 `case` 語句本身只會執行一個匹配分支（不會像 C 語言一樣 fall-through），若在包在迴圈內的 `case` 寫 `break;`，反而會意外跳出**外層迴圈**！ | [1] 在 `case` 內寫 `break` 永遠是編譯錯誤 | [2] SV 的 `case` 必須靠 `break` 才不會 fall-through | [3] SV 的 `case` 會自動把 `break` 當成註解
- **After**: [0*] SV 的 `case` 語句本身只會執行一個匹配分支 | [1] 在 `case` 內寫 `break` 永遠是編譯錯誤 | [2] SV 的 `case` 必須靠 `break` 才不會 fall-through | [3] SV 的 `case` 會自動把 `break` 當成註解

### 23. `sv-cv-72` Q3 (SV)
- **Question**: 在雙層巢狀迴圈中，內層迴圈執行一次 `break;`，其作用範圍為何？
- **Before**: [0] 結束整個 `task` 或 `function` | [1] 終止整個模擬 | [2*] 僅跳出**最內層**迴圈，外層迴圈仍會繼續執行下一次迭代 | [3] 一次跳出所有外層迴圈
- **After**: [0] 結束整個 `task` 或 `function` | [1] 終止整個模擬 | [2*] 僅跳出**最內層**迴圈 | [3] 一次跳出所有外層迴圈

### 24. `sv-cv-72` Q4 (SV)
- **Question**: 如果將 `break;` 寫在一個不屬於任何迴圈的單純 `if (cond) break;` 區塊中，編譯器會如何處理？
- **Before**: [0] 靜默忽略 | [1*] 編譯期會報錯：`break` 與 `continue` 只能出現在迴圈（`for`/`foreach`/`while`/`do-while`/`repeat`/`forever`）內部 | [2] 自動跳出該 `if` 區塊 | [3] 等同於 `return`
- **After**: [0] 靜默忽略 | [1*] 編譯期會報錯：`break` 與 `continue` 只能出現在迴圈內部 | [2] 自動跳出該 `if` 區塊 | [3] 等同於 `return`

### 25. `sv-cv-72` Q5 (SV)
- **Question**: 在 `while (i < 5) begin if (i == 2) continue; i++; end`（初始 `i = 0`）中，潛藏什麼致命問題？
- **Before**: [0] 會在 `i == 2` 時自動跳出 `while` | [1] 會印出 `0 1 3 4` | [2] 編譯器會自動把 `i++` 移到 `continue` 之前 | [3*] 當 `i` 變成 `2` 時，`continue` 跳過了後方的 `i++`，導致 `i` 永遠停在 `2` 形成無窮迴圈！
- **After**: [0] 會在 `i == 2` 時自動跳出 `while` | [1] 會印出 `0 1 3 4` | [2] 編譯器會自動把 `i++` 移到 `continue` 之前 | [3*] 當 `i` 變成 `2` 時

### 26. `sv-cv-73` Q1 (SV)
- **Question**: 在 `unique if (a) y = 1; else if (b) y = 2; else y = 0;`（有最終 `else` 分支）中，當 `a == 0 && b == 0` 時模擬器是否會發出違規警告？
- **Before**: [0*] 不會！最終 `else` 分支本身就是一個兜底匹配分支，因此當 `a==0 && b==0` 時恰好匹配 `else`（但若 `a==1 && b==1` 仍會報多重匹配警告！） | [1] 加上 `else` 會連 `a==1 && b==1` 的多重匹配檢查也一起關閉 | [2] 語法禁止 `unique if` 出現 `else` | [3] 仍會報 0-match 警告
- **After**: [0*] 不會，最終 `else` 分支本身就是一個兜底匹配分支 | [1] 加上 `else` 會連 `a==1 && b==1` 的多重匹配檢查也一起關閉 | [2] 語法禁止 `unique if` 出現 `else` | [3] 仍會報 0-match 警告

### 27. `sv-cv-73` Q2 (SV)
- **Question**: 在 `always_comb` 中使用 `unique if (sel == 2'd0) ... else if (sel == 2'd1) ...`，若 `sel` 在同一模擬時間點從 `2'd0` 經暫態 `2'd3` 瞬間變成 `2'd1`（Zero-delay glitch），IEEE 1800-2009 之後的模擬器如何處理？
- **Before**: [0*] 違規報告延遲至 Observed 區間成熟，若同一時間步內重新求值回到合法狀態，暫態的違規警告會被自動沖刷 (Flush) 不誤報 | [1] 把 `sel` 強制鎖定為 `2'd0` | [2] 立刻報錯無法避免 | [3] 永久關閉該 `unique if` 檢查
- **After**: [0*] 違規報告延遲至 Observed 區間成熟 | [1] 把 `sel` 強制鎖定為 `2'd0` | [2] 立刻報錯無法避免 | [3] 永久關閉該 `unique if` 檢查

### 28. `sv-cv-73` Q3 (SV)
- **Question**: 寫出 `priority if (a) y=1; else if (b) y=2; else y=0;` 與不加 `priority` 的普通 `if (a) y=1; else if (b) y=2; else y=0;` 相比，有什麼實際效果差異？
- **Before**: [0*] 因為已有兜底 `else`，永遠不可能發生 0 匹配，兩者在模擬與合成行為上完全等價（`priority` 的保護作用只在省略 `else` 時才會報警） | [1] 普通 `if-else` 不能用於 `always_comb` | [2] `priority if` 會強制合成出平行無優先權多工器 | [3] `priority if` 會忽略 `else`
- **After**: [0*] 因為已有兜底 `else`，永遠不可能發生 0 匹配 | [1] 普通 `if-else` 不能用於 `always_comb` | [2] `priority if` 會強制合成出平行無優先權多工器 | [3] `priority if` 會忽略 `else`

### 29. `sv-cv-73` Q4 (SV)
- **Question**: 針對 `unique if (a) ... else if (b) ...`，綜合工具 (Synthesis Tool) 看到 `unique` 關鍵字後會採取什麼硬體最佳化策略？
- **Before**: [0] 直接忽略 `unique` 關鍵字 | [1] 強制把電路合成為多級正反器 | [2] 在每個分支插入三態緩衝器 | [3*] 假設各條件彼此互斥且涵蓋完整輸入空間，可省略串聯優先權編碼鏈並化簡成更快速、更小面積的平行解碼/多工器
- **After**: [0] 直接忽略 `unique` 關鍵字 | [1] 強制把電路合成為多級正反器 | [2] 在每個分支插入三態緩衝器 | [3*] 假設各條件彼此互斥且涵蓋完整輸入空間

### 30. `sv-cv-73` Q5 (SV)
- **Question**: 在一個只在 `req_vld == 1` 時才需要二選一互斥執行的邏輯中（平常 `req_vld == 0` 時兩條件皆為假、保持預設值），應選用哪種修飾詞最精準？
- **Before**: [0] `unique if`（會在平常全假時狂噴 0-match 警告） | [1] 不需要任何條件語句 | [2] `priority if`（同樣會在全假時報警，且不檢查重疊） | [3*] `unique0 if`（允許全假不警告，同時仍嚴格抓出兩個條件同時為真的互斥衝突！）
- **After**: [0] `unique if`（會在平常全假時狂噴 0-match 警告） | [1] 不需要任何條件語句 | [2] `priority if`（同樣會在全假時報警，且不檢查重疊） | [3*] `unique0 if`

### 31. `sv-cv-74` Q1 (SV)
- **Question**: 為何現代 RTL/DV 規範嚴格禁止使用 `casex`，而推薦改用 `case (expr) inside`？
- **Before**: [0*] `casex` 會把**選擇訊號 `expr` 自身含有的未知態 `X`** 當成萬用字元而隨便命中第一個分支（掩蓋致命 X-propagation）；`case inside` 只將右側分支樣式中的 `?`/`z`/`x` 視為 Don't-Care | [1] `case inside` 不能使用 `default` 分支 | [2] `casex` 已經無法在 SystemVerilog 中編譯 | [3] `casex` 只能比對 1-bit 訊號
- **After**: [0*] `casex` 會把**選擇訊號 `expr` 自身含有的未知態 `X`** 當成萬用字元而隨便命中第一個分支 | [1] `case inside` 不能使用 `default` 分支 | [2] `casex` 已經無法在 SystemVerilog 中編譯 | [3] `casex` 只能比對 1-bit 訊號

### 32. `sv-cv-74` Q2 (SV)
- **Question**: 在 `unique case (sel) 2'b00: y=1; 2'b01: y=2; 2'b00: y=3; endcase`（刻意出現重複項目 `2'b00`）中，當 `sel == 2'b00` 時會發生什麼？
- **Before**: [0] 所有情況都不會報警 | [1] 同時執行兩個分支 | [2] 執行最後出現的分支 `y = 3` 且不報警 | [3*] 模擬器發出 `unique case` 多重匹配違規警告，並執行最先出現的分支 `y = 1`
- **After**: [0] 所有情況都不會報警 | [1] 同時執行兩個分支 | [2] 執行最後出現的分支 `y = 3` 且不報警 | [3*] 模擬器發出 `unique case` 多重匹配違規警告

### 33. `sv-cv-74` Q3 (SV)
- **Question**: 在 `case (val) inside` 中，除了 `?` 通配符之外，分支項目還原生支援什麼傳統 `case` 做不到的語法？
- **Before**: [0*] 數值範圍區間（例如 `[8'h10 : 8'h1F]: ...`） | [1] 浮點數比較 | [2] 直接寫 `fork...join` 作為比對條件 | [3] 正規表示式比對字串
- **After**: [0*] 數值範圍區間 | [1] 浮點數比較 | [2] 直接寫 `fork...join` 作為比對條件 | [3] 正規表示式比對字串

### 34. `sv-cv-74` Q4 (SV)
- **Question**: 若撰寫 `priority case (sel) 2'b00: y=1; 2'b01: y=2; endcase`（無 `default`），當 `sel == 2'b11` 時結果為何？
- **Before**: [0] 執行 `2'b00` 分支 | [1] 自動把 `y` 設為 `0` | [2] 正常通過無警告 | [3*] 觸發 `priority case` 的 0-match 違規警告，且 `y` 保持舊值（若在 `always_comb` 內會進一步推斷出 Latch！）
- **After**: [0] 執行 `2'b00` 分支 | [1] 自動把 `y` 設為 `0` | [2] 正常通過無警告 | [3*] 觸發 `priority case` 的 0-match 違規警告

### 35. `sv-cv-74` Q5 (SV)
- **Question**: 標準的 `case (sel)`（非 `casez`/`casex`/`case inside`）在比對 `sel` 與各分支項目時，採用的是 `==` 還是 `===`（Case Equality）？
- **Before**: [0] 自動把 `X`/`Z` 轉成 `0` 再比對 | [1] 採用 `==`，遇到 `X` 會產生未知結果 | [2] 只比對最低位元 | [3*] 嚴格 4-state 逐位元比對 `===`（因此甚至可以寫出 `2'bxx:` 分支專門捕捉 `X` 態！）
- **After**: [0] 自動把 `X`/`Z` 轉成 `0` 再比對 | [1] 採用 `==`，遇到 `X` 會產生未知結果 | [2] 只比對最低位元 | [3*] 嚴格 4-state 逐位元比對 `===`

### 36. `sv-cv-77` Q1 (SV)
- **Question**: 執行 `Packet arr[] = new[5]; arr[0].count = 10;` 時會發生什麼錯誤？
- **Before**: [0*] 執行期發生 Null Object Access 錯誤：`new[5]` 只配置了 5 個值為 `null` 的 Handle 槽位，尚未對 `arr[0]` 呼叫 `arr[0] = new();` | [1] 只會印出警告並自動配置 | [2] 完全正確，`new[5]` 會自動為 5 個元素呼叫預設建構子 | [3] 編譯期語法錯誤
- **After**: [0*] 執行期發生 Null Object Access 錯誤：`new[5]` 只配置了 5 個值為 `null` 的 Handle 槽位 | [1] 只會印出警告並自動配置 | [2] 完全正確，`new[5]` 會自動為 5 個元素呼叫預設建構子 | [3] 編譯期語法錯誤

### 37. `sv-cv-77` Q2 (SV)
- **Question**: 若 `Packet p1 = new(); Packet p2 = p1; p1 = null;`，此時原本 `new()` 出來的 `Packet` 物件會立刻被垃圾回收 (GC) 嗎？
- **Before**: [0*] 不會！因為 `p2` 仍然指向該物件實體，直到 `p2` 也改指其他地方或設為 `null` 才會被回收 | [1] 會，`p1` 是原始建立者，設為 `null` 物件立刻銷毀 | [2] SystemVerilog 沒有垃圾回收機制 | [3] 會把 `p2` 也連帶變成 `null`
- **After**: [0*] 不會，因為 `p2` 仍然指向該物件實體 | [1] 會，`p1` 是原始建立者，設為 `null` 物件立刻銷毀 | [2] SystemVerilog 沒有垃圾回收機制 | [3] 會把 `p2` 也連帶變成 `null`

### 38. `sv-cv-77` Q3 (SV)
- **Question**: 宣告 `Packet p1 = new(); Packet p2 = new();` 且兩者內部欄位數值完全相同（`p1.addr == p2.addr`），請問比較運算 `if (p1 == p2)` 的結果為何？
- **Before**: [0] `1`（True，因為欄位值相等） | [1] `1'bx` | [2*] `0`（False！對兩個類別 Handle 使用 `==` 比較的是「是否指向同一個物件實體」，而非比較內部欄位值！） | [3] 編譯期報錯，Handle 不能用 `==` 比較
- **After**: [0] `1`（True，因為欄位值相等） | [1] `1'bx` | [2*] `0`（False | [3] 編譯期報錯，Handle 不能用 `==` 比較

### 39. `sv-cv-77` Q4 (SV)
- **Question**: 若將一個類別的某個成員變數宣告為 `static int total = 42;`，宣告一個尚未 `new()` 的 Handle `Packet p = null;`，在部分模擬器中讀取 `p.total` 會發生什麼？
- **Before**: [0*] 依 IEEE 1800，透過 `null` Handle 存取 **`static` 成員**實際上是合法的（因 `static` 成員與物件實體無關），但最佳實踐仍應寫成 `Packet::total` 避免誤導 | [1] 編譯期報錯 | [2] 必然觸發 Null Pointer Crash | [3] 必然回傳 `0`
- **After**: [0*] 依 IEEE 1800 | [1] 編譯期報錯 | [2] 必然觸發 Null Pointer Crash | [3] 必然回傳 `0`

### 40. `sv-cv-77` Q5 (SV)
- **Question**: 如果在驗證平台中建立了一個 `Packet q[$];` 紀錄過去發出的所有封包，測試跑了 500 萬筆卻從未從 `q` 彈出舊封包，會造成什麼現象？
- **Before**: [0] 模擬器會自動把舊物件壓縮到硬碟 | [1] GC 會在記憶體快滿時自動把 `q` 清空 | [2] Queue 最多只能存 1024 個 Handle | [3*] 雖然 SV 有自動 GC，但因為 `q` 持續持有這 500 萬個 Handle 參照，GC 無法回收它們，將造成嚴重的「邏輯記憶體洩漏 (Memory Leak)」直到 OOM 崩潰
- **After**: [0] 模擬器會自動把舊物件壓縮到硬碟 | [1] GC 會在記憶體快滿時自動把 `q` 清空 | [2] Queue 最多只能存 1024 個 Handle | [3*] 雖然 SV 有自動 GC

### 41. `sv-cv-78` Q1 (SV)
- **Question**: 下列哪一種建構子宣告在 IEEE 1800 SystemVerilog 中會導致編譯錯誤？
- **Before**: [0] `local function new();` | [1*] `function void new();`（建構子不可宣告任何回傳型別，包含 `void`！） | [2] `protected function new();` | [3] `function new(int a = 0);`
- **After**: [0] `local function new();` | [1*] `function void new();` | [2] `protected function new();` | [3] `function new(int a = 0);`

### 42. `sv-cv-78` Q2 (SV)
- **Question**: 若父類宣告了 `class Base; function new(int id); ... endclass`（參數 `id` **沒有**預設值），而子類 `class Sub extends Base;` 完全沒有寫 `function new()` 或寫了 `function new()` 但沒寫 `super.new(...)`，會發生什麼？
- **Before**: [0] 只在執行期報錯 | [1] 跳過父類建構子不執行 | [2*] 編譯期會報錯：編譯器隱式插入的 `super.new()` 不帶引數，無法滿足父類的必填參數 `int id` | [3] 自動傳入 `0` 給父類的 `id`
- **After**: [0] 只在執行期報錯 | [1] 跳過父類建構子不執行 | [2*] 編譯期會報錯：編譯器隱式插入的 `super.new()` 不帶引數 | [3] 自動傳入 `0` 給父類的 `id`

### 43. `sv-cv-78` Q3 (SV)
- **Question**: 如何防止驗證團隊成員不小心建立多個全域設定物件，強制全平台只能透過 `GlobalCfg::get()` 共享唯一實例（Singleton 模式）？
- **Before**: [0*] 將建構子宣告為 `local function new();`，搭配 `local static GlobalCfg inst;` 與 `static function GlobalCfg get();` | [1] 把 `new()` 宣告為 `static function new()` | [2] 把類別宣告為 `virtual class` | [3] 在 `new()` 裡面寫 `disable fork`
- **After**: [0*] 將建構子宣告為 `local function new();` | [1] 把 `new()` 宣告為 `static function new()` | [2] 把類別宣告為 `virtual class` | [3] 在 `new()` 裡面寫 `disable fork`

### 44. `sv-cv-78` Q5 (SV)
- **Question**: 假設某類別宣告了 `function new();` 並呼叫了另一個 `virtual function void init();`，在父類建構子裡呼叫 `virtual` 方法會有什麼潛在風險？
- **Before**: [0*] 執行父類 `new()` 時，子類的屬性與建構子尚未初始化完成，若動態派發進入子類覆寫的 `init()` 可能讀到未初始化的子類欄位！ | [1] 會造成堆疊溢位 | [2] `virtual` 方法在建構子裡一定會跳過不執行 | [3] 編譯器完全禁止在 `new()` 裡呼叫任何函式
- **After**: [0*] 執行父類 `new()` 時 | [1] 會造成堆疊溢位 | [2] `virtual` 方法在建構子裡一定會跳過不執行 | [3] 編譯器完全禁止在 `new()` 裡呼叫任何函式

### 45. `sv-cv-79` Q1 (SV)
- **Question**: 若父類 `BaseReq` 有 `constraint c_addr { addr < 16; }`，子類 `ExtReq extends BaseReq` 宣告了**同名** `constraint c_addr { addr > 100; }`，呼叫 `ext.randomize()` 會發生什麼？
- **Before**: [0] 編譯期報錯，禁止子類使用同名約束 | [1] 發生約束衝突 (UNSAT)，`randomize()` 回傳 `0` | [2] 隨機選用父類或子類其中之一 | [3*] 成功！子類同名約束會直接**覆寫 (Override)** 父類的 `c_addr`，故 `addr > 100` 生效且無衝突
- **After**: [0] 編譯期報錯，禁止子類使用同名約束 | [1] 發生約束衝突 (UNSAT)，`randomize()` 回傳 `0` | [2] 隨機選用父類或子類其中之一 | [3*] 成功，子類同名約束會直接**覆寫 (Override)** 父類的 `c_addr`

### 46. `sv-cv-79` Q2 (SV)
- **Question**: 在子類中宣告了一個與父類同名的變數 `int tag = 99;`（父類原本是 `int tag = 10;`）。若 `BaseReq b = ext_h;`，讀取 `b.tag` 的結果為何？
- **Before**: [0*] `10`（資料屬性**沒有多型**，永遠依照 Handle 的宣告型別解析；在子類內部可用 `super.tag` 存取被遮蔽的父類變數） | [1] `0` | [2] 編譯期報錯，子類不可宣告與父類同名變數 | [3] `99`
- **After**: [0*] `10`（資料屬性**沒有多型** | [1] `0` | [2] 編譯期報錯，子類不可宣告與父類同名變數 | [3] `99`

### 47. `sv-cv-79` Q3 (SV)
- **Question**: 若在父類 `BaseReq` 中宣告 `local int secret = 7;`，子類 `ExtReq extends BaseReq` 內部可以直接存取 `secret` 或 `super.secret` 嗎？
- **Before**: [0] 只有在建構子裡可以存取 | [1] 可以直接用 `secret` 存取 | [2*] 皆不可行：`local` 成員對子類也是完全不可見的（需讓子類存取請宣告為 `protected`） | [3] 可以用 `super.secret` 存取
- **After**: [0] 只有在建構子裡可以存取 | [1] 可以直接用 `secret` 存取 | [2*] 皆不可行：`local` 成員對子類也是完全不可見的 | [3] 可以用 `super.secret` 存取

### 48. `sv-cv-79` Q4 (SV)
- **Question**: 關於 SystemVerilog 類別的繼承規則，下列哪一種寫法是合法的？
- **Before**: [0] 繼承 `struct`：`class C extends my_struct_t;` | [1*] 多層單一繼承：`class C extends B; ...`（其中 `B extends A`） | [2] 多重類別繼承：`class C extends A, B;` | [3] 循環繼承：`class A extends B; class B extends A;`
- **After**: [0] 繼承 `struct`：`class C extends my_struct_t;` | [1*] 多層單一繼承：`class C extends B; ...` | [2] 多重類別繼承：`class C extends A, B;` | [3] 循環繼承：`class A extends B; class B extends A;`

### 49. `sv-cv-79` Q5 (SV)
- **Question**: 若想阻止某個父類方法或整個類別被覆寫，或明確設計給子類擴充，在 SystemVerilog 中以下哪項說法正確？
- **Before**: [0] SV 提供 `final class` 關鍵字阻止任何繼承 | [1] 父類的所有方法預設皆為 `virtual` | [2*] 在父類寫 `virtual` 代表允許子類進行多型覆寫；若要強制每個非抽象子類都必須實作，則放在 `virtual class` 中宣告為 `pure virtual` | [3] 非 `virtual` 方法無法在子類中宣告同名方法
- **After**: [0] SV 提供 `final class` 關鍵字阻止任何繼承 | [1] 父類的所有方法預設皆為 `virtual` | [2*] 在父類寫 `virtual` 代表允許子類進行多型覆寫 | [3] 非 `virtual` 方法無法在子類中宣告同名方法

### 50. `sv-cv-80` Q1 (SV)
- **Question**: 在三層繼承鏈 `A -> B -> C` 中，`A` 的 `display()` 未標 `virtual`，`B` 將 `display()` 標註為 `virtual`，`C` 覆寫了 `display()`。當執行 `A a_h = c_obj; B b_h = c_obj;` 時，分別呼叫 `a_h.display()` 與 `b_h.display()` 會執行哪個版本？
- **Before**: [0] 編譯報錯，`B` 不能將父類非 virtual 方法改成 `virtual` | [1] 兩者都執行 `A::display()` | [2*] `a_h.display()` 執行 `A::display()`（因為在 `A` 層級非 virtual）；`b_h.display()` 執行 `C::display()`（從 `B` 層級起才啟用多型！） | [3] 兩者都執行 `C::display()`
- **After**: [0] 編譯報錯，`B` 不能將父類非 virtual 方法改成 `virtual` | [1] 兩者都執行 `A::display()` | [2*] `a_h.display()` 執行 `A::display()` | [3] 兩者都執行 `C::display()`

### 51. `sv-cv-80` Q2 (SV)
- **Question**: 為何在驗證平台中常把 `BaseFrame` 的方法設計成多型 `virtual`，而不是寫一大堆 `if (pkt.type == ETH) ... else if (pkt.type == AXI) ...`？
- **Before**: [0*] 符合開放封閉原則：新增協定子類時無需翻遍全專案修改所有 `if-else`/`case` 分支，大幅降低耦合與遺漏風險 | [1] `if-else` 無法處理超過 3 種封包 | [2] 因為 SystemVerilog 不允許在 `class` 內寫 `if-else` | [3] 多型能自動把程式碼合成為硬體
- **After**: [0*] 符合開放封閉原則：新增協定子類時無需翻遍全專案修改所有 `if-else`/`case` 分支 | [1] `if-else` 無法處理超過 3 種封包 | [2] 因為 SystemVerilog 不允許在 `class` 內寫 `if-else` | [3] 多型能自動把程式碼合成為硬體

### 52. `sv-cv-80` Q3 (SV)
- **Question**: 在 `class Base; virtual function Base clone(); ... endclass` 與 `class Child extends Base; virtual function Child clone(); ... endclass` 中，子類把回傳型別從 `Base` 縮小成衍生子類 `Child` 是否合法？
- **Before**: [0] 編譯錯誤，回傳型別必須與父類 100% 字面相同 | [1] 會自動失去 `virtual` 特性 | [2*] 合法！IEEE 1800 支援 Covariant Return Type（共變回傳型別），允許覆寫方法回傳父類回傳型別的衍生子類 | [3] 只有 `interface class` 才支援
- **After**: [0] 編譯錯誤，回傳型別必須與父類 100% 字面相同 | [1] 會自動失去 `virtual` 特性 | [2*] 合法，IEEE 1800 支援 Covariant Return Type | [3] 只有 `interface class` 才支援

### 53. `sv-cv-80` Q4 (SV)
- **Question**: 若 `Base b_h = new Child();`（`Child` 有新增方法 `void extra()`，但 `Base` 沒有宣告 `extra()`），直接呼叫 `b_h.extra();` 會發生什麼？
- **Before**: [0] 執行期自動多型找到 `Child::extra()` | [1] 只要把 `extra()` 標 `virtual` 就能透過 `b_h` 呼叫 | [2*] 編譯期會報錯：編譯器只看 `b_h` 的靜態型別 `Base`，`Base` 沒有 `extra()`（必須先 `$cast(c_h, b_h)` 轉回 `Child` 才能呼叫） | [3] 靜默忽略不執行
- **After**: [0] 執行期自動多型找到 `Child::extra()` | [1] 只要把 `extra()` 標 `virtual` 就能透過 `b_h` 呼叫 | [2*] 編譯期會報錯：編譯器只看 `b_h` 的靜態型別 `Base` | [3] 靜默忽略不執行

### 54. `sv-cv-81` Q1 (SV)
- **Question**: 若 `BaseOp` 宣告 `virtual function void run(int m = 1);`，`SubOp extends BaseOp` 覆寫為 `virtual function void run(int m = 99);`。當 `BaseOp b = new SubOp();` 呼叫 `b.run();`（不傳實參）時，螢幕印出什麼？
- **Before**: [0] 執行 `BaseOp::run`，`m = 1` | [1*] 執行 `SubOp::run`，但傳入的 `m` 是父類的預設值 `1`！（方法體動態綁定、預設引數靜態綁定） | [2] 編譯期報錯禁止更改預設引數 | [3] 執行 `SubOp::run`，`m = 99`
- **After**: [0] 執行 `BaseOp::run`，`m = 1` | [1*] 執行 `SubOp::run` | [2] 編譯期報錯禁止更改預設引數 | [3] 執行 `SubOp::run`，`m = 99`

### 55. `sv-cv-81` Q2 (SV)
- **Question**: 覆寫父類 `virtual function void foo(int a, bit b);` 時，若子類寫成 `virtual function void foo(int x, bit y);`（僅改了參數名稱，型別與順序相同），會發生什麼？
- **Before**: [0] 僅發出輕微警告 | [1] 會變成函式重載 (Overloading) 同時存在兩個版本 | [2] 完全合法，參數名稱無所謂 | [3*] 編譯期會報錯：IEEE 1800 規定覆寫 `virtual` 方法時，連形式參數的名稱也必須與父類完全一致（因 SV 支援按名稱傳參 `.a(1), .b(0)`）
- **After**: [0] 僅發出輕微警告 | [1] 會變成函式重載 (Overloading) 同時存在兩個版本 | [2] 完全合法，參數名稱無所謂 | [3*] 編譯期會報錯：IEEE 1800 規定覆寫 `virtual` 方法時

### 56. `sv-cv-81` Q3 (SV)
- **Question**: 在 SystemVerilog 中，同一個類別內部（或父子類之間）是否支援像 C++ 一樣的「同名但參數個數不同」之函式重載 (Function Overloading)？
- **Before**: [0] 只有建構子 `new()` 支援重載 | [1] 只有 `static function` 支援重載 | [2*] 不支援！SystemVerilog 沒有 C++ 式的函式重載，只能靠「預設參數值」或不同方法名稱達成類似彈性 | [3] 完全支援任意參數重載
- **After**: [0] 只有建構子 `new()` 支援重載 | [1] 只有 `static function` 支援重載 | [2*] 不支援，SystemVerilog 沒有 C++ 式的函式重載 | [3] 完全支援任意參數重載

### 57. `sv-cv-81` Q4 (SV)
- **Question**: 若父類 `A` 宣告了 `virtual function void go();`，子類 `B extends A` 寫成 `function void go();`（漏寫 `virtual`），孫類 `C extends B` 又覆寫 `go()`。請問透過 `B b_h = new C();` 呼叫 `b_h.go();` 會呼叫誰？
- **Before**: [0] 編譯期報錯 | [1] `A::go()` | [2] `B::go()`，因為 `B` 沒寫 `virtual` 把虛擬性切斷了 | [3*] `C::go()`！一旦祖先類別 `A` 宣告了 `virtual`，所有後代子類的 `go()` 自動永久具備 `virtual` 屬性
- **After**: [0] 編譯期報錯 | [1] `A::go()` | [2] `B::go()`，因為 `B` 沒寫 `virtual` 把虛擬性切斷了 | [3*] `C::go()`，一旦祖先類別 `A` 宣告了 `virtual`

### 58. `sv-cv-82` Q1 (SV)
- **Question**: 在三層繼承 `A -> B -> C` 中，如果在 `C` 類別的方法裡寫 `super.super.display();` 想直接跳過 `B` 呼叫 `A::display()`，會發生什麼事？
- **Before**: [0*] 編譯期語法錯誤：SystemVerilog 僅允許單層 `super.` 存取直接父類，禁止 `super.super.` 鏈式存取 | [1] 只在執行期報錯 | [2] 成功跳過 `B` 執行 `A::display()` | [3] 執行 `B::display()` 兩次
- **After**: [0*] 編譯期語法錯誤：SystemVerilog 僅允許單層 `super.` 存取直接父類 | [1] 只在執行期報錯 | [2] 成功跳過 `B` 執行 `A::display()` | [3] 執行 `B::display()` 兩次

### 59. `sv-cv-82` Q2 (SV)
- **Question**: 假設父類 `Parent` 宣告了 `virtual function void f();`，而子類 `Child` 沒有覆寫 `f()`。在 `Child` 內部呼叫 `super.f()` 是否合法？
- **Before**: [0*] 合法！即使子類未覆寫，`super.f()` 仍會沿繼承鏈找到最接近的祖先實作 `Parent::f()` 並執行 | [1] 編譯報錯，只有被覆寫的方法才能用 `super.` 呼叫 | [2] 會造成無窮遞迴 | [3] 只在 `new()` 裡合法
- **After**: [0*] 合法，即使子類未覆寫 | [1] 編譯報錯，只有被覆寫的方法才能用 `super.` 呼叫 | [2] 會造成無窮遞迴 | [3] 只在 `new()` 裡合法

### 60. `sv-cv-82` Q3 (SV)
- **Question**: 在子類建構子 `function new(int x);` 中，寫成 `int tmp = x + 1; super.new(tmp);` 會發生什麼？
- **Before**: [0] 完全合法 | [1*] 編譯期會報錯：IEEE 1800 規定顯式 `super.new(...)` 必須是子類建構子的第一條語句（但變數計算可以直接寫在參數裡：`super.new(x + 1);`） | [2] 只在 `automatic` 模式下報錯 | [3] 會先跑 `super.new(0)` 再跑 `super.new(tmp)`
- **After**: [0] 完全合法 | [1*] 編譯期會報錯：IEEE 1800 規定顯式 `super.new(...)` 必須是子類建構子的第一條語句 | [2] 只在 `automatic` 模式下報錯 | [3] 會先跑 `super.new(0)` 再跑 `super.new(tmp)`

### 61. `sv-cv-82` Q4 (SV)
- **Question**: 能否在子類的 `static function` 內部使用 `super.some_var` 來存取父類的非靜態成員？
- **Before**: [0] 只要 `some_var` 是 `protected` 就可以 | [1] 可以，`super` 不需要 `this` | [2] 只有 `static task` 可以 | [3*] 不能！`static` 方法沒有物件實體 (`this`)，自然也不存在對應的父類實體 `super`（存取父類靜態成員應寫 `Parent::static_var`）
- **After**: [0] 只要 `some_var` 是 `protected` 就可以 | [1] 可以，`super` 不需要 `this` | [2] 只有 `static task` 可以 | [3*] 不能，`static` 方法沒有物件實體 (`this`)

### 62. `sv-cv-83` Q1 (SV)
- **Question**: 在 `class Box; int x; function new(int x); x = x; endfunction endclass` 中（漏寫 `this.`），執行 `Box b = new(42);` 後，`b.x` 的數值為何？
- **Before**: [0*] `0`（`x = x` 只是把區域參數 `x` 賦值給自己，類別屬性 `this.x` 完全沒被賦值而維持預設值 `0`！） | [1] 編譯期一定報錯 | [2] `32'hx` | [3] `42`
- **After**: [0*] `0`（`x = x` 只是把區域參數 `x` 賦值給自己 | [1] 編譯期一定報錯 | [2] `32'hx` | [3] `42`

### 63. `sv-cv-83` Q2 (SV)
- **Question**: 在類別的非靜態方法內，嘗試撰寫 `this = other_obj;`（企圖改變 `this` 指向另一個物件）會發生什麼？
- **Before**: [0] 等同執行淺複製 `new other_obj` | [1*] 編譯期會報錯：`this` 是唯讀的常數 Handle，不可出現在賦值運算子左側 | [2] 成功把呼叫端的變數改成指向 `other_obj` | [3] 只在執行期警告
- **After**: [0] 等同執行淺複製 `new other_obj` | [1*] 編譯期會報錯：`this` 是唯讀的常數 Handle | [2] 成功把呼叫端的變數改成指向 `other_obj` | [3] 只在執行期警告

### 64. `sv-cv-83` Q3 (SV)
- **Question**: 在 `static function void reset_all(); this.cnt = 0; endfunction` 中，編譯器為何會報錯？
- **Before**: [0] `static function` 不能回傳 `void` | [1] 應該改寫成 `super.cnt = 0;` | [2*] `static` 方法屬於類別本身而非特定物件實例，內部完全不存在 `this` 指標 | [3] `cnt` 不能設為 `0`
- **After**: [0] `static function` 不能回傳 `void` | [1] 應該改寫成 `super.cnt = 0;` | [2*] `static` 方法屬於類別本身而非特定物件實例 | [3] `cnt` 不能設為 `0`

### 65. `sv-cv-83` Q4 (SV)
- **Question**: 在 UVM 元件的 `build_phase` 中常見 `drv = my_driver::type_id::create("drv", this);`，第二個引數傳入 `this` 的目的為何？
- **Before**: [0] 設定 `drv` 的隨機種子 | [1] 將 `my_agent` 複製一份給 `drv` | [2] 語法填充物，沒有實際意義 | [3*] 將當前元件實例（例如 `my_agent`）設為新建 `drv` 的父節點 (`m_parent`)，藉此建立 UVM 樹狀階層路徑
- **After**: [0] 設定 `drv` 的隨機種子 | [1] 將 `my_agent` 複製一份給 `drv` | [2] 語法填充物，沒有實際意義 | [3*] 將當前元件實例設為新建 `drv` 的父節點 (`m_parent`)

### 66. `sv-cv-83` Q5 (SV)
- **Question**: 透過讓類別的 Setter 方法 `return this;`，呼叫端就能寫出 `p.set_addr(16).set_len(4);`，這種設計慣例稱為什麼？
- **Before**: [0*] Method Chaining / Fluent Interface（鏈式呼叫 / 流暢介面） | [1] Singleton Pattern | [2] Abstract Factory | [3] Shallow Copy
- **After**: [0*] Method Chaining / Fluent Interface | [1] Singleton Pattern | [2] Abstract Factory | [3] Shallow Copy

### 67. `sv-cv-84` Q1 (SV)
- **Question**: 在 `class Packet #(int W = 8); bit [W-1:0] data; endclass` 中，若執行 `Packet #(8) p8 = new(); Packet #(16) p16 = new(); p16 = p8;`，編譯器會如何反應？
- **Before**: [0*] 編譯期會報錯：不同參數特化出的類別彼此完全無繼承關係，不可互相賦值（也無法透過 `$cast` 強轉） | [1] 自動把 8-bit 擴展成 16-bit | [2] 透過 `$cast(p16, p8)` 即可合法轉型 | [3] 只在執行期報錯
- **After**: [0*] 編譯期會報錯：不同參數特化出的類別彼此完全無繼承關係，不可互相賦值 | [1] 自動把 8-bit 擴展成 16-bit | [2] 透過 `$cast(p16, p8)` 即可合法轉型 | [3] 只在執行期報錯

### 68. `sv-cv-84` Q2 (SV)
- **Question**: 當參數化類別中出現一個**類別型別參數** `class Wrapper #(type T = BasePkt);`，在 `Wrapper` 內部甚至可以直接寫 `class ExtWrap #(type T = BasePkt) extends T;`（繼承型別參數 `T`！）嗎？
- **Before**: [0] 絕對禁止，`extends` 後方只能寫具體類別名 | [1] 只有當 `T` 是 `int` 時才能繼承 | [2] 必須改用 `implements T` | [3*] 可以！這稱作 Mixin / Parameterized Inheritance（參數化繼承），UVM 的許多底層模板都善用此技巧動態混入基底功能！
- **After**: [0] 絕對禁止，`extends` 後方只能寫具體類別名 | [1] 只有當 `T` 是 `int` 時才能繼承 | [2] 必須改用 `implements T` | [3*] 可以，這稱作 Mixin / Parameterized Inheritance

### 69. `sv-cv-84` Q3 (SV)
- **Question**: 對於 `class C #(type T = int, int N = 4);`，下列哪一種宣告能正確「只覆寫 `N` 為 `16`，而讓 `T` 保持預設 `int`」？
- **Before**: [0] `C #(, 16) obj = new();` | [1] `C #(default, 16) obj = new();` | [2*] `C #(.N(16)) obj = new();`（具名參數覆寫！） | [3] `C #(16) obj = new();`
- **After**: [0] `C #(, 16) obj = new();` | [1] `C #(default, 16) obj = new();` | [2*] `C #(.N(16)) obj = new();` | [3] `C #(16) obj = new();`

### 70. `sv-cv-84` Q4 (SV)
- **Question**: 在 `class Stack #(type T = int);` 外部使用 `extern` 定義成員方法 `push` 時，作用域前綴必須怎麼寫？
- **Before**: [0] `function bit Stack #()::push(T item);` | [1*] `function bit Stack #(T)::push(T item);`（必須帶上 `#(T)` 參數列表！） | [2] 參數化類別不支援 `extern` 方法定義 | [3] `function bit Stack::push(T item);`
- **After**: [0] `function bit Stack #()::push(T item);` | [1*] `function bit Stack #(T)::push(T item);` | [2] 參數化類別不支援 `extern` 方法定義 | [3] `function bit Stack::push(T item);`

### 71. `sv-cv-84` Q5 (SV)
- **Question**: 若宣告 `Stack s_default = new();`（完全不寫 `#(...)`），與 `Stack #() s_empty = new();` 兩者有何區別？
- **Before**: [0] `Stack s_default` 會編譯報錯 | [1] 兩者是不同的特化型別 | [2*] 在變數宣告時省略 `#()` 會套用預設特化（等同 `Stack #()`）；但使用 `::` 存取靜態成員時，IEEE 1800 要求必須寫 `Stack #()::member` 不能省略 `#()` | [3] `Stack #()` 會把所有參數清成 0
- **After**: [0] `Stack s_default` 會編譯報錯 | [1] 兩者是不同的特化型別 | [2*] 在變數宣告時省略 `#()` 會套用預設特化 | [3] `Stack #()` 會把所有參數清成 0

### 72. `sv-cv-86` Q1 (SV)
- **Question**: 已知 `OuterPkt` 內含 `bit [31:0] addr;` 與子物件 `SubHdr hdr;`。若執行 `p1 = new(32'h10, 8'h1); p2 = new p1; p2.addr = 32'h20; p2.hdr.id = 8'h9;`，請問此時 `p1.addr` 與 `p1.hdr.id` 分別為何？
- **Before**: [0] `p1.addr = 32'h10`，`p1.hdr.id = 8'h1` | [1] `p1.addr = 32'h20`，`p1.hdr.id = 8'h1` | [2] `p1.addr = 32'h20`，`p1.hdr.id = 8'h9` | [3*] `p1.addr = 32'h10`（未變），`p1.hdr.id = 8'h9`（因淺複製共用 `hdr` 而被連帶改動！）
- **After**: [0] `p1.addr = 32'h10`，`p1.hdr.id = 8'h1` | [1] `p1.addr = 32'h20`，`p1.hdr.id = 8'h1` | [2] `p1.addr = 32'h20`，`p1.hdr.id = 8'h9` | [3*] `p1.addr = 32'h10`（未變）

### 73. `sv-cv-86` Q2 (SV)
- **Question**: 比較 `copy(rhs)` 與 `clone()` 兩個常見物件複製方法的分工差異，何者正確？
- **Before**: [0] `clone()` 只做淺複製，`copy()` 才做深複製 | [1] `copy()` 不可覆寫，`clone()` 可覆寫 | [2*] `copy(rhs)` 將來源內容複製進「已存在的 `this` 物件」；`clone()` 則負責「先 `new()` 建立新物件，再呼叫 `copy(this)`」並回傳新物件 Handle | [3] 兩者完全同義，皆會新建物件
- **After**: [0] `clone()` 只做淺複製，`copy()` 才做深複製 | [1] `copy()` 不可覆寫，`clone()` 可覆寫 | [2*] `copy(rhs)` 將來源內容複製進「已存在的 `this` 物件」 | [3] 兩者完全同義，皆會新建物件

### 74. `sv-cv-86` Q3 (SV)
- **Question**: 若 `OuterPkt p1 = null;`，接著執行 `OuterPkt p2 = new p1;`，會發生什麼事？
- **Before**: [0] 成功建立一個全新預設 `OuterPkt` 物件 | [1*] 執行期發生 Null Object Access 錯誤（不能從 `null` 進行淺複製） | [2] 編譯期報錯 | [3] `p2` 被設為 `null` 且不報錯
- **After**: [0] 成功建立一個全新預設 `OuterPkt` 物件 | [1*] 執行期發生 Null Object Access 錯誤 | [2] 編譯期報錯 | [3] `p2` 被設為 `null` 且不報錯

### 75. `sv-cv-86` Q4 (SV)
- **Question**: 如果 `OuterPkt` 內有一個 `SubHdr hdr_q[$];`（存放子物件 Handle 的 Queue），進行 Deep Copy 時寫成 `c.hdr_q = this.hdr_q;` 就夠了嗎？
- **Before**: [0*] 不夠！`c.hdr_q = this.hdr_q;` 雖複製了 Queue 本身，但 Queue 裡的每個元素仍是「指向同一批 `SubHdr` 的 Handle」，必須用 `foreach` 逐一 `clone()` 推入 `c.hdr_q`！ | [1] 只要改用 Dynamic Array 就會自動深複製物件 | [2] 夠了，Queue 賦值會自動遞迴深複製每個物件 | [3] 編譯期會報錯禁止複製物件 Queue
- **After**: [0*] 不夠，`c.hdr_q = this.hdr_q;` 雖複製了 Queue 本身 | [1] 只要改用 Dynamic Array 就會自動深複製物件 | [2] 夠了，Queue 賦值會自動遞迴深複製每個物件 | [3] 編譯期會報錯禁止複製物件 Queue

### 76. `sv-cv-86` Q5 (SV)
- **Question**: 在撰寫 `copy(OuterPkt rhs)` 時，若來源 `rhs.hdr` 剛好為 `null`（可選子物件不存在），深複製應如何安全處理？
- **Before**: [0] 直接跳過整個 `copy()` | [1*] 先判斷 `if (rhs.hdr != null)` 才配置並複製 `this.hdr.copy(rhs.hdr)`，否則將 `this.hdr = null;` | [2] 直接呼叫 `this.hdr.copy(rhs.hdr)` 不需檢查 | [3] 直接報 `$fatal`
- **After**: [0] 直接跳過整個 `copy()` | [1*] 先判斷 `if (rhs.hdr != null)` 才配置並複製 `this.hdr.copy(rhs.hdr)` | [2] 直接呼叫 `this.hdr.copy(rhs.hdr)` 不需檢查 | [3] 直接報 `$fatal`

### 77. `sv-cv-87` Q1 (SV)
- **Question**: 比較以「任務形式」呼叫 `$cast(c, b);` 與以「函式形式」呼叫 `if (!$cast(c, b)) ...`，當轉型失敗時兩者的最大差別為何？
- **Before**: [0] 函式形式失敗會呼叫 `$fatal` | [1] 兩者行為完全相同 | [2] 任務形式失敗時會把 `c` 清成 `null` 且不報錯 | [3*] 任務形式失敗會直接發出模擬執行期錯誤 (Run-time Error)；函式形式失敗只回傳 `0` 且不改動 `c`，交由程式邏輯自行處理
- **After**: [0] 函式形式失敗會呼叫 `$fatal` | [1] 兩者行為完全相同 | [2] 任務形式失敗時會把 `c` 清成 `null` 且不報錯 | [3*] 任務形式失敗會直接發出模擬執行期錯誤 (Run-time Error)

### 78. `sv-cv-87` Q2 (SV)
- **Question**: 假設 `Dog extends Animal` 且 `Cat extends Animal`，當 `Animal a = new Dog();` 時，執行 `Cat c = new(); bit ok = $cast(c, a);` 後，`ok` 與 `c` 的狀態分別為何？
- **Before**: [0*] `ok == 0`，且 `c` **維持指向原本新建的 `Cat` 物件**（轉型失敗絕不破壞目標變數 `c` 原值！） | [1] `ok == 0`，且 `c` 被設為 `null` | [2] 編譯期報錯 | [3] `ok == 1`，`c` 指向 `Dog`
- **After**: [0*] `ok == 0` | [1] `ok == 0`，且 `c` 被設為 `null` | [2] 編譯期報錯 | [3] `ok == 1`，`c` 指向 `Dog`

### 79. `sv-cv-87` Q3 (SV)
- **Question**: 為何 `$cast(dest, src)` 的兩個參數順序是「目標在左、來源在右」（與賦值 `dest = src` 方向一致），若不小心寫反成 `$cast(base_h, child_h)` 會怎樣？
- **Before**: [0] 編譯期一定報錯 | [1] 永遠回傳 `0` | [2*] 反而變成向上轉型 (Upcast) 把 `child_h` 蓋掉 `base_h` 且總是回傳 `1`，完全沒把值轉進 `child_h`！（非常容易手誤寫反！） | [3] 編譯期自動幫你交換順序
- **After**: [0] 編譯期一定報錯 | [1] 永遠回傳 `0` | [2*] 反而變成向上轉型 (Upcast) 把 `child_h` 蓋掉 `base_h` 且總是回傳 `1` | [3] 編譯期自動幫你交換順序

### 80. `sv-cv-87` Q4 (SV)
- **Question**: 若 `Dog extends Animal`、`Poodle extends Dog`，當 `Animal a = new Poodle();` 時，執行 `Dog d; int ok = $cast(d, a);` 會成功還是失敗？
- **Before**: [0] 回傳 `2` 表示隔了兩代 | [1] 失敗，因為 `a` 不是剛好為 `Dog` | [2] 編譯期報錯 | [3*] 成功回傳 `1`！因為實際物件 `Poodle` 是目標型別 `Dog` 的衍生子類（相容於 `Dog`）
- **After**: [0] 回傳 `2` 表示隔了兩代 | [1] 失敗，因為 `a` 不是剛好為 `Dog` | [2] 編譯期報錯 | [3*] 成功回傳 `1`

### 81. `sv-cv-87` Q5 (SV)
- **Question**: 除了 OOP 類別與 `enum` 之外，能否對兩個無繼承關係的純量（如將 `real` 轉 `int`）使用 `$cast(my_int, my_real)`？
- **Before**: [0] 會造成編譯錯誤 | [1] 不行，只能用於 `enum` | [2*] 可以！`$cast` 亦支援相容純量型別轉換（例如 `real` 轉 `int` 同樣四捨五入），但純量轉換通常直接用靜態轉型 `int'(my_real)` 更直觀快速 | [3] 不行，`$cast` 只能用於類別 Handle
- **After**: [0] 會造成編譯錯誤 | [1] 不行，只能用於 `enum` | [2*] 可以，`$cast` 亦支援相容純量型別轉換 | [3] 不行，`$cast` 只能用於類別 Handle

### 82. `sv-cv-88` Q1 (SV)
- **Question**: 在 `bit [7:0] x = 8'b1100_0000;` 上，比較 `x >>> 2`（算術右移）與 `signed'(x) >>> 2` 的二進位結果，下列何者正確？
- **Before**: [0] 兩者皆得 `8'b0011_0000` | [1] 編譯報錯，`>>>` 不能用於無號數 | [2*] `x >>> 2` 得 `8'b0011_0000`（`x` 為無號數，算術右移仍補 `0`！）；`signed'(x) >>> 2` 得 `8'b1111_0000`（有號數補符號位 `1`） | [3] 兩者皆得 `8'b1111_0000`
- **After**: [0] 兩者皆得 `8'b0011_0000` | [1] 編譯報錯，`>>>` 不能用於無號數 | [2*] `x >>> 2` 得 `8'b0011_0000` | [3] 兩者皆得 `8'b1111_0000`

### 83. `sv-cv-88` Q2 (SV)
- **Question**: 想計算兩個整數 `int a = 7, b = 2;` 的精確浮點商 `3.5` 並存入 `real r;`，下列哪一行寫法是正確的？
- **Before**: [0*] `r = real'(a) / b;`（先將分子轉為 `real`，使整個除法以浮點運算執行） | [1] `r = real'(a / b);` | [2] `r = (real)a / b;` | [3] `r = a / b;`
- **After**: [0*] `r = real'(a) / b;` | [1] `r = real'(a / b);` | [2] `r = (real)a / b;` | [3] `r = a / b;`

### 84. `sv-cv-88` Q3 (SV)
- **Question**: 為何在 `int total = arr.sum() with (int'(item));` 中，這裡的 `int'(item)` 是不可或缺的？
- **Before**: [0] 為了把 4-state 轉成 2-state | [1*] 透過靜態轉型把原本窄位寬（如 4-bit）的 `item` 提升為 32-bit `int`，防止 `sum()` 以窄位寬累加造成溢位截斷 | [2] 因為 `with` 裡禁止直接使用 `item` | [3] 為了讓 `sum()` 變成浮點數
- **After**: [0] 為了把 4-state 轉成 2-state | [1*] 透過靜態轉型把原本窄位寬的 `item` 提升為 32-bit `int` | [2] 因為 `with` 裡禁止直接使用 `item` | [3] 為了讓 `sum()` 變成浮點數

### 85. `sv-cv-88` Q4 (SV)
- **Question**: 假設 `Child extends Base`，若 `Base b = new Child();`，能否使用靜態轉型 `Child c = Child'(b);` 來取代 `$cast(c, b)`？
- **Before**: [0] 可以，只要 `Child` 有 `virtual` 方法即可 | [1*] 不能！IEEE 1800 禁止用靜態轉型做父類到子類的類別向下轉型，必須使用執行期檢查的 `$cast(c, b)` | [2] 只有在 `class` 內部才可以用靜態轉型 | [3] 可以，且速度比 `$cast` 更快
- **After**: [0] 可以，只要 `Child` 有 `virtual` 方法即可 | [1*] 不能，IEEE 1800 禁止用靜態轉型做父類到子類的類別向下轉型 | [2] 只有在 `class` 內部才可以用靜態轉型 | [3] 可以，且速度比 `$cast` 更快

### 86. `sv-cv-88` Q5 (SV)
- **Question**: 使用靜態位寬轉型 `4'(8'hAB)` 時，其結果為何？
- **Before**: [0] `4'hA`（保留最高 4 位元） | [1] 編譯錯誤，不允許從大位寬轉成小位寬 | [2*] `4'hB`（保留最低 4 位元，高位截斷） | [3] `4'hF`（飽和截斷）
- **After**: [0] `4'hA`（保留最高 4 位元） | [1] 編譯錯誤，不允許從大位寬轉成小位寬 | [2*] `4'hB` | [3] `4'hF`（飽和截斷）

### 87. `sv-cv-89` Q2 (SV)
- **Question**: 撰寫 `pure virtual` 方法原型時，下列哪種語法是正確的？
- **Before**: [0] `pure virtual function void check(int a); endfunction` | [1*] `pure virtual function void check(int a);`（僅一行原型，結尾加分號，**不寫** `endfunction`！） | [2] `virtual pure function void check(int a) = 0;` | [3] `abstract function void check(int a);`
- **After**: [0] `pure virtual function void check(int a); endfunction` | [1*] `pure virtual function void check(int a);` | [2] `virtual pure function void check(int a) = 0;` | [3] `abstract function void check(int a);`

### 88. `sv-cv-89` Q4 (SV)
- **Question**: 一個沒有包含任何 `pure virtual` 方法的 `virtual class BaseUtil;`（裡面所有方法都已寫好實作），是否可以直接執行 `BaseUtil u = new();`？
- **Before**: [0] 可以，因為沒有未實作的方法 | [1] 會回傳 `null` 但不報錯 | [2] 只有在 `module` 內可以 `new()` | [3*] 不可行：只要類別標記了 `virtual class`，無論內部有無 `pure virtual` 方法，一律禁止直接實例化
- **After**: [0] 可以，因為沒有未實作的方法 | [1] 會回傳 `null` 但不報錯 | [2] 只有在 `module` 內可以 `new()` | [3*] 不可行：只要類別標記了 `virtual class`

### 89. `sv-cv-89` Q5 (SV)
- **Question**: 宣告 `BaseChecker arr[2];`（其中 `BaseChecker` 是 `virtual class`）是否合法？
- **Before**: [0] 必須加上 `typedef` 才能宣告 Handle | [1] 非法，只能宣告單一 Handle 不能宣告陣列 | [2*] 完全合法！抽象類別只是禁止呼叫 `new()` 建構實體，宣告其型別的 Handle 或容器來承載具體子類物件是多型架構的標準作法 | [3] 非法，連 Handle 也不能宣告
- **After**: [0] 必須加上 `typedef` 才能宣告 Handle | [1] 非法，只能宣告單一 Handle 不能宣告陣列 | [2*] 完全合法，抽象類別只是禁止呼叫 `new()` 建構實體 | [3] 非法，連 Handle 也不能宣告

### 90. `sv-cv-90` Q1 (SV)
- **Question**: 某檔案先寫 `typedef class RxPort;`，接著定義持有 `RxPort peer;` 的 TxPort，最後才完整定義 RxPort 的 `recv()` 方法。若 TxPort 的 send() 需要呼叫 `peer.recv()`，為何會把 send() 宣告為 extern，並在 RxPort 完整定義後才寫出 `TxPort::send()` 本體？
- **Before**: [0] 因為 `typedef class` 強迫所有方法都必須寫成 `extern` | [1] 只是為了節省行數，寫在 `TxPort` 裡面也一定編譯過 | [2*] 因為 `TxPort` 定義當下 `RxPort` 只是不完整的前向宣告，尚未知道 `RxPort` 有 `recv()` 方法；把 `TxPort::send()` 實作放在 `RxPort` 完整定義後即可安全呼叫 `peer.recv()`！ | [3] 因為 `RxPort` 是 `virtual class`
- **After**: [0] 因為 `typedef class` 強迫所有方法都必須寫成 `extern` | [1] 只是為了節省行數，寫在 `TxPort` 裡面也一定編譯過 | [2*] 因為 `TxPort` 定義當下 `RxPort` 只是不完整的前向宣告 | [3] 因為 `RxPort` 是 `virtual class`

### 91. `sv-cv-90` Q2 (SV)
- **Question**: 在同一個 `module` 中寫了 `typedef class Helper;` 後，接著立刻寫 `class Sub extends Helper; endclass`（此時 `class Helper` 定義還在檔案最下方），會發生什麼？
- **Before**: [0] 編譯器會自動往檔案下方預讀 `Helper` | [1] 完全合法 | [2] 只有在 `package` 裡才會報錯 | [3*] 編譯期會報錯：在 `Helper` 尚未完整定義前，不能拿前向宣告的不完整型別當作 `extends` 的父類
- **After**: [0] 編譯器會自動往檔案下方預讀 `Helper` | [1] 完全合法 | [2] 只有在 `package` 裡才會報錯 | [3*] 編譯期會報錯：在 `Helper` 尚未完整定義前

### 92. `sv-cv-90` Q3 (SV)
- **Question**: 能否在同一個作用域內連續出現兩次相同的 `typedef class Foo;`（例如兩個不同的 `` `include `` 標頭檔都寫了 `typedef class Foo;`）？
- **Before**: [0] 會建立兩個不同版本的 `Foo` | [1*] 在 IEEE 1800-2012 起明確允許同一作用域內重複出現相同的前向 `typedef class Foo;`，讓大型專案多檔 include 更加容易維護 | [2] 永遠禁止重複，必定編譯報錯 | [3] 第二次會自動覆蓋第一次並清空類別
- **After**: [0] 會建立兩個不同版本的 `Foo` | [1*] 在 IEEE 1800-2012 起明確允許同一作用域內重複出現相同的前向 `typedef class Foo;` | [2] 永遠禁止重複，必定編譯報錯 | [3] 第二次會自動覆蓋第一次並清空類別

### 93. `sv-cv-90` Q4 (SV)
- **Question**: 若 `class Foo;` 其實是定義在 `package A` 中，我們能在 `module tb` 裡只寫 `typedef class Foo;` 而不 `import A::*` 就自動連到 `A::Foo` 嗎？
- **Before**: [0] 可以，但只能存取 `static` 成員 | [1*] 不能！`typedef class Foo;` 預期的是在**當前同一個作用域 (`tb`)** 內會有 `class Foo` 的完整定義，不會自動跨去別的 `package` 尋找 | [2] 只要檔名一樣就會自動連結 | [3] 可以，模擬器會自動全局搜尋所有 package
- **After**: [0] 可以，但只能存取 `static` 成員 | [1*] 不能，`typedef class Foo;` 預期的是在**當前同一個作用域 (`tb`)** 內會有 `class Foo` 的完整定義 | [2] 只要檔名一樣就會自動連結 | [3] 可以，模擬器會自動全局搜尋所有 package

### 94. `sv-cv-90` Q5 (SV)
- **Question**: 除了 `typedef class B;` 解決循環相依之外，若某個類別只在自己內部持有「指向自己同型別的 Handle」（例如單向鏈結串列 `class Node; Node next; endclass`），還需要寫 `typedef class Node;` 嗎？
- **Before**: [0] 必須改寫成 `this next;` | [1] 必須先在上方寫 `typedef class Node;` 否則編譯報錯 | [2*] 不需要！一旦進入 `class Node;` 內部，類別名稱 `Node` 本身就已經在作用域內可見，可直接宣告 `Node next;` | [3] SystemVerilog 禁止類別持有指向自己型別的 Handle
- **After**: [0] 必須改寫成 `this next;` | [1] 必須先在上方寫 `typedef class Node;` 否則編譯報錯 | [2*] 不需要，一旦進入 `class Node;` 內部 | [3] SystemVerilog 禁止類別持有指向自己型別的 Handle

### 95. `sv-cv-91` Q1 (SV)
- **Question**: 在類別中宣告了 `const int id;`（未給初值）與 `const int ver = 2;`（宣告時已給初值），下列哪項操作會在編譯期報錯？
- **Before**: [0] 在一般函式裡讀取 `id` 與 `ver` | [1] 在 `function new(int x)` 裡執行 `id = x;` | [2] 為兩個不同物件分別傳入 `new(1)` 與 `new(2)` 設定不同的 `id` | [3*] 在 `function new()` 裡執行 `ver = 3;`（宣告時已賦初值的 Global Constant 連在建構子裡也不能修改！）
- **After**: [0] 在一般函式裡讀取 `id` 與 `ver` | [1] 在 `function new(int x)` 裡執行 `id = x;` | [2] 為兩個不同物件分別傳入 `new(1)` 與 `new(2)` 設定不同的 `id` | [3*] 在 `function new()` 裡執行 `ver = 3;`

### 96. `sv-cv-91` Q2 (SV)
- **Question**: 傳遞一個 4096-byte 動態陣列給函式 `verify_crc` 進行唯讀檢查時，為何 `function bit verify_crc(const ref byte buf[])` 優於 `function bit verify_crc(input byte buf[])`？
- **Before**: [0] `const ref` 會把陣列複製到硬體 ROM | [1] 兩者效能與語意完全相同 | [2] `input` 參數禁止傳遞動態陣列 | [3*] `const ref` 採傳址不複製整個 4KB 陣列（效能極佳），且 `const` 在編譯期保證函式內絕不會意外修改呼叫端的原始陣列
- **After**: [0] `const ref` 會把陣列複製到硬體 ROM | [1] 兩者效能與語意完全相同 | [2] `input` 參數禁止傳遞動態陣列 | [3*] `const ref` 採傳址不複製整個 4KB 陣列

### 97. `sv-cv-91` Q3 (SV)
- **Question**: 在 `class Box; const Pkt p = new(); endclass` 中，當 `const` 修飾的是一個**類別 Handle** 時，不能被修改的是什麼？
- **Before**: [0*] `p` Handle 本身的指向（不可再執行 `p = other_pkt;`），但仍可修改所指向物件內部的非 const 屬性（如 `p.addr = 10;`） | [1] 連 `p.addr` 也一併變成唯讀 | [2] 類別 Handle 不能加上 `const` | [3] 既可改 `p` 指向也可改 `p.addr`
- **After**: [0*] `p` Handle 本身的指向 | [1] 連 `p.addr` 也一併變成唯讀 | [2] 類別 Handle 不能加上 `const` | [3] 既可改 `p` 指向也可改 `p.addr`

### 98. `sv-cv-91` Q4 (SV)
- **Question**: 如果在一個 `module` 內的預設靜態（未標 `automatic`）函式中寫 `function void foo(const ref int arr[]);`，編譯器會發生什麼？
- **Before**: [0] 正常編譯執行 | [1*] 編譯期會報錯：凡是使用 `ref` 或 `const ref` 參數的子程式，其生命週期必須是 `automatic`（如 `function automatic` 或位於 `class` 內） | [2] 只在 `arr` 為空時報錯 | [3] 自動忽略 `ref` 改用傳值
- **After**: [0] 正常編譯執行 | [1*] 編譯期會報錯：凡是使用 `ref` 或 `const ref` 參數的子程式 | [2] 只在 `arr` 為空時報錯 | [3] 自動忽略 `ref` 改用傳值

### 99. `sv-cv-91` Q5 (SV)
- **Question**: 在 `parameter int N = 8;` 與 `const int M = 8;` 之間，哪一個可以用來宣告固定向量位寬 `logic [W-1:0] bus;`？
- **Before**: [0*] 只有 `parameter`（或 `localparam`）屬於編譯期常數 (Elaboration-time constant)，可用於位寬宣告；`const` 是執行期唯讀變數，**不可**用於位寬宣告！ | [1] 只有 `const` 可用於位寬宣告 | [2] 兩者皆不可 | [3] 兩者皆可用於向量位寬宣告
- **After**: [0*] 只有 `parameter`屬於編譯期常數 (Elaboration-time constant)，可用於位寬宣告 | [1] 只有 `const` 可用於位寬宣告 | [2] 兩者皆不可 | [3] 兩者皆可用於向量位寬宣告

### 100. `sv-cv-141` Q1 (SV)
- **Question**: 在類別中宣告了 `extern virtual protected function int calc(int a, int b = 1);`，在類別外部撰寫其實作標頭時，下列哪種寫法是 IEEE 1800 正確且合規的？
- **Before**: [0] `extern virtual protected function int MyCls::calc(int a, int b = 1);` | [1] `function int MyCls.calc(int a, int b = 1);` | [2*] `function int MyCls::calc(int a, int b = 1);`（外部實作省略 `extern`、`virtual`、`protected` 修飾詞，並保持參數名稱與預設值相容） | [3] `function int MyCls::calc(int x, int y = 1);`
- **After**: [0] `extern virtual protected function int MyCls::calc(int a, int b = 1);` | [1] `function int MyCls.calc(int a, int b = 1);` | [2*] `function int MyCls::calc(int a, int b = 1);` | [3] `function int MyCls::calc(int x, int y = 1);`

### 101. `sv-cv-141` Q3 (SV)
- **Question**: 如果類別中宣告了一個 `extern` 方法，但寫在**不同 `package`** 中去實作它，編譯器會接受嗎？
- **Before**: [0] 可以跨任意 `package` 實作 | [1] 只在宣告為 `static` 時可以跨 package | [2*] 不會！`extern` 方法的外部實作必須與該類別的宣告位於**同一個作用域**（例如同一個 `package` 內，可透過 `` `include `` 收攏進同一個 `package`） | [3] 可以放在頂層 `module` 實作 `package` 裡的類別方法
- **After**: [0] 可以跨任意 `package` 實作 | [1] 只在宣告為 `static` 時可以跨 package | [2*] 不會，`extern` 方法的外部實作必須與該類別的宣告位於**同一個作用域** | [3] 可以放在頂層 `module` 實作 `package` 裡的類別方法

### 102. `sv-cv-141` Q4 (SV)
- **Question**: 針對參數化類別 `class Pool #(type T = int); extern function T get_head(); endclass`，於外部實作 `get_head` 時，若函式回傳型別本身是類別內宣告的型別參數 `T` 或內嵌 `typedef item_t`，外部標頭要如何寫？
- **Before**: [0] 參數化類別不允許外部實作回傳型別為 `T` 的方法 | [1*] `function Pool::T Pool #(T)::get_head();` 或標準寫法 `function T Pool #(T)::get_head();`（若是類別內嵌 `typedef` 則需寫 `Pool #(T)::item_t`！） | [2] `extern function T Pool #(T)::get_head();` | [3] `function T Pool::get_head();`
- **After**: [0] 參數化類別不允許外部實作回傳型別為 `T` 的方法 | [1*] `function Pool::T Pool #(T)::get_head();` 或標準寫法 `function T Pool #(T)::get_head();` | [2] `extern function T Pool #(T)::get_head();` | [3] `function T Pool::get_head();`

### 103. `sv-cv-141` Q5 (SV)
- **Question**: 在類別中宣告了 `extern function void helper();` 卻忘了在外部寫出實作主體，會發生什麼事？
- **Before**: [0] 只要沒人呼叫 `helper()` 就不會報錯 | [1] 靜默當作空函式執行 | [2*] 編譯/連結期直接報錯（Undefined extern method） | [3] 自動變成 `pure virtual`
- **After**: [0] 只要沒人呼叫 `helper()` 就不會報錯 | [1] 靜默當作空函式執行 | [2*] 編譯/連結期直接報錯 | [3] 自動變成 `pure virtual`

### 104. `sv-cv-142` Q1 (SV)
- **Question**: 比較 `local` 與 `protected` 的存取範圍，唯一且最關鍵的差別在於哪一個對象？
- **Before**: [0] 外部 `module`：`protected` 允許外部 `module` 讀取 | [1*] **衍生子類 (Derived / Child Class)**：`protected` 允許子類存取，而 `local` 連子類也完全禁止存取 | [2] 兩者完全沒有差異 | [3] 同一個類別本身：`local` 連自己也不能存取
- **After**: [0] 外部 `module`：`protected` 允許外部 `module` 讀取 | [1*] **衍生子類 (Derived / Child Class)**：`protected` 允許子類存取 | [2] 兩者完全沒有差異 | [3] 同一個類別本身：`local` 連自己也不能存取

### 105. `sv-cv-142` Q2 (SV)
- **Question**: 在 `class Pkt; local int id; function bit is_same(Pkt other); return (this.id == other.id); endfunction endclass` 中，`other.id` 是另一個 `Pkt` 實例的 `local` 變數，這樣寫能編譯通過嗎？
- **Before**: [0] 只有在 `static function` 裡才合法 | [1] 必須先把 `id` 改成 `protected` 才能寫 `other.id` | [2] 編譯報錯，只能存取 `this.id`，不能存取 `other.id` | [3*] 完全合法！存取控制是以「類別作用域」而非「單一物件實例」界定，因此 `Pkt` 自己的方法可存取任何 `Pkt` 實例的 `local` 成員
- **After**: [0] 只有在 `static function` 裡才合法 | [1] 必須先把 `id` 改成 `protected` 才能寫 `other.id` | [2] 編譯報錯，只能存取 `this.id`，不能存取 `other.id` | [3*] 完全合法，存取控制是以「類別作用域」而非「單一物件實例」界定

### 106. `sv-cv-142` Q3 (SV)
- **Question**: 在 `class Base; local int x; endclass`、`class Sub extends Base; int x; endclass` 中（子類宣告了一個與父類 `local` 變數同名的變數 `x`），會編譯報錯嗎？
- **Before**: [0] 編譯報錯，變數名稱重複 | [1*] 完全合法！父類的 `local int x` 對子類不可見，子類宣告自己的 `int x` 不會衝突，兩者各自獨立存在於記憶體中 | [2] 子類的 `x` 會直接覆蓋並取得父類 `local x` 的存取權 | [3] 會造成執行期崩潰
- **After**: [0] 編譯報錯，變數名稱重複 | [1*] 完全合法，父類的 `local int x` 對子類不可見 | [2] 子類的 `x` 會直接覆蓋並取得父類 `local x` 的存取權 | [3] 會造成執行期崩潰

### 107. `sv-cv-142` Q4 (SV)
- **Question**: 能否將一個 `virtual` 方法同時標記為 `protected`（如 `protected virtual function void do_hook();`）？
- **Before**: [0] 不行，`virtual` 方法必須是公開 Public | [1] 只能搭配 `local virtual` | [2] 不行，`protected` 不能搭配 `virtual` | [3*] 完全可以！這是樣板方法模式 (Template Method Pattern) 的經典寫法：只允許子類覆寫擴充內部鉤子，同時禁止外部使用者隨意亂呼叫！
- **After**: [0] 不行，`virtual` 方法必須是公開 Public | [1] 只能搭配 `local virtual` | [2] 不行，`protected` 不能搭配 `virtual` | [3*] 完全可以，這是樣板方法模式 (Template Method Pattern) 的經典寫法：只允許子類覆寫擴充內部鉤子

### 108. `sv-cv-142` Q5 (SV)
- **Question**: 若想阻止外部測試人員直接寫 `my_cfg = new();` 而強迫大家走 `my_cfg::get_instance()` 工廠入口，應該為建構子加上哪個存取修飾詞？
- **Before**: [0] `static function new();` | [1] `const function new();` | [2] `virtual function new();` | [3*] `local function new();`（或需允許子類繼承時改用 `protected function new();`）
- **After**: [0] `static function new();` | [1] `const function new();` | [2] `virtual function new();` | [3*] `local function new();`

### 109. `sv-cv-143` Q1 (SV)
- **Question**: 在 `function automatic void foo(input int a, output int b, int c);` 中（注意 `c` 沒有明確寫方向！），依 IEEE 1800 規範，`c` 的方向與型別是什麼？
- **Before**: [0] `input int c` | [1] `ref int c` | [2*] `output int c`！（SystemVerilog 參數方向具「**黏滯性 (Sticky)**」：未寫方向的參數會沿用前一個參數的方向 `output`，而不是自動回到 `input`！） | [3] 編譯期報錯，每個參數都必須寫方向
- **After**: [0] `input int c` | [1] `ref int c` | [2*] `output int c` | [3] 編譯期報錯，每個參數都必須寫方向

### 110. `sv-cv-143` Q2 (SV)
- **Question**: 比較 `task` 參數中使用 `inout int x` 與 `ref int x` 在耗時任務（例如任務中段執行了 `#10`）中的即時差異，何者正確？
- **Before**: [0] `ref` 只能在返回時更新一次 | [1] `inout` 不能用在 `task` 中 | [2] 兩者行為 100% 相同 | [3*] `ref` 指向同一記憶體，任務進行中外部修改 `x`（或內部修改 `x`）會**瞬間雙向可見**；`inout` 僅在進入時拷貝一次、離開時才拷貝寫回一次，中途互不感知！
- **After**: [0] `ref` 只能在返回時更新一次 | [1] `inout` 不能用在 `task` 中 | [2] 兩者行為 100% 相同 | [3*] `ref` 指向同一記憶體

### 111. `sv-cv-143` Q4 (SV)
- **Question**: 在有回傳值的 `function int calc(int x);` 中，如果直接寫 `calc = x * 2;`（傳統 Verilog 寫法）而不寫 `return x * 2;`，執行完會立刻離開函式嗎？
- **Before**: [0] SV 已移除給函式名賦值的舊寫法 | [1] `return` 不能用在有回傳值的函式 | [2] 會，兩者都會立刻跳出函式 | [3*] 不會！賦值給函式名 `calc = ...` 只設定回傳值、程式碼仍會繼續往下執行到 `endfunction`；而 `return expr;` 則會設定回傳值並**立即跳出函式**！
- **After**: [0] SV 已移除給函式名賦值的舊寫法 | [1] `return` 不能用在有回傳值的函式 | [2] 會，兩者都會立刻跳出函式 | [3*] 不會，賦值給函式名 `calc = ...` 只設定回傳值、程式碼仍會繼續往下執行到 `endfunction`

### 112. `sv-cv-143` Q5 (SV)
- **Question**: 如果將一個 `bit [7:0] a;` 傳遞給 `function automatic void f(ref int x);`（參數型別不完全相同：`bit [7:0]` vs `int`），編譯器會如何反應？
- **Before**: [0] 只在執行期警告 | [1] 自動零擴展轉成 `int` 後傳址 | [2] 自動降級為 `input` 傳值 | [3*] 編譯期會報錯：`ref` 參數要求實參與形參的資料型別必須嚴格完全等價 (Equivalent Type)（不允許隱式位寬轉換，因為兩者要共享同一塊記憶體位址）
- **After**: [0] 只在執行期警告 | [1] 自動零擴展轉成 `int` 後傳址 | [2] 自動降級為 `input` 傳值 | [3*] 編譯期會報錯：`ref` 參數要求實參與形參的資料型別必須嚴格完全等價 (Equivalent Type)

### 113. `sv-cv-144` Q1 (SV)
- **Question**: 在模組中寫了 `import pkg_a::*; import pkg_b::*;`（兩者皆有同名常數 `MAX`），接著再補寫一行 `import pkg_a::MAX;`（顯式導入），當模組內使用 `MAX` 時會發生什麼？
- **Before**: [0] 依然報衝突錯誤，必須刪除其中一個 `::*` | [1*] 編譯成功且精準解析為 `pkg_a::MAX`！（顯式導入的優先權高於萬用導入 `::*`，可用來優雅解決同名衝突） | [2] 解析為 `pkg_b::MAX` | [3] 編譯期報重複導入 `pkg_a` 錯誤
- **After**: [0] 依然報衝突錯誤，必須刪除其中一個 `::*` | [1*] 編譯成功且精準解析為 `pkg_a::MAX` | [2] 解析為 `pkg_b::MAX` | [3] 編譯期報重複導入 `pkg_a` 錯誤

### 114. `sv-cv-144` Q4 (SV)
- **Question**: 如果在 `package p;` 裡面宣告了一個有預設初值的 `int g_cnt = 0;`，但 `module tb1` 與 `module tb2` 都寫了 `import p::*;`，請問 `tb1` 修改 `g_cnt = 5` 後，`tb2` 看到的 `g_cnt` 是多少？
- **Before**: [0*] `5`！（Package 變數在整個模擬中只有唯一一份靜態記憶體實體，由所有 `import` 它的模組共享） | [1] `0`（每個模組各自拿到一份獨立拷貝） | [2] 編譯報錯，`package` 內禁止宣告非 `parameter` 變數 | [3] `32'hx`
- **After**: [0*] `5`，（Package 變數在整個模擬中只有唯一一份靜態記憶體實體 | [1] `0`（每個模組各自拿到一份獨立拷貝） | [2] 編譯報錯，`package` 內禁止宣告非 `parameter` 變數 | [3] `32'hx`

### 115. `sv-cv-144` Q5 (SV)
- **Question**: 為何業界驗證規範強烈主張「永遠不要在模組檔案直接 `` `include "my_class.sv" ``，而應該把 `` `include `` 統一收在 `package` 內，外部一律用 `import`」？
- **Before**: [0] 因為 `import` 會把檔案內容壓縮 | [1] 因為 `` `include `` 不支援 `class` 關鍵字 | [2*] 避免同一份 `.sv` 類別被多次 `` `include `` 編譯成多個互不相容的重複型別，並大幅縮短編譯時間、消除 `$unit` 汙染 | [3] 因為 `` `include `` 不能用在 `module` 裡
- **After**: [0] 因為 `import` 會把檔案內容壓縮 | [1] 因為 `` `include `` 不支援 `class` 關鍵字 | [2*] 避免同一份 `.sv` 類別被多次 `` `include `` 編譯成多個互不相容的重複型別 | [3] 因為 `` `include `` 不能用在 `module` 裡

### 116. `sv-cv-146` Q2 (SV)
- **Question**: 如果 Callback 想要「**決定讓 Driver 直接丟棄 (Drop) 這筆封包不要送上匯流排**」，VIP 作者在設計 `pre_tx` 鉤子時應如何支援此需求？
- **Before**: [0] 無法透過 Callback 實現丟包 | [1] 讓 Callback 在 `pre_tx` 裡直接寫 `p = null;` | [2] 讓 Callback 呼叫 `$finish` | [3*] 在 `pre_tx(BusPkt p, ref bit drop)` 傳入 `ref bit drop`（或在封包加上 `drop` 旗標），Driver 呼叫完所有 `pre_tx` 後若 `drop == 1` 就直接 `return` 跳過驅動！
- **After**: [0] 無法透過 Callback 實現丟包 | [1] 讓 Callback 在 `pre_tx` 裡直接寫 `p = null;` | [2] 讓 Callback 呼叫 `$finish` | [3*] 在 `pre_tx(BusPkt p, ref bit drop)` 傳入 `ref bit drop`

### 117. `sv-cv-146` Q3 (SV)
- **Question**: 除了在 Driver 做錯誤注入之外，Callback 模式在 Scoreboard 或 Monitor 端還常應用於哪些驗證需求？
- **Before**: [0] 用來替代時脈產生器 | [1*] 客製化覆蓋率採樣鉤子、臨時攔截預期交易修改期望值（例如模擬特定錯誤注入後 DUT 應回傳錯誤碼）、以及加入測試專屬的波形標記日誌 | [2] 只能用在 Driver，不能用在 Monitor 與 Scoreboard | [3] 用來取代所有 SVA 斷言
- **After**: [0] 用來替代時脈產生器 | [1*] 客製化覆蓋率採樣鉤子、臨時攔截預期交易修改期望值、以及加入測試專屬的波形標記日誌 | [2] 只能用在 Driver，不能用在 Monitor 與 Scoreboard | [3] 用來取代所有 SVA 斷言

### 118. `sv-cv-146` Q4 (SV)
- **Question**: 相較於直接在 `CoreBusDrv` 內預留 Callback 鉤子，若 VIP 作者根本**沒有**在 Driver 預留任何 Callback 呼叫點，測試工程師能強行外掛 Callback 進去嗎？
- **Before**: [0] 透過 `$cast` 就能強行插入 | [1*] 不能！Callback 的前提是元件開發者必須預先在關鍵執行點埋設鉤子（這就是為什麼 UVM 內建 `uvm_callbacks` 框架仍需在元件內寫 `` `uvm_do_callbacks `` 巨集！） | [2] 可以，SystemVerilog 會自動在每行程式碼前插入 Callback | [3] 只要寫 `extends` 就能不用鉤子直接觸發 Callback
- **After**: [0] 透過 `$cast` 就能強行插入 | [1*] 不能，Callback 的前提是元件開發者必須預先在關鍵執行點埋設鉤子 | [2] 可以，SystemVerilog 會自動在每行程式碼前插入 Callback | [3] 只要寫 `extends` 就能不用鉤子直接觸發 Callback

### 119. `sv-cv-146` Q5 (SV)
- **Question**: 在 Driver 的耗時驅動任務 `task drive(BusPkt p)` 中，若想允許 Callback 在驅動前插入「隨機個時脈週期的匯流排等待延遲」，鉤子 `pre_tx` 應該宣告成 `function` 還是 `task`？
- **Before**: [0] 兩者皆可自由使用 `#delay` | [1] 必須宣告為 `function void` | [2] 必須宣告為 `static function` | [3*] 宣告為 `virtual task pre_tx(BusPkt p);`！（若宣告成 `function`，Callback 內部就無法使用 `@(posedge clk)` 或 `#delay` 插入延遲！）
- **After**: [0] 兩者皆可自由使用 `#delay` | [1] 必須宣告為 `function void` | [2] 必須宣告為 `static function` | [3*] 宣告為 `virtual task pre_tx(BusPkt p);`

### 120. `sv-cv-92` Q1 (SV)
- **Question**: 在回歸測試 (Regression) 中，測試工程師執行了 100 個不同隨機種子，第 37 號種子抓到一個 DUT Bug。為了除錯，該如何 100% 重現完全相同的故障波形？
- **Before**: [0] 因為是「隨機」驗證，無法保證能重現，只能多跑幾次碰運氣 | [1] 只能靠當初的 VCD 波形，無法重跑模擬 | [2*] 使用相同的程式碼版本並以模擬器命令列傳入同一個隨機種子（如 `+ntb_random_seed=37` 或 `-svseed 37`）重跑即可完全重現 | [3] 必須把所有 `rand` 變數都改成固定常數
- **After**: [0] 因為是「隨機」驗證，無法保證能重現，只能多跑幾次碰運氣 | [1] 只能靠當初的 VCD 波形，無法重跑模擬 | [2*] 使用相同的程式碼版本並以模擬器命令列傳入同一個隨機種子重跑即可完全重現 | [3] 必須把所有 `rand` 變數都改成固定常數

### 121. `sv-cv-92` Q2 (SV)
- **Question**: 若呼叫 `p.srandom(12345);` 設定物件 `p` 的隨機種子，它影響的是整個模擬器還是僅影響物件 `p` 的 RNG 狀態？
- **Before**: [0] 編譯錯誤，物件沒有 `srandom()` 方法 | [1] 重置整個模擬器所有模組與執行緒的種子 | [2*] 僅重置物件 `p` 自身的隨機數產生器 (Object RNG)，不干擾其他無關物件或執行緒（維持 Random Stability） | [3] 只影響下一次 `randomize()`，再下一次又恢復原種子
- **After**: [0] 編譯錯誤，物件沒有 `srandom()` 方法 | [1] 重置整個模擬器所有模組與執行緒的種子 | [2*] 僅重置物件 `p` 自身的隨機數產生器 (Object RNG) | [3] 只影響下一次 `randomize()`，再下一次又恢復原種子

### 122. `sv-cv-92` Q3 (SV)
- **Question**: 在物件 `class Pkt; rand int a; int b; endclass` 中，呼叫 `p.randomize()` 時，未加 `rand` 修飾的 `b` 扮演什麼角色？
- **Before**: [0] `b` 也會被一起隨機化 | [1] `constraint` 區塊完全不能參考非 `rand` 變數 `b` | [2*] 狀態變數 (State Variable)：求解器不會修改 `b` 的值，但 `constraint` 區塊可以讀取 `b` 當前的值來約束 `a` | [3] `b` 會被強制清零
- **After**: [0] `b` 也會被一起隨機化 | [1] `constraint` 區塊完全不能參考非 `rand` 變數 `b` | [2*] 狀態變數 (State Variable)：求解器不會修改 `b` 的值 | [3] `b` 會被強制清零

### 123. `sv-cv-92` Q4 (SV)
- **Question**: 下列關於 SystemVerilog CRV 隨機變數型別限制的敘述，何者正確？
- **Before**: [0] 只有 1-bit `bit` 可以宣告為 `rand` | [1*] `rand` 變數必須是整數/位元向量、列舉、packed struct、陣列或子類別物件 Handle；不支援將 `real` 或 `string` 宣告為 `rand` | [2] 任何型別（包含 `real` 與 `string`）都可以直接宣告為 `rand` | [3] `rand` 變數不能是 `enum` 型別
- **After**: [0] 只有 1-bit `bit` 可以宣告為 `rand` | [1*] `rand` 變數必須是整數/位元向量、列舉、packed struct、陣列或子類別物件 Handle | [2] 任何型別（包含 `real` 與 `string`）都可以直接宣告為 `rand` | [3] `rand` 變數不能是 `enum` 型別

### 124. `sv-cv-92` Q5 (SV)
- **Question**: 若 `class Outer` 包含一個子物件成員 `rand Inner sub;`，呼叫 `outer.randomize()` 時會發生什麼？
- **Before**: [0] 求解器會自動替 `null` 的 `sub` 呼叫 `new()` 再隨機化 | [1] 必須手動分開呼叫 `outer.randomize()` 與 `outer.sub.randomize()` | [2*] 若 `sub` 在呼叫前已實例化（非 `null`），求解器會合併 `outer` 與 `sub` 的啟用約束聯立求解，但不會自動建立 `null` 子物件 | [3] 永遠不會隨機化子物件 `sub` 的成員
- **After**: [0] 求解器會自動替 `null` 的 `sub` 呼叫 `new()` 再隨機化 | [1] 必須手動分開呼叫 `outer.randomize()` 與 `outer.sub.randomize()` | [2*] 若 `sub` 在呼叫前已實例化，求解器會合併 `outer` 與 `sub` 的啟用約束聯立求解 | [3] 永遠不會隨機化子物件 `sub` 的成員

### 125. `sv-cv-93` Q1 (SV)
- **Question**: 為何業界驗證規範強烈建議 `randc` 變數的位寬不要超過 8-bit（例如不要宣告 `randc bit [31:0] addr;`）？
- **Before**: [0] 超過 8-bit 的 `randc` 會自動變成全 0 | [1] `randc` 不能用於 `bit` 型別 | [2*] 模擬器必須為 `randc` 維護已抽過數值的歷史排列狀態表，過大位寬（如 32-bit 有 42 億種值）會導致嚴重記憶體暴漲或模擬器限制報錯 | [3] `randc` 語法本身只允許最多 8-bit
- **After**: [0] 超過 8-bit 的 `randc` 會自動變成全 0 | [1] `randc` 不能用於 `bit` 型別 | [2*] 模擬器必須為 `randc` 維護已抽過數值的歷史排列狀態表 | [3] `randc` 語法本身只允許最多 8-bit

### 126. `sv-cv-93` Q2 (SV)
- **Question**: 對帶有 `randc bit [2:0] id;` 的物件連續呼叫 `randomize()` 3 次（依序抽到 5, 1, 7）後，第 4 次改用 `obj.randomize() with { id != 0; }`（改變了作用在 `id` 的約束條件），第 4 次有可能再度抽到 `5` 嗎？
- **Before**: [0] 絕對不可能，`5` 已經抽過了 | [1] 編譯報錯，`randc` 變數不可出現在 inline `with` 中 | [2] 只會抽到 `0` | [3*] 有可能！一旦作用在 `randc` 變數上的約束條件發生變化，其既有循環狀態會立即重置重新開始計算！
- **After**: [0] 絕對不可能，`5` 已經抽過了 | [1] 編譯報錯，`randc` 變數不可出現在 inline `with` 中 | [2] 只會抽到 `0` | [3*] 有可能，一旦作用在 `randc` 變數上的約束條件發生變化

### 127. `sv-cv-93` Q3 (SV)
- **Question**: 呼叫 `$urandom_range(5, 15)`（把較小值 `5` 寫在前面、較大值 `15` 寫在後面），依 IEEE 1800 規範會發生什麼？
- **Before**: [0] 編譯期報錯 | [1] 回傳 `0` 並報錯 | [2] 發生無號數下溢回傳超大值 | [3*] 完全合法！雖然標準簽章是 `$urandom_range(maxval, minval=0)`，但當第一個引數小於第二個引數時，系統會自動交換兩者，安全回傳 `5..15` 區間內的無號整數
- **After**: [0] 編譯期報錯 | [1] 回傳 `0` 並報錯 | [2] 發生無號數下溢回傳超大值 | [3*] 完全合法，雖然標準簽章是 `$urandom_range(maxval, minval=0)`

### 128. `sv-cv-93` Q4 (SV)
- **Question**: 比較傳統 Verilog 的 `$random % 10` 與 SystemVerilog 的 `$urandom_range(9, 0)`，為何前者經常引發驗證 Bug？
- **Before**: [0] `$urandom_range(9, 0)` 不包含 `9` | [1] `$random` 只能產生 0 或 1 | [2*] `$random` 回傳 **32-bit 有號數**，對負數取模 `% 10` 會產生 `-9 ~ -1` 的負數結果！而 `$urandom_range(9, 0)` 保證永遠回傳 `0..9` 無號整數 | [3] `$random` 每次模擬都產生固定常數 `0`
- **After**: [0] `$urandom_range(9, 0)` 不包含 `9` | [1] `$random` 只能產生 0 或 1 | [2*] `$random` 回傳 **32-bit 有號數** | [3] `$random` 每次模擬都產生固定常數 `0`

### 129. `sv-cv-94` Q1 (SV)
- **Question**: 如果在呼叫 `p.randomize()` 之前，外部把某個變數 `p.addr` 的隨機化關閉了（`p.addr.rand_mode(0);`），呼叫 `p.randomize()` 時 `pre_randomize()` 與 `post_randomize()` 還會執行嗎？
- **Before**: [0] 只要有一個變數 `rand_mode(0)` 兩者就都不執行 | [1*] 會！只要呼叫了 `p.randomize()`，`pre_randomize()` 一定執行；且只要剩餘啟用的隨機變數與約束有解，`post_randomize()` 也照常執行 | [2] 呼叫 `randomize()` 會直接報錯 | [3] 只執行 `pre_randomize()` 不執行 `post_randomize()`
- **After**: [0] 只要有一個變數 `rand_mode(0)` 兩者就都不執行 | [1*] 會，只要呼叫了 `p.randomize()` | [2] 呼叫 `randomize()` 會直接報錯 | [3] 只執行 `pre_randomize()` 不執行 `post_randomize()`

### 130. `sv-cv-94` Q2 (SV)
- **Question**: 能否在 `post_randomize()` 裡面去修改一個原本宣告為 `rand` 的變數（例如 `if (inject_bad_len) len = 0;`）？
- **Before**: [0] 會自動把 `randomize()` 回傳值改成 `0` | [1*] 可以！`post_randomize()` 在求解器結束後執行，修改變數不會再重新觸發約束檢查，這常被用來做「刻意破壞協定約束的錯誤注入」 | [2] 改完會立刻重新觸發求解器報 UNSAT | [3] 編譯期報錯，`post_randomize()` 只能改非 `rand` 變數
- **After**: [0] 會自動把 `randomize()` 回傳值改成 `0` | [1*] 可以，`post_randomize()` 在求解器結束後執行 | [2] 改完會立刻重新觸發求解器報 UNSAT | [3] 編譯期報錯，`post_randomize()` 只能改非 `rand` 變數

### 131. `sv-cv-94` Q3 (SV)
- **Question**: 當 `Outer` 類別內含子物件 `rand Inner sub;`，呼叫 `outer.randomize()`（且求解成功）時，父子物件的 `pre_randomize()` 執行順序為何？
- **Before**: [0*] 由外而內：先呼叫 `outer.pre_randomize()`，再呼叫 `outer.sub.pre_randomize()`（求解後同理依序呼叫 `outer.post_randomize()` 與 `outer.sub.post_randomize()`） | [1] 只有 `outer` 的回呼會執行，`sub` 的回呼絕不執行 | [2] 隨機順序執行 | [3] 只執行 `sub` 的回呼
- **After**: [0*] 由外而內：先呼叫 `outer.pre_randomize()`，再呼叫 `outer.sub.pre_randomize()` | [1] 只有 `outer` 的回呼會執行，`sub` 的回呼絕不執行 | [2] 隨機順序執行 | [3] 只執行 `sub` 的回呼

### 132. `sv-cv-94` Q4 (SV)
- **Question**: 若想手動測試 `post_randomize()` 的計算邏輯，可以直接像普通函式一樣呼叫 `p.post_randomize();` 嗎？
- **Before**: [0] 手動呼叫會連帶觸發一次 `randomize()` | [1] 不行，它們是系統保留事件不能手動呼叫 | [2] 編譯期報錯 | [3*] 可以！`pre_randomize()` 與 `post_randomize()` 本質上就是公開的 `function void` 成員方法，可直接手動呼叫（但實務上仍以讓 `randomize()` 自動觸發為主）
- **After**: [0] 手動呼叫會連帶觸發一次 `randomize()` | [1] 不行，它們是系統保留事件不能手動呼叫 | [2] 編譯期報錯 | [3*] 可以，`pre_randomize()` 與 `post_randomize()` 本質上就是公開的 `function void` 成員方法，可直接手動呼叫

### 133. `sv-cv-94` Q5 (SV)
- **Question**: 關於 `pre_randomize()` 與 `post_randomize()` 能否宣告為 `task`（包含 `#10` 延遲）或帶有參數，下列敘述何者正確？
- **Before**: [0] 可以改回傳 `bit` 決定要不要繼續求解 | [1] 可以自訂傳入 `int seed` 參數 | [2] 可以改寫成 `task` 等待時脈 | [3*] 皆不可行：IEEE 1800 嚴格固定兩者原型為無參數的 `function void pre_randomize()` 與 `function void post_randomize()`（零模擬時間執行）
- **After**: [0] 可以改回傳 `bit` 決定要不要繼續求解 | [1] 可以自訂傳入 `int seed` 參數 | [2] 可以改寫成 `task` 等待時脈 | [3*] 皆不可行：IEEE 1800 嚴格固定兩者原型為無參數的 `function void pre_randomize()` 與 `function void post_randomize()`

### 134. `sv-cv-95` Q1 (SV)
- **Question**: 若 `tr.addr` 有約束 `constraint c { addr < 8'h40; }`，執行 `tr.addr.rand_mode(0); tr.addr = 8'h80; int ok = tr.randomize();` 後，`ok` 的結果為何？
- **Before**: [0] `1`，且 `addr` 維持 `8'h80` | [1] 編譯期報錯 | [2*] `0`（失敗！關閉 `rand_mode` 只是讓 `addr` 變成狀態常數不改變數值，但它依然參與約束檢查，`8'h80 < 8'h40` 為假故 UNSAT！） | [3] `1`，且 `addr` 被強迫改回小於 `8'h40`
- **After**: [0] `1`，且 `addr` 維持 `8'h80` | [1] 編譯期報錯 | [2*] `0`（失敗 | [3] `1`，且 `addr` 被強迫改回小於 `8'h40`

### 135. `sv-cv-95` Q2 (SV)
- **Question**: 當對物件呼叫 `tr.rand_mode(0);`（關閉全部隨機變數）後，再呼叫 `tr.randomize()` 的用途是什麼？
- **Before**: [0] 強制將所有變數清零 | [1] 一律回傳 `0` | [2*] 變成「**純約束檢查器 (Constraint Checker)**」：不改動任何欄位，僅驗證物件目前的數值是否全部滿足啟用中的約束（全滿足回傳 `1`，有違反回傳 `0`）！ | [3] 毫無作用，一律報編譯錯誤
- **After**: [0] 強制將所有變數清零 | [1] 一律回傳 `0` | [2*] 變成「**純約束檢查器 (Constraint Checker)**」：不改動任何欄位 | [3] 毫無作用，一律報編譯錯誤

### 136. `sv-cv-95` Q3 (SV)
- **Question**: 能否對一個原本**未宣告為 `rand` 或 `randc`** 的普通變數呼叫 `tr.normal_var.rand_mode(1);` 來開啟它的隨機化？
- **Before**: [0] 可以，呼叫後就變成 `rand` 變數 | [1*] 不行，`rand_mode()` 僅適用於 `rand`/`randc` 變數，對非隨機變數呼叫會於編譯期報錯 | [2] 可以，但只能用於 `int` 型別 | [3] 會把整個物件所有變數都變 `rand`
- **After**: [0] 可以，呼叫後就變成 `rand` 變數 | [1*] 不行，`rand_mode()` 僅適用於 `rand`/`randc` 變數 | [2] 可以，但只能用於 `int` 型別 | [3] 會把整個物件所有變數都變 `rand`

### 137. `sv-cv-95` Q4 (SV)
- **Question**: 查詢單一隨機變數 `tr.addr.rand_mode()` 與查詢整個物件 `tr.rand_mode()`，兩者的合法性有何差異？
- **Before**: [0] 兩者都不支援查詢狀態 | [1] 兩者都可不傳引數查詢 | [2*] `tr.addr.rand_mode()`（變數級）可當作函式不傳引數回傳 `0` 或 `1`；但 `tr.rand_mode()`（物件級）是 `task`/void 方法，**必須傳入 `0` 或 `1` 引數**，不可用來查詢！ | [3] 物件級可查詢，變數級不可查詢
- **After**: [0] 兩者都不支援查詢狀態 | [1] 兩者都可不傳引數查詢 | [2*] `tr.addr.rand_mode()`可當作函式不傳引數回傳 `0` 或 `1` | [3] 物件級可查詢，變數級不可查詢

### 138. `sv-cv-95` Q5 (SV)
- **Question**: 如果 `tr.rand_mode(0);` 把物件全變數關閉後，再單獨呼叫 `tr.data.rand_mode(1);`，請問此時哪些變數會在 `tr.randomize()` 時被隨機化？
- **Before**: [0] 編譯期報錯 | [1] 依然全部關閉，因為物件級優先度較高 | [2] 全部變數都會重新開啟 | [3*] 只有 `tr.data` 會被隨機化，其他所有變數維持原值不變
- **After**: [0] 編譯期報錯 | [1] 依然全部關閉，因為物件級優先度較高 | [2] 全部變數都會重新開啟 | [3*] 只有 `tr.data` 會被隨機化

### 139. `sv-cv-96` Q2 (SV)
- **Question**: 如果在 `randcase` 中所有分支的動態權重變數剛好全部等於 `0`（例如 `w1 = 0, w2 = 0`），模擬執行到此處會發生什麼？
- **Before**: [0*] 模擬器發出警告且不執行任何分支，程式繼續往下執行（不會崩潰） | [1] 觸發 `$fatal` 強制終止模擬 | [2] 陷入無窮迴圈 | [3] 平均各以 50% 執行其中一個分支
- **After**: [0*] 模擬器發出警告且不執行任何分支 | [1] 觸發 `$fatal` 強制終止模擬 | [2] 陷入無窮迴圈 | [3] 平均各以 50% 執行其中一個分支

### 140. `sv-cv-96` Q3 (SV)
- **Question**: 比較 `randcase` 與 `class` 內的 `dist` 約束，兩者最主要的適用情境差別為何？
- **Before**: [0*] `randcase` 用於直接按權重隨機選擇「**執行哪一段程式語句/呼叫哪個 task**」（不需建立類別）；`dist` 用於約束求解器決定「**隨機變數的數值分佈**」並可與其他複雜條件聯立求解 | [1] `randcase` 可以放在 `constraint` 區塊內 | [2] 兩者語法可以互相替換 | [3] `dist` 無法使用動態變數當作權重
- **After**: [0*] `randcase` 用於直接按權重隨機選擇「**執行哪一段程式語句/呼叫哪個 task**」 | [1] `randcase` 可以放在 `constraint` 區塊內 | [2] 兩者語法可以互相替換 | [3] `dist` 無法使用動態變數當作權重

### 141. `sv-cv-96` Q4 (SV)
- **Question**: 在 `randcase` 語句中，如果某個分支的權重表達式計算出**負數**（例如 `int w = -5;`）或 `X`/`Z`，會發生什麼問題？
- **Before**: [0] 編譯期直接報錯 | [1] 會反轉機率 | [2*] 權重被視為 32-bit 無號整數（負數 `-5` 會變成超大無號數 `4294967291`，幾乎 100% 霸佔抽中機會！）；含 `X`/`Z` 則視為 `0` 並警告！ | [3] 負數權重會安全當作 `0` 排除
- **After**: [0] 編譯期直接報錯 | [1] 會反轉機率 | [2*] 權重被視為 32-bit 無號整數 | [3] 負數權重會安全當作 `0` 排除

### 142. `sv-cv-96` Q5 (SV)
- **Question**: 在 `randcase` 的某個分支內是否可以寫 `break;`？它會產生什麼效果？
- **Before**: [0*] `randcase` 不是迴圈，單獨使用時不可寫 `break;`；若 `randcase` 包在 `for`/`while` 迴圈裡，在分支內寫 `break;` 會直接跳出外層迴圈 | [1] 編譯器一律忽略 `randcase` 內的 `break;` | [2] `break;` 會只跳出 `randcase` | [3] 每個分支結尾都必須寫 `break;` 防止 fall-through
- **After**: [0*] `randcase` 不是迴圈，單獨使用時不可寫 `break;` | [1] 編譯器一律忽略 `randcase` 內的 `break;` | [2] `break;` 會只跳出 `randcase` | [3] 每個分支結尾都必須寫 `break;` 防止 fall-through

### 143. `sv-cv-97` Q1 (SV)
- **Question**: 宣告 `rand bit [7:0] payload[];`（動態陣列），若在類別中完全沒有對 `payload.size()` 加約束，也未先 `new[N]`，直接呼叫 `randomize()` 後 `payload.size()` 會是多少？
- **Before**: [0*] `0`！（動態陣列若無 `.size()` 約束，求解器會維持其原本大小 `0`，不會自動給你隨機長度！） | [1] 隨機 `0..255` | [2] 編譯期報錯 | [3] 隨機 `1..64`
- **After**: [0*] `0`，（動態陣列若無 `.size()` 約束 | [1] 隨機 `0..255` | [2] 編譯期報錯 | [3] 隨機 `1..64`

### 144. `sv-cv-97` Q2 (SV)
- **Question**: 在約束 `constraint c { arr.sum() == 300; }` 中，若 `arr` 宣告為 `rand bit [7:0] arr[4];`，求解結果會出現什麼嚴重問題？
- **Before**: [0*] `arr.sum()` 預設以 8-bit 計算（最大值僅 255），永遠不可能等於 `300`，直接導致 UNSAT 無解失敗！必須寫 `arr.sum() with (int'(item)) == 300;` | [1] 正常求得四個總和為 300 的位元組 | [2] 編譯期語法錯誤 | [3] 自動擴寬為 16-bit 求解
- **After**: [0*] `arr.sum()` 預設以 8-bit 計算 | [1] 正常求得四個總和為 300 的位元組 | [2] 編譯期語法錯誤 | [3] 自動擴寬為 16-bit 求解

### 145. `sv-cv-97` Q3 (SV)
- **Question**: 能否直接將一個 **Associative Array**（例如 `rand int mem[bit [31:0]];`）加上 `mem.size() == 10;` 交給求解器自動產生 10 個隨機鍵值對？
- **Before**: [0] Associative Array 連 Value 都不能隨機化 | [1] 可以，求解器會自動生出 10 個隨機鍵 | [2] 只要鍵是 `string` 就能自動生鍵 | [3*] 不能！對 `rand` Associative Array，求解器只會隨機化**已經存在之鍵**對應的 Value，**不會**新增或刪除任何鍵！
- **After**: [0] Associative Array 連 Value 都不能隨機化 | [1] 可以，求解器會自動生出 10 個隨機鍵 | [2] 只要鍵是 `string` 就能自動生鍵 | [3*] 不能，對 `rand` Associative Array

### 146. `sv-cv-97` Q4 (SV)
- **Question**: 在 `class Packet; rand SubItem items[]; endclass` 中，若想隨機化 `items` 裡各個 `SubItem` 的欄位，在呼叫 `pkt.randomize()` 前必須先做好什麼準備？
- **Before**: [0] 將 `items` 改用 `randc` | [1*] 必須先 `items = new[N]` 並用 `foreach (items[i]) items[i] = new();` 把每個子物件實例先建好（因為 Constraint Solver 不會代為呼叫子物件建構子 `new()`！） | [2] 把 `SubItem` 改成 `static` | [3] 什麼都不用做，只要寫 `items.size() == 4;` 求解器會自動 `new()` 出 4 個 `SubItem`
- **After**: [0] 將 `items` 改用 `randc` | [1*] 必須先 `items = new[N]` 並用 `foreach (items[i]) items[i] = new();` 把每個子物件實例先建好 | [2] 把 `SubItem` 改成 `static` | [3] 什麼都不用做，只要寫 `items.size() == 4;` 求解器會自動 `new()` 出 4 個 `SubItem`

### 147. `sv-cv-97` Q5 (SV)
- **Question**: 宣告 `randc int arr[4];`（企圖對整個 Unpacked 陣列使用 `randc` 修飾詞）在 IEEE 1800 中是否合法？
- **Before**: [0*] 非法！`randc` 僅能修飾單一純量/位元向量/列舉變數，不允許套用於 Unpacked 陣列（若要元素互異請改用 `rand` + `unique { arr }`） | [1] 僅在 Queue 上合法 | [2] 合法，陣列所有元素永遠不重複 | [3] 合法，且每 4 次循環一次
- **After**: [0*] 非法，`randc` 僅能修飾單一純量/位元向量/列舉變數 | [1] 僅在 Queue 上合法 | [2] 合法，陣列所有元素永遠不重複 | [3] 合法，且每 4 次循環一次

### 148. `sv-cv-98` Q2 (SV)
- **Question**: 在 `constraint c { b == calc(a); }` 中呼叫使用者自訂函式 `calc(a)`，求解器會如何處理 `a` 與 `b` 的求解順序與函式限制？
- **Before**: [0*] 函式不可含副作用（不可改成員變數或消耗時間），且求解器會先解出輸入引數 `a`，再代入 `calc(a)` 計算出結果來約束 `b`（單向而非雙向！） | [1] 函式內必須使用 `task` | [2] 約束區塊完全禁止呼叫任何使用者自訂函式 | [3] 求解器會反向推導 `calc` 內部程式碼雙向求解 `a`
- **After**: [0*] 函式不可含副作用，且求解器會先解出輸入引數 `a`，再代入 `calc(a)` 計算出結果來約束 `b` | [1] 函式內必須使用 `task` | [2] 約束區塊完全禁止呼叫任何使用者自訂函式 | [3] 求解器會反向推導 `calc` 內部程式碼雙向求解 `a`

### 149. `sv-cv-98` Q3 (SV)
- **Question**: 若想約束一個 8-bit 隨機變數 `rand bit [7:0] oh;` 永遠是 One-Hot（恰好只有 1 個位元為 `1`），下列哪條約束最精簡正確？
- **Before**: [0*] `$countones(oh) == 1;`（或 `$onehot(oh);`） | [1] `oh & (oh - 1) == 0;` | [2] `unique { oh };` | [3] `oh == 1;`
- **After**: [0*] `$countones(oh) == 1;` | [1] `oh & (oh - 1) == 0;` | [2] `unique { oh };` | [3] `oh == 1;`

### 150. `sv-cv-98` Q5 (SV)
- **Question**: 在類別中撰寫了兩個不同名稱的約束區塊 `constraint c1 { x > 10; }` 與 `constraint c2 { x < 20; }`，呼叫 `randomize()` 時兩者呈現什麼邏輯關係？
- **Before**: [0*] 邏輯交集（AND）：求解器必須**同時滿足** `c1` 與 `c2`（即 `11..19`） | [1] 邏輯聯集（OR）：滿足其中之一即可 | [2] 每次隨機挑其中一個區塊生效 | [3] 後寫的 `c2` 自動覆蓋 `c1`
- **After**: [0*] 邏輯交集：求解器必須**同時滿足** `c1` 與 `c2` | [1] 邏輯聯集（OR）：滿足其中之一即可 | [2] 每次隨機挑其中一個區塊生效 | [3] 後寫的 `c2` 自動覆蓋 `c1`

### 151. `sv-cv-100` Q1 (SV)
- **Question**: 在 `class Txn; rand int x; constraint c { x inside {[0:10]}; } endclass` 中，先執行 `tr.randomize() with { x == 5; };`，接著立刻再執行一次無 `with` 的 `tr.randomize();`。第二次的 `x` 會被限制等於 5 嗎？
- **Before**: [0] 會，直到呼叫 `constraint_mode(0)` | [1] 會，`with` 會永久寫入 `tr` 物件 | [2] 第二次會隨機排除 `5` | [3*] 不會！Inline `with` 約束僅對該次呼叫一次性生效，第二次呼叫會恢復原約束 `[0:10]` 均勻隨機
- **After**: [0] 會，直到呼叫 `constraint_mode(0)` | [1] 會，`with` 會永久寫入 `tr` 物件 | [2] 第二次會隨機排除 `5` | [3*] 不會，Inline `with` 約束僅對該次呼叫一次性生效

### 152. `sv-cv-100` Q3 (SV)
- **Question**: 當 `obj.randomize() with { ... }` 裡的 inline 約束與物件內某條**硬約束**互相矛盾時，會發生什麼？
- **Before**: [0] 自動隨機選其中一條生效 | [1] Inline 約束優先度較高，自動蓋過物件內硬約束 | [2*] 求解失敗 (UNSAT)，`randomize()` 回傳 `0` 且不更新物件欄位（inline 約束不會自動覆寫硬約束！） | [3] 編譯期報錯
- **After**: [0] 自動隨機選其中一條生效 | [1] Inline 約束優先度較高，自動蓋過物件內硬約束 | [2*] 求解失敗 (UNSAT) | [3] 編譯期報錯

### 153. `sv-cv-102` Q1 (SV)
- **Question**: 約束 `(vec & (vec << 1)) == 0` 對 8-bit 向量 `rand bit [7:0] vec;` 所施加的位元特性是什麼？
- **Before**: [0] 強制 `vec` 必須全為 `0` | [1] 禁止出現相鄰的兩個 `0` | [2] 強制 `vec` 必須是 2 的冪次 | [3*] 禁止 `vec` 中出現任何相鄰的兩個 `1`（即不會有 `11` 子模式）
- **After**: [0] 強制 `vec` 必須全為 `0` | [1] 禁止出現相鄰的兩個 `0` | [2] 強制 `vec` 必須是 2 的冪次 | [3*] 禁止 `vec` 中出現任何相鄰的兩個 `1`

### 154. `sv-cv-102` Q2 (SV)
- **Question**: 在 AXI 協定中要求單筆 Burst 傳輸不可跨越 4KB 邊界（`0x1000`）。假設起始位址為 `addr`（16-bit）、總傳輸位元組數為 `bytes`（>= 1），哪一條約束精確表達「不跨 4KB 邊界」？
- **Before**: [0] `addr[11:0] == 0;` | [1*] `addr[15:12] == ((addr + bytes - 1) >> 12);`（或 `(addr % 4096) + bytes <= 4096`） | [2] `bytes == 4096;` | [3] `addr + bytes < 4096;`
- **After**: [0] `addr[11:0] == 0;` | [1*] `addr[15:12] == ((addr + bytes - 1) >> 12);` | [2] `bytes == 4096;` | [3] `addr + bytes < 4096;`

### 155. `sv-cv-102` Q3 (SV)
- **Question**: 欲約束 16-bit 無號數 `rand bit [15:0] x;` 成為 **2 的冪次**（1, 2, 4, ..., 32768），寫成 `constraint c { (x & (x - 1)) == 0; }` 會漏掉哪個邊界陷阱？
- **Before**: [0] 無法產生偶數 | [1*] 漏排除 `x == 0`！（因為 `0 & 16'hFFFF == 0` 也滿足該式，必須加上 `x != 0;` 或直接用 `$onehot(x);`） | [2] 會排除掉 `32768` | [3] 漏排除 `x == 1`
- **After**: [0] 無法產生偶數 | [1*] 漏排除 `x == 0` | [2] 會排除掉 `32768` | [3] 漏排除 `x == 1`

### 156. `sv-cv-103` Q1 (SV)
- **Question**: 若約束寫成 `constraint c { (a == 1) -> (b == 5); }`，且在外部呼叫 `obj.randomize() with { b == 3; }`，請問求解後 `a` 的值會是什麼？
- **Before**: [0] `b` 會被強迫改成 `5` | [1*] `a` 必然不等於 `1`（雙向逆否推論：因 `b == 3 != 5`，故 `a` 不能為 `1`） | [2] `a` 仍可能等於 `1`，因為 `->` 是單向的 | [3] 必定報 UNSAT 失敗
- **After**: [0] `b` 會被強迫改成 `5` | [1*] `a` 必然不等於 `1` | [2] `a` 仍可能等於 `1`，因為 `->` 是單向的 | [3] 必定報 UNSAT 失敗

### 157. `sv-cv-103` Q2 (SV)
- **Question**: 在約束 `constraint c { (sel == 1) -> { a == 1; b == 2; } }` 中，若 `sel == 0`，請問 `a` 與 `b` 會受到這條約束的限制嗎？
- **Before**: [0] 編譯報錯，`->` 後面不能接 `{ ... }` | [1*] 完全不受限制！前件 `sel == 1` 為假時，`->` 蘊含式自動成立，`a` 與 `b` 可自由取其他約束允許的任意值 | [2] `a` 必不等於 `1` 且 `b` 必不等於 `2` | [3] `a` 與 `b` 都會被強制清零
- **After**: [0] 編譯報錯，`->` 後面不能接 `{ ... }` | [1*] 完全不受限制，前件 `sel == 1` 為假時 | [2] `a` 必不等於 `1` 且 `b` 必不等於 `2` | [3] `a` 與 `b` 都會被強制清零

### 158. `sv-cv-103` Q3 (SV)
- **Question**: 下列關於 `constraint` 區塊內 `if-else` 與 `->` 的語法差異，何者正確？
- **Before**: [0] `if-else` 必須使用 `begin ... end` 包圍多條約束 | [1] `->` 的優先度高於 `==`，因此 `a == 1 -> b == 2` 不必加括號也不會錯 | [2*] 語意完全相同（皆為雙向約束），但當有正反互斥條件時 `if-else` 只需寫一次判斷式較不易漏寫反向條件；且約束內的多語句區塊使用大括號 `{ ... }` 而非 `begin ... end` | [3] `if-else` 不受雙向求解影響
- **After**: [0] `if-else` 必須使用 `begin ... end` 包圍多條約束 | [1] `->` 的優先度高於 `==`，因此 `a == 1 -> b == 2` 不必加括號也不會錯 | [2*] 語意完全相同，但當有正反互斥條件時 `if-else` 只需寫一次判斷式較不易漏寫反向條件 | [3] `if-else` 不受雙向求解影響

### 159. `sv-cv-103` Q4 (SV)
- **Question**: 在 `rand bit a, b; constraint c { (a == 1) -> (b == 1); (b == 1) -> (a == 1); }` 中，`(a, b)` 的合法解集合有哪些？
- **Before**: [0] 全部 4 種皆合法 | [1*] 僅 `(0, 0)` 與 `(1, 1)`（等價於 `a == b` 或雙向當且僅當） | [2] `(0, 0)`, `(0, 1)`, `(1, 1)` | [3] 僅 `(1, 1)`
- **After**: [0] 全部 4 種皆合法 | [1*] 僅 `(0, 0)` 與 `(1, 1)` | [2] `(0, 0)`, `(0, 1)`, `(1, 1)` | [3] 僅 `(1, 1)`

### 160. `sv-cv-103` Q5 (SV)
- **Question**: 假設 `rand bit is_err; rand bit [3:0] code; constraint c { if (is_err) code inside {[1:15]}; else code == 0; }`，在未加 `solve...before` 時，抽到 `is_err == 0`（正常無錯）的機率是多少？
- **Before**: [0] `0%` | [1] `15 / 16` | [2*] `1 / 16`（約 6.25%） | [3] `50%`
- **After**: [0] `0%` | [1] `15 / 16` | [2*] `1 / 16` | [3] `50%`

### 161. `sv-cv-104` Q2 (SV)
- **Question**: 兩個 rand 變數 a、b 都是 2-bit 無號值，合法值各為 0、1、2、3；唯一限制是 `a == 0 -> b == 0;`。若約束中寫 `solve b before a;`，且求解器按標準先均勻選擇 b 的合法值，再對 a 的剩餘合法值均勻求解，`P(a == 0, b == 0)` 為多少？
- **Before**: [0] `1/4` | [1*] `1/16`（先均勻抽 `b` 得 `P(b=0) = 1/4`；在 `b=0` 時 `a` 可取 0,1,2,3 共 4 種，故 `P(a=0 | b=0) = 1/4`，相乘得 `1/16`！） | [2] `1/2` | [3] `1/13`
- **After**: [0] `1/4` | [1*] `1/16` | [2] `1/2` | [3] `1/13`

### 162. `sv-cv-104` Q3 (SV)
- **Question**: 下列哪條 `solve...before` 敘述在 IEEE 1800 中是「語法或語意非法」的？
- **Before**: [0] `solve a, b before c, d;` | [1*] `solve (a + b) before c;`（不可對複合表達式使用，兩側僅能是 `rand` 變數識別字） | [2] `solve a before b; solve b before c;` | [3] `solve s.field1 before s.field2;`
- **After**: [0] `solve a, b before c, d;` | [1*] `solve (a + b) before c;` | [2] `solve a before b; solve b before c;` | [3] `solve s.field1 before s.field2;`

### 163. `sv-cv-104` Q4 (SV)
- **Question**: 如果約束中寫了 `constraint c { (a == 1) -> (b == 1); b == 0; solve a before b; }`，求解器在階段 1 抽 `a` 時有可能不小心抽到 `a = 1` 進而害整個 `randomize()` 失敗嗎？
- **Before**: [0] 編譯期報錯 | [1] 有一半機率抽到 `a=1` 而失敗回傳 0 | [2*] 絕不可能！求解器永遠先求整體的合法解投影（發現只有 `a == 0` 有解），再套用 `solve...before` 的機率順序，因此必然 100% 抽到 `(a=0, b=0)` 成功！ | [3] 會忽略 `b == 0`
- **After**: [0] 編譯期報錯 | [1] 有一半機率抽到 `a=1` 而失敗回傳 0 | [2*] 絕不可能，求解器永遠先求整體的合法解投影，再套用 `solve...before` 的機率順序 | [3] 會忽略 `b == 0`

### 164. `sv-cv-104` Q5 (SV)
- **Question**: 若同時對 `a` 寫了 `a dist { 0 := 80, 1 := 20 };` 以及 `(a == 0) -> (b == 0);`，還需要寫 `solve a before b;` 嗎？
- **Before**: [0] 加上去會讓 `dist` 失效 | [1] 不需要，`dist` 自己就會自動強制先求解 `a` | [2] 編譯報錯，`dist` 與 `solve...before` 不能並用 | [3*] **非常需要！** 若沒寫 `solve a before b`，`dist` 的 80/20 權重仍會與 `b` 的解空間數量互相稀釋扭曲；搭配 `solve a before b` 才能保證 `a` 嚴格呈現 80% vs 20%！
- **After**: [0] 加上去會讓 `dist` 失效 | [1] 不需要，`dist` 自己就會自動強制先求解 `a` | [2] 編譯報錯，`dist` 與 `solve...before` 不能並用 | [3*] **非常需要，** 若沒寫 `solve a before b`

### 165. `sv-cv-105` Q2 (SV)
- **Question**: 在 `constraint` 區塊內撰寫 `foreach (arr[i])` 搭配 `arr.size() inside {[2:5]};` 時，求解器處理 `arr.size()` 與 `foreach` 元素的順序為何？
- **Before**: [0*] 先求解 `arr.size()` 確定展開數量，再展開並求解各元素約束（即 `arr.size()` 隱式優先於元素值求解） | [1] 無法在同一個類別裡同時約束 `size()` 與 `foreach` | [2] 元素數量固定取平均值 3 | [3] 先隨機填完元素再決定 `size()`
- **After**: [0*] 先求解 `arr.size()` 確定展開數量，再展開並求解各元素約束 | [1] 無法在同一個類別裡同時約束 `size()` 與 `foreach` | [2] 元素數量固定取平均值 3 | [3] 先隨機填完元素再決定 `size()`

### 166. `sv-cv-105` Q3 (SV)
- **Question**: 在 `constraint` 區塊內的 `foreach (a[i])` 裡面，能否使用 `break` 或 `continue` 語句？
- **Before**: [0] 可以自由使用 `break` 與 `continue` | [1] 只有在固定陣列裡才可以用 `break` | [2*] 不能！`constraint` 內的 `foreach` 是宣告式展開（而非執行期流程迴圈），不允許使用 `break`、`continue` 或 `return`，條件過濾請直接用 `if (...)` 或 `->`！ | [3] 只能使用 `continue` 不能用 `break`
- **After**: [0] 可以自由使用 `break` 與 `continue` | [1] 只有在固定陣列裡才可以用 `break` | [2*] 不能，`constraint` 內的 `foreach` 是宣告式展開 | [3] 只能使用 `continue` 不能用 `break`

### 167. `sv-cv-105` Q4 (SV)
- **Question**: 若想對一個 4 元素陣列 `rand int a[4];` 寫出「所有元素兩兩互不相等」，除了使用 IEEE 1800-2012 的 `unique { a };` 之外，用巢狀 `foreach` 該怎麼寫？
- **Before**: [0] `foreach (a[i]) a[i] != a[i];` | [1] `foreach (a[i, j]) a[i] != a[j];` | [2] `foreach (a[i]) a[i] != 0;` | [3*] `foreach (a[i]) foreach (a[j]) if (i != j) a[i] != a[j];`（或更省一半約束量的 `if (i < j) a[i] != a[j];`）
- **After**: [0] `foreach (a[i]) a[i] != a[i];` | [1] `foreach (a[i, j]) a[i] != a[j];` | [2] `foreach (a[i]) a[i] != 0;` | [3*] `foreach (a[i]) foreach (a[j]) if (i != j) a[i] != a[j];`

### 168. `sv-cv-106` Q1 (SV)
- **Question**: 在類別中宣告了 `static constraint c_err { err == 0; }`，若測試用例執行了 `pkt1.c_err.constraint_mode(0);`，接著建立一個全新的物件 `pkt3 = new();`，請問 `pkt3.c_err.constraint_mode()` 的狀態為何？
- **Before**: [0] `1`（新建立的物件會重置回預設開啟） | [1] 編譯期報錯 | [2*] `0`（關閉！因為 `static constraint` 的啟用開關是全類別共享的，對未來才建構的新物件也生效） | [3] 只有在 `pkt1` 還沒被 GC 回收前才為 `0`
- **After**: [0] `1`（新建立的物件會重置回預設開啟） | [1] 編譯期報錯 | [2*] `0`（關閉 | [3] 只有在 `pkt1` 還沒被 GC 回收前才為 `0`

### 169. `sv-cv-106` Q2 (SV)
- **Question**: 比較 `static constraint` 與一般 `constraint` 在「約束主體內可存取哪些變數」上有何差異？
- **Before**: [0] `static constraint` 不能使用 `inside` 與 `dist` | [1] `static constraint` 不可在子類中覆寫 | [2*] **沒有差異！** `static constraint` 內部依然可以正常約束該物件的非 static `rand` 屬性（`static` 修飾的僅是「開關狀態全域共享」，不像 `static function` 不能存取非 static 變數！） | [3] `static constraint` 只能約束 `static` 變數
- **After**: [0] `static constraint` 不能使用 `inside` 與 `dist` | [1] `static constraint` 不可在子類中覆寫 | [2*] **沒有差異 | [3] `static constraint` 只能約束 `static` 變數

### 170. `sv-cv-106` Q4 (SV)
- **Question**: 如果在父類宣告了 `static constraint c_rule { ... }`，子類覆寫了同名約束但忘記加上 `static`（只寫 `constraint c_rule { ... }`），編譯器會怎麼處理？
- **Before**: [0] 自動刪除父類約束 | [1] 兩條約束同時生效 | [2] 自動轉成非 static | [3*] 編譯期報錯或違規！覆寫父類約束時必須保持 `static` 屬性一致（父類為 `static` 子類同名覆寫亦須為 `static`，反之亦然）
- **After**: [0] 自動刪除父類約束 | [1] 兩條約束同時生效 | [2] 自動轉成非 static | [3*] 編譯期報錯或違規

### 171. `sv-cv-106` Q5 (SV)
- **Question**: 在同一個測試平台同時跑兩條並行流量：Ch0 要跑「正常模式 (`err == 0`)」，Ch1 要跑「錯誤注入模式 (`err == 1`)」。應該把 `c_no_err` 宣告成一般 `constraint` 還是 `static constraint`？
- **Before**: [0] 應該改成 `pure constraint` | [1*] **一般非 static `constraint`**！若誤用 `static constraint`，Ch1 關閉 `c_no_err` 會把 Ch0 的也一起關掉造成串擾！ | [2] `static constraint` | [3] 兩者完全沒有差別
- **After**: [0] 應該改成 `pure constraint` | [1*] **一般非 static `constraint`** | [2] `static constraint` | [3] 兩者完全沒有差別

### 172. `sv-cv-107` Q1 (SV)
- **Question**: 在同一個類別中依序寫了 `constraint c1 { soft x == 5; }` 與 `constraint c2 { soft x == 10; }`（注意兩條皆為 `soft` 且位於同一類別），呼叫 `randomize()` 會得到什麼結果？
- **Before**: [0*] 求解成功且 `x == 10`（同類別內互相衝突的 `soft` 約束，較後宣告者優先權較高而勝出！） | [1] 隨機 50% 得 5、50% 得 10 | [2] 發生衝突回傳 `0` (UNSAT) | [3] `x == 5`（先宣告者勝出）
- **After**: [0*] 求解成功且 `x == 10` | [1] 隨機 50% 得 5、50% 得 10 | [2] 發生衝突回傳 `0` (UNSAT) | [3] `x == 5`（先宣告者勝出）

### 173. `sv-cv-107` Q2 (SV)
- **Question**: 如果父類 `Base` 寫了一條**硬約束** `constraint c_hard { x < 10; }`，而外部呼叫 `obj.randomize() with { soft x == 50; }`（Inline 寫的是 `soft`），結果為何？
- **Before**: [0*] 求解成功且 `x < 10`！因為任何 Hard Constraint 的優先權都高於所有 `soft` 約束，所以 inline 的 `soft x == 50` 會被自動捨棄 | [1] 發生 UNSAT 回傳 `0` | [2] 求解成功且 `x == 50`（因為 inline 優先權最高） | [3] 編譯期報錯
- **After**: [0*] 求解成功且 `x < 10` | [1] 發生 UNSAT 回傳 `0` | [2] 求解成功且 `x == 50`（因為 inline 優先權最高） | [3] 編譯期報錯

### 174. `sv-cv-107` Q3 (SV)
- **Question**: 如果兩個 `soft` 約束寫成 `soft x inside {[0:10]};`（低優先）與 `soft x inside {[5:15]};`（高優先），因為兩者**有交集 `[5:10]` 並不衝突**，求解器會怎麼解 `x`？
- **Before**: [0] 報 UNSAT | [1] 直接丟棄第一條，`x` 落在 `[5:15]` | [2] `x` 固定等於 `5` | [3*] 兩條 `soft` 約束**同時滿足**，`x` 落在交集 `[5:10]` 中！（只有在無交集發生衝突時，高優先級才會捨棄低優先級 `soft`）
- **After**: [0] 報 UNSAT | [1] 直接丟棄第一條，`x` 落在 `[5:15]` | [2] `x` 固定等於 `5` | [3*] 兩條 `soft` 約束**同時滿足**

### 175. `sv-cv-107` Q4 (SV)
- **Question**: 寫出 `constraint c { soft a == 1; b == 2; }` 時，關鍵字 `soft` 的作用範圍涵蓋 `b == 2;` 嗎？
- **Before**: [0*] 不涵蓋！`soft` 只修飾緊接著的那一條單一約束表達式（`a == 1`），`b == 2` 依然是硬約束！每條軟約束都必須各自加上 `soft` | [1] 編譯期報錯，不可在同一個區塊混寫 soft 與 hard | [2] 會把 `b == 2` 也變成預設軟約束 | [3] 涵蓋整個 `constraint c` 區塊裡的所有語句
- **After**: [0*] 不涵蓋，`soft` 只修飾緊接著的那一條單一約束表達式 | [1] 編譯期報錯，不可在同一個區塊混寫 soft 與 hard | [2] 會把 `b == 2` 也變成預設軟約束 | [3] 涵蓋整個 `constraint c` 區塊裡的所有語句

### 176. `sv-cv-107` Q5 (SV)
- **Question**: 如果在設計類別時把所有約束（連硬體協定底線如「位址必須 4-byte 對齊」）都亂設成 `soft`，會帶來什麼驗證風險？
- **Before**: [0*] 當測試工程師不小心在 inline `with` 寫錯數值時，本應立刻報 UNSAT 提醒的錯誤會被靜默吃掉並偷偷破壞協定底線，造成難以察覺的無效測試！ | [1] 會造成模擬器編譯失敗 | [2] 會讓 `randomize()` 速度變快 | [3] 沒有任何風險，全部設 `soft` 是最佳實踐
- **After**: [0*] 當測試工程師不小心在 inline `with` 寫錯數值時 | [1] 會造成模擬器編譯失敗 | [2] 會讓 `randomize()` 速度變快 | [3] 沒有任何風險，全部設 `soft` 是最佳實踐

### 177. `sv-cv-109` Q1 (SV)
- **Question**: 在匯流排交易約束中，為了確保 4-byte (`size == 2`) 傳輸對齊 4-byte 邊界，寫了 `(size == 2) -> (addr[1:0] == 2'b00);`。為何建議同時加上 `solve size before addr;`？
- **Before**: [0] 不加會編譯報錯 | [1] `solve size before addr` 會讓 `addr` 永遠等於 `0` | [2*] 因為 `size == 0`（1-byte 不需對齊）的合法 `addr` 數量是 `size == 2`（4-byte 對齊）的 4 倍！不加 `solve size before addr` 會導致 1-byte 傳輸機率被放大 4 倍、4-byte 傳輸嚴重偏少 | [3] 不加會讓 `addr` 無法對齊
- **After**: [0] 不加會編譯報錯 | [1] `solve size before addr` 會讓 `addr` 永遠等於 `0` | [2*] 因為 `size == 0`的合法 `addr` 數量是 `size == 2`的 4 倍 | [3] 不加會讓 `addr` 無法對齊

### 178. `sv-cv-109` Q2 (SV)
- **Question**: 在約束 1KB 頁邊界 `(addr[9:0] + (len * (1 << size))) <= 1024` 中，為何右側常數必須寫成足夠寬度（如 `11'd1024` 或 32-bit `1024`），而不能把左式截斷在 10-bit 運算？
- **Before**: [0] 因為 `addr[9:0]` 是有號數 | [1] 因為 `1024` 無法用 32-bit 表示 | [2*] 因為 10-bit 無號數最大值只有 `1023`，相加超過 `1023` 會溢位回繞成小數，導致實際已經跨頁的位址誤判為 `<= 1024`！ | [3] 因為移位運算子 `<<` 不能出現在約束中
- **After**: [0] 因為 `addr[9:0]` 是有號數 | [1] 因為 `1024` 無法用 32-bit 表示 | [2*] 因為 10-bit 無號數最大值只有 `1023` | [3] 因為移位運算子 `<<` 不能出現在約束中

### 179. `sv-cv-109` Q4 (SV)
- **Question**: 如果在 BusTransaction 約束中，把 32-bit `addr` 設為 `addr inside {[32'h4000_0000 : 32'h4000_3FFF]}`，卻在某個測試裡以 inline `with { addr == 32'h8000_0000; }` 測試越界解碼錯誤 (DECERR)，該怎麼避免 UNSAT？
- **Before**: [0] 直接把 `addr` 改為 `randc` | [1] 加上 `solve addr before burst` | [2*] 將 `c_addr_range` 設為 `soft`，或在該測試先呼叫 `tr.c_addr_range.constraint_mode(0)` 關閉合法區段約束 | [3] 改用 `std::randomize`
- **After**: [0] 直接把 `addr` 改為 `randc` | [1] 加上 `solve addr before burst` | [2*] 將 `c_addr_range` 設為 `soft` | [3] 改用 `std::randomize`

### 180. `sv-cv-109` Q5 (SV)
- **Question**: 在匯流排交易中，若 `write == 0`（讀取交易），`wstrb`（寫入位元組致能遮罩）無意義，但當 `write == 1`（寫入交易）時至少要有 1 個 Byte 致能。這條規則應如何撰寫？
- **Before**: [0*] `(write == 1'b1) -> (wstrb != '0);`（搭配 `solve write before wstrb;` 避免影響讀寫比例） | [1] `wstrb != 0;`（會影響讀取交易） | [2] `unique { write, wstrb };` | [3] `write = (wstrb != 0);`（約束不能用 `=`）
- **After**: [0*] `(write == 1'b1) -> (wstrb != '0);` | [1] `wstrb != 0;`（會影響讀取交易） | [2] `unique { write, wstrb };` | [3] `write = (wstrb != 0);`（約束不能用 `=`）

### 181. `sv-cv-110` Q1 (SV)
- **Question**: 在記憶體分區約束中，為何宣告 `part_start`、`part_size` 與 `part_gap` 時使用 `int unsigned`（無號 32-bit）遠比有號 `int` 安全？
- **Before**: [0] `int` 不支援 `.sum()` 方法 | [1] `int unsigned` 可以存 64-bit 位址 | [2] `int` 不能放進動態陣列 | [3*] 有號 `int` 允許負數，若忘記為每個元素補上 `>= 0` 約束，求解器會輕易產生負的 `part_size` 或負的 `part_gap` 讓總和變小並造成分區往回重疊！
- **After**: [0] `int` 不支援 `.sum()` 方法 | [1] `int unsigned` 可以存 64-bit 位址 | [2] `int` 不能放進動態陣列 | [3*] 有號 `int` 允許負數

### 182. `sv-cv-110` Q2 (SV)
- **Question**: 若 RAM 總大小為 `2048` bytes，我們約束 `num_parts inside {[4:8]}` 且每個 `part_size[i] inside {[512:1024]}`，呼叫 `randomize()` 時 `num_parts` 實際上只會抽到哪些數值？
- **Before**: [0] 會直接報 UNSAT 失敗 | [1] 隨機抽到 `4..8` 並截斷最後幾區 | [2] 每個分區自動縮小成 256B | [3*] 只會抽到 `4`（且每個分區必為 512B）！因為當 `num_parts >= 5` 時，最小總和 `5 * 512 = 2560 > 2048` 全部無解，求解器會自動壓縮回唯一有解的 `num_parts == 4`
- **After**: [0] 會直接報 UNSAT 失敗 | [1] 隨機抽到 `4..8` 並截斷最後幾區 | [2] 每個分區自動縮小成 256B | [3*] 只會抽到 `4`

### 183. `sv-cv-110` Q3 (SV)
- **Question**: 在 `MemPartitioner` 中，如果把 `part_start` 的計算從 `constraint` 移到 `post_randomize()` 用簡單 `for` 迴圈累加計算，有什麼實務好處？
- **Before**: [0] 完全沒有差別 | [1] 把 `part_start` 移到 `post_randomize()` 才能避免重疊 | [2*] 大幅減少 SAT/SMT 求解器的聯立變數與加法方程式數量，讓分區數擴大到數百區時求解速度提升數十倍，且結果 100% 確定無誤！ | [3] `part_start` 語法上本來就不能寫在 `constraint` 裡
- **After**: [0] 完全沒有差別 | [1] 把 `part_start` 移到 `post_randomize()` 才能避免重疊 | [2*] 大幅減少 SAT/SMT 求解器的聯立變數與加法方程式數量 | [3] `part_start` 語法上本來就不能寫在 `constraint` 裡

### 184. `sv-cv-110` Q4 (SV)
- **Question**: 在 `constraint c { (part_size.sum() + part_gap.sum()) <= ram_size; }` 中，如果 `part_size` 與 `part_gap` 都是 32-bit `int unsigned` 且沒約束單項上限，可能潛藏什麼算術陷阱？
- **Before**: [0*] 多個超大 32-bit 無號數相加可能發生 32-bit 溢位回繞（例如 `0x8000_0000 + 0x8000_0000 == 0 <= 2048`！），因此必須限制每個元素合理上界（或轉 `longint unsigned` 累加）！ | [1] 兩個 `.sum()` 不能相加 | [2] 求解器會自動用無限精度大數運算 | [3] 32-bit 無號數永遠不會溢位
- **After**: [0*] 多個超大 32-bit 無號數相加可能發生 32-bit 溢位回繞 | [1] 兩個 `.sum()` 不能相加 | [2] 求解器會自動用無限精度大數運算 | [3] 32-bit 無號數永遠不會溢位

### 185. `sv-cv-126` Q1 (SV)
- **Question**: 下列 `initial` 從時間 0 開始執行，`"Step2"` 會在哪個時間點印出？
`initial begin fork #10 $display("[%0t] Step1", $time); #5; $display("[%0t] Step2", $time); join end`
- **Before**: [0*] `0 ns`！（因為 `#5;` 與 `$display("Step2")` 沒有用 `begin...end` 包在一起，在 `fork` 裡各自成為獨立平行執行緒，`$display("Step2")` 在 t=0 直接就印了！） | [1] `10 ns` | [2] `15 ns` | [3] `5 ns`
- **After**: [0*] `0 ns` | [1] `10 ns` | [2] `15 ns` | [3] `5 ns`

### 186. `sv-cv-126` Q2 (SV)
- **Question**: 在 `fork begin #15; end begin #30; end begin #10; end join` 中，整個 `fork...join` 區塊耗費的總模擬時間為多少？
- **Before**: [0*] `30 ns`（等於所有平行子執行緒中最慢那條的耗時 `max(15, 30, 10)`） | [1] `0 ns` | [2] `55 ns`（全部相加） | [3] `10 ns`（最短那條）
- **After**: [0*] `30 ns` | [1] `0 ns` | [2] `55 ns`（全部相加） | [3] `10 ns`（最短那條）

### 187. `sv-cv-126` Q3 (SV)
- **Question**: 在 `function` 內部能否使用 `fork ... join`？
- **Before**: [0*] 禁止使用 `fork...join` 與 `fork...join_any`（因 `function` 規定必須在零模擬時間返回，不可阻塞等待子執行緒），但 IEEE 1800 允許在 `function` 內使用**不阻塞的 `fork...join_none`** 來派生背景任務！ | [1] 只有 `fork...join` 允許 | [2] 三種 `fork` 在 `function` 內全部都禁止 | [3] 三種 `fork` 在 `function` 內全部都允許
- **After**: [0*] 禁止使用 `fork...join` 與 `fork...join_any` | [1] 只有 `fork...join` 允許 | [2] 三種 `fork` 在 `function` 內全部都禁止 | [3] 三種 `fork` 在 `function` 內全部都允許

### 188. `sv-cv-126` Q4 (SV)
- **Question**: 在 `fork` 區塊內，若兩條子執行緒同時在 `t=10ns` 對同一個共享變數 `cnt` 執行 `cnt = cnt + 1;`，下列敘述何者正確？
- **Before**: [0] 模擬器保證左邊的執行緒永遠比右邊先跑 | [1] 硬體自動加鎖保護 | [2] 編譯期報錯禁止存取共享變數 | [3*] 在單時間點產生執行順序不確定性（若跨時間步讀取-修改-寫入甚至會發生資料競爭），多執行緒修改共享資源應使用 `semaphore` 保護或透過 `mailbox` 傳遞
- **After**: [0] 模擬器保證左邊的執行緒永遠比右邊先跑 | [1] 硬體自動加鎖保護 | [2] 編譯期報錯禁止存取共享變數 | [3*] 在單時間點產生執行順序不確定性

### 189. `sv-cv-126` Q5 (SV)
- **Question**: 如果 `fork ... join` 裡面完全沒有寫任何語句（空的 `fork join`），執行時會如何？
- **Before**: [0] 延遲 1 個時間步 | [1] 永久死鎖卡死 | [2] 編譯期報錯 | [3*] 立即通過不消耗模擬時間（0 條子執行緒需要等待）
- **After**: [0] 延遲 1 個時間步 | [1] 永久死鎖卡死 | [2] 編譯期報錯 | [3*] 立即通過不消耗模擬時間

### 190. `sv-cv-127` Q4 (SV)
- **Question**: 如果父執行緒在 `initial` 裡用 `fork...join_none` 啟動了子執行緒（需要跑 20ns），父執行緒自己**立刻走到 `end`**（沒呼叫 `$finish` 也沒寫 `wait fork`），該子執行緒會被強殺嗎？
- **Before**: [0] 子執行緒會立刻被暫停 | [1] 模擬器會報孤兒執行緒錯誤 | [2] 會，父執行緒結束時所有子執行緒立即被殺死 | [3*] 不會！父執行緒自然結束並不會殺掉它用 `join_none` 派生的存活子執行緒，子執行緒會繼續跑完 20ns（除非有人呼叫 `$finish` 或 `disable fork`）
- **After**: [0] 子執行緒會立刻被暫停 | [1] 模擬器會報孤兒執行緒錯誤 | [2] 會，父執行緒結束時所有子執行緒立即被殺死 | [3*] 不會，父執行緒自然結束並不會殺掉它用 `join_none` 派生的存活子執行緒

### 191. `sv-cv-127` Q5 (SV)
- **Question**: 若一條 `fork` 衍生出的子執行緒內要操作一個「只屬於該分支獨立使用」的區域計數器，應該如何宣告以確保多分支互不干擾？
- **Before**: [0*] 在該分支的 `begin ... end` 內宣告 `automatic int local_cnt = 0;`（或在 `module automatic` / `class` 方法中宣告區域變數） | [1] 宣告為 `parameter` | [2] 宣告在 `module` 最外層作為全域變數 | [3] 宣告為 `static int local_cnt = 0;`
- **After**: [0*] 在該分支的 `begin ... end` 內宣告 `automatic int local_cnt = 0;` | [1] 宣告為 `parameter` | [2] 宣告在 `module` 最外層作為全域變數 | [3] 宣告為 `static int local_cnt = 0;`

### 192. `sv-cv-128` Q1 (SV)
- **Question**: 在 `forever begin if (valid) @(posedge clk); end` 中，當 `valid == 0` 時這段程式碼會發生什麼災難？
- **Before**: [0*] 當 `valid == 0` 時完全跳過 `@(posedge clk)`，進入零延遲無窮空轉並瞬間卡死整個模擬器！（應把 `@(posedge clk)` 放在 `if` 外面！） | [1] 編譯期報錯 | [2] 每 1ns 檢查一次 `valid` | [3] 自動等待直到 `valid` 變為 `1`
- **After**: [0*] 當 `valid == 0` 時完全跳過 `@(posedge clk)` | [1] 編譯期報錯 | [2] 每 1ns 檢查一次 `valid` | [3] 自動等待直到 `valid` 變為 `1`

### 193. `sv-cv-128` Q2 (SV)
- **Question**: 比較 `initial forever #5 clk = ~clk;` 與 `always #5 clk = ~clk;`，兩者在產生 100MHz 測試時脈上有何差別？
- **Before**: [0] `forever` 可以被綜合工具直接合成為震盪器 | [1] `initial forever` 只會翻轉一次 | [2*] 模擬行為幾乎完全等價；唯獨在 `initial forever` 內若加上 `if (stop_clk) break;` 可隨時停止時脈，或可放在 `class` 的 `task` 中（`always` 不能寫在 `class` 或 `task` 裡！） | [3] `always` 產生出來的時脈速度比較快
- **After**: [0] `forever` 可以被綜合工具直接合成為震盪器 | [1] `initial forever` 只會翻轉一次 | [2*] 模擬行為幾乎完全等價 | [3] `always` 產生出來的時脈速度比較快

### 194. `sv-cv-128` Q3 (SV)
- **Question**: 若想在一個不需 `break` 條件的 `forever` 背景監聽執行緒外部，強行將它結束而不影響整個模擬，下列哪種做法可行？
- **Before**: [0] 呼叫 `forever.stop()` | [1] 把 `forever` 改成 `while(1)` 就自動會停 | [2] 只能靠整個模擬呼叫 `$finish` | [3*] 透過 `process::self()` 存下其 Handle 再呼叫 `.kill()`，或將其包在獨立保護罩的 `fork...join_any` 中並以 `disable fork` 終止
- **After**: [0] 呼叫 `forever.stop()` | [1] 把 `forever` 改成 `while(1)` 就自動會停 | [2] 只能靠整個模擬呼叫 `$finish` | [3*] 透過 `process::self()` 存下其 Handle 再呼叫 `.kill()`

### 195. `sv-cv-128` Q4 (SV)
- **Question**: 在可合成 RTL 設計（ASIC/FPGA）中，能否在 `always_ff` 或 `always_comb` 內撰寫 `forever` 迴圈？
- **Before**: [0] 只要內部有 `@(posedge clk)` 就完全可合成 | [1] 合成工具會自動把它變成環形震盪器 | [2] 可以在 `always_comb` 中合成 | [3*] 絕對不可合成！`forever` 迴圈無固定展開次數，屬於純驗證 Testbench 語法
- **After**: [0] 只要內部有 `@(posedge clk)` 就完全可合成 | [1] 合成工具會自動把它變成環形震盪器 | [2] 可以在 `always_comb` 中合成 | [3*] 絕對不可合成，`forever` 迴圈無固定展開次數

### 196. `sv-cv-128` Q5 (SV)
- **Question**: 在 `forever` 迴圈內執行 `continue;` 會發生什麼行為？
- **Before**: [0*] 立即略過本次迭代剩餘語句，直接跳回 `forever` 區塊開頭開始下一次迭代（務必確保 `continue;` 之前已經過阻塞點，否則也會零延遲卡死！） | [1] 編譯期報錯，`forever` 不支援 `continue` | [2] 立即跳出整個 `forever` 迴圈 | [3] 暫停 1 個時脈週期
- **After**: [0*] 立即略過本次迭代剩餘語句 | [1] 編譯期報錯，`forever` 不支援 `continue` | [2] 立即跳出整個 `forever` 迴圈 | [3] 暫停 1 個時脈週期

### 197. `sv-cv-129` Q1 (SV)
- **Question**: 在 `initial begin fork $display("Child"); join_none $display("Parent"); end` 中，依 IEEE 1800 排程規範，螢幕上 `"Parent"` 與 `"Child"` 的印出順序必然為何？
- **Before**: [0] 兩者順序完全隨機不可預期 | [1] `"Child"` 根本不會印出來 | [2*] 先印出 `"Parent"`，再印出 `"Child"`（父執行緒在 `join_none` 後不會交出執行權，直到執行完 `$display("Parent")` 並結束或阻塞後，子執行緒才開始跑！） | [3] 先印出 `"Child"`，再印出 `"Parent"`
- **After**: [0] 兩者順序完全隨機不可預期 | [1] `"Child"` 根本不會印出來 | [2*] 先印出 `"Parent"`，再印出 `"Child"` | [3] 先印出 `"Child"`，再印出 `"Parent"`

### 198. `sv-cv-129` Q2 (SV)
- **Question**: 若在迴圈中改寫成：`for (int i = 0; i < 3; i++) begin automatic int ch = i; fork $display("ch=%0d", ch); join_none end #1;`（將 `automatic int ch = i` 放在 `begin` 內、`fork` 之前），螢幕會印出什麼？
- **Before**: [0] 編譯期報錯 | [1*] 正確印出 `ch=0`, `ch=1`, `ch=2`！（因為每次進入 `for` 的 `begin...end` 迭代都會新建一個獨立的 `automatic int ch` 槽位供該次 `fork` 捕獲） | [2] 全部印出 `ch=3` | [3] 全部印出 `ch=0`
- **After**: [0] 編譯期報錯 | [1*] 正確印出 `ch=0`, `ch=1`, `ch=2` | [2] 全部印出 `ch=3` | [3] 全部印出 `ch=0`

### 199. `sv-cv-129` Q3 (SV)
- **Question**: 當在一個 `function void launch_monitor()` 內以 `fork mon_task(); join_none` 啟動背景監控任務時，呼叫 `launch_monitor()` 會消耗模擬時間嗎？
- **Before**: [0*] 完全不會！`fork...join_none` 立即返回（消耗 0 時間），符合 `function` 零時間返回規定，而 `mon_task()` 會在呼叫端後續阻塞時於背景推進時間 | [1] 編譯期報錯，任何 `function` 皆禁止出現 `fork` | [2] `mon_task()` 內的 `#delay` 會被自動忽略 | [3] 會等待 `mon_task()` 跑完才返回
- **After**: [0*] 完全不會，`fork...join_none` 立即返回 | [1] 編譯期報錯，任何 `function` 皆禁止出現 `fork` | [2] `mon_task()` 內的 `#delay` 會被自動忽略 | [3] 會等待 `mon_task()` 跑完才返回

### 200. `sv-cv-129` Q4 (SV)
- **Question**: 如果在 `for` 迴圈用 `fork...join_none` 派生了 10 條執行緒，接著沒寫 `wait fork;` 就直接執行 `$finish;`，會發生什麼？
- **Before**: [0] 編譯期發出錯誤阻止 `$finish` | [1] 只會跑完第 1 條子執行緒 | [2*] 模擬立即在 `t=0` 結束，10 條剛剛排入佇列的子執行緒連一行都還沒跑到就被終止！ | [3] `$finish` 會自動等 10 條子執行緒跑完再結束
- **After**: [0] 編譯期發出錯誤阻止 `$finish` | [1] 只會跑完第 1 條子執行緒 | [2*] 模擬立即在 `t=0` 結束 | [3] `$finish` 會自動等 10 條子執行緒跑完再結束

### 201. `sv-cv-129` Q5 (SV)
- **Question**: 若想透過 `fork...join_none` 啟動一條背景執行緒，但希望它「在父執行緒繼續執行下一行前，先讓出執行權給子執行緒把初始化（如 `p = process::self()`）跑完」，可在 `join_none` 後加什麼？
- **Before**: [0] 把 `join_none` 改成 `join` | [1] 在子執行緒開頭加 `#10` | [2*] 加上 `#0;` 或更安全明確的 `wait (p != null);`（強烈推薦用 `wait (flag)` 取代脆弱的 `#0`！） | [3] 無法控制子執行緒啟動時機
- **After**: [0] 把 `join_none` 改成 `join` | [1] 在子執行緒開頭加 `#10` | [2*] 加上 `#0;` 或更安全明確的 `wait (p != null);` | [3] 無法控制子執行緒啟動時機

### 202. `sv-cv-130` Q1 (SV)
- **Question**: 在 `fork begin #10; $display("A"); end begin #30; $display("B"); end join_any $display("NEXT"); #50;` 中，螢幕依序會印出哪些內容？
- **Before**: [0] `0ns: NEXT` -> `10ns: A` -> `30ns: B` | [1] `10ns: A` -> `10ns: NEXT`（`B` 會自動被取消不印出） | [2] `10ns: A` -> `30ns: B` -> `30ns: NEXT` | [3*] `10ns: A` -> `10ns: NEXT` -> `30ns: B`（因為沒有呼叫 `disable fork`，第二條分支會繼續在背景跑到 30ns 印出 `B`！）
- **After**: [0] `0ns: NEXT` -> `10ns: A` -> `30ns: B` | [1] `10ns: A` -> `10ns: NEXT`（`B` 會自動被取消不印出） | [2] `10ns: A` -> `30ns: B` -> `30ns: NEXT` | [3*] `10ns: A` -> `10ns: NEXT` -> `30ns: B`

### 203. `sv-cv-130` Q2 (SV)
- **Question**: 若 `fork ... join_any` 內有 3 條分支，耗時分別為 `0ns`（不含延遲）、`10ns`、`20ns`。父執行緒會在哪個時間點越過 `join_any` 繼續往下執行？
- **Before**: [0*] `0 ns`（最快那條 `0ns` 分支立刻完成就解鎖 `join_any`，而 `10ns` 與 `20ns` 分支留在背景繼續跑） | [1] `10 ns` | [2] `20 ns` | [3] 編譯期報錯，`join_any` 內所有分支必須耗時大於 0
- **After**: [0*] `0 ns` | [1] `10 ns` | [2] `20 ns` | [3] 編譯期報錯，`join_any` 內所有分支必須耗時大於 0

### 204. `sv-cv-130` Q3 (SV)
- **Question**: 在寫「等待 `dut_done` 或 100ns 超時」的 `fork...join_any` 時，若在 `dut_done` 率先於 20ns 到達後**忘記**呼叫 `disable fork;`，80ns 後會發生什麼事？
- **Before**: [0] 超時分支會自動感知 `dut_done` 而靜音 | [1] 只有在下一次呼叫時才會發生問題 | [2] 模擬器會把超時分支轉成警告 | [3*] 原本的 100ns 超時分支依然存活，會在 `t=100ns` 醒來並發出虛假的 `$error("TIMEOUT!")` 假錯誤
- **After**: [0] 超時分支會自動感知 `dut_done` 而靜音 | [1] 只有在下一次呼叫時才會發生問題 | [2] 模擬器會把超時分支轉成警告 | [3*] 原本的 100ns 超時分支依然存活

### 205. `sv-cv-130` Q4 (SV)
- **Question**: 當兩條分支 `T1 (#20)` 與 `T2 (#20)` 恰好在**同一模擬時間點 20ns** 同時完成，在 `fork T1; T2; join_any` 之後的 `disable fork;` 會如何表現？
- **Before**: [0*] 如果其中一條先完成解除 `join_any` 並執行 `disable fork;`，另一條在同一時間步內可能尚未跑到終點就被殺掉（因此在同一拍可能雙雙到達的競速中，要留意先後狀態旗標判斷！） | [1] 會造成模擬器死鎖 | [2] 會拋出競爭例外錯誤 | [3] 兩條都保證一定完整執行完畢
- **After**: [0*] 如果其中一條先完成解除 `join_any` 並執行 `disable fork;` | [1] 會造成模擬器死鎖 | [2] 會拋出競爭例外錯誤 | [3] 兩條都保證一定完整執行完畢

### 206. `sv-cv-130` Q5 (SV)
- **Question**: 想在驗證中實作「啟動 3 個獨立 DMA 通道，只要其中**任意 2 個**完成就繼續下一階段」，純靠單一 `fork...join_any` 夠嗎？應該怎麼寫？
- **Before**: [0] 只能改成 `fork...join` 等全部 3 個 | [1*] 單一 `join_any` 只等第 1 個；應使用 `fork...join_none` 搭配共用計數器 `done_cnt++` 與 `wait (done_cnt >= 2);`（或事件計數）精準達成「N 取 K 完成」！ | [2] 寫成 `fork ... join_any(2)` | [3] 連續寫兩個 `join_any` 即可
- **After**: [0] 只能改成 `fork...join` 等全部 3 個 | [1*] 單一 `join_any` 只等第 1 個 | [2] 寫成 `fork ... join_any(2)` | [3] 連續寫兩個 `join_any` 即可

### 207. `sv-cv-131` Q2 (SV)
- **Question**: 在 `fork : my_f begin #10; end begin #20; end join_any disable my_f;`（使用具名 `disable my_f`）中，若這段程式碼寫在一個被兩條執行緒同時呼叫的 `task automatic` 裡，會有什麼隱患？
- **Before**: [0] 只會殺掉自己那一次呼叫的 `my_f` | [1*] 當第一條呼叫於 10ns 執行 `disable my_f;` 時，會連同「另一條並行呼叫中的 `my_f`」一起殺死！ | [2] 完全安全無副作用 | [3] 編譯器禁止替 `fork` 命名
- **After**: [0] 只會殺掉自己那一次呼叫的 `my_f` | [1*] 當第一條呼叫於 10ns 執行 `disable my_f;` 時 | [2] 完全安全無副作用 | [3] 編譯器禁止替 `fork` 命名

### 208. `sv-cv-131` Q3 (SV)
- **Question**: 執行 `disable fork;` 時，發起 `disable fork;` 的「當前執行緒自己本身」會不會也被一起殺掉？
- **Before**: [0] 會終止整個 `module` | [1] 會，當前執行緒會立刻結束 | [2*] 不會！`disable fork;` 只終止當前執行緒派生出來的「子孫執行緒」，絕不會自殺終止自己（所以接在後面的程式碼會繼續正常執行） | [3] 只有在 `join_none` 裡才會自殺
- **After**: [0] 會終止整個 `module` | [1] 會，當前執行緒會立刻結束 | [2*] 不會，`disable fork;` 只終止當前執行緒派生出來的「子孫執行緒」 | [3] 只有在 `join_none` 裡才會自殺

### 209. `sv-cv-131` Q4 (SV)
- **Question**: 如果一條被 `disable fork` 強行終止的子執行緒當時正持有一個 `semaphore` 鑰匙（尚未執行到 `sem.put(1)`），該鑰匙會發生什麼？
- **Before**: [0*] 鑰匙將永久遺失不會自動歸還，可能導致其他等待該 `semaphore` 的執行緒永久死鎖 | [1] 會觸發 `semaphore` 例外回呼 | [2] 模擬器在執行 `disable fork` 時會自動歸還所有旗標鑰匙 | [3] 該 `semaphore` 會自動銷毀重建
- **After**: [0*] 鑰匙將永久遺失不會自動歸還 | [1] 會觸發 `semaphore` 例外回呼 | [2] 模擬器在執行 `disable fork` 時會自動歸還所有旗標鑰匙 | [3] 該 `semaphore` 會自動銷毀重建

### 210. `sv-cv-132` Q2 (SV)
- **Question**: 在沒有任何存活子執行緒的情況下執行 `wait fork;`，父執行緒會阻塞多久？
- **Before**: [0] 觸發執行期錯誤 | [1*] `0 ns`（立即通過不阻塞） | [2] 等待 1 個時脈週期 | [3] 永久阻塞死鎖
- **After**: [0] 觸發執行期錯誤 | [1*] `0 ns` | [2] 等待 1 個時脈週期 | [3] 永久阻塞死鎖

### 211. `sv-cv-132` Q3 (SV)
- **Question**: 比較 `fork A; B; join` 與 `fork A; B; join_none wait fork;`（假設此前無其他存活子執行緒），兩者的同步行為是否等價？
- **Before**: [0] `fork...join` 不支援在 `task` 中使用 | [1] `wait fork` 會殺掉 `B` | [2*] 在此前提下同步結果完全等價（都等到 `A` 與 `B` 全部結束才續行）；但 `join_none` + `wait fork` 的真正優勢是能放在 **`for` 迴圈動態產生不定數量執行緒**之後統一會合！ | [3] 不等價，`join_none` + `wait fork` 只等 `A`
- **After**: [0] `fork...join` 不支援在 `task` 中使用 | [1] `wait fork` 會殺掉 `B` | [2*] 在此前提下同步結果完全等價 | [3] 不等價，`join_none` + `wait fork` 只等 `A`

### 212. `sv-cv-132` Q4 (SV)
- **Question**: 如果父執行緒透過 `fork...join_none` 派生的子執行緒在等待期間被另一條執行緒呼叫 `p.kill()` 終止了，正在執行的 `wait fork;` 會解除阻塞嗎？
- **Before**: [0] 不會，必須正常 `FINISHED` 才會解鎖 | [1] 會回傳錯誤碼 `-1` | [2] 會跟著把父執行緒也 `kill` 掉 | [3*] 會！只要所有子執行緒都進入 `FINISHED` 或 `KILLED` 終態，`wait fork;` 就會解除阻塞繼續往下執行
- **After**: [0] 不會，必須正常 `FINISHED` 才會解鎖 | [1] 會回傳錯誤碼 `-1` | [2] 會跟著把父執行緒也 `kill` 掉 | [3*] 會，只要所有子執行緒都進入 `FINISHED` 或 `KILLED` 終態

### 213. `sv-cv-132` Q5 (SV)
- **Question**: 在 `class` 的 `function` 內能否使用 `wait fork;`？
- **Before**: [0] 可以，這是 `function` 等待背景任務的方法 | [1*] 不能！`wait fork;` 屬於可能阻塞消耗時間的語句，只能用在 `task`、`initial` 或 `always` 等允許耗時的過程塊中 | [2] 可以，只要子執行緒不耗時即可 | [3] 只有在 `static function` 裡可以
- **After**: [0] 可以，這是 `function` 等待背景任務的方法 | [1*] 不能，`wait fork;` 屬於可能阻塞消耗時間的語句 | [2] 可以，只要子執行緒不耗時即可 | [3] 只有在 `static function` 裡可以

### 214. `sv-cv-133` Q1 (SV)
- **Question**: 若兩個並行執行緒之間「只需要在 A 完成初始化時通知 B 開始執行，不需要傳遞任何資料，也不需要管理資源數量」，應優先選擇哪種 IPC 原語？
- **Before**: [0] `virtual interface` | [1] `semaphore` | [2] `mailbox #(int)` | [3*] `event`（搭配 `->ev` 與 `wait(ev.triggered)`）
- **After**: [0] `virtual interface` | [1] `semaphore` | [2] `mailbox #(int)` | [3*] `event`

### 215. `sv-cv-133` Q2 (SV)
- **Question**: 將一個 `mailbox` 改成用普通 `Queue`（`int q[$]`）來做跨執行緒通訊，會缺少哪一項關鍵同步能力？
- **Before**: [0] `Queue` 沒有 `size()` 方法 | [1] `Queue` 不能在 `class` 內宣告 | [2*] `Queue` 在空佇列時呼叫 `pop_front()` **不會阻塞等待**（只會回傳 0 並發警告），也無法在滿載時阻塞生產者提供背壓；而 `mailbox` 原生提供阻塞式 `get()` 與有界 `put()`！ | [3] `Queue` 不能儲存類別物件
- **After**: [0] `Queue` 沒有 `size()` 方法 | [1] `Queue` 不能在 `class` 內宣告 | [2*] `Queue` 在空佇列時呼叫 `pop_front()` **不會阻塞等待** | [3] `Queue` 不能儲存類別物件

### 216. `sv-cv-133` Q3 (SV)
- **Question**: 在多個 Master 競爭一條共享匯流排的場景下，為什麼不能單靠一個 `event` 取代 `semaphore` 來實現互斥鎖 (Mutex)？
- **Before**: [0] 因為 `event` 不能觸發超過一次 | [1] 因為 `event` 無法放在 `class` 中 | [2] 因為 `event` 沒有 FIFO 順序 | [3*] `event` 一次觸發會**同時喚醒所有**等待中的 Master（廣播），導致大家同時衝進匯流排相撞；而 `semaphore(1)` 的 `get(1)` 嚴格保證同一時間只有 **1 個** Master 拿到鑰匙進入！
- **After**: [0] 因為 `event` 不能觸發超過一次 | [1] 因為 `event` 無法放在 `class` 中 | [2] 因為 `event` 沒有 FIFO 順序 | [3*] `event` 一次觸發會**同時喚醒所有**等待中的 Master（廣播）

### 217. `sv-cv-133` Q4 (SV)
- **Question**: 在三種 IPC 原語（`event`, `semaphore`, `mailbox`）中，哪幾種必須像類別一樣呼叫 `new()` 才能使用？
- **Before**: [0] 三者都必須呼叫 `new()` | [1] 只有 `mailbox` 需要 `new()` | [2] 三者都不必呼叫 `new()` | [3*] `semaphore` 與 `mailbox` 是內建類別，必須呼叫 `new(...)` 建立實例；`event` 是內建同步型別，宣告時即自動建立物件無需呼叫 `new()`！
- **After**: [0] 三者都必須呼叫 `new()` | [1] 只有 `mailbox` 需要 `new()` | [2] 三者都不必呼叫 `new()` | [3*] `semaphore` 與 `mailbox` 是內建類別

### 218. `sv-cv-133` Q5 (SV)
- **Question**: 當在跨執行緒共享一個 `mailbox #(pkt_t)` 或 `semaphore` 實例時，將它當作引數傳遞給兩個不同元件的建構子 `drv = new(mbx); gen = new(mbx);`，為何雙方能連到同一個通道？
- **Before**: [0] 因為 SystemVerilog 會自動將同名變數全域合併 | [1] 因為建構子預設全部用 `ref` | [2] 必須宣告為 `static` 才能共用 | [3*] 因為 `mailbox` 與 `semaphore` 皆為參照型別 (Handle)，傳入的是指向同一個實體通道的 Handle
- **After**: [0] 因為 SystemVerilog 會自動將同名變數全域合併 | [1] 因為建構子預設全部用 `ref` | [2] 必須宣告為 `static` 才能共用 | [3*] 因為 `mailbox` 與 `semaphore` 皆為參照型別 (Handle)

### 219. `sv-cv-134` Q1 (SV)
- **Question**: 當執行 `event e1, e2; e2 = e1; -> e2;` 後，正在執行 `wait (e1.triggered)` 的執行緒會被喚醒嗎？
- **Before**: [0*] 會！`e2 = e1` 將兩個事件 Handle 合併指向同一個底層事件物件，觸發任一個都會同時喚醒等待兩者的執行緒 | [1] 只有在下一拍才會喚醒 | [2] 不會，只有 `-> e1` 能喚醒 `e2`，反向不行 | [3] 編譯報錯，`event` 不能賦值
- **After**: [0*] 會，`e2 = e1` 將兩個事件 Handle 合併指向同一個底層事件物件 | [1] 只有在下一拍才會喚醒 | [2] 不會，只有 `-> e1` 能喚醒 `e2`，反向不行 | [3] 編譯報錯，`event` 不能賦值

### 220. `sv-cv-134` Q2 (SV)
- **Question**: 若將一個事件設為空值 `e1 = null;`，接著執行 `-> e1;` 或 `@(e1)`，依 IEEE 1800 會發生什麼？
- **Before**: [0*] 對 `null` 事件執行 `-> e1` 沒有任何效果（不報錯也不喚醒任何人）；等待 `@(e1)` 則永遠不會被喚醒（但請注意 `wait(e1.triggered)` 亦永遠為假） | [1] 編譯期報錯禁止設為 `null` | [2] 立即觸發 Null Pointer Crash 中止模擬 | [3] 自動重新配置一個新事件
- **After**: [0*] 對 `null` 事件執行 `-> e1` 沒有任何效果 | [1] 編譯期報錯禁止設為 `null` | [2] 立即觸發 Null Pointer Crash 中止模擬 | [3] 自動重新配置一個新事件

### 221. `sv-cv-134` Q3 (SV)
- **Question**: 在 `t = 10ns` 時觸發了 `-> ev;`，接著在 `t = 11ns` 時另一條執行緒才執行 `wait (ev.triggered);`。該執行緒會立刻通過還是繼續等待下一次觸發？
- **Before**: [0] 永遠不會再被喚醒 | [1] 會立刻通過，因為 `ev` 曾經被觸發過 | [2*] 會繼續阻塞等待下一次觸發！因為 `.triggered` 只在觸發當下的**同一個時間步 (`t = 10ns`)** 維持為 `1`，只要時間推進到 `11ns` 就自動歸零！ | [3] 會直接報超時錯誤
- **After**: [0] 永遠不會再被喚醒 | [1] 會立刻通過，因為 `ev` 曾經被觸發過 | [2*] 會繼續阻塞等待下一次觸發 | [3] 會直接報超時錯誤

### 222. `sv-cv-134` Q4 (SV)
- **Question**: 寫出 `forever begin wait (ev.triggered); $display("HIT"); @(ev); end` 與 `forever begin @(ev); $display("HIT"); end`，若事件每 10ns 觸發一次，第一種寫法會出什麼問題？
- **Before**: [0] 兩者完全相同 | [1] 第一種會零延遲死鎖 | [2*] 第一種寫法每次迴圈等了兩次事件（一次 `wait` 一次 `@`），會漏掉一半的觸發；在非零時間間隔的 `forever` 裡，應在 `wait(ev.triggered)` 後加上等待下一拍（或僅等 `@(ev)` 搭配 `->> ev`） | [3] 第二種會編譯報錯
- **After**: [0] 兩者完全相同 | [1] 第一種會零延遲死鎖 | [2*] 第一種寫法每次迴圈等了兩次事件 | [3] 第二種會編譯報錯

### 223. `sv-cv-134` Q5 (SV)
- **Question**: 若使用 `wait_order(e1, e2, e3)` 檢查三個事件依序發生，但 `e1` 與 `e2` 恰好在**同一個時間步**被觸發（例如先 `->e1;` 緊接著 `->e2;`），`wait_order` 是否能正確識別順序？
- **Before**: [0*] 可以！只要執行順序確為 `e1` 在前、`e2` 在後，即使在同一個時間點觸發，`wait_order` 仍能正確依序匹配（但若先 `->e2;` 再 `->e1;` 則會判定失序失敗） | [1] 不行，每個事件必須間隔至少 1ns | [2] 同時間步觸發一定算失敗 | [3] `wait_order` 最多只能接 2 個事件
- **After**: [0*] 可以，只要執行順序確為 `e1` 在前、`e2` 在後 | [1] 不行，每個事件必須間隔至少 1ns | [2] 同時間步觸發一定算失敗 | [3] `wait_order` 最多只能接 2 個事件

### 224. `sv-cv-135` Q1 (SV)
- **Question**: 當 `semaphore pool = new(4);` 已被拿走 3 把鑰匙（目前桶內只剩 1 把），此時呼叫 `int ok = pool.try_get(2);` 後，桶內還剩下幾把鑰匙？
- **Before**: [0] `-1` 把 | [1] 會阻塞直到補滿 2 把 | [2] `0` 把（先拿走 1 把，再欠 1 把） | [3*] 依然剩下 **`1` 把**！（`try_get(2)` 具原子性：鑰匙不足時不會拿走那 1 把，而是原封不動並回傳 `0`）
- **After**: [0] `-1` 把 | [1] 會阻塞直到補滿 2 把 | [2] `0` 把（先拿走 1 把，再欠 1 把） | [3*] 依然剩下 **`1` 把**

### 225. `sv-cv-135` Q2 (SV)
- **Question**: 執行 `semaphore s; s.get(1);`（忘記先呼叫 `s = new(1);`）時會發生什麼錯誤？
- **Before**: [0*] 執行期 Null Object Access 錯誤（`semaphore` 是內建類別，未 `new()` 前其 Handle 為 `null`） | [1] 永久阻塞等待 `put(1)` | [2] 編譯期報錯 | [3] 自動建立含 1 把鑰匙的旗標並通過
- **After**: [0*] 執行期 Null Object Access 錯誤 | [1] 永久阻塞等待 `put(1)` | [2] 編譯期報錯 | [3] 自動建立含 1 把鑰匙的旗標並通過

### 226. `sv-cv-135` Q3 (SV)
- **Question**: 若想查詢一個 `semaphore` 目前桶裡還剩幾把鑰匙，IEEE 1800 的 `semaphore` 類別是否內建了類似 `mailbox.num()` 的查詢方法（例如 `s.num()`）？
- **Before**: [0] 有，呼叫 `s.num()` 即可 | [1*] **沒有！** IEEE 1800 標準 `semaphore` 類別僅定義四個方法：`new()`、`put()`、`get()`、`try_get()`，刻意不提供 `num()`（因為多執行緒下查完餘額再用可能已經被搶走，應直接用 `try_get()` 原子判斷！） | [2] 有，呼叫 `s.keys()` 即可 | [3] 有，呼叫 `s.size()` 即可
- **After**: [0] 有，呼叫 `s.num()` 即可 | [1*] **沒有，** IEEE 1800 標準 `semaphore` 類別僅定義四個方法：`new()`、`put()`、`get()`、`try_get()` | [2] 有，呼叫 `s.keys()` 即可 | [3] 有，呼叫 `s.size()` 即可

### 227. `sv-cv-135` Q4 (SV)
- **Question**: 若在 `function` 內想要嘗試搶佔一個 `semaphore`，能否呼叫 `sem.get(1)` 或 `sem.try_get(1)`？
- **Before**: [0] 三者皆可在 `function` 內呼叫 | [1] 只有 `sem.put(1)` 可以在 `function` 內呼叫 | [2*] 禁止呼叫 `sem.get(1)`（因為 `get()` 是會阻塞耗時的 `task`），但完全可以呼叫 `sem.try_get(1)` 與 `sem.put(1)`（兩者皆是非阻塞零時間 `function`！） | [3] 三者皆不能在 `function` 內呼叫
- **After**: [0] 三者皆可在 `function` 內呼叫 | [1] 只有 `sem.put(1)` 可以在 `function` 內呼叫 | [2*] 禁止呼叫 `sem.get(1)` | [3] 三者皆不能在 `function` 內呼叫

### 228. `sv-cv-135` Q5 (SV)
- **Question**: 當兩條執行緒 A 與 B 需要同時取得 `sem_X` 與 `sem_Y` 兩把鎖才能作業：若 A 先拿 X 再拿 Y，而 B 先拿 Y 再拿 X，極易發生什麼經典系統問題？該如何根治？
- **Before**: [0*] 發生**循環死鎖 (Deadlock)**！標準根治法是規定全系統所有執行緒一律依照「**固定全域加鎖順序**」（如永遠先拿 `sem_X` 再拿 `sem_Y`）或使用 `try_get` 退避重試！ | [1] 模擬器自動幫其中一條釋放鎖 | [2] 發生記憶體洩漏 | [3] 不會有任何問題
- **After**: [0*] 發生**循環死鎖 (Deadlock)** | [1] 模擬器自動幫其中一條釋放鎖 | [2] 發生記憶體洩漏 | [3] 不會有任何問題

### 229. `sv-cv-136` Q1 (SV)
- **Question**: 在 `mailbox #(int) mbx = new(3);` 中，放入 2 筆資料後連續呼叫兩次 `mbx.peek(x);`，請問這兩次讀到的 `x` 與呼叫後的 `mbx.num()` 分別如何？
- **Before**: [0] 依序讀到第 1 筆與第 2 筆，且 `mbx.num()` 變為 `0` | [1] 同一筆資料不能連續 `peek` 兩次 | [2*] 兩次都讀到**同一筆隊首資料**，且 `mbx.num()` 依然維持 `2`（`peek` 僅複製不移除） | [3] 第二次 `peek` 會讀到第 2 筆，但 `num()` 維持 `2`
- **After**: [0] 依序讀到第 1 筆與第 2 筆，且 `mbx.num()` 變為 `0` | [1] 同一筆資料不能連續 `peek` 兩次 | [2*] 兩次都讀到**同一筆隊首資料** | [3] 第二次 `peek` 會讀到第 2 筆，但 `num()` 維持 `2`

### 230. `sv-cv-136` Q2 (SV)
- **Question**: 若使用非參數化的通用 `mailbox mbx = new();`，先後放入了一個 `int` 與一個 `string`：`mbx.put(42); mbx.put("HI");`。當消費者嘗試用 `string s; int rc = mbx.try_get(s);` 取出第一筆資料（實為 `int`）時，依 IEEE 1800 會回傳什麼？
- **Before**: [0] 直接於編譯期報錯 | [1] 回傳 `0` 並自動把 `42` 轉成字串 `"42"` | [2*] 回傳**負數**（通常為 `-1`）表示型別不相容（且不移除該筆資料），與信箱空時回傳 `0` 區分開來！（這也是為何推薦用 `mailbox #(T)` 直接於編譯期杜絕此問題！） | [3] 回傳 `1` 並丟棄 `42` 改取 `"HI"`
- **After**: [0] 直接於編譯期報錯 | [1] 回傳 `0` 並自動把 `42` 轉成字串 `"42"` | [2*] 回傳**負數**表示型別不相容 | [3] 回傳 `1` 並丟棄 `42` 改取 `"HI"`

### 231. `sv-cv-136` Q3 (SV)
- **Question**: 當信箱中已經有 1 筆資料，消費者呼叫了阻塞式 `mbx.get(tr)`，請問這次呼叫會消耗模擬時間嗎？
- **Before**: [0] 固定消耗 1 個時脈週期 | [1*] 不會消耗任何模擬時間（0ns 立即取出返回）！唯有信箱為空時 `get()` 才會阻塞等待生產者 `put()` | [2] `get()` 永遠會先讓出 1 個 delta cycle | [3] 固定消耗 1ns
- **After**: [0] 固定消耗 1 個時脈週期 | [1*] 不會消耗任何模擬時間 | [2] `get()` 永遠會先讓出 1 個 delta cycle | [3] 固定消耗 1ns

### 232. `sv-cv-136` Q4 (SV)
- **Question**: 若在一個 `function` 內（例如 UVM Monitor 的零時間 `write(pkt)`）想把交易塞進一個無界信箱 `mailbox #(pkt) mbx = new();`，應該呼叫 `mbx.put(pkt)` 還是 `void'(mbx.try_put(pkt))`？
- **Before**: [0] 直接呼叫 `mbx.put(pkt)`，因無界不會阻塞故編譯器放行 | [1] 把 `write()` 改成 `task` | [2] 兩者都不能在 `function` 中呼叫 | [3*] 必須呼叫 `void'(mbx.try_put(pkt))`！因為 `put()` 在語言定義上是 `task`（即使無界也不允許在 `function` 裡直接呼叫 `task`），而 `try_put()` 是 `function`！
- **After**: [0] 直接呼叫 `mbx.put(pkt)`，因無界不會阻塞故編譯器放行 | [1] 把 `write()` 改成 `task` | [2] 兩者都不能在 `function` 中呼叫 | [3*] 必須呼叫 `void'(mbx.try_put(pkt))`

### 233. `sv-cv-136` Q5 (SV)
- **Question**: 如果兩條消費者執行緒（Consumer A 與 Consumer B）同時阻塞在同一個空信箱的 `mbx.get(item)` 上，當生產者執行一次 `mbx.put(pkt)` 時會發生什麼？
- **Before**: [0] 兩條消費者同時收到同一份 `pkt`（廣播） | [1] 兩條消費者互相搶奪觸發執行期錯誤 | [2*] 僅喚醒排在 FIFO 最前面的 **1 條**消費者執行緒取走這筆 `pkt`，另一條消費者繼續阻塞等待下一筆 `put()` | [3] 兩者都不會被喚醒
- **After**: [0] 兩條消費者同時收到同一份 `pkt`（廣播） | [1] 兩條消費者互相搶奪觸發執行期錯誤 | [2*] 僅喚醒排在 FIFO 最前面的 **1 條**消費者執行緒取走這筆 `pkt` | [3] 兩者都不會被喚醒

### 234. `sv-cv-120` Q1 (SV)
- **Question**: 在大型階層式 SoC 設計中，將兩個模組之間的 40 根匯流排訊號改用一個 `interface` 封裝，當日後規格新增 2 根側頻 (Sideband) 訊號時，會大幅減少哪項維護工作？
- **Before**: [0] 連 DUT 內部邏輯都會自動合成出這 2 根訊號的功能 | [1] 可省略所有 `clk` 與 `rst_n` 訊號 | [2] 可完全省略模擬器重新編譯 | [3*] 只需在 `interface` 定義檔加入這 2 根訊號與實際使用它的端點模組，所有穿透的中間階層模組 Port 列表完全無需修改！
- **After**: [0] 連 DUT 內部邏輯都會自動合成出這 2 根訊號的功能 | [1] 可省略所有 `clk` 與 `rst_n` 訊號 | [2] 可完全省略模擬器重新編譯 | [3*] 只需在 `interface` 定義檔加入這 2 根訊號與實際使用它的端點模組

### 235. `sv-cv-120` Q2 (SV)
- **Question**: 在 `interface my_if(input logic clk);` 內部，是否允許實例化另一個子 `module` 或子 `interface`？
- **Before**: [0] 兩者皆完全禁止 | [1] 兩者皆完全允許 | [2] 只能宣告純訊號線，連 `always` 與 `task` 都不能寫 | [3*] 允許實例化子 `interface`（以及內含 `always`/`initial`/SVA/`function`/`task`），但 IEEE 1800 **禁止**在 `interface` 內部實例化 `module`！
- **After**: [0] 兩者皆完全禁止 | [1] 兩者皆完全允許 | [2] 只能宣告純訊號線，連 `always` 與 `task` 都不能寫 | [3*] 允許實例化子 `interface`

### 236. `sv-cv-120` Q3 (SV)
- **Question**: 在模組連接介面埠時，若模組宣告為 `module dut (interface generic_bus);`（使用通用關鍵字 `interface`，不指定具體介面名稱），這種介面埠稱為什麼？
- **Before**: [0] Abstract Interface | [1*] Generic Interface Port（泛型介面埠）：允許在實例化時動態接上任何具備相同訊號名的具體 `interface` 實例！ | [2] Virtual Interface | [3] 語法錯誤，必須寫出具體介面型別名稱
- **After**: [0] Abstract Interface | [1*] Generic Interface Port：允許在實例化時動態接上任何具備相同訊號名的具體 `interface` 實例 | [2] Virtual Interface | [3] 語法錯誤，必須寫出具體介面型別名稱

### 237. `sv-cv-120` Q4 (SV)
- **Question**: 當在 `interface` 內定義了 `task write_reg(...)`，若有多個模組透過 `modport` 連接此 `interface` 且想呼叫該 `task`，`modport` 內必須補寫哪個關鍵字暴露該任務？
- **Before**: [0*] `import write_reg;`（把介面內的 task/function 匯入給使用該 `modport` 的模組呼叫！） | [1] `virtual write_reg;` | [2] `output write_reg;` | [3] `export write_reg;`（`export` 則是反過來讓模組提供方法給介面呼叫）
- **After**: [0*] `import write_reg;` | [1] `virtual write_reg;` | [2] `output write_reg;` | [3] `export write_reg;`（`export` 則是反過來讓模組提供方法給介面呼叫）

### 238. `sv-cv-120` Q5 (SV)
- **Question**: 關於在 `interface` 標頭宣告埠 `interface bus_if(input logic clk, input logic rst_n);` 與把 `clk`/`rst_n` 宣告在 `interface` 主體內的差異，何者正確？
- **Before**: [0] 放在主體內的訊號無法被 DUT 讀取 | [1] `clk` 不能放在標頭埠列表 | [2*] 將 `clk`/`rst_n` 放在 `interface` 標頭埠列表，方便直接由頂層 `tb_top` 傳入共用時脈與復位訊號，確保 DUT、Driver、Monitor、Clocking Block 與 SVA 全部同步在完全相同的時脈上！ | [3] 放在標頭的訊號無法被 `clocking` 區塊看到
- **After**: [0] 放在主體內的訊號無法被 DUT 讀取 | [1] `clk` 不能放在標頭埠列表 | [2*] 將 `clk`/`rst_n` 放在 `interface` 標頭埠列表 | [3] 放在標頭的訊號無法被 `clocking` 區塊看到

### 239. `sv-cv-122` Q1 (SV)
- **Question**: 在頂層宣告介面陣列 `lane_if u_lanes[3](clk);` 並連入 `multi_lane_sink` 後，為何 `multi_lane_sink` 內部要用 `generate for (genvar i=0; i<N; i++)` 存取 `lanes[i]`，而不是直接寫 `always_ff` 裡面用執行期 `for (int i=0; ...)` 等待 `@(posedge lanes[i].clk)`？
- **Before**: [0*] `lanes[i]` 屬於靜態介面實例陣列，在 `@(posedge lanes[i].clk)` 等靜態事件或實例連線處必須使用編譯期常數 `genvar` 展開；執行期變數不能動態索引實體介面實例！ | [1] 因為 `always_ff` 內部禁止寫 `for` 迴圈 | [2] 因為 `lanes` 是 `virtual interface` | [3] 因為 `N` 不能超過 2
- **After**: [0*] `lanes[i]` 屬於靜態介面實例陣列 | [1] 因為 `always_ff` 內部禁止寫 `for` 迴圈 | [2] 因為 `lanes` 是 `virtual interface` | [3] 因為 `N` 不能超過 2

### 240. `sv-cv-122` Q2 (SV)
- **Question**: 宣告 `lane_if u_lanes[3](clk);` 時，只傳入單一 1-bit `clk`，SystemVerilog 會如何把 `clk` 連到這 3 個介面實例？
- **Before**: [0] 只連到 `u_lanes[0]`，另外兩個懸空 | [1] 產生 3 個不同相位的時脈 | [2] 編譯報錯，必須傳 3-bit 向量 | [3*] 將同一個 1-bit `clk` 廣播連接到全部 3 個介面實例 `u_lanes[0]`、`u_lanes[1]`、`u_lanes[2]`（若是 3-bit 向量 `logic [2:0] clks`，則會逐位元分別對應連接到各實例！）
- **After**: [0] 只連到 `u_lanes[0]`，另外兩個懸空 | [1] 產生 3 個不同相位的時脈 | [2] 編譯報錯，必須傳 3-bit 向量 | [3*] 將同一個 1-bit `clk` 廣播連接到全部 3 個介面實例 `u_lanes[0]`、`u_lanes[1]`、`u_lanes[2]`

### 241. `sv-cv-122` Q3 (SV)
- **Question**: 將多組相關協定（例如 AXI Write Channel 與 AXI Read Channel）合併放進同一個 `interface axi_if` 封裝時，若不同元件只需要看其中一部分訊號（如寫入監控器只看 Write Channel），應該搭配哪個語法做視角隔離？
- **Before**: [0*] 在同一個 `interface` 內定義多個不同角色的 **`modport`**（例如 `modport WR_MON`、`modport RD_MON`、`modport MASTER`、`modport SLAVE`） | [1] 改寫成 `union packed` | [2] 把 Write 與 Read 寫在同一個 `always_comb` | [3] 把訊號全部拆回獨立 `wire`
- **After**: [0*] 在同一個 `interface` 內定義多個不同角色的 **`modport`** | [1] 改寫成 `union packed` | [2] 把 Write 與 Read 寫在同一個 `always_comb` | [3] 把訊號全部拆回獨立 `wire`

### 242. `sv-cv-122` Q4 (SV)
- **Question**: 若想把 `u_lanes[3]` 這 3 個靜態介面陣列傳遞給一個動態驗證環境 `class MultiEnv`，在 `MultiEnv` 內部應該宣告什麼型別的成員陣列來接收？
- **Before**: [0*] `virtual lane_if vifs[3];`（或動態陣列 `virtual lane_if vifs[];`） | [1] `static lane_if vifs[3];` | [2] `chandle vifs[3];` | [3] `lane_if vifs[3];`
- **After**: [0*] `virtual lane_if vifs[3];` | [1] `static lane_if vifs[3];` | [2] `chandle vifs[3];` | [3] `lane_if vifs[3];`

### 243. `sv-cv-122` Q5 (SV)
- **Question**: 當在模組埠宣告 `module sink(lane_if lanes[3]);`，而呼叫端傳入一個長度為 4 的介面陣列 `lane_if u_lanes[4](clk);` 時，會發生什麼？
- **Before**: [0] 自動擴充 `sink` 變成 4 通道 | [1*] 編譯/Elaboration 報錯（介面實例陣列維度不匹配），可改用陣列切片 `u_lanes[0:2]` 精準傳入前 3 個通道 | [2] 自動忽略第 4 個通道 | [3] 只在執行期警告
- **After**: [0] 自動擴充 `sink` 變成 4 通道 | [1*] 編譯/Elaboration 報錯 | [2] 自動忽略第 4 個通道 | [3] 只在執行期警告

### 244. `sv-cv-124` Q2 (SV)
- **Question**: 比較 `##2 cb.req <= 1'b1;` 與 `cb.req <= ##2 1'b1;` 兩條語句對「下一行程式碼執行時間」的影響，何者正確？
- **Before**: [0] 兩者都會阻塞 2 個時脈週期 | [1*] 前者會**阻塞**當前執行緒等待 2 個時脈週期才往下執行；後者為內聯驅動延遲，**不阻塞**當前執行緒，立即往下執行並排程 2 拍後更新 `req` | [2] 後者是語法錯誤 | [3] 兩者都不會阻塞
- **After**: [0] 兩者都會阻塞 2 個時脈週期 | [1*] 前者會**阻塞**當前執行緒等待 2 個時脈週期才往下執行；後者為內聯驅動延遲 | [2] 後者是語法錯誤 | [3] 兩者都不會阻塞

### 245. `sv-cv-124` Q4 (SV)
- **Question**: 在 Driver 的類別方法裡（透過 `virtual my_if vif;` 存取 `vif.drv_cb`），想用 `##2` 語句直接寫 `##2;` 通常為何會報錯？
- **Before**: [0] 因為 `virtual interface` 不支援週期延遲 | [1] 因為 `##2` 只能用在 `always_ff` | [2] 因為 `class` 內不能存取 `clocking` | [3*] 因為 `default clocking` 僅在宣告它的靜態 `interface`/`module` 作用域內有效，不會自動傳遞進外部 `class`；在 `class` 內應寫 `repeat (2) @(vif.drv_cb);` 或 `vif.drv_cb.sig <= ##2 val;`
- **After**: [0] 因為 `virtual interface` 不支援週期延遲 | [1] 因為 `##2` 只能用在 `always_ff` | [2] 因為 `class` 內不能存取 `clocking` | [3*] 因為 `default clocking` 僅在宣告它的靜態 `interface`/`module` 作用域內有效

### 246. `sv-cv-124` Q5 (SV)
- **Question**: 寫出 `cb.sig <= ##0 1'b1;`（內聯 0 週期延遲）時，若當前模擬時間剛好**不在** `cb` 的時脈正緣上（例如在時脈負緣），`sig` 何時會被驅動？
- **Before**: [0*] 等到下一個 `cb` 時脈正緣（加上該訊號的 output skew）才更新（若剛好就在 `cb` 正緣上則在當拍的 output skew 更新） | [1] 編譯期報錯 | [2] 立刻在當前負緣更新 | [3] 退化成阻塞賦值
- **After**: [0*] 等到下一個 `cb` 時脈正緣才更新 | [1] 編譯期報錯 | [2] 立刻在當前負緣更新 | [3] 退化成阻塞賦值

### 247. `sv-cv-125` Q1 (SV)
- **Question**: 若模組定義為 `module rx_dut (link_if.RX bus);`，而在頂層實例化時又寫了 `rx_dut u_rx (.bus(u_link.TX));`（指定了不同的 modport），會發生什麼？
- **Before**: [0] 以頂層的 `TX` 覆蓋模組頭的 `RX` | [1] 以模組頭的 `RX` 覆蓋頂層的 `TX` | [2*] 編譯與 Elaboration 期會報錯：模組埠頭與實例化端不可同時指定相異的 modport（事實上 IEEE 1800 禁止兩處重複指定不同 modport） | [3] 自動將所有訊號改為 `inout`
- **After**: [0] 以頂層的 `TX` 覆蓋模組頭的 `RX` | [1] 以模組頭的 `RX` 覆蓋頂層的 `TX` | [2*] 編譯與 Elaboration 期會報錯：模組埠頭與實例化端不可同時指定相異的 modport | [3] 自動將所有訊號改為 `inout`

### 248. `sv-cv-125` Q2 (SV)
- **Question**: 如果某個訊號 `debug_sig` 存在於 `link_if` 中，但**沒有**列在 `modport RX (...)` 的清單裡，在 `module rx_dut (link_if.RX bus)` 內部嘗試讀取 `bus.debug_sig` 會發生什麼？
- **Before**: [0] 只在合成時報錯 | [1] 合法，預設當作 `input` 可讀 | [2] 讀到 `1'bx` | [3*] 編譯期會報錯：透過 `modport` 連接時，模組只能看到該 `modport` 明確列出的訊號（未列出的訊號完全被隱藏保護）
- **After**: [0] 只在合成時報錯 | [1] 合法，預設當作 `input` 可讀 | [2] 讀到 `1'bx` | [3*] 編譯期會報錯：透過 `modport` 連接時

### 249. `sv-cv-125` Q3 (SV)
- **Question**: 在 `interface` 內定義 `modport` 時，除了 `input`/`output`/`inout`/`ref` 訊號方向之外，還可以在 `modport` 括號內放入什麼項目？
- **Before**: [0] `covergroup` 完整定義 | [1] `class` 完整定義 | [2*] `clocking cb_name`（暴露同步時脈區塊）以及 `import`/`export` 子程式宣告 | [3] `always_ff` 邏輯區塊
- **After**: [0] `covergroup` 完整定義 | [1] `class` 完整定義 | [2*] `clocking cb_name`以及 `import`/`export` 子程式宣告 | [3] `always_ff` 邏輯區塊

### 250. `sv-cv-125` Q4 (SV)
- **Question**: 假設在 `interface` 宣告了 `logic clk;`，在 `modport MASTER (output req, input gnt);` 中漏列了 `clk`。若 `master` 模組寫 `always_ff @(posedge bus.clk)` 會如何？
- **Before**: [0*] 編譯期報錯（`clk` 未列入 `MASTER` modport 中故不可見）！需要用到介面內的 `clk` 時，必須在 `modport` 內明確補上 `input clk`（或透過 `clocking` 區塊） | [1] 只在模擬時印出警告 | [2] 編譯器自動幫每個 `modport` 隱式加上 `input clk` | [3] 正常執行
- **After**: [0*] 編譯期報錯，需要用到介面內的 `clk` 時 | [1] 只在模擬時印出警告 | [2] 編譯器自動幫每個 `modport` 隱式加上 `input clk` | [3] 正常執行

### 251. `sv-cv-125` Q5 (SV)
- **Question**: 比較 `modport` 在「RTL 模組 (`module`)」與「動態驗證類別 (`virtual interface`)」上的使用差異，何者正確？
- **Before**: [0] `modport` 只能用在 `module`，不能與 `virtual interface` 併用 | [1] `modport` 只能用在 `virtual interface` | [2] 在 `virtual interface` 中加上 `.DRV` 沒有任何檢查效果 | [3*] 兩者皆可使用！RTL 端寫 `module dut(bus_if.SLAVE b)`；驗證類別端寫 `virtual bus_if.DRV vif;` 即可同步享有編譯期方向防呆保護
- **After**: [0] `modport` 只能用在 `module`，不能與 `virtual interface` 併用 | [1] `modport` 只能用在 `virtual interface` | [2] 在 `virtual interface` 中加上 `.DRV` 沒有任何檢查效果 | [3*] 兩者皆可使用，RTL 端寫 `module dut(bus_if.SLAVE b)`

### 252. `sv-cv-111` Q1 (SV)
- **Question**: 在 `class` 中內嵌宣告一個 `covergroup cg;`（匿名型別，直接以實例名 `cg` 宣告），必須在哪一個方法中呼叫 `cg = new();`？
- **Before**: [0] 可以在任何 `task` 或 `function` 內呼叫 `cg = new();` | [1] 內嵌於 `class` 中的 `covergroup` 不需要 `new()` | [2] 只能在 `module` 的 `initial` 區塊呼叫 `obj.cg = new();` | [3*] 必須在該類別的建構子 **`function new()`** 裡面實例化內嵌 `covergroup`！（IEEE 1800 禁止在其他一般方法內才 `new()` 內嵌 covergroup）
- **After**: [0] 可以在任何 `task` 或 `function` 內呼叫 `cg = new();` | [1] 內嵌於 `class` 中的 `covergroup` 不需要 `new()` | [2] 只能在 `module` 的 `initial` 區塊呼叫 `obj.cg = new();` | [3*] 必須在該類別的建構子 **`function new()`** 裡面實例化內嵌 `covergroup`

### 253. `sv-cv-111` Q2 (SV)
- **Question**: 比較 `cg.get_coverage()` 與 `cg.get_inst_coverage()`，當同一種 `covergroup` 建了兩個實例 `cg0`、`cg1` 且設了 `option.per_instance = 1` 時，兩者分別回傳什麼？
- **Before**: [0*] `get_coverage()` 回傳該 `covergroup` **型別整體合併**的覆蓋率；`get_inst_coverage()` 回傳**呼叫者單一實例**的獨立覆蓋率 | [1] 兩者永遠回傳完全相同的數字 | [2] `get_coverage()` 只能透過靜態呼叫 `cg_type::get_coverage()` | [3] `get_inst_coverage()` 回傳全域總覆蓋率
- **After**: [0*] `get_coverage()` 回傳該 `covergroup` **型別整體合併**的覆蓋率 | [1] 兩者永遠回傳完全相同的數字 | [2] `get_coverage()` 只能透過靜態呼叫 `cg_type::get_coverage()` | [3] `get_inst_coverage()` 回傳全域總覆蓋率

### 254. `sv-cv-111` Q3 (SV)
- **Question**: 對於同一個 `covergroup`，是否能同時指定時脈觸發事件 `@(posedge clk)` 又在外部手動呼叫 `cg.sample()`？
- **Before**: [0] 手動呼叫 `.sample()` 會自動停用 `@(posedge clk)` | [1] 呼叫 `with function sample()` 時不可再指定事件 | [2] 編譯期嚴格禁止同時存在 | [3*] 可以！但實務上應二選一（Pin 級用 `@(posedge clk iff valid)`、交易級用手動 `.sample(tr)`），否則同拍可能重複採樣兩次導致命中次數失真
- **After**: [0] 手動呼叫 `.sample()` 會自動停用 `@(posedge clk)` | [1] 呼叫 `with function sample()` 時不可再指定事件 | [2] 編譯期嚴格禁止同時存在 | [3*] 可以，但實務上應二選一，否則同拍可能重複採樣兩次導致命中次數失真

### 255. `sv-cv-111` Q4 (SV)
- **Question**: 想把同一個 `covergroup` 實例的兩個不同實例在覆蓋率資料庫 (URG/IMC) 中以可讀名稱（如 `"TX_CH0"`、`"TX_CH1"`）區分開來，應呼叫哪個內建方法？
- **Before**: [0] `cg.name = "TX_CH0";` | [1] `cg.rename("TX_CH0");` | [2] 無法命名，只能看預設自動編號 | [3*] `cg.set_inst_name("TX_CH0");`（或於 `option.name` 設定）
- **After**: [0] `cg.name = "TX_CH0";` | [1] `cg.rename("TX_CH0");` | [2] 無法命名，只能看預設自動編號 | [3*] `cg.set_inst_name("TX_CH0");`

### 256. `sv-cv-111` Q5 (SV)
- **Question**: 除了對變數名稱直接寫 `coverpoint addr;`，能否對一個表達式（例如 `coverpoint (addr + len);`）建立 `coverpoint`？
- **Before**: [0] 可以，但表達式不能放進 `cross` | [1] 不行，只能對單一變數建立 `coverpoint` | [2*] 可以！`coverpoint` 支援任意合法整數表達式（建議替它命名標籤如 `cp_end_addr: coverpoint (addr + len);`，以便後續引用於 `cross`！） | [3] 只能對 1-bit 布林表達式使用
- **After**: [0] 可以，但表達式不能放進 `cross` | [1] 不行，只能對單一變數建立 `coverpoint` | [2*] 可以，`coverpoint` 支援任意合法整數表達式 | [3] 只能對 1-bit 布林表達式使用

### 257. `sv-cv-112` Q1 (SV)
- **Question**: 在覆蓋率收斂會議上，發現某模組的 Line/Branch Code Coverage 已達 98%，但 Functional Coverage 只有 55%。下列哪項診斷最合理？
- **Before**: [0*] 現有 RTL 程式碼幾乎都跑過了，但仍有大量規格要求的邊界水位、錯誤恢復或跨模組組合場景尚未測到（甚至可能 RTL 漏做功能），絕不能僅憑 Code Coverage 簽核！ | [1] 只要 Code Coverage > 95% 就可以忽略 Functional Coverage | [2] 代表測試平台一定發生記憶體洩漏 | [3] 代表 Functional Coverage 工具壞了
- **After**: [0*] 現有 RTL 程式碼幾乎都跑過了，但仍有大量規格要求的邊界水位、錯誤恢復或跨模組組合場景尚未測到 | [1] 只要 Code Coverage > 95% 就可以忽略 Functional Coverage | [2] 代表測試平台一定發生記憶體洩漏 | [3] 代表 Functional Coverage 工具壞了

### 258. `sv-cv-112` Q2 (SV)
- **Question**: 比較 `option.comment` / `option.weight`（實例級選項）與 `type_option.comment` / `type_option.merge_instances`（型別級選項）的差別，何者正確？
- **Before**: [0*] `option.*` 控制單一 `covergroup` 實例的行為（可在建構後動態調整部分屬性）；`type_option.*` 控制整個 `covergroup` 型別的靜態共用行為（如是否合併多實例計算型別覆蓋率） | [1] `type_option` 可以針對不同實例設不同數值 | [2] 兩者完全同義 | [3] `option` 只能用在 `cross`，`type_option` 只能用在 `coverpoint`
- **After**: [0*] `option.*` 控制單一 `covergroup` 實例的行為 | [1] `type_option` 可以針對不同實例設不同數值 | [2] 兩者完全同義 | [3] `option` 只能用在 `cross`，`type_option` 只能用在 `coverpoint`

### 259. `sv-cv-112` Q3 (SV)
- **Question**: 在評估驗證進度時，如果某個功能點（如 `burst_len == 16`）在回歸中覆蓋率長期為 0%，工程師應該依序檢查什麼？
- **Before**: [0] 直接把它改成 `ignore_bins` 讓報表變 100% | [1] 把 `option.at_least` 改成 0 | [2] 把 `option.weight` 設為 0 隱藏起來 | [3*] 檢查是否被約束 Over-constrained 擋掉 -> 檢查 DUT 是否有 Bug 卡死無法到達 -> 確認是否需調高 `dist` 權重或補定向測試（絕不可隨意把該 bin 刪掉或亂加 `ignore_bins` 造假 100%！）
- **After**: [0] 直接把它改成 `ignore_bins` 讓報表變 100% | [1] 把 `option.at_least` 改成 0 | [2] 把 `option.weight` 設為 0 隱藏起來 | [3*] 檢查是否被約束 Over-constrained 擋掉 -> 檢查 DUT 是否有 Bug 卡死無法到達 -> 確認是否需調高 `dist` 權重或補定向測試

### 260. `sv-cv-112` Q5 (SV)
- **Question**: 如果將 `covergroup` 綁定在 `@(posedge clk)` 上，但在模擬長達 100 萬拍中只有 1% 的拍數有合法匯流排交易（其餘 99% 全是 `valid == 0` 的空閒拍），應如何寫才能大幅節省覆蓋率採樣開銷？
- **Before**: [0*] 加上採樣保護條件 `@(posedge clk iff (rst_n && valid && ready))`（或改在 Monitor 收到有效交易時手動呼叫 `cg.sample()`） | [1] 在每個時脈負緣也再採樣一次 | [2] 把時脈頻率降慢 100 倍 | [3] 把所有 bins 都設為 `auto_bin_max = 1`
- **After**: [0*] 加上採樣保護條件 `@(posedge clk iff (rst_n && valid && ready))` | [1] 在每個時脈負緣也再採樣一次 | [2] 把時脈頻率降慢 100 倍 | [3] 把所有 bins 都設為 `auto_bin_max = 1`

### 261. `sv-cv-113` Q1 (SV)
- **Question**: 在 `coverpoint x` 中寫了 `bins b[3] = { [0:6] };`（共 7 個值分到 3 個 bins），依 IEEE 1800 規範，這 3 個 bins 各自包含哪些數值？
- **Before**: [0] 編譯報錯，元素數必須能被 3 整除 | [1] `b[0] = {0, 1, 2}`、`b[1] = {3, 4}`、`b[2] = {5, 6}` | [2*] `b[0] = {0, 1}`、`b[1] = {2, 3}`、`b[2] = {4, 5, 6}`（7 / 3 = 2 餘 1，餘數分配給最後一個 bin！） | [3] 會丟棄最後一個值 `6`
- **After**: [0] 編譯報錯，元素數必須能被 3 整除 | [1] `b[0] = {0, 1, 2}`、`b[1] = {3, 4}`、`b[2] = {5, 6}` | [2*] `b[0] = {0, 1}`、`b[1] = {2, 3}`、`b[2] = {4, 5, 6}` | [3] 會丟棄最後一個值 `6`

### 262. `sv-cv-113` Q2 (SV)
- **Question**: 若寫成 `bins b[5] = { 0, 1, 2 };`（指定的 bin 數量 5 大於值集合總數 3），會發生什麼？
- **Before**: [0] 把 `0, 1, 2` 重複放進後 2 個 bins | [1] 建立 5 個 bins，其中 2 個永遠無法命中導致最高只能 60% | [2*] 僅建立 3 個有效 bins（`{0}`, `{1}`, `{2}`），多出的 2 個空 bins 不會建立（也不會拉低覆蓋率分母） | [3] 編譯期報錯
- **After**: [0] 把 `0, 1, 2` 重複放進後 2 個 bins | [1] 建立 5 個 bins，其中 2 個永遠無法命中導致最高只能 60% | [2*] 僅建立 3 個有效 bins，多出的 2 個空 bins 不會建立 | [3] 編譯期報錯

### 263. `sv-cv-113` Q3 (SV)
- **Question**: 如果在同一個 `coverpoint` 內，同一個數值 `5` 同時出現在兩個自訂 bins 中：`bins low = {[0:5]}; bins high = {[5:10]};`，當採樣到 `5` 時會如何計數？
- **Before**: [0] 只會算在先定義的 `low` 裡 | [1] 兩邊都不計數 | [2] 編譯期報錯禁止 bins 值域重疊 | [3*] 兩個 bin (`low` 與 `high`) 的命中計數器都會**同時加 1**！（SV 允許一般 bins 值域重疊，兩者皆會命中）
- **After**: [0] 只會算在先定義的 `low` 裡 | [1] 兩邊都不計數 | [2] 編譯期報錯禁止 bins 值域重疊 | [3*] 兩個 bin (`low` 與 `high`) 的命中計數器都會**同時加 1**

### 264. `sv-cv-113` Q5 (SV)
- **Question**: 宣告 `coverpoint a;` 且在內部定義了顯式 `bins zero = {0};`（但沒定義 `1..7` 也沒寫 `default`），當採樣到 `a == 5` 時會發生什麼？
- **Before**: [0] 會被歸入 `zero` bin | [1] 模擬器自動幫 `1..7` 補建 auto bins | [2*] `5` 不在任何已定義的 bin 中，本次採樣被安靜忽略不計分也不報錯（一旦顯式定義了任一 `bins`，模擬器就不再自動建立 auto bins！） | [3] 觸發 `illegal_bins` 錯誤
- **After**: [0] 會被歸入 `zero` bin | [1] 模擬器自動幫 `1..7` 補建 auto bins | [2*] `5` 不在任何已定義的 bin 中 | [3] 觸發 `illegal_bins` 錯誤

### 265. `sv-cv-114` Q1 (SV)
- **Question**: 在 `cross cp_a, cp_b { bins special = binsof(cp_a.b0) && binsof(cp_b.b1); }` 中，自訂顯式 `bins special` 之後，其他未列出的交叉組合（如 `b0 x b0`、`b1 x b1`）會被自動移除嗎？
- **Before**: [0*] 不會！與 `coverpoint` 不同，在 `cross` 內定義顯式 `bins` 之後，其餘未包含的自動交叉 bins **依然會保留**並繼續計入分母（若要排除其他組合必須用 `ignore_bins`！） | [1] 編譯期報錯，不能在 `cross` 內寫 `bins` | [2] 會自動把其餘組合轉成 `illegal_bins` | [3] 會，跟 `coverpoint` 一樣只剩 `special` 1 個 bin
- **After**: [0*] 不會，與 `coverpoint` 不同 | [1] 編譯期報錯，不能在 `cross` 內寫 `bins` | [2] 會自動把其餘組合轉成 `illegal_bins` | [3] 會，跟 `coverpoint` 一樣只剩 `special` 1 個 bin

### 266. `sv-cv-114` Q2 (SV)
- **Question**: 在 `cross cp_a, cp_b;` 中，`cp_a` 定義了 `bins a0 = {0}; bins a1 = {1};` 且有一個 transition bin `bins t = (0 => 1);`。請問 transition bin `t` 會參與 `cross` 交叉嗎？
- **Before**: [0*] 不會！IEEE 1800 規定 Transition Bins 不參與 `cross` 交叉覆蓋率計算（只有數值 Value Bins 參與 `cross`） | [1] 會造成編譯錯誤 | [2] 只有在 `cp_b` 也是 transition bin 時才參與 | [3] 會，總共產生 `3 x cp_b` 個交叉箱
- **After**: [0*] 不會，IEEE 1800 規定 Transition Bins 不參與 `cross` 交叉覆蓋率計算 | [1] 會造成編譯錯誤 | [2] 只有在 `cp_b` 也是 transition bin 時才參與 | [3] 會，總共產生 `3 x cp_b` 個交叉箱

### 267. `sv-cv-114` Q3 (SV)
- **Question**: 若想對兩個普通變數 `bit [1:0] a, b;` 快速做交叉覆蓋率，是否一定要先替它們寫出 `coverpoint a;` 與 `coverpoint b;` 才能寫 `cross a, b;`？
- **Before**: [0] 直接寫 `cross a, b;` 會建立 0 個 bins | [1*] 不強制！直接寫 `cross a, b;` 時編譯器會為變數自動建立隱式 coverpoint（但實務上仍強烈推薦先顯式寫 `coverpoint` 以便客製化 bins 與命名！） | [2] 強制一定要先寫 `coverpoint` 否則編譯報錯 | [3] 只能對 1-bit 變數省略 `coverpoint`
- **After**: [0] 直接寫 `cross a, b;` 會建立 0 個 bins | [1*] 不強制，直接寫 `cross a, b;` 時編譯器會為變數自動建立隱式 coverpoint | [2] 強制一定要先寫 `coverpoint` 否則編譯報錯 | [3] 只能對 1-bit 變數省略 `coverpoint`

### 268. `sv-cv-114` Q5 (SV)
- **Question**: 當在 `cross` 中設定 `iff (rst_n && en)` 條件時（如 `cx: cross cp_a, cp_b iff (rst_n && en);`），它代表什麼意義？
- **Before**: [0] 會同時停用整個 `covergroup` | [1*] 只有當 `rst_n && en` 為真時才對該 `cross` 執行採樣，為假時跳過本次交叉採樣（不影響兩個單獨 `coverpoint` 各自的採樣） | [2] 為假時把所有交叉箱清零 | [3] 語法錯誤，`cross` 不支援 `iff` 子句
- **After**: [0] 會同時停用整個 `covergroup` | [1*] 只有當 `rst_n && en` 為真時才對該 `cross` 執行採樣 | [2] 為假時把所有交叉箱清零 | [3] 語法錯誤，`cross` 不支援 `iff` 子句

### 269. `sv-cv-115` Q1 (SV)
- **Question**: 在管線化匯流排中，第 1 拍與第 2 拍連續出現 `req == 1`，而斷言為 `assert property (@(posedge clk) req |-> ##2 ack);`。第 2 拍的新 `req` 會取消第 1 拍進行中的檢查嗎？
- **Before**: [0] 會，同時間最多只能有一筆進行中的檢查 | [1] 必須手動用 `fork...join_none` 包住 `assert property` | [2*] 不會！Concurrent Assertion 在每一個時脈正緣都會派生出完全獨立的評估嘗試 (Evaluation Attempt)，第 1 拍與第 2 拍的檢查平行推進互不覆蓋 | [3] 第 2 拍的 `req` 會被直接忽略
- **After**: [0] 會，同時間最多只能有一筆進行中的檢查 | [1] 必須手動用 `fork...join_none` 包住 `assert property` | [2*] 不會，Concurrent Assertion 在每一個時脈正緣都會派生出完全獨立的評估嘗試 (Evaluation Attempt) | [3] 第 2 拍的 `req` 會被直接忽略

### 270. `sv-cv-115` Q2 (SV)
- **Question**: 假設在 `a_pipe: assert property (p_pipe) $display("PASS");` 中寫了 Pass Action Block，當 `req == 0`（前件不成立）時，多數模擬器對 Vacuous Pass 的預設處理為何？
- **Before**: [0] 每一拍 `req == 0` 都會印出 `PASS` | [1] Vacuous Pass 會觸發 `else` 失敗區塊 | [2] 編譯器禁止在 `assert property` 寫 Pass Action Block | [3*] IEEE 1800 規範 Vacuous Pass **不會**觸發 Pass Action Block（否則平常沒發 `req` 時每拍都會洗版印出 PASS！），只有 Non-vacuous 真實匹配才會執行 Pass Action
- **After**: [0] 每一拍 `req == 0` 都會印出 `PASS` | [1] Vacuous Pass 會觸發 `else` 失敗區塊 | [2] 編譯器禁止在 `assert property` 寫 Pass Action Block | [3*] IEEE 1800 規範 Vacuous Pass **不會**觸發 Pass Action Block

### 271. `sv-cv-115` Q3 (SV)
- **Question**: 在 Formal Verification（形式驗證）工具中，`assert property` 與 `assume property` 扮演的角色有何不同？
- **Before**: [0] `assume` 在動態模擬中會被完全忽略不檢查 | [1] 兩者在 Formal 中完全一樣 | [2*] `assert` 是要數學證明 DUT **必須滿足**的性質（證明目標）；`assume` 是用來約束 Formal 引擎送入 DUT 輸入埠的**合法環境假設**（在動態模擬中 `assume` 亦會像 `assert` 一樣檢查輸入是否合法） | [3] `assume` 只檢查輸出，`assert` 只檢查輸入
- **After**: [0] `assume` 在動態模擬中會被完全忽略不檢查 | [1] 兩者在 Formal 中完全一樣 | [2*] `assert` 是要數學證明 DUT **必須滿足**的性質 | [3] `assume` 只檢查輸出，`assert` 只檢查輸入

### 272. `sv-cv-115` Q4 (SV)
- **Question**: 若使用 `bind` 語句將一個獨立的 SVA Checker 模組掛載到 RTL DUT 內部（例如 `bind my_dut my_sva_chk u_chk(.*);`），這種架構的最大好處是什麼？
- **Before**: [0*] **完全不需修改 RTL 設計原始碼**，就能將 SVA 斷言與功能覆蓋率直接綁定到 DUT 內部訊號（含內部 FSM 狀態與 FIFO 指標）進行白箱驗證！ | [1] 可讓 SVA 直接宣告在 `class` 內 | [2] 可省去時脈連線 | [3] 可讓 SVA 斷言自動合成進最終晶片網表
- **After**: [0*] **完全不需修改 RTL 設計原始碼** | [1] 可讓 SVA 直接宣告在 `class` 內 | [2] 可省去時脈連線 | [3] 可讓 SVA 斷言自動合成進最終晶片網表

### 273. `sv-cv-115` Q5 (SV)
- **Question**: 當模擬時間走到 `$finish` 結束模擬的瞬間，若有一條 `assert property (@(posedge clk) req |-> ##[1:10] ack)` 才剛在第 2 拍啟動、還沒等到 `ack` 模擬就結束了，它算通過還是未完成？
- **Before**: [0] 永遠自動算 PASS 並計入 `cover` | [1] 永遠自動算 FAIL 並報錯 | [2*] 屬於未完成 (Incomplete / Pending)，依強弱運算子 (`strong` vs `weak`) 決定：預設弱序列在模擬結束時不報錯，但若外包 `strong(...)` 則模擬結束時未收尾會報錯 | [3] 模擬器會自動延長模擬時間直到等到 `ack`
- **After**: [0] 永遠自動算 PASS 並計入 `cover` | [1] 永遠自動算 FAIL 並報錯 | [2*] 屬於未完成 (Incomplete / Pending) | [3] 模擬器會自動延長模擬時間直到等到 `ack`

### 274. `sv-cv-116` Q1 (SV)
- **Question**: 在 Immediate Assertion `assert (sig);` 中，當 `sig` 的值為 `1'bx` 或 `1'bz` 時，該斷言會判定為通過還是失敗？
- **Before**: [0] 編譯期報錯禁止對 4-state 使用 `assert` | [1] 靜默忽略不判通過也不判失敗 | [2*] 判定為失敗（在 SV 斷言中只有已知的非零值算真，`0`、`x`、`z` 一律判定為假而進入 `else` 報錯） | [3] 判定為通過，因為 `x` 不等於 `0`
- **After**: [0] 編譯期報錯禁止對 4-state 使用 `assert` | [1] 靜默忽略不判通過也不判失敗 | [2*] 判定為失敗（在 SV 斷言中只有已知的非零值算真 | [3] 判定為通過，因為 `x` 不等於 `0`

### 275. `sv-cv-116` Q2 (SV)
- **Question**: 在 Immediate Assertion 失敗的 `else` 分支呼叫 `$fatal(1, "Overflow!");` 與 `$error("Overflow!");`，兩者最核心的行為差別為何？
- **Before**: [0] `$error` 會立刻中止模擬，`$fatal` 繼續執行 | [1*] `$fatal` 印出錯誤訊息後會**立即終止整個模擬**（類似 `$finish`）；`$error` 僅回報錯誤並讓模擬繼續執行後續測試 | [2] 兩者皆會立即中止模擬，只是文字前綴不同 | [3] `$fatal` 不能傳入格式化參數
- **After**: [0] `$error` 會立刻中止模擬，`$fatal` 繼續執行 | [1*] `$fatal` 印出錯誤訊息後會**立即終止整個模擬** | [2] 兩者皆會立即中止模擬，只是文字前綴不同 | [3] `$fatal` 不能傳入格式化參數

### 276. `sv-cv-116` Q3 (SV)
- **Question**: 下列哪一段程式碼**無法**使用 Immediate Assertion 表達，必須改用 Concurrent Assertion？
- **Before**: [0*] 「每當 `req` 拉高時，必須在接下來的 1 到 4 個時脈正緣之間看到 `gnt` 拉高」 | [1] 「呼叫 `tr.randomize()` 必須回傳 `1`」 | [2] 「封包長度 `len` 必須是 4 的倍數」 | [3] 「`idx` 必須小於 `arr.size()`」
- **After**: [0*] 「每當 `req` 拉高時 | [1] 「呼叫 `tr.randomize()` 必須回傳 `1`」 | [2] 「封包長度 `len` 必須是 4 的倍數」 | [3] 「`idx` 必須小於 `arr.size()`」

### 277. `sv-cv-116` Q4 (SV)
- **Question**: 關於為 Immediate Assertion 加上標籤（例如 `chk_align: assert (addr[1:0] == 0);`），在實務驗證除錯上有何益處？
- **Before**: [0] 加了標籤才會啟用 `$error` 輸出 | [1*] 模擬器報錯日誌、波形視窗與覆蓋率報表會直接顯示清晰的斷言名稱 `chk_align`，讓工程師一眼定位哪條規則被違反，也方便用 `$assertoff(0, tb.chk_align)` 單獨控制 | [2] 加了標籤會自動變成 Concurrent Assertion | [3] 不加標籤無法在 `class` 中使用
- **After**: [0] 加了標籤才會啟用 `$error` 輸出 | [1*] 模擬器報錯日誌、波形視窗與覆蓋率報表會直接顯示清晰的斷言名稱 `chk_align` | [2] 加了標籤會自動變成 Concurrent Assertion | [3] 不加標籤無法在 `class` 中使用

### 278. `sv-cv-116` Q5 (SV)
- **Question**: 在模擬中若想在 Reset 期間暫時關閉某模組底下全部斷言的執行，並在 Reset 結束後重新開啟，SystemVerilog 內建了哪組系統控制任務？
- **Before**: [0] `stop_sva()` 與 `start_sva()` | [1*] `$assertoff` 與 `$asserton`（以及 `$assertkill` 中止進行中的斷言） | [2] `assert_mode(0)` 與 `assert_mode(1)` | [3] `$disable_assert` 與 `$enable_assert`
- **After**: [0] `stop_sva()` 與 `start_sva()` | [1*] `$assertoff` 與 `$asserton` | [2] `assert_mode(0)` 與 `assert_mode(1)` | [3] `$disable_assert` 與 `$enable_assert`

### 279. `sv-cv-118` Q1 (SV)
- **Question**: 若 `logic [3:0] bus;` 在第 1 拍為 `4'b0000`、第 2 拍變為 `4'b0010`（十進位 0 變 2），請問在第 2 拍呼叫 `$rose(bus)` 與 `$changed(bus)` 的結果分別為何？
- **Before**: [0] 兩者皆為 `0` | [1] 兩者皆為 `1` | [2] `$rose(bus)` 會編譯報錯，不能傳多位元向量 | [3*] `$rose(bus)` 為 **`0`**（因為 `$rose` 只看最低位元 `bus[0]`，仍為 `0 -> 0`！），而 `$changed(bus)` 為 **`1`**（完整比較全部 4 個位元）
- **After**: [0] 兩者皆為 `0` | [1] 兩者皆為 `1` | [2] `$rose(bus)` 會編譯報錯，不能傳多位元向量 | [3*] `$rose(bus)` 為 **`0`**

### 280. `sv-cv-118` Q2 (SV)
- **Question**: 當 1-bit 訊號 `sig` 在第 1 拍為 `1'bx`、第 2 拍為 `1'b0` 時，第 2 拍的 `$fell(sig)` 與 `$rose(sig)` 分別回傳什麼？
- **Before**: [0*] `$fell(sig) == 1`（`1/X/Z -> 0` 皆視為下降沿 `$fell`），`$rose(sig) == 0` | [1] 兩者皆回傳 `1'bx` | [2] 兩者皆為 `0`（因為前拍是 `x`） | [3] `$rose(sig) == 1`
- **After**: [0*] `$fell(sig) == 1` | [1] 兩者皆回傳 `1'bx` | [2] 兩者皆為 `0`（因為前拍是 `x`） | [3] `$rose(sig) == 1`

### 281. `sv-cv-118` Q3 (SV)
- **Question**: 在模擬的第一個有效時脈正緣（尚未有上一拍歷史資料時）評估 `$past(sig, 1)`，依 IEEE 1800 會回傳什麼？
- **Before**: [0] 自動延後到第 2 拍才評估 | [1] 直接觸發執行期陣列越界錯誤 | [2*] 回傳 `sig` 所屬資料型別的預設初值（4-state `logic` 回傳 `X`、2-state `bit` 回傳 `0`） | [3] 回傳當前拍的值
- **After**: [0] 自動延後到第 2 拍才評估 | [1] 直接觸發執行期陣列越界錯誤 | [2*] 回傳 `sig` 所屬資料型別的預設初值 | [3] 回傳當前拍的值

### 282. `sv-cv-118` Q4 (SV)
- **Question**: 在 4 引數形式 `$past(data, 1, valid, @(posedge clk))` 中，第三個引數 `valid`（Expression Gating）的作用為何？
- **Before**: [0*] 只在 `valid == 1` 的時脈拍才更新並推移 `$past` 的歷史值，藉此直接取得「**上一筆有效交易**的 `data`」（自動跳過中間任意數量的 `valid == 0` 空拍！） | [1] 代表 `data` 必須大於 `valid` | [2] 用來指定 Reset 訊號 | [3] 當 `valid == 0` 時把 `$past` 清零
- **After**: [0*] 只在 `valid == 1` 的時脈拍才更新並推移 `$past` 的歷史值 | [1] 代表 `data` 必須大於 `valid` | [2] 用來指定 Reset 訊號 | [3] 當 `valid == 0` 時把 `$past` 清零

### 283. `sv-cv-118` Q5 (SV)
- **Question**: 對於 `logic [7:0] d;`，第 1 拍 `d = 8'b0000_xxxx`，第 2 拍 `d = 8'b0000_xxxx`，請問第 2 拍的 `$stable(d)` 回傳什麼？
- **Before**: [0] `0` | [1*] `1`（`$stable` 使用嚴格 4-state Case Equality `===` 比對，兩拍皆為 `8'b0000_xxxx` 故視為未變動） | [2] 編譯錯誤 | [3] `1'bx`
- **After**: [0] `0` | [1*] `1`（`$stable` 使用嚴格 4-state Case Equality `===` 比對 | [2] 編譯錯誤 | [3] `1'bx`

### 284. `sv-cv-119` Q1 (SV)
- **Question**: 在 SVA 中，寫法 `##2 a`（開頭直接寫 `##2`）與 `a ##2 b` 的意義分別為何？
- **Before**: [0] `##2` 代表延遲 2ns 絕對時間 | [1] `##2 a` 表示連續 2 拍 `a` 皆為 1 | [2] 兩者語法都禁止省略左側條件 | [3*] `##2 a` 表示從啟動拍起算延遲 2 個時脈週期後檢查 `a`；`a ##2 b` 表示啟動拍檢查 `a`，再隔 2 個時脈週期檢查 `b`
- **After**: [0] `##2` 代表延遲 2ns 絕對時間 | [1] `##2 a` 表示連續 2 拍 `a` 皆為 1 | [2] 兩者語法都禁止省略左側條件 | [3*] `##2 a` 表示從啟動拍起算延遲 2 個時脈週期後檢查 `a`

### 285. `sv-cv-119` Q2 (SV)
- **Question**: 比較 `s1 ##0 s2` 與 `s1 ##1 s2` 串聯兩條序列的差別，下列何者正確？
- **Before**: [0*] `s1 ##0 s2` 要求 `s2` 的起點拍與 `s1` 的終點拍在**同一拍重疊**；`s1 ##1 s2` 要求 `s2` 在 `s1` 結束後的**下一拍**開始 | [1] `s1 ##0 s2` 等價於 `s1 || s2` | [2] `##0` 是非法語法，最小延遲為 `##1` | [3] `s1 ##0 s2` 代表跳過 `s1` 直接檢查 `s2`
- **After**: [0*] `s1 ##0 s2` 要求 `s2` 的起點拍與 `s1` 的終點拍在**同一拍重疊** | [1] `s1 ##0 s2` 等價於 `s1 || s2` | [2] `##0` 是非法語法，最小延遲為 `##1` | [3] `s1 ##0 s2` 代表跳過 `s1` 直接檢查 `s2`

### 286. `sv-cv-119` Q3 (SV)
- **Question**: 若寫了斷言 `assert property (@(posedge clk) $rose(req) |-> ##[1:$] ack);`（未加 `strong`），在模擬中 `req` 拉高了但直到呼叫 `$finish` 整場模擬都沒有出現 `ack`，模擬器會報錯嗎？
- **Before**: [0] 編譯期禁止使用 `$` 符號 | [1] 一定會立刻報錯 | [2*] 預設不會報錯，因為未標 `strong` 的無界序列屬 `weak`（只要沒明確違反就不報錯）；必須寫成 `strong(##[1:$] ack)` 才能在模擬結束時抓出「未完成即結束」的 Hang 死 Bug | [3] 會自動卡住 `$finish` 永遠不結束模擬
- **After**: [0] 編譯期禁止使用 `$` 符號 | [1] 一定會立刻報錯 | [2*] 預設不會報錯 | [3] 會自動卡住 `$finish` 永遠不結束模擬

### 287. `sv-cv-119` Q4 (SV)
- **Question**: 在 `a ##[0:2] b` 中，當 `a` 與 `b` 在同一拍同時為 `1` 時，這條序列是否匹配成功？
- **Before**: [0] 語法錯誤，延遲範圍下界最小必須是 `1` | [1*] 匹配成功！因為下界為 `0`，包含 `a ##0 b`（同拍）、`a ##1 b`（+1 拍）與 `a ##2 b`（+2 拍）三種情形 | [2] 失敗，`b` 至少要在下一拍才算 | [3] 只在 `a` 連續維持 2 拍時才算成功
- **After**: [0] 語法錯誤，延遲範圍下界最小必須是 `1` | [1*] 匹配成功，因為下界為 `0` | [2] 失敗，`b` 至少要在下一拍才算 | [3] 只在 `a` 連續維持 2 拍時才算成功

### 288. `sv-cv-119` Q5 (SV)
- **Question**: 撰寫 `a ##[1:3] b` 搭配 `|->` 時，若寫在前件 `(a ##[1:3] b) |-> c` 與寫在後件 `a |-> (##[1:3] b)`，下列敘述何者正確？
- **Before**: [0*] 寫在前件時若 `b` 在範圍內多次成立會觸發多次後件檢查（常需加 `first_match`）；寫在後件時只要 `b` 在 1..3 拍內首次成立該次檢查即立刻 PASS | [1] 兩者皆只看第 3 拍的 `b` | [2] 兩者完全都需要加上 `first_match` | [3] 不能把 `##[1:3]` 寫在 `|->` 的左側
- **After**: [0*] 寫在前件時若 `b` 在範圍內多次成立會觸發多次後件檢查 | [1] 兩者皆只看第 3 拍的 `b` | [2] 兩者完全都需要加上 `first_match` | [3] 不能把 `##[1:3]` 寫在 `|->` 的左側

### 289. `sv-cv-137` Q1 (SV)
- **Question**: 在 IEEE 1800 事件排程模型中，`program` 區塊內的 `initial` 語句預設執行在哪一個區間，藉以避開與 `module` 內 RTL 邏輯的零延遲競爭？
- **Before**: [0] Postponed 區間 | [1*] Reactive 區間（位於 `module` 的 Active、NBA 與 SVA Observed 區間之後） | [2] Active 區間最開頭 | [3] Preponed 區間
- **After**: [0] Postponed 區間 | [1*] Reactive 區間 | [2] Active 區間最開頭 | [3] Preponed 區間

### 290. `sv-cv-137` Q2 (SV)
- **Question**: 下列哪一種語法結構是 IEEE 1800 明確**禁止**寫在 `program ... endprogram` 內部的？
- **Before**: [0] `class` 與 `task` / `function` | [1] `forever` 迴圈 | [2*] `always` 區塊（以及實例化 `module` 或 `interface`） | [3] `initial` 與 `final` 區塊
- **After**: [0] `class` 與 `task` / `function` | [1] `forever` 迴圈 | [2*] `always` 區塊 | [3] `initial` 與 `final` 區塊

### 291. `sv-cv-137` Q3 (SV)
- **Question**: 當整個模擬裡有一個持續翻轉的 `always #5 clk = ~clk;` 位於 `module` 內，以及一個不呼叫 `$finish` 的 `program` 實例。當 `program` 內所有 `initial` 區塊執行完畢時，模擬器會怎麼做？
- **Before**: [0] 僅關閉 `program`，時脈繼續無限跑下去 | [1*] 自動隱式呼叫 `$finish` 結束整場模擬（即使 `module` 內的時脈 `always` 仍在跑！） | [2] 模擬永遠不會結束 | [3] 觸發執行期錯誤
- **After**: [0] 僅關閉 `program`，時脈繼續無限跑下去 | [1*] 自動隱式呼叫 `$finish` 結束整場模擬 | [2] 模擬永遠不會結束 | [3] 觸發執行期錯誤

### 292. `sv-cv-137` Q4 (SV)
- **Question**: 為何現代 UVM 1.2 / IEEE 1800.2 驗證實務幾乎**全面淘汰 `program` block**，改用 `module tb_top` 搭配 `interface` + `clocking block`？
- **Before**: [0] 因為 `program` 執行速度比 `module` 慢十倍 | [1*] 因為 `program` 禁止 `always`、且 Reactive/Active 跨區間跳轉在多層元件與 `uvm_config_db`/Callback/VIP 整合時容易引發難除錯的工具差異與排程死角；而 Clocking Block 本身就能乾淨消除所有競爭！ | [2] 因為 IEEE 1800-2017 已經把 `program` 關鍵字從語言中刪除 | [3] 因為 `program` 裡不能使用 `class` 與 `randomize()`
- **After**: [0] 因為 `program` 執行速度比 `module` 慢十倍 | [1*] 因為 `program` 禁止 `always`、且 Reactive/Active 跨區間跳轉在多層元件與 `uvm_config_db`/Callback/VIP 整合時容易引發難除錯的工具差異與排程死角 | [2] 因為 IEEE 1800-2017 已經把 `program` 關鍵字從語言中刪除 | [3] 因為 `program` 裡不能使用 `class` 與 `randomize()`

### 293. `sv-cv-137` Q5 (SV)
- **Question**: 在 `program` 內部若透過阻塞賦值 `=` 去驅動一個連接到外部 `module` 的 `output` 訊號，會違反什麼規則？
- **Before**: [0] 只能驅動 `bit` 不能驅動 `logic` | [1] 只能用 `assign` 驅動 | [2] 完全允許任意使用 `=` 驅動 | [3*] 依 IEEE 1800，`program` 對外部設計變數 (`module`/`interface` 訊號) 僅允許使用**非阻塞賦值 `<=`**（或透過 Clocking Block 驅動），禁止用阻塞 `=` 直接改寫設計變數！
- **After**: [0] 只能驅動 `bit` 不能驅動 `logic` | [1] 只能用 `assign` 驅動 | [2] 完全允許任意使用 `=` 驅動 | [3*] 依 IEEE 1800

### 294. `sv-cv-138` Q1 (SV)
- **Question**: 當執行模擬命令為 `./simv +MODE=FAST +DEBUG_MEM` 時，程式中執行 `if ($test$plusargs("DEBUG"))` 會得到什麼布林結果？
- **Before**: [0*] `1`（True！因為 `"DEBUG"` 是 `"DEBUG_MEM"` 的開頭前綴子字串，故 `$test$plusargs` 會匹配成功） | [1] 回傳 `2` | [2] 編譯期報錯 | [3] `0`（False，因為不是完全相等）
- **After**: [0*] `1`（True | [1] 回傳 `2` | [2] 編譯期報錯 | [3] `0`（False，因為不是完全相等）

### 295. `sv-cv-138` Q2 (SV)
- **Question**: 若命令列傳入 `+VAL=1234`，但程式碼寫 `string s; void'($value$plusargs("VAL=%s", s));`，`s` 會得到什麼值？
- **Before**: [0] 空字串 `""` | [1] 整數 `1234` 並報型別錯誤 | [2] 解析失敗回傳 `0`，因為 `1234` 是數字不是字串 | [3*] 字串 `"1234"`（`%s` 把等號後的任意非空白字元都當作字串讀入）
- **After**: [0] 空字串 `""` | [1] 整數 `1234` 並報型別錯誤 | [2] 解析失敗回傳 `0`，因為 `1234` 是數字不是字串 | [3*] 字串 `"1234"`

### 296. `sv-cv-138` Q3 (SV)
- **Question**: 若命令列傳入 `+NAME=Alice`（注意是小寫 `Alice`），但程式碼寫 `$value$plusargs("name=%s", s)`（鍵名寫成小寫 `name`），結果為何？
- **Before**: [0] 匹配成功，`s = "Alice"` | [1] 匹配成功，但 `s` 被轉成全小寫 `"alice"` | [2] 編譯期報錯 | [3*] 匹配失敗回傳 `0`！（Plusargs 鍵名稱嚴格區分大小寫 Case-Sensitive！）
- **After**: [0] 匹配成功，`s = "Alice"` | [1] 匹配成功，但 `s` 被轉成全小寫 `"alice"` | [2] 編譯期報錯 | [3*] 匹配失敗回傳 `0`

### 297. `sv-cv-138` Q4 (SV)
- **Question**: 在 `$value$plusargs("ADDR=%0h", addr)` 中，若命令列傳入 `+ADDR=0x1A2B`（多寫了 `0x` 前綴），很多模擬器解析 `%h` 時會發生什麼問題？
- **Before**: [0] `%h` 強制要求一定要寫 `0x` 前綴 | [1] 自動當成十進位解析 | [2*] `%h` 期望純十六進位字元，遇到 `0x` 中的 `'x'` 可能提早中止或解析錯誤；業界慣例是命令列直接傳純十六進位 `+ADDR=1A2B`（或先用 `%s` 讀字串再自行剝除 `0x`） | [3] 會觸發 `$fatal`
- **After**: [0] `%h` 強制要求一定要寫 `0x` 前綴 | [1] 自動當成十進位解析 | [2*] `%h` 期望純十六進位字元 | [3] 會觸發 `$fatal`

### 298. `sv-cv-138` Q5 (SV)
- **Question**: 在撰寫 `$value$plusargs("CNT=%d", cnt)` 時，格式字串開頭要不要自己加上 `+` 號（寫成 `"+CNT=%d"`）？
- **Before**: [0*] **不要加 `+`！** 系統會自動對應命令列上的 `+` 前綴；若在字串裡多寫了 `+`，反而會去尋找命令列上的 `++CNT=...` 而永遠匹配失敗！ | [1] 必須加上 `+` 號否則永遠找不到 | [2] 加不加 `+` 效果完全相同 | [3] 不加 `+` 會報編譯錯誤
- **After**: [0*] **不要加 `+` | [1] 必須加上 `+` 號否則永遠找不到 | [2] 加不加 `+` 效果完全相同 | [3] 不加 `+` 會報編譯錯誤

### 299. `sv-cv-139` Q1 (SV)
- **Question**: 比較 `$fopen("out.log")`（不傳第二個模式參數，Multichannel Descriptor, MCD）與 `$fopen("out.log", "w")`（傳入模式字串，FD），兩者在同時開啟大量檔案時最大的限制差異為何？
- **Before**: [0] 兩者沒有任何限制差別 | [1*] 不傳模式的 MCD 使用 32-bit One-hot 位元遮罩（最多同時只能開 **30 個**檔案！）；傳入模式字串（如 `"w"`）的 FD 模式則支援開啟成千上萬個檔案（受限於 OS 上限） | [2] MCD 可以同時讀寫，FD 只能寫不能讀 | [3] FD 最多只能開 1 個檔案
- **After**: [0] 兩者沒有任何限制差別 | [1*] 不傳模式的 MCD 使用 32-bit One-hot 位元遮罩 | [2] MCD 可以同時讀寫，FD 只能寫不能讀 | [3] FD 最多只能開 1 個檔案

### 300. `sv-cv-139` Q2 (SV)
- **Question**: 呼叫 `$fgets(line, fd)` 讀取一行文字後，該 `string line` 變數的尾端通常會包含什麼特殊字元？
- **Before**: [0] 自動去除所有空白字元 | [1*] 換行字元 `\n`（ASCII `0x0A`，除非該行是檔案最後一行且無換行符），因此在做字串相等比對前常需注意去除尾端換行符！ | [2] 字串結尾會自動加上分號 `;` | [3] 一定會附帶 NUL `0x00`
- **After**: [0] 自動去除所有空白字元 | [1*] 換行字元 `\n` | [2] 字串結尾會自動加上分號 `;` | [3] 一定會附帶 NUL `0x00`

### 301. `sv-cv-139` Q3 (SV)
- **Question**: 在檔案寫入系統任務中，`$fdisplay(fd, ...)` 與 `$fwrite(fd, ...)` 的唯一差別為何？
- **Before**: [0*] `$fdisplay` 會在輸出結尾**自動附加換行符 `\n`**；`$fwrite` 則**不換行**（適合在同一行分多次拼接輸出） | [1] `$fwrite` 會自動呼叫 `$fclose` | [2] `$fwrite` 只能寫入二進位資料 | [3] `$fdisplay` 同時會印到螢幕上
- **After**: [0*] `$fdisplay` 會在輸出結尾**自動附加換行符 `\n`** | [1] `$fwrite` 會自動呼叫 `$fclose` | [2] `$fwrite` 只能寫入二進位資料 | [3] `$fdisplay` 同時會印到螢幕上

### 302. `sv-cv-139` Q4 (SV)
- **Question**: 欲把已寫到一半的讀檔指標重新移回檔案最開頭重讀一次，SystemVerilog 提供哪個系統函式？
- **Before**: [0] 必須關閉後才能重開，沒有移動指標的函式 | [1] `$fstart(fd)` | [2*] `$rewind(fd)`（或 `$fseek(fd, 0, 0)`） | [3] `$freset(fd)`
- **After**: [0] 必須關閉後才能重開，沒有移動指標的函式 | [1] `$fstart(fd)` | [2*] `$rewind(fd)` | [3] `$freset(fd)`

### 303. `sv-cv-139` Q5 (SV)
- **Question**: 為何在處理多欄位文字檔時，業界推薦先用 `$fgets(line, fd)` 讀出一整行再用 `$sscanf(line, ...)` 解析，而不是直接全程用 `$fscanf(fd, ...)`？
- **Before**: [0*] 因為 `$fgets` + `$sscanf` 可輕鬆跳過空行、註解行 (`//` 或 `#`)，即使某一行格式異常也只影響該行而不會讓後續全部欄位的讀取指標永久錯位！ | [1] 因為 `$fscanf` 不支援 `%h` 十六進位格式 | [2] 因為 `$sscanf` 執行速度慢但更省記憶體 | [3] 因為 `$fscanf` 在 SystemVerilog 已被廢棄
- **After**: [0*] 因為 `$fgets` + `$sscanf` 可輕鬆跳過空行、註解行 (`//` 或 `#`) | [1] 因為 `$fscanf` 不支援 `%h` 十六進位格式 | [2] 因為 `$sscanf` 執行速度慢但更省記憶體 | [3] 因為 `$fscanf` 在 SystemVerilog 已被廢棄

### 304. `sv-cv-145` Q1 (SV)
- **Question**: 比較 DPI-C 的 `import "DPI-C" pure function` 與 `import "DPI-C" context function`，下列哪一項敘述是正確的？
- **Before**: [0] `context` 函式不可接收 `int` 參數 | [1] 兩者可以同時寫在一起：`pure context function` | [2] `pure` 可以回呼 SV `export` 函式，只是不能消耗時間 | [3*] `pure` 函式承諾無副作用且絕不回呼 SV（模擬器可高度最佳化）；凡是內部會回呼 SV `export` 函式或使用 VPI/PLI 的 C 函式一律必須宣告為 `context`
- **After**: [0] `context` 函式不可接收 `int` 參數 | [1] 兩者可以同時寫在一起：`pure context function` | [2] `pure` 可以回呼 SV `export` 函式，只是不能消耗時間 | [3*] `pure` 函式承諾無副作用且絕不回呼 SV

### 305. `sv-cv-145` Q2 (SV)
- **Question**: 在 DPI-C 中將 SV 的 `string` 傳遞給 C 函式（`input string s`）時，C 端收到的 `const char*` 指標能否直接存進 C 的全域指標變數，等離開該函式後再拿來讀？
- **Before**: [0] DPI-C 不支援 `string` 型別 | [1] 只能存 10ns | [2*] **危險禁止！** 模擬器傳給 C 的字串指標生命週期僅保證在該次 DPI 呼叫期間有效，離開後可能被釋放或覆寫；若要長期保存必須在 C 側 `strdup()` / `strcpy()` 複製一份！ | [3] 完全安全，模擬器永遠不釋放該指標
- **After**: [0] DPI-C 不支援 `string` 型別 | [1] 只能存 10ns | [2*] **危險禁止 | [3] 完全安全，模擬器永遠不釋放該指標

### 306. `sv-cv-145` Q3 (SV)
- **Question**: 欲在 C 語言中操作 SV 傳進來的 4-state `logic [31:0]` 向量，`svdpi.h` 使用的資料結構 `svLogicVecVal` 包含哪兩個欄位來編碼 0 / 1 / X / Z？
- **Before**: [0] `val` 與 `mask` | [1] `hi` 與 `lo` | [2*] `aval` 與 `bval`（`bval=0,aval=0` -> 0；`bval=0,aval=1` -> 1；`bval=1,aval=0` -> Z；`bval=1,aval=1` -> X） | [3] `real_val` 與 `err_bit`
- **After**: [0] `val` 與 `mask` | [1] `hi` 與 `lo` | [2*] `aval` 與 `bval` | [3] `real_val` 與 `err_bit`

### 307. `sv-cv-145` Q4 (SV)
- **Question**: 使用 DPI-C 呼叫 C 函式時，如果 C 函式是寫在 C++ (`.cpp`) 檔案中，編譯連結階段常遇到「Undefined reference to `c_func`」找無符號錯誤，最常見的原因與解法為何？
- **Before**: [0*] C++ 的 Name Mangling 改變了函式符號名！必須在 `.cpp` 檔用 **`extern "C" { ... }`** 包裹所有要給 DPI-C 呼叫的函式（以及 `export` 進來的 SV 函式原型）！ | [1] 必須把檔名改成 `.svh` | [2] DPI-C 完全不支援 C++ 程式碼 | [3] C++ 函式必須寫成 `static`
- **After**: [0*] C++ 的 Name Mangling 改變了函式符號名 | [1] 必須把檔名改成 `.svh` | [2] DPI-C 完全不支援 C++ 程式碼 | [3] C++ 函式必須寫成 `static`

### 308. `sv-cv-145` Q5 (SV)
- **Question**: 與傳統 Verilog 的 PLI / VPI 介面相比，SystemVerilog DPI-C 最大的優勢為何？
- **Before**: [0*] 無須撰寫繁瑣的系統任務註冊表與 VPI 物件遍歷程式碼，直接以標準函式簽章零開銷互呼，效能高且程式碼精簡十倍 | [1] DPI-C 不需要提供 C 原始碼或 `.so` 函式庫 | [2] DPI-C 可以直接合成進 ASIC 電路 | [3] DPI-C 可以繞過所有型別檢查
- **After**: [0*] 無須撰寫繁瑣的系統任務註冊表與 VPI 物件遍歷程式碼 | [1] DPI-C 不需要提供 C 原始碼或 `.so` 函式庫 | [2] DPI-C 可以直接合成進 ASIC 電路 | [3] DPI-C 可以繞過所有型別檢查

### 309. `sv-cv-147` Q1 (SV)
- **Question**: 若定義巨集 `` `define ADD2(a, b) a + b ``（未加括號），接著計算 `int y = `ADD2(2, 3) * 4;`，請問 `y` 的實際計算結果為何？
- **Before**: [0] 編譯期報錯 | [1] `20` | [2*] `14`！（純文字展開為 `2 + 3 * 4`，先乘後加得 `2 + 12 = 14`，而非預期的 `20`！正確寫法必加括號 `((a) + (b))`） | [3] `24`
- **After**: [0] 編譯期報錯 | [1] `20` | [2*] `14`，（純文字展開為 `2 + 3 * 4` | [3] `24`

### 310. `sv-cv-147` Q2 (SV)
- **Question**: 在 SystemVerilog 多行巨集定義中，如果在行尾反斜線 `\` 的後面不小心多打了一個「空格 (Space)」，編譯器會如何反應？
- **Before**: [0*] 編譯期語法錯誤：`\` 必須緊貼換行符號 (Newline)，中間夾雜任何空白都會導致續行失敗 | [1] 只是警告不影響功能 | [2] 只把下一行當註解 | [3] 編譯器自動忽略 `\` 後方的空白
- **After**: [0*] 編譯期語法錯誤：`\` 必須緊貼換行符號 (Newline) | [1] 只是警告不影響功能 | [2] 只把下一行當註解 | [3] 編譯器自動忽略 `\` 後方的空白

### 311. `sv-cv-147` Q3 (SV)
- **Question**: 在 SystemVerilog 巨集中，符號 `` `` ``（雙反引號）與 `` `" ``（反引號加雙引號）各自的功能為何？
- **Before**: [0*] ``` `` ``` 用於將兩個標記無縫拼接成單一新識別字（Token Pasting，如 `reg_``id` -> `reg_0`）；``"` 用於在巨集內展開字串並允許內部替換巨集參數（Stringification） | [1] 兩者皆是用來撰寫多行註解 | [2] 兩者僅在 Verilog-1995 有效，SV 已移除 | [3] ``` `` ``` 用於取消巨集定義，``"` 用於跳脫換行
- **After**: [0*] ``` `` ``` 用於將兩個標記無縫拼接成單一新識別字 | [1] 兩者皆是用來撰寫多行註解 | [2] 兩者僅在 Verilog-1995 有效，SV 已移除 | [3] ``` `` ``` 用於取消巨集定義，``"` 用於跳脫換行

### 312. `sv-cv-147` Q4 (SV)
- **Question**: 為何業界 Coding Guideline 強烈建議：定義模組常數位寬或狀態碼時，優先使用 `parameter` / `localparam` / `enum`，而不要濫用 `` `define ``？
- **Before**: [0] `` `define `` 會拖慢模擬執行速度 50% | [1*] `` `define `` 沒有作用域隔離（跨越整個編譯順序全域生效，極易無聲覆蓋他人的同名巨集）且除錯器/波形工具看不到巨集名稱；而 `parameter`/`localparam`/`enum` 具嚴格作用域、型別安全且可參數化覆寫 | [2] `` `define `` 無法被合成工具支援 | [3] `` `define `` 不能定義整數常數
- **After**: [0] `` `define `` 會拖慢模擬執行速度 50% | [1*] `` `define `` 沒有作用域隔離且除錯器/波形工具看不到巨集名稱 | [2] `` `define `` 無法被合成工具支援 | [3] `` `define `` 不能定義整數常數

### 313. `sv-cv-147` Q5 (SV)
- **Question**: 在多檔案編譯中，為了防止同一個 `.svh` 標頭檔被重複 `` `include `` 造成類別重複定義錯誤，最標準的前置處理器保護寫法（Include Guard）為何？
- **Before**: [0] 在檔案開頭寫 `` `undef MY_FILE_SVH `` | [1] 在檔案開頭寫 `` `pragma once ``（非 IEEE 1800 標準，各家 EDA 工具相容性不一） | [2*] 在檔案開頭寫 `` `ifndef MY_FILE_SVH `` / `` `define MY_FILE_SVH ``，並在檔案最尾端寫 `` `endif `` | [3] 寫 `import MY_FILE_SVH::*;`
- **After**: [0] 在檔案開頭寫 `` `undef MY_FILE_SVH `` | [1] 在檔案開頭寫 `` `pragma once ``（非 IEEE 1800 標準，各家 EDA 工具相容性不一） | [2*] 在檔案開頭寫 `` `ifndef MY_FILE_SVH `` / `` `define MY_FILE_SVH `` | [3] 寫 `import MY_FILE_SVH::*;`

### 314. `uvm-cv-72` Q1 (UVM)
- **Question**: 關於 `uvm_root` 的實例化方式，下列敘述何者正確？
- **Before**: [0*] `uvm_root` 採用嚴格 Singleton 單例設計（建構子為 `protected`），全平台有且僅有一個實例，應透過 `uvm_root::get()`（或內建常數句柄 `uvm_top`）存取 | [1] `uvm_root` 繼承自 `uvm_object` 而非 `uvm_component` | [2] 使用者可以在每個 `uvm_env` 裡各建立一個 `uvm_root` | [3] `uvm_root` 必須用 `type_id::create("uvm_top", null)` 建立
- **After**: [0*] `uvm_root` 採用嚴格 Singleton 單例設計，全平台有且僅有一個實例 | [1] `uvm_root` 繼承自 `uvm_object` 而非 `uvm_component` | [2] 使用者可以在每個 `uvm_env` 裡各建立一個 `uvm_root` | [3] `uvm_root` 必須用 `type_id::create("uvm_top", null)` 建立

### 315. `uvm-cv-72` Q3 (UVM)
- **Question**: 在 `uvm_root::set_timeout(500us, 0)` 中，第二個布林參數 `overridable` 設為 `0` 代表什麼意思？
- **Before**: [0] 停用 Timeout 功能 | [1] 超時後自動重跑測試 | [2*] 鎖定此 500us 上限，即使模擬命令列傳入 `+UVM_TIMEOUT=2ms` 也**無法覆蓋**它（通常建議設為 `1` 保留命令列彈性） | [3] 將時間單位強制改成 ps
- **After**: [0] 停用 Timeout 功能 | [1] 超時後自動重跑測試 | [2*] 鎖定此 500us 上限 | [3] 將時間單位強制改成 ps

### 316. `uvm-cv-72` Q4 (UVM)
- **Question**: 如果開發者在 `tb_top` 的 `run_test()` 後面還寫了自訂的收尾統計檢查碼（例如檢查外部 DPI 檔案完整性），卻發現永遠執行不到 `run_test()` 下一行，原因與解法為何？
- **Before**: [0] 必須把程式碼改寫在 `always` 裡 | [1] 因為 `initial` 區塊不能寫超過兩行 | [2] 因為 `run_test()` 永遠不會結束 | [3*] 因為 `uvm_root::finish_on_completion` 預設為 `1`，UVM 結束後直接呼叫 `$finish` 結束模擬；將 `uvm_root::get().finish_on_completion = 0;` 後 `run_test()` 才會正常返回到下一行
- **After**: [0] 必須把程式碼改寫在 `always` 裡 | [1] 因為 `initial` 區塊不能寫超過兩行 | [2] 因為 `run_test()` 永遠不會結束 | [3*] 因為 `uvm_root::finish_on_completion` 預設為 `1`

### 317. `uvm-cv-72` Q5 (UVM)
- **Question**: 在一個尚未設定 `parent` 的頂層元件中呼叫 `uvm_component::new("my_comp", null)` 時，它最終會被掛在誰的底下？
- **Before**: [0*] 自動成為 `uvm_root`（`uvm_top`）的直接子元件 | [1] 成為孤兒元件，不屬於任何樹 | [2] 自動成為 `uvm_test_top` 的子元件 | [3] 編譯階段會報錯
- **After**: [0*] 自動成為 `uvm_root`的直接子元件 | [1] 成為孤兒元件，不屬於任何樹 | [2] 自動成為 `uvm_test_top` 的子元件 | [3] 編譯階段會報錯

### 318. `uvm-cv-75` Q1 (UVM)
- **Question**: 當對一個物件呼叫無參數的 `obj.print()` 時，UVM 預設使用哪一種列印格式？
- **Before**: [0] `uvm_default_tree_printer`（樹狀） | [1] JSON 格式 | [2*] `uvm_default_table_printer`（表格對齊，包含 Name / Type / Size / Value 四欄） | [3] `uvm_default_line_printer`（單行）
- **After**: [0] `uvm_default_tree_printer`（樹狀） | [1] JSON 格式 | [2*] `uvm_default_table_printer` | [3] `uvm_default_line_printer`（單行）

### 319. `uvm-cv-75` Q2 (UVM)
- **Question**: 假設一個乙太網路封包物件裡包含一個 1500-byte 的動態陣列 `payload[]`，如何防止 `obj.sprint()` 把 1500 行資料全印出來洗爆 Log 檔？
- **Before**: [0] 無法限制陣列列印行數 | [1] 只能把 `payload` 加上 `UVM_NOPRINT` 完全不印 | [2] 把 `payload` 改成靜態陣列 | [3*] 設定 `printer.knobs.begin_elements = 4; printer.knobs.end_elements = 4;`（只顯示陣列開頭與結尾各 4 個元素，中間以 `...` 省略）
- **After**: [0] 無法限制陣列列印行數 | [1] 只能把 `payload` 加上 `UVM_NOPRINT` 完全不印 | [2] 把 `payload` 改成靜態陣列 | [3*] 設定 `printer.knobs.begin_elements = 4; printer.knobs.end_elements = 4;`

### 320. `uvm-cv-75` Q3 (UVM)
- **Question**: 想要把整個交易物件壓縮成「單行（Single Line）」放進 `` `uvm_info `` 以便日後用 `grep` 快速檢索大量交易紀錄，最省事的內建列印器是哪一個？
- **Before**: [0*] `uvm_default_line_printer`（或自行覆寫 `convert2string()`） | [1] `uvm_default_table_printer` | [2] `uvm_default_comparer` | [3] `uvm_default_tree_printer`
- **After**: [0*] `uvm_default_line_printer` | [1] `uvm_default_table_printer` | [2] `uvm_default_comparer` | [3] `uvm_default_tree_printer`

### 321. `uvm-cv-75` Q4 (UVM)
- **Question**: 在 `uvm_printer_knobs` 中，設定 `printer.knobs.depth = 1;` 的效果為何？
- **Before**: [0] 將所有數字縮排 1 個空白 | [1*] 限制巢狀子物件展開的遞迴深度最多 1 層（避免多層嵌套的大型 Config 或 Env 物件無止盡展開） | [2] 只列印 1 個欄位就停止 | [3] 只印出十進位數字
- **After**: [0] 將所有數字縮排 1 個空白 | [1*] 限制巢狀子物件展開的遞迴深度最多 1 層 | [2] 只列印 1 個欄位就停止 | [3] 只印出十進位數字

### 322. `uvm-cv-75` Q5 (UVM)
- **Question**: 在 IEEE 1800.2 中，當 `obj.print()` 被呼叫時，UVM 底層依序會自動觸發物件內的哪個虛擬方法，讓不使用 Field Macros 的類別也能完整參與 Table / Tree / Line 列印？
- **Before**: [0] `report_phase()` | [1] `do_record()` | [2*] `do_print(uvm_printer printer)`（內部呼叫 `printer.print_field_int()` / `print_string()` / `print_object()`） | [3] `convert2string()`
- **After**: [0] `report_phase()` | [1] `do_record()` | [2*] `do_print(uvm_printer printer)` | [3] `convert2string()`

### 323. `uvm-cv-76` Q1 (UVM)
- **Question**: 撰寫一個 UVM 類別時，使用 `` `uvm_object_utils(my_tx) `` 與 `` `uvm_object_utils_begin(my_tx) ... `uvm_object_utils_end `` 的差異為何？
- **Before**: [0*] 單行版只做 Factory 註冊（推薦搭配手寫 `do_*` 方法）；`_begin ... _end` 區塊版則允許在中間夾入 `` `uvm_field_* `` 巨集以自動實作資料操作方法 | [1] 兩者完全不同，區塊版不會註冊 Factory | [2] 單行版不支援 `type_id::create()` | [3] 區塊版只能用於 `uvm_component`
- **After**: [0*] 單行版只做 Factory 註冊 | [1] 兩者完全不同，區塊版不會註冊 Factory | [2] 單行版不支援 `type_id::create()` | [3] 區塊版只能用於 `uvm_component`

### 324. `uvm-cv-76` Q2 (UVM)
- **Question**: 對一個 `typedef enum {IDLE, RUN} state_e; state_e st;` 列舉型別欄位使用 Field Macro 註冊時，正確的巨集名稱與引數順序為何？
- **Before**: [0] `` `uvm_field_enum(st, state_e, UVM_ALL_ON) `` | [1*] `` `uvm_field_enum(state_e, st, UVM_ALL_ON) ``（第一個引數為列舉型別名 `state_e`，第二個為欄位名 `st`） | [2] `` `uvm_field_string(st, UVM_ALL_ON) `` | [3] `` `uvm_field_int(st, UVM_ALL_ON) ``（這只會印出數字而非列舉名）
- **After**: [0] `` `uvm_field_enum(st, state_e, UVM_ALL_ON) `` | [1*] `` `uvm_field_enum(state_e, st, UVM_ALL_ON) `` | [2] `` `uvm_field_string(st, UVM_ALL_ON) `` | [3] `` `uvm_field_int(st, UVM_ALL_ON) ``（這只會印出數字而非列舉名）

### 325. `uvm-cv-76` Q3 (UVM)
- **Question**: 在 `full_macro_tx` 裡同時註冊了 `` `uvm_object_utils_begin(full_macro_tx) ``，卻忘記把結尾寫成 `` `uvm_object_utils_end ``（或誤寫成 `` `uvm_component_utils_end ``），會發生什麼事？
- **Before**: [0] 模擬器會自動補齊結尾巨集 | [1] 只會印出 `UVM_WARNING` | [2*] 編譯階段會發生語法錯誤（`end` 區塊未正確配對閉合） | [3] 執行期才會報錯
- **After**: [0] 模擬器會自動補齊結尾巨集 | [1] 只會印出 `UVM_WARNING` | [2*] 編譯階段會發生語法錯誤 | [3] 執行期才會報錯

### 326. `uvm-cv-76` Q5 (UVM)
- **Question**: 若一個類別同時使用 `` `uvm_component_utils_begin `` 註冊了整數成員 `int max_cnt;`，且在 `build_phase` 呼叫了 `super.build_phase(phase);`，UVM 會附帶執行什麼額外行為？
- **Before**: [0*] `uvm_component::build_phase` 會自動執行 `apply_config_settings()`，幫你從 `uvm_config_db` 自動尋找同名鍵 `"max_cnt"` 並填入該成員變數（除非該欄位標記了 `UVM_READONLY`） | [1] 會自動把 `max_cnt` 隨機化 | [2] 會自動幫元件建立一個 `uvm_driver` | [3] 沒有任何額外行為
- **After**: [0*] `uvm_component::build_phase` 會自動執行 `apply_config_settings()` | [1] 會自動把 `max_cnt` 隨機化 | [2] 會自動幫元件建立一個 `uvm_driver` | [3] 沒有任何額外行為

### 327. `uvm-cv-77` Q1 (UVM)
- **Question**: 某 UVM 父物件有 deep_child（以 UVM_DEEP 登錄）與 ref_child（以 UVM_REFERENCE 登錄），兩個子物件原值分別為 8'h11 和 8'h22。執行 p2.copy(p1) 後，將 p1.deep_child.val 改成 8'hAA，p1.ref_child.val 改成 8'hBB。此時 p2 兩個子物件的值為何？
- **Before**: [0] 兩者都維持 `8'h11` 與 `8'h22` | [1] `p2.ref_child` 會變成 `null` | [2*] `p2.deep_child.val == 8'h11`（深拷貝獨立記憶體），`p2.ref_child.val == 8'hBB`（`UVM_REFERENCE` 僅複製句柄，兩者指向同一子物件！） | [3] 兩者都變成 `8'hAA` 與 `8'hBB`
- **After**: [0] 兩者都維持 `8'h11` 與 `8'h22` | [1] `p2.ref_child` 會變成 `null` | [2*] `p2.deep_child.val == 8'h11` | [3] 兩者都變成 `8'hAA` 與 `8'hBB`

### 328. `uvm-cv-77` Q3 (UVM)
- **Question**: 如果在 `uvm_component` 裡使用 `` `uvm_field_int(my_val, UVM_DEFAULT | UVM_READONLY) ``，其中的 `UVM_READONLY` 旗標代表什麼特別含義？
- **Before**: [0*] 禁止 `uvm_component::apply_config_settings()`（自動配置機制）透過 `uvm_config_db` 覆寫該欄位，但不影響在程式碼中手動賦值 | [1] 讓該欄位變成 RAL 的 `RO` 欄位 | [2] 禁止 `print()` 列印該欄位 | [3] 讓 SystemVerilog 編譯器把 `my_val` 變成 `const` 變數
- **After**: [0*] 禁止 `uvm_component::apply_config_settings()`透過 `uvm_config_db` 覆寫該欄位 | [1] 讓該欄位變成 RAL 的 `RO` 欄位 | [2] 禁止 `print()` 列印該欄位 | [3] 讓 SystemVerilog 編譯器把 `my_val` 變成 `const` 變數

### 329. `uvm-cv-77` Q4 (UVM)
- **Question**: 在 `UVM_ALL_ON` 旗標之下，對一個 `int` 欄位沒有額外指定進位制旗標時，預設的列印進位制通常為何（為何常建議顯式加上 `| UVM_HEX` 或 `| UVM_DEC`）？
- **Before**: [0] 預設為八進位 `'o` | [1*] 預設為十六進位 `'h`（對 `bit`/`logic` 向量與整數常預設十六進位；對於封包計數器、長度等欄位加上 `| UVM_DEC`、位址資料加上 `| UVM_HEX` 可確保團隊 Log 格式統一可讀） | [2] 預設不印出任何數值 | [3] 預設以科學記號浮點數印出
- **After**: [0] 預設為八進位 `'o` | [1*] 預設為十六進位 `'h` | [2] 預設不印出任何數值 | [3] 預設以科學記號浮點數印出

### 330. `uvm-cv-77` Q5 (UVM)
- **Question**: 在 `parent_item` 中，針對加上 `UVM_ALL_ON | UVM_NOCOPY` 的欄位 `local_only_cnt`，執行 `p2.copy(p1)` 後 `p2.local_only_cnt` 的值會如何？
- **Before**: [0] 會被複製成 `99` | [1] 會觸發 `UVM_WARNING` | [2*] 維持 `p2` 原本的值（`0`），完全不受 `p1.local_only_cnt = 99` 的影響 | [3] 會被重設為 `-1`
- **After**: [0] 會被複製成 `99` | [1] 會觸發 `UVM_WARNING` | [2*] 維持 `p2` 原本的值 | [3] 會被重設為 `-1`

### 331. `uvm-cv-61` Q1 (UVM)
- **Question**: 在 `reg_monitor_pro` 中使用 `$isunknown(vif.rdata)` 檢查讀回資料的實戰價值為何？
- **Before**: [0] 確認 `rdata` 是否為 0 | [1*] 第一時間揪出 DUT 內部未初始化暫存器、跨時脈域亞穩態或浮接訊號產生的 `X`/`Z` 未知態，防止未知態在轉成 2-state `bit` 時被靜默洗白成 `0`！ | [2] 加快 `mon_ap.write()` 執行速度 | [3] 檢查 `uvm_config_db` 是否成功取得介面
- **After**: [0] 確認 `rdata` 是否為 0 | [1*] 第一時間揪出 DUT 內部未初始化暫存器、跨時脈域亞穩態或浮接訊號產生的 `X`/`Z` 未知態 | [2] 加快 `mon_ap.write()` 執行速度 | [3] 檢查 `uvm_config_db` 是否成功取得介面

### 332. `uvm-cv-61` Q2 (UVM)
- **Question**: 若一個介面協定支援管線重疊（例如第一筆的 Data Phase 與第二筆的 Address Phase 在同一拍重疊），Monitor 應如何設計取樣結構才不會漏抓第二筆？
- **Before**: [0] 要求 Driver 不要發送管線交易 | [1] 在一個 `forever` 裡塞更多 `do...while` 迴圈 | [2*] 改用多個平行 `forever` 執行緒（或 Address 佇列 + Data 擷取執行緒透過 `fork...join` 分離運作），各自監看獨立通道再組合成完整交易 | [3] 把時脈降頻一半
- **After**: [0] 要求 Driver 不要發送管線交易 | [1] 在一個 `forever` 裡塞更多 `do...while` 迴圈 | [2*] 改用多個平行 `forever` 執行緒 | [3] 把時脈降頻一半

### 333. `uvm-cv-61` Q3 (UVM)
- **Question**: 關於 `uvm_monitor` 能否同時擁有多個 `uvm_analysis_port`（例如 `req_ap` 在請求發起時廣播、`rsp_ap` 在完整結束時廣播），下列何者正確？
- **Before**: [0] 必須使用 `` `uvm_analysis_imp_decl `` 才能宣告多個 `uvm_analysis_port` | [1] 不合法，每個 Monitor 最多只能宣告一個 `uvm_analysis_port` | [2] 只有 Active Agent 的 Monitor 才允許宣告多個 Port | [3*] 完全合法且在實務中非常常見（例如把 Request 提早廣播給 Reference Model 或 Slave Reactive Sequence，完整交易再廣播給 Scoreboard）
- **After**: [0] 必須使用 `` `uvm_analysis_imp_decl `` 才能宣告多個 `uvm_analysis_port` | [1] 不合法，每個 Monitor 最多只能宣告一個 `uvm_analysis_port` | [2] 只有 Active Agent 的 Monitor 才允許宣告多個 Port | [3*] 完全合法且在實務中非常常見

### 334. `uvm-cv-61` Q4 (UVM)
- **Question**: 在 `reg_monitor_pro` 等待 `ready` 的 `do...while` 迴圈之後寫了一行 `if (!vif.rst_n) continue;`，這行防呆程式碼的作用為何？
- **Before**: [0*] 如果在等待 `ready` 的中途突然發生硬體重置（`rst_n` 拉低），立即丟棄該筆被腰斬的半成品交易，避免把殘缺資料廣播給 Scoreboard 造成假報錯 | [1] 讓 Monitor 永遠忽略第一筆交易 | [2] 用來釋放 `tr` 記憶體 | [3] 用來重置 `mon_ap` 連線
- **After**: [0*] 如果在等待 `ready` 的中途突然發生硬體重置 | [1] 讓 Monitor 永遠忽略第一筆交易 | [2] 用來釋放 `tr` 記憶體 | [3] 用來重置 `mon_ap` 連線

### 335. `uvm-cv-61` Q5 (UVM)
- **Question**: 為什麼 `uvm_monitor` 類別中不應該出現任何 `phase.raise_objection(this)` 或 `phase.drop_objection(this)`？
- **Before**: [0] 因為 `raise_objection` 會讓 `mon_ap.write()` 失敗 | [1*] 因為 Monitor 是持續不斷的 `forever` 觀察者，與測試何時該結束無關（除非在極少數客製化 Drain 場景改用 `phase_ready_to_end`） | [2] 因為 `uvm_monitor` 沒有繼承 `uvm_component` | [3] 因為 `uvm_monitor` 無法存取 `uvm_phase`
- **After**: [0] 因為 `raise_objection` 會讓 `mon_ap.write()` 失敗 | [1*] 因為 Monitor 是持續不斷的 `forever` 觀察者，與測試何時該結束無關 | [2] 因為 `uvm_monitor` 沒有繼承 `uvm_component` | [3] 因為 `uvm_monitor` 無法存取 `uvm_phase`

### 336. `uvm-cv-62` Q1 (UVM)
- **Question**: 檢視 `uvm_subscriber #(type T=int)` 的標準原始碼宣告，為何它被定義為 `virtual class` 且 `write(T t)` 被宣告為 `pure virtual`？
- **Before**: [0] 因為 `uvm_subscriber` 不能建立子元件 | [1*] 因為 `uvm_subscriber` 是抽象模板，強迫每個繼承它的子類別都必須明確實作自己收到交易 `t` 時的 `write(T t)` 處理邏輯，否則無法編譯通過 | [2] 因為 `write()` 必須是 `task` | [3] 因為 `pure virtual` 可以加快模擬速度
- **After**: [0] 因為 `uvm_subscriber` 不能建立子元件 | [1*] 因為 `uvm_subscriber` 是抽象模板 | [2] 因為 `write()` 必須是 `task` | [3] 因為 `pure virtual` 可以加快模擬速度

### 337. `uvm-cv-62` Q2 (UVM)
- **Question**: 在 `uvm_subscriber` 的 `new()` 建構子中，UVM 已經自動幫你執行了哪一行關鍵程式碼，讓子類別不用再手動 `new` 接收埠口？
- **Before**: [0] `uvm_config_db::get(this, "", "vif", vif);` | [1] `seq_item_port = new("seq_item_port", this);` | [2*] `analysis_export = new("analysis_imp", this);`（在建構子就已建立好 `uvm_analysis_imp #(T, this_type) analysis_export`） | [3] `reg_cg = new();`
- **After**: [0] `uvm_config_db::get(this, "", "vif", vif);` | [1] `seq_item_port = new("seq_item_port", this);` | [2*] `analysis_export = new("analysis_imp", this);` | [3] `reg_cg = new();`

### 338. `uvm-cv-62` Q3 (UVM)
- **Question**: 如果某個子類別繼承了 `uvm_subscriber #(reg_tx_pro)`，但在撰寫覆寫時把參數名稱從 `t` 改成 `tr`（即 `virtual function void write(reg_tx_pro tr);`），在嚴格遵循 IEEE 1800 的模擬器上可能會遇到什麼問題？
- **Before**: [0] 會讓 `covergroup` 無法取樣 | [1] 會導致 `analysis_export` 斷線 | [2] 完全不會有任何工具發出警告 | [3*] 部分模擬器會報「虛擬方法參數名稱不匹配（Argument name mismatch）」錯誤或警告，因為基底類簽章為 `write(T t)`，保持參數名為 `t` 是跨模擬器最佳相容習慣！
- **After**: [0] 會讓 `covergroup` 無法取樣 | [1] 會導致 `analysis_export` 斷線 | [2] 完全不會有任何工具發出警告 | [3*] 部分模擬器會報「虛擬方法參數名稱不匹配」錯誤或警告

### 339. `uvm-cv-62` Q4 (UVM)
- **Question**: 在 `reg_csv_logger` 中，選擇在 `start_of_simulation_phase` 開啟輸出檔並在 `final_phase` 關閉檔案（`$fclose(fd)`），其設計考量為何？
- **Before**: [0*] 確保僅在整個驗證平台通過 Elaboration 檢查即將開跑時才建檔，並在所有 `run`/`check`/`report` 階段徹底結束後的最後一刻才關檔，避免遺漏尾端紀錄或提前關檔失敗 | [1] 因為 `$fopen` 不能在 `build_phase` 編譯 | [2] 因為 `$fclose` 只能在 `final_phase` 執行 | [3] 為了在 `connect_phase` 寫入資料
- **After**: [0*] 確保僅在整個驗證平台通過 Elaboration 檢查即將開跑時才建檔 | [1] 因為 `$fopen` 不能在 `build_phase` 編譯 | [2] 因為 `$fclose` 只能在 `final_phase` 執行 | [3] 為了在 `connect_phase` 寫入資料

### 340. `uvm-cv-62` Q5 (UVM)
- **Question**: 如果想用一個元件同時監聽「兩條不同型別的 Analysis Port」（例如同時收 `apb_tx` 與 `axi_tx` 做跨匯流排覆蓋率），能否直接只繼承 `uvm_subscriber`？
- **Before**: [0] 可以把 `apb_tx` 強制轉型成 `axi_tx` | [1*] 不行，因為 `uvm_subscriber #(T)` 內建單一型別的 `analysis_export` 與 `write(T t)`；多路異質訂閱應改繼承 `uvm_component` 並搭配兩個 `uvm_tlm_analysis_fifo` 或 `` `uvm_analysis_imp_decl `` | [2] 必須改繼承 `uvm_driver` | [3] 可以，`uvm_subscriber` 天生支援兩個不同型別參數
- **After**: [0] 可以把 `apb_tx` 強制轉型成 `axi_tx` | [1*] 不行，因為 `uvm_subscriber #(T)` 內建單一型別的 `analysis_export` 與 `write(T t)` | [2] 必須改繼承 `uvm_driver` | [3] 可以，`uvm_subscriber` 天生支援兩個不同型別參數

### 341. `uvm-cv-66` Q1 (UVM)
- **Question**: 在 `reg_scoreboard_pro` 中，`uvm_analysis_imp #(reg_tx_pro, reg_scoreboard_pro) sb_imp;` 的第二個型別參數為什麼必須填寫 `reg_scoreboard_pro`？
- **Before**: [0] 代表 Scoreboard 的父類別名稱 | [1*] 告訴 `uvm_analysis_imp` 當上游呼叫 `write(tr)` 時，要將該呼叫轉派到 `reg_scoreboard_pro` 這個類別實例的 `write()` 方法 | [2] 填任意類別名稱皆可通過編譯 | [3] 用來設定 FIFO 深度
- **After**: [0] 代表 Scoreboard 的父類別名稱 | [1*] 告訴 `uvm_analysis_imp` 當上游呼叫 `write(tr)` 時 | [2] 填任意類別名稱皆可通過編譯 | [3] 用來設定 FIFO 深度

### 342. `uvm-cv-66` Q2 (UVM)
- **Question**: 如果測試案例在模擬中途觸發了 DUT 的硬體重置（`rst_n == 0`），`reg_scoreboard_pro` 內的 `ref_mem` 應該怎麼處理才不會在重置後誤報錯？
- **Before**: [0] 直接停用 `check_phase` | [1] 什麼都不用做，`ref_mem` 會自動歸零 | [2*] Scoreboard 必須偵測重置事件（或由 Reset Monitor 通知 / 透過 `reset_phase`），將 `ref_mem` 同步清零為 `8'h00` 與硬體狀態保持一致 | [3] 把 `mismatch_cnt` 重設為 0 即可
- **After**: [0] 直接停用 `check_phase` | [1] 什麼都不用做，`ref_mem` 會自動歸零 | [2*] Scoreboard 必須偵測重置事件 | [3] 把 `mismatch_cnt` 重設為 0 即可

### 343. `uvm-cv-66` Q3 (UVM)
- **Question**: 為什麼 Scoreboard 應該從 **Monitor** 接收輸入/輸出交易，而不是直接從 **Driver** 拿交易來當作預期輸入？
- **Before**: [0] 因為 Monitor 比 Driver 先執行 `build_phase` | [1] 因為 Driver 的交易沒有隨機化 | [2] 因為 Driver 沒有權限宣告 `uvm_analysis_port` | [3*] 因為 Driver 在 `UVM_PASSIVE` 模式（如 SoC 系統級驗證由真實 CPU 驅動時）根本不存在！全部依賴 Monitor 才能讓 Scoreboard 100% 垂直複用到系統級驗證
- **After**: [0] 因為 Monitor 比 Driver 先執行 `build_phase` | [1] 因為 Driver 的交易沒有隨機化 | [2] 因為 Driver 沒有權限宣告 `uvm_analysis_port` | [3*] 因為 Driver 在 `UVM_PASSIVE` 模式根本不存在

### 344. `uvm-cv-66` Q4 (UVM)
- **Question**: 若在 `reg_scoreboard_pro` 裡發現一筆讀取失配（`tr.rdata !== ref_mem[tr.addr]`），除了印出 `addr`、預期值與實際值外，加上哪項資訊最能幫助 RTL 工程師秒速對齊波形？
- **Before**: [0*] 印出當前模擬時間 `$time`（其實 `` `uvm_error `` 已自動帶入 `@ <time>`）與該筆交易的識別資訊或來源位址歷史 | [1] 只印出 `"FAIL"` 兩個字 | [2] 立刻呼叫 `$stop` 不印任何訊息 | [3] 印出 `uvm_top.print_topology()`
- **After**: [0*] 印出當前模擬時間 `$time`與該筆交易的識別資訊或來源位址歷史 | [1] 只印出 `"FAIL"` 兩個字 | [2] 立刻呼叫 `$stop` 不印任何訊息 | [3] 印出 `uvm_top.print_topology()`

### 345. `uvm-cv-67` Q1 (UVM)
- **Question**: 在 `reg_agent_pro::connect_phase` 中，寫成 `m_mon.mon_ap.connect(ap);`（Port-to-Port 轉接）的目的是什麼？
- **Before**: [0] 讓 Passive Agent 不必建立 `m_mon` | [1*] 把 `m_mon.mon_ap` 接到 Agent 自己建立的邊界 `ap` 上，如此上層 Env 只需呼叫 `m_agt.ap.connect(m_sb.sb_imp)` 即可完全封裝隱藏 Monitor 的內部名稱 | [2] 讓 `m_mon.mon_ap` 變成阻塞介面 | [3] 把資料從 Scoreboard 倒灌回 Monitor
- **After**: [0] 讓 Passive Agent 不必建立 `m_mon` | [1*] 把 `m_mon.mon_ap` 接到 Agent 自己建立的邊界 `ap` 上 | [2] 讓 `m_mon.mon_ap` 變成阻塞介面 | [3] 把資料從 Scoreboard 倒灌回 Monitor

### 346. `uvm-cv-67` Q2 (UVM)
- **Question**: 為什麼建議在 Agent 內使用 `if (get_is_active() == UVM_ACTIVE)` 而不是直接寫 `if (is_active)`？
- **Before**: [0] 因為 `is_active` 是 `local` 變數不能讀取 | [1] 因為 `get_is_active()` 會自動執行 `uvm_config_db::get()` | [2*] 呼叫虛擬方法 `get_is_active()` 是 IEEE 1800.2 標準存取介面，允許子類別覆寫動態決策邏輯，且明確與列舉值 `UVM_ACTIVE` 比較更具可讀性與防呆性 | [3] 因為 `UVM_ACTIVE` 的整數值是 `0`
- **After**: [0] 因為 `is_active` 是 `local` 變數不能讀取 | [1] 因為 `get_is_active()` 會自動執行 `uvm_config_db::get()` | [2*] 呼叫虛擬方法 `get_is_active()` 是 IEEE 1800.2 標準存取介面 | [3] 因為 `UVM_ACTIVE` 的整數值是 `0`

### 347. `uvm-cv-67` Q4 (UVM)
- **Question**: 關於 `uvm_agent` 是否應該把 Scoreboard 放進 Agent 內部，業界標準架構建議為何？
- **Before**: [0*] 不應該！Scoreboard 通常需要跨多個介面（輸入 Agent + 輸出 Agent）比對，屬於 `uvm_env` 層級；Agent 應保持單一介面的純粹性（只含 Driver / Sequencer / Monitor 與可選的單介面 Coverage） | [1] Agent 裡只能放 Scoreboard 不能放 Monitor | [2] Scoreboard 應該放進 Driver 裡 | [3] 應該把全系統 Scoreboard 放進 Agent 裡
- **After**: [0*] 不應該，Scoreboard 通常需要跨多個介面比對 | [1] Agent 裡只能放 Scoreboard 不能放 Monitor | [2] Scoreboard 應該放進 Driver 裡 | [3] 應該把全系統 Scoreboard 放進 Agent 裡

### 348. `uvm-cv-67` Q5 (UVM)
- **Question**: 若想透過 `uvm_config_db` 把 `m_env.m_reg_agt` 設為被動模式，且不想手寫額外的 `get()`，需要將 `is_active` 設定為哪種型別才能觸發 `uvm_agent` 內建的自動配置？
- **Before**: [0] `uvm_config_db#(string)::set(..., "UVM_PASSIVE")` | [1*] `uvm_config_db#(uvm_bitstream_t)` 或 `uvm_config_db#(uvm_active_passive_enum)`（搭配顯式 `get()` 或 `super.build_phase()` 自動配置） | [2] `uvm_config_db#(real)::set(..., 0.0)` | [3] 只能修改 Agent 原始碼
- **After**: [0] `uvm_config_db#(string)::set(..., "UVM_PASSIVE")` | [1*] `uvm_config_db#(uvm_bitstream_t)` 或 `uvm_config_db#(uvm_active_passive_enum)` | [2] `uvm_config_db#(real)::set(..., 0.0)` | [3] 只能修改 Agent 原始碼

### 349. `uvm-cv-68` Q1 (UVM)
- **Question**: 在有許多測試案例的 UVM 專案中，為何應將 Agent 與 Scoreboard 的拓撲及連線集中在 uvm_env，而不是複製到每個 uvm_test？
- **Before**: [0] 因為 `uvm_env` 會自動執行所有 Sequence | [1*] 一旦有 50 個測試案例且日後新增一個 Monitor 或修改 TLM 連線，反模式會迫使你修改 50 個 Test 檔案；統一封裝在 `uvm_env` 只需改一處，且整套環境可直接被上層 SoC Env 重用！ | [2] 因為 `uvm_test` 沒有 `connect_phase` | [3] 因為 `uvm_test` 無法建立 `uvm_agent`
- **After**: [0] 因為 `uvm_env` 會自動執行所有 Sequence | [1*] 一旦有 50 個測試案例且日後新增一個 Monitor 或修改 TLM 連線 | [2] 因為 `uvm_test` 沒有 `connect_phase` | [3] 因為 `uvm_test` 無法建立 `uvm_agent`

### 350. `uvm-cv-68` Q2 (UVM)
- **Question**: 在一個包含 UART、SPI 與 DMA 三個子模組的晶片級 `soc_env` 中，如何管理它們各自的區塊級 `uvm_env`？
- **Before**: [0] 把三個 Env 拆成三個不同模擬執行檔分開跑 | [1] 將三個 Env 改繼承自 `uvm_object` | [2*] 在 `soc_env::build_phase` 中直接把 `uart_env`、`spi_env`、`dma_env` 當成子元件 `create()`，形成階層式 Sub-Env 架構 | [3] UVM 禁止 `uvm_env` 裡面再包含另一個 `uvm_env`
- **After**: [0] 把三個 Env 拆成三個不同模擬執行檔分開跑 | [1] 將三個 Env 改繼承自 `uvm_object` | [2*] 在 `soc_env::build_phase` 中直接把 `uart_env`、`spi_env`、`dma_env` 當成子元件 `create()` | [3] UVM 禁止 `uvm_env` 裡面再包含另一個 `uvm_env`

### 351. `uvm-cv-68` Q3 (UVM)
- **Question**: 在 `reg_env_pro` 中，`m_agt.ap.connect(m_sb.sb_imp)` 與 `m_agt.ap.connect(m_cov.analysis_export)` 被放在 `connect_phase` 而非 `build_phase`，原因為何？
- **Before**: [0] 因為 `connect()` 是一個消耗時間的 `task` | [1] 放在 `build_phase` 也可以正常運作 | [2] 因為 `uvm_analysis_port` 只能在 `connect_phase` 宣告 | [3*] 因為在 `reg_env_pro::build_phase` 執行完畢前，子元件 `m_agt`、`m_sb`、`m_cov` 自身的 `build_phase` 尚未執行，其內部的 `ap` 與 `sb_imp` 還是 `null`！
- **After**: [0] 因為 `connect()` 是一個消耗時間的 `task` | [1] 放在 `build_phase` 也可以正常運作 | [2] 因為 `uvm_analysis_port` 只能在 `connect_phase` 宣告 | [3*] 因為在 `reg_env_pro::build_phase` 執行完畢前

### 352. `uvm-cv-68` Q4 (UVM)
- **Question**: 若想在某個快速除錯測試中暫時關閉 `reg_env_pro` 的覆蓋率收集器，在 Test 的 `build_phase` 應如何設定？
- **Before**: [0*] `uvm_config_db#(bit)::set(this, "m_env", "has_cov", 1'b0);`（於建立 `m_env` 之前） | [1] 在 `run_phase` 裡寫 `m_env.m_cov = null;` | [2] 直接修改 `reg_env_pro` 原始碼把 `has_cov` 改成 0 | [3] 在 `connect_phase` 中刪除 `m_cov`
- **After**: [0*] `uvm_config_db#(bit)::set(this, "m_env", "has_cov", 1'b0);` | [1] 在 `run_phase` 裡寫 `m_env.m_cov = null;` | [2] 直接修改 `reg_env_pro` 原始碼把 `has_cov` 改成 0 | [3] 在 `connect_phase` 中刪除 `m_cov`

### 353. `uvm-cv-69` Q1 (UVM)
- **Question**: 在大型晶片回歸測試（Nightly Regression）中，採用「一次編譯所有 Test 類別、執行時以 `+UVM_TESTNAME=<test>` 與不同隨機種子跑數百場模擬」的最大效益為何？
- **Before**: [0] 可以讓所有 Test 同時在同一個模擬器程序裡一起執行 | [1*] 大幅省去重複編譯整個龐大 RTL 與 Testbench 的時間（省下數小時算力），並能輕鬆用不同 Random Seed 平行派送到伺服器叢集 | [2] 不需要撰寫任何 Sequence | [3] 能自動把 `UVM_ERROR` 歸零
- **After**: [0] 可以讓所有 Test 同時在同一個模擬器程序裡一起執行 | [1*] 大幅省去重複編譯整個龐大 RTL 與 Testbench 的時間 | [2] 不需要撰寫任何 Sequence | [3] 能自動把 `UVM_ERROR` 歸零

### 354. `uvm-cv-69` Q2 (UVM)
- **Question**: 在 `reg_base_test::report_phase` 中，為什麼使用 `UVM_NONE` 印出 `*** REGRESSION TEST PASSED ***` 標記？
- **Before**: [0] 因為 `UVM_LOW` 在 `report_phase` 會變成警告 | [1] 因為 `report_phase` 裡只能使用 `UVM_NONE` | [2*] 因為 `UVM_NONE (0)` 是最高優先顯示層級，即使命令列把整體輸出壓到 `+UVM_VERBOSITY=UVM_NONE`，這行最終 Pass/Fail 簽章仍保證會印出供回歸解析腳本判定結果！ | [3] 因為 `UVM_NONE` 代表不印出來
- **After**: [0] 因為 `UVM_LOW` 在 `report_phase` 會變成警告 | [1] 因為 `report_phase` 裡只能使用 `UVM_NONE` | [2*] 因為 `UVM_NONE (0)` 是最高優先顯示層級 | [3] 因為 `UVM_NONE` 代表不印出來

### 355. `uvm-cv-69` Q3 (UVM)
- **Question**: 在 `reg_stress_test` 覆寫 `run_phase` 時，為什麼「沒有」去呼叫 `super.run_phase(phase)`（而 `build_phase` 卻幾乎必呼叫 `super.build_phase(phase)`）？
- **Before**: [0] 因為呼叫 `super.run_phase()` 會引發編譯錯誤 | [1] 因為 SystemVerilog 禁止在 `task` 裡呼叫 `super` | [2] 衍生測試完全不能覆寫 `build_phase` | [3*] 因為 `reg_base_test` 的 `run_phase` 若是空的或只跑基本測試，衍生測試通常是要用「自己專屬的激勵序列」完全取代父類測試劇本；相對地 `build_phase` 需繼承父類建立共用 `m_env` 的邏輯！
- **After**: [0] 因為呼叫 `super.run_phase()` 會引發編譯錯誤 | [1] 因為 SystemVerilog 禁止在 `task` 裡呼叫 `super` | [2] 衍生測試完全不能覆寫 `build_phase` | [3*] 因為 `reg_base_test` 的 `run_phase` 若是空的或只跑基本測試

### 356. `uvm-cv-69` Q4 (UVM)
- **Question**: 如果在執行 `+UVM_TESTNAME=reg_stres_test`（少打一個 `s`）時，UVM 會如何回報？
- **Before**: [0*] 觸發 `UVM_FATAL`（`INVTST`: Requested test from command line not found），並在 0ns 立刻停止 | [1] 自動模糊比對並執行 `reg_stress_test` | [2] 模擬器進入無限迴圈 | [3] 靜默改跑 `reg_base_test`
- **After**: [0*] 觸發 `UVM_FATAL`，並在 0ns 立刻停止 | [1] 自動模糊比對並執行 `reg_stress_test` | [2] 模擬器進入無限迴圈 | [3] 靜默改跑 `reg_base_test`

### 357. `uvm-cv-69` Q5 (UVM)
- **Question**: 若想在某個衍生測試 `reg_no_sb_test` 中關閉 Scoreboard，該衍生測試應覆寫 `build_phase` 並在何處呼叫 `uvm_config_db#(bit)::set(this, "m_env", "has_sb", 1'b0)`？
- **Before**: [0] 放在 `final_phase` 裡 | [1*] 放在 `super.build_phase(phase)` **之前**（或在 `super.build_phase` 之後也可因 `m_env::build_phase` 尚未執行，但放 `super` 之前最清晰安全） | [2] 放在 `run_phase` 裡 | [3] 放在 `report_phase` 裡
- **After**: [0] 放在 `final_phase` 裡 | [1*] 放在 `super.build_phase(phase)` **之前** | [2] 放在 `run_phase` 裡 | [3] 放在 `report_phase` 裡

### 358. `uvm-cv-70` Q1 (UVM)
- **Question**: 在 `tb_top_pro` 中，`uvm_config_db#(virtual reg_if)::set(null, "uvm_test_top*", "reg_vif", m_reg_if);` 的第一個參數為什麼必須是 `null`？
- **Before**: [0*] 因為 `tb_top_pro` 是靜態 SystemVerilog `module` 而非 `uvm_component` 類別，沒有 `this` 元件指標；傳入 `null` 代表從 `uvm_root`（根節點）起算目標路徑 | [1] 因為 `virtual interface` 不能傳入非 `null` 上下文 | [2] 因為 `null` 代表只給 `uvm_driver` 讀 | [3] 因為傳 `this` 會把 `m_reg_if` 變成唯讀
- **After**: [0*] 因為 `tb_top_pro` 是靜態 SystemVerilog `module` 而非 `uvm_component` 類別 | [1] 因為 `virtual interface` 不能傳入非 `null` 上下文 | [2] 因為 `null` 代表只給 `uvm_driver` 讀 | [3] 因為傳 `this` 會把 `m_reg_if` 變成唯讀

### 359. `uvm-cv-70` Q2 (UVM)
- **Question**: 為什麼在大型回歸測試中，建議在 `tb_top` 用 `if ($test$plusargs("DUMP_WAVE"))` 控制是否輸出 VCD/FSDB 波形，而不是無條件每次都傾印波形？
- **Before**: [0] 因為 VCD 檔不能記錄 `interface` 訊號 | [1*] 傾印全晶片波形會讓模擬速度大幅變慢（可達 3~10 倍）並佔用數十 GB 磁碟空間；平日大規模回歸關閉波形，只有抓到失敗 Seed 重現除錯時才加上 `+DUMP_WAVE` | [2] 因為開啟波形會改變隨機化結果 | [3] 因為 UVM 禁止在 `run_test()` 同時輸出波形
- **After**: [0] 因為 VCD 檔不能記錄 `interface` 訊號 | [1*] 傾印全晶片波形會讓模擬速度大幅變慢並佔用數十 GB 磁碟空間 | [2] 因為開啟波形會改變隨機化結果 | [3] 因為 UVM 禁止在 `run_test()` 同時輸出波形

### 360. `uvm-cv-70` Q3 (UVM)
- **Question**: 如果 `tb_top` 裡寫了 `always #5ns pclk = ~pclk;` 但忘記在檔案頂端宣告 `` `timescale 1ns/1ps ``，可能會產生什麼風險？
- **Before**: [0] UVM 會自動覆寫所有檔案的 timescale | [1] 模擬器會自動統一為 1fs | [2*] 編譯器可能使用預設 timescale 或繼承前一個編譯檔案的 timescale，導致各模組時間單位不一致、時脈頻率錯誤或 `set_timeout` 與波形時間對不起來 | [3] 沒有任何影響
- **After**: [0] UVM 會自動覆寫所有檔案的 timescale | [1] 模擬器會自動統一為 1fs | [2*] 編譯器可能使用預設 timescale 或繼承前一個編譯檔案的 timescale | [3] 沒有任何影響

### 361. `uvm-cv-70` Q4 (UVM)
- **Question**: 在 `tb_top` 連接 DUT 並進行多實例測試（例如 DUT 有 2 條獨立 APB 匯流排 `apb_if0` 與 `apb_if1`）時，如何確保兩個 Agent 不會拿錯對方的 `virtual interface`？
- **Before**: [0] 兩個都用 `"*"` 與相同鍵名 `"vif"`，UVM 會自動配對 | [1] 只能在一個 Agent 裡使用 `uvm_config_db` | [2] 把兩條介面合併成一條 | [3*] 使用不同的 `inst_name` 精準投遞（如 `"uvm_test_top.m_env.m_agt0*"` 與 `"uvm_test_top.m_env.m_agt1*"`），或使用不同的 `field_name`（如 `"apb0_vif"` 與 `"apb1_vif"`）由 Base Test 讀取後分發給對應 Config Object！
- **After**: [0] 兩個都用 `"*"` 與相同鍵名 `"vif"`，UVM 會自動配對 | [1] 只能在一個 Agent 裡使用 `uvm_config_db` | [2] 把兩條介面合併成一條 | [3*] 使用不同的 `inst_name` 精準投遞

### 362. `uvm-cv-70` Q5 (UVM)
- **Question**: 當在 `tb_top` 呼叫 `run_test()` 後，如果所有 UVM Phase 都正常跑完並結束，模擬器是否會因 `always #5ns pclk = ~pclk;` 還在震盪而停不下來？
- **Before**: [0*] 不會！`uvm_root::run_test()` 預設 `finish_on_completion = 1`，當所有 Phase 結束後會自動呼叫 `$finish` 乾淨終止整個模擬（包含時脈產生器） | [1] 時脈產生器會在 1000ns 自動停止 | [2] 會，必須手動在 `final_phase` 寫 `disable always` 才能結束 | [3] 只有在開啟 `+UVM_TIMEOUT` 時才會停止
- **After**: [0*] 不會，`uvm_root::run_test()` 預設 `finish_on_completion = 1` | [1] 時脈產生器會在 1000ns 自動停止 | [2] 會，必須手動在 `final_phase` 寫 `disable always` 才能結束 | [3] 只有在開啟 `+UVM_TIMEOUT` 時才會停止

### 363. `uvm-cv-115` Q1 (UVM)
- **Question**: 在 `bus_frame_tx` 中，把 `inject_parity_err` 宣告為 `rand bit` 並加上 `soft inject_parity_err == 1'b0;`，相較於寫成硬約束 `inject_parity_err == 1'b0;` 有什麼設計優勢？
- **Before**: [0] 讓 `inject_parity_err` 不能被修改 | [1] 讓正常測試有 50% 機率隨機注入錯誤 | [2] 減少模擬器記憶體使用 | [3*] 所有正常回歸測試預設 100% 不注入錯誤；而負面錯誤測試只需一行 `req.randomize() with { inject_parity_err == 1'b1; }` 就能立刻開啟錯誤注入，無須額外呼叫 `constraint_mode(0)`！
- **After**: [0] 讓 `inject_parity_err` 不能被修改 | [1] 讓正常測試有 50% 機率隨機注入錯誤 | [2] 減少模擬器記憶體使用 | [3*] 所有正常回歸測試預設 100% 不注入錯誤

### 364. `uvm-cv-115` Q2 (UVM)
- **Question**: 在 `bus_frame_tx` 中，為什麼在隨機化陣列大小 `wdata.size()` 時需要特別留意 SystemVerilog 約束求解器順序（例如 `c_protocol` 先約束 `op` 再決定 `wdata.size()`）？
- **Before**: [0*] SystemVerilog 求解器會自動優先決定動態陣列 `size()` 再解內容，但若同時希望 `op` 的機率分佈不受 `wdata.size()` 合法組合數多寡（如 `OP_BURST` 有 7 種長度而 `OP_READ` 只有 1 種）偏斜影響，應加上 `solve op before wdata.size();`！ | [1] 陣列大小必須固定寫死成常數 | [2] 加上 `solve before` 會改變陣列元素數值範圍 | [3] SystemVerilog 不允許在約束裡對動態陣列 `size()` 設條件
- **After**: [0*] SystemVerilog 求解器會自動優先決定動態陣列 `size()` 再解內容 | [1] 陣列大小必須固定寫死成常數 | [2] 加上 `solve before` 會改變陣列元素數值範圍 | [3] SystemVerilog 不允許在約束裡對動態陣列 `size()` 設條件

### 365. `uvm-cv-115` Q3 (UVM)
- **Question**: 在 `bus_frame_tx` 中，將 `rdata[]` 與 `slv_err` 刻意宣告為 4-state `logic` 而非 2-state `bit`，主要的驗證防禦考量是什麼？
- **Before**: [0] 因為 `logic` 運算比 `bit` 快 | [1*] 當 Monitor 從 RTL 匯流排取樣到未重置的 `X` 或三態浮接 `Z` 時，4-state `logic` 會原封不動保留 `X`/`Z` 傳進 Scoreboard 觸發報錯；若用 2-state `bit` 則會把 `X`/`Z` 偷偷轉成 `0` 掩蓋晶片 Bug！ | [2] 因為 `bit` 不能宣告為動態陣列 | [3] 因為 UVM 只支援 `logic` 型別的 `uvm_sequence_item`
- **After**: [0] 因為 `logic` 運算比 `bit` 快 | [1*] 當 Monitor 從 RTL 匯流排取樣到未重置的 `X` 或三態浮接 `Z` 時 | [2] 因為 `bit` 不能宣告為動態陣列 | [3] 因為 UVM 只支援 `logic` 型別的 `uvm_sequence_item`

### 366. `uvm-cv-115` Q4 (UVM)
- **Question**: 如果需要在波形檢視器（如 Verdi / SimVision / Questa）上以「高階 Transaction 泡泡條」檢視每一筆 `bus_frame_tx` 的開始、結束與欄位內容，應在 Driver/Monitor 呼叫哪對 `uvm_component` 內建方法？
- **Before**: [0] `raise_objection()` 與 `drop_objection()` | [1] `pack_bytes()` 與 `unpack_bytes()` | [2*] `begin_tr(tr, "bus_stream")` 與 `end_tr(tr)`（搭配模擬器開啟 `+UVM_TR_RECORD` 或 `recording_detail = UVM_FULL`） | [3] `print_topology()` 與 `report_phase()`
- **After**: [0] `raise_objection()` 與 `drop_objection()` | [1] `pack_bytes()` 與 `unpack_bytes()` | [2*] `begin_tr(tr, "bus_stream")` 與 `end_tr(tr)` | [3] `print_topology()` 與 `report_phase()`

### 367. `uvm-cv-115` Q5 (UVM)
- **Question**: 若想對 `bus_frame_tx` 進行深拷貝（含動態陣列 `wdata[]`），手寫 `do_copy()` 時對動態陣列 `this.wdata = rhs_.wdata;` 直接賦值在 SystemVerilog 中是否為深拷貝？
- **Before**: [0] 編譯階段會報錯，必須先 `new[rhs_.wdata.size()]` | [1] 否，動態陣列賦值只是複製指標 | [2] 會把 `rhs_.wdata` 清空 | [3*] 是！SystemVerilog 中動態陣列（以及 Queue）的整體賦值 `this.wdata = rhs_.wdata;` 會自動配置新陣列並逐元素值複製（但若陣列元素本身是 Class Handle，則必須用 `foreach` 逐個 `clone()`！）
- **After**: [0] 編譯階段會報錯，必須先 `new[rhs_.wdata.size()]` | [1] 否，動態陣列賦值只是複製指標 | [2] 會把 `rhs_.wdata` 清空 | [3*] 是，SystemVerilog 中動態陣列的整體賦值 `this.wdata = rhs_.wdata;` 會自動配置新陣列並逐元素值複製

### 368. `uvm-cv-52` Q2 (UVM)
- **Question**: 相較於傳統純 Verilog 定向測試（Directed Testbench），採用 UVM 驗證架構最核心的工程價值為何？
- **Before**: [0] 模擬器不再需要編譯即可直接跑 RTL | [1] 保證 RTL 撰寫時絕對不會出現語法錯誤 | [2] 可以完全取代硬體合成工具 | [3*] 提供業界共通的元件分工、Factory 多型替換、自動化 Phase 管理與受約束隨機激勵，讓不同團隊與供應商的 VIP 能無縫整合並大規模複用
- **After**: [0] 模擬器不再需要編譯即可直接跑 RTL | [1] 保證 RTL 撰寫時絕對不會出現語法錯誤 | [2] 可以完全取代硬體合成工具 | [3*] 提供業界共通的元件分工、Factory 多型替換、自動化 Phase 管理與受約束隨機激勵

### 369. `uvm-cv-52` Q3 (UVM)
- **Question**: 從 UVM 1.1d 演進到 UVM 1.2 及 IEEE 1800.2 標準時，以下哪項是重要的架構改進？
- **Before**: [0*] 導入 `uvm_coreservice_t` 統一管理 Factory / Report Server 等核心單例，並將 `starting_phase` 封裝為 `get_starting_phase()` / `set_starting_phase()` | [1] 移除了 `uvm_driver` 與 `uvm_monitor` | [2] 禁止使用 `uvm_config_db` | [3] 要求所有測試改用 Python 撰寫
- **After**: [0*] 導入 `uvm_coreservice_t` 統一管理 Factory / Report Server 等核心單例 | [1] 移除了 `uvm_driver` 與 `uvm_monitor` | [2] 禁止使用 `uvm_config_db` | [3] 要求所有測試改用 Python 撰寫

### 370. `uvm-cv-52` Q4 (UVM)
- **Question**: 在 UVM 組合式序列（如 `composite_scenario_seq`）中，將簡單基礎序列（`init_seq`、`burst_seq`）層層堆疊成複雜場景的最大好處為何？
- **Before**: [0] 能讓 `body()` 不消耗模擬時間 | [1*] 單一基礎序列只需維護一份，一旦協定初始化步驟微調，所有引用 `init_seq` 的數百個測試場景自動同步更新 | [2] 每個子序列不需要註冊 Factory | [3] 可以省略 `uvm_sequencer`
- **After**: [0] 能讓 `body()` 不消耗模擬時間 | [1*] 單一基礎序列只需維護一份 | [2] 每個子序列不需要註冊 Factory | [3] 可以省略 `uvm_sequencer`

### 371. `uvm-cv-52` Q5 (UVM)
- **Question**: UVM 本身是以哪一種硬體描述與驗證語言撰寫的標準類別庫？
- **Before**: [0] 純 Verilog-2001 | [1] 純 VHDL-2008 | [2*] SystemVerilog (IEEE 1800) 搭配少量 C/DPI 底層函式（供正則表達式與 HDL Backdoor 存取使用） | [3] JavaScript
- **After**: [0] 純 Verilog-2001 | [1] 純 VHDL-2008 | [2*] SystemVerilog (IEEE 1800) 搭配少量 C/DPI 底層函式 | [3] JavaScript

### 372. `uvm-cv-64` Q1 (UVM)
- **Question**: 在 IEEE 1800.2（UVM 1.2+）中，為什麼建議把 Objection 的自動升降或前置初始化寫在 `pre_start()` / `post_start()`，而不是舊版常見的 `pre_body()` / `post_body()`？
- **Before**: [0] 因為 `pre_body()` 無法呼叫 `get_starting_phase()` | [1*] 因為當序列被當作子序列或以 `call_pre_post = 0` 啟動時，`pre_body()` 與 `post_body()` 會被略過不執行，而 `pre_start()` 與 `post_start()` 保證每次 `start()` 都會執行 | [2] 因為 `pre_start()` 是 `function` 不消耗時間 | [3] 因為 `pre_body()` 已被從 IEEE 1800.2 刪除
- **After**: [0] 因為 `pre_body()` 無法呼叫 `get_starting_phase()` | [1*] 因為當序列被當作子序列或以 `call_pre_post = 0` 啟動時 | [2] 因為 `pre_start()` 是 `function` 不消耗時間 | [3] 因為 `pre_body()` 已被從 IEEE 1800.2 刪除

### 373. `uvm-cv-64` Q2 (UVM)
- **Question**: 在 IEEE 1800.2 標準中，若想存取啟動此 Sequence 的 Phase 句柄，應該用 `get_starting_phase()` 而非直接存取 `starting_phase` 公開變數，其原因為何？
- **Before**: [0] 因為 `starting_phase` 永遠回傳 `null` | [1] 因為 `get_starting_phase()` 會自動幫你 `raise_objection` | [2*] UVM 1.2 / IEEE 1800.2 將 `starting_phase` 標記棄用並改為封裝介面 `get_starting_phase()` / `set_starting_phase()`，直接存取舊變數在嚴格模式下會出現編譯錯誤或 Deprecation 警告 | [3] 因為 `starting_phase` 只能在 `uvm_driver` 使用
- **After**: [0] 因為 `starting_phase` 永遠回傳 `null` | [1] 因為 `get_starting_phase()` 會自動幫你 `raise_objection` | [2*] UVM 1.2 / IEEE 1800.2 將 `starting_phase` 標記棄用並改為封裝介面 `get_starting_phase()` / `set_starting_phase()` | [3] 因為 `starting_phase` 只能在 `uvm_driver` 使用

### 374. `uvm-cv-64` Q3 (UVM)
- **Question**: 若在 Sequence 內開啟 `use_response_handler(1);` 並覆寫 `virtual function void response_handler(uvm_sequence_item response);`，對處理大量管線式 Response 有何幫助？
- **Before**: [0] 它會把所有 Response 直接丟棄不處理 | [1] 它會自動把 Response 寫入 `uvm_config_db` | [2] 它能讓 Driver 不必呼叫 `item_done()` | [3*] 每當 Driver 送回一筆 `rsp` 時，UVM 會自動立刻非同步回呼 `response_handler()` 處理並消耗掉它，Sequence 就不必阻塞等待 `get_response()`，也能徹底避免 Response Queue Overflow！
- **After**: [0] 它會把所有 Response 直接丟棄不處理 | [1] 它會自動把 Response 寫入 `uvm_config_db` | [2] 它能讓 Driver 不必呼叫 `item_done()` | [3*] 每當 Driver 送回一筆 `rsp` 時

### 375. `uvm-cv-64` Q4 (UVM)
- **Question**: 為什麼 `uvm_sequence` 必須使用 `` `uvm_object_utils `` 註冊，而絕不能使用 `` `uvm_component_utils ``？
- **Before**: [0*] 因為 `uvm_sequence` 繼承自 `uvm_sequence_item -> uvm_object`，其建構子只有單一 `name` 參數（沒有 `parent` 元件參數），誤用 `uvm_component_utils` 會直接編譯失敗 | [1] 因為 `uvm_component_utils` 不支援 `rand` 變數 | [2] 因為 `uvm_sequence` 不能使用 Factory Override | [3] 因為 `uvm_sequence` 沒有 `new()` 建構子
- **After**: [0*] 因為 `uvm_sequence` 繼承自 `uvm_sequence_item -> uvm_object` | [1] 因為 `uvm_component_utils` 不支援 `rand` 變數 | [2] 因為 `uvm_sequence` 不能使用 Factory Override | [3] 因為 `uvm_sequence` 沒有 `new()` 建構子

### 376. `uvm-cv-65` Q1 (UVM)
- **Question**: 在 `launch_seq_test` 中，為什麼在呼叫 `seq_a.start(m_sqr)` **之前** 必須先檢查 `if (!seq_a.randomize() with {...})`？
- **Before**: [0] 因為不加 `if` 會造成編譯錯誤 | [1*] 若約束發生衝突導致 `randomize()` 回傳 `0`，`seq_a` 的所有隨機參數（如 `burst_cnt`）會維持未初始化的 `0`，若不檢查並立刻 `uvm_fatal`，測試會在沒發任何封包下默默跑完造成 False Pass！ | [2] 因為 `randomize()` 只能在 `if` 條件中執行 | [3] 因為 `start()` 會把 `burst_cnt` 歸零
- **After**: [0] 因為不加 `if` 會造成編譯錯誤 | [1*] 若約束發生衝突導致 `randomize()` 回傳 `0` | [2] 因為 `randomize()` 只能在 `if` 條件中執行 | [3] 因為 `start()` 會把 `burst_cnt` 歸零

### 377. `uvm-cv-65` Q3 (UVM)
- **Question**: 同一支已經執行完畢的 Sequence 實例 `seq_a`，能否在同一個測試裡再次呼叫 `seq_a.randomize(); seq_a.start(m_sqr);` 重複啟動？
- **Before**: [0] 可以同時在 `fork` 裡並發 `start()` 兩次同一個實例 | [1] 絕對不行，每個 Sequence 實例整個模擬只能 `start()` 一次 | [2] 必須先呼叫 `seq_a.reset()` 才能再次啟動 | [3*] 可以！只要上一次 `start()` 已經完全返回結束，就可以重新隨機化並再次 `start()`；但不可把同一個 `seq_a` 實例同時在 `fork` 裡並發 `start()` 兩次！
- **After**: [0] 可以同時在 `fork` 裡並發 `start()` 兩次同一個實例 | [1] 絕對不行，每個 Sequence 實例整個模擬只能 `start()` 一次 | [2] 必須先呼叫 `seq_a.reset()` 才能再次啟動 | [3*] 可以，只要上一次 `start()` 已經完全返回結束

### 378. `uvm-cv-65` Q4 (UVM)
- **Question**: 若想透過 `uvm_config_db` 讓某個 Sequencer 在進入 `main_phase` 時自動啟動預設序列（`default_sequence`），正確的 `set()` 路徑結尾應包含哪個階段名稱？
- **Before**: [0*] `"m_env.m_agt.m_sqr.main_phase"`，欄位名為 `"default_sequence"` | [1] `"m_env.m_agt.m_sqr"`，欄位名為 `"seq"` | [2] `"uvm_top.main_phase"` | [3] `"m_env.m_agt.m_drv.run_phase"`，欄位名為 `"default_sequence"`
- **After**: [0*] `"m_env.m_agt.m_sqr.main_phase"` | [1] `"m_env.m_agt.m_sqr"`，欄位名為 `"seq"` | [2] `"uvm_top.main_phase"` | [3] `"m_env.m_agt.m_drv.run_phase"`，欄位名為 `"default_sequence"`

### 379. `uvm-cv-65` Q5 (UVM)
- **Question**: 若在 Test 的 `run_phase` 直接手動執行 `seq.start(m_sqr)`，卻忘記呼叫 `phase.raise_objection(this)`（且 `seq` 本身也沒有 `set_starting_phase`），會發生什麼？
- **Before**: [0] 模擬會正常跑完 `seq` 才結束 | [1*] 只要 `seq.start()` 裡一遇到任何消耗模擬時間的語句（如 `start_item` 等待 Driver 時脈），`run_phase` 就會在 0ns 因零 Objection 立即終止並把該執行緒直接砍掉！ | [2] `seq.start()` 會自動幫忙舉起 Objection | [3] 會報編譯錯誤
- **After**: [0] 模擬會正常跑完 `seq` 才結束 | [1*] 只要 `seq.start()` 裡一遇到任何消耗模擬時間的語句 | [2] `seq.start()` 會自動幫忙舉起 Objection | [3] 會報編譯錯誤

### 380. `uvm-cv-98` Q1 (UVM)
- **Question**: 檢視 `` `uvm_do_on_pri_with `` 巨集的 UVM 官方展開原始碼，當 `randomize() with { CONSTRAINTS }` 發生約束衝突而失敗時，巨集預設會觸發哪一種嚴重度訊息？
- **Before**: [0] 自動重試隨機化 10 次 | [1] 觸發 `UVM_FATAL` 立即停止模擬 | [2*] 僅觸發 `UVM_WARNING`（`"RNDFLD"`），接著**依然**會把未隨機化的垃圾交易送給 `finish_item()` 驅動出去！ | [3] 自動跳過 `finish_item()` 不送出交易
- **After**: [0] 自動重試隨機化 10 次 | [1] 觸發 `UVM_FATAL` 立即停止模擬 | [2*] 僅觸發 `UVM_WARNING` | [3] 自動跳過 `finish_item()` 不送出交易

### 381. `uvm-cv-98` Q2 (UVM)
- **Question**: 在巨集名稱 `` `uvm_do_on_pri_with `` 中，四個詞素 `_do`、`_on`、`_pri`、`_with` 分別對應什麼功能？
- **Before**: [0] `on`=開啟覆蓋率；`pri`=列印交易；`with`=附帶 Response | [1] 四者只是為了區分四個不同版本 | [2] `on`=在 Backdoor 執行；`pri`=使用 Private 權限 | [3*] `do`=建立+隨機+執行；`on`=指定目標 Sequencer；`pri`=指定仲裁優先權；`with`=附加 Inline Constraint 約束區塊
- **After**: [0] `on`=開啟覆蓋率；`pri`=列印交易；`with`=附帶 Response | [1] 四者只是為了區分四個不同版本 | [2] `on`=在 Backdoor 執行；`pri`=使用 Private 權限 | [3*] `do`=建立+隨機+執行

### 382. `uvm-cv-98` Q3 (UVM)
- **Question**: 為什麼 `` `uvm_do `` 系列巨集能同時接受「單一 `uvm_sequence_item`」與「子 `uvm_sequence`」作為第一個引數 `SEQ_OR_ITEM`？
- **Before**: [0*] 因為展開的巨集會用 `$cast(__seq, SEQ_OR_ITEM)` 動態判斷：若是子 Sequence 就呼叫 `__seq.start(SEQR, this, PRI)`，否則走 `start_item` / `finish_item` 流程！ | [1] 其實 `` `uvm_do `` 不能接受子 Sequence | [2] 因為 SystemVerilog 把 Sequence 和 Item 視為同一型別 | [3] 因為巨集在編譯前用 Python 重寫程式碼
- **After**: [0*] 因為展開的巨集會用 `$cast(__seq, SEQ_OR_ITEM)` 動態判斷：若是子 Sequence 就呼叫 `__seq.start(SEQR, this, PRI)` | [1] 其實 `` `uvm_do `` 不能接受子 Sequence | [2] 因為 SystemVerilog 把 Sequence 和 Item 視為同一型別 | [3] 因為巨集在編譯前用 Python 重寫程式碼

### 383. `uvm-cv-98` Q4 (UVM)
- **Question**: 如果開發者使用 `` `uvm_do_on_with(sub_seq, p_sequencer.apb_sqr, { num_trans == 5; }) `` 執行子序列，該巨集會在 `sub_seq.start(...)` 中把 `call_pre_post` 設為多少？
- **Before**: [0] 隨機決定 `0` 或 `1` | [1*] 設為 `0`（不呼叫子序列的 `pre_body()` 與 `post_body()`）！ | [2] 會同時跳過 `pre_start()` | [3] 設為 `1`（強制呼叫 `pre_body()` 與 `post_body()`）
- **After**: [0] 隨機決定 `0` 或 `1` | [1*] 設為 `0` | [2] 會同時跳過 `pre_start()` | [3] 設為 `1`（強制呼叫 `pre_body()` 與 `post_body()`）

### 384. `uvm-cv-98` Q5 (UVM)
- **Question**: 在單步除錯（Waveform / Interactive Debugger）時，為什麼工程師普遍反映 `` `uvm_do_with `` 很難設中斷點？
- **Before**: [0] 因為除錯器不支援 `uvm_sequence` | [1] 因為巨集會在獨立執行緒執行 | [2*] 因為單行巨集展開後全是擠在同一行號底下的隱藏程式碼，無法像手寫 `create` / `start_item` / `randomize` / `finish_item` 那樣逐行單步觀察物件值與約束結果 | [3] 因為巨集會加密變數名稱
- **After**: [0] 因為除錯器不支援 `uvm_sequence` | [1] 因為巨集會在獨立執行緒執行 | [2*] 因為單行巨集展開後全是擠在同一行號底下的隱藏程式碼 | [3] 因為巨集會加密變數名稱

### 385. `uvm-cv-100` Q1 (UVM)
- **Question**: 在 `pre_existing_macro_seq` 中，工程師先建立了 `directed_tx` 並手動填好 `directed_tx.wdata = 8'hA5`。如果最後不小心寫成 `` `uvm_do(directed_tx) `` 而非 `` `uvm_send(directed_tx) ``，會發生什麼事？
- **Before**: [0] 會把 `8'hA5` 送出兩次 | [1] 兩者結果完全相同 | [2*] `` `uvm_do `` 會把原本的 `directed_tx` 整個丟棄重建一個新物件並全部重新隨機化，導致精心設定的 `8'hA5` 完全消失！ | [3] 編譯階段會報錯
- **After**: [0] 會把 `8'hA5` 送出兩次 | [1] 兩者結果完全相同 | [2*] `` `uvm_do `` 會把原本的 `directed_tx` 整個丟棄重建一個新物件並全部重新隨機化 | [3] 編譯階段會報錯

### 386. `uvm-cv-100` Q2 (UVM)
- **Question**: 如果對一個尚未實例化（仍是 `null`）的物件句柄 `reg_tx_pro tx;` 直接呼叫 `` `uvm_send(tx) ``，執行時會發生什麼？
- **Before**: [0] 靜默略過不送出任何交易 | [1] 編譯階段會報語法錯 | [2] `` `uvm_send `` 會自動幫你 `create()` 一個新物件 | [3*] 因為 `` `uvm_send `` 不會呼叫 `create()`，對 `null` 執行 `start_item(null)` 會立刻引發執行期錯誤（Null Object / `UVM_FATAL`）！
- **After**: [0] 靜默略過不送出任何交易 | [1] 編譯階段會報語法錯 | [2] `` `uvm_send `` 會自動幫你 `create()` 一個新物件 | [3*] 因為 `` `uvm_send `` 不會呼叫 `create()`

### 387. `uvm-cv-100` Q3 (UVM)
- **Question**: 什麼情境下使用 `` `uvm_create(tx) `` -> 設定非隨機成員或 `constraint_mode(0)` -> `` `uvm_rand_send(tx) `` 會特別方便？
- **Before**: [0*] 需要在「隨機化之前」先關閉某個硬約束（`tx.c_rw_mutex.constraint_mode(0)`）或先設定某個非隨機配置欄位，然後再交給隨機化發送時！ | [1] 想要在 `build_phase` 送出交易時 | [2] 想要跳過 `uvm_sequencer` 直接送給 DUT 時 | [3] 想要把 `tx` 轉成 `uvm_component` 時
- **After**: [0*] 需要在「隨機化之前」先關閉某個硬約束或先設定某個非隨機配置欄位，然後再交給隨機化發送時 | [1] 想要在 `build_phase` 送出交易時 | [2] 想要跳過 `uvm_sequencer` 直接送給 DUT 時 | [3] 想要把 `tx` 轉成 `uvm_component` 時

### 388. `uvm-cv-100` Q4 (UVM)
- **Question**: 若使用 `` `uvm_send(tx) `` 連續把「同一個預先建立的 `tx` 物件」發送出去兩次，而第一次 `tx` 尚未被 Scoreboard 複製就被修改內容再送第二次，可能產生什麼風險？
- **Before**: [0] 沒有任何風險，`uvm_send` 內部會深拷貝 | [1*] 若 Driver 或下游直接保存該 `tx` 句柄而不複製，重複修改同一個物件句柄會覆蓋前筆歷史記錄；若不確定下游是否深拷貝，每筆交易新建物件最安全！ | [2] Sequencer 會拒絕相同 `inst_id` 的交易 | [3] 第二筆 `uvm_send` 會直接報編譯錯
- **After**: [0] 沒有任何風險，`uvm_send` 內部會深拷貝 | [1*] 若 Driver 或下游直接保存該 `tx` 句柄而不複製 | [2] Sequencer 會拒絕相同 `inst_id` 的交易 | [3] 第二筆 `uvm_send` 會直接報編譯錯

### 389. `uvm-cv-100` Q5 (UVM)
- **Question**: 當對一個已預先建立好的「子 Sequence」（例如 `sub_seq = my_sub_seq::type_id::create("sub_seq"); sub_seq.mode = 2;`）呼叫 `` `uvm_send(sub_seq) `` 時，它實際上會執行什麼動作？
- **Before**: [0] 報錯，`` `uvm_send `` 不能用在子 Sequence | [1] 會把 `sub_seq.mode` 重新隨機化覆蓋掉 | [2*] 不重新建立、不重新隨機化 `sub_seq`，直接呼叫 `sub_seq.start(m_sequencer, this, -1, 0)` 執行它的 `body()`！ | [3] 只執行 `pre_body()` 不執行 `body()`
- **After**: [0] 報錯，`` `uvm_send `` 不能用在子 Sequence | [1] 會把 `sub_seq.mode` 重新隨機化覆蓋掉 | [2*] 不重新建立、不重新隨機化 `sub_seq` | [3] 只執行 `pre_body()` 不執行 `body()`

### 390. `uvm-cv-101` Q1 (UVM)
- **Question**: 在 `soc_base_vseq` 中把 `if (reg_sqr == null) uvm_fatal(...)` 放在 `pre_start()` 裡檢查，對所有衍生 Virtual Sequence 帶來什麼好處？
- **Before**: [0*] 每個衍生 Virtual Sequence 不必重複撰寫空指標防呆碼，且一旦 Test 忘了注入 `reg_sqr`，在剛進入 `start()` 的第一瞬間就會精準報出缺少哪個句柄！ | [1] 讓 `body()` 不會被執行 | [2] 省去 `uvm_object_utils` 註冊 | [3] 讓 `reg_sqr` 自動從 `uvm_factory` 建立
- **After**: [0*] 每個衍生 Virtual Sequence 不必重複撰寫空指標防呆碼 | [1] 讓 `body()` 不會被執行 | [2] 省去 `uvm_object_utils` 註冊 | [3] 讓 `reg_sqr` 自動從 `uvm_factory` 建立

### 391. `uvm-cv-101` Q2 (UVM)
- **Question**: 在一個 Virtual Sequence 中，若子序列 `s_init` 跑在 `reg_sqr` 上、子序列 `s_apb` 跑在 `apb_sqr` 上，且兩者以 `fork ... join` 同時啟動，請問 `reg_sqr` 的仲裁器會不會干擾 `apb_sqr`？
- **Before**: [0] 兩條匯流排一定會輪流各跑一拍 | [1*] 不會！每個實體 `uvm_sequencer` 都擁有完全獨立的仲裁佇列與對應的 `uvm_driver`，兩條匯流排可以真正做到 100% 同時併發驅動硬體！ | [2] 會，兩個 Sequencer 共用同一個全域仲裁佇列 | [3] 只有呼叫 `lock()` 時才會獨立
- **After**: [0] 兩條匯流排一定會輪流各跑一拍 | [1*] 不會，每個實體 `uvm_sequencer` 都擁有完全獨立的仲裁佇列與對應的 `uvm_driver` | [2] 會，兩個 Sequencer 共用同一個全域仲裁佇列 | [3] 只有呼叫 `lock()` 時才會獨立

### 392. `uvm-cv-101` Q3 (UVM)
- **Question**: 如果在 `soc_bringup_vseq` 的 `body()` 裡使用 `fork...join` 啟動多個子序列，且子序列啟動時寫成 `s_load.start(reg_sqr, this)`（傳入 `this` 作為父序列），當 `soc_bringup_vseq` 被啟動於 `start(null)` 時會不會報錯？
- **Before**: [0] 一定會報 `Null sequencer` 錯誤 | [1] `s_load` 會變成在 `null` 上執行 | [2*] 不會報錯，傳入 `this` 代表 `s_load` 的邏輯父序列是 `soc_bringup_vseq`（方便在 Log/追蹤中看到呼叫階層），而實際執行目標仍明確是 `reg_sqr` | [3] 編譯階段會失敗
- **After**: [0] 一定會報 `Null sequencer` 錯誤 | [1] `s_load` 會變成在 `null` 上執行 | [2*] 不會報錯，傳入 `this` 代表 `s_load` 的邏輯父序列是 `soc_bringup_vseq` | [3] 編譯階段會失敗

### 393. `uvm-cv-101` Q4 (UVM)
- **Question**: 在 Virtual Sequence 中如果需要「先等待某條匯流排的 Monitor 偵測到特定事件（例如硬體 DMA 中斷），再透過另一條匯流排發送清除序列」，標準低耦合做法為何？
- **Before**: [0] 在 Virtual Sequence 裡寫死 `#5000ns;` 盲猜中斷已經發生 | [1] 在 Virtual Sequence 裡直接存取 `tb_top.u_dut.irq` 跨階層 RTL 訊號 | [2] 把 `uvm_monitor` 繼承成 `uvm_sequence` | [3*] 讓 Monitor 偵測中斷後觸發 `uvm_event`（透過 `uvm_event_pool` 或 `env_cfg` 共享），Virtual Sequence 阻塞等待 `irq_ev.wait_trigger()` 後再啟動清除子序列
- **After**: [0] 在 Virtual Sequence 裡寫死 `#5000ns;` 盲猜中斷已經發生 | [1] 在 Virtual Sequence 裡直接存取 `tb_top.u_dut.irq` 跨階層 RTL 訊號 | [2] 把 `uvm_monitor` 繼承成 `uvm_sequence` | [3*] 讓 Monitor 偵測中斷後觸發 `uvm_event`

### 394. `uvm-cv-101` Q5 (UVM)
- **Question**: 為什麼 Virtual Sequence 通常繼承無參數的 `uvm_sequence`（預設 `REQ = uvm_sequence_item`），而不需要特別特化某種匯流排 Transaction 型別？
- **Before**: [0*] 因為 Virtual Sequence 本身不直接產生任何單一協定的 `sequence_item`，它協調的是多種不同協定的子序列（如 APB + AXI + SPI），保持無特化參數最乾淨通用 | [1] 因為無參數才能使用 `uvm_component_utils` | [2] 因為帶參數就不能寫 `fork...join` | [3] 因為 `uvm_sequence` 不允許帶參數
- **After**: [0*] 因為 Virtual Sequence 本身不直接產生任何單一協定的 `sequence_item` | [1] 因為無參數才能使用 `uvm_component_utils` | [2] 因為帶參數就不能寫 `fork...join` | [3] 因為 `uvm_sequence` 不允許帶參數

### 395. `uvm-cv-102` Q1 (UVM)
- **Question**: 在 `my_virtual_sequencer` 類別中，為什麼 **絕對不可** 在它的 `build_phase` 裡去 `create("reg_sqr", this)` 建立新的 `reg_sqr`？
- **Before**: [0] 因為會造成編譯錯誤 | [1] 因為 `uvm_sequencer` 不能有子元件 | [2*] 因為真正連到 `m_reg_agt.m_drv` 的實體 Sequencer 已經由 `m_reg_agt` 建立了！若在 Virtual Sequencer 裡另建一個新的，它根本沒連到任何 Driver，發出去的交易將永久卡死！ | [3] 因為 `build_phase` 不能呼叫 `create()`
- **After**: [0] 因為會造成編譯錯誤 | [1] 因為 `uvm_sequencer` 不能有子元件 | [2*] 因為真正連到 `m_reg_agt.m_drv` 的實體 Sequencer 已經由 `m_reg_agt` 建立了 | [3] 因為 `build_phase` 不能呼叫 `create()`

### 396. `uvm-cv-102` Q2 (UVM)
- **Question**: 如果在 `vsqr_demo_env` 中，`m_apb_agt` 被設定為 `UVM_PASSIVE`（僅監看不驅動），此時 `m_vsqr.apb_sqr` 的值會是什麼？
- **Before**: [0] 會自動指向 `m_reg_agt.m_sqr` | [1] 會在 `connect_phase` 觸發編譯錯誤 | [2] 會自動建立一個虛擬的 APB Driver | [3*] `null`（因此在存取 `p_sequencer.apb_sqr` 的 Virtual Sequence 裡務必先檢查 `if (p_sequencer.apb_sqr != null)`！）
- **After**: [0] 會自動指向 `m_reg_agt.m_sqr` | [1] 會在 `connect_phase` 觸發編譯錯誤 | [2] 會自動建立一個虛擬的 APB Driver | [3*] `null`

### 397. `uvm-cv-102` Q3 (UVM)
- **Question**: 在 `vsqr_demo_env` 的階層中，為何 `m_vsqr` 通常例化在 `uvm_env` 裡，而不是例化在某一個 `uvm_agent` 裡？
- **Before**: [0*] 因為 Virtual Sequencer 需要橫跨並統籌 Env 內所有不同協定的 Agent，只有 `uvm_env` 同時看得到所有子 Agent 並負責把它們串接起來 | [1] 為了避開 `uvm_config_db` | [2] 因為 `uvm_agent` 禁止包含 `uvm_sequencer` | [3] 因為 `uvm_env` 不需要 `connect_phase`
- **After**: [0*] 因為 Virtual Sequencer 需要橫跨並統籌 Env 內所有不同協定的 Agent | [1] 為了避開 `uvm_config_db` | [2] 因為 `uvm_agent` 禁止包含 `uvm_sequencer` | [3] 因為 `uvm_env` 不需要 `connect_phase`

### 398. `uvm-cv-102` Q4 (UVM)
- **Question**: 當使用傳統 Virtual Sequencer 架構時，若某個測試想要透過 `uvm_config_db` 的 `default_sequence` 機制在 `main_phase` 自動啟動一支 Virtual Sequence，目標路徑應設為？
- **Before**: [0] `"uvm_test_top.main_phase"` | [1*] `"m_env.m_vsqr.main_phase"`，欄位名稱 `"default_sequence"` | [2] `"m_env.main_phase"` | [3] `"m_env.m_reg_agt.m_sqr.main_phase"`
- **After**: [0] `"uvm_test_top.main_phase"` | [1*] `"m_env.m_vsqr.main_phase"` | [2] `"m_env.main_phase"` | [3] `"m_env.m_reg_agt.m_sqr.main_phase"`

### 399. `uvm-cv-102` Q5 (UVM)
- **Question**: 在 Virtual Sequencer 的 `connect_phase` 中，需不需要寫 `m_vsqr.seq_item_export.connect(...)` 連接到任何 Driver？
- **Before**: [0] 必須連到第一個 Agent 的 Driver | [1] 必須連到 `uvm_scoreboard` | [2*] 不需要！Virtual Sequencer 本身不直接驅動任何 Driver，因此完全不用連接 `seq_item_export` | [3] 不連的話 Elaboration 會報 `UVM_ERROR`
- **After**: [0] 必須連到第一個 Agent 的 Driver | [1] 必須連到 `uvm_scoreboard` | [2*] 不需要，Virtual Sequencer 本身不直接驅動任何 Driver | [3] 不連的話 Elaboration 會報 `UVM_ERROR`

### 400. `uvm-cv-103` Q1 (UVM)
- **Question**: 在 `weighted_reg_seq_lib` 覆寫 `select_sequence(int unsigned max)` 時，參數 `max` 代表什麼數值？
- **Before**: [0*] 目前清單中有效索引的最大值（即 `sequences.size() - 1`），因此合法回傳值範圍為 `0` 到 `max` | [1] 代表總共要發送的交易筆數 | [2] 代表最高仲裁優先權 | [3] 代表 `max_random_count` 的上限
- **After**: [0*] 目前清單中有效索引的最大值 | [1] 代表總共要發送的交易筆數 | [2] 代表最高仲裁優先權 | [3] 代表 `max_random_count` 的上限

### 401. `uvm-cv-103` Q2 (UVM)
- **Question**: 呼叫 `my_seq_lib::add_typewide_sequence(seq_a::get_type())` 與呼叫 `lib_inst.add_sequence(seq_a::get_type())` 兩者的作用域差異為何？
- **Before**: [0] `add_typewide_sequence` 只對 `UVM_SEQ_LIB_RAND` 有效 | [1*] `add_typewide_sequence` 是靜態類別層級註冊，之後所有新建的 `my_seq_lib` 實例在 `init_sequence_library()` 時都會自動包含 `seq_a`；`add_sequence` 僅影響單一 `lib_inst` 實例！ | [2] 兩者完全相同 | [3] `add_sequence` 無法在 `run_phase` 呼叫
- **After**: [0] `add_typewide_sequence` 只對 `UVM_SEQ_LIB_RAND` 有效 | [1*] `add_typewide_sequence` 是靜態類別層級註冊 | [2] 兩者完全相同 | [3] `add_sequence` 無法在 `run_phase` 呼叫

### 402. `uvm-cv-103` Q3 (UVM)
- **Question**: 如果將 `uvm_sequence_library` 的 `selection_mode` 設為 `UVM_SEQ_LIB_ITEM`，啟動後它會執行什麼行為？
- **Before**: [0] 依序把每個子序列各跑 1 筆交易 | [1] 報錯禁止執行 | [2*] 略過所有已註冊的子序列，直接依 `sequence_count` 隨機建立並發送 `sequence_count` 筆單一 `REQ` 交易項目！ | [3] 只執行清單中第 0 個子序列
- **After**: [0] 依序把每個子序列各跑 1 筆交易 | [1] 報錯禁止執行 | [2*] 略過所有已註冊的子序列 | [3] 只執行清單中第 0 個子序列

### 403. `uvm-cv-103` Q4 (UVM)
- **Question**: 如果想透過 `uvm_config_db` 一次性將 `selection_mode`、`min_random_count`、`max_random_count` 三個設定套用到某個 Sequencer 上執行的 Sequence Library，UVM 提供了哪個內建配置類別？
- **Before**: [0] `uvm_agent_cfg` | [1] `uvm_reg_config` | [2] `uvm_phase_cfg` | [3*] `uvm_sequence_library_cfg`（透過 `uvm_config_db#(uvm_sequence_library_cfg)::set(..., "default_sequence.config", cfg)` 傳入）
- **After**: [0] `uvm_agent_cfg` | [1] `uvm_reg_config` | [2] `uvm_phase_cfg` | [3*] `uvm_sequence_library_cfg`

### 404. `uvm-cv-103` Q5 (UVM)
- **Question**: 在 `weighted_reg_seq_lib` 的 `select_sequence()` 裡使用 SystemVerilog `randcase` 與使用 `uvm_sequence_library` 本身，若想確保不同回歸 Seed 可 100% 重現相同序列順序，必須注意什麼？
- **Before**: [0*] `randcase` 與 `$urandom_range` 皆使用當前執行緒的隨機狀態機（RNG Thread Stability），只要固定模擬器輸入的 `+ntb_random_seed` / `-svseed` 即可 100% 精準重現；切勿混用不具執行緒穩定性的舊 Verilog `$random`！ | [1] 改用 `$random` 才能重現 | [2] 必須把 `min_random_count` 設為 1 | [3] 每次執行都無法重現
- **After**: [0*] `randcase` 與 `$urandom_range` 皆使用當前執行緒的隨機狀態機 | [1] 改用 `$random` 才能重現 | [2] 必須把 `min_random_count` 設為 1 | [3] 每次執行都無法重現

### 405. `uvm-cv-104` Q2 (UVM)
- **Question**: 在 `user_priority_arbitration(integer avail_sequences[$])` 內部，若想知道某個候選項目對應的「實際優先權」或「Sequence 實例句柄」，可查閱 `uvm_sequencer_base` 的哪個保護陣列？
- **Before**: [0] `m_children[i]` | [1] 無法查閱候選序列的任何資訊 | [2] `uvm_factory::get()` | [3*] `arb_sequence_q[avail_sequences[i]]`（內含 `.request_id`、`.sequence_ptr` 與 `.item_priority`）
- **After**: [0] `m_children[i]` | [1] 無法查閱候選序列的任何資訊 | [2] `uvm_factory::get()` | [3*] `arb_sequence_q[avail_sequences[i]]`

### 406. `uvm-cv-104` Q3 (UVM)
- **Question**: 當有 4 個併發 Sequence 同時執行且仲裁模式設為 `UVM_SEQ_ARB_FIFO` 時，若其中一支序列突然呼叫了 `grab()`，請問 `grab()` 會不會受 `FIFO` 模式限制而排到最後面？
- **Before**: [0*] 不會！`lock()` 與 `grab()` 屬於最高層級的獨佔排程控制，永遠優先於六種一般仲裁模式生效！ | [1] 會，`FIFO` 模式會忽略 `grab()` | [2] 只有在 `STRICT_FIFO` 下 `grab()` 才有效 | [3] 呼叫 `grab()` 會自動把仲裁模式永久改成 `RANDOM`
- **After**: [0*] 不會，`lock()` 與 `grab()` 屬於最高層級的獨佔排程控制 | [1] 會，`FIFO` 模式會忽略 `grab()` | [2] 只有在 `STRICT_FIFO` 下 `grab()` 才有效 | [3] 呼叫 `grab()` 會自動把仲裁模式永久改成 `RANDOM`

### 407. `uvm-cv-104` Q4 (UVM)
- **Question**: 在 `user_priority_arbitration(avail_sequences)` 中，正確的回傳值應該是 `avail_sequences` 的「元素值（`avail_sequences[pick_pos]`）」還是「迴圈下標 `pick_pos`」？
- **Before**: [0] 永遠回傳 `0` | [1*] 必須回傳 `avail_sequences[pick_pos]`，以對應 `arb_sequence_q` 中的真實槽位索引 | [2] 回傳 `sequence_id` | [3] 回傳 `pick_pos` 即可，兩者永遠相等
- **After**: [0] 永遠回傳 `0` | [1*] 必須回傳 `avail_sequences[pick_pos]` | [2] 回傳 `sequence_id` | [3] 回傳 `pick_pos` 即可，兩者永遠相等

### 408. `uvm-cv-104` Q5 (UVM)
- **Question**: 除了調整優先權，Sequence 本身還提供哪個內建虛擬函式，允許某條 Sequence 動態告知 Sequencer「我現在暫時不符合條件（例如某個硬體 FIFO 滿了），先不要仲裁挑我」？
- **Before**: [0] 覆寫 `pre_body()` 回傳 `0` | [1] 呼叫 `phase.drop_objection()` | [2*] 覆寫 `virtual function bit is_relevant()` 回傳 `0`，搭配 `virtual task wait_for_relevant()` 在條件恢復時喚醒！ | [3] 把 `priority` 設為 `-999`
- **After**: [0] 覆寫 `pre_body()` 回傳 `0` | [1] 呼叫 `phase.drop_objection()` | [2*] 覆寫 `virtual function bit is_relevant()` 回傳 `0` | [3] 把 `priority` 設為 `-999`

### 409. `uvm-cv-114` Q1 (UVM)
- **Question**: 在 `rsp_capable_driver` 中，為什麼建立新的 `rsp` 並執行完 `rsp.copy(req)` 後，**仍然必須**再呼叫一行 `rsp.set_id_info(req);`？
- **Before**: [0] 因為 `set_id_info()` 會自動呼叫 `item_done()` | [1] 其實有呼叫 `copy(req)` 就不用呼叫 `set_id_info(req)` | [2] 因為 `copy()` 不會複製 `rdata` | [3*] 因為 `copy()` 只複製使用者資料欄位（`addr`/`wdata`），**不會**複製底層路由所需的 `m_sequence_id` 與 `m_transaction_id`；漏呼 `set_id_info(req)` 會導致 Sequencer 不知把 `rsp` 交給哪支 Sequence 而直接報錯或丟失！
- **After**: [0] 因為 `set_id_info()` 會自動呼叫 `item_done()` | [1] 其實有呼叫 `copy(req)` 就不用呼叫 `set_id_info(req)` | [2] 因為 `copy()` 不會複製 `rdata` | [3*] 因為 `copy()` 只複製使用者資料欄位

### 410. `uvm-cv-114` Q2 (UVM)
- **Question**: 在 `get_next_item(req)` 與 `item_done()` 之間，Sequencer 的 `finish_item(req)` 處於什麼狀態？
- **Before**: [0*] 處於**阻塞等待狀態**，直到 Driver 呼叫 `item_done()` 的那一刻 `finish_item(req)` 才解除阻塞返回！ | [1] 正在執行 `build_phase` | [2] 已立即返回，Sequence 已經在產生下一筆交易 | [3] 正在執行 `randomize()`
- **After**: [0*] 處於**阻塞等待狀態** | [1] 正在執行 `build_phase` | [2] 已立即返回，Sequence 已經在產生下一筆交易 | [3] 正在執行 `randomize()`

### 411. `uvm-cv-114` Q3 (UVM)
- **Question**: 如果 Driver 沒有在 `item_done()` 傳入 `rsp`（僅呼叫無參數 `seq_item_port.item_done();`），而 Sequence 端卻呼叫了 `get_response(rsp)`，會發生什麼事？
- **Before**: [0] 會回傳一個全 0 的新物件 | [1*] Sequence 會**永久阻塞卡死**在 `get_response(rsp)` 苦等一個永遠不會送來的 Response，直到 Global Timeout！ | [2] 編譯階段會報錯 | [3] `get_response(rsp)` 會自動回傳原本的 `req`
- **After**: [0] 會回傳一個全 0 的新物件 | [1*] Sequence 會**永久阻塞卡死**在 `get_response(rsp)` 苦等一個永遠不會送來的 Response | [2] 編譯階段會報錯 | [3] `get_response(rsp)` 會自動回傳原本的 `req`

### 412. `uvm-cv-114` Q4 (UVM)
- **Question**: 比較 `seq_item_port.get_next_item(req)` 與 `seq_item_port.try_next_item(req)` 的行為差異，何者正確？
- **Before**: [0] `try_next_item()` 取得非 `null` 物件後不需要呼叫 `item_done()` | [1] `try_next_item()` 是一個零耗時 `function` | [2*] 兩者呼叫完並取得非 `null` 的 `req` 後，都**必須**呼叫 `seq_item_port.item_done()`；差別僅在於當佇列無交易時，`get_next_item` 會阻塞等待，`try_next_item` 則立刻返回 `req == null`！ | [3] 兩者都不能用於 `uvm_driver`
- **After**: [0] `try_next_item()` 取得非 `null` 物件後不需要呼叫 `item_done()` | [1] `try_next_item()` 是一個零耗時 `function` | [2*] 兩者呼叫完並取得非 `null` 的 `req` 後 | [3] 兩者都不能用於 `uvm_driver`

### 413. `uvm-cv-114` Q5 (UVM)
- **Question**: 若某支 Sequence 同時發送了兩筆不同交易，並希望 `get_response(rsp, tx_id)` 只精準領取特定 `transaction_id` 的回應，傳入 `get_response` 的第二個選填參數 `transaction_id` 應如何取得？
- **Before**: [0] 呼叫 `req.get_inst_id()` | [1] `get_response()` 不支援指定特定 `transaction_id` | [2] 呼叫 `req.get_full_name()` | [3*] 在發送該請求後呼叫 `int id = req.get_transaction_id();`，再傳入 `get_response(rsp, id)`！
- **After**: [0] 呼叫 `req.get_inst_id()` | [1] `get_response()` 不支援指定特定 `transaction_id` | [2] 呼叫 `req.get_full_name()` | [3*] 在發送該請求後呼叫 `int id = req.get_transaction_id();`

### 414. `uvm-cv-116` Q1 (UVM)
- **Question**: 在 `pipelined_driver` 中呼叫 `seq_item_port.get(req)` 之後，**還要不要**再呼叫 `seq_item_port.item_done()`？
- **Before**: [0] 必須在 `get(req)` 之前先呼叫 `item_done()` | [1] 看是否為讀取交易決定 | [2] 必須在 `put(rsp)` 之後再補呼叫一次 `item_done()` | [3*] 不需要再呼叫 `item_done()`因為 `get(req)` 在 UVM 底層已經隱含執行了 `item_done` 的握手完成動作，額外呼叫 `item_done()` 反而會觸發協定錯誤
- **After**: [0] 必須在 `get(req)` 之前先呼叫 `item_done()` | [1] 看是否為讀取交易決定 | [2] 必須在 `put(rsp)` 之後再補呼叫一次 `item_done()` | [3*] 不需要再呼叫 `item_done()`因為 `get(req)` 在 UVM 底層已經隱含執行了 `item_done` 的握手完成動作

### 415. `uvm-cv-116` Q2 (UVM)
- **Question**: 為什麼 `get()` + `put()` 特別適合驗證 AXI / Pipelined AHB / PCIe 等支援多個 Outstanding 交易重疊的高速匯流排？
- **Before**: [0*] 因為 `get(req)` 拿到請求就立即解除 Sequence 的 `finish_item()` 阻塞，讓 Sequence 在第 1 筆還在 Data Phase 等待硬體回應時，就能馬上發出第 2、3 筆重疊的 Address Phase 請求！ | [1] 因為 `put(rsp)` 不需要呼叫 `rsp.set_id_info(req)` | [2] 因為 `get()` 會把所有交易合併成一筆 | [3] 因為 `get_next_item()` 只能跑 32-bit 匯流排
- **After**: [0*] 因為 `get(req)` 拿到請求就立即解除 Sequence 的 `finish_item()` 阻塞 | [1] 因為 `put(rsp)` 不需要呼叫 `rsp.set_id_info(req)` | [2] 因為 `get()` 會把所有交易合併成一筆 | [3] 因為 `get_next_item()` 只能跑 32-bit 匯流排

### 416. `uvm-cv-116` Q3 (UVM)
- **Question**: 搭配 `pipelined_driver`（使用 `get()` + `put(rsp)`）運作的 Sequence，若要連續一口氣發送 20 筆重疊請求而不被 `get_response()` 卡住，Sequence 端應如何實作？
- **Before**: [0] 每發一筆就立刻阻塞等 `get_response(rsp)` | [1*] 開啟 `use_response_handler(1)` 並覆寫 `response_handler(uvm_sequence_item response)` 非同步收割回應，或在 Sequence 內開兩條 `fork...join` 執行緒（一條狂發請求、一條平行收 `get_response(rsp)`）！ | [2] 把 `seq_item_port` 換成 `uvm_analysis_port` | [3] 完全不領取 Response，任由它丟棄
- **After**: [0] 每發一筆就立刻阻塞等 `get_response(rsp)` | [1*] 開啟 `use_response_handler(1)` 並覆寫 `response_handler(uvm_sequence_item response)` 非同步收割回應 | [2] 把 `seq_item_port` 換成 `uvm_analysis_port` | [3] 完全不領取 Response，任由它丟棄

### 417. `uvm-cv-116` Q4 (UVM)
- **Question**: 在 `pipelined_driver` 中，使用 `seq_item_port.put(rsp)` 與 `seq_item_port.put_response(rsp)` 兩者在回傳 Response 給 Sequencer 時有何差異？
- **Before**: [0] `put(rsp)` 只能傳送請求不能傳送回應 | [1] `put_response()` 會自動呼叫 `set_id_info()` | [2*] `put(rsp)` 是標準阻塞 `task`（若目標端暫滿會等待）；`put_response(rsp)` 是非阻塞 `function`（若 Response Queue 滿直接報 Overflow 錯誤並丟棄），兩者皆須先呼叫 `rsp.set_id_info(req)` | [3] 兩者完全無任何差別
- **After**: [0] `put(rsp)` 只能傳送請求不能傳送回應 | [1] `put_response()` 會自動呼叫 `set_id_info()` | [2*] `put(rsp)` 是標準阻塞 `task` | [3] 兩者完全無任何差別

### 418. `uvm-cv-79` Q1 (UVM)
- **Question**: 兩個並行執行緒分別在 `30ns` 與 `70ns` 各降下同一 phase 的 1 個 objection，並設定 `set_drain_time(this, 40ns)`。若沒有其他 objection，`extract_phase` 最早會在什麼模擬時間執行？
- **Before**: [0] `30ns` | [1] `140ns` | [2*] `110ns`（最後一個 Objection 於 `70ns` 歸零後，加上 `40ns` Drain Time） | [3] `70ns`
- **After**: [0] `30ns` | [1] `140ns` | [2*] `110ns` | [3] `70ns`

### 419. `uvm-cv-79` Q2 (UVM)
- **Question**: 如果程式中某元件在未曾 `raise_objection`（目前計數為 0）的情況下，誤呼叫了 `phase.drop_objection(this)`（多降了一次），UVM 會如何反應？
- **Before**: [0] 將計數設成 `-1` 繼續執行 | [1] 自動忽略，不產生任何訊息 | [2] 自動補呼叫一次 `raise_objection` | [3*] 觸發 `UVM_FATAL`（`OBJTN_ZERO`：嘗試把計數降成負數），立刻揪出不成對的 Objection Bug！
- **After**: [0] 將計數設成 `-1` 繼續執行 | [1] 自動忽略，不產生任何訊息 | [2] 自動補呼叫一次 `raise_objection` | [3*] 觸發 `UVM_FATAL`

### 420. `uvm-cv-79` Q3 (UVM)
- **Question**: 在呼叫 `phase.raise_objection(this, "啟動 DMA 測試", 1)` 時，填入第二個參數「描述字串（description）」的實務價值為何？
- **Before**: [0*] 當開啟 `+UVM_OBJECTION_TRACE` 排查模擬掛起時，每一筆舉起與降下紀錄都會顯示這段清楚的理由字串，一眼就能定位哪個任務沒降下！ | [1] 字串長度會決定 Drain Time 長度 | [2] 沒填字串會編譯失敗 | [3] 這是用來設定 Message ID 的
- **After**: [0*] 當開啟 `+UVM_OBJECTION_TRACE` 排查模擬掛起時 | [1] 字串長度會決定 Drain Time 長度 | [2] 沒填字串會編譯失敗 | [3] 這是用來設定 Message ID 的

### 421. `uvm-cv-79` Q4 (UVM)
- **Question**: 元件 A 在 `run_phase` 呼叫 `phase.raise_objection(this)` 後，能否由另一個不相關的元件 B 呼叫 `phase.drop_objection(this)` 幫元件 A 降下？
- **Before**: [0] 可以，所有元件共用同一個匿名桶子 | [1*] 不可行：`uvm_objection` 會分別記錄「每個 `obj` 實例」各自舉起的計數，元件 B 對 `this` 呼叫 `drop_objection` 會因元件 B 自己計數為 0 而觸發 `OBJTN_ZERO` 致命錯誤 | [2] 只有在 `main_phase` 才可以代降 | [3] 只要元件 B 是元件 A 的子元件就能代降
- **After**: [0] 可以，所有元件共用同一個匿名桶子 | [1*] 不可行：`uvm_objection` 會分別記錄「每個 `obj` 實例」各自舉起的計數 | [2] 只有在 `main_phase` 才可以代降 | [3] 只要元件 B 是元件 A 的子元件就能代降

### 422. `uvm-cv-80` Q2 (UVM)
- **Question**: 想將自訂的 `audit_phase` 插入在 `build_phase` 與 `connect_phase` 之間，應該呼叫哪個 Domain 的 `add()` 方法？
- **Before**: [0*] `uvm_domain::get_common_domain()`（因為 `build` / `connect` / `check` / `report` 屬於 Common Domain，而 12 個 Run-Time Sub-Phases 屬於 `get_uvm_domain()`！） | [1] `uvm_root::get()` | [2] `uvm_domain::get_uvm_domain()` | [3] `uvm_factory::get()`
- **After**: [0*] `uvm_domain::get_common_domain()` | [1] `uvm_root::get()` | [2] `uvm_domain::get_uvm_domain()` | [3] `uvm_factory::get()`

### 423. `uvm-cv-80` Q4 (UVM)
- **Question**: 在大型團隊專案中，針對自訂 User-Defined Phases 業界通常採取什麼審慎態度？
- **Before**: [0] 每個工程師都應該隨意幫自己的模組加 5 個自訂 Phase | [1] 自訂 Phase 可以完全取代 `uvm_sequence` | [2*] 應謹慎節制使用：因為過度增加自訂 Phase 會降低第三方標準 VIP 的即插即用相容性，通常僅在確實無法用 Virtual Sequence 表達的架構級同步需求（如電源域/鏈路訓練）才導入 | [3] 自訂 Phase 不能在 VCS/Xcelium 上運行
- **After**: [0] 每個工程師都應該隨意幫自己的模組加 5 個自訂 Phase | [1] 自訂 Phase 可以完全取代 `uvm_sequence` | [2*] 應謹慎節制使用：因為過度增加自訂 Phase 會降低第三方標準 VIP 的即插即用相容性 | [3] 自訂 Phase 不能在 VCS/Xcelium 上運行

### 424. `uvm-cv-80` Q5 (UVM)
- **Question**: 如果自訂的 `uvm_task_phase`（如 `calib_phase`）已成功插入排程圖，但在所有元件的 `calib_phase(phase)` 裡都沒有人呼叫 `phase.raise_objection(this)`，它會如何執行？
- **Before**: [0] 會觸發 `UVM_FATAL` | [1] 會自動等待 100ns | [2] 會永遠卡住等待 | [3*] 在 0ns 立即結束並跳入下一個階段（與標準 12 個動態子階段遵循完全相同的 Objection 結束機制）
- **After**: [0] 會觸發 `UVM_FATAL` | [1] 會自動等待 100ns | [2] 會永遠卡住等待 | [3*] 在 0ns 立即結束並跳入下一個階段

### 425. `uvm-cv-81` Q1 (UVM)
- **Question**: 在 `wb_inst_ovrd_test` 中，如果 `wb_turbo_agent` **沒有**繼承自 `wb_base_agent`（只是剛好成員名稱長得很像），執行 `wb_base_agent::type_id::create("m_agt1", this)` 時會發生什麼事？
- **Before**: [0] 會改回傳 `null` 但不報錯 | [1] SystemVerilog 支援鴨子型別，能順利執行 | [2] UVM 會自動幫它加上繼承關係 | [3*] Factory 回傳的物件在內部進行 `$cast` 轉型成 `wb_base_agent` 時必然失敗，觸發 `UVM_FATAL`（型別不相容錯誤）
- **After**: [0] 會改回傳 `null` 但不報錯 | [1] SystemVerilog 支援鴨子型別，能順利執行 | [2] UVM 會自動幫它加上繼承關係 | [3*] Factory 回傳的物件在內部進行 `$cast` 轉型成 `wb_base_agent` 時必然失敗

### 426. `uvm-cv-81` Q2 (UVM)
- **Question**: 如果在 `wb_dual_env::build_phase` 中不小心寫成了 `m_agt1 = new("m_agt1", this);`，那麼 `wb_inst_ovrd_test` 設好的 `set_inst_override_by_type` 會有何結果？
- **Before**: [0*] 完全失效！因為 `new()` 直接呼叫 SystemVerilog 建構子，完全繞過 UVM Factory 查表流程 | [1] 編譯階段會報錯 | [2] 只有在 `uvm_object` 才會失效 | [3] 依然有效，因為 `set_inst_override_by_type` 會攔截 `new()`
- **After**: [0*] 完全失效，因為 `new()` 直接呼叫 SystemVerilog 建構子 | [1] 編譯階段會報錯 | [2] 只有在 `uvm_object` 才會失效 | [3] 依然有效，因為 `set_inst_override_by_type` 會攔截 `new()`

### 427. `uvm-cv-81` Q3 (UVM)
- **Question**: 在 `set_type_override_by_type(orig, ovrd, replace)` 的第三個選填參數 `replace`（預設為 `1`）設為 `0` 時，若先前已經存在一個針對 `orig` 的覆寫規則，UVM 會如何處理？
- **Before**: [0] 同時套用兩個覆寫 | [1*] 保留先前的覆寫規則，忽略本次新覆寫並印出一條警告訊息（防止子類別不小心蓋掉已鎖定的關鍵覆寫） | [2] 清除所有舊覆寫並報 `UVM_FATAL` | [3] 取消所有覆寫還原為 `orig`
- **After**: [0] 同時套用兩個覆寫 | [1*] 保留先前的覆寫規則 | [2] 清除所有舊覆寫並報 `UVM_FATAL` | [3] 取消所有覆寫還原為 `orig`

### 428. `uvm-cv-81` Q4 (UVM)
- **Question**: 在 `wb_inst_ovrd_test` 中，如果我們改寫成 `set_inst_override_by_type("m_env.*", wb_base_agent::get_type(), wb_turbo_agent::get_type());`（使用萬用字元 `*`），執行後 `m_agt0` 與 `m_agt1` 的型別為何？
- **Before**: [0] 只有 `m_agt0` 被覆寫 | [1] 會報路徑語法錯誤 | [2*] 兩者全都會匹配 `"uvm_test_top.m_env.*"`，因此 `m_agt0` 與 `m_agt1` 皆被覆寫成 `wb_turbo_agent` | [3] 兩者皆不被覆寫，因為 `set_inst_override` 不支援萬用字元
- **After**: [0] 只有 `m_agt0` 被覆寫 | [1] 會報路徑語法錯誤 | [2*] 兩者全都會匹配 `"uvm_test_top.m_env.*"` | [3] 兩者皆不被覆寫，因為 `set_inst_override` 不支援萬用字元

### 429. `uvm-cv-81` Q5 (UVM)
- **Question**: UVM 工廠覆寫使用 set_type_override_by_type 與 get_type()，相較於字串名稱覆寫有何優點？
- **Before**: [0] 因為它比 `by_name` 少打字 | [1] 因為 `by_name` 不能覆寫 `uvm_agent` | [2] 因為 `by_type` 不需要註冊 `` `uvm_component_utils `` | [3*] 同時支援一般類別與參數化類別（如 `eth_driver #(T)`），並在編譯期就能驗證類別名稱是否拼寫正確
- **After**: [0] 因為它比 `by_name` 少打字 | [1] 因為 `by_name` 不能覆寫 `uvm_agent` | [2] 因為 `by_type` 不需要註冊 `` `uvm_component_utils `` | [3*] 同時支援一般類別與參數化類別，並在編譯期就能驗證類別名稱是否拼寫正確

### 430. `uvm-cv-82` Q1 (UVM)
- **Question**: 在配置包含 8 個 Slave Agent 的系統時，透過 `wb_sys_cfg`（內含 `wb_slave_cfg slv_cfg[8]`）分發給各個子 Agent，相較於在 Test 裡直接寫 32 行 `uvm_config_db#(int)::set(this, "*.wbSlaves[i]", ...)` 的優勢為何？
- **Before**: [0] 可以省去 `uvm_agent` 的 `build_phase` | [1] 可以不經過 `uvm_config_db` 直接連到 DUT | [2] 因為 `uvm_config_db` 不支援陣列下標字串 | [3*] 封裝性高、免除 Test 對內部深層實例名（`wbSlaves[0]`）的脆弱依賴，並支援對整個 `wb_sys_cfg` 做統一約束隨機化與執行期動態調整！
- **After**: [0] 可以省去 `uvm_agent` 的 `build_phase` | [1] 可以不經過 `uvm_config_db` 直接連到 DUT | [2] 因為 `uvm_config_db` 不支援陣列下標字串 | [3*] 封裝性高、免除 Test 對內部深層實例名的脆弱依賴

### 431. `uvm-cv-82` Q2 (UVM)
- **Question**: 若想在 `run_phase` 執行到一半時，突然讓 `wbSlaves[1]` 開始插入隨機 Wait State（將 `inject_wait_state` 改為 `1`），使用 Config Object 模式最簡便的做法是什麼？
- **Before**: [0*] 因為 Test、Env 與 `wbSlaves[1]` 持有的是「同一個 `slv_cfg[1]` 物件句柄」，Test 只要直接寫 `m_sys_cfg.slv_cfg[1].inject_wait_state = 1'b1;`，Driver 下一拍立刻生效！ | [1] 無法在 `run_phase` 修改配置 | [2] 必須重跑一次 `build_phase` | [3] 必須重新呼叫 `uvm_config_db::set()` 再叫 Driver 重新呼叫 `get()`
- **After**: [0*] 因為 Test、Env 與 `wbSlaves[1]` 持有的是「同一個 `slv_cfg[1]` 物件句柄」 | [1] 無法在 `run_phase` 修改配置 | [2] 必須重跑一次 `build_phase` | [3] 必須重新呼叫 `uvm_config_db::set()` 再叫 Driver 重新呼叫 `get()`

### 432. `uvm-cv-82` Q4 (UVM)
- **Question**: 若某個 `wb_slave_cfg` 同時也想加上隨機約束（例如讓 2 個 Slave 的 `base_addr` 隨機分佈且互不重疊），應怎麼設計？
- **Before**: [0] Config Object 禁止使用 `rand` 關鍵字 | [1] 只能在 `run_phase` 中隨機化 Config Object | [2*] 將 `wb_sys_cfg` 中的陣列與 `wb_slave_cfg` 欄位宣告為 `rand`，撰寫不重疊約束後於 Test 的 `build_phase` 呼叫 `m_sys_cfg.randomize()`！ | [3] 必須改繼承 `uvm_sequence_item` 才能隨機化
- **After**: [0] Config Object 禁止使用 `rand` 關鍵字 | [1] 只能在 `run_phase` 中隨機化 Config Object | [2*] 將 `wb_sys_cfg` 中的陣列與 `wb_slave_cfg` 欄位宣告為 `rand` | [3] 必須改繼承 `uvm_sequence_item` 才能隨機化

### 433. `uvm-cv-82` Q5 (UVM)
- **Question**: 在 `wb_slave_agent::build_phase` 中，成功拿到 `cfg` 後如果想讓底下的 `m_drv` 與 `m_mon` 也能存取同一個 `cfg`，哪兩種做法皆屬業界標準？
- **Before**: [0] 把 `cfg` 宣告成全域 `static` 變數 | [1] 要求 `m_drv` 重新 `new()` 一份獨立的 `cfg` | [2] 把 `cfg` 放進 `uvm_analysis_port` 廣播 | [3*] 在 Agent `connect_phase` / `build_phase` 直接指派句柄 `m_drv.cfg = cfg; m_mon.cfg = cfg;`（零 DB 開銷），或透過 `uvm_config_db::set(this, "*", "cfg", cfg)` 往下注入
- **After**: [0] 把 `cfg` 宣告成全域 `static` 變數 | [1] 要求 `m_drv` 重新 `new()` 一份獨立的 `cfg` | [2] 把 `cfg` 放進 `uvm_analysis_port` 廣播 | [3*] 在 Agent `connect_phase` / `build_phase` 直接指派句柄 `m_drv.cfg = cfg; m_mon.cfg = cfg;`

### 434. `uvm-cv-83` Q1 (UVM)
- **Question**: 在底層 `uvm_resource_pool` 中，每一筆存入的 `uvm_resource#(T)` 都會被同時登記進哪兩張內部雜湊表，以同時支援依名稱與依型別查詢？
- **Before**: [0] `ctab`（Component Table）與 `stab`（Sequence Table） | [1] `ptab`（Phase Table）與 `ftab`（Factory Table） | [2] 只有單一線性陣列，沒有雜湊表 | [3*] `rtab`（Name Table，以欄位名稱為鍵）與 `ttab`（Type Table，以型別代理為鍵）
- **After**: [0] `ctab`（Component Table）與 `stab`（Sequence Table） | [1] `ptab`（Phase Table）與 `ftab`（Factory Table） | [2] 只有單一線性陣列，沒有雜湊表 | [3*] `rtab`與 `ttab`

### 435. `uvm-cv-83` Q2 (UVM)
- **Question**: 在 `uvm_resource_db` 中，`set()` 與 `set_override()` 寫入相同 `(scope, name)` 時的順序差異為何？
- **Before**: [0*] `set()` 將新資源附加在佇列尾端（預設先查到者優先權高）；`set_override()` 則直接插隊到佇列最前端（優先權最高），確保蓋過原本已存在的設定！ | [1] `set_override()` 會刪除整個 `uvm_resource_pool` | [2] `set()` 只能寫入整數，`set_override()` 只能寫入物件 | [3] 兩者行為 100% 相同
- **After**: [0*] `set()` 將新資源附加在佇列尾端 | [1] `set_override()` 會刪除整個 `uvm_resource_pool` | [2] `set()` 只能寫入整數，`set_override()` 只能寫入物件 | [3] 兩者行為 100% 相同

### 436. `uvm-cv-83` Q3 (UVM)
- **Question**: 若 `uvm_resource_db#(int)::write_by_name("MY_SCOPE", "not_exist", 10, this)` 指定的資源尚未存在，呼叫會如何回報？
- **Before**: [0] 覆蓋整個 `"MY_SCOPE"` 下所有整數 | [1*] 因為查無既有資源，回傳 `0` 且不會建立新項目（與 `set()` 總是新增或覆寫不同） | [2] 自動建立一個新的資源並回傳 `1` | [3] 觸發 `UVM_FATAL`
- **After**: [0] 覆蓋整個 `"MY_SCOPE"` 下所有整數 | [1*] 因為查無既有資源 | [2] 自動建立一個新的資源並回傳 `1` | [3] 觸發 `UVM_FATAL`

### 437. `uvm-cv-83` Q4 (UVM)
- **Question**: 為什麼 `uvm_resource_db::set_anonymous(scope, val)` 不需要傳入 `name` 欄位名稱，該資源之後要如何被讀出來？
- **Before**: [0] 永遠無法再讀出來 | [1] 只能透過 `uvm_config_db::get()` 讀出 | [2*] 只能透過 `read_by_type(scope, val)` 依照參數型別 `T` 取出（不透過名稱表 `rtab`） | [3] 改用空字串 `""` 呼叫 `read_by_name()`
- **After**: [0] 永遠無法再讀出來 | [1] 只能透過 `uvm_config_db::get()` 讀出 | [2*] 只能透過 `read_by_type(scope, val)` 依照參數型別 `T` 取出 | [3] 改用空字串 `""` 呼叫 `read_by_name()`

### 438. `uvm-cv-83` Q5 (UVM)
- **Question**: 想在模擬除錯時一次把整個底層 `uvm_resource_pool` 裡所有已存入的資源、Scope、型別與讀寫稽核記錄完整傾印出來，應呼叫哪個指令？
- **Before**: [0] `uvm_top.print_topology();` | [1] `uvm_factory::get().print();` | [2] `$display(uvm_resource_db);` | [3*] `uvm_resource_db#(int)::dump();`（或 `uvm_resource_pool::get().dump();`）
- **After**: [0] `uvm_top.print_topology();` | [1] `uvm_factory::get().print();` | [2] `$display(uvm_resource_db);` | [3*] `uvm_resource_db#(int)::dump();`

### 439. `uvm-cv-85` Q1 (UVM)
- **Question**: Test 的子元件 sequencer 名為 `m_sqr`；sequence 呼叫 `uvm_config_db#(seq_cfg_obj)::get(m_sequencer, "", "seq_cfg", s_cfg)`。Test 在 build_phase 應將 `seq_cfg` 設定至哪個目標路徑，才可讓此 sequence 讀取？
- **Before**: [0] `uvm_config_db#(seq_cfg_obj)::set(this, "cfg_aware_seq", "seq_cfg", s_cfg);` | [1] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_agt.m_drv", "seq_cfg", s_cfg);` | [2] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_sb", "seq_cfg", s_cfg);` | [3*] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_agt.m_sqr", "seq_cfg", s_cfg);`（或含該 Sequencer 的萬用字元路徑 `"m_env.m_agt*"`）
- **After**: [0] `uvm_config_db#(seq_cfg_obj)::set(this, "cfg_aware_seq", "seq_cfg", s_cfg);` | [1] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_agt.m_drv", "seq_cfg", s_cfg);` | [2] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_sb", "seq_cfg", s_cfg);` | [3*] `uvm_config_db#(seq_cfg_obj)::set(this, "m_env.m_agt.m_sqr", "seq_cfg", s_cfg);`

### 440. `uvm-cv-85` Q2 (UVM)
- **Question**: 如果在 `uvm_config_db` 中存入了 `string` 設定 `set(this, "m_env", "test_mode", "STRESS")`，但在 `m_env` 內嘗試用 `uvm_config_db#(bit [47:0])::get(...)` 讀取，會發生什麼事？
- **Before**: [0*] `get()` 回傳 `0`（查無資料），因為 `string` 與 `bit [47:0]` 屬於完全不同的 `uvm_config_db#(T)` 型別特化 | [1] 自動轉換 ASCII 字串成功讀取 | [2] 會讀出空字串 `""` | [3] 編譯階段就會報錯
- **After**: [0*] `get()` 回傳 `0` | [1] 自動轉換 ASCII 字串成功讀取 | [2] 會讀出空字串 `""` | [3] 編譯階段就會報錯

### 441. `uvm-cv-85` Q3 (UVM)
- **Question**: 當在 `tb_top` 傳遞帶有參數的 `virtual interface`（例如 `interface axi_if #(int DW=64);`）時，`uvm_config_db` 的型別參數應如何撰寫？
- **Before**: [0] `uvm_config_db#(virtual axi_if)::set(...)` | [1*] `uvm_config_db#(virtual axi_if #(64))::set(...)` 且接收端也必須精準匹配 `#(64)`（推薦定義 `typedef virtual axi_if #(64) axi64_vif_t;` 雙方共用！） | [2] 參數化 Interface 無法放進 `uvm_config_db` | [3] 只需寫 `virtual interface` 不需介面名稱
- **After**: [0] `uvm_config_db#(virtual axi_if)::set(...)` | [1*] `uvm_config_db#(virtual axi_if #(64))::set(...)` 且接收端也必須精準匹配 `#(64)` | [2] 參數化 Interface 無法放進 `uvm_config_db` | [3] 只需寫 `virtual interface` 不需介面名稱

### 442. `uvm-cv-85` Q4 (UVM)
- **Question**: 若有一個 `uvm_sequence` 是以 `vseq.start(null)`（Null Sequencer）啟動的，它在 `body()` 裡若想讀取 `uvm_config_db`，能否傳 `m_sequencer` 並期望匹配特定 Agent 路徑？
- **Before**: [0] 會自動回傳第一個找到的物件 | [1] 編譯階段會報錯 | [2*] 不可行：此時 `m_sequencer` 為 `null`，傳入 `get(null, ...)` 只會從根節點查；建議直接由 Test 在 `init_vseq()` 注入所需句柄或改傳明確完整路徑字串 | [3] 可以，UVM 會自動猜測
- **After**: [0] 會自動回傳第一個找到的物件 | [1] 編譯階段會報錯 | [2*] 不可行：此時 `m_sequencer` 為 `null` | [3] 可以，UVM 會自動猜測

### 443. `uvm-cv-87` Q1 (UVM)
- **Question**: Producer 在時間 0 開始連續呼叫 3 次 blocking put port 的 `put(pkt)`；Consumer 的 `put()` 每次耗時 `#15ns` 才返回。三筆交易全部完成時的總模擬時間為何？
- **Before**: [0] `0ns` | [1] `15ns`（三筆平行處理） | [2] `30ns` | [3*] `45ns`（因為 `put()` 是阻塞任務，每次呼叫都須等 Consumer 耗完 15ns 返回後才發下一筆）
- **After**: [0] `0ns` | [1] `15ns`（三筆平行處理） | [2] `30ns` | [3*] `45ns`

### 444. `uvm-cv-87` Q2 (UVM)
- **Question**: 實作 `uvm_blocking_put_imp #(bp_pkt, bp_consumer)` 的目標類別中，如果把 `virtual task put(bp_pkt pkt);` 誤寫成 `virtual function void put(bp_pkt pkt);`，會發生什麼結果？
- **Before**: [0*] 編譯期會報錯：`uvm_blocking_put_imp` 明確綁定呼叫 `task put()`，用 `function` 取代 `task` 違反 SystemVerilog 方法介面相容性 | [1] UVM 會自動幫你把 `function` 包成 `task` | [2] 只有呼叫 `#delay` 時才報錯 | [3] 變成 Non-blocking Put 正常運作
- **After**: [0*] 編譯期會報錯：`uvm_blocking_put_imp` 明確綁定呼叫 `task put()` | [1] UVM 會自動幫你把 `function` 包成 `task` | [2] 只有呼叫 `#delay` 時才報錯 | [3] 變成 Non-blocking Put 正常運作

### 445. `uvm-cv-87` Q3 (UVM)
- **Question**: 如果同一個 `bp_producer` 的 `m_put_port` 嘗試在 `connect_phase` 裡連續連接兩個不同的 Consumer（`m_put_port.connect(cons1.m_put_imp); m_put_port.connect(cons2.m_put_imp);`），會發生什麼？
- **Before**: [0] 只會傳給 `cons2` | [1*] 在 Elaboration 埠口檢查階段報 `UVM_ERROR`（連線數超過 `max_size = 1`），因為標準 `uvm_blocking_put_port` 預設是一對一連線！ | [2] 自動變成一對二廣播 | [3] 兩者輪流接收
- **After**: [0] 只會傳給 `cons2` | [1*] 在 Elaboration 埠口檢查階段報 `UVM_ERROR` | [2] 自動變成一對二廣播 | [3] 兩者輪流接收

### 446. `uvm-cv-87` Q4 (UVM)
- **Question**: 假設有兩個 Producer（`prod1`、`prod2`）同時將各自的 `m_put_port` 連接到「同一個」`bp_consumer.m_put_imp`（多對一連線），這是否合法？
- **Before**: [0] 不合法，一個 `imp` 只能被一個 `port` 連接 | [1] 必須使用 `` `uvm_put_imp_decl `` 才能多對一 | [2*] 完全合法！因為一個 `imp` 可同時被多個 `port` 連入；但需注意若 `prod1` 與 `prod2` 同時呼叫 `put()` 且內部有共享狀態，Consumer 需透過 `semaphore` 或佇列保護臨界區！ | [3] 會導致第二個 Producer 永遠被忽略
- **After**: [0] 不合法，一個 `imp` 只能被一個 `port` 連接 | [1] 必須使用 `` `uvm_put_imp_decl `` 才能多對一 | [2*] 完全合法，因為一個 `imp` 可同時被多個 `port` 連入 | [3] 會導致第二個 Producer 永遠被忽略

### 447. `uvm-cv-87` Q5 (UVM)
- **Question**: 在 `bp_producer` 的 `build_phase` 中建立 `m_put_port = new("m_put_port", this);` 時，若誤把 `this` 寫成 `null`，會造成什麼問題？
- **Before**: [0] 會自動改為 `uvm_analysis_port` | [1] 編譯階段會報錯 | [2] 沒有任何影響 | [3*] 在 `end_of_elaboration_phase` 進行 TLM 拓撲解析時，該 Port 無法歸屬於 `bp_producer` 階層，會導致路徑異常或連線檢查錯亂
- **After**: [0] 會自動改為 `uvm_analysis_port` | [1] 編譯階段會報錯 | [2] 沒有任何影響 | [3*] 在 `end_of_elaboration_phase` 進行 TLM 拓撲解析時

### 448. `uvm-cv-88` Q1 (UVM)
- **Question**: 在 Blocking Get 模型中，下列關於「方法呼叫方向（Control Flow）」與「交易資料移動方向（Data Flow）」的描述何者正確？
- **Before**: [0] 兩者皆由 Consumer 流向 Producer | [1] Get 模型沒有資料流動 | [2] 兩者同方向：皆由 Producer 流向 Consumer | [3*] 兩者**反方向**：Consumer 的 `get_port` 主動呼叫 Producer 的 `get_imp`，而交易物件資料則由 Producer 透過 `output` 參數流向 Consumer
- **After**: [0] 兩者皆由 Consumer 流向 Producer | [1] Get 模型沒有資料流動 | [2] 兩者同方向：皆由 Producer 流向 Consumer | [3*] 兩者**反方向**：Consumer 的 `get_port` 主動呼叫 Producer 的 `get_imp`

### 449. `uvm-cv-88` Q2 (UVM)
- **Question**: 在 `gp_consumer` 先呼叫 `m_gp_port.peek(p_view)` 再呼叫 `m_gp_port.get(p_got)`，兩次取到的物件有何關係？
- **Before**: [0*] 是同一筆隊首交易（`p_view.addr == p_got.addr`），因為 `peek()` 只看不移出，`get()` 才把該筆從佇列移除 | [1] 第二次 `get()` 會永遠阻塞 | [2] 是兩筆不同的連續交易 | [3] `peek()` 會清空整個佇列
- **After**: [0*] 是同一筆隊首交易 | [1] 第二次 `get()` 會永遠阻塞 | [2] 是兩筆不同的連續交易 | [3] `peek()` 會清空整個佇列

### 450. `uvm-cv-88` Q3 (UVM)
- **Question**: 若 `gp_producer::get()` 在實作時不小心漏寫了 `output` 關鍵字（寫成 `virtual task get(bp_pkt pkt);`，預設為 `input`），執行時會發生什麼 Bug？
- **Before**: [0] SystemVerilog 會自動改為 `output` | [1*] Consumer 端收到的 `p_got` 永遠會是 `null`（因為沒有把新建立的句柄帶出給呼叫端），接著存取 `p_got.addr` 立刻崩潰！ | [2] 只會丟失 `addr` 欄位 | [3] 完全正常運作
- **After**: [0] SystemVerilog 會自動改為 `output` | [1*] Consumer 端收到的 `p_got` 永遠會是 `null` | [2] 只會丟失 `addr` 欄位 | [3] 完全正常運作

### 451. `uvm-cv-88` Q4 (UVM)
- **Question**: 如果 Producer 的內部佇列 `q` 目前為空，當 Consumer 呼叫阻塞式 `m_gp_port.get(pkt)` 時，預期行為為何？
- **Before**: [0] 直接報 `UVM_ERROR` | [1] 立刻回傳 `null` | [2*] 阻塞停在 `get()` 內（例如 `wait(q.size() > 0)`），直到 Producer 產出新交易後才解除阻塞並回傳有效物件 | [3] 跳出 `run_phase`
- **After**: [0] 直接報 `UVM_ERROR` | [1] 立刻回傳 `null` | [2*] 阻塞停在 `get()` 內 | [3] 跳出 `run_phase`

### 452. `uvm-cv-88` Q5 (UVM)
- **Question**: UVM 中哪一對內建元件的標準互動架構，本質上就是「拉模式（Pull / Get 類型）」？
- **Before**: [0] `uvm_factory` 與 `uvm_config_db` | [1] `uvm_test` 與 `uvm_env` | [2] `uvm_monitor` 與 `uvm_scoreboard` | [3*] `uvm_driver`（主動拉取 `get_next_item`）與 `uvm_sequencer`（被動提供）
- **After**: [0] `uvm_factory` 與 `uvm_config_db` | [1] `uvm_test` 與 `uvm_env` | [2] `uvm_monitor` 與 `uvm_scoreboard` | [3*] `uvm_driver`與 `uvm_sequencer`

### 453. `uvm-cv-90` Q1 (UVM)
- **Question**: 父層 `wrap_producer` 有 `put_port`，子層 `m_sub_prod` 也有 `m_put_port`；資料須由子層向父層再向外傳送。在父層 connect_phase，應寫 `m_sub_prod.m_put_port.connect(this.put_port)` 還是反向連接？
- **Before**: [0] 兩種寫法完全等價 | [1] 必須寫成 `this.put_port.connect(m_sub_prod.m_put_port);` | [2*] 必須寫成 `m_sub_prod.m_put_port.connect(this.put_port);`（子 Port 作為發起端呼叫 `.connect()` 連向外層父 Port） | [3] UVM 禁止 Port 連接到另一個 Port
- **After**: [0] 兩種寫法完全等價 | [1] 必須寫成 `this.put_port.connect(m_sub_prod.m_put_port);` | [2*] 必須寫成 `m_sub_prod.m_put_port.connect(this.put_port);` | [3] UVM 禁止 Port 連接到另一個 Port

### 454. `uvm-cv-90` Q2 (UVM)
- **Question**: 某 UVM 階層中，wrap_tlm_env 為父元件，wrap_producer 是其子元件。兩者都實作 connect_phase；UVM 對此 phase 使用 bottom-up 遍歷。哪個 connect_phase 先執行？
- **Before**: [0] `wrap_tlm_env::connect_phase` 先執行（Top-Down） | [1] 隨機決定先後 | [2] 兩者平行執行 | [3*] `wrap_producer::connect_phase` 先執行（Bottom-Up），完成子 Port 到父 Port 接線後，`wrap_tlm_env::connect_phase` 才把父 Port 接到 `m_cons.m_put_imp`
- **After**: [0] `wrap_tlm_env::connect_phase` 先執行（Top-Down） | [1] 隨機決定先後 | [2] 兩者平行執行 | [3*] `wrap_producer::connect_phase` 先執行

### 455. `uvm-cv-90` Q3 (UVM)
- **Question**: 某 UVM 環境原先讓 producer 的 blocking put port 直連 consumer 的 put imp。若改為在兩者中間插入 `uvm_tlm_fifo`，consumer 應如何調整介面與行為，才能從 FIFO 拉取交易？
- **Before**: [0*] `m_cons` 需要改用 `uvm_blocking_get_port` 主動呼叫 `m_fifo.get_export` 拉取交易（因為 `uvm_tlm_fifo` 兩端都是被動 `export`，不會自己主動推資料！） | [1] 把 `m_fifo` 改名為 `m_cons` | [2] 不用改，`m_fifo` 會自動推送給 `m_cons.m_put_imp` | [3] 只需把 `m_fifo.put_export` 連到 `m_cons.m_put_imp`
- **After**: [0*] `m_cons` 需要改用 `uvm_blocking_get_port` 主動呼叫 `m_fifo.get_export` 拉取交易 | [1] 把 `m_fifo` 改名為 `m_cons` | [2] 不用改，`m_fifo` 會自動推送給 `m_cons.m_put_imp` | [3] 只需把 `m_fifo.put_export` 連到 `m_cons.m_put_imp`

### 456. `uvm-cv-90` Q4 (UVM)
- **Question**: 當 TLM 連線發生忘記接線、連線方向寫反或形成環路（Loop）時，UVM 會在哪個時間點報錯？
- **Before**: [0] 只有在 `report_phase` 才報錯 | [1*] 在 `connect_phase` 結束後的埠口解析階段（Port Resolution，進入 `end_of_elaboration_phase` 前）立刻報 `UVM_ERROR` 並印出詳細埠口完整路徑 | [2] 完全不會報錯 | [3] 要等到 `run_phase` 呼叫 `put()` 那一刻才會當機
- **After**: [0] 只有在 `report_phase` 才報錯 | [1*] 在 `connect_phase` 結束後的埠口解析階段立刻報 `UVM_ERROR` 並印出詳細埠口完整路徑 | [2] 完全不會報錯 | [3] 要等到 `run_phase` 呼叫 `put()` 那一刻才會當機

### 457. `uvm-cv-91` Q2 (UVM)
- **Question**: 當 `ap.write(p)` 廣播給三個訂閱者 `sub1`、`sub2`、`sub3` 時，如果 `sub1.write(p)` 不小心修改了 `p.data = 8'hFF;`，會對 `sub2` 與 `sub3` 造成什麼影響？
- **Before**: [0] `sub1` 無法修改 `p` 因為它是 `const` | [1*] 會嚴重污染 `sub2` 與 `sub3`！因為 `ap.write(p)` 傳給所有訂閱者的是「同一個物件句柄」，因此所有訂閱者的 `write()` 嚴禁直接修改傳入的交易物件（如需修改務必先 `clone()`）！ | [2] 不會有影響，UVM 會自動幫每個訂閱者做深拷貝 | [3] UVM 會立即報 `UVM_FATAL`
- **After**: [0] `sub1` 無法修改 `p` 因為它是 `const` | [1*] 會嚴重污染 `sub2` 與 `sub3` | [2] 不會有影響，UVM 會自動幫每個訂閱者做深拷貝 | [3] UVM 會立即報 `UVM_FATAL`

### 458. `uvm-cv-91` Q4 (UVM)
- **Question**: 在 `ap_imp_receiver::write(bp_pkt t)` 中，如果某個下游邏輯需要在收到交易後「等 20ns 再去讀取某個硬體狀態」，應該怎麼寫才符合語法與架構規範？
- **Before**: [0] 直接把 `write()` 改成 `virtual task write(bp_pkt t)` | [1] 在 `write()` 函數內直接寫 `#20ns;` | [2] 把 `uvm_analysis_port` 改成 `uvm_blocking_get_port` | [3*] 將該接收端改為 `uvm_tlm_analysis_fifo`（由獨立的 `run_phase` 任務 `fifo.get(t)` 後再等待 `#20ns`），或在 `write()` 裡將交易推入本地 Queue / `fork...join_none` 交給背景執行緒處理！
- **After**: [0] 直接把 `write()` 改成 `virtual task write(bp_pkt t)` | [1] 在 `write()` 函數內直接寫 `#20ns;` | [2] 把 `uvm_analysis_port` 改成 `uvm_blocking_get_port` | [3*] 將該接收端改為 `uvm_tlm_analysis_fifo`

### 459. `uvm-cv-91` Q5 (UVM)
- **Question**: 若一個子系統 `sub_env` 內部的 Monitor 想把廣播訊號往外拉到頂層 `soc_env` 的 Scoreboard，在 `sub_env` 邊界應宣告哪種埠口來做轉發？
- **Before**: [0*] 宣告一個外層 `uvm_analysis_port #(T) ap;`，並在 `sub_env::connect_phase` 寫 `m_mon.ap.connect(this.ap);` | [1] 宣告一個 `uvm_analysis_imp` | [2] 無法跨兩層轉發 `uvm_analysis_port` | [3] 宣告一個 `uvm_blocking_put_export`
- **After**: [0*] 宣告一個外層 `uvm_analysis_port #(T) ap;` | [1] 宣告一個 `uvm_analysis_imp` | [2] 無法跨兩層轉發 `uvm_analysis_port` | [3] 宣告一個 `uvm_blocking_put_export`

### 460. `uvm-cv-92` Q1 (UVM)
- **Question**: 在 TLM-2.0 Non-blocking Socket 架構中，Initiator 與 Target 分別必須實作哪個介面方法？
- **Before**: [0] 兩邊都實作 `write()` | [1] 兩邊都只實作 `b_transport()` | [2*] Initiator 實作 `nb_transport_bw()`（接收反向回應），Target 實作 `nb_transport_fw()`（接收前向請求） | [3] Initiator 實作 `nb_transport_fw()`，Target 實作 `nb_transport_bw()`
- **After**: [0] 兩邊都實作 `write()` | [1] 兩邊都只實作 `b_transport()` | [2*] Initiator 實作 `nb_transport_bw()`，Target 實作 `nb_transport_fw()` | [3] Initiator 實作 `nb_transport_fw()`，Target 實作 `nb_transport_bw()`

### 461. `uvm-cv-92` Q2 (UVM)
- **Question**: `nb_transport_fw()` 回傳的三種標準 `uvm_tlm_sync_e` 狀態碼（`UVM_TLM_ACCEPTED`、`UVM_TLM_UPDATED`、`UVM_TLM_COMPLETED`）各代表什麼意義？
- **Before**: [0] 代表 1-byte、2-byte、4-byte 寬度 | [1] 代表 Blocking、Non-blocking、Analysis | [2] 三者代表失敗、警告與成功 | [3*] `ACCEPTED`=接受但未改參數；`UPDATED`=已在參數中更新 `phase` 或 `delay`（如直接跳到 `END_REQ`）；`COMPLETED`=整筆交易已直接完成無需後續階段
- **After**: [0] 代表 1-byte、2-byte、4-byte 寬度 | [1] 代表 Blocking、Non-blocking、Analysis | [2] 三者代表失敗、警告與成功 | [3*] `ACCEPTED`=接受但未改參數

### 462. `uvm-cv-92` Q3 (UVM)
- **Question**: 如果在階層化設計中，需要把子元件的 TLM-2.0 Blocking Target Socket 向外暴露給父容器，父容器邊界應宣告哪一種專用 Socket？
- **Before**: [0*] `uvm_tlm_b_passthrough_target_socket`（無需在父容器實作 `b_transport`，專責階層轉發） | [1] 改用 `uvm_analysis_port` | [2] 再宣告一個 `uvm_tlm_b_target_socket` 並寫空的 `b_transport` | [3] TLM-2.0 Socket 不支援階層轉發
- **After**: [0*] `uvm_tlm_b_passthrough_target_socket` | [1] 改用 `uvm_analysis_port` | [2] 再宣告一個 `uvm_tlm_b_target_socket` 並寫空的 `b_transport` | [3] TLM-2.0 Socket 不支援階層轉發

### 463. `uvm-cv-92` Q4 (UVM)
- **Question**: 為什麼 `uvm_tlm_b_initiator_socket #()` 的型別參數裡「不需要」傳入宿主類別 `IMP`，而 `uvm_tlm_nb_initiator_socket #(nb_tlm2_initiator)` 卻「必須」傳入宿主類別？
- **Before**: [0] 這是語法筆誤，其實兩者都要傳 | [1*] 因為 Blocking Initiator 只呼叫 `b_transport()` 不需要被反向回呼；而 Non-blocking Initiator 必須接收 Target 反向呼叫的 `nb_transport_bw()`，因此內部帶有一個 Imp 需知道宿主類別！ | [2] 因為 Non-blocking Socket 不支援 `uvm_tlm_generic_payload` | [3] 因為 Blocking Socket 不繼承自 `uvm_port_base`
- **After**: [0] 這是語法筆誤，其實兩者都要傳 | [1*] 因為 Blocking Initiator 只呼叫 `b_transport()` 不需要被反向回呼 | [2] 因為 Non-blocking Socket 不支援 `uvm_tlm_generic_payload` | [3] 因為 Blocking Socket 不繼承自 `uvm_port_base`

### 464. `uvm-cv-92` Q5 (UVM)
- **Question**: 在 `nb_tlm2_target::nb_transport_fw` 中，為何將回呼 `nb_transport_bw` 的 `#10ns` 包在 `fork...join_none` 裡執行？
- **Before**: [0] 為了同時發送兩次相同的回應 | [1] 因為 `nb_transport_bw()` 是 `task` | [2*] 因為 `nb_transport_fw()` 規定為零耗時 `function`（不可直接寫 `#10ns`），需透過背景執行緒或事件排程在未來時間點觸發反向 `nb_transport_bw()` | [3] 否則 `END_REQ` 不會生效
- **After**: [0] 為了同時發送兩次相同的回應 | [1] 因為 `nb_transport_bw()` 是 `task` | [2*] 因為 `nb_transport_fw()` 規定為零耗時 `function` | [3] 否則 `END_REQ` 不會生效

### 465. `uvm-cv-93` Q1 (UVM)
- **Question**: 當使用 `` `uvm_blocking_put_imp_decl(_ch0) `` 宣告後綴 `_ch0` 後，在宿主元件中應該宣告的埠口型別名稱與必須實作的方法名稱分別為何？
- **Before**: [0*] 埠口型別：`uvm_blocking_put_imp_ch0 #(T, IMP)`；方法名稱：`task put_ch0(T t)` | [1] 埠口型別：`uvm_put_port_ch0 #(T)`；方法名稱：`function void write_ch0(T t)` | [2] 埠口型別：`uvm_blocking_put_imp_ch0 #(T)`；方法名稱：`task ch0_put(T t)` | [3] 埠口型別：`uvm_blocking_put_imp #(T, _ch0)`；方法名稱：`task put(T t)`
- **After**: [0*] 埠口型別：`uvm_blocking_put_imp_ch0 #(T, IMP)` | [1] 埠口型別：`uvm_put_port_ch0 #(T)`；方法名稱：`function void write_ch0(T t)` | [2] 埠口型別：`uvm_blocking_put_imp_ch0 #(T)`；方法名稱：`task ch0_put(T t)` | [3] 埠口型別：`uvm_blocking_put_imp #(T, _ch0)`；方法名稱：`task put(T t)`

### 466. `uvm-cv-93` Q3 (UVM)
- **Question**: 為什麼 `` `uvm_analysis_imp_decl(_rx) `` 必須寫在 `class` 定義的**外面**（例如 `package` 頂層作用域），而不能寫在 `class` 裡面？
- **Before**: [0] 因為寫在裡面會變慢 | [1] 其實寫在類別裡面也可以編譯 | [2*] 因為該巨集展開的是一個完整的頂層 `class uvm_analysis_imp_rx #(...) extends uvm_port_base ...; endclass` 類別定義，SystemVerilog 不支援在類別內部再巢狀定義新類別！ | [3] 因為 `uvm_component_utils` 會把它蓋掉
- **After**: [0] 因為寫在裡面會變慢 | [1] 其實寫在類別裡面也可以編譯 | [2*] 因為該巨集展開的是一個完整的頂層 `class uvm_analysis_imp_rx #(...) extends uvm_port_base ...; endclass` 類別定義 | [3] 因為 `uvm_component_utils` 會把它蓋掉

### 467. `uvm-cv-93` Q4 (UVM)
- **Question**: 當有 16 個完全相同的輸入通道需要匯聚到同一個 Router Scoreboard 時，使用 16 個 `` `uvm_analysis_imp_decl(_0)..(_15) `` 還是使用一個 `uvm_tlm_analysis_fifo #(pkt) rx_fifo[16]` 陣列更好？
- **Before**: [0] 兩者無法在 16 通道情境下使用 | [1] 手寫 16 個 `_decl` 與 16 個 `write_0`..`write_15` 較好 | [2] 只能改用 16 個獨立 Scoreboard | [3*] 使用 `uvm_tlm_analysis_fifo rx_fifo[16]` 陣列（搭配 `for` 迴圈建立與執行緒監看）遠更簡潔可擴展，且完全不污染全域命名空間！
- **After**: [0] 兩者無法在 16 通道情境下使用 | [1] 手寫 16 個 `_decl` 與 16 個 `write_0`..`write_15` 較好 | [2] 只能改用 16 個獨立 Scoreboard | [3*] 使用 `uvm_tlm_analysis_fifo rx_fifo[16]` 陣列遠更簡潔可擴展

### 468. `uvm-cv-93` Q5 (UVM)
- **Question**: 上游的 `bp_producer`（使用標準 `uvm_blocking_put_port #(bp_pkt)`）在連接到 `dual_put_sink.put_imp_0` 時，Producer 端的程式碼是否需要為了 `_ch0` 做任何修改？
- **Before**: [0*] 完全不需要！Producer 依然只需呼叫標準的 `m_put_port.put(pkt)`，`uvm_blocking_put_imp_ch0` 會在內部自動轉派給 `put_ch0(pkt)`！ | [1] 必須加上一個 Adapter 轉接 | [2] Producer 也必須使用 `` `uvm_blocking_put_port_decl(_ch0) `` | [3] Producer 必須改呼叫 `m_put_port.put_ch0(pkt)`
- **After**: [0*] 完全不需要，Producer 依然只需呼叫標準的 `m_put_port.put(pkt)` | [1] 必須加上一個 Adapter 轉接 | [2] Producer 也必須使用 `` `uvm_blocking_put_port_decl(_ch0) `` | [3] Producer 必須改呼叫 `m_put_port.put_ch0(pkt)`

### 469. `uvm-cv-94` Q1 (UVM)
- **Question**: 網路交換器模型須輪詢多個可能暫時無法接收封包的下游通道。使用 `uvm_nonblocking_put_port::try_put()` 取代對單一路徑呼叫會等待的 `blocking_put_port::put()`，可避免哪種調度問題？
- **Before**: [0] 省去了 `connect_phase` 連線 | [1] 消除了 `build_phase` 的執行時間 | [2*] 線頭阻塞（Head-of-Line Blocking）：當通道 0 壅塞滿載時，分發器不會卡死在通道 0，可立刻將封包導流到空閒的通道 1！ | [3] 讓 `bp_pkt` 不必再呼叫 `create()`
- **After**: [0] 省去了 `connect_phase` 連線 | [1] 消除了 `build_phase` 的執行時間 | [2*] 線頭阻塞：當通道 0 壅塞滿載時 | [3] 讓 `bp_pkt` 不必再呼叫 `create()`

### 470. `uvm-cv-94` Q2 (UVM)
- **Question**: 在呼叫 `ch0_port.try_put(p)` 回傳 `0`（失敗）後，封包物件 `p` 的所有權歸誰，Producer 下一步該怎麼做？
- **Before**: [0] `p` 已被 Consumer 銷毀，必須重新隨機化 | [1] UVM 會自動幫 Producer 重試到成功為止 | [2] `p` 已被存入全域 `uvm_tlm_fifo` | [3*] 所有權仍歸 Producer（Consumer 未收下該封包），Producer 應保留 `p` 並在下一拍重試或改送其他通道
- **After**: [0] `p` 已被 Consumer 銷毀，必須重新隨機化 | [1] UVM 會自動幫 Producer 重試到成功為止 | [2] `p` 已被存入全域 `uvm_tlm_fifo` | [3*] 所有權仍歸 Producer

### 471. `uvm-cv-94` Q3 (UVM)
- **Question**: 若想先用 `can_put()` 檢查再呼叫 `try_put(p)`，在單執行緒零延遲的兩行程式之間（`if (port.can_put()) void'(port.try_put(p));`），為什麼仍建議直接判斷 `if (port.try_put(p))`？
- **Before**: [0*] 直接判斷 `try_put(p)` 只需一次介面呼叫且具備原子性（檢驗並寫入一步到位），程式碼更精簡也避免多執行緒下檢查完與寫入之間狀態改變 | [1] 因為 `can_put()` 是耗時 `task` | [2] 因為 `can_put()` 永遠回傳 1 | [3] 因為 `try_put()` 會自動忽略 `can_put()`
- **After**: [0*] 直接判斷 `try_put(p)` 只需一次介面呼叫且具備原子性 | [1] 因為 `can_put()` 是耗時 `task` | [2] 因為 `can_put()` 永遠回傳 1 | [3] 因為 `try_put()` 會自動忽略 `can_put()`

### 472. `uvm-cv-94` Q4 (UVM)
- **Question**: 能否將一個 `uvm_nonblocking_put_port #(bp_pkt)` 連接到 `uvm_tlm_fifo #(bp_pkt)` 的 `put_export`？
- **Before**: [0] 不行，必須改連 `analysis_export` | [1*] 可以！因為 `uvm_tlm_fifo::put_export` 實作的是完整雙棲 `uvm_put_imp`（同時支援 Blocking `put` 與 Non-blocking `try_put`/`can_put`） | [2] 只有在 `size == 0` 時才可以 | [3] 不行，`uvm_tlm_fifo` 只支援 Blocking Put
- **After**: [0] 不行，必須改連 `analysis_export` | [1*] 可以，因為 `uvm_tlm_fifo::put_export` 實作的是完整雙棲 `uvm_put_imp` | [2] 只有在 `size == 0` 時才可以 | [3] 不行，`uvm_tlm_fifo` 只支援 Blocking Put

### 473. `uvm-cv-94` Q5 (UVM)
- **Question**: 如果將一個 `uvm_blocking_put_port` 錯誤地連接到只實作 `uvm_nonblocking_put_imp` 的元件上，會發生什麼事？
- **Before**: [0] 執行期會改呼叫 `try_put()` | [1] UVM 會自動模擬出阻塞行為 | [2*] 編譯或 Elaboration 階段會因介面不相容（缺少 `put()` 任務）而直接報錯失敗！ | [3] 只印出 `UVM_WARNING`
- **After**: [0] 執行期會改呼叫 `try_put()` | [1] UVM 會自動模擬出阻塞行為 | [2*] 編譯或 Elaboration 階段會因介面不相容而直接報錯失敗 | [3] 只印出 `UVM_WARNING`

### 474. `uvm-cv-95` Q1 (UVM)
- **Question**: 在 `wrap_consumer`（包含子元件 `m_sub_cons`）中，父容器的 `put_export` 與子元件的 `m_put_imp` 之間的 `.connect()` 方向何者正確？
- **Before**: [0*] `this.put_export.connect(m_sub_cons.m_put_imp);`（與 Port 相反：Export 轉發是「父連子」向內指到最終 Imp！） | [1] `m_sub_cons.m_put_imp.connect(this.put_export);` | [2] 父容器也必須宣告 `uvm_blocking_put_imp` | [3] 兩者都可以
- **After**: [0*] `this.put_export.connect(m_sub_cons.m_put_imp);` | [1] `m_sub_cons.m_put_imp.connect(this.put_export);` | [2] 父容器也必須宣告 `uvm_blocking_put_imp` | [3] 兩者都可以

### 475. `uvm-cv-95` Q2 (UVM)
- **Question**: 為什麼 `wrap_consumer` 在對外提供服務時，宣告的是 `uvm_blocking_put_export` 而不是 `uvm_blocking_put_imp`？
- **Before**: [0] 因為 `export` 比 `imp` 效能快一倍 | [1*] 因為實際撰寫 `task put()` 的是子元件 `m_sub_cons` 而非 `wrap_consumer` 本身；Export 專責把外來的呼叫無縫轉派給內部子元件的 Export 或 Imp | [2] 因為 `uvm_env` 底下不能使用 `imp` | [3] 因為 `imp` 只能用於 `uvm_analysis_port`
- **After**: [0] 因為 `export` 比 `imp` 效能快一倍 | [1*] 因為實際撰寫 `task put()` 的是子元件 `m_sub_cons` 而非 `wrap_consumer` 本身 | [2] 因為 `uvm_env` 底下不能使用 `imp` | [3] 因為 `imp` 只能用於 `uvm_analysis_port`

### 476. `uvm-cv-95` Q3 (UVM)
- **Question**: 如果在 `wrap_consumer` 中忘了連接 `this.put_export.connect(m_sub_cons.m_put_imp);`（讓 `put_export` 懸空未接到任何 Imp），Elaboration 階段會發生什麼事？
- **Before**: [0] UVM 會自動在 `wrap_consumer` 裡建立一個空的 `put()` | [1] 只有在 `run_phase` 結束時才會警告 | [2*] UVM 報 `UVM_ERROR`（`Connection Error: export has 0 connections`），指出該 Export 未解析到任何實際 Imp 實作端 | [3] 呼叫 `put()` 時自動略過不做任何事
- **After**: [0] UVM 會自動在 `wrap_consumer` 裡建立一個空的 `put()` | [1] 只有在 `run_phase` 結束時才會警告 | [2*] UVM 報 `UVM_ERROR` | [3] 呼叫 `put()` 時自動略過不做任何事

### 477. `uvm-cv-95` Q4 (UVM)
- **Question**: 以下哪一種跨端點 `.connect()` 連線組合在 UVM TLM 中是 **非法** 的？
- **Before**: [0] 父 `Export` -> 子 `Imp` | [1] 子 `Port` -> 父 `Port` | [2] 父 `Port` -> 對方 `Export` | [3*] 子 `Imp` -> 父 `Export`（企圖由 Imp 主動呼叫 `.connect()`）
- **After**: [0] 父 `Export` -> 子 `Imp` | [1] 子 `Port` -> 父 `Port` | [2] 父 `Port` -> 對方 `Export` | [3*] 子 `Imp` -> 父 `Export`

### 478. `uvm-cv-95` Q5 (UVM)
- **Question**: 如果 `pei_env` 的 `m_wcons` 裡面有兩層封裝（`top_cons -> mid_cons -> leaf_cons`），中間層 `mid_cons` 應該宣告什麼埠口以及如何接線？
- **Before**: [0*] 宣告 `uvm_blocking_put_export`；`top_cons.export.connect(mid_cons.export)`，再由 `mid_cons.export.connect(leaf_cons.imp)` | [1] 宣告 `uvm_blocking_put_imp` | [2] UVM 最多只支援一層 Export 轉發 | [3] 宣告 `uvm_blocking_put_port`
- **After**: [0*] 宣告 `uvm_blocking_put_export` | [1] 宣告 `uvm_blocking_put_imp` | [2] UVM 最多只支援一層 Export 轉發 | [3] 宣告 `uvm_blocking_put_port`

### 479. `uvm-cv-96` Q2 (UVM)
- **Question**: 當 `nb_get_port.try_get(p)` 回傳 `0`（佇列為空）時，呼叫端絕對不可做什麼事？
- **Before**: [0] 遞增 `idle_cycles` 計數器 | [1] 去輪詢其他通道 | [2] 等待 `#5ns` 後再重試 | [3*] 不檢查回傳值就直接去存取 `p.addr` 或 `p.data`（因為失敗時 `p` 可能是 `null` 或上次殘留的舊物件！）
- **After**: [0] 遞增 `idle_cycles` 計數器 | [1] 去輪詢其他通道 | [2] 等待 `#5ns` 後再重試 | [3*] 不檢查回傳值就直接去存取 `p.addr` 或 `p.data`

### 480. `uvm-cv-96` Q3 (UVM)
- **Question**: 在 `nb_get_consumer` 中，我們希望每個時脈週期沒抓到交易時驅動 IDLE 拍（或統計空閒週期），這跟 `uvm_driver` 的哪個內建 `seq_item_port` 方法具有異曲同工之妙？
- **Before**: [0*] `seq_item_port.try_next_item(req)`（沒交易時立刻回傳 `req == null`，不阻塞 Driver 執行緒） | [1] `seq_item_port.put_response(rsp)` | [2] `seq_item_port.get_next_item(req)` | [3] `seq_item_port.item_done()`
- **After**: [0*] `seq_item_port.try_next_item(req)` | [1] `seq_item_port.put_response(rsp)` | [2] `seq_item_port.get_next_item(req)` | [3] `seq_item_port.item_done()`

### 481. `uvm-cv-96` Q4 (UVM)
- **Question**: 若想讓一個監看型仲裁器同時監聽 4 個 `uvm_tlm_fifo`，以 Round-Robin 方式輪流檢查哪個 FIFO 有資料就抓一筆（不可死等在某個空的 FIFO 上），應如何實作？
- **Before**: [0] 把 4 個 FIFO 合併成 1 個 `uvm_analysis_port` | [1*] 使用 `uvm_nonblocking_get_port` 依序對 4 個 FIFO 的 `get_export` 呼叫 `try_get(p)`，有資料就處理，四個皆空才等下個時脈 | [2] 使用 `uvm_barrier` 同步 4 個 FIFO | [3] 依序對 4 個 FIFO 呼叫阻塞式 `get(p)`
- **After**: [0] 把 4 個 FIFO 合併成 1 個 `uvm_analysis_port` | [1*] 使用 `uvm_nonblocking_get_port` 依序對 4 個 FIFO 的 `get_export` 呼叫 `try_get(p)`，有資料就處理 | [2] 使用 `uvm_barrier` 同步 4 個 FIFO | [3] 依序對 4 個 FIFO 呼叫阻塞式 `get(p)`

### 482. `uvm-cv-96` Q5 (UVM)
- **Question**: 若 `nb_get_producer` 與 `nb_get_consumer` 透過 `m_cons.nb_get_port.connect(m_prod.nb_get_imp)` 連線，在 `nb_get_consumer::run_phase` 執行完畢（收到 3 筆）並 `drop_objection(this)` 時，`nb_get_producer::run_phase` 需要另外舉起 Objection 嗎？
- **Before**: [0] Non-blocking TLM 不需要 Objection | [1] 必須兩個都舉起 Objection 才能連線 | [2*] 不需要，因為 Consumer 明確掌握「已收滿 3 筆」的完成條件並管理 Objection，收滿後降下 Objection 即可讓整個模擬乾淨結束 | [3] 只要 `nb_get_producer` 舉起 Objection 就夠了，Consumer 不用舉
- **After**: [0] Non-blocking TLM 不需要 Objection | [1] 必須兩個都舉起 Objection 才能連線 | [2*] 不需要，因為 Consumer 明確掌握「已收滿 3 筆」的完成條件並管理 Objection | [3] 只要 `nb_get_producer` 舉起 Objection 就夠了，Consumer 不用舉

### 483. `uvm-cv-108` Q1 (UVM)
- **Question**: 導入 UVM RAL（暫存器抽象層）取代在 Sequence 裡硬寫死 `paddr == 32'h4000_0014; pwdata == (1 << 5);` 的最核心架構優勢為何？
- **Before**: [0] 可以不用寫 `uvm_driver` 與 `uvm_monitor` | [1] 能把 RTL 暫存器面積縮小一半 | [2*] 位址與匯流排協議完全解耦：當 SoC 整合更改模組基底位址或把控制介面從 APB 換成 AXI-Lite 時，數百支使用 RAL 語意名稱的測試序列幾乎一字不改即可直接沿用！ | [3] 讓模擬器不再需要時脈訊號
- **After**: [0] 可以不用寫 `uvm_driver` 與 `uvm_monitor` | [1] 能把 RTL 暫存器面積縮小一半 | [2*] 位址與匯流排協議完全解耦：當 SoC 整合更改模組基底位址或把控制介面從 APB 換成 AXI-Lite 時 | [3] 讓模擬器不再需要時脈訊號

### 484. `uvm-cv-108` Q2 (UVM)
- **Question**: 在大型晶片專案中，包含數千個暫存器的 UVM RAL 模型（`uvm_reg_block` / `uvm_reg` / `uvm_reg_field` 程式碼）通常是如何產出的？
- **Before**: [0] 從波形檔（FSDB）自動轉換 | [1] 由模擬器在 `run_phase` 自動反推生成 | [2] 全靠驗證工程師手工一行一行敲出 5 萬行程式碼 | [3*] 由單一標準規格檔（如 **IP-XACT XML / SystemRDL / Excel CSV**）透過自動化腳本或 EDA 產生器同步產出 RTL 暫存器檔、C 語言標頭檔與 UVM RAL 程式碼，確保軟硬體與驗證 100% 單一真相來源！
- **After**: [0] 從波形檔（FSDB）自動轉換 | [1] 由模擬器在 `run_phase` 自動反推生成 | [2] 全靠驗證工程師手工一行一行敲出 5 萬行程式碼 | [3*] 由單一標準規格檔透過自動化腳本或 EDA 產生器同步產出 RTL 暫存器檔、C 語言標頭檔與 UVM RAL 程式碼

### 485. `uvm-cv-108` Q3 (UVM)
- **Question**: RAL 除了提供便利的讀寫抽象外，本身還內建了哪兩項極具價值的自動化驗證能力？
- **Before**: [0*] 內建「鏡像值預測比對（Mirroring & Checking）」與「開箱即用的暫存器驗證序列（`hw_reset` / `bit_bash` / `access`）及暫存器位址/位元覆蓋率」 | [1] 自動產生波形檢視器腳本 | [2] 自動幫 RTL 做靜態時序分析（STA）與佈局繞線（P&R） | [3] 自動合成 Verilog 閘級網表
- **After**: [0*] 內建「鏡像值預測比對」與「開箱即用的暫存器驗證序列及暫存器位址/位元覆蓋率」 | [1] 自動產生波形檢視器腳本 | [2] 自動幫 RTL 做靜態時序分析（STA）與佈局繞線（P&R） | [3] 自動合成 Verilog 閘級網表

### 486. `uvm-cv-108` Q4 (UVM)
- **Question**: 關於 RAL 模型在區塊級（IP-level）與晶片級（SoC-level）的垂直複用方式，下列敘述何者正確？
- **Before**: [0] 只有 Backdoor 路徑可以在 SoC 級重用 | [1*] IP 的 `uvm_reg_block` 可透過 `soc_map.add_submap(ip_blk.default_map, offset)` 直接嵌入 SoC 頂層 RAL，所有 IP 級的暫存器測試序列皆可直接在 SoC 級重跑！ | [2] IP 級 RAL 無法轉換成 SoC 位址 | [3] SoC 級必須全部重寫全新的平面暫存器模型，無法重用 IP 的 `uvm_reg_block`
- **After**: [0] 只有 Backdoor 路徑可以在 SoC 級重用 | [1*] IP 的 `uvm_reg_block` 可透過 `soc_map.add_submap(ip_blk.default_map, offset)` 直接嵌入 SoC 頂層 RAL | [2] IP 級 RAL 無法轉換成 SoC 位址 | [3] SoC 級必須全部重寫全新的平面暫存器模型，無法重用 IP 的 `uvm_reg_block`

### 487. `uvm-cv-108` Q5 (UVM)
- **Question**: 某 RAL sequence 呼叫 `reg_model.control.update(status)`，接著呼叫 `reg_model.status.read(status, rdata)`。為何每次操作後都應檢查回傳的 `status`？
- **Before**: [0] `status` 儲存的是讀回的 32-bit 資料 | [1] 不檢查 `status` 會導致編譯錯誤 | [2*] 確認底層匯流排是否回報傳輸異常（`UVM_NOT_OK`，例如存取受保護區域觸發 APB `pslverr` 或 AXI `SLVERR`），避免忽略匯流排錯誤回應！ | [3] 只有在 Backdoor 存取時 `status` 才有意義
- **After**: [0] `status` 儲存的是讀回的 32-bit 資料 | [1] 不檢查 `status` 會導致編譯錯誤 | [2*] 確認底層匯流排是否回報傳輸異常，避免忽略匯流排錯誤回應 | [3] 只有在 Backdoor 存取時 `status` 才有意義

### 488. `uvm-cv-109` Q1 (UVM)
- **Question**: 在 RAL 類別家族中，`uvm_reg_file` 與 `uvm_reg_block` 最主要的設計定位差異為何？
- **Before**: [0*] `uvm_reg_file` 只是單純的邏輯分組容器（本身**沒有**獨立的 `uvm_reg_map`，直接隸屬於父 `uvm_reg_block` 的 Map）；`uvm_reg_block` 則擁有自己的 `uvm_reg_map` 並可作為獨立 IP 子區塊複用 | [1] `uvm_reg_file` 繼承自 `uvm_component` | [2] 兩者完全相同，可以任意互換 | [3] `uvm_reg_file` 只能存放記憶體，不能放暫存器
- **After**: [0*] `uvm_reg_file` 只是單純的邏輯分組容器 | [1] `uvm_reg_file` 繼承自 `uvm_component` | [2] 兩者完全相同，可以任意互換 | [3] `uvm_reg_file` 只能存放記憶體，不能放暫存器

### 489. `uvm-cv-109` Q2 (UVM)
- **Question**: 若想啟用 RAL 暫存器模型內建的覆蓋率模型（如 `UVM_CVR_ADDR_MAP` 位址映射覆蓋率或 `UVM_CVR_FIELD_VALS` 欄位數值覆蓋率），必須完成哪兩個步驟？
- **Before**: [0] 只能在 Backdoor 模式下收集 RAL 覆蓋率 | [1*] 1. 在建構 `reg_model` 前呼叫 `uvm_reg::include_coverage("*", UVM_CVR_ALL);`（告知建立內建 Covergroup）；2. 建立後呼叫 `reg_model.set_coverage(UVM_CVR_ALL);` 開啟取樣！ | [2] 只需要呼叫 `lock_model()` 就會自動啟用並取樣全部覆蓋率 | [3] 必須把 `uvm_reg_block` 繼承自 `uvm_subscriber`
- **After**: [0] 只能在 Backdoor 模式下收集 RAL 覆蓋率 | [1*] 1. 在建構 `reg_model` 前呼叫 `uvm_reg::include_coverage("*", UVM_CVR_ALL);` | [2] 只需要呼叫 `lock_model()` 就會自動啟用並取樣全部覆蓋率 | [3] 必須把 `uvm_reg_block` 繼承自 `uvm_subscriber`

### 490. `uvm-cv-109` Q3 (UVM)
- **Question**: 在 `uvm_reg::new(name, n_bits, has_coverage)` 中，第二個參數 `n_bits` 與 `uvm_reg_map` 的 `n_bytes` 之間有何關係？
- **Before**: [0] 兩者必須永遠完全相等，否則無法編譯 | [1] `n_bits` 代表暫存器個數 | [2*] `n_bits` 是該暫存器本身的位元寬度（如 16、32、64 bits）；`n_bytes` 是匯流排資料寬度（如 4 bytes = 32 bits）。當 `n_bits > n_bytes * 8` 時，RAL 會自動拆分成多筆連續匯流排傳輸！ | [3] `n_bits` 必須大於 `n_bytes`
- **After**: [0] 兩者必須永遠完全相等，否則無法編譯 | [1] `n_bits` 代表暫存器個數 | [2*] `n_bits` 是該暫存器本身的位元寬度 | [3] `n_bits` 必須大於 `n_bytes`

### 491. `uvm-cv-109` Q4 (UVM)
- **Question**: 若一個暫存器類別內想查詢該暫存器底下所有的 `uvm_reg_field` 清單（例如撰寫客製自動化遍歷腳本），應呼叫哪個標準 API？
- **Before**: [0] `uvm_top.find_all("*", fields_q)` | [1] `my_reg.get_children(fields_q)` | [2] `my_reg.print_topology()` | [3*] `my_reg.get_fields(fields_q)`（同理 `reg_block.get_registers(regs_q)` 可取得整個區塊所有暫存器！）
- **After**: [0] `uvm_top.find_all("*", fields_q)` | [1] `my_reg.get_children(fields_q)` | [2] `my_reg.print_topology()` | [3*] `my_reg.get_fields(fields_q)`

### 492. `uvm-cv-109` Q5 (UVM)
- **Question**: 對於 `uvm_reg_vreg`（Virtual Register）與 `uvm_mem` 的關係，下列敘述何者正確？
- **Before**: [0*] `uvm_reg_vreg` 是疊加映射在 `uvm_mem` 記憶體空間上的「虛擬結構化暫存器陣列」（例如存放在片上 SRAM 內的 DMA Descriptor Table 結構），讓你用欄位名稱存取記憶體中的結構體！ | [1] `uvm_reg_vreg` 是沒有位址的暫存器 | [2] `uvm_reg_vreg` 只能在 Virtual Sequence 中使用 | [3] `uvm_reg_vreg` 用來取代 `virtual_sequencer`
- **After**: [0*] `uvm_reg_vreg` 是疊加映射在 `uvm_mem` 記憶體空間上的「虛擬結構化暫存器陣列」 | [1] `uvm_reg_vreg` 是沒有位址的暫存器 | [2] `uvm_reg_vreg` 只能在 Virtual Sequence 中使用 | [3] `uvm_reg_vreg` 用來取代 `virtual_sequencer`

### 493. `uvm-cv-110` Q1 (UVM)
- **Question**: 在 `reusable_reg_env::build_phase` 中，先執行 `if (!uvm_config_db#(dma_reg_block)::get(...))` 才自行建立並 `lock_model()`，這個防呆設計是為了支援什麼進階需求？
- **Before**: [0] 因為 `uvm_reg_block` 必須透過 `uvm_config_db` 才能執行 `reset()` | [1] 為了省去 `m_adapter` 的建立 | [2] 讓 `m_ral_model` 可以在 `run_phase` 重複建立 | [3*] 當此 `reg_env` 被整併到全晶片 `soc_env` 時，上層可直接從頂層 `soc_reg_block` 取出子區塊句柄 `soc_ral.dma_blk` 傳入共用，避免產生兩份不同步的暫存器模型！
- **After**: [0] 因為 `uvm_reg_block` 必須透過 `uvm_config_db` 才能執行 `reset()` | [1] 為了省去 `m_adapter` 的建立 | [2] 讓 `m_ral_model` 可以在 `run_phase` 重複建立 | [3*] 當此 `reg_env` 被整併到全晶片 `soc_env` 時

### 494. `uvm-cv-110` Q2 (UVM)
- **Question**: 在 `reusable_reg_env` 中，為什麼 `m_predictor` 呼叫 `type_id::create("m_predictor", this)` 帶了兩個參數（含 `this`），而 `m_adapter` 與 `m_ral_model` 卻只帶了一個名稱參數？
- **Before**: [0*] 因為 `uvm_reg_predictor` 繼承自 `uvm_component`（建構子需 `parent`），而 `uvm_reg_adapter` 與 `uvm_reg_block` 繼承自 `uvm_object`（無 `parent` 參數） | [1] 這只是個人習慣，三個都可以傳 `this` | [2] 因為 `m_adapter` 不能在 `build_phase` 建立 | [3] 因為 `m_predictor` 不是 `uvm_object` 的子類別
- **After**: [0*] 因為 `uvm_reg_predictor` 繼承自 `uvm_component` | [1] 這只是個人習慣，三個都可以傳 `this` | [2] 因為 `m_adapter` 不能在 `build_phase` 建立 | [3] 因為 `m_predictor` 不是 `uvm_object` 的子類別

### 495. `uvm-cv-110` Q3 (UVM)
- **Question**: 如果在建構 `m_ral_model` 時忘記呼叫 `m_ral_model.lock_model();`，在 `connect_phase` 執行 `m_ral_model.apb_map.set_sequencer(...)` 或於 `run_phase` 執行 `write()` 時會如何？
- **Before**: [0] UVM 會自動幫忙呼叫 `lock_model()` | [1*] 會報錯（如 `Model must be locked before...` / 位址映射表尚未完成建立），導致所有暫存器讀寫與 Predictor 查找失效！ | [2] 會把所有暫存器位址設成 0 | [3] 只會影響 Backdoor 存取
- **After**: [0] UVM 會自動幫忙呼叫 `lock_model()` | [1*] 會報錯，導致所有暫存器讀寫與 Predictor 查找失效 | [2] 會把所有暫存器位址設成 0 | [3] 只會影響 Backdoor 存取

### 496. `uvm-cv-110` Q4 (UVM)
- **Question**: 當一個 `reg_env` 需要同時支援「主動前門存取（Active）」與「系統級純監看鏡像更新（Passive）」時，下列哪個連線只在 Active 模式下需要，哪個連線在兩種模式下都必須接？
- **Before**: [0] 兩者都只在 Passive 模式需要 | [1] 兩者都只在 Active 模式需要 | [2*] `map.set_sequencer(sqr, adapter)` 僅在 Active 模式需要；`mon.ap.connect(predictor.bus_in)` 在 Active 與 Passive 兩種模式下都必須接！ | [3] `set_sequencer` 在 Passive 模式也必須接上 `null` Driver
- **After**: [0] 兩者都只在 Passive 模式需要 | [1] 兩者都只在 Active 模式需要 | [2*] `map.set_sequencer(sqr, adapter)` 僅在 Active 模式需要 | [3] `set_sequencer` 在 Passive 模式也必須接上 `null` Driver

### 497. `uvm-cv-110` Q5 (UVM)
- **Question**: 在大型驗證環境中，Scoreboard 拿到 `ral_model` 句柄後，最常用來做什麼用途？
- **Before**: [0] 在 Scoreboard 裡直接用 `ral_model.write()` 驅動匯流排 | [1] 用來取代 `uvm_tlm_analysis_fifo` | [2] 在 Scoreboard 裡呼叫 `ral_model.build()` | [3*] 呼叫 `ral_model.ctrl_reg.mode.get_mirrored_value()` 直接即時查詢 DUT 目前的設定模式（如加密金鑰長度、DMA Burst 大小），作為 Reference Model 計算預期輸出的依據！
- **After**: [0] 在 Scoreboard 裡直接用 `ral_model.write()` 驅動匯流排 | [1] 用來取代 `uvm_tlm_analysis_fifo` | [2] 在 Scoreboard 裡呼叫 `ral_model.build()` | [3*] 呼叫 `ral_model.ctrl_reg.mode.get_mirrored_value()` 直接即時查詢 DUT 目前的設定模式

### 498. `uvm-cv-111` Q1 (UVM)
- **Question**: 如果在 `top_ral_connect_env::connect_phase` 中忘了寫 `m_reg_env.m_ral_model.apb_map.set_sequencer(m_apb_agt.m_sqr, m_reg_env.m_adapter);`，當 Test 呼叫 `reg.write(status, 32'h1)` 走 Frontdoor 時會發生什麼錯誤？
- **Before**: [0] 靜默成功回傳 `UVM_IS_OK` | [1] 自動改走 Backdoor | [2] 模擬器會自動掃描環境找到 `m_apb_agt.m_sqr` | [3*] 觸發 `UVM_ERROR`（`RegModel: Register map has no sequencer` / `Adapter not set`），無法把暫存器操作送到匯流排！
- **After**: [0] 靜默成功回傳 `UVM_IS_OK` | [1] 自動改走 Backdoor | [2] 模擬器會自動掃描環境找到 `m_apb_agt.m_sqr` | [3*] 觸發 `UVM_ERROR`，無法把暫存器操作送到匯流排

### 499. `uvm-cv-111` Q3 (UVM)
- **Question**: 當一個 `uvm_reg_block` 同時擁有兩張位址表（`apb_map` 與 `axi_map`），在 `top_env::connect_phase` 接線時應如何配置 Predictor 與 Adapter？
- **Before**: [0] 兩張 Map 可以共用同一個 `apb_reg_adapter` | [1*] 為每條匯流排各自建立對應協議的 Adapter 與 Predictor（`apb_adapter` + `apb_predictor` 接 `apb_map`；`axi_adapter` + `axi_predictor` 接 `axi_map`），兩條匯流排上的任何存取都會同步更新同一顆暫存器的共享鏡像！ | [2] 兩張 Map 只能選一張連接，另一張強制用 Backdoor | [3] 只需對 `default_map` 呼叫一次 `set_sequencer`
- **After**: [0] 兩張 Map 可以共用同一個 `apb_reg_adapter` | [1*] 為每條匯流排各自建立對應協議的 Adapter 與 Predictor | [2] 兩張 Map 只能選一張連接，另一張強制用 Backdoor | [3] 只需對 `default_map` 呼叫一次 `set_sequencer`

### 500. `uvm-cv-111` Q4 (UVM)
- **Question**: 如果 `top_ral_connect_env` 裡面 `m_apb_agt.ap.connect(m_reg_env.m_predictor.bus_in)` 忘記接線（且 `set_auto_predict(0)`），執行 `reg.write(status, 32'h55)` 之後再呼叫 `reg.get_mirrored_value()` 會得到什麼結果？
- **Before**: [0] 會觸發 `UVM_FATAL` | [1] 編譯階段就會報錯 | [2*] 會依然停留在舊的重置值（如 `32'h0`）！因為 Auto Predict 已關且 Predictor 根本沒收到任何 Monitor 交易，導致鏡像值完全沒更新！ | [3] 會得到 `32'h55`
- **After**: [0] 會觸發 `UVM_FATAL` | [1] 編譯階段就會報錯 | [2*] 會依然停留在舊的重置值 | [3] 會得到 `32'h55`

### 501. `uvm-cv-111` Q5 (UVM)
- **Question**: 在 `top_env` 裡接好 `m_apb_agt` 與 `m_reg_env` 後，若 `apb_reg_adapter` 內部有狀態成員（一般建議無狀態 Stateless）被同時分享給 `apb_map.set_sequencer(..., m_adapter)` 與 `m_predictor.adapter = m_adapter;`，這樣共用同一個 Adapter 實例是否安全？
- **Before**: [0] UVM 嚴禁共用同一個 Adapter 實例，會報 `UVM_FATAL` | [1] 共用會讓 `reg2bus` 與 `bus2reg` 互換 | [2] 只有 `uvm_reg_frontdoor` 可以共用 | [3*] 只要 Adapter 維持純轉換函式（Stateless，不在類別成員留存暫存狀態），共用單一實例完全安全且節省物件開銷；若有客製狀態則應分別建立兩個實例
- **After**: [0] UVM 嚴禁共用同一個 Adapter 實例，會報 `UVM_FATAL` | [1] 共用會讓 `reg2bus` 與 `bus2reg` 互換 | [2] 只有 `uvm_reg_frontdoor` 可以共用 | [3*] 只要 Adapter 維持純轉換函式，共用單一實例完全安全且節省物件開銷

### 502. `uvm-cv-112` Q1 (UVM)
- **Question**: 當某個 RTL 暫存器硬體實作了特殊位元轉換（例如帶 ECC 編碼、位元反相或無法以簡單靜態路徑切片表達）時，應繼承哪個 RAL 類別來接管其後門讀寫？
- **Before**: [0] 繼承 `uvm_reg_predictor` | [1] 無法自訂後門邏輯 | [2] 繼承 `uvm_reg_adapter` | [3*] 繼承 `uvm_reg_backdoor` 覆寫 `read()` / `write()`，並透過 `my_reg.set_backdoor(my_bd)` 掛載
- **After**: [0] 繼承 `uvm_reg_predictor` | [1] 無法自訂後門邏輯 | [2] 繼承 `uvm_reg_adapter` | [3*] 繼承 `uvm_reg_backdoor` 覆寫 `read()` / `write()`

### 503. `uvm-cv-112` Q2 (UVM)
- **Question**: 在執行 `reg.write(status, val, UVM_BACKDOOR)` 後，該次寫入會不會觸發 APB Monitor 與 Explicit `uvm_reg_predictor`？鏡像值又會不會更新？
- **Before**: [0*] 不會經過匯流排因此 Monitor 看不到，但 RAL 會在 Backdoor 操作成功後**自動更新**該暫存器的 Mirrored Value（即使 `auto_predict == 0` 亦同）！ | [1] 會把 `auto_predict` 強制改成 1 | [2] 不會更新 Mirrored Value，必須手動呼叫 `predict()` | [3] 會透過 APB Monitor 廣播一筆假交易
- **After**: [0*] 不會經過匯流排因此 Monitor 看不到 | [1] 會把 `auto_predict` 強制改成 1 | [2] 不會更新 Mirrored Value，必須手動呼叫 `predict()` | [3] 會透過 APB Monitor 廣播一筆假交易

### 504. `uvm-cv-112` Q3 (UVM)
- **Question**: 在大型 SoC 模擬中，若需要在模擬一開始將 512KB 的片上 SRAM（`uvm_mem`）初始化填入測試影像資料，為什麼幾乎一律選擇 `UVM_BACKDOOR`（或 `$readmemh`）而非 `UVM_FRONTDOOR`？
- **Before**: [0] 因為 `uvm_mem` 不支援 `UVM_FRONTDOOR` | [1*] 透過 Frontdoor 走 APB/AXI 逐筆搬運 512KB 可能耗費數百萬個時脈週期（模擬跑上數小時）；用 Backdoor 在 **0ns** 瞬間灌完可省下大量無謂的準備時間！ | [2] 因為 Backdoor 可以驗證匯流排時序 | [3] 因為 Frontdoor 會破壞記憶體內容
- **After**: [0] 因為 `uvm_mem` 不支援 `UVM_FRONTDOOR` | [1*] 透過 Frontdoor 走 APB/AXI 逐筆搬運 512KB 可能耗費數百萬個時脈週期 | [2] 因為 Backdoor 可以驗證匯流排時序 | [3] 因為 Frontdoor 會破壞記憶體內容

### 505. `uvm-cv-112` Q4 (UVM)
- **Question**: 使用 `reg.get_full_hdl_path(paths, "RTL")` 可以在除錯時獲得什麼資訊？
- **Before**: [0] 印出該暫存器的重置值 | [1] 印出該暫存器的 APB 位址 | [2*] 印出從頂層 `uvm_reg_block` 一路拼接到該暫存器切片的完整 RTL 階層路徑字串清單（如 `"tb_top.u_dut.u_dma.ctrl_q"`），一眼就能檢查哪一層路徑拼錯字！ | [3] 印出 `uvm_test_top` 的元件樹
- **After**: [0] 印出該暫存器的重置值 | [1] 印出該暫存器的 APB 位址 | [2*] 印出從頂層 `uvm_reg_block` 一路拼接到該暫存器切片的完整 RTL 階層路徑字串清單 | [3] 印出 `uvm_test_top` 的元件樹

### 506. `uvm-cv-112` Q5 (UVM)
- **Question**: 若使用 `uvm_reg_backdoor` 的 `read_func` 與 `write` 時，執行 Backdoor `poke()` 後發現波形中該 RTL 暫存器的值「只在當前瞬間變了一下，下個時脈正緣又被 RTL 組合邏輯蓋回舊值」，可能原因為何？
- **Before**: [0] 因為 `poke()` 預設只維持 1ns | [1] 因為沒有連接 `uvm_reg_predictor` | [2] 因為忘記呼叫 `lock_model()` | [3*] `add_hdl_path_slice` 誤指到了一個組合邏輯 `wire`（或輸出 port）而非真正存值的 Flip-Flop `reg` 節點！`uvm_hdl_deposit` 只做一次賦值，下拍就會被驅動源蓋回
- **After**: [0] 因為 `poke()` 預設只維持 1ns | [1] 因為沒有連接 `uvm_reg_predictor` | [2] 因為忘記呼叫 `lock_model()` | [3*] `add_hdl_path_slice` 誤指到了一個組合邏輯 `wire`而非真正存值的 Flip-Flop `reg` 節點

### 507. `uvm-cv-113` Q1 (UVM)
- **Question**: 紅綠燈控制器的 `stat.state` 欄位（bits `[13:12]`）由硬體計時器自動改變，軟體只可讀取。它在 `uvm_reg_field::configure()` 中的 `access` 與 `volatile` 應如何設定？
- **Before**: [0] `access = "W1C"`, `volatile = 0` | [1] `access = "RW"`, `volatile = 0` | [2] `access = "WO"`, `volatile = 0` | [3*] `access = "RO"`, `volatile = 1`（唯讀且硬體會自主變動）
- **After**: [0] `access = "W1C"`, `volatile = 0` | [1] `access = "RW"`, `volatile = 0` | [2] `access = "WO"`, `volatile = 0` | [3*] `access = "RO"`, `volatile = 1`

### 508. `uvm-cv-113` Q3 (UVM)
- **Question**: 在 `traffic` DUT 的 APB 介面驗證中，若想同時驗證「寫入 `ctl` 後軟體讀回正常」以及「硬體 `ctl_reg` 節點值確實同步更新」，應搭配哪兩個 RAL 方法？
- **Before**: [0] 只呼叫 `ctl.predict(val)` | [1*] 先 `ctl.write(status, val, UVM_FRONTDOOR)`，接著 `ctl.mirror(status, UVM_CHECK, UVM_BACKDOOR)`（或 `ctl.peek()`）做前後門交叉驗真！ | [2] 連續呼叫兩次 `ctl.set(val)` | [3] 只呼叫 `ctl.reset()`
- **After**: [0] 只呼叫 `ctl.predict(val)` | [1*] 先 `ctl.write(status, val, UVM_FRONTDOOR)` | [2] 連續呼叫兩次 `ctl.set(val)` | [3] 只呼叫 `ctl.reset()`

### 509. `uvm-cv-113` Q4 (UVM)
- **Question**: 如果 `traffic` 控制器在 `stat` 暫存器位址 `0x0C` 之外還有未映射保留位址 `0x10`，當 APB 測試刻意存取 `0x10` 驗證 DUT 是否會回報 `pslverr = 1` 時，這類「未映射非法位址測試」通常應透過哪種方式發送？
- **Before**: [0] 呼叫 `ral_block_traffic.write_invalid(32'h10)` | [1] 只能用 Backdoor 測非法位址 | [2*] 直接用一般 APB Sequence（`apb_write_seq`）發送指定非法位址 `32'h10`，因為 RAL 模型中沒有 `0x10` 這個 `uvm_reg` 物件！ | [3] 把 `0x10` 加進 `apb_map` 當成正常暫存器
- **After**: [0] 呼叫 `ral_block_traffic.write_invalid(32'h10)` | [1] 只能用 Backdoor 測非法位址 | [2*] 直接用一般 APB Sequence發送指定非法位址 `32'h10` | [3] 把 `0x10` 加進 `apb_map` 當成正常暫存器

### 510. `uvm-cv-113` Q5 (UVM)
- **Question**: 在 `ral_cfg_ctl::build()` 中，`mod_en` 位於 bit 0、`bl_yellow` 位於 bit 1、`bl_red` 位於 bit 2、`profile` 位於 bit 3，而 `[31:4]` 未定義為保留位（Reserved）。寫入 `ctl.write(status, 32'hFFFF_FFFF)` 後，RAL 對 `[31:4]` 保留位會如何處理？
- **Before**: [0] 編譯階段會要求填滿 32 個位元否則報錯 | [1] RAL 會自動把 `[31:4]` 變成 `RW` 欄位 | [2] 會觸發 `UVM_FATAL` | [3*] 未定義 Field 的保留位元在 RAL 中預設被視為不檢查／讀回 0，確保不會因為寫入隨機資料到未實作保留位而誤報失配
- **After**: [0] 編譯階段會要求填滿 32 個位元否則報錯 | [1] RAL 會自動把 `[31:4]` 變成 `RW` 欄位 | [2] 會觸發 `UVM_FATAL` | [3*] 未定義 Field 的保留位元在 RAL 中預設被視為不檢查／讀回 0

### 511. `uvm-cv-105` Q1 (UVM)
- **Question**: 在 `uvm_callbacks#(T, CB)::add(obj, cb, ordering)` 中，第三個選填參數 `ordering` 提供哪兩種枚舉值來控制多組 Callback 的執行先後順序？
- **Before**: [0*] `UVM_APPEND`（預設，排在最後執行）與 `UVM_PREPEND`（插在最前面優先執行） | [1] `UVM_HIGH` 與 `UVM_LOW` | [2] `UVM_TOP_DOWN` 與 `UVM_BOTTOM_UP` | [3] `UVM_FIFO` 與 `UVM_LIFO`
- **After**: [0*] `UVM_APPEND`與 `UVM_PREPEND` | [1] `UVM_HIGH` 與 `UVM_LOW` | [2] `UVM_TOP_DOWN` 與 `UVM_BOTTOM_UP` | [3] `UVM_FIFO` 與 `UVM_LIFO`

### 512. `uvm-cv-105` Q2 (UVM)
- **Question**: 呼叫 `m_inv_cb.callback_mode(0)` 與呼叫 `uvm_callbacks#(T, CB)::delete(m_proc, m_inv_cb)` 兩者最大的實用差異為何？
- **Before**: [0] 兩者完全相同 | [1*] `callback_mode(0)` 只是把該 Callback 標記為暫停啟用（仍留在掛載佇列中，隨時可用 `callback_mode(1)` 零成本原位重啟）；`delete()` 則將其從佇列徹底移除 | [2] `callback_mode(0)` 會把該元件的所有 Callback 全部關閉 | [3] `delete()` 會銷毀目標 `m_proc` 元件
- **After**: [0] 兩者完全相同 | [1*] `callback_mode(0)` 只是把該 Callback 標記為暫停啟用 | [2] `callback_mode(0)` 會把該元件的所有 Callback 全部關閉 | [3] `delete()` 會銷毀目標 `m_proc` 元件

### 513. `uvm-cv-105` Q3 (UVM)
- **Question**: 如果元件 `derived_proc` 繼承自 `pkt_processor`（父類已寫 `` `uvm_register_cb(pkt_processor, pkt_proc_cb) ``），若使用者想以 `uvm_callbacks#(derived_proc, pkt_proc_cb)::add(...)` 掛載 Callback，還需在子類加上哪個巨集？
- **Before**: [0] 不需要任何巨集，UVM 會自動識別所有繼承關係 | [1] `` `uvm_field_object(pkt_proc_cb, UVM_ALL_ON) `` | [2*] `` `uvm_set_super_type(derived_proc, pkt_processor) ``（告知 Callback 註冊系統 `derived_proc` 繼承了父類的 Callback 註冊！） | [3] `` `uvm_object_utils(derived_proc) ``
- **After**: [0] 不需要任何巨集，UVM 會自動識別所有繼承關係 | [1] `` `uvm_field_object(pkt_proc_cb, UVM_ALL_ON) `` | [2*] `` `uvm_set_super_type(derived_proc, pkt_processor) `` | [3] `` `uvm_object_utils(derived_proc) ``

### 514. `uvm-cv-105` Q5 (UVM)
- **Question**: 在 `pkt_processor::process()` 內呼叫 `` `uvm_do_callbacks `` 時，若該元件目前一個 Callback 都沒掛載（0 個），會不會報錯或拖慢執行？
- **Before**: [0*] 不會報錯且極快（僅做一次空指標/空佇列檢查就立刻略過），這讓 VIP 開發者可以放心在關鍵點預留豐富 Hook！ | [1] 會報 `UVM_WARNING` 提醒未掛載 Callback | [2] 會觸發 `UVM_FATAL` | [3] 會阻塞等待直到有人呼叫 `add()`
- **After**: [0*] 不會報錯且極快 | [1] 會報 `UVM_WARNING` 提醒未掛載 Callback | [2] 會觸發 `UVM_FATAL` | [3] 會阻塞等待直到有人呼叫 `add()`

### 515. `uvm-cv-106` Q1 (UVM)
- **Question**: 在 `uvm_event_full_test` 中，執行緒 A 在 `20ns` 呼叫了 `ev.trigger()`，執行緒 B 在 `30ns`（晚了 10ns！）才呼叫 `ev.wait_on()`，請問執行緒 B 會卡住還是立刻通過？
- **Before**: [0] 會報 `UVM_ERROR` | [1] 會永久卡住，因為錯過了 `20ns` | [2*] 立刻通過！因為 `ev` 在 `20ns` 觸發後就進入持續的 ON 狀態直到 `ev.reset()` 被呼叫，所以 `wait_on()` 在 `30ns` 看到 `is_on() == 1` 會毫不阻塞立即通過！ | [3] 只有在 `20ns` 同一時間點呼叫 `wait_on()` 才會通過
- **After**: [0] 會報 `UVM_ERROR` | [1] 會永久卡住，因為錯過了 `20ns` | [2*] 立刻通過，因為 `ev` 在 `20ns` 觸發後就進入持續的 ON 狀態直到 `ev.reset()` 被呼叫 | [3] 只有在 `20ns` 同一時間點呼叫 `wait_on()` 才會通過

### 516. `uvm-cv-106` Q2 (UVM)
- **Question**: 在 `uvm_event_callback::pre_trigger(e, data)` 中，如果該函式回傳 `1'b1`（而非 `1'b0`），會對 `ev.trigger()` 產生什麼影響？
- **Before**: [0] 會把觸發次數加倍 | [1] 會觸發 `UVM_FATAL` | [2] 代表正常放行觸發 | [3*] 會**取消（壓制）本次觸發**，所有正在 `wait_trigger()` 的執行緒不會被喚醒，也不會呼叫 `post_trigger()`！
- **After**: [0] 會把觸發次數加倍 | [1] 會觸發 `UVM_FATAL` | [2] 代表正常放行觸發 | [3*] 會**取消（壓制）本次觸發**

### 517. `uvm-cv-106` Q3 (UVM)
- **Question**: 呼叫 `ev.get_trigger_time()` 可以取得什麼資訊，在效能分析上有何用途？
- **Before**: [0*] 取得該事件「最近一次成功觸發」的模擬時間（`time`），方便計算兩次事件間隔或回應延遲（Latency） | [1] 取得模擬器總執行秒數 | [2] 取得下一次事件預計觸發的時間 | [3] 取得事件建立的系統掛鐘時間
- **After**: [0*] 取得該事件「最近一次成功觸發」的模擬時間 | [1] 取得模擬器總執行秒數 | [2] 取得下一次事件預計觸發的時間 | [3] 取得事件建立的系統掛鐘時間

### 518. `uvm-cv-106` Q4 (UVM)
- **Question**: 呼叫 `ev.cancel()` 的作用是什麼？
- **Before**: [0] 立即喚醒所有等待者 | [1*] 將內部的等待人數計數器 `num_waiters` 減 1（當某個正在等待此事件的執行緒被外部 `disable fork` 強制殺掉時，需手動呼叫 `cancel()` 修正等待計數！） | [2] 清空已夾帶的 `data` 物件 | [3] 刪除整個 `uvm_event` 物件
- **After**: [0] 立即喚醒所有等待者 | [1*] 將內部的等待人數計數器 `num_waiters` 減 1 | [2] 清空已夾帶的 `data` 物件 | [3] 刪除整個 `uvm_event` 物件

### 519. `uvm-cv-106` Q5 (UVM)
- **Question**: 在 IEEE 1800.2 中，`uvm_event` 支援型別參數化（`uvm_event #(my_tx)`），相較於無參數版本（預設 `uvm_object`），參數化寫法的優點為何？
- **Before**: [0] 參數化可以讓 `trigger()` 變成阻塞 `task` | [1] 參數化後就能自動存入 `uvm_event_pool` | [2*] `trigger(my_tx)` 與 `wait_trigger_data(my_tx)` 直接享受編譯期強型別檢查，取出載荷時完全免去 `$cast` 轉型！ | [3] 不加參數會無法編譯
- **After**: [0] 參數化可以讓 `trigger()` 變成阻塞 `task` | [1] 參數化後就能自動存入 `uvm_event_pool` | [2*] `trigger(my_tx)` 與 `wait_trigger_data(my_tx)` 直接享受編譯期強型別檢查 | [3] 不加參數會無法編譯

### 520. `uvm-cv-107` Q1 (UVM)
- **Question**: `uvm_event_pool` 實際上是哪一個泛用 UVM 容器類別的 `typedef` 特化版本？
- **Before**: [0*] `uvm_object_string_pool #(uvm_event)`（繼承自 `uvm_pool #(string, uvm_event)`） | [1] `uvm_tlm_fifo #(uvm_event)` | [2] `uvm_config_db #(uvm_event)` | [3] `uvm_queue #(uvm_event)`
- **After**: [0*] `uvm_object_string_pool #(uvm_event)` | [1] `uvm_tlm_fifo #(uvm_event)` | [2] `uvm_config_db #(uvm_event)` | [3] `uvm_queue #(uvm_event)`

### 521. `uvm-cv-107` Q2 (UVM)
- **Question**: 在一個包含 4 個完全相同 `dma_env` 子實例的 SoC 平台中，為什麼建議在每個 `dma_env_cfg` 內各自實例化一個私有 `uvm_event_pool local_pool = new("local_pool")`，而不是 4 個子實例共用 `uvm_event_pool::get_global_pool()`？
- **Before**: [0] 因為全域 Event Pool 不支援 `trigger()` | [1*] 私有池讓 4 個 `dma_env` 都能繼續使用簡潔名稱 `"DMA_IRQ"` 而彼此 100% 隔離不互相誤觸發（Cross-talk）！ | [2] 因為全域 Event Pool 最多只能存放 2 個事件 | [3] 因為私有池不需要呼叫 `new()`
- **After**: [0] 因為全域 Event Pool 不支援 `trigger()` | [1*] 私有池讓 4 個 `dma_env` 都能繼續使用簡潔名稱 `"DMA_IRQ"` 而彼此 100% 隔離不互相誤觸發 | [2] 因為全域 Event Pool 最多只能存放 2 個事件 | [3] 因為私有池不需要呼叫 `new()`

### 522. `uvm-cv-107` Q3 (UVM)
- **Question**: 想確認池中是否已經存在鍵名 `"TX_DONE"`，但**不想**在它不存在時不小心順手建立一個新事件，應該呼叫哪個方法？
- **Before**: [0] `pool.add("TX_DONE")` | [1] `pool.find("TX_DONE")` | [2*] `pool.exists("TX_DONE")`（純查詢，不具 Lazy-Create 副作用） | [3] `pool.get("TX_DONE")`
- **After**: [0] `pool.add("TX_DONE")` | [1] `pool.find("TX_DONE")` | [2*] `pool.exists("TX_DONE")` | [3] `pool.get("TX_DONE")`

### 523. `uvm-cv-107` Q5 (UVM)
- **Question**: `uvm_event_pool::get_global("MY_EV")` 與 `uvm_event_pool::get_global_pool().get("MY_EV")` 兩者的執行結果有何關係？
- **Before**: [0*] 兩者 100% 等價，`get_global(key)` 就是官方提供的靜態簡寫包裝函式，直接從全域單例池取出或建立對應事件！ | [1] 兩者取得的是不同物件 | [2] `get_global("MY_EV")` 只在 `uvm_test` 中有效 | [3] `get_global("MY_EV")` 會建立一個新的全域池
- **After**: [0*] 兩者 100% 等價 | [1] 兩者取得的是不同物件 | [2] `get_global("MY_EV")` 只在 `uvm_test` 中有效 | [3] `get_global("MY_EV")` 會建立一個新的全域池

### 524. `sv-ch1` Q4 (SV)
- **Question**: 執行 `assert(tr.randomize()) else $fatal(1, "randomize failed");` 時，為何必須檢查 `randomize()` 的回傳值？
- **Before**: [0*] 當約束條件衝突無解時，`randomize()` 會回傳 0 且不更新隨機變數，若不檢查將默默送出無效激勵 | [1] `randomize()` 回傳的是隨機產生出的最大數值 | [2] 不檢查回傳值會造成記憶體洩漏 | [3] IEEE 1800 規定沒有包在 `assert` 內的 `randomize()` 無法編譯
- **After**: [0*] 當約束條件衝突無解時，`randomize()` 會回傳 0 且不更新隨機變數 | [1] `randomize()` 回傳的是隨機產生出的最大數值 | [2] 不檢查回傳值會造成記憶體洩漏 | [3] IEEE 1800 規定沒有包在 `assert` 內的 `randomize()` 無法編譯

### 525. `sv-ch2` Q3 (SV)
- **Question**: 為何在驗證平台檢查 DUT 輸出腳位時，應避免直接將 DUT 介面訊號宣告為 `bit` 型別？
- **Before**: [0] `bit` 屬於變數型別，在 IEEE 1800 規範中無法宣告於 `interface` 內部 | [1] `bit` 僅能作為單一位元布林旗標，不支援宣告為多位元 Packed 向量 | [2*] `bit` 為 2-state，會把 DUT 輸出的 `X`/`Z` 轉成 `0` 而漏抓未知態 Bug | [3] `bit` 在四態事件佇列中需要額外轉型層，導致模擬效能顯著低於 `logic`
- **After**: [0] `bit` 屬於變數型別，在 IEEE 1800 規範中無法宣告於 `interface` 內部 | [1] `bit` 僅能作為單一位元布林旗標，不支援宣告為多位元 Packed 向量 | [2*] `bit` 為 2-state | [3] `bit` 在四態事件佇列中需要額外轉型層，導致模擬效能顯著低於 `logic`

### 526. `sv-ch35` Q3 (SV)
- **Question**: 若想在 `struct` 內同時存放 `string name;` 與 `bit [31:0] addr;`，應該宣告成哪一種結構？
- **Before**: [0] `union packed`（各成員共享同段記憶體空間） | [1] 無法以 `struct` 存放 `string`，必須改用 `class` 封裝 | [2*] Unpacked Struct（`typedef struct { ... } item_t;`） | [3] `struct packed`（以緊密位元向量方式串接兩個欄位）
- **After**: [0] `union packed`（各成員共享同段記憶體空間） | [1] 無法以 `struct` 存放 `string`，必須改用 `class` 封裝 | [2*] Unpacked Struct | [3] `struct packed`（以緊密位元向量方式串接兩個欄位）

### 527. `sv-ch36` Q1 (SV)
- **Question**: 在 `typedef enum logic [3:0] { S0 = 4'b0001, S1 = 4'b0010, S2 = 4'b0100 } st_e;` 中，若要將外部變數 `logic [3:0] v = 4'b0011;` 轉為 `st_e`，比較靜態轉型 `st = st_e'(v);` 與動態轉型 `$cast(st, v)` 的差異，何者正確？
- **Before**: [0*] `st_e'(v)` 不檢查合法性直接存入；`$cast(st, v)` 會檢查並回傳 `0` 攔截 | [1] `st_e'(v)` 會在遇到未定義編碼時自動對齊至最接近的合法列舉值 `S1` | [2] 兩者皆會於執行期檢查 `v` 是否在列舉集合內，遇到非法值一律觸發 `$fatal` | [3] `$cast` 僅適用於物件導向類別 Handle 向下轉型，編譯器不允許用於 `enum`
- **After**: [0*] `st_e'(v)` 不檢查合法性直接存入 | [1] `st_e'(v)` 會在遇到未定義編碼時自動對齊至最接近的合法列舉值 `S1` | [2] 兩者皆會於執行期檢查 `v` 是否在列舉集合內，遇到非法值一律觸發 `$fatal` | [3] `$cast` 僅適用於物件導向類別 Handle 向下轉型，編譯器不允許用於 `enum`

### 528. `sv-cv-51` Q4 (SV)
- **Question**: 用 `$urandom_range(0, 1)` 產生 0 或 1 的隨機輸入，相較於傳統 Verilog 的 `$random`，`$urandom` / `$urandom_range` 有何優勢？
- **Before**: [0] `$random` 已被 IEEE 1800 移除而無法編譯 | [1*] 回傳無號數且具**執行緒獨立隨機穩定性 (Thread-local Random Stability)**，較不易因新增其他執行緒而打亂種子序列 | [2] `$urandom_range` 可直接撰寫 `constraint` 區塊 | [3] `$urandom` 可以產生 4-state `X`/`Z` 值
- **After**: [0] `$random` 已被 IEEE 1800 移除而無法編譯 | [1*] 回傳無號數且具**執行緒獨立隨機穩定性 (Thread-local Random Stability)** | [2] `$urandom_range` 可直接撰寫 `constraint` 區塊 | [3] `$urandom` 可以產生 4-state `X`/`Z` 值

### 529. `sv-cv-55` Q1 (SV)
- **Question**: 在 `int a = -1; int unsigned b = 10;` 中，比較運算 `(a < b)` 的布林結果為何？
- **Before**: [0] `1`（True，比較器以有號數規則判斷 `-1 < 10`） | [1*] `0`（False，混算轉無號使 `-1` 成為 `32'hFFFF_FFFF`） | [2] 編譯期報錯，IEEE 1800 禁止有號與無號整數直接比較 | [3] `1'bx`（因符號位元不一致導致比較結果為未知態）
- **After**: [0] `1`（True，比較器以有號數規則判斷 `-1 < 10`） | [1*] `0`（False | [2] 編譯期報錯，IEEE 1800 禁止有號與無號整數直接比較 | [3] `1'bx`（因符號位元不一致導致比較結果為未知態）

### 530. `sv-cv-56` Q5 (SV)
- **Question**: 若將一個 24-bit 向量 `bit [23:0] v = "A B";`（中間含空字元 `8'h00`）賦值給 `string s = v;`，依 IEEE 1800 規則，`s` 的長度與內容為何？
- **Before**: [0] 長度為 `3`，完整保留中間的 `8'h00` 位元組 | [1] 長度為 `1`，比照 C 字串遇 `\0` 截斷只剩 `"A"` | [2] 編譯期報錯，禁止將含 NUL 位元組的向量賦值給 `string` | [3*] 長度為 `2`，內容為 `"AB"`（自動略過內嵌 `8'h00`）
- **After**: [0] 長度為 `3`，完整保留中間的 `8'h00` 位元組 | [1] 長度為 `1`，比照 C 字串遇 `\0` 截斷只剩 `"A"` | [2] 編譯期報錯，禁止將含 NUL 位元組的向量賦值給 `string` | [3*] 長度為 `2`，內容為 `"AB"`

### 531. `sv-cv-58` Q1 (SV)
- **Question**: 在 `typedef struct { int a; int b; string s; } rec_t;` 中，執行 `rec_t r = '{a: 10, default: 0};` 時，`r.b` 與 `r.s` 會被設為什麼？
- **Before**: [0] 兩者全部設為 `0`，`r.s` 會自動轉為字元 `"0"` | [1*] `r.b = 0`，但 `r.s` 與整數 `0` 型別不相容須另指定 `string: ""` | [2] 編譯器忽略 `default` 鍵值，僅賦值具名欄位 `r.a = 10` | [3] 只有 `r.a` 會被賦值，其餘 `r.b` 與 `r.s` 維持未初始化狀態
- **After**: [0] 兩者全部設為 `0`，`r.s` 會自動轉為字元 `"0"` | [1*] `r.b = 0` | [2] 編譯器忽略 `default` 鍵值，僅賦值具名欄位 `r.a = 10` | [3] 只有 `r.a` 會被賦值，其餘 `r.b` 與 `r.s` 維持未初始化狀態

### 532. `sv-cv-59` Q5 (SV)
- **Question**: 在模組中寫了 `wire [7:0] a, b; alias a = b;` 後，若同時對 `a` 驅動 `8'hFF`、對 `b` 驅動 `8'h00`，模擬結果會呈現什麼？
- **Before**: [0] 後寫的覆蓋先寫的 | [1] `a` 保持 `8'hFF`，`b` 保持 `8'h00` | [2] 編譯期報錯 | [3*] 兩者實際上是同一條線網，因此發生多驅動衝突並解析出 `8'hxx`
- **After**: [0] 後寫的覆蓋先寫的 | [1] `a` 保持 `8'hFF`，`b` 保持 `8'h00` | [2] 編譯期報錯 | [3*] 兩者實際上是同一條線網

### 533. `sv-cv-60` Q2 (SV)
- **Question**: 為何在迴圈中對向量切片不能寫 `flat64[i*8+7 : i*8]`，而必須使用 Indexed Part-Select `flat64[i*8 +: 8]`？
- **Before**: [0] `+:` 只能用於 2-state `bit` 型別 | [1*] 傳統 `[msb:lsb]` 兩端都必須是編譯期常數；`[base +: width]` 允許 `base` 為執行期變數、只要寬度 `width` 是常數即可！ | [2] 傳統 `[msb:lsb]` 在 SystemVerilog 已被移除 | [3] `+:` 可以讓切片寬度在執行期動態改變
- **After**: [0] `+:` 只能用於 2-state `bit` 型別 | [1*] 傳統 `[msb:lsb]` 兩端都必須是編譯期常數 | [2] 傳統 `[msb:lsb]` 在 SystemVerilog 已被移除 | [3] `+:` 可以讓切片寬度在執行期動態改變

### 534. `sv-cv-60` Q3 (SV)
- **Question**: 若宣告 `bit [0:3][7:0] big_w = 32'hAABB_CCDD;`（注意維度是升序 `[0:3]`！），則 `big_w[0]` 的值為？
- **Before**: [0] `8'hBB` | [1] 編譯報錯，Packed 維度不能寫成 `[0:3]` | [2*] `8'hAA`（最左側索引 `0` 對應最左邊的最高有效位元組 MSB！） | [3] `8'hDD`
- **After**: [0] `8'hBB` | [1] 編譯報錯，Packed 維度不能寫成 `[0:3]` | [2*] `8'hAA` | [3] `8'hDD`

### 535. `sv-cv-60` Q4 (SV)
- **Question**: 下列哪一種型別**不能**作為 Packed Array 的基底元素型別？
- **Before**: [0] `logic` | [1*] `real`、`string`、`class` Handle，以及未經 `typedef` 的預定義整數型別（如 `int`） | [2] `typedef struct packed` | [3] `bit`
- **After**: [0] `logic` | [1*] `real`、`string`、`class` Handle | [2] `typedef struct packed` | [3] `bit`

### 536. `sv-cv-60` Q5 (SV)
- **Question**: 對 `bit [3:0][7:0] a = 32'h0000_00FF;` 直接執行算術加一 `a = a + 1;` 後，`a[1]` 與 `a[0]` 分別變成什麼？
- **Before**: [0*] `a[1] = 8'h01`，`a[0] = 8'h00`（整體 32-bit 加一自動跨 Byte 進位！） | [1] `a[1] = 8'h00`，`a[0] = 8'h00`（只在單一 Byte 溢位不進位） | [2] 編譯報錯，不可對 2D Packed Array 做 `+ 1` | [3] `a[1] = 8'h01`，`a[0] = 8'hFF`
- **After**: [0*] `a[1] = 8'h01`，`a[0] = 8'h00` | [1] `a[1] = 8'h00`，`a[0] = 8'h00`（只在單一 Byte 溢位不進位） | [2] 編譯報錯，不可對 2D Packed Array 做 `+ 1` | [3] `a[1] = 8'h01`，`a[0] = 8'hFF`

### 537. `sv-ch38` Q1 (SV)
- **Question**: 在 Scoreboard 中需要接收 50,000 筆交易並逐筆從前端取出比對，為何應選用 `Queue` 而非在迴圈中不斷對 `Dynamic Array` 呼叫 `arr = new[arr.size()+1](arr)`？
- **Before**: [0*] `Queue` 頭尾增刪為 O(1)，反覆擴容陣列為 O(N²) | [1] `Dynamic Array` 最多僅能容納 1024 個元素 | [2] `Queue` 可直接合成為硬體 FIFO 電路 | [3] `Dynamic Array` 不能存放類別物件 Handle
- **After**: [0*] `Queue` 頭尾增刪為 O(1) | [1] `Dynamic Array` 最多僅能容納 1024 個元素 | [2] `Queue` 可直接合成為硬體 FIFO 電路 | [3] `Dynamic Array` 不能存放類別物件 Handle

### 538. `sv-cv-63` Q2 (SV)
- **Question**: 在 Streaming Operator 中，比較 `{ >> 8 { 32'h1122_3344 } }` 與 `{ << 8 { 32'h1122_3344 } }`，後者產生出的 32-bit 結果為何？
- **Before**: [0] `32'h22CC_4488`（逐 bit 全反轉） | [1] `32'h1122_3344` | [2*] `32'h4433_2211`（以 8-bit 為切片單位由右到左反轉順序，完美實現 Endianness Byte-Swap！） | [3] 編譯報錯，`<<` 後不能接數字 8
- **After**: [0] `32'h22CC_4488`（逐 bit 全反轉） | [1] `32'h1122_3344` | [2*] `32'h4433_2211` | [3] 編譯報錯，`<<` 後不能接數字 8

### 539. `sv-cv-63` Q3 (SV)
- **Question**: 在 `int arr[4] = '{4{7}};` 與 `int arr[4] = '{default: 7};` 兩種初始化寫法中，哪一種在未來把陣列長度從 `4` 改成參數 `N` 時仍無需修改初值語句？
- **Before**: [0] 兩者都不支援參數化長度 | [1*] `'{default: 7}`（自動適應任意長度 `N`，無須同步改寫重複次數） | [2] `'{4{7}}` | [3] 兩者都不能用於 `int` 陣列
- **After**: [0] 兩者都不支援參數化長度 | [1*] `'{default: 7}` | [2] `'{4{7}}` | [3] 兩者都不能用於 `int` 陣列

### 540. `sv-cv-63` Q5 (SV)
- **Question**: 使用 `foreach (arr[i])` 遍歷 `int arr [7:2]` 時，迴圈變數 `i` 的走訪順序為何？
- **Before**: [0*] 由 `$left` 到 `$right`，即 `7, 6, 5, 4, 3, 2` | [1] 永遠由 `$low` 到 `$high`（`2..7`） | [2] 隨機順序 | [3] 從 `0` 到 `5`
- **After**: [0*] 由 `$left` 到 `$right` | [1] 永遠由 `$low` 到 `$high`（`2..7`） | [2] 隨機順序 | [3] 從 `0` 到 `5`

### 541. `sv-cv-64` Q2 (SV)
- **Question**: 宣告有界佇列 `int bq[$:2];`（索引上限 2，容量 3），目前內容為 `'{1, 2, 3}`。若執行 `bq.push_front(99);`，依 IEEE 1800 規範 `bq` 會變成什麼？
- **Before**: [0*] `'{99, 1, 2}`（前端成功塞入 `99`，超出右邊界 `2` 的最尾端元素 `3` 被截斷丟棄並發出警告！） | [1] `'{99, 1, 2, 3}`（自動擴容為 4） | [2] 立即觸發 `$fatal` 終止模擬 | [3] `'{1, 2, 3}`（`99` 直接被忽略）
- **After**: [0*] `'{99, 1, 2}` | [1] `'{99, 1, 2, 3}`（自動擴容為 4） | [2] 立即觸發 `$fatal` 終止模擬 | [3] `'{1, 2, 3}`（`99` 直接被忽略）

### 542. `sv-cv-64` Q3 (SV)
- **Question**: 如何以最簡潔的語法清空一個 Queue `q`？
- **Before**: [0] `q.clear();` | [1] `q = 0;` | [2] `q = null;` | [3*] `q.delete();` 或 `q = '{};`（兩者皆可完全清空，使 `q.size() == 0`）
- **After**: [0] `q.clear();` | [1] `q = 0;` | [2] `q = null;` | [3*] `q.delete();` 或 `q = '{};`

### 543. `sv-cv-64` Q4 (SV)
- **Question**: 在 `int q[$] = '{100, 200};` 中，若存取超出目前長度的索引 `q[5]`（讀取）或 `q[5] = 9;`（寫入），分別會發生什麼？
- **Before**: [0] 讀取 `q[5]` 會自動回繞到 `q[1]` | [1*] 讀取回傳預設值 `0`；寫入超出 `size()` 以上的索引會被忽略（但注意 `q[q.size()] = v` 在某些情境等同尾端追加，實務上應統一用 `push_back`） | [2] 編譯期報錯 | [3] 寫入 `q[5] = 9` 會自動補 0 把 Queue 擴充到 6 個元素
- **After**: [0] 讀取 `q[5]` 會自動回繞到 `q[1]` | [1*] 讀取回傳預設值 `0`；寫入超出 `size()` 以上的索引會被忽略 | [2] 編譯期報錯 | [3] 寫入 `q[5] = 9` 會自動補 0 把 Queue 擴充到 6 個元素

### 544. `sv-cv-64` Q5 (SV)
- **Question**: 比較 `q.pop_back()` 與 `q[$]` 的差異，下列何者正確？
- **Before**: [0] `q[$]` 會移除最後一個元素 | [1] 兩者皆會移除最後一個元素 | [2*] `q.pop_back()` 會取出並**移除**最後一個元素（長度減 1）；`q[$]` 僅**讀取**最後一個元素而不改變長度 | [3] `q.pop_back()` 讀取第一個元素
- **After**: [0] `q[$]` 會移除最後一個元素 | [1] 兩者皆會移除最後一個元素 | [2*] `q.pop_back()` 會取出並**移除**最後一個元素 | [3] `q.pop_back()` 讀取第一個元素

### 545. `sv-cv-65` Q1 (SV)
- **Question**: 執行 `int a[] = '{1, 2, 3, 4}; a = new[2](a);` 後，`a` 的內容變為？
- **Before**: [0] 編譯或執行期報錯，新長度不可小於原陣列 | [1*] `'{1, 2}`（保留前 2 個元素，超出新長度的元素 `3, 4` 被截斷捨棄） | [2] `'{0, 0}` | [3] `'{3, 4}`
- **After**: [0] 編譯或執行期報錯，新長度不可小於原陣列 | [1*] `'{1, 2}` | [2] `'{0, 0}` | [3] `'{3, 4}`

### 546. `sv-cv-65` Q2 (SV)
- **Question**: 若 `int a[] = '{10, 20}; int b[] = a; b[0] = 77;`，請問 `a[0]` 的數值是多少？
- **Before**: [0*] `10`（Dynamic Array 賦值是**值複製**，`b` 擁有獨立記憶體副本） | [1] 編譯錯誤，必須寫 `b = new[a.size()](a)` 才能複製 | [2] `77`（`a` 與 `b` 共用記憶體） | [3] `0`
- **After**: [0*] `10`（Dynamic Array 賦值是**值複製** | [1] 編譯錯誤，必須寫 `b = new[a.size()](a)` 才能複製 | [2] `77`（`a` 與 `b` 共用記憶體） | [3] `0`

### 547. `sv-cv-65` Q3 (SV)
- **Question**: 對 Dynamic Array `int d[] = '{5, 6, 7};` 嘗試呼叫 `d.delete(1);`（試圖只刪除索引 1），會發生什麼？
- **Before**: [0] 將 `d[1]` 設為 `0` 但長度維持 3 | [1*] 編譯期會報錯：Dynamic Array 的 `delete()` 不接受索引參數，只能不帶引數 `d.delete()` 清空整個陣列（單點刪除是 Queue 與 Associative Array 才有的方法） | [2] 成功刪除 `6`，剩下 `'{5, 7}` | [3] 清空整個陣列並忽略引數 `1`
- **After**: [0] 將 `d[1]` 設為 `0` 但長度維持 3 | [1*] 編譯期會報錯：Dynamic Array 的 `delete()` 不接受索引參數 | [2] 成功刪除 `6`，剩下 `'{5, 7}` | [3] 清空整個陣列並忽略引數 `1`

### 548. `sv-cv-65` Q4 (SV)
- **Question**: 宣告了一個 2D 動態陣列 `int mat[][];`，僅執行 `mat = new[3];` 後立刻存取 `mat[0][0] = 5;`，會發生什麼事？
- **Before**: [0] 自動建立 3x3 矩陣並寫入 `5` | [1*] 內層 `mat[0]` 尚未 `new[cols]`（大小為 0），存取 `mat[0][0]` 屬於越界無效寫入（必須對每一列 `mat[r] = new[...]` 分別配置！） | [2] 只把 `5` 寫進 `mat[0]` | [3] 編譯報錯，SystemVerilog 不支援 2D 動態陣列
- **After**: [0] 自動建立 3x3 矩陣並寫入 `5` | [1*] 內層 `mat[0]` 尚未 `new[cols]` | [2] 只把 `5` 寫進 `mat[0]` | [3] 編譯報錯，SystemVerilog 不支援 2D 動態陣列

### 549. `sv-cv-66` Q1 (SV)
- **Question**: 在 `int map[string];` 中先後寫入 `"ZEBRA"=1`、`"APPLE"=2`、`"MANGO"=3`，接著呼叫 `string k; void'(map.first(k));`，此時 `k` 的值為何？
- **Before**: [0] 隨機回傳三者之一 | [1*] `"APPLE"`（Associative Array 永遠依鍵值升冪/ASCII 字典序排序，而非依插入順序） | [2] `"ZEBRA"`（最先插入的鍵） | [3] `"MANGO"`（最後插入的鍵）
- **After**: [0] 隨機回傳三者之一 | [1*] `"APPLE"` | [2] `"ZEBRA"`（最先插入的鍵） | [3] `"MANGO"`（最後插入的鍵）

### 550. `sv-cv-66` Q2 (SV)
- **Question**: 如果將一個 `class` Handle 作為 Associative Array 的鍵型別（例如 `int pkt_score[MyPkt]`），陣列是以什麼依據來區分兩個鍵是否相同？
- **Before**: [0] 只比較類別名稱字串 | [1] 編譯錯誤，不允許使用 `class` Handle 當作鍵 | [2*] 依據物件 Handle 的參照身份（是否指向同一個記憶體實體），而非物件內部欄位數值是否相等 | [3] 自動逐一比較物件內部所有成員變數值
- **After**: [0] 只比較類別名稱字串 | [1] 編譯錯誤，不允許使用 `class` Handle 當作鍵 | [2*] 依據物件 Handle 的參照身份 | [3] 自動逐一比較物件內部所有成員變數值

### 551. `sv-cv-66` Q3 (SV)
- **Question**: 對於 4-state 鍵型別 `int mem[logic [3:0]];`，若嘗試用含有 `X` 或 `Z` 的鍵 `mem[4'b1x00] = 5;` 寫入，依 IEEE 1800 會發生什麼？
- **Before**: [0] 正常建立名為 `4'b1x00` 的儲存槽 | [1] 編譯期報錯禁止使用 `logic` 當鍵 | [2*] 無效寫入並發出模擬警告（Associative Array 不允許鍵值包含任何 `X` 或 `Z`，故實務鍵型別應優先用 2-state `bit [31:0]`） | [3] 自動把 `x` 改成 `0` 後寫入 `mem[4'b1000]`
- **After**: [0] 正常建立名為 `4'b1x00` 的儲存槽 | [1] 編譯期報錯禁止使用 `logic` 當鍵 | [2*] 無效寫入並發出模擬警告 | [3] 自動把 `x` 改成 `0` 後寫入 `mem[4'b1000]`

### 552. `sv-cv-66` Q5 (SV)
- **Question**: 對 Associative Array 呼叫 `aa.num()` 與 `aa.size()` 有什麼差別？
- **Before**: [0*] 功能完全相同，皆回傳目前實際儲存的元素個數（`size()` 是在 IEEE 1800-2009 補齊以與 Dynamic Array / Queue 一致） | [1] `num()` 回傳元素個數，`size()` 回傳總位元數 | [2] `size()` 會把 `default` 也算進去多加 1 | [3] Associative Array 沒有 `size()` 方法
- **After**: [0*] 功能完全相同，皆回傳目前實際儲存的元素個數 | [1] `num()` 回傳元素個數，`size()` 回傳總位元數 | [2] `size()` 會把 `default` 也算進去多加 1 | [3] Associative Array 沒有 `size()` 方法

### 553. `sv-ch48` Q1 (SV)
- **Question**: 與傳統 Verilog 的 `always @(*)` 相比，SystemVerilog 的 `always_comb` 在敏感清單推斷上解決了哪兩大經典模擬-合成不匹配 (Sim-Synth Mismatch) 問題？
- **Before**: [0] 僅於 `posedge clk` 觸發 | [1*] 納入區塊內呼叫函式讀取的變數，並於 t=0 自動執行一次 | [2] 自動插入正反器並支援 `#5` 延遲 | [3] 允許多個區塊同時驅動同一變數
- **After**: [0] 僅於 `posedge clk` 觸發 | [1*] 納入區塊內呼叫函式讀取的變數 | [2] 自動插入正反器並支援 `#5` 延遲 | [3] 允許多個區塊同時驅動同一變數

### 554. `sv-ch49` Q3 (SV)
- **Question**: 比較 `unique if` 與 `unique0 if` 的唯一差別為何？
- **Before**: [0*] 無匹配時 `unique0` 不報警，`unique` 會報警 | [1] `unique0` 僅能用在 `case` | [2] `unique0 if` 允許同時多個條件為真 | [3] 兩者語意完全相同
- **After**: [0*] 無匹配時 `unique0` 不報警 | [1] `unique0` 僅能用在 `case` | [2] `unique0 if` 允許同時多個條件為真 | [3] 兩者語意完全相同

### 555. `sv-cv-67` Q1 (SV)
- **Question**: 在撰寫「不斷監聽 `vif.mon_cb` 並擷取交易」的 Monitor 背景執行緒時，如果漏寫了 `@(vif.mon_cb)` 而直接寫 `forever begin if (vif.vld) sample(); end`，會造成什麼後果？
- **Before**: [0] 模擬器自動每 1ns 執行一次迴圈 | [1*] 陷入零延遲無窮迴圈 (Zero-Delay Infinite Loop)，模擬時間永遠停在原地卡死模擬器 | [2] 迴圈執行一次後自動退出 | [3] 編譯期直接報錯
- **After**: [0] 模擬器自動每 1ns 執行一次迴圈 | [1*] 陷入零延遲無窮迴圈 (Zero-Delay Infinite Loop) | [2] 迴圈執行一次後自動退出 | [3] 編譯期直接報錯

### 556. `sv-cv-67` Q2 (SV)
- **Question**: 下列哪兩種迴圈在 RTL 設計中通常可以直接被綜合工具展開（只要迴圈邊界為編譯期常數）？
- **Before**: [0] 只有 `do-while` | [1] `forever` 與無上界的 `while` | [2] 任何迴圈都不能用於可合成 RTL | [3*] 固定次數的 `for` 與 `repeat`（以及固定陣列的 `foreach`）
- **After**: [0] 只有 `do-while` | [1] `forever` 與無上界的 `while` | [2] 任何迴圈都不能用於可合成 RTL | [3*] 固定次數的 `for` 與 `repeat`

### 557. `sv-cv-67` Q4 (SV)
- **Question**: 關於 `repeat (n)` 中的次數運算式 `n`，若在迴圈執行期間修改了變數 `n` 的值，會改變原本預定的重複次數嗎？
- **Before**: [0] 會，每次迭代都會重新讀取 `n` | [1] 若 `n` 變負數會反轉迴圈 | [2*] 不會！`repeat (n)` 只在進入迴圈的瞬間對 `n` 求值一次，後續修改 `n` 不影響剩餘迭代次數 | [3] 會造成編譯錯誤，不允許在 `repeat` 內修改 `n`
- **After**: [0] 會，每次迭代都會重新讀取 `n` | [1] 若 `n` 變負數會反轉迴圈 | [2*] 不會，`repeat (n)` 只在進入迴圈的瞬間對 `n` 求值一次 | [3] 會造成編譯錯誤，不允許在 `repeat` 內修改 `n`

### 558. `sv-cv-68` Q1 (SV)
- **Question**: 撰寫 `for (int i = 0; i < 5; i++) begin ... end $display("final i = %0d", i);` 會發生什麼事？
- **Before**: [0] 印出 `final i = 4` | [1*] 編譯期會報錯：在 `for` 標頭宣告的 `int i` 作用域僅限該 `for` 迴圈內部，迴圈外部無法存取 `i` | [2] 印出 `final i = 5` | [3] 印出 `final i = 0`
- **After**: [0] 印出 `final i = 4` | [1*] 編譯期會報錯：在 `for` 標頭宣告的 `int i` 作用域僅限該 `for` 迴圈內部 | [2] 印出 `final i = 5` | [3] 印出 `final i = 0`

### 559. `sv-cv-68` Q2 (SV)
- **Question**: 在 `for (bit [2:0] i = 0; i < 8; i++)` 中（注意 `i` 宣告成 3-bit 無號數 `bit [2:0]`！），這個迴圈會執行幾次？
- **Before**: [0] 7 次（0 到 6） | [1*] 陷入**無窮迴圈**！3-bit 無號數最大值為 `7`，`7 + 1` 回繞變成 `0`，永遠滿足 `i < 8`！ | [2] 8 次（0 到 7） | [3] 編譯期報錯
- **After**: [0] 7 次（0 到 6） | [1*] 陷入**無窮迴圈** | [2] 8 次（0 到 7） | [3] 編譯期報錯

### 560. `sv-cv-68` Q4 (SV)
- **Question**: 雖然 `for (int i = 0; i < 4; i++)` 中的 `i` 屬於 `automatic` 變數，為什麼在內部寫 `fork $display(i); join_none` 依然會印出四個 `4`？
- **Before**: [0] 因為 `$display` 永遠延遲 4 拍執行 | [1*] 因為 `i` 是在「整個 `for` 迴圈層級」配置一次，4 次迭代共享同一個 `i`；必須在 `fork` 區塊內另建 `automatic int idx = i;` 才會為每次迭代配置獨立副本 | [2] 因為 `i` 其實是 `static` 變數 | [3] 其實會正確印出 0, 1, 2, 3
- **After**: [0] 因為 `$display` 永遠延遲 4 拍執行 | [1*] 因為 `i` 是在「整個 `for` 迴圈層級」配置一次 | [2] 因為 `i` 其實是 `static` 變數 | [3] 其實會正確印出 0, 1, 2, 3

### 561. `sv-cv-68` Q5 (SV)
- **Question**: 在 `for` 迴圈步進式寫 `i++` 與 `++i`（單獨當成步進語句、未取其表達式值）時，兩者對迴圈結果有何差別？
- **Before**: [0] SystemVerilog 不支援前置 `++i` | [1] `++i` 會多執行一次 | [2*] 完全沒有差別，兩者皆在每輪主體結束後將 `i` 加 1 | [3] `++i` 會跳過 `i = 0` 的第一次迭代
- **After**: [0] SystemVerilog 不支援前置 `++i` | [1] `++i` 會多執行一次 | [2*] 完全沒有差別 | [3] `++i` 會跳過 `i = 0` 的第一次迭代

### 562. `sv-cv-69` Q2 (SV)
- **Question**: 在 `foreach (arr[i])` 迴圈主體內，若嘗試執行 `i = i + 1;` 想手動跳過下一個元素，會發生什麼事？
- **Before**: [0] 只在執行期警告 | [1*] 編譯期會報錯：`foreach` 宣告的索引變數 `i` 屬於唯讀迴圈變數，不可在主體內被修改（想跳過應改用 `if (...) continue;` 或改用 `for`） | [2] 導致無窮迴圈 | [3] 成功跳過下一個元素
- **After**: [0] 只在執行期警告 | [1*] 編譯期會報錯：`foreach` 宣告的索引變數 `i` 屬於唯讀迴圈變數 | [2] 導致無窮迴圈 | [3] 成功跳過下一個元素

### 563. `sv-cv-69` Q3 (SV)
- **Question**: 在 `foreach (q[i])` 遍歷一個 Queue `int q[$]` 的過程中，若於迴圈主體內呼叫 `q.delete(i);` 動態縮短 `q` 的長度，會造成什麼風險？
- **Before**: [0] `foreach` 會自動暫停並重算安全索引 | [1] 編譯期會主動報錯禁止 | [2*] 索引錯位並跳過相鄰元素（甚至越界行為未定義）；安全作法應改為由後往前 `for (int i = q.size()-1; i >= 0; i--)` 或使用 `q = q.find(x) with (keep_cond)` | [3] 完全安全無副作用
- **After**: [0] `foreach` 會自動暫停並重算安全索引 | [1] 編譯期會主動報錯禁止 | [2*] 索引錯位並跳過相鄰元素 | [3] 完全安全無副作用

### 564. `sv-cv-69` Q5 (SV)
- **Question**: 在三維陣列 `int cube[2][3][4];` 中，寫出 `foreach (cube[i, , k])`（中間維度留空不填變數名），代表什麼意思？
- **Before**: [0] 自動建立名為 `_` 的隱藏變數遍歷全部 3 維 | [1] 語法錯誤，不允許留空 | [2] 將中間維度固定為最大值 `2` | [3*] 跳過中間維度不遍歷（只對第 1 維與第 3 維做迭代，例如在主體內固定存取 `cube[i][0][k]`）
- **After**: [0] 自動建立名為 `_` 的隱藏變數遍歷全部 3 維 | [1] 語法錯誤，不允許留空 | [2] 將中間維度固定為最大值 `2` | [3*] 跳過中間維度不遍歷

### 565. `sv-cv-75` Q1 (SV)
- **Question**: 在 `always_comb` 與 `always_ff` 的撰寫慣例中，哪一種賦值運算子搭配是業界 RTL 黃金準則？
- **Before**: [0*] `always_comb` 使用阻塞賦值 `=`；`always_ff` 使用非阻塞賦值 `<=`（且兩者絕不混用於同一個輸出變數） | [1] `always_comb` 用 `<=`、`always_ff` 用 `=` | [2] 兩者一律全部用 `=` | [3] 兩者一律全部用 `<=`
- **After**: [0*] `always_comb` 使用阻塞賦值 `=` | [1] `always_comb` 用 `<=`、`always_ff` 用 `=` | [2] 兩者一律全部用 `=` | [3] 兩者一律全部用 `<=`

### 566. `sv-cv-75` Q2 (SV)
- **Question**: 若在 `always_comb` 中呼叫了一個模組內函式 `y = calc(a);`，而 `calc` 內部除了讀取參數 `a` 之外還直接讀取了外部訊號 `mode`，當只有 `mode` 發生變化時 `always_comb` 會重新觸發嗎？
- **Before**: [0] 只在 `posedge clk` 時才更新 | [1] 會觸發編譯錯誤，禁止在 `always_comb` 呼叫函式 | [2*] 會！IEEE 1800 規定 `always_comb` 會遞迴展開所呼叫函式的內部讀取變數加入敏感清單（傳統 `always @(*)` 則不會！） | [3] 不會，必須把 `mode` 寫成參數傳進去
- **After**: [0] 只在 `posedge clk` 時才更新 | [1] 會觸發編譯錯誤，禁止在 `always_comb` 呼叫函式 | [2*] 會，IEEE 1800 規定 `always_comb` 會遞迴展開所呼叫函式的內部讀取變數加入敏感清單 | [3] 不會，必須把 `mode` 寫成參數傳進去

### 567. `sv-cv-75` Q4 (SV)
- **Question**: 如果在 `always_comb` 區塊內，某變數 `tmp` 被先寫入再讀取（例如 `tmp = a & b; y = tmp | c;`），`tmp` 是否會被加入該 `always_comb` 的敏感清單而造成自我無限觸發？
- **Before**: [0] 必須把 `tmp` 改成非阻塞賦值 `<=` | [1] 編譯期禁止在 `always_comb` 內使用中間變數 | [2*] 不會！IEEE 1800 明確規定，若變數在區塊內「先寫後讀」或僅為區塊內局部變數，不會被納入敏感清單造成自我觸發 | [3] 會造成零延遲無窮迴圈
- **After**: [0] 必須把 `tmp` 改成非阻塞賦值 `<=` | [1] 編譯期禁止在 `always_comb` 內使用中間變數 | [2*] 不會，IEEE 1800 明確規定 | [3] 會造成零延遲無窮迴圈

### 568. `sv-cv-75` Q5 (SV)
- **Question**: 在模組中同時寫了 `always_ff @(posedge clk) q <= d;` 與 `initial q = 1'b0;`（企圖在模擬開頭給 `q` 初值），在嚴格遵守 IEEE 1800 的模擬器下可能發生什麼？
- **Before**: [0*] 違反「`always_ff` 驅動的變數不得再被其他過程塊賦值」的單驅動規則，可能報錯或警告！（正反器初值應透過 Reset 分支給予，而非另外寫 `initial`） | [1] 完全合法且推薦用於所有 ASIC 設計 | [2] 會把 `always_ff` 自動轉成 `always_latch` | [3] `initial` 會永久覆蓋 `always_ff`
- **After**: [0*] 違反「`always_ff` 驅動的變數不得再被其他過程塊賦值」的單驅動規則，可能報錯或警告 | [1] 完全合法且推薦用於所有 ASIC 設計 | [2] 會把 `always_ff` 自動轉成 `always_latch` | [3] `initial` 會永久覆蓋 `always_ff`

### 569. `sv-ch4` Q5 (SV)
- **Question**: 類別的 `static` 函式（如 `static function int get_total_count()`）內部為何不能直接存取非 static 成員變數（如 `this.addr`）？
- **Before**: [0] `static` 方法僅能由 `always` 區塊呼叫 | [1] 非 `static` 變數無法在函式內讀取 | [2] 語法禁止 `static` 函式回傳整數 | [3*] 因為 `static` 方法屬於類別本身，沒有 `this` 指標
- **After**: [0] `static` 方法僅能由 `always` 區塊呼叫 | [1] 非 `static` 變數無法在函式內讀取 | [2] 語法禁止 `static` 函式回傳整數 | [3*] 因為 `static` 方法屬於類別本身

### 570. `sv-ch50` Q1 (SV)
- **Question**: 在大型 VIP 驗證架構中，與直接透過「繼承覆寫整個 Driver（`class ErrDriver extends EthDriver`）」相比，使用 **Callback 設計模式** 最大的架構優勢為何？
- **Before**: [0] 可省去虛擬函式查表加快模擬 | [1*] 不改動核心程式碼，可自由疊加並動態啟停多個正交功能 | [2] 可直接合成為硬體驗證電路 | [3] 完全不需使用 `virtual` 方法
- **After**: [0] 可省去虛擬函式查表加快模擬 | [1*] 不改動核心程式碼 | [2] 可直接合成為硬體驗證電路 | [3] 完全不需使用 `virtual` 方法

### 571. `sv-cv-76` Q1 (SV)
- **Question**: 比較 `module` 與 `class` 在 SystemVerilog 模擬生命週期上的根本差異，下列何者正確？
- **Before**: [0] `class` 可以直接合成為實體矽晶片電路 | [1] `module` 支援繼承 (`extends`) 與多型 (`virtual`) | [2] `class` 內部可以直接宣告 `always_ff` 與 `assign` | [3*] `module` 是編譯/Elaboration 期即固定存在的靜態硬體實體，貫穿整個模擬；`class` 物件是執行期動態 `new()` 配置在 Heap 上、隨時可新建與自動回收
- **After**: [0] `class` 可以直接合成為實體矽晶片電路 | [1] `module` 支援繼承 (`extends`) 與多型 (`virtual`) | [2] `class` 內部可以直接宣告 `always_ff` 與 `assign` | [3*] `module` 是編譯/Elaboration 期即固定存在的靜態硬體實體，貫穿整個模擬

### 572. `sv-cv-76` Q2 (SV)
- **Question**: 如果在 `module` 內宣告了 `myPacket pkt0;`（尚未呼叫 `pkt0 = new();`）就直接呼叫 `pkt0.display();`，會發生什麼事？
- **Before**: [0] 自動建立一個預設物件並印出全 0 | [1] 編譯期一定報錯 | [2*] 執行期發生 Null Object Access 致命錯誤（因為類別變數只是 Handle，未 `new()` 前預設值為 `null`！） | [3] 靜默跳過不執行
- **After**: [0] 自動建立一個預設物件並印出全 0 | [1] 編譯期一定報錯 | [2*] 執行期發生 Null Object Access 致命錯誤 | [3] 靜默跳過不執行

### 573. `sv-cv-76` Q4 (SV)
- **Question**: 關於 `class` 內宣告的屬性（如 `bit [7:0] data;`）與 `logic [7:0] bus;`，在呼叫 `new()` 配置物件後未額外賦值時，兩者的初始值分別為何？
- **Before**: [0*] `data` 為 `8'h00`（2-state 預設 0），`bus` 為 `8'hxx`（4-state 預設 X） | [1] 兩者皆為 `X` | [2] 兩者皆自動清零為 `0` | [3] 隨機垃圾值
- **After**: [0*] `data` 為 `8'h00` | [1] 兩者皆為 `X` | [2] 兩者皆自動清零為 `0` | [3] 隨機垃圾值

### 574. `sv-cv-76` Q5 (SV)
- **Question**: 在 SystemVerilog `class` 內部，預設存取權限（未寫 `local` 或 `protected`）為何？
- **Before**: [0] `private`（如同 C++ `class` 預設私有） | [1] `protected` | [2*] `public`（公開，任何持有該物件 Handle 的外部程式皆可直接存取） | [3] `local`
- **After**: [0] `private`（如同 C++ `class` 預設私有） | [1] `protected` | [2*] `public` | [3] `local`

### 575. `sv-cv-85` Q1 (SV)
- **Question**: 在 `class C; static int s = 0; int n = 0; static function void f(); ... endfunction endclass` 中，下列哪一行寫在 `f()` 內部會導致編譯錯誤？
- **Before**: [0] `C tmp = new(); tmp.n = 5;` | [1*] `n = 5;`（`static` 方法沒有 `this` 指標，無法直接存取非 static 實例變數 `n`！） | [2] `s = 5;` | [3] `int local_tmp = s + 1;`
- **After**: [0] `C tmp = new(); tmp.n = 5;` | [1*] `n = 5;` | [2] `s = 5;` | [3] `int local_tmp = s + 1;`

### 576. `sv-cv-85` Q3 (SV)
- **Question**: 在類別中撰寫 `static function void foo(); int k = 0; k++; $display(k); endfunction`，連續呼叫兩次 `C::foo(); C::foo();`，螢幕印出什麼？
- **Before**: [0] 依序印出 `1`、`2` | [1] 兩次都印出 `0` | [2*] 兩次都印出 `1`！（類別方法前的 `static` 修飾的是「方法屬於類別」，其內部區域變數 `k` 預設仍為 `automatic`，每次呼叫重新初始化為 0！） | [3] 編譯期報錯
- **After**: [0] 依序印出 `1`、`2` | [1] 兩次都印出 `0` | [2*] 兩次都印出 `1` | [3] 編譯期報錯

### 577. `sv-cv-85` Q4 (SV)
- **Question**: 在驗證平台的同一個模擬中，如果多個測試序列連續跑而沒有重置 `TrackedTxn::next_id`，會發生什麼現象？
- **Before**: [0] `static` 變數在 100ns 後自動歸零 | [1*] `static` 變數的數值會貫穿整場模擬持續保留累計（不會隨物件被 GC 回收而歸零），必要時需提供 `reset_stats()` 手動重置 | [2] 每次進入新的 `initial` 區塊都會自動歸零 | [3] 只要所有物件都被 GC 回收，`static` 變數就會自動歸零
- **After**: [0] `static` 變數在 100ns 後自動歸零 | [1*] `static` 變數的數值會貫穿整場模擬持續保留累計 | [2] 每次進入新的 `initial` 區塊都會自動歸零 | [3] 只要所有物件都被 GC 回收，`static` 變數就會自動歸零

### 578. `sv-cv-85` Q5 (SV)
- **Question**: 能否將一個類別的 `static` 方法宣告為 `virtual`（例如 `virtual static function void foo();`）？
- **Before**: [0] 只有在 `virtual class` 裡才可以 | [1] 只要不存取 `this` 就可以 | [2*] 不能！`virtual` 需要物件實例的 vtable 動態派發，而 `static` 方法與實例無關，IEEE 1800 禁止兩者並用 | [3] 可以，子類覆寫後可實現靜態多型
- **After**: [0] 只有在 `virtual class` 裡才可以 | [1] 只要不存取 `this` 就可以 | [2*] 不能，`virtual` 需要物件實例的 vtable 動態派發 | [3] 可以，子類覆寫後可實現靜態多型

### 579. `sv-cv-140` Q1 (SV)
- **Question**: 在類別 `class Pkt; int addr; static int cnt; endclass` 中，下列哪一種存取寫法會導致編譯錯誤？
- **Before**: [0] `Pkt p = new(); p.cnt;` | [1] `Pkt::cnt` | [2*] `Pkt::addr`（非 static 實例變數必須透過具體物件 Handle 以點號 `p.addr` 存取，絕不可用 `::`！） | [3] `Pkt p = new(); p.addr;`
- **After**: [0] `Pkt p = new(); p.cnt;` | [1] `Pkt::cnt` | [2*] `Pkt::addr` | [3] `Pkt p = new(); p.addr;`

### 580. `sv-cv-140` Q2 (SV)
- **Question**: 在 UVM 常見寫法 `my_txn tr = my_txn::type_id::create("tr");` 中，這行連續出現兩次 `::`，各自的作用是什麼？
- **Before**: [0] 只是巨集展開的裝飾符號 | [1] 兩次 `::` 都是在存取不同的 `package` | [2] 第一個 `::` 是多型呼叫，第二個 `::` 是建構子 | [3*] 第一個 `::` 存取 `my_txn` 類別內嵌的型別別名 `type_id`（即 `uvm_object_registry` 特化類）；第二個 `::` 呼叫該特化類的靜態工廠方法 `create()`！
- **After**: [0] 只是巨集展開的裝飾符號 | [1] 兩次 `::` 都是在存取不同的 `package` | [2] 第一個 `::` 是多型呼叫，第二個 `::` 是建構子 | [3*] 第一個 `::` 存取 `my_txn` 類別內嵌的型別別名 `type_id`

### 581. `sv-cv-140` Q4 (SV)
- **Question**: 若 `class Base; static int x = 1; endclass`、`class Sub extends Base; static int x = 2; endclass`，在 `Sub` 類別內部想讀取父類被遮蔽的靜態變數 `Base::x`，應寫成？
- **Before**: [0] `local::x` | [1] `this::x` | [2] `super::x` | [3*] `Base::x`（透過父類名稱搭配 `::` 明確解析；在靜態方法中也完全適用！）
- **After**: [0] `local::x` | [1] `this::x` | [2] `super::x` | [3*] `Base::x`

### 582. `sv-cv-140` Q5 (SV)
- **Question**: 若在類別內定義了 `typedef enum { RED, BLUE } color_e;`，外部程式想不透過實例就直接引用列舉常數 `BLUE`，應如何寫？
- **Before**: [0*] `MyClass::BLUE`（或 `pkg::MyClass::BLUE`） | [1] 無法在類別外部引用該列舉常數 | [2] `color_e::BLUE` | [3] `MyClass.BLUE`
- **After**: [0*] `MyClass::BLUE` | [1] 無法在類別外部引用該列舉常數 | [2] `color_e::BLUE` | [3] `MyClass.BLUE`

### 583. `sv-cv-99` Q2 (SV)
- **Question**: 比較類別內宣告 `constraint c_opt;`（不帶 `extern` 也沒大括號）與 `extern constraint c_req;`（帶 `extern`），若最終沒有在類別外部提供定義，兩者有何差異？
- **Before**: [0*] `extern constraint c_req;` 缺少外部定義會直接**報錯**；不帶 `extern` 的 `constraint c_opt;` 缺少外部定義僅被視為空約束（方便專案選配覆寫檔） | [1] 兩者行為 100% 相同 | [2] 不帶 `extern` 的寫法是非法語法 | [3] `extern` 缺少定義只會靜默忽略
- **After**: [0*] `extern constraint c_req;` 缺少外部定義會直接**報錯** | [1] 兩者行為 100% 相同 | [2] 不帶 `extern` 的寫法是非法語法 | [3] `extern` 缺少定義只會靜默忽略

### 584. `sv-cv-99` Q4 (SV)
- **Question**: 若在同一個類別中意外寫了兩個完全同名的約束區塊 `constraint c_a { x < 10; }` 與 `constraint c_a { x > 2; }`，編譯器會怎麼處理？
- **Before**: [0] 只在執行期警告 | [1] 後寫的自動覆蓋先寫的 | [2] 自動把兩個 `c_a` 合併成 AND | [3*] 編譯期報錯（Duplicate identifier `c_a`）！同名覆寫僅限「子類覆寫父類」，同一類別內約束名稱必須唯一
- **After**: [0] 只在執行期警告 | [1] 後寫的自動覆蓋先寫的 | [2] 自動把兩個 `c_a` 合併成 AND | [3*] 編譯期報錯，同名覆寫僅限「子類覆寫父類」

### 585. `sv-cv-99` Q5 (SV)
- **Question**: 為何建議為每組邏輯獨立的規則分別命名獨立的 `constraint` 區塊（例如拆成 `c_addr_align`、`c_addr_range`、`c_burst_len`），而不是全部塞進一個巨型 `constraint c_all`？
- **Before**: [0*] 拆分命名後，測試用例才能透過 `c_addr_align.constraint_mode(0)` 精準關閉單一規則做錯誤注入，或在子類單獨覆寫某一條規則而不破壞其餘約束！ | [1] 因為單一 `constraint` 區塊最多只能寫 5 行 | [2] 拆分後模擬器能自動多核心平行求解 | [3] 因為 `c_all` 是保留關鍵字
- **After**: [0*] 拆分命名後，測試用例才能透過 `c_addr_align.constraint_mode(0)` 精準關閉單一規則做錯誤注入 | [1] 因為單一 `constraint` 區塊最多只能寫 5 行 | [2] 拆分後模擬器能自動多核心平行求解 | [3] 因為 `c_all` 是保留關鍵字

### 586. `sv-cv-101` Q1 (SV)
- **Question**: 在 `rand bit [7:0] x; constraint c { x inside { [10:15], 20 }; }` 中，變數 `x` 總共有幾種合法取值？
- **Before**: [0] `2` 種 | [1*] `7` 種（`10, 11, 12, 13, 14, 15, 20`，`[lo:hi]` 為包含兩端點的閉區間） | [2] `6` 種（不含 15） | [3] `5` 種（不含 10 與 15）
- **After**: [0] `2` 種 | [1*] `7` 種（`10, 11, 12, 13, 14, 15, 20` | [2] `6` 種（不含 15） | [3] `5` 種（不含 10 與 15）

### 587. `sv-cv-101` Q2 (SV)
- **Question**: 在約束中若寫成 `x inside { [20:10] };`（下界大於上界），依 IEEE 1800 規範這個區間代表什麼？
- **Before**: [0*] 代表**空集合 (Empty Range)**！因此若沒有其他值，整條 `inside` 約束永遠為假並導致 UNSAT（注意與陣列宣告 `[7:0]` 不同！） | [1] 自動交換變成 `[10:20]` | [2] 編譯期語法錯誤 | [3] 代表 0..10 與 20..255
- **After**: [0*] 代表**空集合 (Empty Range)** | [1] 自動交換變成 `[10:20]` | [2] 編譯期語法錯誤 | [3] 代表 0..10 與 20..255

### 588. `sv-cv-101` Q4 (SV)
- **Question**: 在 `x inside { [$:10] }`（下界使用 `$` 符號）中，`$` 代表什麼數值？
- **Before**: [0] 代表 Queue 的最後索引 | [1] 代表無限大而編譯報錯 | [2*] 代表 `x` 該資料型別所能表示的**最小值**（例如 `bit [7:0]` 為 `0`、`byte` 為 `-128`）；同理 `[200:$]` 中的 `$` 代表該型別最大值 | [3] 代表隨機數
- **After**: [0] 代表 Queue 的最後索引 | [1] 代表無限大而編譯報錯 | [2*] 代表 `x` 該資料型別所能表示的**最小值** | [3] 代表隨機數

### 589. `sv-cv-101` Q5 (SV)
- **Question**: 除了用於 `constraint` 區塊，能否在一般 `if` 條件判斷中使用 `inside` 運算子（如 `if (opcode inside { 8'h01, [8'h10:8'h1F] })`）？
- **Before**: [0] 不行，一般 `if` 只能用 `==` 與 `||` | [1] 不行，`inside` 僅限於 `constraint` 區塊內使用 | [2] 只有在 `covergroup` 裡才可以用 | [3*] 可以，在一般過程程式碼中 `inside` 同樣合法且非常好用（而且右側同樣支援 `?` 通配符比對）
- **After**: [0] 不行，一般 `if` 只能用 `==` 與 `||` | [1] 不行，`inside` 僅限於 `constraint` 區塊內使用 | [2] 只有在 `covergroup` 裡才可以用 | [3*] 可以，在一般過程程式碼中 `inside` 同樣合法且非常好用

### 590. `sv-cv-108` Q1 (SV)
- **Question**: 當對物件執行 `tr.constraint_mode(0);`（關閉所有類別內約束）後，呼叫 `tr.randomize() with { addr == 16'h1234; }`，其中的 inline `with` 約束還會生效嗎？
- **Before**: [0] `addr` 會變成完全無約束隨機 | [1] 不會生效，連 inline `with` 也會一併關閉 | [2*] 會生效！`constraint_mode(0)` 只關閉類別內已定義的約束區塊，絕不會關閉該次呼叫額外傳入的 inline `with` 約束 | [3] 會報編譯錯誤
- **After**: [0] `addr` 會變成完全無約束隨機 | [1] 不會生效，連 inline `with` 也會一併關閉 | [2*] 會生效，`constraint_mode(0)` 只關閉類別內已定義的約束區塊 | [3] 會報編譯錯誤

### 591. `sv-cv-108` Q2 (SV)
- **Question**: 在物件上呼叫 `int st = tr.constraint_mode();`（物件級不傳引數企圖查詢狀態）會發生什麼？
- **Before**: [0] 回傳目前啟用中的約束個數 | [1*] 編譯期會報錯：物件級 `tr.constraint_mode(bit on_off)` 必須傳入 `0` 或 `1`；唯有單一約束區塊 `tr.c_name.constraint_mode()` 才支援無引數查詢回傳 `0`/`1` | [2] 正常編譯並回傳最後一條約束的狀態 | [3] 若全部開啟回傳 `1`，否則回傳 `0`
- **After**: [0] 回傳目前啟用中的約束個數 | [1*] 編譯期會報錯：物件級 `tr.constraint_mode(bit on_off)` 必須傳入 `0` 或 `1` | [2] 正常編譯並回傳最後一條約束的狀態 | [3] 若全部開啟回傳 `1`，否則回傳 `0`

### 592. `sv-cv-108` Q3 (SV)
- **Question**: 比較 `tr.c_aligned.constraint_mode(0);` 與 `tr.addr.rand_mode(0);` 的根本差異為何？
- **Before**: [0] 兩者功能完全相同 | [1] 前者會把 `addr` 清零，後者不會 | [2*] 前者關閉「規則限制」（`addr` 仍會被隨機化，只是不受該規則限制）；後者關閉「變數隨機化」（`addr` 數值凍結不變，但仍受啟用中的規則檢查） | [3] 後者會把所有用到 `addr` 的約束自動關閉
- **After**: [0] 兩者功能完全相同 | [1] 前者會把 `addr` 清零，後者不會 | [2*] 前者關閉「規則限制」；後者關閉「變數隨機化」 | [3] 後者會把所有用到 `addr` 的約束自動關閉

### 593. `sv-cv-108` Q5 (SV)
- **Question**: 若在 `Base` 類別定義了 `constraint c_a { ... }`，子類 `Child extends Base` 沒有覆寫 `c_a`，透過 `Child` 實例執行 `child.c_a.constraint_mode(0);` 是否合法？
- **Before**: [0] 非法，只能在父類方法內呼叫 | [1] 會連帶關閉所有其他 `Child` 實例 | [2*] 完全合法！子類繼承父類所有非 local 約束區塊，可直接對其呼叫 `constraint_mode(0/1)` | [3] 必須寫 `child.super.c_a.constraint_mode(0)`
- **After**: [0] 非法，只能在父類方法內呼叫 | [1] 會連帶關閉所有其他 `Child` 實例 | [2*] 完全合法，子類繼承父類所有非 local 約束區塊 | [3] 必須寫 `child.super.c_a.constraint_mode(0)`

### 594. `sv-ch14` Q2 (SV)
- **Question**: 關於 `sem.get(n)` 與 `sem.try_get(n)` 的回傳型別與行為差異，下列何者正確？
- **Before**: [0*] `get` 為阻塞 `task`；`try_get` 為非阻塞 `function` | [1] 兩者皆為非阻塞 `function`，因此皆可在 `function` 內呼叫 | [2] 兩者皆為阻塞 `task`，差別僅在於 `try_get` 有逾時限制 | [3] `try_get(n)` 在鑰匙不足時會先拿走剩餘鑰匙再回傳 0
- **After**: [0*] `get` 為阻塞 `task` | [1] 兩者皆為非阻塞 `function`，因此皆可在 `function` 內呼叫 | [2] 兩者皆為阻塞 `task`，差別僅在於 `try_get` 有逾時限制 | [3] `try_get(n)` 在鑰匙不足時會先拿走剩餘鑰匙再回傳 0

### 595. `sv-ch22` Q2 (SV)
- **Question**: 比較 `p.await()` 與 `wait fork;` 的行為差異，下列何者正確？
- **Before**: [0] `p.await()` 只能用來喚醒處於 `SUSPENDED` 狀態的執行緒 | [1] 兩者作用範圍完全相同，皆會等待所有子執行緒結束 | [2] `p.await()` 在等待 `p` 結束後會自動將其他子執行緒 `kill()` | [3*] `p.await()` 只等單一執行緒 `p`；`wait fork` 等所有子執行緒
- **After**: [0] `p.await()` 只能用來喚醒處於 `SUSPENDED` 狀態的執行緒 | [1] 兩者作用範圍完全相同，皆會等待所有子執行緒結束 | [2] `p.await()` 在等待 `p` 結束後會自動將其他子執行緒 `kill()` | [3*] `p.await()` 只等單一執行緒 `p`

### 596. `sv-cv-121` Q1 (SV)
- **Question**: 當頂層 `tb_top` 同時實例化 `master_m u_m(u_if);` 與 `slave_m u_s(u_if);`（共用同一個 `u_if` 實例），兩個模組內部都讀寫 `bus.req` 與 `bus.gnt` 時，訊號是如何傳遞的？
- **Before**: [0] `u_m` 與 `u_s` 各自拿到一份獨立複製的 `u_if`，互不連通 | [1] 必須在頂層額外寫 `assign u_s.bus = u_m.bus;` | [2*] 兩者實際上連接到同一個 `u_if` 實例的訊號實體，因此 `u_m` 驅動的 `bus.req` 立即被 `u_s` 看到，而 `u_s` 驅動的 `bus.gnt` 也立即被 `u_m` 看到 | [3] 一個 `interface` 實例只能接在一個 `module` 上
- **After**: [0] `u_m` 與 `u_s` 各自拿到一份獨立複製的 `u_if`，互不連通 | [1] 必須在頂層額外寫 `assign u_s.bus = u_m.bus;` | [2*] 兩者實際上連接到同一個 `u_if` 實例的訊號實體 | [3] 一個 `interface` 實例只能接在一個 `module` 上

### 597. `sv-cv-121` Q2 (SV)
- **Question**: 在沒有 `modport` 限制的情況下，若 `master_m` 與 `slave_m` 不小心**都**在各自的 `always_ff` 中對 `bus.cmd`（宣告為 `logic`）進行賦值，編譯/模擬器會發生什麼？
- **Before**: [0] 完全合法 | [1] 後實例化的模組覆蓋前者且無警告 | [2*] 因 `logic` 不允許多個 `always_ff` 同時驅動，會觸發多驅動衝突錯誤（而若先加上 `modport`，編譯期更能明確指出哪一方違反了 `input` 方向限制！） | [3] 兩者自動做 OR 合併
- **After**: [0] 完全合法 | [1] 後實例化的模組覆蓋前者且無警告 | [2*] 因 `logic` 不允許多個 `always_ff` 同時驅動 | [3] 兩者自動做 OR 合併

### 598. `sv-cv-121` Q4 (SV)
- **Question**: 將一個 `interface` 實例連線到使用獨立訊號埠的舊版 Verilog-2001 DUT（例如 `old_dut(.clk(u_if.clk), .req(u_if.req), .gnt(u_if.gnt))`）是否合法？
- **Before**: [0] 只能在 Gate-level 模擬使用 | [1] 非法，必須把 `u_if` 的每個訊號先 `assign` 到獨立 `wire` 再接 | [2*] 完全合法！這是把現代 SV/UVM 驗證平台對接到既有的傳統 Verilog RTL（不修改 RTL 埠定義）最常見的實戰接法！ | [3] 非法，`interface` 只能接有 `interface` 埠的新版 SV 模組
- **After**: [0] 只能在 Gate-level 模擬使用 | [1] 非法，必須把 `u_if` 的每個訊號先 `assign` 到獨立 `wire` 再接 | [2*] 完全合法，這是把現代 SV/UVM 驗證平台對接到既有的傳統 Verilog RTL最常見的實戰接法 | [3] 非法，`interface` 只能接有 `interface` 埠的新版 SV 模組

### 599. `sv-cv-121` Q5 (SV)
- **Question**: 下列關於 `interface` 可合成性的敘述，何者正確？
- **Before**: [0] `interface` 合成後會額外增加多餘的延遲暫存器 | [1] 所有 `interface` 都是純驗證語法，絕對無法合成 | [2*] 現代綜合工具（Design Compiler / Genus / Vivado）完全支援包含訊號、`parameter`、`modport` 與純組合/循序邏輯的 `interface`（只需將非可合成的 `clocking`/SVA 用 `` `ifndef SYNTHESIS `` 隔離） | [3] 只有不含 `modport` 的 `interface` 才能合成
- **After**: [0] `interface` 合成後會額外增加多餘的延遲暫存器 | [1] 所有 `interface` 都是純驗證語法，絕對無法合成 | [2*] 現代綜合工具完全支援包含訊號、`parameter`、`modport` 與純組合/循序邏輯的 `interface` | [3] 只有不含 `modport` 的 `interface` 才能合成

### 600. `sv-cv-123` Q2 (SV)
- **Question**: 假設時脈正緣發生在 `15ns`，`clocking cb` 設定了 `default input #2ns output #3ns;`。當 Testbench 在 `@(cb)`（15ns）讀取 `cb.ack` 與驅動 `cb.req <= 1'b1;` 時，取樣點與實體線更新點分別在何時？
- **Before**: [0] 兩者都在 `15ns` | [1*] 取樣點在 `13ns`（正緣前 2ns），實體線 `req` 更新點在 `18ns`（正緣後 3ns） | [2] 取樣點在 `17ns`，更新點在 `12ns` | [3] 取樣點在 `15ns`，更新點在 `20ns`
- **After**: [0] 兩者都在 `15ns` | [1*] 取樣點在 `13ns` | [2] 取樣點在 `17ns`，更新點在 `12ns` | [3] 取樣點在 `15ns`，更新點在 `20ns`

### 601. `sv-cv-123` Q3 (SV)
- **Question**: 在 `clocking cb @(posedge clk);` 內部設定 `input #0 sig;`（零輸入偏移）時，`cb.sig` 會在該時脈緣的哪個事件區間被取樣？
- **Before**: [0] 與 `#1step` 完全相同 | [1] Preponed 區間 | [2] Postponed 區間 | [3*] Observed 區間（即當拍 RTL 的 Active/NBA 更新**之後**的值！不同於 `#1step` 是取更新之前的值！）
- **After**: [0] 與 `#1step` 完全相同 | [1] Preponed 區間 | [2] Postponed 區間 | [3*] Observed 區間

### 602. `sv-cv-123` Q4 (SV)
- **Question**: 在同一個 `clocking` 區塊中，能否為個別訊號覆寫 `default` 設定的 Skew（例如 `default input #1step; input #2ns special_sig;`）？
- **Before**: [0*] 可以！個別訊號前指定的 Skew（甚至指定 `input posedge` / `negedge`）會覆寫該訊號的 `default` 設定 | [1] 編譯期報錯 | [2] 不行，整個 Clocking Block 所有輸入必須共用同一個 Skew | [3] 只能覆寫 `output` 不能覆寫 `input`
- **After**: [0*] 可以，個別訊號前指定的 Skew會覆寫該訊號的 `default` 設定 | [1] 編譯期報錯 | [2] 不行，整個 Clocking Block 所有輸入必須共用同一個 Skew | [3] 只能覆寫 `output` 不能覆寫 `input`

### 603. `sv-cv-123` Q5 (SV)
- **Question**: 下列哪個區域或結構內部**允許**宣告 `clocking` 區塊？
- **Before**: [0*] `module`、`interface`、`program` 與 `checker`（但**不可**宣告在 `class`、`package` 或 `function`/`task` 內部！） | [1] 任何地方包含 `function` 內皆可宣告 | [2] 只能宣告在 `class` 內部 | [3] 只能宣告在 `package` 內部
- **After**: [0*] `module`、`interface`、`program` 與 `checker` | [1] 任何地方包含 `function` 內皆可宣告 | [2] 只能宣告在 `class` 內部 | [3] 只能宣告在 `package` 內部

### 604. `sv-ch10` Q7 (SV)
- **Question**: 單 bit sig 在連續三個有效 SVA 取樣點的值依序為 0、x、1。僅比較第 2 與第 3 拍的 $rose(sig)（不討論第一拍之前的歷史值），何者正確？
- **Before**: [0] 第 2 拍與第 3 拍的 `$rose(sig)` 皆為真 | [1] 兩拍皆不會為真，因狀態轉換過程經過 `x` | [2] 僅第 2 拍為真，因已離開原本的邏輯 `0` | [3*] 僅第 3 拍為真（`x` 轉 `1` 符合 `$rose`）
- **After**: [0] 第 2 拍與第 3 拍的 `$rose(sig)` 皆為真 | [1] 兩拍皆不會為真，因狀態轉換過程經過 `x` | [2] 僅第 2 拍為真，因已離開原本的邏輯 `0` | [3*] 僅第 3 拍為真

### 605. `sv-cv-117` Q1 (SV)
- **Question**: 當協定延遲是不固定的 `##[1:8]` 且要求「收到 `ack` 當拍的 `rdata` 必須等於當初發 `req` 那拍的 `wdata`」，為何無法只靠 `$past(wdata, N)` 解決而必須使用 SVA 區域變數 (Local Variable)？
- **Before**: [0*] 因為 `$past(expr, N)` 的延遲拍數 `N` 必須是編譯期常數，無法適應動態變化的 1..8 拍；而區域變數 `(req, v = wdata)` 會替每次啟動的 Attempt 獨立保存快照直到 `ack` 到來！ | [1] 因為 `$past` 只能存 1-bit 訊號 | [2] 因為 SVA 區域變數可以存無限長度陣列 | [3] 因為 `$past` 不能用在 `|->` 後件
- **After**: [0*] 因為 `$past(expr, N)` 的延遲拍數 `N` 必須是編譯期常數 | [1] 因為 `$past` 只能存 1-bit 訊號 | [2] 因為 SVA 區域變數可以存無限長度陣列 | [3] 因為 `$past` 不能用在 `|->` 後件

### 606. `sv-cv-117` Q2 (SV)
- **Question**: 在 `property` 或 `sequence` 中替區域變數賦值（Sequence Match Item）時，下列哪種語法是 IEEE 1800 正確寫法？
- **Before**: [0] `if (trigger_expr) local_var = bus_data;` | [1] `trigger_expr ##0 begin local_var = bus_data; end` | [2*] `(trigger_expr, local_var = bus_data)`（用小括號包裹，條件與賦值之間以逗號 `,` 分隔） | [3] `trigger_expr && (local_var = bus_data)`
- **After**: [0] `if (trigger_expr) local_var = bus_data;` | [1] `trigger_expr ##0 begin local_var = bus_data; end` | [2*] `(trigger_expr, local_var = bus_data)` | [3] `trigger_expr && (local_var = bus_data)`

### 607. `sv-cv-117` Q3 (SV)
- **Question**: 若將一個常用時序模式抽成帶參數的 `sequence s_req_ack(r, a, int min_d, int max_d); r ##[min_d:max_d] a; endsequence`，參數 `min_d` 與 `max_d` 在實例化傳入時必須滿足什麼限制？
- **Before**: [0] 可以是任意執行期隨機變數 | [1] 只能傳入 `1` 或 `2` | [2] `sequence` 不支援任何參數 | [3*] 延遲上下界 `min_d`、`max_d` 必須是編譯期/Elaboration 期常數（不可傳入執行期會動態變動的變數）
- **After**: [0] 可以是任意執行期隨機變數 | [1] 只能傳入 `1` 或 `2` | [2] `sequence` 不支援任何參數 | [3*] 延遲上下界 `min_d`、`max_d` 必須是編譯期/Elaboration 期常數

### 608. `sv-cv-117` Q4 (SV)
- **Question**: 如果同時啟動了兩條重疊的 `p_var_latency_data` 評估嘗試（T1 捕獲 `din=0x10`，T2 捕獲 `din=0x20`），T2 的賦值會覆蓋 T1 的 `saved_d` 嗎？
- **Before**: [0*] 不會！每一個並發啟動的 Attempt 各自擁有獨立的 `saved_d` 實例，兩者完全隔離互不汙染 | [1] T2 會被迫等待 T1 結束才開始 | [2] 會造成編譯錯誤 | [3] 會，所有 Attempt 共用同一份靜態 `saved_d`
- **After**: [0*] 不會，每一個並發啟動的 Attempt 各自擁有獨立的 `saved_d` 實例 | [1] T2 會被迫等待 T1 結束才開始 | [2] 會造成編譯錯誤 | [3] 會，所有 Attempt 共用同一份靜態 `saved_d`

### 609. `sv-ch23` Q3 (SV)
- **Question**: 當需要把一個「執行期才決定長度」的 SV 動態陣列 `byte unsigned payload[]` 傳給 C 函式時，DPI-C 採用什麼機制？
- **Before**: [0] DPI-C 規範禁止傳遞任何未固定長度的動態陣列 | [1] 必須先在 SV 端序列化為字串或暫存檔再由 C 讀取 | [2] 由模擬器編譯階段自動封裝轉換為 C++ `std::vector` | [3*] Open Array（C 端以 `svOpenArrayHandle` 存取）
- **After**: [0] DPI-C 規範禁止傳遞任何未固定長度的動態陣列 | [1] 必須先在 SV 端序列化為字串或暫存檔再由 C 讀取 | [2] 由模擬器編譯階段自動封裝轉換為 C++ `std::vector` | [3*] Open Array

### 610. `sv-ch23` Q5 (SV)
- **Question**: 為什麼一般情況下建議在 DPI-C 介面盡量傳遞 2-state 型別（如 `bit [31:0]` / `int`）而非 4-state `logic [31:0]`？
- **Before**: [0*] 2-state 直映 C 原生整數；4-state 須解碼 `svLogicVecVal` | [1] 標準 C 語言不支援 32-bit 整數運算，只能透過位元陣列模擬 | [2] 在 DPI-C 函式原型宣告中使用 `logic` 會直接導致編譯期報錯 | [3] IEEE 1800 的 DPI-C 規範完全不支援任何 4-state 型別參數傳遞
- **After**: [0*] 2-state 直映 C 原生整數 | [1] 標準 C 語言不支援 32-bit 整數運算，只能透過位元陣列模擬 | [2] 在 DPI-C 函式原型宣告中使用 `logic` 會直接導致編譯期報錯 | [3] IEEE 1800 的 DPI-C 規範完全不支援任何 4-state 型別參數傳遞

### 611. `sv-cv-52` Q1 (SV)
- **Question**: 在標準分層式驗證平台架構中，為何嚴格規定 Monitor 必須保持「被動 (Passive)」，絕不對 DUT 介面訊號進行驅動？
- **Before**: [0*] 當模組從單元測試整合進全晶片 SoC 時，原 Driver 會被真實前級 RTL 取代，唯有 100% 被動的 Monitor 才能無縫重用於系統層級觀察與覆蓋率收集 | [1] 因為 SystemVerilog 禁止 Monitor 存取 `virtual interface` | [2] 因為驅動訊號會讓 `mailbox` 無法運作 | [3] 因為 Monitor 只能使用 `function` 而不能使用 `task`
- **After**: [0*] 當模組從單元測試整合進全晶片 SoC 時，原 Driver 會被真實前級 RTL 取代 | [1] 因為 SystemVerilog 禁止 Monitor 存取 `virtual interface` | [2] 因為驅動訊號會讓 `mailbox` 無法運作 | [3] 因為 Monitor 只能使用 `function` 而不能使用 `task`

### 612. `sv-cv-52` Q3 (SV)
- **Question**: 若想更換不同測試場景（例如把「隨機讀寫測試」換成「全寫滿 FIFO 壓力測試」），在良好分層架構下最應該抽換或客製化哪一個元件？
- **Before**: [0] 修改時脈產生器頻率 | [1*] Generator（或測試層級的 Transaction 約束），而無需修改 Driver、Monitor 與 Scoreboard | [2] 重寫整個 DUT 與 Interface | [3] 直接修改 Scoreboard 把錯誤屏蔽掉
- **After**: [0] 修改時脈產生器頻率 | [1*] Generator | [2] 重寫整個 DUT 與 Interface | [3] 直接修改 Scoreboard 把錯誤屏蔽掉

### 613. `sv-cv-52` Q4 (SV)
- **Question**: 某分層 testbench 的 Generator 產生 5 筆交易，Driver 送入 DUT，Monitor 觀察輸出，Scoreboard 即時比對。為何通常用 `fork ... join` 同時啟動這四個長時間互動的元件，再於 join 後呼叫 `$finish`？
- **Before**: [0] 因為四個區塊彼此有先後順序，必須依序跑完一個再跑下一個 | [1] 因為 `join_none` 無法與 `assert` 搭配 | [2] 因為 `mailbox` 只能在 `fork...join` 裡面宣告 | [3*] 四者必須在同一模擬時間軸上並行運作（一邊產生驅動、一邊即時監聽比對），且 `join` 確保全部 5 筆都比對完畢後才執行 `$finish`
- **After**: [0] 因為四個區塊彼此有先後順序，必須依序跑完一個再跑下一個 | [1] 因為 `join_none` 無法與 `assert` 搭配 | [2] 因為 `mailbox` 只能在 `fork...join` 裡面宣告 | [3*] 四者必須在同一模擬時間軸上並行運作

### 614. `sv-cv-52` Q5 (SV)
- **Question**: 在分層 Testbench 中，若 DUT 發生輸出錯誤，哪個元件最應該在第一時間比對出預期值與實際值不符並發出 `$error`？
- **Before**: [0*] Scoreboard（負責將 Monitor 擷取結果與 Reference Model 預測值比對） | [1] Generator | [2] Clock Generator | [3] Driver
- **After**: [0*] Scoreboard | [1] Generator | [2] Clock Generator | [3] Driver

### 615. `uvm-ch1` Q1 (UVM)
- **Question**: 在 UVM 驗證平台啟動流程中，呼叫 `run_test("hello_test")` 後，若同時在模擬命令列指定 `+UVM_TESTNAME=err_test`，UVM 會如何處理？
- **Before**: [0] 兩個 Test 會同時由 Factory 建立並於 `run_phase` 以平行執行緒運行 | [1] 編譯或 Elaboration 階段會直接報錯，禁止同時提供預設名稱與命令列參數 | [2*] 命令列 `+UVM_TESTNAME` 優先，會建立 `err_test` 為 `uvm_test_top` | [3] 程式碼中寫死的 `"hello_test"` 優先權較高，執行期會忽略命令列參數
- **After**: [0] 兩個 Test 會同時由 Factory 建立並於 `run_phase` 以平行執行緒運行 | [1] 編譯或 Elaboration 階段會直接報錯，禁止同時提供預設名稱與命令列參數 | [2*] 命令列 `+UVM_TESTNAME` 優先 | [3] 程式碼中寫死的 `"hello_test"` 優先權較高，執行期會忽略命令列參數

### 616. `uvm-ch1` Q6 (UVM)
- **Question**: 在 UVM 驗證環境中，為了將靜態 Verilog `interface` 傳遞給動態建立的 UVM 類別元件，標準做法為何？
- **Before**: [0] 透過 `uvm_analysis_port` 在每個時脈沿將硬體腳位訊號廣播給 Driver 與 Monitor | [1] 在 `uvm_driver` 與 `uvm_monitor` 類別內部直接實例化對應的 `interface` 實體 | [2] 使用 `$root` 全域階層路徑在 `uvm_sequence` 的 `body()` 內直接驅動 DUT 訊號 | [3*] 由 `tb_top` 以 `uvm_config_db::set()` 存入 `virtual if`，再於 `build_phase` 取出
- **After**: [0] 透過 `uvm_analysis_port` 在每個時脈沿將硬體腳位訊號廣播給 Driver 與 Monitor | [1] 在 `uvm_driver` 與 `uvm_monitor` 類別內部直接實例化對應的 `interface` 實體 | [2] 使用 `$root` 全域階層路徑在 `uvm_sequence` 的 `body()` 內直接驅動 DUT 訊號 | [3*] 由 `tb_top` 以 `uvm_config_db::set()` 存入 `virtual if`

### 617. `uvm-ch2` Q5 (UVM)
- **Question**: 當同一層父元件底下存在兩個兄弟元件 `m_agt_b` 與 `m_agt_a` 時，UVM 預設依什麼順序遍歷同層子元件的 `build_phase`？
- **Before**: [0] 永遠依照在父類別中宣告子元件變數的程式碼行號由上而下執行 | [1] 每次執行模擬時由 UVM 排程器依隨機種子重新打亂同層執行順序 | [2*] 依實例名稱字典順序（Associative Array key 排序）遍歷 | [3] 依照各子元件類別名稱字串長度由短至長依序執行 `build_phase`
- **After**: [0] 永遠依照在父類別中宣告子元件變數的程式碼行號由上而下執行 | [1] 每次執行模擬時由 UVM 排程器依隨機種子重新打亂同層執行順序 | [2*] 依實例名稱字典順序遍歷 | [3] 依照各子元件類別名稱字串長度由短至長依序執行 `build_phase`

### 618. `uvm-ch47` Q3 (UVM)
- **Question**: 如果某個類別繼承自 `fast_apb_tx` 並新增了一個成員 `bit [3:0] pstrb;`，在覆寫子類別的 `do_copy(uvm_object rhs)` 時若忘記呼叫 `super.do_copy(rhs);`，會導致什麼嚴重 Bug？
- **Before**: [0] UVM 基底類別會在 `do_copy()` 返回後自動偵測並補呼叫父類別的 `do_copy()` | [1] 僅有 `do_print()` 與 `sprint()` 輸出表格會缺少父類欄位，實際資料複製不受影響 | [2*] 僅新欄位 `pstrb` 會被複製，父類的 `paddr`/`pwdata`/`pwrite` 皆未複製 | [3] 編譯階段會立即報錯，IEEE 1800 規定覆寫虛擬方法必須顯式呼叫 `super`
- **After**: [0] UVM 基底類別會在 `do_copy()` 返回後自動偵測並補呼叫父類別的 `do_copy()` | [1] 僅有 `do_print()` 與 `sprint()` 輸出表格會缺少父類欄位，實際資料複製不受影響 | [2*] 僅新欄位 `pstrb` 會被複製 | [3] 編譯階段會立即報錯，IEEE 1800 規定覆寫虛擬方法必須顯式呼叫 `super`

### 619. `uvm-ch47` Q4 (UVM)
- **Question**: 某 APB transaction 有 `pwrite`、`pwdata` 與 `prdata` 欄位；寫入時只有 `pwdata` 有效，讀取時只有 `prdata` 有效。相較於無條件比對所有欄位的 Field Macros，手寫 `do_compare()` 可優雅實現什麼能力？
- **Before**: [0] 免除 Factory 註冊 | [1] 可以不用宣告 `new()` 建構子 | [2] 自動幫交易產生隨機化約束 | [3*] 依據 `pwrite` 值進行條件性欄位比對（寫入交易忽略 `prdata`、讀取交易忽略 `pwdata`），避免無關雜訊欄位造成假失配
- **After**: [0] 免除 Factory 註冊 | [1] 可以不用宣告 `new()` 建構子 | [2] 自動幫交易產生隨機化約束 | [3*] 依據 `pwrite` 值進行條件性欄位比對

### 620. `uvm-cv-54` Q4 (UVM)
- **Question**: 某衍生 UVM test 的 run_phase 先呼叫 `phase.raise_objection(this)`，接著呼叫 `super.run_phase(phase)`；基底 run_phase 內也有一對 raise/drop，最後衍生 test 再呼叫 `phase.drop_objection(this)`。同一元件巢狀舉起兩次 objection 是否合法？
- **Before**: [0] 會導致模擬時間加倍變成 50ns | [1*] 完全合法！Objection 採用參考計數器（0 -> 1 -> 2 -> 1 -> 0），只要每次 `raise` 都有對應的 `drop` 歸零即可安全結束 | [2] 第二次 `raise_objection` 會自動清除第一次 | [3] 不合法，同一個元件不能連續舉起兩次 Objection
- **After**: [0] 會導致模擬時間加倍變成 50ns | [1*] 完全合法，Objection 採用參考計數器 | [2] 第二次 `raise_objection` 會自動清除第一次 | [3] 不合法，同一個元件不能連續舉起兩次 Objection

### 621. `uvm-cv-54` Q5 (UVM)
- **Question**: 在 `uvm_info("HELLO", "訊息內容", UVM_LOW)` 的三個引數中，第一個字串 `"HELLO"` 代表什麼，以及為何不建議全部都寫死成 `"MY_MSG"`？
- **Before**: [0] 它代表該元件的實例名稱，傳入不同字串會同步覆寫 `get_name()` 的回傳值 | [1] 它用來指定模擬器將該訊息自動導向輸出的獨立日誌檔案名稱與副檔名 | [2*] 它是 Message ID，可依模組精準過濾 Verbosity、分流寫檔或供 Catcher 攔截 | [3] 它僅作為文字對齊的填充標籤，不會影響 UVM Report Server 的任何過濾行為
- **After**: [0] 它代表該元件的實例名稱，傳入不同字串會同步覆寫 `get_name()` 的回傳值 | [1] 它用來指定模擬器將該訊息自動導向輸出的獨立日誌檔案名稱與副檔名 | [2*] 它是 Message ID | [3] 它僅作為文字對齊的填充標籤，不會影響 UVM Report Server 的任何過濾行為

### 622. `uvm-cv-56` Q5 (UVM)
- **Question**: 在建構第一個 UVM 平台除錯時，若發現 `reg_monitor` 總是比 `reg_driver` 晚半拍或早半拍取樣而抓到錯位資料，最根本的改善做法為何？
- **Before**: [0] 在 Monitor 的取樣迴圈前後插入固定 `#1ns` 延遲以避開時脈正緣更新 | [1] 將頂層時脈週期放慢十倍，讓所有組合邏輯在下一拍來臨前有足夠時間收斂 | [2*] 於 `reg_if` 定義 `drv_cb`/`mon_cb` clocking block，以明確 Skew 消除競爭 | [3] 在 `reg_scoreboard` 內將前兩筆重置後的交易加入忽略清單以避免誤報失配
- **After**: [0] 在 Monitor 的取樣迴圈前後插入固定 `#1ns` 延遲以避開時脈正緣更新 | [1] 將頂層時脈週期放慢十倍，讓所有組合邏輯在下一拍來臨前有足夠時間收斂 | [2*] 於 `reg_if` 定義 `drv_cb`/`mon_cb` clocking block | [3] 在 `reg_scoreboard` 內將前兩筆重置後的交易加入忽略清單以避免誤報失配

### 623. `uvm-cv-57` Q1 (UVM)
- **Question**: 關於 `uvm_object` 的 `copy()` 與 `clone()` 兩者最大的操作差異為何？
- **Before**: [0*] `copy()` 寫入既有目標實例；`clone()` 新建實例再複製，回傳 `uvm_object` 需 `$cast` | [1] `copy()` 會重新配置物件並改變 `get_inst_id()`，`clone()` 則沿用原物件實例識別碼 | [2] 兩者行為完全相同，且 `clone()` 會自動回傳衍生類別型別而不需要以 `$cast` 轉型 | [3] `clone()` 僅複製頂層物件參考屬於淺拷貝，`copy()` 則會遞迴複製所有巢狀成員屬深拷貝
- **After**: [0*] `copy()` 寫入既有目標實例 | [1] `copy()` 會重新配置物件並改變 `get_inst_id()`，`clone()` 則沿用原物件實例識別碼 | [2] 兩者行為完全相同，且 `clone()` 會自動回傳衍生類別型別而不需要以 `$cast` 轉型 | [3] `clone()` 僅複製頂層物件參考屬於淺拷貝，`copy()` 則會遞迴複製所有巢狀成員屬深拷貝

### 624. `uvm-cv-57` Q5 (UVM)
- **Question**: 當對 `uvm_object` 呼叫 `obj.sprint()` 與 `obj.print()` 時，兩者有何差異？
- **Before**: [0*] `print()` 直接印至標準輸出；`sprint()` 回傳格式化字串供 `uvm_info` 受 Verbosity 控制 | [1] `sprint()` 會將格式化結果直接寫入獨立文字日誌檔，`print()` 則只輸出至終端機 | [2] `print()` 預設以十六進位表格輸出所有欄位，`sprint()` 則以十進位單行格式輸出 | [3] `sprint()` 為追求效能僅輸出前四個關鍵欄位，`print()` 才會遞迴展開所有巢狀物件
- **After**: [0*] `print()` 直接印至標準輸出 | [1] `sprint()` 會將格式化結果直接寫入獨立文字日誌檔，`print()` 則只輸出至終端機 | [2] `print()` 預設以十六進位表格輸出所有欄位，`sprint()` 則以十進位單行格式輸出 | [3] `sprint()` 為追求效能僅輸出前四個關鍵欄位，`print()` 才會遞迴展開所有巢狀物件

### 625. `uvm-cv-58` Q3 (UVM)
- **Question**: 在 `reg_tx_pro` 中對預設比例約束加上 `soft` 關鍵字（`soft wr_en dist { ... };`）的實務好處是什麼？
- **Before**: [0*] 定向 Sequence 以 inline 硬約束覆寫邊界情境時，`soft` 約束會自動讓位不衝突 | [1] 讓該約束在未顯式啟用時保持關閉，避免影響預設隨機化分布與求解速度 | [2] 讓求解器在 `copy()` 與 `clone()` 期間跳過約束複製，藉此加速交易建構效能 | [3] 當隨機數命中邊界位址時，自動停用同一類別內的硬約束 `c_rw_mutex` 以便注入錯誤
- **After**: [0*] 定向 Sequence 以 inline 硬約束覆寫邊界情境時 | [1] 讓該約束在未顯式啟用時保持關閉，避免影響預設隨機化分布與求解速度 | [2] 讓求解器在 `copy()` 與 `clone()` 期間跳過約束複製，藉此加速交易建構效能 | [3] 當隨機數命中邊界位址時，自動停用同一類別內的硬約束 `c_rw_mutex` 以便注入錯誤

### 626. `uvm-cv-59` Q1 (UVM)
- **Question**: 在 `uvm_component` 建構子中，兩個標準參數 `(string name, uvm_component parent)` 之中，`parent` 參數扮演什麼決定性角色？
- **Before**: [0*] 將本元件註冊掛載到父元件的 `m_children` 樹狀結構中，決定 `get_full_name()` 階層路徑、`uvm_config_db` 搜尋範圍與 Phase 遍歷順序 | [1] 指定該元件的 `virtual interface` | [2] 決定該元件的隨機化種子 | [3] 僅供印出註解使用
- **After**: [0*] 將本元件註冊掛載到父元件的 `m_children` 樹狀結構中 | [1] 指定該元件的 `virtual interface` | [2] 決定該元件的隨機化種子 | [3] 僅供印出註解使用

### 627. `uvm-cv-59` Q2 (UVM)
- **Question**: 若想從 `manager_comp` 查詢其下名為 `"w0"` 的子元件是否存在，並動態取得該子元件句柄，應使用哪組 `uvm_component` API？
- **Before**: [0] `uvm_factory::find("w0")` | [1*] `has_child("w0")` 與 `get_child("w0")`（或跨多層用 `lookup("sub.w0")`） | [2] `uvm_config_db::get("w0")` | [3] `get_type_name("w0")`
- **After**: [0] `uvm_factory::find("w0")` | [1*] `has_child("w0")` 與 `get_child("w0")` | [2] `uvm_config_db::get("w0")` | [3] `get_type_name("w0")`

### 628. `uvm-cv-59` Q4 (UVM)
- **Question**: 為什麼 `uvm_component` 不可呼叫 `clone()` 或 `copy()` 來複製整個驗證元件（呼叫時 UVM 會報錯）？
- **Before**: [0] 因為 SystemVerilog 禁止複製有 `task` 的類別 | [1] 因為 `uvm_component` 沒有繼承 `uvm_object` | [2] 其實可以自由 `clone()` Driver 並立即使用 | [3*] 因為驗證元件代表的是靜態硬體拓撲結構（綁定 TLM 連線、Phase 與唯一定址路徑），在語意與架構上不允許被隨意複製克隆
- **After**: [0] 因為 SystemVerilog 禁止複製有 `task` 的類別 | [1] 因為 `uvm_component` 沒有繼承 `uvm_object` | [2] 其實可以自由 `clone()` Driver 並立即使用 | [3*] 因為驗證元件代表的是靜態硬體拓撲結構，在語意與架構上不允許被隨意複製克隆

### 629. `uvm-cv-59` Q5 (UVM)
- **Question**: 在 `uvm_component` 中，名稱帶有 `_hier` 後綴的方法（如 `set_report_verbosity_level_hier(UVM_HIGH)`）與一般版本（`set_report_verbosity_level`）的差別為何？
- **Before**: [0*] `_hier` 版本會遞迴套用到「本元件以及其下所有子孫元件」；不帶 `_hier` 的版本僅影響當前單一元件本身 | [1] `_hier` 版本只套用於 `uvm_top` | [2] 兩者效果完全相同 | [3] `_hier` 版本會在 `build_phase` 前自動生效
- **After**: [0*] `_hier` 版本會遞迴套用到「本元件以及其下所有子孫元件」 | [1] `_hier` 版本只套用於 `uvm_top` | [2] 兩者效果完全相同 | [3] `_hier` 版本會在 `build_phase` 前自動生效

### 630. `uvm-cv-71` Q1 (UVM)
- **Question**: 相較於 `uvm_object`，直接繼承自它的 `uvm_transaction` 新增了哪一類核心功能？
- **Before**: [0] 獨立的 `uvm_report_handler` | [1] TLM Analysis Port | [2*] 交易生命週期時間戳記（`begin_tr()` / `end_tr()` / `accept_tr()`）與波形交易紀錄（Transaction Recording）支援 | [3] 元件樹 `parent` 指標與 `build_phase`
- **After**: [0] 獨立的 `uvm_report_handler` | [1] TLM Analysis Port | [2*] 交易生命週期時間戳記與波形交易紀錄支援 | [3] 元件樹 `parent` 指標與 `build_phase`

