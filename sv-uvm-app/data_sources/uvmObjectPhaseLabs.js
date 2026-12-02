import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmObjectPhaseLabs = {
  'uvm-cv-71': entry('獨立主範例：交易時間戳記', 'tb_uvm_transaction_time', 'transaction_time_test',
    '情境：同一筆交易接受後開始，經過 3ns 結束；檢查生命週期時間戳記。',
    `class timed_item extends uvm_transaction;
  \`uvm_object_utils(timed_item)
  function new(string name="timed_item"); super.new(name); endfunction
endclass
class transaction_time_test extends uvm_test;
  \`uvm_component_utils(transaction_time_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    timed_item item=timed_item::type_id::create("item");
    phase.raise_objection(this);
    #2; accept_tr(item);
    #1; begin_tr(item);
    #3; end_tr(item);
    if (item.get_accept_time()!=2 || item.get_begin_time()!=3 || item.get_end_time()!=6)
      \`uvm_fatal("TIME", "Transaction timestamps mismatch")
    \`uvm_info("LAB", "PASS: transaction lifecycle timestamps", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['transaction-recording']),
  'uvm-cv-72': entry('獨立主範例：Root 階層查找', 'tb_uvm_root_find', 'root_find_test',
    '情境：建立兩個同層元件，用唯一的 root 查找並驗證各自的完整路徑。',
    `class root_leaf extends uvm_component;
  \`uvm_component_utils(root_leaf)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class root_find_test extends uvm_test;
  \`uvm_component_utils(root_find_test)
  root_leaf left_leaf, right_leaf;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left_leaf=root_leaf::type_id::create("left_leaf",this);
    right_leaf=root_leaf::type_id::create("right_leaf",this);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_root root=uvm_root::get();
    phase.raise_objection(this);
    if (root.find("uvm_test_top.left_leaf")!=left_leaf ||
        root.find("uvm_test_top.right_leaf")!=right_leaf ||
        root.find("uvm_test_top.absent")!=null)
      \`uvm_fatal("ROOT", "Root lookup mismatch")
    \`uvm_info("LAB", "PASS: singleton root finds distinct children", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['component-hierarchy']),
  'uvm-cv-73': entry('獨立主範例：物件位元組打包與還原', 'tb_uvm_pack', 'pack_test',
    '情境：將 8-bit 類型與 16-bit 載荷打包為 24 bits，再還原至另一物件並逐欄檢查。',
    `class packed_item extends uvm_object;
  \`uvm_object_utils(packed_item)
  bit [7:0] kind;
  bit [15:0] payload;
  function new(string name="packed_item"); super.new(name); endfunction
  function void do_pack(uvm_packer packer);
    super.do_pack(packer);
    packer.pack_field_int(kind,8);
    packer.pack_field_int(payload,16);
  endfunction
  function void do_unpack(uvm_packer packer);
    super.do_unpack(packer);
    kind=packer.unpack_field_int(8);
    payload=packer.unpack_field_int(16);
  endfunction
endclass
class pack_test extends uvm_test;
  \`uvm_component_utils(pack_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    packed_item src=packed_item::type_id::create("src");
    packed_item dst=packed_item::type_id::create("dst");
    byte unsigned bytes[];
    int packed_bits, unpacked_bits;
    phase.raise_objection(this);
    src.kind=8'hA5; src.payload=16'h1234;
    packed_bits=src.pack_bytes(bytes);
    unpacked_bits=dst.unpack_bytes(bytes);
    if (packed_bits!=24 || bytes.size()!=3 || unpacked_bits!=24 ||
        dst.kind!=src.kind || dst.payload!=src.payload)
      \`uvm_fatal("PACK", "Pack/unpack round trip failed")
    \`uvm_info("LAB", "PASS: 24-bit object pack/unpack", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-packer']),
  'uvm-cv-74': entry('獨立主範例：比較器的欄位策略', 'tb_uvm_compare', 'compare_policy_test',
    '情境：資料欄相同而實體標籤不同；關閉 physical 比較時相等，啟用時失配。',
    `class compared_item extends uvm_object;
  \`uvm_object_utils(compared_item)
  bit [7:0] data_byte, physical_tag;
  function new(string name="compared_item"); super.new(name); endfunction
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    compared_item other;
    if (!$cast(other,rhs)) return 0;
    do_compare=super.do_compare(rhs,comparer);
    do_compare &= comparer.compare_field_int("data_byte",data_byte,other.data_byte,8);
    if (comparer.physical)
      do_compare &= comparer.compare_field_int("physical_tag",physical_tag,other.physical_tag,8);
  endfunction
endclass
class compare_policy_test extends uvm_test;
  \`uvm_component_utils(compare_policy_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    compared_item a=compared_item::type_id::create("a");
    compared_item b=compared_item::type_id::create("b");
    uvm_comparer logical_only=new;
    uvm_comparer include_physical=new;
    phase.raise_objection(this);
    a.data_byte=8'h31; b.data_byte=8'h31;
    a.physical_tag=8'h11; b.physical_tag=8'h22;
    logical_only.physical=0; include_physical.physical=1;
    include_physical.show_max=2;
    if (!a.compare(b,logical_only) || a.compare(b,include_physical))
      \`uvm_fatal("COMPARE", "Comparison policy ignored")
    \`uvm_info("LAB", "PASS: comparison policy distinguishes physical fields", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-comparer']),
  'uvm-cv-75': entry('獨立主範例：物件表格與單行列印', 'tb_uvm_print', 'print_test',
    '情境：相同物件分別輸出成表格與單行格式，檢查兩份字串包含已註冊欄位。',
    `class printable_item extends uvm_object;
  bit [7:0] value;
  \`uvm_object_utils_begin(printable_item)
    \`uvm_field_int(value,UVM_ALL_ON)
  \`uvm_object_utils_end
  function new(string name="printable_item"); super.new(name); endfunction
endclass
class print_test extends uvm_test;
  \`uvm_component_utils(print_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    printable_item item=printable_item::type_id::create("item");
    string table_text, line_text;
    phase.raise_objection(this);
    item.value=8'h5A;
    table_text=item.sprint(uvm_default_table_printer);
    line_text=item.sprint(uvm_default_line_printer);
    if (table_text.len()==0 || line_text.len()==0 ||
        table_text==line_text ||
        !uvm_is_match("*value*",table_text) || !uvm_is_match("*value*",line_text))
      \`uvm_fatal("PRINT", "Printer output missing field or format distinction")
    \`uvm_info("LAB", "PASS: table and line printers include value", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-printer']),
  'uvm-cv-76': entry('獨立主範例：Utility 與 Field 巨集', 'tb_uvm_field_automation', 'field_automation_test',
    '情境：factory 建立含整數、字串與陣列的物件，使用 field 巨集自動複製與比較。',
    `class macro_item extends uvm_object;
  int unsigned addr;
  string label;
  int unsigned data[];
  \`uvm_object_utils_begin(macro_item)
    \`uvm_field_int(addr,UVM_ALL_ON)
    \`uvm_field_string(label,UVM_ALL_ON)
    \`uvm_field_array_int(data,UVM_ALL_ON)
  \`uvm_object_utils_end
  function new(string name="macro_item"); super.new(name); endfunction
endclass
class field_automation_test extends uvm_test;
  \`uvm_component_utils(field_automation_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    macro_item src=macro_item::type_id::create("src");
    macro_item dst=macro_item::type_id::create("dst");
    phase.raise_objection(this);
    src.addr='h40; src.label="write"; src.data=new[2];
    src.data[0]=10; src.data[1]=20;
    dst.copy(src);
    if (!dst.compare(src) || dst.addr!='h40 || dst.label!="write" ||
        dst.data.size()!=2 || dst.data[1]!=20)
      \`uvm_fatal("FIELDS", "Field automation copy mismatch")
    \`uvm_info("LAB", "PASS: registered fields copy and compare", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['field-automation']),
  'uvm-cv-77': entry('獨立主範例：深拷貝、參照與不複製欄位', 'tb_uvm_field_flags', 'field_flags_test',
    '情境：同一個父物件同時有深拷貝子物件、參照子物件與禁止複製欄位；複製後修改來源，檢查三種行為。',
    `class flag_child extends uvm_object;
  bit [7:0] value;
  \`uvm_object_utils_begin(flag_child)
    \`uvm_field_int(value,UVM_ALL_ON)
  \`uvm_object_utils_end
  function new(string name="flag_child"); super.new(name); endfunction
endclass
class flag_parent extends uvm_object;
  flag_child deep_child, ref_child;
  bit [7:0] skipped;
  \`uvm_object_utils_begin(flag_parent)
    \`uvm_field_object(deep_child,UVM_DEEP)
    \`uvm_field_object(ref_child,UVM_REFERENCE)
    \`uvm_field_int(skipped,UVM_NOCOPY)
  \`uvm_object_utils_end
  function new(string name="flag_parent");
    super.new(name);
    deep_child=flag_child::type_id::create("deep_child");
    ref_child=flag_child::type_id::create("ref_child");
  endfunction
endclass
class field_flags_test extends uvm_test;
  \`uvm_component_utils(field_flags_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    flag_parent src=flag_parent::type_id::create("src");
    flag_parent dst=flag_parent::type_id::create("dst");
    phase.raise_objection(this);
    src.deep_child.value='h11; src.ref_child.value='h22; src.skipped='h33;
    dst.skipped='h44;
    dst.copy(src);
    src.deep_child.value='hAA; src.ref_child.value='hBB;
    if (dst.deep_child==src.deep_child || dst.deep_child.value!='h11 ||
        dst.ref_child!=src.ref_child || dst.ref_child.value!='hBB || dst.skipped!='h44)
      \`uvm_fatal("FLAGS", "Deep/reference/NOCOPY behavior mismatch")
    \`uvm_info("LAB", "PASS: field flags produce three independent copy policies", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['field-flags']),
  'uvm-cv-78': entry('獨立主範例：Common Phase 執行次序', 'tb_uvm_common_phases', 'common_phase_test',
    '情境：以階段計數器檢查 build、connect、elaboration、simulation、run、extract、check、report、final 的順序。',
    `class common_phase_test extends uvm_test;
  \`uvm_component_utils(common_phase_test)
  int stage=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); if (stage++!=0) \`uvm_fatal("PHASE","build") endfunction
  function void connect_phase(uvm_phase phase); if (stage++!=1) \`uvm_fatal("PHASE","connect") endfunction
  function void end_of_elaboration_phase(uvm_phase phase); if (stage++!=2) \`uvm_fatal("PHASE","elaboration") endfunction
  function void start_of_simulation_phase(uvm_phase phase); if (stage++!=3) \`uvm_fatal("PHASE","simulation") endfunction
  task run_phase(uvm_phase phase); phase.raise_objection(this); if (stage++!=4) \`uvm_fatal("PHASE","run") #1; phase.drop_objection(this); endtask
  function void extract_phase(uvm_phase phase); if (stage++!=5) \`uvm_fatal("PHASE","extract") endfunction
  function void check_phase(uvm_phase phase); if (stage++!=6) \`uvm_fatal("PHASE","check") endfunction
  function void report_phase(uvm_phase phase); if (stage++!=7) \`uvm_fatal("PHASE","report") endfunction
  function void final_phase(uvm_phase phase);
    if (stage!=8) \`uvm_fatal("PHASE","final")
    \`uvm_info("LAB", "PASS: nine common phases in order", UVM_LOW)
  endfunction
endclass`, ['common-phases']),
  'uvm-cv-79': entry('獨立主範例：Objection 與 Drain Time', 'tb_uvm_objection_drain', 'objection_drain_test',
    '情境：在 2ns 與 5ns 降下兩個 objection；最後歸零後等待 3ns drain，extract 應於 8ns 執行。',
    `class objection_drain_test extends uvm_test;
  \`uvm_component_utils(objection_drain_test)
  time last_drop;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    phase.phase_done.set_drain_time(this,3ns);
    phase.raise_objection(this,"first");
    phase.raise_objection(this,"second");
    #2; phase.drop_objection(this,"first");
    #3; last_drop=$time; phase.drop_objection(this,"second");
  endtask
  function void extract_phase(uvm_phase phase);
    if (last_drop!=5 || $time-last_drop!=3)
      \`uvm_fatal("DRAIN", "Extract phase did not follow final drop plus drain")
    \`uvm_info("LAB", "PASS: objection drain begins at zero count", UVM_LOW)
  endfunction
endclass`, ['objection-drain']),
  'uvm-cv-80': entry('獨立主範例：自訂函式 Phase', 'tb_uvm_custom_audit_phase', 'custom_phase_test',
    '情境：在 build 與 connect 間插入自訂 top-down audit phase，遍歷元件並對目標元件計數。',
    `class audit_leaf extends uvm_component;
  \`uvm_component_utils(audit_leaf)
  int visits=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class audit_phase extends uvm_topdown_phase;
  static local audit_phase singleton;
  function new(string name="audit_phase"); super.new(name); endfunction
  static function audit_phase get();
    if (singleton==null) singleton=new;
    return singleton;
  endfunction
  virtual function void exec_func(uvm_component comp, uvm_phase phase);
    audit_leaf leaf;
    if ($cast(leaf,comp)) leaf.visits++;
  endfunction
endclass
class custom_phase_test extends uvm_test;
  \`uvm_component_utils(custom_phase_test)
  audit_leaf leaf;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    leaf=audit_leaf::type_id::create("leaf",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    if (leaf.visits!=1) \`uvm_fatal("AUDIT", "Custom phase did not visit leaf")
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    \`uvm_info("LAB", "PASS: custom phase visited leaf before connect", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['custom-phase'])
};

uvmObjectPhaseLabs['uvm-cv-80'].code = uvmObjectPhaseLabs['uvm-cv-80'].code.replace(
  'initial begin run_test("custom_phase_test");',
  'initial begin uvm_domain::get_common_domain().add(audit_phase::get(), null, uvm_build_phase::get(), uvm_connect_phase::get()); run_test("custom_phase_test");'
);
