export const rtlLabs = {
  'sv-ch47': {
    title: '獨立主範例：Generate 建立三條獨立加法通道',
    top: 'tb_generated_channels',
    content: '情境：三條資料通道使用相同的參數化加法器 RTL，但輸入與期望結果各不相同；generate for 在 elaboration 期建立三份實體。完整單檔。iverilog -g2012 -s tb_generated_channels -o lab.vvp lab.sv；vvp lab.vvp。預期：三條通道分別得到 2、4、6，印出 PASS。',
    code: `module channel_add #(parameter int WIDTH = 8)(
  input logic [WIDTH-1:0] left, right,
  output logic [WIDTH-1:0] result
);
  assign result = left + right;
endmodule
module tb_generated_channels;
  logic [7:0] left [0:2], right [0:2], result [0:2];
  for (genvar lane = 0; lane < 3; lane++) begin : lanes
    channel_add #(.WIDTH(8)) dut(left[lane], right[lane], result[lane]);
  end
  initial begin
    for (int lane = 0; lane < 3; lane++) begin
      left[lane] = lane + 1;
      right[lane] = lane + 1;
    end
    #1;
    for (int lane = 0; lane < 3; lane++)
      if (result[lane] !== 2 * (lane + 1))
        $fatal(1, "Generated channel %0d failed", lane);
    $display("PASS: three generated adders produce 2, 4, 6");
    $finish;
  end
endmodule`
  },
  'sv-ch48': {
    title: '獨立主範例：組合邏輯與時序邏輯分工',
    top: 'tb_registered_mux',
    content: '情境：always_comb 實作 2:1 mux，always_ff 只在正緣擷取 mux 結果。完整單檔同時檢查正緣前組合輸出及正緣後寄存器輸出，避免把兩者時序混為一談。iverilog -g2012 -s tb_registered_mux -o lab.vvp lab.sv；vvp lab.vvp。預期：先擷取 0xA5，再擷取 0x3C，印出 PASS。',
    code: `module registered_mux(
  input logic clk, select_b,
  input logic [7:0] a, b,
  output logic [7:0] combinational, registered
);
  timeunit 1ns; timeprecision 1ps;
  always_comb begin
    if (select_b) combinational = b;
    else combinational = a;
  end
  always_ff @(posedge clk) registered <= combinational;
endmodule
module tb_registered_mux;
  timeunit 1ns; timeprecision 1ps;
  logic clk = 0, select_b = 0;
  logic [7:0] a = 8'ha5, b = 8'h3c;
  logic [7:0] combinational, registered;
  registered_mux dut(.*);
  always #5 clk = ~clk;
  initial begin
    #1;
    if (combinational !== 8'ha5) $fatal(1, "Mux path A failed");
    @(posedge clk); #1;
    if (registered !== 8'ha5) $fatal(1, "First register capture failed");
    @(negedge clk); select_b = 1;
    #1;
    if (combinational !== 8'h3c || registered !== 8'ha5)
      $fatal(1, "Combinational/sequential timing mixed up");
    @(posedge clk); #1;
    if (registered !== 8'h3c) $fatal(1, "Second register capture failed");
    $display("PASS: mux changed before clock; register changed after clock");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch49': {
    title: '獨立主範例：Unique 與 Priority 解碼的合法輸入',
    top: 'tb_decode_intent',
    simulator: 'full-systemverilog',
    requiredFeatures: ['unique-case-runtime-checks', 'priority-if-runtime-checks'],
    content: '情境：互斥操作碼用 unique case 解碼；例外優先順序用 priority if 指定。單檔包含解碼器與合法輸入自檢。需模擬器真正支援 unique／priority 的執行期檢查，Icarus 對此可能忽略，故不列為已驗證。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_decode_intent -do "run -all; quit -f"。預期：四個操作碼依序輸出 0、1、2、3；錯誤與警告同時為 1 時先選錯誤，印出 PASS。本環境尚未實際模擬。',
    code: `module decode_intent(
  input logic [1:0] opcode,
  input logic error_flag, warning_flag,
  output logic [1:0] result,
  output logic [1:0] severity
);
  always_comb begin
    unique case (opcode)
      2'd0: result = 0;
      2'd1: result = 1;
      2'd2: result = 2;
      2'd3: result = 3;
    endcase
    priority if (error_flag) severity = 2;
    else if (warning_flag) severity = 1;
    else severity = 0;
  end
endmodule
module tb_decode_intent;
  logic [1:0] opcode, result, severity;
  logic error_flag, warning_flag;
  decode_intent dut(.*);
  initial begin
    error_flag = 1; warning_flag = 1;
    for (int op = 0; op < 4; op++) begin
      opcode = op;
      #1;
      if (result !== op[1:0] || severity !== 2)
        $fatal(1, "Decode or priority failed for opcode %0d", op);
    end
    error_flag = 0; #1;
    if (severity !== 1) $fatal(1, "Warning priority failed");
    $display("PASS: four exclusive opcodes and error-before-warning priority");
    $finish;
  end
endmodule`
  },
  'sv-ch50': {
    title: '獨立主範例：回呼鉤子注入單筆錯誤',
    top: 'tb_callback_hook',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'virtual-callback-methods'],
    content: '情境：核心發送器只知道抽象 callback 鉤子；測試專用子類覆寫 before_send()，將一筆資料反轉做錯誤注入，不修改發送器本身。完整單檔。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_callback_hook -do "run -all; quit -f"。預期：未安裝鉤子時送出 0x5A，安裝後送出 0xA5，並印出 PASS。本環境尚未實際模擬。',
    code: `class SendHook;
  virtual function bit [7:0] before_send(bit [7:0] value);
    return value;
  endfunction
endclass
class InvertHook extends SendHook;
  virtual function bit [7:0] before_send(bit [7:0] value);
    return ~value;
  endfunction
endclass
class Sender;
  SendHook hook;
  function bit [7:0] send(bit [7:0] value);
    if (hook != null) return hook.before_send(value);
    return value;
  endfunction
endclass
module tb_callback_hook;
  Sender sender;
  InvertHook injector;
  bit [7:0] clean, corrupted;
  initial begin
    sender = new(); injector = new();
    clean = sender.send(8'h5a);
    sender.hook = injector;
    corrupted = sender.send(8'h5a);
    if (clean != 8'h5a || corrupted != 8'ha5)
      $fatal(1, "Callback insertion did not change only hooked send");
    $display("PASS: unhooked 5a, hooked a5");
    $finish;
  end
endmodule`
  }
};
