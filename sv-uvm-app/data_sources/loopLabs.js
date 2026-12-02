export const loopLabs = {
  'sv-cv-66': {
    title: '獨立主範例：稀疏暫存器名稱表的反向巡覽',
    top: 'tb_named_registers',
    simulator: 'full-systemverilog',
    requiredFeatures: ['associative-arrays', 'string-keys', 'last-prev-delete'],
    content: '情境：字串鍵的稀疏暫存器表含 CTRL、DATA、STATUS；從最後一個鍵向前巡覽，刪除 DATA 後檢查其餘鍵與值。單檔完整。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_named_registers -do "run -all; quit -f"。預期：初始三筆、刪除後兩筆，CTRL=1 與 STATUS=3 保留，印出 PASS。字串鍵的排序由模擬器依 SV 規範處理；本環境尚未實際模擬。',
    code: `module tb_named_registers;
  int registers[string];
  string key;
  int visited;
  initial begin
    registers["CTRL"] = 1;
    registers["DATA"] = 2;
    registers["STATUS"] = 3;
    visited = 0;
    if (!registers.last(key)) $fatal(1, "Empty register table");
    do begin
      visited++;
    end while (registers.prev(key));
    if (visited != 3) $fatal(1, "Reverse iteration skipped a register");
    registers.delete("DATA");
    if (registers.exists("DATA") || registers.num() != 2 ||
        registers["CTRL"] != 1 || registers["STATUS"] != 3)
      $fatal(1, "Single-key deletion failed");
    $display("PASS: reverse traversal of three names, then deletion to two");
    $finish;
  end
endmodule`
  },
  'sv-cv-67': {
    title: '獨立主範例：多種迴圈完成同一個計數任務',
    top: 'tb_loop_families',
    content: '情境：for、foreach、repeat、while、do-while 與 forever 分別累計或巡覽小型資料；每種迴圈都有明確停止條件，不製造零時間無限迴圈。單檔自檢。iverilog -g2012 -s tb_loop_families -o lab.vvp lab.sv；vvp lab.vvp。預期：六種迴圈結果均符合 3 次／總和 6，印出 PASS。',
    code: `module tb_loop_families;
  int values[0:2];
  int for_count, foreach_sum, repeat_count, while_count, do_count, forever_count;
  initial begin
    values[0] = 1; values[1] = 2; values[2] = 3;
    for (int i = 0; i < 3; i++) for_count++;
    foreach (values[i]) foreach_sum += values[i];
    repeat (3) repeat_count++;
    while (while_count < 3) while_count++;
    do do_count++; while (do_count < 3);
    begin : bounded_forever
      forever begin
        forever_count++;
        if (forever_count == 3) disable bounded_forever;
      end
    end
    if (for_count != 3 || foreach_sum != 6 || repeat_count != 3 ||
        while_count != 3 || do_count != 3 || forever_count != 3)
      $fatal(1, "A loop produced the wrong result");
    $display("PASS: six loop forms terminated with expected counts");
    $finish;
  end
endmodule`
  },
  'sv-cv-68': {
    title: '獨立主範例：雙指標 For 迴圈反轉封包',
    top: 'tb_reverse_packet',
    content: '情境：四個 byte 依序為 11、22、33、44；用同一個 for 的前後雙指標把順序反轉到另一陣列。單檔自檢，不使用隨機化。iverilog -g2012 -s tb_reverse_packet -o lab.vvp lab.sv；vvp lab.vvp。預期：輸出為 44、33、22、11，印出 PASS。',
    code: `module tb_reverse_packet;
  logic [7:0] input_bytes[0:3], reversed[0:3];
  int front, back;
  initial begin
    input_bytes[0] = 8'h11; input_bytes[1] = 8'h22;
    input_bytes[2] = 8'h33; input_bytes[3] = 8'h44;
    back = 3;
    for (front = 0; front < 4; front++) begin
      reversed[front] = input_bytes[back];
      back--;
    end
    if (reversed[0] !== 8'h44 || reversed[1] !== 8'h33 ||
        reversed[2] !== 8'h22 || reversed[3] !== 8'h11)
      $fatal(1, "Two-index reversal failed");
    $display("PASS: four-byte packet reversed with two for indices");
    $finish;
  end
endmodule`
  },
  'sv-cv-69': {
    title: '獨立主範例：Foreach 掃描二維矩陣',
    top: 'tb_foreach_matrix',
    content: '情境：二維 2×3 矩陣逐格填入 row+col，使用 foreach 自動取得兩個索引並累計總和。單檔自檢。iverilog -g2012 -s tb_foreach_matrix -o lab.vvp lab.sv；vvp lab.vvp。預期：六個位置全數走訪、總和為 9，印出 PASS。',
    code: `module tb_foreach_matrix;
  int matrix[0:1][0:2];
  int visits, total;
  initial begin
    foreach (matrix[row, col]) matrix[row][col] = row + col;
    foreach (matrix[row, col]) begin
      visits++;
      total += matrix[row][col];
    end
    if (visits != 6 || total != 9 || matrix[1][2] != 3)
      $fatal(1, "Foreach 2D traversal failed");
    $display("PASS: six matrix cells visited, sum 9");
    $finish;
  end
endmodule`
  },
  'sv-cv-70': {
    title: '獨立主範例：Repeat 設定握手等待上限',
    top: 'tb_bounded_ack',
    content: '情境：測試端只等待四個正緣；回應在第三個正緣前變為 1。repeat 迴圈在找到回應後仍會完成剩餘迭代，因此用 found 位元記錄是否曾命中。單檔自帶回應模型與 watchdog。iverilog -g2012 -s tb_bounded_ack -o lab.vvp lab.sv；vvp lab.vvp。預期：四拍內命中且印出 PASS。',
    code: `module tb_bounded_ack;
  timeunit 1ns; timeprecision 1ps;
  bit clk = 0, ack = 0, found = 0;
  int cycles = 0;
  always #5 clk = ~clk;
  initial begin
    #12; ack = 1;
  end
  initial begin
    repeat (4) begin
      @(posedge clk);
      cycles++;
      if (ack) found = 1;
    end
    if (!found || cycles != 4) $fatal(1, "Bounded response check failed");
    $display("PASS: response observed within four repeated clock events");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
