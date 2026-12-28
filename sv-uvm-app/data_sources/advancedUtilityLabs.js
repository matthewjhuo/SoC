const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const advancedUtilityLabs = {
  'sv-cv-136': {
    title: '獨立主範例：Mailbox 的非阻塞容量與讀取檢查', top: 'tb_nonblocking_mailbox', simulator,
    requiredFeatures: ['typed-mailboxes', 'try-put-get-peek'],
    content: `情境：容量一的 typed mailbox 先放 42，再試放 99 應失敗；peek 不移除，get 移除後應為空。單檔自檢。${run('tb_nonblocking_mailbox')}預期：容量與 FIFO 操作全部通過，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_nonblocking_mailbox;
  mailbox #(int) channel;
  int value;
  initial begin
    channel = new(1);
    if (!channel.try_put(42) || channel.try_put(99) || channel.num() != 1)
      $fatal(1, "Bounded mailbox put failed");
    if (!channel.try_peek(value) || value != 42 || channel.num() != 1)
      $fatal(1, "Nonblocking peek failed");
    if (!channel.try_get(value) || value != 42 || channel.num() != 0)
      $fatal(1, "Nonblocking get failed");
    $display("PASS: try_put, try_peek, try_get and num");
    $finish;
  end
endmodule`
  },
  'sv-cv-137': {
    title: '獨立主範例：Program Block 觀察 NBA 更新後的值', top: 'tb_program_observer', simulator,
    requiredFeatures: ['program-blocks', 'reactive-region'],
    content: `情境：module 的 always_ff 在正緣以 NBA 將 q 更新成 1；program block 在相同正緣後的 Reactive 排程讀 q。單檔含 DUT 與 program。${run('tb_program_observer')}預期：program 看到 q=1，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `program automatic reactive_observer(input logic clk, input logic q);
  initial begin
    @(posedge clk);
    if (q !== 1'b1) $fatal(1, "Program did not observe NBA-updated q");
    $display("PASS: program observed registered q after clock edge");
    $finish;
  end
endprogram
module tb_program_observer;
  logic clk = 0, q = 0;
  always #5 clk = ~clk;
  always_ff @(posedge clk) q <= 1;
  reactive_observer test(clk, q);
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-138': {
    title: '獨立主範例：Plusargs 同時解析數量與模式', top: 'tb_command_options',
    runArgs: ['+COUNT=3', '+MODE=fast'],
    content: '情境：測試由 +COUNT=3 設定執行次數，+MODE=fast 指定模式；缺少參數時使用預設值。單檔自檢。iverilog -g2012 -s tb_command_options -o lab.vvp lab.sv；vvp lab.vvp +COUNT=3 +MODE=fast。預期：計數 3、模式 fast，印出 PASS。',
    code: `module tb_command_options;
  int count, iterations;
  string mode;
  initial begin
    if (!$value$plusargs("COUNT=%d", count)) count = 2;
    if (!$value$plusargs("MODE=%s", mode)) mode = "safe";
    if (count < 1 || count > 10) $fatal(1, "COUNT out of range");
    repeat (count) iterations++;
    if (iterations != 3 || mode != "fast")
      $fatal(1, "Expected COUNT=3 and MODE=fast");
    $display("PASS: parsed count 3 and mode fast");
    $finish;
  end
endmodule`
  },
  'sv-cv-139': {
    title: '獨立主範例：自行產生並解析 CSV 報告', top: 'tb_csv_roundtrip',
    content: '情境：模擬器先寫出單行 CSV「7,2a」，再用 $fgets 與 $sscanf 讀回 ID 和十六進位資料；不需要附加檔案。於可寫空目錄執行 iverilog -g2012 -s tb_csv_roundtrip -o lab.vvp lab.sv；vvp lab.vvp。預期：解析出 ID=7、資料=0x2A，印出 PASS。',
    code: `module tb_csv_roundtrip;
  integer file_handle, chars_read, fields, id, value;
  reg [8*32-1:0] line;
  initial begin
    file_handle = $fopen("report.csv", "w");
    if (file_handle == 0) $fatal(1, "Cannot create CSV");
    $fdisplay(file_handle, "7,2a");
    $fclose(file_handle);
    file_handle = $fopen("report.csv", "r");
    if (file_handle == 0) $fatal(1, "Cannot reopen CSV");
    chars_read = $fgets(line, file_handle);
    $fclose(file_handle);
    fields = $sscanf(line, "%d,%h", id, value);
    if (chars_read <= 0 || fields != 2 || id != 7 || value != 'h2a)
      $fatal(1, "CSV round-trip parse failed");
    $display("PASS: CSV row parsed as id 7, data 2a");
    $finish;
  end
endmodule`
  },
  'sv-cv-140': {
    title: '獨立主範例：Package 與類別 Static 的作用域解析', top: 'tb_scope_operator', simulator,
    requiredFeatures: ['classes', 'scope-resolution'],
    content: `情境：package 常數與類別 static 函式同時使用 :: 選取，避免名稱遮蔽。單檔自檢。${run('tb_scope_operator')}預期：4×3=12，印出 PASS。本環境尚未實際模擬。`,
    code: `package board_cfg;
  parameter int CHANNELS = 4;
endpackage
class LaneMath;
  static function int triple(int value); return value * 3; endfunction
endclass
module tb_scope_operator;
  int result;
  initial begin
    result = LaneMath::triple(board_cfg::CHANNELS);
    if (result != 12) $fatal(1, "Scope resolution failed");
    $display("PASS: package constant and static class method yielded 12");
    $finish;
  end
endmodule`
  },
  'sv-cv-141': {
    title: '獨立主範例：Extern 類別方法分離宣告與實作', top: 'tb_extern_methods', simulator,
    requiredFeatures: ['classes', 'extern-methods'],
    content: `情境：Counter 類別只宣告 new() 和 add()，函式本體在 endclass 後定義；物件累加 5 與 7。單檔自檢。${run('tb_extern_methods')}預期：結果 12，印出 PASS。本環境尚未實際模擬。`,
    code: `class Counter;
  int value;
  extern function new();
  extern function void add(int amount);
endclass
function Counter::new(); value = 0; endfunction
function void Counter::add(int amount); value += amount; endfunction
module tb_extern_methods;
  Counter counter;
  initial begin
    counter = new();
    counter.add(5); counter.add(7);
    if (counter.value != 12) $fatal(1, "Extern method implementation failed");
    $display("PASS: extern constructor and method accumulated 12");
    $finish;
  end
endmodule`
  },
  'sv-cv-142': {
    title: '獨立主範例：Local 密鑰與 Protected 子類欄位', top: 'tb_access_modifiers', simulator,
    requiredFeatures: ['classes', 'local-protected-members'],
    content: `情境：BaseRecord 的 local secret 只能經公開驗證方法讀取；protected seq_num 可供子類加一。單檔只測合法存取路徑。${run('tb_access_modifiers')}預期：驗證密鑰成功，序號從 3 變 4，印出 PASS。本環境尚未實際模擬。`,
    code: `class BaseRecord;
  local int secret;
  protected int seq_num;
  function new(int secret, int seq_num);
    this.secret = secret; this.seq_num = seq_num;
  endfunction
  function bit matches_secret(int candidate); return candidate == secret; endfunction
  function int sequence_value(); return seq_num; endfunction
endclass
class DerivedRecord extends BaseRecord;
  function new(int secret, int seq_num); super.new(secret, seq_num); endfunction
  function void advance(); seq_num++; endfunction
endclass
module tb_access_modifiers;
  DerivedRecord record;
  initial begin
    record = new(77, 3);
    if (!record.matches_secret(77) || record.matches_secret(12)) $fatal(1, "Local secret check failed");
    record.advance();
    if (record.sequence_value() != 4) $fatal(1, "Protected sequence update failed");
    $display("PASS: local secret protected, derived sequence advanced");
    $finish;
  end
endmodule`
  },
  'sv-cv-143': {
    title: '獨立主範例：Ref 原地交換與具名參數呼叫', top: 'tb_function_args', simulator,
    requiredFeatures: ['ref-arguments', 'named-arguments'],
    content: `情境：automatic function 以 ref 交換兩個 int，再用具名參數呼叫差值函式。單檔自檢，無 class 依賴。${run('tb_function_args')}預期：交換後 a=9、b=4，具名呼叫差值為 5，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_function_args;
  function automatic void swap(ref int left, ref int right);
    int temporary = left;
    left = right; right = temporary;
  endfunction
  function automatic int difference(input int high, input int low);
    return high - low;
  endfunction
  int a, b, result;
  initial begin
    a = 4; b = 9;
    swap(a, b);
    result = difference(.low(4), .high(9));
    if (a != 9 || b != 4 || result != 5)
      $fatal(1, "Ref swap or named arguments failed");
    $display("PASS: ref swap and named-argument difference 5");
    $finish;
  end
endmodule`
  },
  'sv-cv-144': {
    title: '獨立主範例：兩個 Package 常數的顯式選取', top: 'tb_explicit_packages',
    content: '情境：CPU 與 DMA package 都宣告 WIDTH；用 pkg::WIDTH 明確區分兩個規格，避免 wildcard import 遮蔽。單檔。iverilog -g2012 -s tb_explicit_packages -o lab.vvp lab.sv；vvp lab.vvp。預期：CPU=32、DMA=16，總和 48，印出 PASS。',
    code: `package cpu_width_pkg;
  parameter int WIDTH = 32;
endpackage
package dma_width_pkg;
  parameter int WIDTH = 16;
endpackage
module tb_explicit_packages;
  int total;
  initial begin
    total = cpu_width_pkg::WIDTH + dma_width_pkg::WIDTH;
    if (cpu_width_pkg::WIDTH != 32 || dma_width_pkg::WIDTH != 16 || total != 48)
      $fatal(1, "Explicit package selection failed");
    $display("PASS: CPU width 32, DMA width 16, total 48");
    $finish;
  end
endmodule`
  },
  'sv-cv-145': {
    title: '獨立主範例：DPI-C 純計算與 Context 回呼', top: 'tb_bidirectional_dpi', simulator,
    requiredFeatures: ['DPI-C-pure-import', 'DPI-C-context-callback', 'C-shared-library'],
    content: '情境：SV 呼叫 C 的 pure c_square() 計算 6²；再呼叫 C 的 context c_report()，由 C 回呼 SV 匯出的 sv_record() 保存結果。需本節 lab.sv 與下方 lab.c 兩檔。Linux + Questa：gcc -fPIC -shared -o labdpi.so lab.c；vlib work；vlog -sv lab.sv；vsim -c -sv_lib ./labdpi tb_bidirectional_dpi -do "run -all; quit -f"。預期：計算與回呼均得 36，印出 PASS。建置正式專案時建議使用模擬器產生的 DPI header；本環境尚未實際模擬。',
    companionName: 'lab.c',
    companionCode: `extern void sv_record(int value);

int c_square(int value) { return value * value; }

int c_report(int value) {
    sv_record(value);
    return value;
}
`,
    code: `module tb_bidirectional_dpi;
  import "DPI-C" pure function int c_square(input int value);
  import "DPI-C" context function int c_report(input int value);
  export "DPI-C" function sv_record;
  int recorded = 0;
  function void sv_record(input int value);
    recorded = value;
  endfunction
  int squared, returned;
  initial begin
    squared = c_square(6);
    returned = c_report(squared);
    if (squared != 36 || returned != 36 || recorded != 36)
      $fatal(1, "DPI calculation or callback failed");
    $display("PASS: C square and callback both delivered 36");
    $finish;
  end
endmodule`
  }
};
