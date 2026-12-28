export const foundationsLabs = {
  'sv-cv-51': {
    title: '獨立主範例：同步 Reset 的 D 觸發器',
    top: 'tb_sync_reset_flop',
    content: '情境：D 觸發器只在正緣更新，reset 為同步有效高。單檔包含 DUT 與定向自檢。iverilog -g2012 -s tb_sync_reset_flop -o lab.vvp lab.sv；vvp lab.vvp。預期：先擷取 1，再在正緣將 reset 清為 0，解除 reset 後擷取 1，印出 PASS。',
    code: `module sync_reset_flop(input logic clk, reset, data, output logic q);
  timeunit 1ns; timeprecision 1ps;
  always_ff @(posedge clk) begin
    if (reset) q <= 0;
    else q <= data;
  end
endmodule
module tb_sync_reset_flop;
  timeunit 1ns; timeprecision 1ps;
  logic clk = 0, reset = 0, data = 1, q;
  sync_reset_flop dut(.*);
  always #5 clk = ~clk;
  initial begin
    @(posedge clk); #1;
    if (q !== 1) $fatal(1, "First data capture failed");
    @(negedge clk); reset = 1;
    @(posedge clk); #1;
    if (q !== 0) $fatal(1, "Synchronous reset failed");
    @(negedge clk); reset = 0;
    @(posedge clk); #1;
    if (q !== 1) $fatal(1, "Capture after reset failed");
    $display("PASS: data, synchronous reset, data after reset");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-52': {
    title: '獨立主範例：四個並行元件的迷你分層 Testbench',
    top: 'tb_layered_pipeline',
    simulator: 'full-systemverilog',
    requiredFeatures: ['typed-mailboxes', 'fork-join'],
    content: '情境：Generator 送三筆整數至 Driver；Monitor 將 DUT 的 doubled 值送到 Scoreboard。四個長時間運作的元件在同一時間軸上並行。完整單檔含通道、行為 DUT 與檢查，無前章依賴。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_layered_pipeline -do "run -all; quit -f"。預期：Scoreboard 完成 3 筆比對後印出 PASS；各 mailbox 傳的是整數值，不存在 handle 重用。本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_layered_pipeline;
  mailbox #(int) generated, driven, observed;
  int checked = 0;
  initial begin
    generated = new(); driven = new(); observed = new();
    fork
      begin : generator
        for (int value = 1; value <= 3; value++) generated.put(value);
      end
      begin : driver
        int value;
        repeat (3) begin generated.get(value); driven.put(value); end
      end
      begin : monitor
        int value;
        repeat (3) begin
          driven.get(value);
          observed.put(value * 2); // Small deterministic DUT model.
        end
      end
      begin : scoreboard
        int actual;
        for (int expected = 2; expected <= 6; expected += 2) begin
          observed.get(actual);
          if (actual != expected) $fatal(1, "Expected %0d got %0d", expected, actual);
          checked++;
        end
      end
    join
    if (checked != 3) $fatal(1, "Scoreboard did not check all values");
    $display("PASS: generator, driver, monitor and scoreboard checked three values");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-53': {
    title: '獨立主範例：比較二態與四態的初始化結果',
    top: 'tb_state_types',
    content: '情境：未初始化 logic 保有 X，bit 只可能為 0／1 且預設為 0；同時檢查 byte、int 的位寬。單檔自檢。iverilog -g2012 -s tb_state_types -o lab.vvp lab.sv；vvp lab.vvp。預期：X 與 0 明確區分，byte 為 8 bit、int 為 32 bit，印出 PASS。',
    code: `module tb_state_types;
  logic unknown_state;
  bit two_state;
  byte signed_byte;
  int wide_integer;
  initial begin
    if (unknown_state !== 1'bx || two_state !== 1'b0)
      $fatal(1, "Initialization states differ from expectations");
    if ($bits(signed_byte) != 8 || $bits(wide_integer) != 32)
      $fatal(1, "Built-in integer widths are wrong");
    signed_byte = -8'sd1;
    wide_integer = signed_byte;
    if (wide_integer != -1) $fatal(1, "Signed byte extension failed");
    $display("PASS: four-state X, two-state zero and integer widths");
    $finish;
  end
endmodule`
  },
  'sv-cv-54': {
    title: '獨立主範例：Logic 控制與 Wire 三態匯流排',
    top: 'tb_tristate_wire',
    content: '情境：兩個裝置共用一條 wire 匯流排，但每次只允許其中一個 enable；logic 控制訊號選擇驅動者。單檔自檢兩種方向和無人驅動時的 Z。iverilog -g2012 -s tb_tristate_wire -o lab.vvp lab.sv；vvp lab.vvp。預期：先讀到 0x5A，再讀到 0xA5，最後是 Z，印出 PASS。',
    code: `module tb_tristate_wire;
  logic enable_a = 0, enable_b = 0;
  wire [7:0] shared;
  assign shared = enable_a ? 8'h5a : 8'hzz;
  assign shared = enable_b ? 8'ha5 : 8'hzz;
  initial begin
    enable_a = 1; #1;
    if (shared !== 8'h5a) $fatal(1, "Device A drive failed");
    enable_a = 0; enable_b = 1; #1;
    if (shared !== 8'ha5) $fatal(1, "Device B drive failed");
    enable_b = 0; #1;
    if (shared !== 8'hzz) $fatal(1, "Bus did not return to high impedance");
    $display("PASS: two exclusive tri-state drivers and undriven Z");
    $finish;
  end
endmodule`
  },
  'sv-cv-55': {
    title: '獨立主範例：有號延伸與無號 Byte 回捲',
    top: 'tb_integer_sizes',
    content: '情境：signed byte 的 -1 指派給 int 應符號延伸；unsigned byte 的 255 再加 1 則截斷回 0。單檔分別檢查，不把有號與無號隱式混算混入期望值。iverilog -g2012 -s tb_integer_sizes -o lab.vvp lab.sv；vvp lab.vvp。預期：-1 與 0 均正確，印出 PASS。',
    code: `module tb_integer_sizes;
  byte signed_byte;
  byte unsigned unsigned_byte;
  int extended;
  initial begin
    signed_byte = -8'sd1;
    extended = signed_byte;
    if (extended !== -1) $fatal(1, "Signed extension failed");
    unsigned_byte = 8'hff;
    unsigned_byte = unsigned_byte + 8'd1;
    if (unsigned_byte !== 8'h00) $fatal(1, "Byte truncation failed");
    $display("PASS: signed extension gives -1; unsigned byte wraps to 0");
    $finish;
  end
endmodule`
  }
};
