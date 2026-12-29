export const interfaceLabs = {
  'sv-ch29': {
    title: '獨立主範例：兩個通道各自綁定 Virtual Interface',
    top: 'tb_dual_channel_binding',
    simulator: 'full-systemverilog',
    requiredFeatures: ['parameterized-interfaces', 'virtual-interface-arrays', 'classes'],
    content: '情境：兩個靜態通道各有不同回傳值，動態 class 將兩個 virtual interface handle 存入陣列，逐一讀取並確認沒有誤綁。單檔定義介面、實例與 class；不引用其他章節。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_dual_channel_binding -do "run -all; quit -f"。預期：通道 0 回傳 11、通道 1 回傳 22，兩者 handle 均非 null，印出 PASS。本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `interface channel_if #(parameter int WIDTH = 8)();
  logic [WIDTH-1:0] response;
endinterface
class ChannelReader;
  virtual channel_if #(8) handles[2];
  function void bind_channel(int index, virtual channel_if #(8) vif);
    if (index < 0 || index >= 2 || vif == null) $fatal(1, "Invalid channel binding");
    handles[index] = vif;
  endfunction
  function int read(int index);
    if (index < 0 || index >= 2 || handles[index] == null)
      $fatal(1, "Unbound channel");
    return int'(handles[index].response);
  endfunction
endclass
module tb_dual_channel_binding;
  channel_if #(8) channel0();
  channel_if #(8) channel1();
  ChannelReader reader;
  initial begin
    channel0.response = 8'd11;
    channel1.response = 8'd22;
    reader = new();
    reader.bind_channel(0, channel0);
    reader.bind_channel(1, channel1);
    if (reader.read(0) != 11 || reader.read(1) != 22)
      $fatal(1, "Virtual interface mapping was swapped");
    $display("PASS: two independently bound interface handles");
    $finish;
  end
endmodule`
  },
  'sv-ch30': {
    title: '獨立主範例：以 Modport 和 Clocking Block 傳送兩筆資料',
    top: 'tb_stream_roles',
    simulator: 'full-systemverilog',
    requiredFeatures: ['interface-ports', 'modports', 'clocking-blocks'],
    content: '情境：DUT 於正緣擷取 valid/data，driver 於負緣 clocking block 送資料，monitor 在下一個負緣讀取已更新結果。DUT 只能依 modport 讀取輸入、寫入 accepted；單檔完整。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_stream_roles -do "run -all; quit -f"。預期：A5 與 3C 依序被接收，印出 PASS。此例只檢查兩筆單拍資料，不等同完整 ready/valid 協定；本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `interface stream_if(input logic clk);
  logic valid = 0;
  logic [7:0] data = 0;
  logic [7:0] accepted;
  clocking driver_cb @(negedge clk);
    default input #1step output #0;
    output valid, data;
  endclocking
  clocking monitor_cb @(negedge clk);
    default input #1step;
    input accepted;
  endclocking
  modport DUT(input clk, valid, data, output accepted);
  modport DRIVER(clocking driver_cb);
  modport MONITOR(clocking monitor_cb);
endinterface
module stream_sink(stream_if.DUT bus);
  always_ff @(posedge bus.clk)
    if (bus.valid) bus.accepted <= bus.data;
endmodule
module tb_stream_roles;
  logic clk = 0;
  always #5 clk = ~clk;
  stream_if bus(clk);
  stream_sink dut(bus);
  task automatic send_and_check(input logic [7:0] value);
    @(bus.driver_cb);
    bus.driver_cb.valid <= 1;
    bus.driver_cb.data <= value;
    @(bus.monitor_cb);
    if (bus.monitor_cb.accepted !== value)
      $fatal(1, "Expected %h, got %h", value, bus.monitor_cb.accepted);
  endtask
  initial begin
    send_and_check(8'ha5);
    send_and_check(8'h3c);
    $display("PASS: two clocking-block-driven stream values");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
