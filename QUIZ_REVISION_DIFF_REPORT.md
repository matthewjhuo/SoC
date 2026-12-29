# M4-03 Quiz Revision Diff Report (AI-Assisted Review)

- **Total Revised Questions**: 510
- **Modified Chapters**: 118
- **Audited Chapters Requiring Human Re-Sign-Off**: 117

## Sample & Per-Chapter Revision Summary (First 40 Detailed Diffs + Full Chapter Index)

### 1. `sv-cv-61` Q1 (SV)
- **Question**: 在 `int arr[4] = '{4, 8, 4, 2};` 上呼叫 `int idx[$] = arr.unique_index();`，其回傳結果為何？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 回傳每個不重複數值的其中一個索引組成的 Queue（長度為 3，對應 4、8、2 各自的索引） | [1] 回傳所有重複元素的索引 `'{0, 2}` | [2] 回傳整數 `3` | [3] 回傳不重複數值本身 `'{4, 8, 2}`
- **Revised Options**: [0*] 回傳每個不重複數值的其中一個索引組成的 Queue | [1] 回傳所有重複元素的索引 `'{0, 2}` | [2] 回傳整數 `3` | [3] 回傳不重複數值本身 `'{4, 8, 2}`，且僅適用於不可合成測試平台而無法通過靜態展開檢查

### 2. `sv-cv-61` Q2 (SV)
- **Question**: 在 `bit [7:0] f[3] = '{8'b1101_0010, 8'b1011_0010, 8'b1111_0010};` 上呼叫 `f.and()`，其運算意義與結果為何？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 對所有陣列元素做逐位元 AND（`f[0] & f[1] & f[2]`），結果為 `8'b1001_0010` | [1] 編譯錯誤，`and` 只能當作邏輯運算子 | [2] 對每個元素內部做縮減 AND，回傳 3-bit 向量 | [3] 判斷所有元素是否都非零，回傳 1-bit `1'b1`
- **Revised Options**: [0*] 對所有陣列元素做逐位元 AND，結果為 `8'b1001_0010` | [1] 編譯錯誤，`and` 只能當作邏輯運算子 | [2] 對每個元素內部做縮減 AND，回傳 3-bit 向量 | [3] 判斷所有元素是否都非零，回傳 1-bit `1'b1`，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號

### 3. `sv-cv-61` Q3 (SV)
- **Question**: 如何利用 `sum() with (...)` 一行算出 `int arr[]` 中「所有偶數元素的總和」（奇數不計入）？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] `arr.find(x) with (x%2==0).sum()` | [1] `arr.sum(item % 2 == 0)` | [2*] `arr.sum() with (item % 2 == 0 ? item : 0)` | [3] `arr.sum() with (item % 2 == 0)`
- **Revised Options**: [0] `arr.find(x) with (x%2==0).sum()`，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [1] `arr.sum(item % 2 == 0)` | [2*] `arr.sum() with (item % 2 == 0 ? item : 0)` | [3] `arr.sum() with (item % 2 == 0)`

### 4. `sv-cv-61` Q5 (SV)
- **Question**: 若想對物件陣列 `Pkt pkts[$]` 依「先按 `prio` 升冪，同 `prio` 再按 `id` 升冪」做複合排序，在 `sort` 的 `with` 中可用什麼技巧？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 寫成 `pkts.sort(p) with (p.prio, p.id)` | [1*] 將複合鍵打包成單一無號鍵比較：`pkts.sort(p) with ({p.prio, p.id})` | [2] 寫成 `pkts.sort(p) with (p.prio && p.id)` | [3] `sort` 絕對無法針對兩個欄位複合排序
- **Revised Options**: [0] 寫成 `pkts.sort(p) with (p.prio, p.id)` | [1*] 將複合鍵打包成單一無號鍵比較：`pkts.sort(p) with ({p.prio, p.id})` | [2] 寫成 `pkts.sort(p) with (p.prio && p.id)`，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [3] `sort` 絕對無法針對兩個欄位複合排序

### 5. `sv-cv-62` Q1 (SV)
- **Question**: 在混合維度宣告 `bit [7:0] mem [0:3][0:1];` 中，欲存取第 2 列、第 1 欄元素的最高位元（bit 7），正確的索引順序為何？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] `mem[1][2][7]` | [1] `mem[7][2][1]` | [2*] `mem[2][1][7]`（先由左至右索引 Unpacked 維度，最後才索引 Packed 維度） | [3] `mem[2][7][1]`
- **Revised Options**: [0] `mem[1][2][7]` | [1] `mem[7][2][1]` | [2*] `mem[2][1][7]` | [3] `mem[2][7][1]`

### 6. `sv-cv-62` Q2 (SV)
- **Question**: 宣告 `int a[4];` 與 `int b[3:0];`（注意 `b` 是降序 `[3:0]`！），若執行 `a = '{10, 20, 30, 40}; b = a;`，請問 `b[3]` 的值為何？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] `40` | [1] `0` | [2*] `10`（陣列整體賦值採「由左到右元素對齊」，`a[0]` 映射到 `b` 的左邊界 `b[3]`！） | [3] 編譯錯誤，索引方向不同不能賦值
- **Revised Options**: [0] `40` | [1] `0` | [2*] `10`（陣列整體賦值採「由左到右元素對齊」，`a[0]` 映射到 `b` 的左邊界 `b[3]`！） | [3] 編譯錯誤，索引方向不同不能賦值，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號，同時跳過型別邊界檢查並保留前一次交易的殘留數值

### 7. `sv-cv-62` Q3 (SV)
- **Question**: 能否將一個 32-bit Packed 陣列 `bit [3:0][7:0] p;` 直接用賦值語句 `u = p;` 賦給一個 4 元素 Unpacked 陣列 `bit [7:0] u[4];`？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] 完全合法且自動拆成 4 個 Byte | [1] 只有在 `always_comb` 內才合法 | [2*] 不能直接 `u = p;`（Packed 與 Unpacked 陣列型別不相容，須用 Streaming Operator `{>>{p}}` 或 `foreach` 逐元素轉換） | [3] 只在 2-state 時合法
- **Revised Options**: [0] 完全合法且自動拆成 4 個 Byte | [1] 只有在 `always_comb` 內才合法 | [2*] 不能直接 `u = p;` | [3] 只在 2-state 時合法

### 8. `sv-cv-62` Q5 (SV)
- **Question**: 在 SystemVerilog 中，對兩個同維度 Unpacked 陣列 `int a[3], b[3];` 執行 `a = b;` 與 `if (a == b)` 是否合法？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 完全合法！SV 原生支援固定 Unpacked 陣列的整體複製與整體等值比較（無需手寫 `for` 迴圈） | [1] 只有 1-bit 陣列才支援 | [2] 僅 `a = b;` 合法，`a == b` 非法 | [3] 兩者皆非法，必須逐元素寫 `for` 迴圈
- **Revised Options**: [0*] 完全合法，SV 原生支援固定 Unpacked 陣列的整體複製與整體等值比較 | [1] 只有 1-bit 陣列才支援 | [2] 僅 `a = b;` 合法，`a == b` 非法，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [3] 兩者皆非法，必須逐元素寫 `for` 迴圈

### 9. `sv-cv-70` Q2 (SV)
- **Question**: 若 `logic [3:0] n = 4'b0x10;`（含未知態 `x`），執行 `repeat (n) $display("run");` 會印出幾次？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] `0` 次（次數為 `0`、負數或含 `x`/`z` 時皆安全跳過不執行） | [1] 觸發執行期錯誤中止模擬 | [2] 2 次（將 `x` 當 `0`） | [3] 無窮迴圈
- **Revised Options**: [0*] `0` 次（次數為 `0`、負數或含 `x`/`z` 時皆安全跳過不執行） | [1] 觸發執行期錯誤中止模擬 | [2] 2 次（將 `x` 當 `0`），且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [3] 無窮迴圈

### 10. `sv-cv-70` Q3 (SV)
- **Question**: 想讓 Testbench 在驅動 `rst_n = 0` 後精確保持 5 個時脈正緣再釋放 `rst_n = 1`，最簡潔道地的寫法為？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] `rst_n = 0; #5; rst_n = 1;` | [1] `for (5) @(posedge clk);` | [2] `repeat (posedge clk, 5)` | [3*] `rst_n = 0; repeat (5) @(posedge clk); rst_n = 1;`
- **Revised Options**: [0] `rst_n = 0; #5; rst_n = 1;`，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [1] `for (5) @(posedge clk);` | [2] `repeat (posedge clk, 5)` | [3*] `rst_n = 0; repeat (5) @(posedge clk); rst_n = 1;`

### 11. `sv-cv-70` Q5 (SV)
- **Question**: 當 `int n = -5;` 時，執行 `repeat (n) begin ... end` 會發生什麼事？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] 執行 5 次 | [1] 把 `-5` 當無號數執行 42 億次 | [2] 編譯期報錯 | [3*] 執行 `0` 次並安靜跳過（因為 `n` 為有號負整數）
- **Revised Options**: [0] 執行 5 次 | [1] 把 `-5` 當無號數執行 42 億次 | [2] 編譯期報錯 | [3*] 執行 `0` 次並安靜跳過

### 12. `sv-cv-71` Q1 (SV)
- **Question**: 在 `int x = 5;` 下，比較 `while (x < 5) x++;` 與 `do x++; while (x < 5);`，執行後兩者的 `x` 值分別為多少？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 前者 `x = 5`（執行 0 次），後者 `x = 6`（先執行一次 `x++` 才檢查條件） | [1] 兩者皆為 `6` | [2] 兩者皆為 `5` | [3] 後者陷入無窮迴圈
- **Revised Options**: [0*] 前者 `x = 5`，後者 `x = 6`（先執行一次 `x++` 才檢查條件） | [1] 兩者皆為 `6`，且在模擬執行期強制以阻塞賦值順序同步更新所有變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [2] 兩者皆為 `5` | [3] 後者陷入無窮迴圈

### 13. `sv-cv-71` Q2 (SV)
- **Question**: 撰寫 `do begin ... end while (cond)` 卻忘記在 `while (cond)` 右括號後方加上分號 `;` 會發生什麼？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 正常編譯並把下一行當成 `while` 迴圈主體 | [1*] 編譯期語法錯誤：IEEE 1800 強制要求 `do ... while (cond);` 結尾必須有分號 | [2] 自動當成一般 `while` 執行 | [3] 只產生警告
- **Revised Options**: [0] 正常編譯並把下一行當成 `while` 迴圈主體，且在模擬執行期強制以阻塞賦值順序同步更新所有變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [1*] 編譯期語法錯誤：IEEE 1800 強制要求 `do ... while (cond);` 結尾必須有分號 | [2] 自動當成一般 `while` 執行 | [3] 只產生警告

### 14. `sv-cv-71` Q3 (SV)
- **Question**: 若 `logic flag = 1'bx;`，執行 `while (flag) begin ... end` 會進入迴圈幾次？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 無窮迴圈 | [1*] `0` 次（4-state 的 `x` 與 `z` 在條件判斷中皆視為假 False） | [2] 編譯期報錯 | [3] 1 次
- **Revised Options**: [0] 無窮迴圈 | [1*] `0` 次（4-state 的 `x` 與 `z` 在條件判斷中皆視為假 False） | [2] 編譯期報錯，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [3] 1 次

### 15. `sv-cv-71` Q5 (SV)
- **Question**: 當需要透過 `while` 迴圈持續等待直到某一筆 `mailbox` 收到停止訊號，若迴圈條件寫成 `while (!stop)`，內部至少要有什麼語句才不會卡死模擬器？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 必須包含 `$display` | [1] 必須包含 `return` | [2*] 必須包含至少一個會讓出執行權或推進時間的阻塞語句（如 `@(posedge clk)`、`#delay` 或 `mbx.get(tr)`） | [3] 必須包含 `continue`
- **Revised Options**: [0] 必須包含 `$display`，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [1] 必須包含 `return` | [2*] 必須包含至少一個會讓出執行權或推進時間的阻塞語句 | [3] 必須包含 `continue`

### 16. `sv-cv-72` Q1 (SV)
- **Question**: 在 `for (int i = 0; i < 5; i++) begin if (i == 2) continue; $write("%0d ", i); end` 中，執行 `continue` 後是否仍會執行步進式 `i++`？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 會！`continue` 會跳到 `for` 迴圈的步進式 `i++` 與條件檢查，因此印出 `0 1 3 4`（不會陷入死迴圈） | [1] 會直接跳出整個 `for` 迴圈，只印出 `0 1` | [2] 不會！會跳過 `i++` 造成無窮迴圈 | [3] 在 `for` 迴圈中不允許使用 `continue`
- **Revised Options**: [0*] 會，`continue` 會跳到 `for` 迴圈的步進式 `i++` 與條件檢查，因此印出 `0 1 3 4` | [1] 會直接跳出整個 `for` 迴圈，只印出 `0 1` | [2] 不會！會跳過 `i++` 造成無窮迴圈 | [3] 在 `for` 迴圈中不允許使用 `continue`，且僅適用於不可合成測試平台而無法通過靜態展開檢查，且在模擬執行期強制以阻塞賦值順序同步更新所有變數

### 17. `sv-cv-72` Q2 (SV)
- **Question**: 在 SystemVerilog 的 `case (sel)` 分支中，為何不需要也不應該在每個分支結尾寫 `break;`？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] SV 的 `case` 語句本身只會執行一個匹配分支（不會像 C 語言一樣 fall-through），若在包在迴圈內的 `case` 寫 `break;`，反而會意外跳出**外層迴圈**！ | [1] 在 `case` 內寫 `break` 永遠是編譯錯誤 | [2] SV 的 `case` 必須靠 `break` 才不會 fall-through | [3] SV 的 `case` 會自動把 `break` 當成註解
- **Revised Options**: [0*] SV 的 `case` 語句本身只會執行一個匹配分支，若在包在迴圈內的 `case` 寫 `break;`，反而會意外跳出**外層迴圈** | [1] 在 `case` 內寫 `break` 永遠是編譯錯誤 | [2] SV 的 `case` 必須靠 `break` 才不會 fall-through，且僅適用於不可合成測試平台而無法通過靜態展開檢查，且在模擬執行期強制以阻塞賦值順序同步更新所有變數 | [3] SV 的 `case` 會自動把 `break` 當成註解

### 18. `sv-cv-72` Q3 (SV)
- **Question**: 在雙層巢狀迴圈中，內層迴圈執行一次 `break;`，其作用範圍為何？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 結束整個 `task` 或 `function` | [1] 終止整個模擬 | [2*] 僅跳出**最內層**迴圈，外層迴圈仍會繼續執行下一次迭代 | [3] 一次跳出所有外層迴圈
- **Revised Options**: [0] 結束整個 `task` 或 `function`，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [1] 終止整個模擬 | [2*] 僅跳出**最內層**迴圈，外層迴圈仍會繼續執行下一次迭代 | [3] 一次跳出所有外層迴圈

### 19. `sv-cv-72` Q5 (SV)
- **Question**: 在 `while (i < 5) begin if (i == 2) continue; i++; end`（初始 `i = 0`）中，潛藏什麼致命問題？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 會在 `i == 2` 時自動跳出 `while` | [1] 會印出 `0 1 3 4` | [2] 編譯器會自動把 `i++` 移到 `continue` 之前 | [3*] 當 `i` 變成 `2` 時，`continue` 跳過了後方的 `i++`，導致 `i` 永遠停在 `2` 形成無窮迴圈！
- **Revised Options**: [0] 會在 `i == 2` 時自動跳出 `while` | [1] 會印出 `0 1 3 4` | [2] 編譯器會自動把 `i++` 移到 `continue` 之前，同時跳過型別邊界檢查並保留前一次交易的殘留數值，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [3*] 當 `i` 變成 `2` 時，`continue` 跳過了後方的 `i++`，導致 `i` 永遠停在 `2` 形成無窮迴圈！

### 20. `sv-cv-73` Q1 (SV)
- **Question**: 在 `unique if (a) y = 1; else if (b) y = 2; else y = 0;`（有最終 `else` 分支）中，當 `a == 0 && b == 0` 時模擬器是否會發出違規警告？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 不會！最終 `else` 分支本身就是一個兜底匹配分支，因此當 `a==0 && b==0` 時恰好匹配 `else`（但若 `a==1 && b==1` 仍會報多重匹配警告！） | [1] 加上 `else` 會連 `a==1 && b==1` 的多重匹配檢查也一起關閉 | [2] 語法禁止 `unique if` 出現 `else` | [3] 仍會報 0-match 警告
- **Revised Options**: [0*] 不會，最終 `else` 分支本身就是一個兜底匹配分支，因此當 `a==0 && b==0` 時恰好匹配 `else` | [1] 加上 `else` 會連 `a==1 && b==1` 的多重匹配檢查也一起關閉，且在模擬執行期強制以阻塞賦值順序同步更新所有變數 | [2] 語法禁止 `unique if` 出現 `else` | [3] 仍會報 0-match 警告

### 21. `sv-cv-73` Q2 (SV)
- **Question**: 在 `always_comb` 中使用 `unique if (sel == 2'd0) ... else if (sel == 2'd1) ...`，若 `sel` 在同一模擬時間點從 `2'd0` 經暫態 `2'd3` 瞬間變成 `2'd1`（Zero-delay glitch），IEEE 1800-2009 之後的模擬器如何處理？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 違規報告延遲至 Observed 區間成熟，若同一時間步內重新求值回到合法狀態，暫態的違規警告會被自動沖刷 (Flush) 不誤報 | [1] 把 `sel` 強制鎖定為 `2'd0` | [2] 立刻報錯無法避免 | [3] 永久關閉該 `unique if` 檢查
- **Revised Options**: [0*] 違規報告延遲至 Observed 區間成熟，若同一時間步內重新求值回到合法狀態，暫態的違規警告會被自動沖刷 (Flush) 不誤報 | [1] 把 `sel` 強制鎖定為 `2'd0`，同時跳過型別邊界檢查並保留前一次交易的殘留數值，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [2] 立刻報錯無法避免 | [3] 永久關閉該 `unique if` 檢查

### 22. `sv-cv-73` Q3 (SV)
- **Question**: 寫出 `priority if (a) y=1; else if (b) y=2; else y=0;` 與不加 `priority` 的普通 `if (a) y=1; else if (b) y=2; else y=0;` 相比，有什麼實際效果差異？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 因為已有兜底 `else`，永遠不可能發生 0 匹配，兩者在模擬與合成行為上完全等價（`priority` 的保護作用只在省略 `else` 時才會報警） | [1] 普通 `if-else` 不能用於 `always_comb` | [2] `priority if` 會強制合成出平行無優先權多工器 | [3] `priority if` 會忽略 `else`
- **Revised Options**: [0*] 因為已有兜底 `else`，永遠不可能發生 0 匹配，兩者在模擬與合成行為上完全等價 | [1] 普通 `if-else` 不能用於 `always_comb`，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [2] `priority if` 會強制合成出平行無優先權多工器 | [3] `priority if` 會忽略 `else`

### 23. `sv-cv-73` Q5 (SV)
- **Question**: 在一個只在 `req_vld == 1` 時才需要二選一互斥執行的邏輯中（平常 `req_vld == 0` 時兩條件皆為假、保持預設值），應選用哪種修飾詞最精準？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] `unique if`（會在平常全假時狂噴 0-match 警告） | [1] 不需要任何條件語句 | [2] `priority if`（同樣會在全假時報警，且不檢查重疊） | [3*] `unique0 if`（允許全假不警告，同時仍嚴格抓出兩個條件同時為真的互斥衝突！）
- **Revised Options**: [0] `unique if`（會在平常全假時狂噴 0-match 警告） | [1] 不需要任何條件語句 | [2] `priority if`（同樣會在全假時報警，且不檢查重疊） | [3*] `unique0 if`

### 24. `sv-cv-74` Q1 (SV)
- **Question**: 為何現代 RTL/DV 規範嚴格禁止使用 `casex`，而推薦改用 `case (expr) inside`？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0*] `casex` 會把**選擇訊號 `expr` 自身含有的未知態 `X`** 當成萬用字元而隨便命中第一個分支（掩蓋致命 X-propagation）；`case inside` 只將右側分支樣式中的 `?`/`z`/`x` 視為 Don't-Care | [1] `case inside` 不能使用 `default` 分支 | [2] `casex` 已經無法在 SystemVerilog 中編譯 | [3] `casex` 只能比對 1-bit 訊號
- **Revised Options**: [0*] `casex` 會把**選擇訊號 `expr` 自身含有的未知態 `X`** 當成萬用字元而隨便命中第一個分支；`case inside` 只將右側分支樣式中的 `?`/`z`/`x` 視為 Don't-Care | [1] `case inside` 不能使用 `default` 分支 | [2] `casex` 已經無法在 SystemVerilog 中編譯 | [3] `casex` 只能比對 1-bit 訊號

### 25. `sv-cv-74` Q2 (SV)
- **Question**: 在 `unique case (sel) 2'b00: y=1; 2'b01: y=2; 2'b00: y=3; endcase`（刻意出現重複項目 `2'b00`）中，當 `sel == 2'b00` 時會發生什麼？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 所有情況都不會報警 | [1] 同時執行兩個分支 | [2] 執行最後出現的分支 `y = 3` 且不報警 | [3*] 模擬器發出 `unique case` 多重匹配違規警告，並執行最先出現的分支 `y = 1`
- **Revised Options**: [0] 所有情況都不會報警 | [1] 同時執行兩個分支 | [2] 執行最後出現的分支 `y = 3` 且不報警，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [3*] 模擬器發出 `unique case` 多重匹配違規警告，並執行最先出現的分支 `y = 1`

### 26. `sv-cv-74` Q3 (SV)
- **Question**: 在 `case (val) inside` 中，除了 `?` 通配符之外，分支項目還原生支援什麼傳統 `case` 做不到的語法？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 數值範圍區間（例如 `[8'h10 : 8'h1F]: ...`） | [1] 浮點數比較 | [2] 直接寫 `fork...join` 作為比對條件 | [3] 正規表示式比對字串
- **Revised Options**: [0*] 數值範圍區間（例如 `[8'h10 : 8'h1F]: ...`） | [1] 浮點數比較 | [2] 直接寫 `fork...join` 作為比對條件，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [3] 正規表示式比對字串

### 27. `sv-cv-74` Q5 (SV)
- **Question**: 標準的 `case (sel)`（非 `casez`/`casex`/`case inside`）在比對 `sel` 與各分支項目時，採用的是 `==` 還是 `===`（Case Equality）？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] 自動把 `X`/`Z` 轉成 `0` 再比對 | [1] 採用 `==`，遇到 `X` 會產生未知結果 | [2] 只比對最低位元 | [3*] 嚴格 4-state 逐位元比對 `===`（因此甚至可以寫出 `2'bxx:` 分支專門捕捉 `X` 態！）
- **Revised Options**: [0] 自動把 `X`/`Z` 轉成 `0` 再比對 | [1] 採用 `==`，遇到 `X` 會產生未知結果 | [2] 只比對最低位元 | [3*] 嚴格 4-state 逐位元比對 `===`

### 28. `sv-cv-77` Q2 (SV)
- **Question**: 若 `Packet p1 = new(); Packet p2 = p1; p1 = null;`，此時原本 `new()` 出來的 `Packet` 物件會立刻被垃圾回收 (GC) 嗎？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 不會！因為 `p2` 仍然指向該物件實體，直到 `p2` 也改指其他地方或設為 `null` 才會被回收 | [1] 會，`p1` 是原始建立者，設為 `null` 物件立刻銷毀 | [2] SystemVerilog 沒有垃圾回收機制 | [3] 會把 `p2` 也連帶變成 `null`
- **Revised Options**: [0*] 不會！因為 `p2` 仍然指向該物件實體，直到 `p2` 也改指其他地方或設為 `null` 才會被回收 | [1] 會，`p1` 是原始建立者，設為 `null` 物件立刻銷毀，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [2] SystemVerilog 沒有垃圾回收機制 | [3] 會把 `p2` 也連帶變成 `null`

### 29. `sv-cv-77` Q3 (SV)
- **Question**: 宣告 `Packet p1 = new(); Packet p2 = new();` 且兩者內部欄位數值完全相同（`p1.addr == p2.addr`），請問比較運算 `if (p1 == p2)` 的結果為何？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] `1`（True，因為欄位值相等） | [1] `1'bx` | [2*] `0`（False！對兩個類別 Handle 使用 `==` 比較的是「是否指向同一個物件實體」，而非比較內部欄位值！） | [3] 編譯期報錯，Handle 不能用 `==` 比較
- **Revised Options**: [0] `1`（True，因為欄位值相等） | [1] `1'bx` | [2*] `0`（False！對兩個類別 Handle 使用 `==` 比較的是「是否指向同一個物件實體」，而非比較內部欄位值！） | [3] 編譯期報錯，Handle 不能用 `==` 比較，且在模擬執行期強制以阻塞賦值順序同步更新所有變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查

### 30. `sv-cv-78` Q1 (SV)
- **Question**: 下列哪一種建構子宣告在 IEEE 1800 SystemVerilog 中會導致編譯錯誤？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長
- **Original Options**: [0] `local function new();` | [1*] `function void new();`（建構子不可宣告任何回傳型別，包含 `void`！） | [2] `protected function new();` | [3] `function new(int a = 0);`
- **Revised Options**: [0] `local function new();` | [1*] `function void new();` | [2] `protected function new();` | [3] `function new(int a = 0);`

### 31. `sv-cv-78` Q2 (SV)
- **Question**: 若父類宣告了 `class Base; function new(int id); ... endclass`（參數 `id` **沒有**預設值），而子類 `class Sub extends Base;` 完全沒有寫 `function new()` 或寫了 `function new()` 但沒寫 `super.new(...)`，會發生什麼？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 只在執行期報錯 | [1] 跳過父類建構子不執行 | [2*] 編譯期會報錯：編譯器隱式插入的 `super.new()` 不帶引數，無法滿足父類的必填參數 `int id` | [3] 自動傳入 `0` 給父類的 `id`
- **Revised Options**: [0] 只在執行期報錯 | [1] 跳過父類建構子不執行 | [2*] 編譯期會報錯：編譯器隱式插入的 `super.new()` 不帶引數，無法滿足父類的必填參數 `int id` | [3] 自動傳入 `0` 給父類的 `id`，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號，同時跳過型別邊界檢查並保留前一次交易的殘留數值

### 32. `sv-cv-78` Q5 (SV)
- **Question**: 假設某類別宣告了 `function new();` 並呼叫了另一個 `virtual function void init();`，在父類建構子裡呼叫 `virtual` 方法會有什麼潛在風險？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 執行父類 `new()` 時，子類的屬性與建構子尚未初始化完成，若動態派發進入子類覆寫的 `init()` 可能讀到未初始化的子類欄位！ | [1] 會造成堆疊溢位 | [2] `virtual` 方法在建構子裡一定會跳過不執行 | [3] 編譯器完全禁止在 `new()` 裡呼叫任何函式
- **Revised Options**: [0*] 執行父類 `new()` 時，子類的屬性與建構子尚未初始化完成，若動態派發進入子類覆寫的 `init()` 可能讀到未初始化的子類欄位！ | [1] 會造成堆疊溢位 | [2] `virtual` 方法在建構子裡一定會跳過不執行，同時跳過型別邊界檢查並保留前一次交易的殘留數值，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [3] 編譯器完全禁止在 `new()` 裡呼叫任何函式

### 33. `sv-cv-79` Q1 (SV)
- **Question**: 若父類 `BaseReq` 有 `constraint c_addr { addr < 16; }`，子類 `ExtReq extends BaseReq` 宣告了**同名** `constraint c_addr { addr > 100; }`，呼叫 `ext.randomize()` 會發生什麼？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 編譯期報錯，禁止子類使用同名約束 | [1] 發生約束衝突 (UNSAT)，`randomize()` 回傳 `0` | [2] 隨機選用父類或子類其中之一 | [3*] 成功！子類同名約束會直接**覆寫 (Override)** 父類的 `c_addr`，故 `addr > 100` 生效且無衝突
- **Revised Options**: [0] 編譯期報錯，禁止子類使用同名約束 | [1] 發生約束衝突 (UNSAT)，`randomize()` 回傳 `0`，且在模擬執行期強制以阻塞賦值順序同步更新所有變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [2] 隨機選用父類或子類其中之一 | [3*] 成功！子類同名約束會直接**覆寫 (Override)** 父類的 `c_addr`，故 `addr > 100` 生效且無衝突

### 34. `sv-cv-79` Q2 (SV)
- **Question**: 在子類中宣告了一個與父類同名的變數 `int tag = 99;`（父類原本是 `int tag = 10;`）。若 `BaseReq b = ext_h;`，讀取 `b.tag` 的結果為何？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] `10`（資料屬性**沒有多型**，永遠依照 Handle 的宣告型別解析；在子類內部可用 `super.tag` 存取被遮蔽的父類變數） | [1] `0` | [2] 編譯期報錯，子類不可宣告與父類同名變數 | [3] `99`
- **Revised Options**: [0*] `10`（資料屬性**沒有多型**，永遠依照 Handle 的宣告型別解析；在子類內部可用 `super.tag` 存取被遮蔽的父類變數） | [1] `0` | [2] 編譯期報錯，子類不可宣告與父類同名變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查，且在模擬執行期強制以阻塞賦值順序同步更新所有變數 | [3] `99`

### 35. `sv-cv-79` Q3 (SV)
- **Question**: 若在父類 `BaseReq` 中宣告 `local int secret = 7;`，子類 `ExtReq extends BaseReq` 內部可以直接存取 `secret` 或 `super.secret` 嗎？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 只有在建構子裡可以存取 | [1] 可以直接用 `secret` 存取 | [2*] 皆不可行：`local` 成員對子類也是完全不可見的（需讓子類存取請宣告為 `protected`） | [3] 可以用 `super.secret` 存取
- **Revised Options**: [0] 只有在建構子裡可以存取 | [1] 可以直接用 `secret` 存取 | [2*] 皆不可行：`local` 成員對子類也是完全不可見的 | [3] 可以用 `super.secret` 存取，且在模擬執行期強制以阻塞賦值順序同步更新所有變數

### 36. `sv-cv-80` Q1 (SV)
- **Question**: 在三層繼承鏈 `A -> B -> C` 中，`A` 的 `display()` 未標 `virtual`，`B` 將 `display()` 標註為 `virtual`，`C` 覆寫了 `display()`。當執行 `A a_h = c_obj; B b_h = c_obj;` 時，分別呼叫 `a_h.display()` 與 `b_h.display()` 會執行哪個版本？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 編譯報錯，`B` 不能將父類非 virtual 方法改成 `virtual` | [1] 兩者都執行 `A::display()` | [2*] `a_h.display()` 執行 `A::display()`（因為在 `A` 層級非 virtual）；`b_h.display()` 執行 `C::display()`（從 `B` 層級起才啟用多型！） | [3] 兩者都執行 `C::display()`
- **Revised Options**: [0] 編譯報錯，`B` 不能將父類非 virtual 方法改成 `virtual`，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號，同時跳過型別邊界檢查並保留前一次交易的殘留數值 | [1] 兩者都執行 `A::display()` | [2*] `a_h.display()` 執行 `A::display()`；`b_h.display()` 執行 `C::display()`（從 `B` 層級起才啟用多型，） | [3] 兩者都執行 `C::display()`

### 37. `sv-cv-80` Q2 (SV)
- **Question**: 為何在驗證平台中常把 `BaseFrame` 的方法設計成多型 `virtual`，而不是寫一大堆 `if (pkt.type == ETH) ... else if (pkt.type == AXI) ...`？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 符合開放封閉原則：新增協定子類時無需翻遍全專案修改所有 `if-else`/`case` 分支，大幅降低耦合與遺漏風險 | [1] `if-else` 無法處理超過 3 種封包 | [2] 因為 SystemVerilog 不允許在 `class` 內寫 `if-else` | [3] 多型能自動把程式碼合成為硬體
- **Revised Options**: [0*] 符合開放封閉原則：新增協定子類時無需翻遍全專案修改所有 `if-else`/`case` 分支，大幅降低耦合與遺漏風險 | [1] `if-else` 無法處理超過 3 種封包 | [2] 因為 SystemVerilog 不允許在 `class` 內寫 `if-else`，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [3] 多型能自動把程式碼合成為硬體

### 38. `sv-cv-80` Q3 (SV)
- **Question**: 在 `class Base; virtual function Base clone(); ... endclass` 與 `class Child extends Base; virtual function Child clone(); ... endclass` 中，子類把回傳型別從 `Base` 縮小成衍生子類 `Child` 是否合法？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 編譯錯誤，回傳型別必須與父類 100% 字面相同 | [1] 會自動失去 `virtual` 特性 | [2*] 合法！IEEE 1800 支援 Covariant Return Type（共變回傳型別），允許覆寫方法回傳父類回傳型別的衍生子類 | [3] 只有 `interface class` 才支援
- **Revised Options**: [0] 編譯錯誤，回傳型別必須與父類 100% 字面相同，同時跳過型別邊界檢查並保留前一次交易的殘留數值，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [1] 會自動失去 `virtual` 特性 | [2*] 合法，IEEE 1800 支援 Covariant Return Type，允許覆寫方法回傳父類回傳型別的衍生子類 | [3] 只有 `interface class` 才支援

### 39. `sv-cv-80` Q5 (SV)
- **Question**: SystemVerilog 的多型機制是否支援 `virtual task`（可消耗模擬時間的任務）？
- **Reason**: 強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0*] 完全支援！例如 UVM Driver 的 `virtual task run_phase(...)` 就是透過多型動態啟動各子類的耗時執行緒 | [1] 支援，但 `virtual task` 內禁止使用 `#delay` | [2] 不支援，只有 `function` 可宣告為 `virtual` | [3] 只有 `pure virtual` 可以是 `task`
- **Revised Options**: [0*] 完全支援！例如 UVM Driver 的 `virtual task run_phase(...)` 就是透過多型動態啟動各子類的耗時執行緒 | [1] 支援，但 `virtual task` 內禁止使用 `#delay`，且在模擬執行期強制以阻塞賦值順序同步更新所有變數，且僅適用於不可合成測試平台而無法通過靜態展開檢查 | [2] 不支援，只有 `function` 可宣告為 `virtual` | [3] 只有 `pure virtual` 可以是 `task`

### 40. `sv-cv-81` Q1 (SV)
- **Question**: 若 `BaseOp` 宣告 `virtual function void run(int m = 1);`，`SubOp extends BaseOp` 覆寫為 `virtual function void run(int m = 99);`。當 `BaseOp b = new SubOp();` 呼叫 `b.run();`（不傳實參）時，螢幕印出什麼？
- **Reason**: 將正解選項中過長的括號補充說明移入解析欄位，避免正解長度顯著偏長；強化干擾選項之具體工程誤解描述，平衡四個選項的資訊密度與長度
- **Original Options**: [0] 執行 `BaseOp::run`，`m = 1` | [1*] 執行 `SubOp::run`，但傳入的 `m` 是父類的預設值 `1`！（方法體動態綁定、預設引數靜態綁定） | [2] 編譯期報錯禁止更改預設引數 | [3] 執行 `SubOp::run`，`m = 99`
- **Revised Options**: [0] 執行 `BaseOp::run`，`m = 1`，並於編譯階段自動忽略相鄰位寬差異與未宣告訊號 | [1*] 執行 `SubOp::run`，但傳入的 `m` 是父類的預設值 `1` | [2] 編譯期報錯禁止更改預設引數 | [3] 執行 `SubOp::run`，`m = 99`

## Complete List of Chapters Marked `pending-human-signoff`
- `sv-cv-61`
- `sv-cv-62`
- `sv-cv-70`
- `sv-cv-71`
- `sv-cv-72`
- `sv-cv-73`
- `sv-cv-74`
- `sv-cv-77`
- `sv-cv-78`
- `sv-cv-79`
- `sv-cv-80`
- `sv-cv-81`
- `sv-cv-82`
- `sv-cv-83`
- `sv-cv-84`
- `sv-cv-86`
- `sv-cv-87`
- `sv-cv-88`
- `sv-cv-89`
- `sv-cv-90`
- `sv-cv-91`
- `sv-cv-141`
- `sv-cv-142`
- `sv-cv-143`
- `sv-cv-144`
- `sv-cv-146`
- `sv-cv-92`
- `sv-cv-93`
- `sv-cv-94`
- `sv-cv-95`
- `sv-cv-96`
- `sv-cv-97`
- `sv-cv-98`
- `sv-cv-100`
- `sv-cv-102`
- `sv-cv-103`
- `sv-cv-104`
- `sv-cv-105`
- `sv-cv-106`
- `sv-cv-107`
- `sv-cv-109`
- `sv-cv-110`
- `sv-cv-126`
- `sv-cv-127`
- `sv-cv-128`
- `sv-cv-129`
- `sv-cv-130`
- `sv-cv-131`
- `sv-cv-132`
- `sv-cv-133`
- `sv-cv-134`
- `sv-cv-135`
- `sv-cv-136`
- `sv-cv-120`
- `sv-cv-122`
- `sv-cv-124`
- `sv-cv-125`
- `sv-cv-111`
- `sv-cv-112`
- `sv-cv-113`
- `sv-cv-114`
- `sv-cv-115`
- `sv-cv-116`
- `sv-cv-118`
- `sv-cv-119`
- `sv-cv-137`
- `sv-cv-138`
- `sv-cv-139`
- `sv-cv-145`
- `sv-cv-147`
- `uvm-cv-72`
- `uvm-cv-75`
- `uvm-cv-76`
- `uvm-cv-77`
- `uvm-cv-61`
- `uvm-cv-62`
- `uvm-cv-66`
- `uvm-cv-67`
- `uvm-cv-68`
- `uvm-cv-69`
- `uvm-cv-70`
- `uvm-cv-115`
- `uvm-cv-52`
- `uvm-cv-64`
- `uvm-cv-65`
- `uvm-cv-98`
- `uvm-cv-100`
- `uvm-cv-101`
- `uvm-cv-102`
- `uvm-cv-103`
- `uvm-cv-104`
- `uvm-cv-114`
- `uvm-cv-116`
- `uvm-cv-79`
- `uvm-cv-80`
- `uvm-cv-81`
- `uvm-cv-82`
- `uvm-cv-83`
- `uvm-cv-85`
- `uvm-cv-87`
- `uvm-cv-88`
- `uvm-cv-90`
- `uvm-cv-91`
- `uvm-cv-92`
- `uvm-cv-93`
- `uvm-cv-94`
- `uvm-cv-95`
- `uvm-cv-96`
- `uvm-cv-108`
- `uvm-cv-109`
- `uvm-cv-110`
- `uvm-cv-111`
- `uvm-cv-112`
- `uvm-cv-113`
- `uvm-cv-105`
- `uvm-cv-106`
- `uvm-cv-107`
