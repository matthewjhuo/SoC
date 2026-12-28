// Each class-focused lab is self-contained, but needs a full SV class simulator.
const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const classLabs = {
  'sv-cv-76': {
    title: '獨立主範例：封包類別建構與欄位自檢', top: 'tb_packet_class', simulator,
    requiredFeatures: ['classes', 'constructors'],
    content: `情境：8-bit 封包資料與 bitwise 反碼校驗欄位一起建構；物件的 valid() 方法檢查欄位關係。單檔完整。${run('tb_packet_class')}預期：原物件有效，修改資料後無效，印出 PASS。本環境尚未實際模擬。`,
    code: `class MiniPacket;
  bit [7:0] payload, complement;
  function new(bit [7:0] payload = 8'h00);
    this.payload = payload;
    this.complement = ~payload;
  endfunction
  function bit valid(); return complement == ~payload; endfunction
endclass
module tb_packet_class;
  MiniPacket packet;
  initial begin
    packet = new(8'ha5);
    if (!packet.valid()) $fatal(1, "New packet must be valid");
    packet.payload = 8'h3c;
    if (packet.valid()) $fatal(1, "Corruption was not detected");
    $display("PASS: constructor built valid packet and checker found corruption");
    $finish;
  end
endmodule`
  },
  'sv-cv-77': {
    title: '獨立主範例：Handle 共享與物件獨立性', top: 'tb_handle_aliases', simulator,
    requiredFeatures: ['classes', 'object-handles'],
    content: `情境：兩個 handle 指向同一物件，第三個 handle 指向獨立物件；修改第一個後逐一檢查。單檔完整。${run('tb_handle_aliases')}預期：別名看到 99，獨立物件維持 7，印出 PASS。本環境尚未實際模擬。`,
    code: `class CounterObject;
  int value;
  function new(int value); this.value = value; endfunction
endclass
module tb_handle_aliases;
  CounterObject first, alias_handle, separate;
  initial begin
    first = new(7);
    alias_handle = first;
    separate = new(7);
    if (first == null || alias_handle == null || separate == null)
      $fatal(1, "Unexpected null object");
    first.value = 99;
    if (alias_handle.value != 99 || separate.value != 7)
      $fatal(1, "Handle alias or separate allocation failed");
    $display("PASS: alias shares object; separate handle owns new object");
    $finish;
  end
endmodule`
  },
  'sv-cv-78': {
    title: '獨立主範例：子類建構子正確傳遞父類參數', top: 'tb_constructor_chain', simulator,
    requiredFeatures: ['classes', 'inherited-constructors'],
    content: `情境：父類建立交易 ID，子類新增 channel；子類第一條可執行語句顯式呼叫 super.new(id)。單檔完整。${run('tb_constructor_chain')}預期：ID=12、channel=3，印出 PASS。本環境尚未實際模擬。`,
    code: `class BaseTransaction;
  int id;
  function new(int id); this.id = id; endfunction
endclass
class RoutedTransaction extends BaseTransaction;
  int channel;
  function new(int id, int channel);
    super.new(id);
    this.channel = channel;
  endfunction
endclass
module tb_constructor_chain;
  RoutedTransaction item;
  initial begin
    item = new(12, 3);
    if (item.id != 12 || item.channel != 3)
      $fatal(1, "Constructor arguments were not propagated");
    $display("PASS: inherited ID 12 and derived channel 3");
    $finish;
  end
endmodule`
  },
  'sv-cv-79': {
    title: '獨立主範例：子類約束與父類約束疊加', top: 'tb_inherited_constraints', simulator,
    requiredFeatures: ['classes', 'inherited-constraints', 'constraint-solver'],
    content: `情境：父類限制位址 0–15；子類另外限制為偶數。單檔重複求解並檢查兩個條件都成立。${run('tb_inherited_constraints')}預期：20 筆皆在範圍內且為偶數，印出 PASS；不要求固定隨機序列。本環境尚未實際模擬。`,
    code: `class BaseAddress;
  rand bit [7:0] address;
  constraint c_range { address inside {[0:15]}; }
endclass
class EvenAddress extends BaseAddress;
  constraint c_even { address % 2 == 0; }
endclass
module tb_inherited_constraints;
  EvenAddress item;
  initial begin
    item = new();
    repeat (20) begin
      if (!item.randomize()) $fatal(1, "Inherited solver failed");
      if (item.address > 15 || item.address % 2 != 0)
        $fatal(1, "Parent/child constraints did not combine");
    end
    $display("PASS: 20 addresses obey inherited range and child parity");
    $finish;
  end
endmodule`
  },
  'sv-cv-80': {
    title: '獨立主範例：異質訊息共用 Virtual 優先級介面', top: 'tb_message_dispatch', simulator,
    requiredFeatures: ['classes', 'virtual-methods', 'class-queues'],
    content: `情境：一般訊息與緊急訊息同放基底類 queue，透過 virtual priority_level() 計算總優先級。單檔完整。${run('tb_message_dispatch')}預期：兩筆分別回傳 1、5，總和 6，印出 PASS。本環境尚未實際模擬。`,
    code: `class Message;
  virtual function int priority_level(); return 1; endfunction
endclass
class UrgentMessage extends Message;
  virtual function int priority_level(); return 5; endfunction
endclass
module tb_message_dispatch;
  Message items[$];
  Message normal;
  UrgentMessage urgent;
  int total;
  initial begin
    normal = new(); urgent = new();
    items.push_back(normal); items.push_back(urgent);
    foreach (items[i]) total += items[i].priority_level();
    if (items.size() != 2 || total != 6)
      $fatal(1, "Virtual dispatch through queue failed");
    $display("PASS: mixed message queue returned priorities 1 and 5");
    $finish;
  end
endmodule`
  },
  'sv-cv-81': {
    title: '獨立主範例：Virtual 方法跨兩層繼承派發', top: 'tb_virtual_chain', simulator,
    requiredFeatures: ['classes', 'virtual-method-inheritance'],
    content: `情境：基底類宣告 virtual code()，中間類覆寫，最下層類再次覆寫；以基底 handle 呼叫，應依實際物件型別派發。單檔完整。${run('tb_virtual_chain')}預期：最下層回傳 30，印出 PASS。本環境尚未實際模擬。`,
    code: `class BaseNode;
  virtual function int code(); return 10; endfunction
endclass
class MiddleNode extends BaseNode;
  virtual function int code(); return 20; endfunction
endclass
class FinalNode extends MiddleNode;
  virtual function int code(); return 30; endfunction
endclass
module tb_virtual_chain;
  BaseNode base_handle;
  FinalNode actual;
  initial begin
    actual = new(); base_handle = actual;
    if (base_handle.code() != 30)
      $fatal(1, "Virtual dispatch did not reach final override");
    $display("PASS: base handle dispatched to final override 30");
    $finish;
  end
endmodule`
  },
  'sv-cv-82': {
    title: '獨立主範例：三層 Super 呼叫累加設定值', top: 'tb_super_chain', simulator,
    requiredFeatures: ['classes', 'super-method-calls'],
    content: `情境：三層設定類別的 score() 各自呼叫 super.score() 再加自己的權重，藉此驗證逐層組合，不依賴其他範例。${run('tb_super_chain')}預期：權重 1+2+4=7，印出 PASS。本環境尚未實際模擬。`,
    code: `class BaseConfig;
  virtual function int score(); return 1; endfunction
endclass
class ChannelConfig extends BaseConfig;
  virtual function int score(); return super.score() + 2; endfunction
endclass
class SystemConfig extends ChannelConfig;
  virtual function int score(); return super.score() + 4; endfunction
endclass
module tb_super_chain;
  SystemConfig cfg;
  initial begin
    cfg = new();
    if (cfg.score() != 7) $fatal(1, "Super chain did not add all levels");
    $display("PASS: super chain combined 1+2+4");
    $finish;
  end
endmodule`
  },
  'sv-cv-83': {
    title: '獨立主範例：This 解決參數遮蔽', top: 'tb_this_shadowing', simulator,
    requiredFeatures: ['classes', 'this-reference'],
    content: `情境：setter 的參數與物件欄位同名；使用 this.value 將輸入寫回物件，再以另一個物件證明兩份狀態互不影響。單檔。${run('tb_this_shadowing')}預期：第一個物件為 42、第二個仍為 7，印出 PASS。本環境尚未實際模擬。`,
    code: `class Setting;
  int value;
  function new(int value); this.value = value; endfunction
  function void update(int value); this.value = value; endfunction
endclass
module tb_this_shadowing;
  Setting first, second;
  initial begin
    first = new(1); second = new(7);
    first.update(42);
    if (first.value != 42 || second.value != 7)
      $fatal(1, "this did not resolve member assignment");
    $display("PASS: this updated only the selected object");
    $finish;
  end
endmodule`
  },
  'sv-cv-84': {
    title: '獨立主範例：型別與深度雙參數泛型 Stack', top: 'tb_generic_stack', simulator,
    requiredFeatures: ['parameterized-classes', 'type-parameters'],
    content: `情境：以 type 與 DEPTH 參數建立兩格 byte stack，push 兩次後按 LIFO 順序 pop；檢查滿與空的邊界。單檔。${run('tb_generic_stack')}預期：先取 0x22 再取 0x11，印出 PASS。本環境尚未實際模擬。`,
    code: `class FixedStack #(type T = bit [7:0], int DEPTH = 2);
  T data[DEPTH];
  int count = 0;
  function bit push(T value);
    if (count >= DEPTH) return 0;
    data[count] = value; count++; return 1;
  endfunction
  function bit pop(output T value);
    if (count == 0) return 0;
    count--; value = data[count]; return 1;
  endfunction
endclass
module tb_generic_stack;
  typedef FixedStack#(bit [7:0], 2) ByteStack;
  ByteStack stack;
  bit [7:0] value;
  initial begin
    stack = new();
    if (!stack.push(8'h11) || !stack.push(8'h22) || stack.push(8'h33))
      $fatal(1, "Push capacity check failed");
    if (!stack.pop(value) || value != 8'h22) $fatal(1, "First pop failed");
    if (!stack.pop(value) || value != 8'h11) $fatal(1, "Second pop failed");
    if (stack.pop(value)) $fatal(1, "Empty stack allowed pop");
    $display("PASS: two-deep parameterized byte stack follows LIFO");
    $finish;
  end
endmodule`
  },
  'sv-cv-85': {
    title: '獨立主範例：Static 流水號與物件別欄位', top: 'tb_static_ids', simulator,
    requiredFeatures: ['classes', 'static-class-members'],
    content: `情境：每建立一個 Sensor，就由 static next_id 發配流水號；個別物件仍各有自己的 id 欄位。單檔。${run('tb_static_ids')}預期：兩個物件 ID 為 1、2，類別下一號為 3，印出 PASS。本環境尚未實際模擬。`,
    code: `class Sensor;
  static int next_id = 1;
  int id;
  function new();
    id = next_id;
    next_id++;
  endfunction
  static function int next_available(); return next_id; endfunction
endclass
module tb_static_ids;
  Sensor first, second;
  initial begin
    first = new(); second = new();
    if (first.id != 1 || second.id != 2 || Sensor::next_available() != 3)
      $fatal(1, "Static allocation or per-object ID failed");
    $display("PASS: object IDs 1 and 2, next available 3");
    $finish;
  end
endmodule`
  }
};
