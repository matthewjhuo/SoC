const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const advancedInterfaceLabs = {
  'sv-cv-120': {
    title: '獨立主範例：Interface 內建寫入 Task', top: 'tb_interface_task', simulator,
    requiredFeatures: ['interface-tasks', 'interface-ports'],
    content: `情境：interface 的 send() task 在負緣設定 valid/data，DUT 在下一個正緣擷取，測試端隨後檢查。單檔包含 interface、DUT、test。${run('tb_interface_task')}預期：資料 0x5A 被擷取並印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `interface write_if(input logic clk);
  logic valid = 0;
  logic [7:0] data = 0, captured;
  task automatic send(input logic [7:0] value);
    @(negedge clk); valid = 1; data = value;
  endtask
endinterface
module write_sink(write_if bus);
  always_ff @(posedge bus.clk) if (bus.valid) bus.captured <= bus.data;
endmodule
module tb_interface_task;
  logic clk = 0;
  always #5 clk = ~clk;
  write_if bus(clk);
  write_sink dut(bus);
  initial begin
    bus.send(8'h5a);
    @(posedge clk); #1;
    if (bus.captured !== 8'h5a) $fatal(1, "Interface task transfer failed");
    $display("PASS: interface task delivered byte 5a");
    $finish;
  end
  initial begin #60; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-121': {
    title: '獨立主範例：Interface 連接雙端點回環', top: 'tb_two_endpoints', simulator,
    requiredFeatures: ['interface-ports', 'modports'],
    content: `情境：Master 輸出 request，Slave 在正緣暫存為 response，兩端透過一個 interface 連接；modport 限制各角色方向。單檔。${run('tb_two_endpoints')}預期：送出 request 後 response 成為 1，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `interface endpoint_if(input logic clk);
  logic request = 0, response;
  modport MASTER(input clk, response, output request);
  modport SLAVE(input clk, request, output response);
endinterface
module endpoint_master(endpoint_if.MASTER bus);
  initial begin
    @(negedge bus.clk); bus.request = 1;
  end
endmodule
module endpoint_slave(endpoint_if.SLAVE bus);
  always_ff @(posedge bus.clk) bus.response <= bus.request;
endmodule
module tb_two_endpoints;
  logic clk = 0;
  always #5 clk = ~clk;
  endpoint_if bus(clk);
  endpoint_master master(bus);
  endpoint_slave slave(bus);
  initial begin
    @(posedge clk); @(posedge clk); #1;
    if (bus.request !== 1 || bus.response !== 1)
      $fatal(1, "Interface endpoint return path failed");
    $display("PASS: master request reached slave response through interface");
    $finish;
  end
  initial begin #60; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-122': {
    title: '獨立主範例：三個 Interface 實例的獨立資料', top: 'tb_interface_bundle', simulator,
    requiredFeatures: ['interface-arrays', 'generate-loops'],
    content: `情境：generate 迴圈建立三個 lane interface；每個 lane 各自保存 11、22、33，不共用訊號。單檔。${run('tb_interface_bundle')}預期：三個讀值均正確，印出 PASS。本環境尚未實際模擬。`,
    code: `interface lane_if;
  logic [7:0] data;
endinterface
module tb_interface_bundle;
  lane_if lanes[0:2]();
  initial begin
    lanes[0].data = 8'd11;
    lanes[1].data = 8'd22;
    lanes[2].data = 8'd33;
    #1;
    if (lanes[0].data !== 8'd11 || lanes[1].data !== 8'd22 || lanes[2].data !== 8'd33)
      $fatal(1, "Interface lanes were not independent");
    $display("PASS: three interface instances hold distinct values");
    $finish;
  end
endmodule`
  },
  'sv-cv-123': {
    title: '獨立主範例：Clocking Output Skew 延後兩奈秒', top: 'tb_clocking_skew', simulator,
    requiredFeatures: ['clocking-blocks', 'output-skew'],
    content: `情境：clocking event 在負緣 10ns，output #2ns 的驅動應到 12ns 才更新實體訊號。單檔自檢 11ns 仍為 0、12ns 後為 1。${run('tb_clocking_skew')}預期：兩個時間點的值都正確，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `interface skew_if(input logic clk);
  logic request = 0;
  clocking cb @(negedge clk);
    output #2ns request;
  endclocking
endinterface
module tb_clocking_skew;
  logic clk = 0;
  always #5 clk = ~clk;
  skew_if bus(clk);
  initial begin
    @(bus.cb);
    bus.cb.request <= 1;
    #1;
    if (bus.request !== 0) $fatal(1, "Output skew drove too early");
    #2;
    if (bus.request !== 1) $fatal(1, "Output skew never drove request");
    $display("PASS: clocking output updated after two-nanosecond skew");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-124': {
    title: '獨立主範例：Default Clocking 等待兩個週期', top: 'tb_default_clocking', simulator,
    requiredFeatures: ['default-clocking', 'cycle-delay'],
    content: `情境：default clocking 指向正緣；測試先以 ##2 等兩個事件，再透過 clockvar 驅動 request。單檔自檢其值及時間。${run('tb_default_clocking')}預期：第二個正緣後 request 為 1 且時間為 16ns（1ns 後檢查），印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `interface cycle_if(input logic clk);
  logic request = 0;
  default clocking cb @(posedge clk);
    output #0 request;
  endclocking
  task automatic drive_after_two_cycles();
    ##2;
    cb.request <= 1;
  endtask
endinterface
module tb_default_clocking;
  logic clk = 0;
  always #5 clk = ~clk;
  cycle_if bus(clk);
  initial begin
    bus.drive_after_two_cycles();
    #1;
    if (bus.request !== 1 || $time != 16)
      $fatal(1, "Default clocking cycle delay failed");
    $display("PASS: two clocking events reached 15ns drive, checked at 16ns");
    $finish;
  end
  initial begin #60; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-125': {
    title: '獨立主範例：Modport 限定 DUT 與 Monitor 方向', top: 'tb_modport_monitor', simulator,
    requiredFeatures: ['modports', 'interface-ports'],
    content: `情境：DUT 只能讀 enable 並輸出 ready；Monitor modport 將兩者均宣告為 input。單檔自檢啟用後的 ready，展示角色方向分離。${run('tb_modport_monitor')}預期：enable=1 後 ready=1，印出 PASS。此例不以執行期測試證明非法寫入能被編譯器攔截；本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `interface status_if(input logic clk);
  logic enable = 0, ready;
  modport DUT(input clk, enable, output ready);
  modport MONITOR(input clk, enable, ready);
endinterface
module status_dut(status_if.DUT bus);
  always_ff @(posedge bus.clk) bus.ready <= bus.enable;
endmodule
module status_monitor(status_if.MONITOR bus, output logic observed);
  always_comb observed = bus.ready;
endmodule
module tb_modport_monitor;
  logic clk = 0, observed;
  always #5 clk = ~clk;
  status_if bus(clk);
  status_dut dut(bus);
  status_monitor monitor(bus, observed);
  initial begin
    @(negedge clk); bus.enable = 1;
    @(posedge clk); #1;
    if (bus.ready !== 1 || observed !== 1)
      $fatal(1, "DUT or monitor modport path failed");
    $display("PASS: DUT drove ready and monitor observed it read-only");
    $finish;
  end
  initial begin #60; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
