// Each lab is a separate, single-file compilation unit with its own stimulus.
export const svaLabs = {
  'sv-ch17': {
    title: '獨立主範例：授權訊號的即時與跨拍檢查',
    top: 'tb_grant_assertions',
    simulator: 'full-systemverilog',
    requiredFeatures: ['immediate-assertions', 'concurrent-assertions'],
    content: '情境：兩個授權位元不可同時為 1，且請求後下一拍必須出現授權。單檔包含 stimulus 與兩類 assertion；不依賴前章。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_grant_assertions -do "run -all; quit -f"。預期：兩筆請求被實際送出，無 immediate 或 concurrent assertion 失敗，印出 PASS。需開啟 concurrent assertion；本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_grant_assertions;
  bit clk = 0, rst_n = 0, req = 0;
  bit [1:0] grant = 0;
  int requests = 0, failures = 0;
  always #5 clk = ~clk;
  always @(posedge clk) begin
    if (!rst_n) grant <= 0;
    else grant <= req ? 2'b01 : 2'b00;
    assert ($onehot0(grant)) else begin failures++; $error("Grant overlap"); end
  end
  a_response: assert property (@(posedge clk) disable iff (!rst_n) req |=> grant[0])
    else begin failures++; $error("Missing grant"); end
  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    repeat (2) begin
      req = 1; requests++;
      @(negedge clk); req = 0;
      repeat (2) @(negedge clk);
    end
    if (requests != 2 || failures != 0) $fatal(1, "Grant checks failed");
    $display("PASS: two request/grant checks and zero grant overlap");
    $finish;
  end
  initial begin #150; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch18': {
    title: '獨立主範例：同拍與隔拍蘊含的差異',
    top: 'tb_implication_timing',
    simulator: 'full-systemverilog',
    requiredFeatures: ['concurrent-assertions', 'cover-property'],
    content: '情境：命令在當拍帶有合法編碼，下一拍才產生回應。以 |-> 檢查當拍編碼，|=> 檢查隔拍回應；cover action 確認不是空洞通過。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_implication_timing -do "run -all; quit -f"。預期：兩次 cover 成功、零失敗、印出 PASS。此單檔不需外部 DUT；本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_implication_timing;
  bit clk = 0, rst_n = 0, cmd = 0, rsp = 0;
  bit [1:0] opcode = 0;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  always @(posedge clk) begin
    if (!rst_n) rsp <= 0;
    else rsp <= cmd;
  end
  a_same_cycle: assert property (@(posedge clk) disable iff (!rst_n) cmd |-> opcode == 2'b10)
    else begin failures++; $error("Bad opcode"); end
  a_next_cycle: assert property (@(posedge clk) disable iff (!rst_n) cmd |=> rsp)
    else begin failures++; $error("Late response"); end
  c_next_cycle: cover property (@(posedge clk) disable iff (!rst_n) cmd ##1 rsp) covered++;
  initial begin
    repeat (2) @(negedge clk); rst_n = 1;
    repeat (2) begin
      opcode = 2'b10; cmd = 1;
      @(negedge clk); cmd = 0;
      repeat (2) @(negedge clk);
    end
    if (failures != 0 || covered != 2) $fatal(1, "Timing assertions inactive or failing");
    $display("PASS: same-cycle opcode and two next-cycle responses");
    $finish;
  end
  initial begin #150; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch19': {
    title: '獨立主範例：三個連續 Beat 的 Burst 序列',
    top: 'tb_burst_repetition',
    simulator: 'full-systemverilog',
    requiredFeatures: ['concurrent-assertions', 'sequence-repetition', 'cover-property'],
    content: '情境：start 後連續三拍 beat_ok，最後一拍完成 done。以 [*3] 檢查連續性，cover action 證明兩筆 burst 真正完成。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_burst_repetition -do "run -all; quit -f"。預期：兩筆命中、無斷言失敗、印出 PASS。單檔自帶激勵；本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_burst_repetition;
  bit clk = 0, rst_n = 0, start = 0, beat_ok = 0, done = 0;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  a_burst: assert property (@(posedge clk) disable iff (!rst_n)
    start |=> beat_ok[*3] ##1 done)
    else begin failures++; $error("Burst was interrupted"); end
  c_burst: cover property (@(posedge clk) disable iff (!rst_n)
    start ##1 beat_ok[*3] ##1 done) covered++;
  task automatic send_burst();
    @(negedge clk); start = 1;
    @(negedge clk); start = 0; beat_ok = 1;
    repeat (3) @(negedge clk);
    beat_ok = 0; done = 1;
    @(negedge clk); done = 0;
  endtask
  initial begin
    repeat (2) @(negedge clk); rst_n = 1;
    send_burst();
    send_burst();
    repeat (2) @(negedge clk);
    if (covered != 2 || failures != 0) $fatal(1, "Burst coverage or assertion failed");
    $display("PASS: two independent three-beat bursts");
    $finish;
  end
  initial begin #200; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch20': {
    title: '獨立主範例：晶片選擇保持整段傳輸',
    top: 'tb_chip_select_sequence',
    simulator: 'full-systemverilog',
    requiredFeatures: ['concurrent-assertions', 'throughout-operator', 'cover-property'],
    content: '情境：SPI 簡化傳輸在 start 到 finish 的四拍中，cs_n 必須持續為低。throughout 對整段序列檢查，cover action 確認真的發生兩筆傳輸。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_chip_select_sequence -do "run -all; quit -f"。預期：兩次 cover、零失敗、印出 PASS。此例只驗證片選保持，不聲稱涵蓋完整 SPI 時序；本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_chip_select_sequence;
  bit clk = 0, rst_n = 0, start = 0, finish = 0, cs_n = 1;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  a_select: assert property (@(posedge clk) disable iff (!rst_n)
    start |-> (!cs_n throughout (start ##3 finish)))
    else begin failures++; $error("Chip select released during transfer"); end
  c_select: cover property (@(posedge clk) disable iff (!rst_n)
    start ##3 finish) covered++;
  task automatic send_transfer();
    @(negedge clk); cs_n = 0; start = 1;
    @(negedge clk); start = 0;
    repeat (2) @(negedge clk);
    finish = 1;
    @(negedge clk); finish = 0; cs_n = 1;
  endtask
  initial begin
    repeat (2) @(negedge clk); rst_n = 1;
    send_transfer(); send_transfer();
    repeat (2) @(negedge clk);
    if (covered != 2 || failures != 0) $fatal(1, "Select check inactive or failing");
    $display("PASS: chip select held across two transfers");
    $finish;
  end
  initial begin #200; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
