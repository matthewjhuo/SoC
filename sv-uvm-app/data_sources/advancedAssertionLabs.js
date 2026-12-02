const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage ${top} -do "run -all; quit -f"。`;
export const advancedAssertionLabs = {
  'sv-cv-116': {
    title: '獨立主範例：即時 Assertion 檢查資料上限', top: 'tb_immediate_limit',
    content: '情境：三筆資料 0、10、15 都不得超過 15；使用 procedural immediate assertion，失敗時直接 fatal。單檔定向自檢。iverilog -g2012 -s tb_immediate_limit -o lab.vvp lab.sv；vvp lab.vvp。預期：三筆均檢查後印出 PASS。',
    code: `module tb_immediate_limit;
  int values[0:2];
  int checked;
  initial begin
    values[0] = 0; values[1] = 10; values[2] = 15;
    foreach (values[i]) begin
      assert (values[i] >= 0 && values[i] <= 15)
        else $fatal(1, "Value %0d outside 0..15", values[i]);
      checked++;
    end
    if (checked != 3) $fatal(1, "An immediate assertion was skipped");
    $display("PASS: three immediate range assertions completed");
    $finish;
  end
endmodule`
  },
  'sv-cv-117': {
    title: '獨立主範例：SVA Local Variable 保留請求資料', top: 'tb_sva_data_snapshot', simulator,
    requiredFeatures: ['SVA-local-variables', 'concurrent-assertions', 'cover-property'],
    content: `情境：req 當拍擷取 data，下一拍 ack 必須伴隨相同 result；property local variable 保存每筆請求的資料，即使請求重疊也分別檢查。單檔。${run('tb_sva_data_snapshot')}預期：兩筆資料 0x12、0x34 均匹配，cover 計數為 2 且零失敗，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_sva_data_snapshot;
  logic clk = 0, rst_n = 0, req = 0, ack = 0;
  logic [7:0] data = 0, result = 0;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  always_ff @(posedge clk) begin
    if (!rst_n) begin ack <= 0; result <= 0; end
    else begin ack <= req; if (req) result <= data; end
  end
  property p_data_matches;
    logic [7:0] saved;
    @(posedge clk) disable iff (!rst_n)
      (req, saved = data) |=> (ack && result == saved);
  endproperty
  a_data: assert property (p_data_matches)
    else begin failures++; $error("Response data mismatch"); end
  c_data: cover property (p_data_matches) covered++;
  initial begin
    repeat (2) @(negedge clk); rst_n = 1; req = 1; data = 8'h12;
    @(negedge clk); data = 8'h34;
    @(negedge clk); req = 0;
    repeat (2) @(negedge clk);
    if (failures != 0 || covered != 2) $fatal(1, "Local-variable property inactive or failing");
    $display("PASS: two overlapping data snapshots matched their responses");
    $finish;
  end
  initial begin #150; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-118': {
    title: '獨立主範例：Rose/Fell 與 Stable 的取樣檢查', top: 'tb_sampled_functions', simulator,
    requiredFeatures: ['sampled-value-functions', 'concurrent-assertions', 'cover-property'],
    content: `情境：enable 從 0 上升後，資料在下一拍必須保持不變；再觀察 enable 下降。$rose、$fell 與 $stable 使用同一時脈取樣。單檔。${run('tb_sampled_functions')}預期：各觀察一次且無失敗，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_sampled_functions;
  logic clk = 0, rst_n = 0, enable = 0;
  logic [7:0] data = 8'h5a;
  int rises = 0, falls = 0, failures = 0;
  always #5 clk = ~clk;
  a_hold: assert property (@(posedge clk) disable iff (!rst_n)
    $rose(enable) |=> $stable(data))
    else begin failures++; $error("Data changed after enable rise"); end
  c_rise: cover property (@(posedge clk) disable iff (!rst_n) $rose(enable)) rises++;
  c_fall: cover property (@(posedge clk) disable iff (!rst_n) $fell(enable)) falls++;
  initial begin
    repeat (2) @(negedge clk); rst_n = 1; enable = 1;
    repeat (2) @(negedge clk); enable = 0;
    repeat (2) @(negedge clk);
    if (rises != 1 || falls != 1 || failures != 0)
      $fatal(1, "Sampled-value checks failed or were inactive");
    $display("PASS: one rise, one fall, stable data after rise");
    $finish;
  end
  initial begin #120; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-119': {
    title: '獨立主範例：固定兩拍回應 SVA', top: 'tb_two_cycle_response', simulator,
    requiredFeatures: ['concurrent-assertions', 'SVA-cycle-delay', 'cover-property'],
    content: `情境：DUT 有兩級回應管線；req 後第二個取樣週期必須出現 done。用 ##2 與 cover action 檢查兩筆真正觸發的請求。單檔。${run('tb_two_cycle_response')}預期：兩次 cover、零失敗，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_two_cycle_response;
  logic clk = 0, rst_n = 0, req = 0, stage = 0, done = 0;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  always_ff @(posedge clk) begin
    if (!rst_n) begin stage <= 0; done <= 0; end
    else begin stage <= req; done <= stage; end
  end
  a_response: assert property (@(posedge clk) disable iff (!rst_n)
    req |-> ##2 done)
    else begin failures++; $error("Missing two-cycle response"); end
  c_response: cover property (@(posedge clk) disable iff (!rst_n)
    req ##2 done) covered++;
  initial begin
    repeat (2) @(negedge clk); rst_n = 1; req = 1;
    @(negedge clk); req = 0;
    repeat (3) @(negedge clk); req = 1;
    @(negedge clk); req = 0;
    repeat (4) @(negedge clk);
    if (failures != 0 || covered != 2) $fatal(1, "Two-cycle property inactive or failing");
    $display("PASS: two requests each met the fixed two-cycle response");
    $finish;
  end
  initial begin #200; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
