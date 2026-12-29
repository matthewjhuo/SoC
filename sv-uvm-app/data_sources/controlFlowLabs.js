export const controlFlowLabs = {
  'sv-cv-71': {
    title: '獨立主範例：Do-While 輪詢與 While 排空 Queue',
    top: 'tb_poll_and_drain',
    content: '情境：狀態讀取至少執行一次，最多三次就必須完成；之後用 while 排空三筆待處理資料。單檔內建狀態模型與自檢。iverilog -g2012 -s tb_poll_and_drain -o lab.vvp lab.sv；vvp lab.vvp。預期：第三次輪詢得到 ready，Queue 依序排空並得到總和 6，印出 PASS。',
    code: `module tb_poll_and_drain;
  int pending[$];
  int polls, ready, value, sum;
  initial begin
    pending.push_back(1); pending.push_back(2); pending.push_back(3);
    do begin
      polls++;
      ready = (polls == 3);
    end while (!ready && polls < 3);
    if (!ready || polls != 3) $fatal(1, "Bounded do-while poll failed");
    while (pending.size() > 0) begin
      value = pending.pop_front();
      sum += value;
    end
    if (sum != 6 || pending.size() != 0) $fatal(1, "While drain failed");
    $display("PASS: ready after three polls; queue drained with sum 6");
    $finish;
  end
endmodule`
  },
  'sv-cv-72': {
    title: '獨立主範例：Continue 略過無效樣本，Break 在首錯停下',
    top: 'tb_filter_until_error',
    simulator: 'full-systemverilog',
    requiredFeatures: ['break-statement', 'continue-statement'],
    content: '情境：輸入 0、5、0、7、-1、9；0 表示空槽需略過，-1 表示錯誤並停止，9 不應被處理。完整單檔，輸出檢查總和及掃描數。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_filter_until_error -do "run -all; quit -f"。預期：僅加總 5+7=12，檢查到第五格就停止，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_filter_until_error;
  int samples[0:5];
  int sum, scanned;
  initial begin
    samples[0] = 0; samples[1] = 5; samples[2] = 0;
    samples[3] = 7; samples[4] = -1; samples[5] = 9;
    for (int i = 0; i < 6; i++) begin
      scanned++;
      if (samples[i] == 0) continue;
      if (samples[i] < 0) break;
      sum += samples[i];
    end
    if (sum != 12 || scanned != 5)
      $fatal(1, "Break/continue processing failed");
    $display("PASS: zeros skipped, first error stopped scan before final item");
    $finish;
  end
endmodule`
  },
  'sv-cv-73': {
    title: '獨立主範例：Unique 與 Priority If 的合法選擇',
    top: 'tb_if_intent',
    simulator: 'full-systemverilog',
    requiredFeatures: ['unique-if-runtime-checks', 'priority-if-runtime-checks'],
    content: '情境：read/write 互斥控制使用 unique if；error 比 warning 優先。單檔自檢合法輸入的輸出，並保留語言關鍵字供支援執行期檢查的模擬器使用。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_if_intent -do "run -all; quit -f"。預期：read 與 write 路徑分別正確，雙旗標同時為真時 error 優先，印出 PASS。Icarus 不能作為 unique／priority 語意驗證依據；本環境尚未實際模擬。',
    code: `module if_intent(
  input logic read_en, write_en, error_flag, warning_flag,
  output logic [1:0] action, severity
);
  always_comb begin
    unique if (read_en) action = 2'd1;
    else if (write_en) action = 2'd2;
    else action = 2'd0;
    priority if (error_flag) severity = 2'd2;
    else if (warning_flag) severity = 2'd1;
    else severity = 2'd0;
  end
endmodule
module tb_if_intent;
  logic read_en = 0, write_en = 0, error_flag = 0, warning_flag = 0;
  logic [1:0] action, severity;
  if_intent dut(.*);
  initial begin
    read_en = 1; #1;
    if (action !== 1) $fatal(1, "Read branch failed");
    read_en = 0; write_en = 1; #1;
    if (action !== 2) $fatal(1, "Write branch failed");
    error_flag = 1; warning_flag = 1; #1;
    if (severity !== 2) $fatal(1, "Error priority failed");
    $display("PASS: exclusive actions and error-before-warning priority");
    $finish;
  end
endmodule`
  },
  'sv-cv-74': {
    title: '獨立主範例：Unique Case Inside 解碼位址區段',
    top: 'tb_case_regions',
    simulator: 'full-systemverilog',
    requiredFeatures: ['case-inside', 'unique-case-runtime-checks'],
    content: '情境：8-bit 位址依區段分配到低、中、高三個裝置；三個範圍互斥且覆蓋全部合法位址。單檔自檢邊界值。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_case_regions -do "run -all; quit -f"。預期：0x00／0x3F 落低區、0x40／0x7F 落中區、0x80／0xFF 落高區，印出 PASS。本環境尚未實際模擬。',
    code: `module address_regions(input logic [7:0] address, output logic [1:0] region);
  always_comb begin
    unique case (address) inside
      [8'h00:8'h3f]: region = 0;
      [8'h40:8'h7f]: region = 1;
      [8'h80:8'hff]: region = 2;
    endcase
  end
endmodule
module tb_case_regions;
  logic [7:0] address;
  logic [1:0] region;
  address_regions dut(.*);
  task automatic check(input logic [7:0] input_address, input logic [1:0] expected);
    address = input_address;
    #1;
    if (region !== expected) $fatal(1, "Address %h expected region %0d got %0d", address, expected, region);
  endtask
  initial begin
    check(8'h00, 0); check(8'h3f, 0);
    check(8'h40, 1); check(8'h7f, 1);
    check(8'h80, 2); check(8'hff, 2);
    $display("PASS: all six region boundaries decoded");
    $finish;
  end
endmodule`
  },
  'sv-cv-75': {
    title: '獨立主範例：移位暫存器與組合奇偶校驗',
    top: 'tb_shift_parity',
    content: '情境：同步 Reset 清除暫存器；每個後續正緣把 serial_in 推進 4-bit 移位暫存器，always_comb 即時計算 XOR parity。單檔含 DUT、四個定向 bit 和自檢；不以鎖存器示範未完整賦值，避免混淆主測試目標。iverilog -g2012 -s tb_shift_parity -o lab.vvp lab.sv；vvp lab.vvp。預期：輸入 1、0、1、1 後暫存器為 1011，parity 為 1，印出 PASS。',
    code: `module shift_parity(input logic clk, rst_n, serial_in,
                    output logic [3:0] stored, output logic parity);
  timeunit 1ns; timeprecision 1ps;
  always_ff @(posedge clk) begin
    if (!rst_n) stored <= 0;
    else stored <= {stored[2:0], serial_in};
  end
  always_comb parity = ^stored;
endmodule
module tb_shift_parity;
  timeunit 1ns; timeprecision 1ps;
  logic clk = 0, rst_n = 0, serial_in = 0;
  logic [3:0] stored;
  logic parity;
  shift_parity dut(.*);
  always #5 clk = ~clk;
  initial begin
    @(posedge clk); #1;
    if (stored !== 0) $fatal(1, "Synchronous reset failed");
    @(negedge clk); rst_n = 1; serial_in = 1;
    @(negedge clk); serial_in = 0;
    @(negedge clk); serial_in = 1;
    @(negedge clk); serial_in = 1;
    @(posedge clk); #1;
    if (stored !== 4'b1011 || parity !== 1'b1)
      $fatal(1, "Shift or parity mismatch: stored=%b parity=%b", stored, parity);
    $display("PASS: shifted 1011 and odd parity 1");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
