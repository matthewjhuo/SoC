const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage ${top} -do "run -all; quit -f"。`;
export const coverageConstraintLabs = {
  'sv-cv-106': {
    title: '獨立主範例：Static Constraint 限制多個物件', top: 'tb_static_constraint', simulator,
    requiredFeatures: ['static-constraints', 'class-randomization'],
    content: `情境：兩個同類物件各自求解，類別的 static constraint 都限制資料小於 8。單檔自檢兩個物件。${run('tb_static_constraint')}預期：每筆值均在 0–7，印出 PASS。本環境尚未實際模擬。`,
    code: `class SmallValue;
  rand bit [7:0] value;
  static constraint c_limit { value < 8; }
endclass
module tb_static_constraint;
  SmallValue first, second;
  initial begin
    first = new(); second = new();
    repeat (10) begin
      if (!first.randomize() || !second.randomize())
        $fatal(1, "Static-constraint solve failed");
      if (first.value >= 8 || second.value >= 8)
        $fatal(1, "Static limit was not applied");
    end
    $display("PASS: static constraint bounded two independent objects");
    $finish;
  end
endmodule`
  },
  'sv-cv-107': {
    title: '獨立主範例：Inline 硬約束覆寫 Soft 預設值', top: 'tb_soft_override', simulator,
    requiredFeatures: ['soft-constraints', 'inline-randomize'],
    content: `情境：預設優先級為 1，特定測試以 inline 硬約束改為 3；兩次都檢查求解回傳及結果。單檔。${run('tb_soft_override')}預期：先得到 1，再得到 3，印出 PASS。本環境尚未實際模擬。`,
    code: `class PriorityChoice;
  rand bit [2:0] prio_level;
  constraint c_default { soft prio_level == 1; }
endclass
module tb_soft_override;
  PriorityChoice choice;
  initial begin
    choice = new();
    if (!choice.randomize() || choice.prio_level != 1)
      $fatal(1, "Soft default failed");
    if (!choice.randomize() with { prio_level == 3; } || choice.prio_level != 3)
      $fatal(1, "Hard inline override failed");
    $display("PASS: soft priority 1 overridden by hard priority 3");
    $finish;
  end
endmodule`
  },
  'sv-cv-108': {
    title: '獨立主範例：暫停對齊約束以注入一次錯誤', top: 'tb_constraint_toggle', simulator,
    requiredFeatures: ['constraint-mode', 'class-randomization'],
    content: `情境：一般交易地址須四位元組對齊；負向測試暫時關閉 c_align，指定地址 3，之後重新啟用並檢查恢復。單檔。${run('tb_constraint_toggle')}預期：合法、錯誤注入、恢復三段均通過，印出 PASS。本環境尚未實際模擬。`,
    code: `class AlignedAddress;
  rand bit [7:0] address;
  constraint c_align { address % 4 == 0; }
endclass
module tb_constraint_toggle;
  AlignedAddress item;
  initial begin
    item = new();
    if (!item.randomize() || item.address % 4 != 0)
      $fatal(1, "Initial alignment failed");
    item.c_align.constraint_mode(0);
    if (!item.randomize() with { address == 3; } || item.address != 3)
      $fatal(1, "Misalignment injection failed");
    item.c_align.constraint_mode(1);
    if (!item.randomize() || item.address % 4 != 0)
      $fatal(1, "Alignment was not restored");
    $display("PASS: alignment disabled for one injected transfer then restored");
    $finish;
  end
endmodule`
  },
  'sv-cv-109': {
    title: '獨立主範例：匯流排交易不跨 4KB 頁', top: 'tb_bus_transfer', simulator,
    requiredFeatures: ['class-constraints', 'bus-alignment'],
    content: `情境：匯流排每筆搬移 1、2、4 或 8 bytes；地址須依長度對齊，且同一筆不跨 4KB 頁界。單檔自檢 20 筆。${run('tb_bus_transfer')}預期：20 筆均合法，印出 PASS。本環境尚未實際模擬。`,
    code: `class BusTransfer;
  rand bit [11:0] offset;
  rand bit [3:0] bytes;
  constraint legal {
    bytes inside {1, 2, 4, 8};
    int'(offset) % int'(bytes) == 0;
    int'(offset) + int'(bytes) <= 4096;
  }
endclass
module tb_bus_transfer;
  BusTransfer transfer;
  initial begin
    transfer = new();
    repeat (20) begin
      if (!transfer.randomize()) $fatal(1, "Bus solver failed");
      if (!(transfer.bytes inside {1, 2, 4, 8}) ||
          transfer.offset % transfer.bytes != 0 ||
          int'(transfer.offset) + int'(transfer.bytes) > 4096)
        $fatal(1, "Illegal transfer");
    end
    $display("PASS: 20 aligned transfers stayed within a 4KB page");
    $finish;
  end
endmodule`
  },
  'sv-cv-110': {
    title: '獨立主範例：三個 RAM 分區保留安全間距', top: 'tb_memory_regions', simulator,
    requiredFeatures: ['class-constraints', 'array-foreach'],
    content: `情境：在 256-byte RAM 中配置三個各 32 bytes 的區域，相鄰區域至少保留 8-byte gap。單檔定義並檢查起點與終點。${run('tb_memory_regions')}預期：10 次求解都不重疊、留足間距，印出 PASS。本環境尚未實際模擬。`,
    code: `class MemoryRegions;
  rand int unsigned start[3];
  constraint legal {
    foreach (start[i]) start[i] <= 224;
    foreach (start[i])
      if (i > 0) start[i] >= start[i-1] + 40;
  }
endclass
module tb_memory_regions;
  MemoryRegions regions;
  initial begin
    regions = new();
    repeat (10) begin
      if (!regions.randomize()) $fatal(1, "Region solver failed");
      foreach (regions.start[i]) begin
        if (regions.start[i] > 224) $fatal(1, "Region exceeds RAM");
        if (i > 0 && regions.start[i] < regions.start[i-1] + 40)
          $fatal(1, "Region gap smaller than eight bytes");
      end
    end
    $display("PASS: three 32-byte regions maintained eight-byte gaps");
    $finish;
  end
endmodule`
  },
  'sv-cv-111': {
    title: '獨立主範例：Covergroup 的顯式 Sample 與 Stop/Start', top: 'tb_coverage_control', simulator,
    requiredFeatures: ['covergroups', 'coverage-start-stop'],
    content: `情境：操作類型只有讀與寫兩個 bins；停止收集期間的寫取樣不應計入，重新開始後才補齊 100%。單檔。${run('tb_coverage_control')}預期：停止時覆蓋率維持 50%，重新開始後達 100%，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_coverage_control;
  covergroup OperationCoverage with function sample(bit write_op);
    option.per_instance = 1;
    cp_op: coverpoint write_op { bins read_op = {0}; bins write_op_bin = {1}; }
  endgroup
  OperationCoverage coverage;
  initial begin
    coverage = new();
    coverage.sample(0);
    coverage.stop();
    coverage.sample(1);
    if (coverage.get_inst_coverage() < 49.999 || coverage.get_inst_coverage() > 50.001)
      $fatal(1, "Stopped coverage recorded a sample");
    coverage.start();
    coverage.sample(1);
    if (coverage.get_inst_coverage() < 99.999)
      $fatal(1, "Restarted coverage missed write bin");
    $display("PASS: coverage stayed 50 percent while stopped, then reached 100");
    $finish;
  end
endmodule`
  },
  'sv-cv-112': {
    title: '獨立主範例：FIFO 水位邊界覆蓋', top: 'tb_fifo_watermarks', simulator,
    requiredFeatures: ['covergroups', 'functional-coverage'],
    content: `情境：深度四的 FIFO 需測到空、快滿（三筆）與滿三個水位；用定向樣本而非隨機碰運氣。單檔。${run('tb_fifo_watermarks')}預期：三個 bins 全部命中、覆蓋率 100%，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_fifo_watermarks;
  covergroup WatermarkCoverage with function sample(int depth);
    option.per_instance = 1;
    cp_depth: coverpoint depth {
      bins empty = {0}; bins almost_full = {3}; bins full = {4};
    }
  endgroup
  WatermarkCoverage coverage;
  initial begin
    coverage = new();
    coverage.sample(0);
    coverage.sample(3);
    coverage.sample(4);
    if (coverage.get_inst_coverage() < 99.999)
      $fatal(1, "A FIFO boundary was not covered");
    $display("PASS: empty, almost-full, full bins all hit");
    $finish;
  end
endmodule`
  },
  'sv-cv-113': {
    title: '獨立主範例：逐值分箱與整區間分箱差異', top: 'tb_bin_granularity', simulator,
    requiredFeatures: ['covergroups', 'array-bins'],
    content: `情境：對 0–3 建立逐值 bins 和一個整區間 bin；只送 0 時，逐值覆蓋率 25%，整區間已 100%。單檔對照。${run('tb_bin_granularity')}預期：兩種 coverpoint 百分比分別為 25 與 100，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_bin_granularity;
  covergroup Granularity with function sample(bit [1:0] value);
    option.per_instance = 1;
    cp_each: coverpoint value { bins each_value[] = {[0:3]}; }
    cp_grouped: coverpoint value { bins all_values = {[0:3]}; }
  endgroup
  Granularity coverage;
  real each_percent, grouped_percent;
  initial begin
    coverage = new();
    coverage.sample(0);
    each_percent = coverage.cp_each.get_inst_coverage();
    grouped_percent = coverage.cp_grouped.get_inst_coverage();
    if (each_percent < 24.999 || each_percent > 25.001 || grouped_percent < 99.999)
      $fatal(1, "Bin granularity mismatch: each=%f grouped=%f", each_percent, grouped_percent);
    $display("PASS: per-value bins 25 percent; grouped bin 100 percent");
    $finish;
  end
endmodule`
  },
  'sv-cv-114': {
    title: '獨立主範例：排除不合法操作／模式交叉', top: 'tb_cross_filter', simulator,
    requiredFeatures: ['covergroups', 'cross-coverage', 'ignore-bins'],
    content: `情境：read/write 各可 single/burst，但 read-burst 不支援；從四組交叉中排除該組，送出其餘三組。單檔。${run('tb_cross_filter')}預期：合法 cross 的覆蓋率達 100%，印出 PASS。ignore_bins 只影響統計，不是協定斷言。本環境尚未實際模擬。`,
    code: `module tb_cross_filter;
  covergroup TransactionCoverage with function sample(bit write_op, bit burst);
    option.per_instance = 1;
    cp_op: coverpoint write_op { bins read_op = {0}; bins write_op_bin = {1}; }
    cp_burst: coverpoint burst { bins single = {0}; bins burst_mode = {1}; }
    legal_cross: cross cp_op, cp_burst {
      ignore_bins unsupported_read_burst =
        binsof(cp_op.read_op) && binsof(cp_burst.burst_mode);
    }
  endgroup
  TransactionCoverage coverage;
  initial begin
    coverage = new();
    coverage.sample(0, 0);
    coverage.sample(1, 0);
    coverage.sample(1, 1);
    if (coverage.legal_cross.get_inst_coverage() < 99.999)
      $fatal(1, "A supported cross bin was not covered");
    $display("PASS: three supported operation/mode cross bins");
    $finish;
  end
endmodule`
  },
  'sv-cv-115': {
    title: '獨立主範例：管線化重疊請求的一拍回應斷言', top: 'tb_overlapping_ack', simulator,
    requiredFeatures: ['concurrent-assertions', 'cover-property'],
    content: `情境：兩個連續週期的 req 都要在各自的下一拍得到 ack，不能只檢查第一筆；DUT 每拍暫存 req。單檔含 DUT、激勵與兩次 cover action 計數。${run('tb_overlapping_ack')}預期：兩筆重疊中的請求均被覆蓋、零失敗，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module ack_stage(input logic clk, rst_n, req, output logic ack);
  always_ff @(posedge clk) begin
    if (!rst_n) ack <= 0;
    else ack <= req;
  end
endmodule
module tb_overlapping_ack;
  logic clk = 0, rst_n = 0, req = 0, ack;
  int failures = 0, covered = 0;
  always #5 clk = ~clk;
  ack_stage dut(.*);
  a_ack: assert property (@(posedge clk) disable iff (!rst_n) req |=> ack)
    else begin failures++; $error("Missing pipelined ack"); end
  c_ack: cover property (@(posedge clk) disable iff (!rst_n) req ##1 ack)
    covered++;
  initial begin
    repeat (2) @(negedge clk); rst_n = 1; req = 1;
    repeat (2) @(negedge clk); req = 0;
    repeat (2) @(negedge clk);
    if (failures != 0 || covered != 2)
      $fatal(1, "Overlapping requests not both checked");
    $display("PASS: two consecutive requests each produced next-cycle ack");
    $finish;
  end
  initial begin #150; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
