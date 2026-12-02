import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmTutorialLabs = {
  'uvm-cv-51': entry('獨立主範例：TLP 交易約束與自檢驗', 'tb_uvm_tlp', 'tlp_test',
    '情境：讀取交易不帶 payload，寫入交易的 payload 長度等於 dw_len；test 定向隨機化兩種格式並核對。',
    `class tlp_item extends uvm_sequence_item;
  \`uvm_object_utils(tlp_item)
  typedef enum bit {MRD32, MWR32} fmt_e;
  rand fmt_e fmt;
  rand bit [3:0] dw_len;
  rand byte unsigned payload[];
  constraint c_shape {
    dw_len inside {[1:4]};
    if (fmt==MRD32) payload.size()==0;
    else payload.size()==int'(dw_len);
  }
  function new(string name="tlp_item"); super.new(name); endfunction
endclass
class tlp_test extends uvm_test;
  \`uvm_component_utils(tlp_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    tlp_item item=tlp_item::type_id::create("item");
    phase.raise_objection(this);
    if (!item.randomize() with {fmt==MRD32; dw_len==2;})
      \`uvm_fatal("CRV", "Read randomization failed")
    if (item.payload.size()!=0) \`uvm_fatal("TLP", "Read carried payload")
    if (!item.randomize() with {fmt==MWR32; dw_len==3;})
      \`uvm_fatal("CRV", "Write randomization failed")
    if (item.payload.size()!=3) \`uvm_fatal("TLP", "Write payload length mismatch")
    \`uvm_info("LAB", "PASS: TLP read and write shapes", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['constrained-random', 'transaction-model']),
  'uvm-cv-52': entry('獨立主範例：組合式 Sequence 重用子序列', 'tb_uvm_composite', 'composite_test',
    '情境：composite sequence 先執行 init 子序列，再執行兩次 burst 子序列；driver 核對交易順序 1、2、2。',
    `class composite_item extends uvm_sequence_item;
  \`uvm_object_utils(composite_item)
  int value;
  function new(string name="composite_item"); super.new(name); endfunction
endclass
class simple_sequence extends uvm_sequence #(composite_item);
  \`uvm_object_utils(simple_sequence)
  int value;
  function new(string name="simple_sequence"); super.new(name); endfunction
  task body();
    composite_item item=composite_item::type_id::create("item");
    start_item(item); item.value=value; finish_item(item);
  endtask
endclass
class composite_sequence extends uvm_sequence #(composite_item);
  \`uvm_object_utils(composite_sequence)
  function new(string name="composite_sequence"); super.new(name); endfunction
  task body();
    simple_sequence child;
    for (int i=0; i<3; i++) begin
      child=simple_sequence::type_id::create($sformatf("child_%0d",i));
      child.value=(i==0) ? 1 : 2;
      child.start(m_sequencer, this);
    end
  endtask
endclass
class composite_driver extends uvm_driver #(composite_item);
  \`uvm_component_utils(composite_driver)
  int values[$];
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); values.push_back(req.value); seq_item_port.item_done();
    end
  endtask
endclass
class composite_test extends uvm_test;
  \`uvm_component_utils(composite_test)
  uvm_sequencer #(composite_item) sequencer;
  composite_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer=uvm_sequencer#(composite_item)::type_id::create("sequencer", this);
    driver=composite_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    composite_sequence seq=composite_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sequencer);
    if (driver.values.size()!=3 || driver.values[0]!=1 ||
        driver.values[1]!=2 || driver.values[2]!=2)
      \`uvm_fatal("COMPOSITE", "Child sequence order mismatch")
    \`uvm_info("LAB", "PASS: init then two burst child sequences", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-composition']),
  'uvm-cv-53': entry('獨立主範例：UVM 類別庫安裝與 Factory 探測', 'tb_uvm_install', 'install_test',
    '情境：單檔只需 UVM 套件與 macros；test 由 factory 建立物件並檢查型別和 instance ID，證明編譯與連結可用。',
    `class install_probe extends uvm_object;
  \`uvm_object_utils(install_probe)
  function new(string name="install_probe"); super.new(name); endfunction
endclass
class install_test extends uvm_test;
  \`uvm_component_utils(install_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    install_probe first=install_probe::type_id::create("first");
    install_probe second=install_probe::type_id::create("second");
    phase.raise_objection(this);
    if (first==null || second==null || first.get_inst_id()==second.get_inst_id() ||
        first.get_type_name()!="install_probe")
      \`uvm_fatal("INSTALL", "UVM factory or object library unavailable")
    \`uvm_info("LAB", "PASS: UVM package, macros and factory loaded", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-installation', 'factory-probe']),
  'uvm-cv-54': (() => {
    const lab=entry('獨立主範例：兩種 Hello UVM Test', 'tb_uvm_hello', 'hello_base_test',
      '情境：base 與 extended test 各自檢查頂層實例名稱；用 +UVM_TESTNAME=hello_extended_test 可切換執行。',
      `class hello_base_test extends uvm_test;
  \`uvm_component_utils(hello_base_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (get_full_name()!="uvm_test_top") \`uvm_fatal("HELLO", "Wrong test instance")
    \`uvm_info("LAB", "PASS: hello base test", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass
class hello_extended_test extends hello_base_test;
  \`uvm_component_utils(hello_extended_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    super.run_phase(phase);
    if (get_type_name()!="hello_extended_test")
      \`uvm_fatal("HELLO", "Command-line test selection failed")
    \`uvm_info("LAB", "PASS: hello extended test", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-test-selection']);
    lab.runArgs=['+UVM_TESTNAME=hello_extended_test'];
    lab.content+=' 加入 +UVM_TESTNAME=hello_extended_test 可執行延伸測試；不加則執行基底測試。';
    return lab;
  })(),
  'uvm-cv-55': entry('獨立主範例：Object 與 Component 繼承差異', 'tb_uvm_class_tree', 'class_tree_test',
    '情境：factory 建立無 parent 的交易物件，以及有階層 parent 的環境元件；test 檢查完整路徑與型別。',
    `class tree_item extends uvm_sequence_item;
  \`uvm_object_utils(tree_item)
  function new(string name="tree_item"); super.new(name); endfunction
endclass
class tree_leaf extends uvm_component;
  \`uvm_component_utils(tree_leaf)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class class_tree_test extends uvm_test;
  \`uvm_component_utils(class_tree_test)
  tree_leaf leaf;
  tree_item item;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    leaf=tree_leaf::type_id::create("leaf", this);
    item=tree_item::type_id::create("item");
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (leaf.get_parent()!=this || leaf.get_full_name()!="uvm_test_top.leaf" ||
        item.get_name()!="item" || item.get_type_name()!="tree_item")
      \`uvm_fatal("CLASS", "Object/component relationship mismatch")
    \`uvm_info("LAB", "PASS: object and component factory lifecycles", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-class-library']),
  'uvm-cv-56': (() => {
    const lab=entry('獨立主範例：小型 DUT 的端到端 UVM 平台', 'tb_uvm_first', 'first_test',
      '情境：sequence 送出 42，driver 經 virtual interface 驅動單一暫存器 DUT，monitor 廣播觀察值，subscriber 與 test 自檢。',
      `interface tiny_if(input bit clk);
  logic rst_n, valid;
  logic [7:0] wdata, rdata;
  logic ready;
endinterface
module tiny_dut(tiny_if bus);
  logic [7:0] storage;
  always @(posedge bus.clk) begin
    if (!bus.rst_n) storage <= 0;
    else if (bus.valid) storage <= bus.wdata;
  end
  assign bus.rdata=storage;
  assign bus.ready=bus.valid;
endmodule
class first_item extends uvm_sequence_item;
  \`uvm_object_utils(first_item)
  bit [7:0] value;
  function new(string name="first_item"); super.new(name); endfunction
endclass
class first_sequence extends uvm_sequence #(first_item);
  \`uvm_object_utils(first_sequence)
  function new(string name="first_sequence"); super.new(name); endfunction
  task body();
    first_item item=first_item::type_id::create("item");
    start_item(item); item.value=42; finish_item(item);
  endtask
endclass
class first_driver extends uvm_driver #(first_item);
  \`uvm_component_utils(first_driver)
  virtual tiny_if bus_vif;
  function new(string inst = "first_driver", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    if (!uvm_config_db#(virtual tiny_if)::get(this, "", "vif", bus_vif))
      \`uvm_fatal("TINY_VIF", "Driver virtual interface handle not configured")
  endfunction
  task run_phase(uvm_phase ph);
    forever begin
      seq_item_port.get_next_item(req);
      @(negedge bus_vif.clk); bus_vif.valid <= 1'b1; bus_vif.wdata <= req.value;
      @(posedge bus_vif.clk);
      @(negedge bus_vif.clk); bus_vif.valid <= 1'b0;
      seq_item_port.item_done();
    end
  endtask
endclass
class first_monitor extends uvm_monitor;
  \`uvm_component_utils(first_monitor)
  virtual tiny_if bus_vif;
  uvm_analysis_port #(first_item) obs_port;
  function new(string inst = "first_monitor", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    obs_port = new("obs_port", this);
    if (!uvm_config_db#(virtual tiny_if)::get(this, "", "vif", bus_vif))
      \`uvm_fatal("TINY_VIF", "Monitor virtual interface handle not configured")
  endfunction
  task run_phase(uvm_phase ph);
    first_item sampled;
    forever begin
      @(posedge bus_vif.clk);
      if (bus_vif.rst_n && bus_vif.valid && bus_vif.ready) begin
        sampled = first_item::type_id::create("sampled");
        sampled.value = bus_vif.wdata;
        obs_port.write(sampled);
      end
    end
  endtask
endclass
class first_subscriber extends uvm_subscriber #(first_item);
  \`uvm_component_utils(first_subscriber)
  int count;
  bit [7:0] last;
  function new(string inst = "first_subscriber", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void write(first_item t); count++; last = t.value; endfunction
endclass
class first_test extends uvm_test;
  \`uvm_component_utils(first_test)
  uvm_sequencer #(first_item) sequencer;
  first_driver driver;
  first_monitor monitor;
  first_subscriber subscriber;
  function new(string inst = "first_test", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    sequencer = uvm_sequencer#(first_item)::type_id::create("sequencer", this);
    driver = first_driver::type_id::create("driver", this);
    monitor = first_monitor::type_id::create("monitor", this);
    subscriber = first_subscriber::type_id::create("subscriber", this);
  endfunction
  function void connect_phase(uvm_phase ph);
    driver.seq_item_port.connect(sequencer.seq_item_export);
    monitor.obs_port.connect(subscriber.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    first_sequence seq=first_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sequencer);
    if (subscriber.count!=1 || subscriber.last!=42 || tb_uvm_first.dut.storage!=42)
      \`uvm_fatal("E2E", "DUT, monitor or subscriber mismatch")
    \`uvm_info("LAB", "PASS: sequence to DUT to monitor", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['virtual-interface', 'uvm-driver', 'uvm-monitor', 'dut']);
    lab.code=lab.code.replace('module tb_uvm_first;\n',
      'module tb_uvm_first;\n  bit clk=0;\n  always #5 clk=~clk;\n  tiny_if bus(clk);\n  tiny_dut dut(bus);\n  initial begin bus.rst_n=0; bus.valid=0; bus.wdata=0; #2; bus.rst_n=1; end\n');
    lab.code=lab.code.replace('initial begin run_test("first_test");',
      'initial begin uvm_config_db#(virtual tiny_if)::set(null,"uvm_test_top.*","vif",bus); run_test("first_test");');
    return lab;
  })(),
  'uvm-cv-57': entry('獨立主範例：Object Copy、Clone 與實例 ID', 'tb_uvm_object', 'object_test',
    '情境：copy 使用既有目標，clone 建立新物件；test 核對資料一致而句柄與 instance ID 各異。',
    `class tracked_item extends uvm_object;
  int value;
  \`uvm_object_utils_begin(tracked_item)
    \`uvm_field_int(value,UVM_DEFAULT)
  \`uvm_object_utils_end
  function new(string name="tracked_item"); super.new(name); endfunction
endclass
class object_test extends uvm_test;
  \`uvm_component_utils(object_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    tracked_item source=tracked_item::type_id::create("source");
    tracked_item copied=tracked_item::type_id::create("copied");
    tracked_item cloned;
    phase.raise_objection(this);
    source.value=37;
    copied.copy(source);
    if (!$cast(cloned,source.clone())) \`uvm_fatal("CLONE", "Clone type mismatch")
    if (copied.value!=37 || cloned.value!=37 || source==copied || source==cloned ||
        source.get_inst_id()==copied.get_inst_id() || source.get_inst_id()==cloned.get_inst_id())
      \`uvm_fatal("OBJECT", "Copy or clone identity mismatch")
    \`uvm_info("LAB", "PASS: copy and clone keep independent identities", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-object', 'copy-clone']),
  'uvm-cv-58': entry('獨立主範例：Transaction 約束與回覆欄位', 'tb_uvm_transaction', 'transaction_test',
    '情境：每次隨機化只產生互斥的讀或寫請求，回覆欄位維持非 rand；test 重複抽樣並核對約束。',
    `class reg_transaction extends uvm_sequence_item;
  \`uvm_object_utils(reg_transaction)
  rand bit wr_en, rd_en;
  rand bit [3:0] addr;
  rand bit [7:0] wdata;
  bit [7:0] rdata;
  bit error;
  constraint c_direction {wr_en ^ rd_en;}
  constraint c_address {addr inside {[0:7]};}
  function new(string name="reg_transaction"); super.new(name); endfunction
  function string convert2string();
    return $sformatf("wr=%0b rd=%0b addr=%0h wdata=%0h",wr_en,rd_en,addr,wdata);
  endfunction
endclass
class transaction_test extends uvm_test;
  \`uvm_component_utils(transaction_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    reg_transaction item=reg_transaction::type_id::create("item");
    phase.raise_objection(this);
    repeat (8) begin
      if (!item.randomize()) \`uvm_fatal("RANDOM", "Transaction solve failed")
      if (!(item.wr_en ^ item.rd_en) || item.addr>7 || item.rdata!=0 || item.error!=0)
        \`uvm_fatal("TRANSACTION", "Request/response fields violated contract")
    end
    \`uvm_info("LAB", "PASS: eight legal transactions", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-sequence-item', 'constraints']),
  'uvm-cv-59': entry('獨立主範例：Component 階層查詢', 'tb_uvm_component', 'component_test',
    '情境：test 建立兩個子元件，使用 get_child、get_num_children 與階層路徑確認樹結構。',
    `class named_worker extends uvm_component;
  \`uvm_component_utils(named_worker)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class component_test extends uvm_test;
  \`uvm_component_utils(component_test)
  named_worker left, right;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left=named_worker::type_id::create("left",this);
    right=named_worker::type_id::create("right",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (get_num_children()!=2 || get_child("left")!=left || get_child("right")!=right ||
        left.get_full_name()!="uvm_test_top.left" || right.get_parent()!=this)
      \`uvm_fatal("TREE", "Component hierarchy query failed")
    \`uvm_info("LAB", "PASS: two named component children", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-component', 'hierarchy-query']),
  'uvm-cv-60': entry('獨立主範例：Driver 重置中斷後恢復', 'tb_uvm_reset_driver', 'reset_driver_test',
    '情境：第一筆 item 驅動途中收到非同步 reset event 而中止，仍回覆 item_done；第二筆無重置則正常完成。',
    `class reset_item extends uvm_sequence_item;
  \`uvm_object_utils(reset_item)
  function new(string name="reset_item"); super.new(name); endfunction
endclass
class reset_sequence extends uvm_sequence #(reset_item);
  \`uvm_object_utils(reset_sequence)
  function new(string name="reset_sequence"); super.new(name); endfunction
  task body();
    reset_item item=reset_item::type_id::create("item");
    start_item(item); finish_item(item);
  endtask
endclass
class reset_driver extends uvm_driver #(reset_item);
  \`uvm_component_utils(reset_driver)
  uvm_event reset_fall;
  int interrupted, completed;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(uvm_event)::get(this,"","reset_fall",reset_fall))
      \`uvm_fatal("RESET", "Reset event missing")
  endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      fork
        begin #5; completed++; end
        begin reset_fall.wait_ptrigger(); interrupted++; end
      join_any
      disable fork;
      seq_item_port.item_done();
    end
  endtask
endclass
class reset_driver_test extends uvm_test;
  \`uvm_component_utils(reset_driver_test)
  uvm_sequencer #(reset_item) sequencer;
  reset_driver driver;
  uvm_event reset_fall;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    reset_fall=new("reset_fall");
    uvm_config_db#(uvm_event)::set(this,"driver","reset_fall",reset_fall);
    sequencer=uvm_sequencer#(reset_item)::type_id::create("sequencer",this);
    driver=reset_driver::type_id::create("driver",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    reset_sequence first=reset_sequence::type_id::create("first");
    reset_sequence second=reset_sequence::type_id::create("second");
    phase.raise_objection(this);
    fork
      first.start(sequencer);
      begin #1; reset_fall.trigger(); end
    join
    reset_fall.reset();
    second.start(sequencer);
    if (driver.interrupted!=1 || driver.completed!=1)
      \`uvm_fatal("RESET", "Driver did not recover after interruption")
    \`uvm_info("LAB", "PASS: interrupted item then completed item", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-driver', 'reset-recovery'])
};
