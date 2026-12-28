// Reviewed replacements. Further chapters must be reviewed before joining this list.
import { coverageLabs } from './coverageLabs.js';
import { ipcLabs } from './ipcLabs.js';
import { svaLabs } from './svaLabs.js';
import { processLabs } from './processLabs.js';
import { collectionLabs } from './collectionLabs.js';
import { dpiLabs } from './dpiLabs.js';
import { interfaceLabs } from './interfaceLabs.js';
import { randomizationLabs } from './randomizationLabs.js';
import { containerLabs } from './containerLabs.js';
import { objectModelLabs } from './objectModelLabs.js';
import { rtlLabs } from './rtlLabs.js';
import { foundationsLabs } from './foundationsLabs.js';
import { advancedTypeLabs } from './advancedTypeLabs.js';
import { advancedArrayLabs } from './advancedArrayLabs.js';
import { loopLabs } from './loopLabs.js';
import { controlFlowLabs } from './controlFlowLabs.js';
import { classLabs } from './classLabs.js';
import { advancedClassLabs } from './advancedClassLabs.js';
import { constraintLabs } from './constraintLabs.js';
import { coverageConstraintLabs } from './coverageConstraintLabs.js';
import { advancedAssertionLabs } from './advancedAssertionLabs.js';
import { advancedInterfaceLabs } from './advancedInterfaceLabs.js';
import { threadLabs } from './threadLabs.js';
import { advancedUtilityLabs } from './advancedUtilityLabs.js';
import { finalSvLabs } from './finalSvLabs.js';
import { uvmBasicsLabs } from './uvmBasicsLabs.js';
import { uvmPhasingLabs } from './uvmPhasingLabs.js';
import { uvmSequenceRalLabs } from './uvmSequenceRalLabs.js';
import { uvmRalFactoryLabs } from './uvmRalFactoryLabs.js';
import { uvmServicesLabs } from './uvmServicesLabs.js';
import { uvmTutorialLabs } from './uvmTutorialLabs.js';
import { uvmComponentLabs } from './uvmComponentLabs.js';
import { uvmObjectPhaseLabs } from './uvmObjectPhaseLabs.js';
import { uvmConfigTlmLabs } from './uvmConfigTlmLabs.js';
import { uvmTlmMacroLabs } from './uvmTlmMacroLabs.js';
import { uvmVirtualEventLabs } from './uvmVirtualEventLabs.js';
import { uvmRalOverviewLabs } from './uvmRalOverviewLabs.js';
import { uvmFinalLabs } from './uvmFinalLabs.js';
import { socIndependentLabs } from './socIndependentLabs.js';
export const independentLabs = {
  ...coverageLabs,
  ...ipcLabs,
  ...svaLabs,
  ...processLabs,
  ...collectionLabs,
  ...dpiLabs,
  ...interfaceLabs,
  ...randomizationLabs,
  ...containerLabs,
  ...objectModelLabs,
  ...rtlLabs,
  ...foundationsLabs,
  ...advancedTypeLabs,
  ...advancedArrayLabs,
  ...loopLabs,
  ...controlFlowLabs,
  ...classLabs,
  ...advancedClassLabs,
  ...constraintLabs,
  ...coverageConstraintLabs,
  ...advancedAssertionLabs,
  ...advancedInterfaceLabs,
  ...threadLabs,
  ...advancedUtilityLabs,
  ...finalSvLabs,
  ...uvmBasicsLabs,
  ...uvmPhasingLabs,
  ...uvmSequenceRalLabs,
  ...uvmRalFactoryLabs,
  ...uvmServicesLabs,
  ...uvmTutorialLabs,
  ...uvmComponentLabs,
  ...uvmObjectPhaseLabs,
  ...uvmConfigTlmLabs,
  ...uvmTlmMacroLabs,
  ...uvmVirtualEventLabs,
  ...uvmRalOverviewLabs,
  ...uvmFinalLabs,
  ...socIndependentLabs,
  'sv-ch1': {
    title: '獨立主範例：飽和加法器的定向自檢驗',
    content: '情境：8-bit 音訊增益資料相加時，結果超出 255 必須飽和，不能回捲。此單檔包含 DUT、激勵與自檢驗，無須其他章節。使用 Icarus Verilog：iverilog -g2012 -s tb_saturating_add -o lab.vvp lab.sv，再執行 vvp lab.vvp。預期：三種邊界測試完成並印出 PASS。',
    top: 'tb_saturating_add',
    code: `module saturating_add(input logic [7:0] a, b, output logic [7:0] y);
  timeunit 1ns; timeprecision 1ps;
  logic [8:0] wide_sum;
  always_comb begin
    wide_sum = {1'b0, a} + {1'b0, b};
    y = wide_sum[8] ? 8'hff : wide_sum[7:0];
  end
endmodule

module tb_saturating_add;
  timeunit 1ns; timeprecision 1ps;
  logic [7:0] a, b, y;
  saturating_add dut(.*);
  task automatic check(input logic [7:0] x, z, expected);
    a = x; b = z;
    #1;
    if (y !== expected) $fatal(1, "x=%0d z=%0d expected=%0d got=%0d", x, z, expected, y);
  endtask
  initial begin
    check(8'd0, 8'd0, 8'd0);
    check(8'd100, 8'd155, 8'd255);
    check(8'd250, 8'd10, 8'd255);
    $display("PASS: zero, exact limit, overflow saturation");
    $finish;
  end
endmodule`
  },
  'sv-ch2': {
    title: '獨立主範例：感測器有號資料與未知值檢查',
    content: '情境：感測器輸入 8-bit 二補數，需保留負值，同時防止未初始化資料被 2-state 型別悄悄清除。此單檔不需要 DUT 或其他章節。iverilog -g2012 -s tb_sensor_types -o lab.vvp lab.sv；vvp lab.vvp。預期：-8 經符號延伸仍為 -8，而 X 轉入 bit 後變成 0，最後印出 PASS。',
    top: 'tb_sensor_types',
    code: `module tb_sensor_types;
  logic signed [7:0] raw;
  logic signed [15:0] extended;
  logic [7:0] uncertain;
  bit [7:0] two_state;
  initial begin
    raw = -8'sd8;
    extended = raw;
    if (extended !== -16'sd8) $fatal(1, "Sign extension failed");
    uncertain = 8'b10x00101;
    if (!$isunknown(uncertain)) $fatal(1, "Unknown bit was lost before conversion");
    two_state = uncertain;
    if (two_state !== 8'b10000101) $fatal(1, "Unexpected 4-state to 2-state conversion");
    if ((1'bx === 1'b0) !== 1'b0) $fatal(1, "Case equality must return a known result");
    $display("PASS: signed=%0d, raw=%b, converted=%b", extended, uncertain, two_state);
    $finish;
  end
endmodule`
  },
  'sv-ch3': {
    title: '獨立主範例：將三筆網路封包解包為 Byte 矩陣',
    content: '情境：輸入包含三個 32-bit network-order word；先以 unpacked array 保存各筆資料，再以 indexed part-select 取出每筆四個 byte。與前兩章的算術和型別情境獨立。iverilog -g2012 -s tb_packet_matrix -o lab.vvp lab.sv；vvp lab.vvp。預期：第一筆為 12/34/56/78、第三筆尾 byte 為 04，矩陣校驗總和為 0x017e，最後印出 PASS。',
    top: 'tb_packet_matrix',
    code: `module tb_packet_matrix;
  logic [31:0] words [0:2];
  logic [7:0] bytes_by_packet [0:2][0:3];
  integer checksum;
  initial begin
    words[0] = 32'h12345678;
    words[1] = 32'h00102030;
    words[2] = 32'h01020304;
    checksum = 0;
    for (int p = 0; p < 3; p++) begin
      for (int lane = 0; lane < 4; lane++) begin
        bytes_by_packet[p][lane] = words[p][31 - 8*lane -: 8];
        checksum += int'(bytes_by_packet[p][lane]);
      end
    end
    if (bytes_by_packet[0][0] !== 8'h12 || bytes_by_packet[0][3] !== 8'h78)
      $fatal(1, "Network byte order is incorrect");
    if (bytes_by_packet[2][3] !== 8'h04) $fatal(1, "Matrix indexing failed");
    if (checksum != 'h17e) $fatal(1, "Checksum got %h", checksum);
    $display("PASS: three independent packets decoded, checksum=%h", checksum);
    $finish;
  end
endmodule`
  },
  'sv-ch4': {
    title: '獨立主範例：配送計價策略的多型與物件別名',
    content: '情境：一般配送與快速配送使用不同計價公式，同時觀察 virtual 方法、非 virtual 方法與 handle 複製的差異。單檔包含完整類別及測試，不引用封包範例或其他章節。需支援 class 繼承與 virtual 方法的 SystemVerilog 模擬器；例如 Questa：vlog -sv lab.sv，再以 vsim -c tb_delivery_policy -do "run -all; quit -f" 執行。預期：基底 handle 呼叫子類 cost 得到 7，非 virtual kind 仍回傳 standard；別名共享 tag，另一個新物件不受影響。最後印出 PASS。此例尚未在本專案環境實際模擬驗證。',
    top: 'tb_delivery_policy',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'virtual-methods'],
    code: `class DeliveryPolicy;
  int tag;
  function new(int tag = 0);
    this.tag = tag;
  endfunction
  virtual function int cost(int weight);
    return 2 + weight;
  endfunction
  function string kind();
    return "standard";
  endfunction
endclass

class ExpressPolicy extends DeliveryPolicy;
  function new(int tag = 0);
    super.new(tag);
  endfunction
  virtual function int cost(int weight);
    return 1 + weight / 2;
  endfunction
  function string kind();
    return "express";
  endfunction
endclass

module tb_delivery_policy;
  DeliveryPolicy base_handle, alias_handle, separate;
  ExpressPolicy express;
  initial begin
    express = new(10);
    base_handle = express; // Upcast preserves the actual object type.
    alias_handle = base_handle; // Handle copy, not object copy.
    separate = new(10);
    if (base_handle.cost(12) != 7) $fatal(1, "Virtual dispatch failed");
    if (base_handle.kind() != "standard") $fatal(1, "Static dispatch failed");
    if (express.kind() != "express") $fatal(1, "Derived static type failed");
    alias_handle.tag = 99;
    if (express.tag != 99 || separate.tag != 10) $fatal(1, "Handle aliasing failed");
    if (separate.cost(12) != 14) $fatal(1, "Base implementation failed");
    $display("PASS: virtual dispatch, static dispatch, aliasing, separate object");
    $finish;
  end
endmodule`
  },
  'sv-ch5': {
    title: '獨立主範例：不跨頁的 DMA 描述子約束',
    content: '情境：DMA 每次在 256-byte 頁面內搬移 4、8 或 16 bytes，起點須 4-byte 對齊；payload 大小及內容由約束共同決定。單檔自帶描述子類別及檢查器。需支援約束求解、soft、rand 動態陣列的完整 SV 模擬器；例如 Questa：vlog -sv lab.sv；vsim -c tb_dma_constraints -do "run -all; quit -f"。預期：32 筆預設長度 4 的交易通過檢查，再以 inline 硬約束覆寫 soft 預設值，產生 offset=240、length=16 的頁尾交易並印出 PASS。不要求隨機序列固定，也不以隨機命中率作為通過條件。本環境尚未實際模擬。',
    top: 'tb_dma_constraints',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'constraints', 'random-dynamic-arrays'],
    code: `class DmaDescriptor;
  rand bit [7:0] offset;
  rand int unsigned length;
  rand byte unsigned payload[];
  constraint legal_transfer {
    length inside {4, 8, 16};
    offset % 4 == 0;
    int'(offset) + length <= 256; // Widen before addition: no 8-bit wrap.
    payload.size() == length;
    foreach (payload[i]) payload[i] == (int'(offset) + i) % 256;
    soft length == 4;
  }
endclass

module tb_dma_constraints;
  DmaDescriptor transfer;
  task automatic check_transfer();
    if (!(transfer.length inside {4, 8, 16})) $fatal(1, "Illegal length");
    if (transfer.offset % 4 != 0) $fatal(1, "Unaligned offset");
    if (int'(transfer.offset) + transfer.length > 256) $fatal(1, "Page crossed");
    if (transfer.payload.size() != transfer.length) $fatal(1, "Wrong payload size");
    foreach (transfer.payload[i])
      if (int'(transfer.payload[i]) != (int'(transfer.offset) + i) % 256)
        $fatal(1, "Payload mismatch at index %0d", i);
  endtask
  initial begin
    transfer = new();
    repeat (32) begin
      if (!transfer.randomize()) $fatal(1, "Default randomization failed");
      check_transfer();
      if (transfer.length != 4) $fatal(1, "Soft default was not respected");
    end
    if (!transfer.randomize() with { offset == 240; length == 16; })
      $fatal(1, "Page-end randomization failed");
    check_transfer();
    if (transfer.offset != 240 || transfer.length != 16) $fatal(1, "Inline constraint failed");
    $display("PASS: 32 default transfers and one 16-byte page-end transfer");
    $finish;
  end
endmodule`
  },
  'sv-ch6': {
    title: '獨立主範例：隔離 Timeout，保留背景工作',
    content: '情境：一個背景工作須在 60ns 完成；兩筆交易各自與 20ns timeout 競速，清理交易分支時不能誤殺背景工作。單檔、無 DUT 依賴。iverilog -g2012 -s tb_isolated_timeout -o lab.vvp lab.sv；vvp lab.vvp。預期：第一筆於 5ns 收到回應，第二筆於累計 25ns timeout，背景工作仍於 60ns 完成並印出 PASS。故意避開回應與 timeout 同時發生的邊界，以免結果依賴同一時槽的排程順序。',
    top: 'tb_isolated_timeout',
    code: `module tb_isolated_timeout;
  timeunit 1ns; timeprecision 1ps;
  bit background_done = 0;
  bit responded, timed_out, expect_timeout;
  time started, response_delay;
  initial begin
    fork
      begin #60; background_done = 1; end
    join_none
    // Transactions are sequential; each guard is fully joined before reuse.
    for (int attempt = 0; attempt < 2; attempt++) begin
      response_delay = (attempt == 0) ? 5 : 30;
      expect_timeout = (attempt != 0);
      responded = 0; timed_out = 0; started = $time;
      fork
        begin : isolated_owner
          fork
            begin #(response_delay); responded = 1; end
            begin #20; timed_out = 1; end
          join_any
          disable fork; // Only children of isolated_owner are cancelled.
        end
      join
      if (timed_out != expect_timeout || responded == timed_out)
        $fatal(1, "Unexpected winner: response=%b timeout=%b", responded, timed_out);
      if ($time - started != (expect_timeout ? 20 : response_delay))
        $fatal(1, "Unexpected completion time");
    end
    if ($time != 25) $fatal(1, "Transaction timeline mismatch");
    wait fork;
    if (!background_done || $time != 60) $fatal(1, "Background job was cancelled");
    $display("PASS: response at 5ns, timeout at 25ns, background at 60ns");
    $finish;
  end
  initial begin
    #200;
    $fatal(1, "Watchdog: a process did not complete");
  end
endmodule`
  },
  'sv-ch7': {
    title: '獨立主範例：以 Interface 與 Virtual Handle 驅動計數器',
    content: '情境：8-bit 計數器支援載入與遞增；interface 集中訊號，DUT modport 限制讀寫方向，class driver 綁定同檔的實體 interface。單檔包含全部定義，不需 APB 或 UVM。需支援 interface ports、modport、virtual interface 與 class 的 SV 模擬器；例如 Questa：vlog -sv lab.sv；vsim -c tb_counter_interface -do "run -all; quit -f"。driver 在負緣送資料，在下一個正緣後 1ns 檢查結果，避免與 DUT 的 NBA 更新競爭。預期：重置為 0、載入 254、遞增至 255、回捲至 0，最後印出 PASS。本環境尚未實際模擬。',
    top: 'tb_counter_interface',
    simulator: 'full-systemverilog',
    requiredFeatures: ['interface-ports', 'modports', 'virtual-interfaces', 'classes'],
    code: '`timescale 1ns/1ps\n' + `interface counter_if #(parameter int WIDTH = 8)(input logic clk);
  logic rst_n = 0, load = 0, increment = 0;
  logic [WIDTH-1:0] data = '0;
  logic [WIDTH-1:0] value;
  modport DUT(input clk, rst_n, load, increment, data, output value);
endinterface

module counter_dut(counter_if.DUT bus);
  always_ff @(posedge bus.clk) begin
    if (!bus.rst_n) bus.value <= '0;
    else if (bus.load) bus.value <= bus.data;
    else if (bus.increment) bus.value <= bus.value + 1'b1;
  end
endmodule

class CounterDriver;
  virtual counter_if #(8) vif;
  function new(virtual counter_if #(8) vif);
    this.vif = vif;
  endfunction
  task apply(input bit load, increment, input bit [7:0] data, expected);
    if (vif == null) $fatal(1, "CounterDriver requires a bound interface");
    @(negedge vif.clk);
    vif.rst_n = 1;
    vif.load = load; vif.increment = increment; vif.data = data;
    @(posedge vif.clk);
    #1ns;
    if (vif.value !== expected) $fatal(1, "Counter expected %0d got %0d", expected, vif.value);
  endtask
endclass

module tb_counter_interface;
  logic clk = 0;
  always #5 clk = ~clk;
  counter_if #(8) bus(clk);
  counter_dut dut(bus);
  CounterDriver driver;
  initial begin
    driver = new(bus);
    @(posedge clk); #1;
    if (bus.value !== 8'd0) $fatal(1, "Reset failed");
    driver.apply(1, 0, 8'd254, 8'd254);
    driver.apply(0, 1, 8'd0, 8'd255);
    driver.apply(0, 1, 8'd0, 8'd0);
    $display("PASS: interface binding, reset, load, increment, wrap");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch8': {
    title: '獨立主範例：Clocking Block 驅動與取樣暫存器',
    content: '情境：暫存器於正緣擷取資料，測試平台於負緣 clocking event 送出下一筆；input #1step 讀取負緣前的穩定值，output #0 在該負緣排程驅動。單檔包含 interface、DUT 與測試。需完整 clocking block 支援；例如 Questa：vlog -sv lab.sv；vsim -c tb_clocking_register -do "run -all; quit -f"。每筆資料在下一個正緣進入 DUT、再於下一個負緣檢查，刻意不在送出的同一 event 比對。預期：3C、A5、00 依序通過並印出 PASS。本環境尚未實際模擬。',
    top: 'tb_clocking_register',
    simulator: 'full-systemverilog',
    requiredFeatures: ['interface-ports', 'clocking-blocks'],
    code: `interface register_if(input logic clk);
  timeunit 1ns; timeprecision 1ps;
  logic [7:0] data = '0;
  logic [7:0] value;
  clocking cb @(negedge clk);
    default input #1step output #0;
    output data;
    input value;
  endclocking
  modport DUT(input clk, data, output value);
endinterface

module register_dut(register_if.DUT bus);
  timeunit 1ns; timeprecision 1ps;
  always_ff @(posedge bus.clk) bus.value <= bus.data;
endmodule

module tb_clocking_register;
  timeunit 1ns; timeprecision 1ps;
  logic clk = 0;
  always #5 clk = ~clk;
  register_if bus(clk);
  register_dut dut(bus);
  task automatic check_sample(input logic [7:0] expected);
    if (bus.cb.value !== expected)
      $fatal(1, "Sample expected %h got %h", expected, bus.cb.value);
  endtask
  initial begin
    @(bus.cb); // 10ns: first posedge has already captured initial zero.
    check_sample(8'h00);
    bus.cb.data <= 8'h3c;
    @(bus.cb); // 20ns: sample contains the 15ns posedge result.
    check_sample(8'h3c);
    bus.cb.data <= 8'ha5;
    @(bus.cb);
    check_sample(8'ha5);
    bus.cb.data <= 8'h00;
    @(bus.cb);
    check_sample(8'h00);
    $display("PASS: clocking-block samples 3c, a5, 00 without same-edge races");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch9': {
    title: '獨立主範例：以四筆定向交易補齊交叉覆蓋率',
    content: '情境：儲存裝置測試區分讀／寫與短／長交易，共四種交叉組合。使用明確 sample()，不依賴 DUT、時脈或前章變數。需支援 covergroup 與 cross 的 SV 模擬器，並啟用功能覆蓋率；例如 Questa：vlog -sv lab.sv；vsim -c -coverage tb_storage_coverage -do "run -all; quit -f"。預期：四組定向樣本令 covergroup 與 cross 的 instance coverage 都為 100%，印出 PASS。此結果只代表本例定義的 bins 全部命中，不代表功能正確或實際專案已驗證完成。本環境尚未實際模擬。',
    top: 'tb_storage_coverage',
    simulator: 'full-systemverilog',
    requiredFeatures: ['covergroups', 'cross-coverage'],
    code: `module tb_storage_coverage;
  covergroup StorageCoverage with function sample(bit write_op, int unsigned bytes);
    option.per_instance = 1;
    cp_operation: coverpoint write_op {
      bins read_transfer = {0};
      bins write_transfer = {1};
    }
    cp_size: coverpoint bytes {
      bins short_transfer = {[1:4]};
      bins long_transfer = {[5:8]};
      illegal_bins invalid_size = {0, [9:32'hffff_ffff]};
    }
    operation_size: cross cp_operation, cp_size;
  endgroup
  StorageCoverage coverage;
  real total_percent, cross_percent;
  initial begin
    coverage = new();
    coverage.sample(0, 1);
    coverage.sample(0, 8);
    coverage.sample(1, 4);
    coverage.sample(1, 5);
    total_percent = coverage.get_inst_coverage();
    cross_percent = coverage.operation_size.get_inst_coverage();
    if (total_percent < 99.999 || cross_percent < 99.999)
      $fatal(1, "Missing bins: group=%0.2f cross=%0.2f", total_percent, cross_percent);
    $display("PASS: four operation/size combinations, group=%0.2f cross=%0.2f", total_percent, cross_percent);
    $finish;
  end
endmodule`
  },
  'sv-ch10': {
    title: '獨立主範例：一拍回應斷言與非空洞通過檢查',
    content: '情境：DUT 每個正緣將 req 暫存成 ack；SVA 在正緣取樣，所以 req |=> ack 比較的是下一拍取樣到的 ack，而非當拍 NBA 更新後的值。單檔包含 DUT、激勵及檢查器。需支援 concurrent SVA 並開啟 assertion／cover property；例如 Questa：vlog -sv lab.sv；vsim -c -coverage tb_ack_assertion -do "run -all; quit -f"。預期：兩筆請求各完成 req ##1 ack，cover action 計數為 2、失敗數為 0，印出 PASS。計數也防止斷言被關閉卻假通過。可將 DUT 的 ack <= req 改成 ack <= 0 作為負向實驗，應在結束時觸發 fatal。本環境尚未實際模擬。',
    top: 'tb_ack_assertion',
    simulator: 'full-systemverilog',
    requiredFeatures: ['concurrent-assertions', 'cover-property'],
    code: `module ack_pipeline(input logic clk, rst_n, req, output logic ack);
  timeunit 1ns; timeprecision 1ps;
  always_ff @(posedge clk) begin
    if (!rst_n) ack <= 0;
    else ack <= req;
  end
endmodule

module tb_ack_assertion;
  timeunit 1ns; timeprecision 1ps;
  logic clk = 0, rst_n = 0, req = 0;
  logic ack;
  int failures = 0, completed_requests = 0;
  always #5 clk = ~clk;
  ack_pipeline dut(.*);
  a_response: assert property (@(posedge clk) disable iff (!rst_n) req |=> ack)
    else begin
      failures++;
      $error("Missing next-cycle acknowledgement");
    end
  c_response: cover property (@(posedge clk) disable iff (!rst_n) req ##1 ack)
    completed_requests++;
  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    req = 1;
    @(negedge clk); req = 0;
    repeat (2) @(negedge clk);
    req = 1;
    @(negedge clk); req = 0;
    repeat (2) @(negedge clk); // Drain all outstanding property attempts.
    if (failures != 0 || completed_requests != 2)
      $fatal(1, "SVA failure or inactive checker: failures=%0d completed=%0d", failures, completed_requests);
    $display("PASS: two non-vacuous request/ack matches, zero assertion failures");
    $finish;
  end
  initial begin #200; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
