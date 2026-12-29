const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const advancedClassLabs = {
  'sv-cv-86': {
    title: '獨立主範例：巢狀物件 Deep Copy', top: 'tb_nested_copy', simulator,
    requiredFeatures: ['classes', 'object-copy'],
    content: `情境：封包持有標籤物件；clone() 必須為巢狀標籤重新配置物件。單檔自檢。${run('tb_nested_copy')}預期：修改原標籤後，複本仍保留舊值 7，印出 PASS。本環境尚未實際模擬。`,
    code: `class Label;
  int value;
  function new(int value); this.value = value; endfunction
endclass
class TaggedPacket;
  Label label;
  function new(int value); label = new(value); endfunction
  function TaggedPacket clone();
    TaggedPacket result = new(label.value);
    return result;
  endfunction
endclass
module tb_nested_copy;
  TaggedPacket original, copied;
  initial begin
    original = new(7); copied = original.clone();
    original.label.value = 99;
    if (copied.label.value != 7 || original.label.value != 99 || copied.label == original.label)
      $fatal(1, "Nested clone was shallow");
    $display("PASS: nested label was independently cloned");
    $finish;
  end
endmodule`
  },
  'sv-cv-87': {
    title: '獨立主範例：安全 Dynamic Downcast', top: 'tb_safe_downcast', simulator,
    requiredFeatures: ['classes', 'dynamic-cast'],
    content: `情境：基底訊息 handle 實際指向告警物件，成功 $cast 回告警型別；另一個一般訊息不得誤轉型。單檔自檢。${run('tb_safe_downcast')}預期：第一次轉型成功且 code=5，第二次失敗，印出 PASS。本環境尚未實際模擬。`,
    code: `class BaseMessage; endclass
class AlarmMessage extends BaseMessage;
  int code = 5;
endclass
module tb_safe_downcast;
  BaseMessage base, ordinary;
  AlarmMessage alarm, extracted;
  initial begin
    alarm = new(); ordinary = new(); base = alarm;
    if (!$cast(extracted, base) || extracted.code != 5)
      $fatal(1, "Valid downcast failed");
    if ($cast(extracted, ordinary)) $fatal(1, "Invalid downcast succeeded");
    $display("PASS: one valid and one rejected dynamic cast");
    $finish;
  end
endmodule`
  },
  'sv-cv-88': {
    title: '獨立主範例：Static Cast 控制位寬與有號右移', top: 'tb_static_casts',
    content: '情境：8-bit 資料加法前先擴為 16-bit，避免結果在 8-bit 內回捲；有號 8-bit 的 -8 做算術右移。單檔自檢。iverilog -g2012 -s tb_static_casts -o lab.vvp lab.sv；vvp lab.vvp。預期：250+10 得 260，-8 右移兩位得 -2，印出 PASS。',
    code: `module tb_static_casts;
  bit [7:0] a, b;
  bit [15:0] widened_sum;
  logic signed [7:0] negative_value;
  logic signed [7:0] shifted;
  initial begin
    a = 250; b = 10;
    widened_sum = 16'(a) + 16'(b);
    negative_value = -8'sd8;
    shifted = negative_value >>> 2;
    if (widened_sum != 260 || shifted != -8'sd2)
      $fatal(1, "Width or signed shift cast failed");
    $display("PASS: widened sum 260 and arithmetic shift -2");
    $finish;
  end
endmodule`
  },
  'sv-cv-89': {
    title: '獨立主範例：抽象比對器的精確與容差策略', top: 'tb_abstract_checkers', simulator,
    requiredFeatures: ['virtual-classes', 'pure-virtual-methods'],
    content: `情境：抽象 Checker 宣告 match() 契約；精確實作要求完全相等，容差實作允許差一。單檔自檢。${run('tb_abstract_checkers')}預期：10 與 11 在精確模式失敗、容差模式成功，印出 PASS。本環境尚未實際模擬。`,
    code: `virtual class Checker;
  pure virtual function bit match(int expected, int actual);
endclass
class ExactChecker extends Checker;
  virtual function bit match(int expected, int actual);
    return expected == actual;
  endfunction
endclass
class TolerantChecker extends Checker;
  virtual function bit match(int expected, int actual);
    return actual >= expected - 1 && actual <= expected + 1;
  endfunction
endclass
module tb_abstract_checkers;
  Checker active_checker;
  ExactChecker exact;
  TolerantChecker tolerant;
  initial begin
    exact = new(); tolerant = new();
    active_checker = exact;
    if (active_checker.match(10, 11)) $fatal(1, "Exact checker was too lenient");
    active_checker = tolerant;
    if (!active_checker.match(10, 11)) $fatal(1, "Tolerant checker rejected delta one");
    $display("PASS: exact and tolerant abstract checker strategies");
    $finish;
  end
endmodule`
  },
  'sv-cv-90': {
    title: '獨立主範例：Forward Typedef 與延後定義方法', top: 'tb_peer_links', simulator,
    requiredFeatures: ['forward-class-typedef', 'extern-class-methods'],
    content: `情境：TxPeer 的 send() 需要存取稍後才完整定義的 RxPeer；先 forward typedef，再將方法本體移至兩個類別之後。單檔自檢。${run('tb_peer_links')}預期：Tx 送出的 42 被 Rx 保存，印出 PASS。本環境尚未實際模擬。`,
    code: `typedef class RxPeer;
class TxPeer;
  RxPeer receiver;
  extern function void send(int value);
endclass
class RxPeer;
  int last_value;
  function void accept(int value); last_value = value; endfunction
endclass
function void TxPeer::send(int value);
  if (receiver == null) $fatal(1, "Receiver is not bound");
  receiver.accept(value);
endfunction
module tb_peer_links;
  TxPeer tx;
  RxPeer rx;
  initial begin
    tx = new(); rx = new(); tx.receiver = rx;
    tx.send(42);
    if (rx.last_value != 42) $fatal(1, "Forward-declared peer failed");
    $display("PASS: extern send() delivered value 42");
    $finish;
  end
endmodule`
  },
  'sv-cv-91': {
    title: '獨立主範例：Const Ref 校驗輸入緩衝', top: 'tb_const_buffer', simulator,
    requiredFeatures: ['const-ref-arguments', 'classes'],
    content: `情境：函式只讀取四個 byte 並加總，不應修改來源；以 const ref 傳參避免不必要複製。單檔自檢資料與總和。${run('tb_const_buffer')}預期：總和為 10、四個元素保持 1／2／3／4，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_const_buffer;
  typedef byte unsigned bytes_t[4];
  bytes_t bytes;
  function automatic int checksum(const ref bytes_t source);
    int result = 0;
    foreach (source[i]) result += int'(source[i]);
    return result;
  endfunction
  initial begin
    bytes[0] = 1; bytes[1] = 2; bytes[2] = 3; bytes[3] = 4;
    if (checksum(bytes) != 10 || bytes[0] != 1 || bytes[3] != 4)
      $fatal(1, "Const-ref checksum or source preservation failed");
    $display("PASS: const-ref checksum 10 without modifying input");
    $finish;
  end
endmodule`
  },
  'sv-cv-92': {
    title: '獨立主範例：可重現的約束隨機序列', top: 'tb_seeded_randomization', simulator,
    requiredFeatures: ['class-constraints', 'object-srandom'],
    content: `情境：兩個同類物件用同一 seed 初始化，每次成功 randomize 後比較合法範圍與輸出是否一致。單檔自檢。${run('tb_seeded_randomization')}預期：兩個物件各產生五筆 0–15 的值，對應筆次相等，印出 PASS。本環境尚未實際模擬。`,
    code: `class SeededItem;
  rand bit [7:0] value;
  constraint c_range { value inside {[0:15]}; }
endclass
module tb_seeded_randomization;
  SeededItem left_item, right_item;
  initial begin
    left_item = new(); right_item = new();
    left_item.srandom(12345); right_item.srandom(12345);
    repeat (5) begin
      if (!left_item.randomize() || !right_item.randomize())
        $fatal(1, "Seeded solver failed");
      if (left_item.value > 15 || right_item.value > 15 ||
          left_item.value != right_item.value)
        $fatal(1, "Same-seed object streams diverged");
    end
    $display("PASS: five legal, repeatable random values");
    $finish;
  end
endmodule`
  },
  'sv-cv-93': {
    title: '獨立主範例：Randc 八值完整循環', top: 'tb_randc_cycle', simulator,
    requiredFeatures: ['randc', 'class-randomization'],
    content: `情境：3-bit randc 變數在同一個物件上連續成功 randomize 八次，應恰好命中 0–7 各一次。單檔自檢；不假設順序。${run('tb_randc_cycle')}預期：seen mask 為 8'hFF，印出 PASS。本環境尚未實際模擬。`,
    code: `class CyclicId;
  randc bit [2:0] id;
endclass
module tb_randc_cycle;
  CyclicId item;
  bit [7:0] seen = 0;
  initial begin
    item = new();
    repeat (8) begin
      if (!item.randomize()) $fatal(1, "randc solver failed");
      if (seen[item.id]) $fatal(1, "randc repeated before full cycle");
      seen[item.id] = 1;
    end
    if (seen !== 8'hff) $fatal(1, "randc did not cover all eight values");
    $display("PASS: eight unique values in one randc cycle");
    $finish;
  end
endmodule`
  },
  'sv-cv-94': {
    title: '獨立主範例：Pre/Post Randomize 切換模式並更新校驗', top: 'tb_randomize_lifecycle', simulator,
    requiredFeatures: ['pre-randomize', 'post-randomize', 'class-constraints'],
    content: `情境：前置 hook 記錄呼叫次數；後置 hook 計算 value XOR 0xFF 校驗欄位。單檔自檢四次成功求解。${run('tb_randomize_lifecycle')}預期：hook 次數均為 4，校驗欄位每次匹配，印出 PASS。本環境尚未實際模擬。`,
    code: `class RandomByte;
  rand bit [7:0] value;
  bit [7:0] check_byte;
  int pre_calls = 0, post_calls = 0;
  function void pre_randomize(); pre_calls++; endfunction
  function void post_randomize();
    check_byte = value ^ 8'hff;
    post_calls++;
  endfunction
endclass
module tb_randomize_lifecycle;
  RandomByte item;
  initial begin
    item = new();
    repeat (4) begin
      if (!item.randomize()) $fatal(1, "Randomization failed");
      if (item.check_byte != (item.value ^ 8'hff))
        $fatal(1, "Post-randomize checksum failed");
    end
    if (item.pre_calls != 4 || item.post_calls != 4)
      $fatal(1, "Randomization hooks did not run four times");
    $display("PASS: four successful pre/post randomization hooks");
    $finish;
  end
endmodule`
  },
  'sv-cv-95': {
    title: '獨立主範例：Rand Mode 鎖定固定位址', top: 'tb_locked_address', simulator,
    requiredFeatures: ['class-randomization', 'rand-mode'],
    content: `情境：測試要求十筆不同資料使用固定 0x40 位址；將 addr.rand_mode(0) 後求解，只檢查位址固定及資料合法，不強求有限樣本每筆都不同。單檔自檢。${run('tb_locked_address')}預期：十次均保持地址 0x40，印出 PASS。本環境尚未實際模擬。`,
    code: `class RegisterWrite;
  rand bit [7:0] address, data;
  constraint legal { data inside {[1:255]}; }
endclass
module tb_locked_address;
  RegisterWrite write_item;
  initial begin
    write_item = new();
    write_item.address = 8'h40;
    write_item.address.rand_mode(0);
    repeat (10) begin
      if (!write_item.randomize()) $fatal(1, "Solver failed with fixed address");
      if (write_item.address != 8'h40 || write_item.data == 0)
        $fatal(1, "Address changed or data violated constraint");
    end
    $display("PASS: ten legal writes retain fixed address 0x40");
    $finish;
  end
endmodule`
  }
};
