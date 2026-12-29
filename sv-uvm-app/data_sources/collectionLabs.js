export const collectionLabs = {
  'sv-ch25': {
    title: '獨立主範例：不同警報物件的安全動態轉型',
    top: 'tb_alarm_cast',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'polymorphism', 'dynamic-cast'],
    content: '情境：警報佇列同時含溫度與電壓警報；先以 virtual 方法取得共同嚴重度，再用 $cast 安全辨識溫度警報。完整單檔。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_alarm_cast -do "run -all; quit -f"。預期：嚴重度總和為 5、恰有一筆溫度警報，錯誤的向下轉型失敗，印出 PASS。本環境尚未實際模擬。',
    code: `class Alarm;
  virtual function int severity(); return 0; endfunction
endclass
class TemperatureAlarm extends Alarm;
  int degrees;
  function new(int degrees); this.degrees = degrees; endfunction
  virtual function int severity(); return degrees >= 80 ? 3 : 1; endfunction
endclass
class VoltageAlarm extends Alarm;
  virtual function int severity(); return 2; endfunction
endclass
module tb_alarm_cast;
  Alarm alarms[$];
  TemperatureAlarm hot, candidate;
  VoltageAlarm voltage;
  int total = 0, temperature_count = 0;
  initial begin
    hot = new(90); voltage = new();
    alarms.push_back(hot); alarms.push_back(voltage);
    foreach (alarms[i]) begin
      total += alarms[i].severity();
      if ($cast(candidate, alarms[i])) begin
        temperature_count++;
        if (candidate.degrees != 90) $fatal(1, "Wrong derived object");
      end
    end
    if (total != 5 || temperature_count != 1) $fatal(1, "Dispatch or cast failed");
    if ($cast(candidate, alarms[1])) $fatal(1, "Unrelated derived cast succeeded");
    $display("PASS: virtual severity and guarded dynamic downcast");
    $finish;
  end
endmodule`
  },
  'sv-ch26': {
    title: '獨立主範例：抽象設備介面的兩種實作',
    top: 'tb_abstract_devices',
    simulator: 'full-systemverilog',
    requiredFeatures: ['virtual-classes', 'interface-classes', 'pure-virtual-methods'],
    content: '情境：抽象設備基底與 interface class 契約均要求 read_id()；兩個具體感測器提供不同 ID。單檔驗證兩種 handle 的多型派發，不依賴前章類別。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_abstract_devices -do "run -all; quit -f"。預期：透過基底與介面 handle 均讀到 17、34，印出 PASS。抽象類別不可直接 new；本環境尚未實際模擬。',
    code: `interface class Identifiable;
  pure virtual function int read_id();
endclass
virtual class Device;
  pure virtual function int read_id();
endclass
class SensorA extends Device implements Identifiable;
  virtual function int read_id(); return 17; endfunction
endclass
class SensorB extends Device implements Identifiable;
  virtual function int read_id(); return 34; endfunction
endclass
module tb_abstract_devices;
  Device devices[2];
  Identifiable contracts[2];
  SensorA a;
  SensorB b;
  initial begin
    a = new(); b = new();
    devices[0] = a; devices[1] = b;
    contracts[0] = a; contracts[1] = b;
    if (devices[0].read_id() != 17 || devices[1].read_id() != 34)
      $fatal(1, "Abstract contract dispatch failed");
    if (contracts[0].read_id() != 17 || contracts[1].read_id() != 34)
      $fatal(1, "Interface contract dispatch failed");
    $display("PASS: two concrete devices through one abstract contract");
    $finish;
  end
endmodule`
  },
  'sv-ch27': {
    title: '獨立主範例：從待處理 ID 佇列定位重複交易',
    top: 'tb_duplicate_ids',
    simulator: 'full-systemverilog',
    requiredFeatures: ['array-locator-methods', 'array-unique-method'],
    content: '情境：待處理交易 ID 為 4、7、4、9；以 find() 找出所有 ID=4，再以 unique() 檢查不同 ID 數量。單檔自帶輸入與預期結果。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_duplicate_ids -do "run -all; quit -f"。預期：find 找到兩筆、unique 得三個 ID，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_duplicate_ids;
  int ids[$] = {4, 7, 4, 9};
  int matched_ids[$], distinct[$];
  initial begin
    matched_ids = ids.find() with (item == 4);
    distinct = ids.unique();
    if (matched_ids.size() != 2 || matched_ids[0] != 4 || matched_ids[1] != 4)
      $fatal(1, "find() did not return both duplicate IDs");
    if (distinct.size() != 3) $fatal(1, "unique() returned wrong count");
    if (!(4 inside {distinct}) || !(7 inside {distinct}) || !(9 inside {distinct}))
      $fatal(1, "unique() omitted an ID");
    $display("PASS: two matching transactions, three unique IDs");
    $finish;
  end
endmodule`
  },
  'sv-ch35': {
    title: '獨立主範例：以 Packed Union 解碼控制暫存器',
    top: 'tb_control_register_layout',
    content: '情境：32-bit 控制暫存器由 8-bit 旗標、8-bit 標籤與 16-bit 資料組成；用 packed union 驗證原始值和欄位視角具有相同位元佈局。單檔自帶輸入與檢查。iverilog -g2012 -s tb_control_register_layout -o lab.vvp lab.sv；vvp lab.vvp。預期：0x12345678 解碼為 flags=0x12、tag=0x34、data=0x5678，再從欄位寫回 0xA1B2C3D4，印出 PASS。',
    code: `module tb_control_register_layout;
  typedef union packed {
    logic [31:0] raw;
    struct packed {
      logic [7:0] flags;
      logic [7:0] tag;
      logic [15:0] data;
    } fields;
  } register_view_t;
  register_view_t reg_view;
  initial begin
    reg_view.raw = 32'h1234_5678;
    if (reg_view.fields.flags !== 8'h12 ||
        reg_view.fields.tag !== 8'h34 ||
        reg_view.fields.data !== 16'h5678)
      $fatal(1, "Packed field layout mismatch");
    reg_view.fields.flags = 8'ha1;
    reg_view.fields.tag = 8'hb2;
    reg_view.fields.data = 16'hc3d4;
    if (reg_view.raw !== 32'ha1b2_c3d4)
      $fatal(1, "Packed raw reconstruction mismatch");
    $display("PASS: raw/field views agree in both directions");
    $finish;
  end
endmodule`
  },
  'sv-ch28': {
    title: '獨立主範例：排序待處理優先級並計算總權重',
    top: 'tb_priority_sort',
    simulator: 'full-systemverilog',
    requiredFeatures: ['array-ordering-methods', 'array-reduction-methods'],
    content: '情境：工作優先級輸入為 3、1、4、2；排序後檢查次序，並用 sum() with 將每筆權重加總，避免只列印結果卻不驗證。單檔；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_priority_sort -do "run -all; quit -f"。預期：排序為 1、2、3、4，總權重為 10，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_priority_sort;
  int priorities[$] = {3, 1, 4, 2};
  int total;
  initial begin
    priorities.sort();
    total = priorities.sum() with (int'(item));
    if (priorities.size() != 4 || total != 10) $fatal(1, "Sort or sum failed");
    foreach (priorities[i])
      if (priorities[i] != i + 1) $fatal(1, "Priority order failed at %0d", i);
    $display("PASS: sorted priorities 1,2,3,4 with total weight 10");
    $finish;
  end
endmodule`
  }
};
