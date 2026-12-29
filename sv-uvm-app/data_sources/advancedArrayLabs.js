export const advancedArrayLabs = {
  'sv-cv-61': {
    title: '獨立主範例：陣列篩選、排序與條件總和',
    top: 'tb_array_methods',
    simulator: 'full-systemverilog',
    requiredFeatures: ['array-locator-methods', 'array-ordering-methods', 'array-reduction-with'],
    content: '情境：待處理優先級為 5、2、7、4；找出偶數、整體排序、加總大於 4 的值。單檔自帶輸入與預期結果。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_array_methods -do "run -all; quit -f"。預期：偶數為 2／4，排序後為 2／4／5／7，條件總和為 12，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_array_methods;
  int priorities[$] = {5, 2, 7, 4};
  int even_values[$];
  int large_sum;
  initial begin
    even_values = priorities.find() with (item % 2 == 0);
    if (even_values.size() != 2 || even_values[0] != 2 || even_values[1] != 4)
      $fatal(1, "Locator result failed");
    priorities.sort();
    large_sum = priorities.sum() with (item > 4 ? item : 0);
    if (priorities[0] != 2 || priorities[1] != 4 ||
        priorities[2] != 5 || priorities[3] != 7 || large_sum != 12)
      $fatal(1, "Sort or conditional sum failed");
    $display("PASS: even filter, ascending order, conditional sum 12");
    $finish;
  end
endmodule`
  },
  'sv-cv-62': {
    title: '獨立主範例：二維 Unpacked 陣列的行列檢查',
    top: 'tb_unpacked_matrix',
    content: '情境：2×3 的 unpacked 記憶矩陣以逐格賦值填入 1–6；檢查行列大小、四角與總和。單檔自檢。iverilog -g2012 -s tb_unpacked_matrix -o lab.vvp lab.sv；vvp lab.vvp。預期：兩列、三欄、總和 21，印出 PASS。',
    code: `module tb_unpacked_matrix;
  int matrix[0:1][0:2];
  int total;
  initial begin
    total = 0;
    for (int row = 0; row < 2; row++)
      for (int col = 0; col < 3; col++)
        matrix[row][col] = row * 3 + col + 1;
    for (int row = 0; row < 2; row++)
      for (int col = 0; col < 3; col++)
        total += matrix[row][col];
    if ($size(matrix, 1) != 2 || $size(matrix, 2) != 3 ||
        matrix[0][0] != 1 || matrix[1][2] != 6 || total != 21)
      $fatal(1, "Unpacked matrix dimensions or values failed");
    $display("PASS: 2x3 unpacked matrix, sum 21");
    $finish;
  end
endmodule`
  },
  'sv-cv-63': {
    title: '獨立主範例：陣列邊界與 Streaming 位元組打包',
    top: 'tb_array_streaming',
    simulator: 'full-systemverilog',
    requiredFeatures: ['streaming-concatenation', 'array-query-functions'],
    content: '情境：兩個 unpacked byte 為 0x12、0x34；以 streaming concatenation 依順序打包成 16-bit 值，並用 $left/$right/$size 檢查陣列邊界。完整單檔。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_array_streaming -do "run -all; quit -f"。預期：邊界為 0／1，打包值為 0x1234，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_array_streaming;
  bit [7:0] bytes[0:1];
  bit [15:0] packed_word;
  initial begin
    bytes[0] = 8'h12;
    bytes[1] = 8'h34;
    packed_word = {>>8{bytes}};
    if ($left(bytes) != 0 || $right(bytes) != 1 || $size(bytes) != 2)
      $fatal(1, "Unpacked array boundaries failed");
    if (packed_word !== 16'h1234) $fatal(1, "Streaming byte order failed");
    $display("PASS: byte array [0:1] streams to 16'h1234");
    $finish;
  end
endmodule`
  },
  'sv-cv-64': {
    title: '獨立主範例：四深度 Queue 的 FIFO 順序',
    top: 'tb_queue_fifo',
    content: '情境：用 queue 模擬深度為四的資料 FIFO；先檢查容量，再逐筆 pop_front 驗證順序。此範例以明確 size 檢查防止超容量 push，不把模擬器對 bounded queue 溢位的警告當成正確性依據。單檔完整。iverilog -g2012 -s tb_queue_fifo -o lab.vvp lab.sv；vvp lab.vvp。預期：容量達四、依序彈出 10／20／30／40，印出 PASS。',
    code: `module tb_queue_fifo;
  int fifo[$:3];
  int value;
  initial begin
    for (int i = 1; i <= 4; i++) begin
      if (fifo.size() >= 4) $fatal(1, "FIFO overflow guard failed");
      fifo.push_back(i * 10);
    end
    if (fifo.size() != 4) $fatal(1, "FIFO did not reach capacity");
    for (int i = 1; i <= 4; i++) begin
      value = fifo.pop_front();
      if (value != i * 10) $fatal(1, "FIFO order failed at %0d", i);
    end
    if (fifo.size() != 0) $fatal(1, "FIFO did not drain");
    $display("PASS: four-deep queue preserves FIFO order");
    $finish;
  end
endmodule`
  },
  'sv-cv-65': {
    title: '獨立主範例：Dynamic Array 擴容與值複製',
    top: 'tb_dynamic_copy',
    content: '情境：原始動態陣列含 3、5，擴容後加入 8，再賦值複製給另一陣列；修改複本時原陣列不應被修改。單檔自檢。iverilog -g2012 -s tb_dynamic_copy -o lab.vvp lab.sv；vvp lab.vvp。預期：原陣列仍為 3／5／8、複本首值變 99，印出 PASS。',
    code: `module tb_dynamic_copy;
  int original[], copied[];
  initial begin
    original = new[2];
    original[0] = 3; original[1] = 5;
    original = new[3](original);
    original[2] = 8;
    copied = original;
    copied[0] = 99;
    if (original.size() != 3 || copied.size() != 3 ||
        original[0] != 3 || original[1] != 5 || original[2] != 8 ||
        copied[0] != 99)
      $fatal(1, "Dynamic array resize or value copy failed");
    $display("PASS: resize preserved values and copy remained independent");
    $finish;
  end
endmodule`
  }
};
