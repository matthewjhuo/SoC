export const objectModelLabs = {
  'sv-ch41': {
    title: '獨立主範例：兩種參數化容器各自維護 Static 計數',
    top: 'tb_generic_counters',
    simulator: 'full-systemverilog',
    requiredFeatures: ['parameterized-classes', 'static-class-members'],
    content: '情境：8-bit 與 16-bit 泛型容器各建立兩個／一個物件，觀察相同參數特化共享 static 成員，不同特化分開計數。單檔完整。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_generic_counters -do "run -all; quit -f"。預期：8-bit 類別計數 2、16-bit 類別計數 1，並各自保留資料，印出 PASS。本環境尚未實際模擬。',
    code: `class ValueBox #(type T = bit [7:0]);
  static int created = 0;
  T value;
  function new(T value);
    this.value = value;
    created++;
  endfunction
endclass
module tb_generic_counters;
  typedef ValueBox#(bit [7:0]) ByteBox;
  typedef ValueBox#(bit [15:0]) WordBox;
  ByteBox byte_a, byte_b;
  WordBox word_a;
  initial begin
    byte_a = new(8'h12);
    byte_b = new(8'h34);
    word_a = new(16'hbeef);
    if (ByteBox::created != 2 || WordBox::created != 1)
      $fatal(1, "Parameterized static counters were not isolated");
    if (byte_a.value != 8'h12 || byte_b.value != 8'h34 || word_a.value != 16'hbeef)
      $fatal(1, "Generic values changed unexpectedly");
    $display("PASS: two byte boxes and one word box with isolated counters");
    $finish;
  end
endmodule`
  },
  'sv-ch42': {
    title: '獨立主範例：巢狀物件的 Shallow 與 Deep Copy',
    top: 'tb_copy_depth',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'object-cloning'],
    content: '情境：工作描述子持有可修改的巢狀標籤物件。淺複製保留相同子物件 handle；深複製另外 new 一份標籤。單檔自檢兩種別名關係，不需其他章節。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_copy_depth -do "run -all; quit -f"。預期：改原標籤後 shallow 看到 99、deep 仍為 7，印出 PASS。本環境尚未實際模擬。',
    code: `class Tag;
  int code;
  function new(int code); this.code = code; endfunction
endclass
class Job;
  int id;
  Tag tag;
  function new(int id, Tag tag); this.id = id; this.tag = tag; endfunction
  function Job shallow_copy();
    Job result = new(id, tag);
    return result;
  endfunction
  function Job deep_copy();
    Tag copied_tag = new(tag.code);
    Job result = new(id, copied_tag);
    return result;
  endfunction
endclass
module tb_copy_depth;
  Tag original_tag;
  Job original, shallow, deep;
  initial begin
    original_tag = new(7);
    original = new(3, original_tag);
    shallow = original.shallow_copy();
    deep = original.deep_copy();
    original_tag.code = 99;
    if (shallow.tag.code != 99 || deep.tag.code != 7 ||
        original.id != shallow.id || original.id != deep.id)
      $fatal(1, "Shallow/deep copy behavior mismatch");
    $display("PASS: shallow shares nested handle; deep owns independent tag");
    $finish;
  end
endmodule`
  },
  'sv-ch43': {
    title: '獨立主範例：Forward Typedef 連接雙向物件關係',
    top: 'tb_forward_classes',
    simulator: 'full-systemverilog',
    requiredFeatures: ['forward-class-typedef', 'classes'],
    content: '情境：工單持有工作者 handle，工作者回指工單；forward typedef 讓前者能先宣告後者型別。單檔完整，不依賴 package 或前章類別。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_forward_classes -do "run -all; quit -f"。預期：雙向 handle 指向同一對物件，工單 ID 為 12，印出 PASS。本環境尚未實際模擬。',
    code: `typedef class Worker;
class Ticket;
  int id;
  Worker owner;
  function new(int id); this.id = id; endfunction
endclass
class Worker;
  Ticket active_ticket;
  function void assign_ticket(Ticket ticket);
    active_ticket = ticket;
    ticket.owner = this;
  endfunction
endclass
module tb_forward_classes;
  Ticket ticket;
  Worker worker;
  initial begin
    ticket = new(12);
    worker = new();
    worker.assign_ticket(ticket);
    if (worker.active_ticket != ticket || ticket.owner != worker || ticket.id != 12)
      $fatal(1, "Bidirectional object link failed");
    $display("PASS: forward-declared worker and ticket link in both directions");
    $finish;
  end
endmodule`
  },
  'sv-ch44': {
    title: '獨立主範例：兩個 Package 的同名常數不衝突',
    top: 'tb_package_namespaces',
    code: `package sensor_config;
  parameter int CHANNELS = 4;
endpackage
package dma_config;
  parameter int CHANNELS = 8;
endpackage
module tb_package_namespaces;
  int total;
  initial begin
    total = sensor_config::CHANNELS + dma_config::CHANNELS;
    if (sensor_config::CHANNELS != 4 || dma_config::CHANNELS != 8 || total != 12)
      $fatal(1, "Package scope resolution failed");
    $display("PASS: distinct package namespaces resolve 4 and 8 channels");
    $finish;
  end
endmodule`,
    content: '情境：感測器與 DMA 的 package 都定義 CHANNELS；以 scope resolution 選取各自常數，避免通配 import 的命名衝突。完整單檔含兩個 package 與測試。iverilog -g2012 -s tb_package_namespaces -o lab.vvp lab.sv；vvp lab.vvp。預期：讀出 4 與 8，總數為 12，印出 PASS。'
  },
  'sv-ch45': {
    title: '獨立主範例：寫入並重新載入 Hex 測試向量',
    top: 'tb_hex_vectors',
    code: `module tb_hex_vectors;
  reg [7:0] memory [0:1];
  integer file_handle, scanned, first, second;
  initial begin
    file_handle = $fopen("vectors.hex", "w");
    if (file_handle == 0) $fatal(1, "Cannot create vectors.hex");
    $fdisplay(file_handle, "a5");
    $fdisplay(file_handle, "3c");
    $fclose(file_handle);
    $readmemh("vectors.hex", memory);
    if (memory[0] !== 8'ha5 || memory[1] !== 8'h3c)
      $fatal(1, "readmemh loaded wrong values");
    file_handle = $fopen("vectors.hex", "r");
    if (file_handle == 0) $fatal(1, "Cannot reopen vectors.hex");
    scanned = $fscanf(file_handle, "%h %h", first, second);
    $fclose(file_handle);
    if (scanned != 2 || first != 'ha5 || second != 'h3c)
      $fatal(1, "fscanf parsed wrong values");
    $display("PASS: wrote, readmemh-loaded, and fscanf-parsed two vectors");
    $finish;
  end
endmodule`,
    content: '情境：本測試自行產生 vectors.hex，再用 $readmemh 與 $fscanf 各讀一次，因此不需下載外部檔案。於可寫的空目錄執行 iverilog -g2012 -s tb_hex_vectors -o lab.vvp lab.sv；vvp lab.vvp。預期：A5 與 3C 均讀回正確、印出 PASS；執行後目錄保留 vectors.hex。'
  },
  'sv-ch46': {
    title: '獨立主範例：以 Plusargs 控制測試次數與日誌',
    top: 'tb_plusargs_control',
    runArgs: ['+LIMIT=3', '+TRACE'],
    content: '情境：同一份測試以 +LIMIT 設定迴圈次數、以 +TRACE 開啟逐次日誌；未提供 LIMIT 時使用預設值 2。完整單檔。iverilog -g2012 -s tb_plusargs_control -o lab.vvp lab.sv；vvp lab.vvp +LIMIT=3 +TRACE。預期：執行三次、逐次列印 TRACE、最後印出 PASS。可另執行 vvp lab.vvp 確認預設值 2。',
    code: `module tb_plusargs_control;
  int limit, count;
  bit trace_enabled;
  initial begin
    if (!$value$plusargs("LIMIT=%d", limit)) limit = 2;
    trace_enabled = $test$plusargs("TRACE");
    if (limit < 1 || limit > 10) $fatal(1, "LIMIT must be 1..10");
    count = 0;
    repeat (limit) begin
      count++;
      if (trace_enabled) $display("TRACE: iteration %0d", count);
    end
    if (count != limit) $fatal(1, "Loop count mismatch");
    $display("PASS: plusargs selected %0d iterations, trace=%0d", count, trace_enabled);
    $finish;
  end
endmodule`
  }
};
