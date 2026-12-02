import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmFinalLabs = {
  'uvm-cv-111': entry('獨立主範例：Monitor 對接 RAL Predictor', 'tb_uvm_predictor_wiring', 'predictor_wiring_test',
    '情境：建立 map、adapter 與 predictor，將 monitor 的 analysis port 接到 predictor，送出寫入後檢查 mirror。',
    `class predict_bus_item extends uvm_sequence_item;
  \`uvm_object_utils(predict_bus_item)
  bit [31:0] addr,data;
  function new(string name="predict_bus_item"); super.new(name); endfunction
endclass
class predict_reg extends uvm_reg;
  \`uvm_object_utils(predict_reg)
  uvm_reg_field field0;
  function new(string name="predict_reg"); super.new(name,32,UVM_NO_COVERAGE); endfunction
  function void build();
    field0=uvm_reg_field::type_id::create("field0"); field0.configure(this,32,0,"RW",0,0,1,1,0);
  endfunction
endclass
class predict_block extends uvm_reg_block;
  \`uvm_object_utils(predict_block)
  predict_reg data_reg;
  uvm_reg_map map0;
  function new(string name="predict_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    map0=create_map("map0",0,4,UVM_LITTLE_ENDIAN);
    data_reg=predict_reg::type_id::create("data_reg"); data_reg.configure(this); data_reg.build();
    map0.add_reg(data_reg,'h10,"RW"); lock_model();
  endfunction
endclass
class predict_adapter extends uvm_reg_adapter;
  \`uvm_object_utils(predict_adapter)
  function new(string name="predict_adapter"); super.new(name); endfunction
  function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    predict_bus_item item=predict_bus_item::type_id::create("item");
    item.addr=rw.addr; item.data=rw.data; return item;
  endfunction
  function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    predict_bus_item item;
    if (!$cast(item,bus_item)) \`uvm_fatal("PREDICT","Bad bus item")
    rw.kind=UVM_WRITE; rw.addr=item.addr; rw.data=item.data;
    rw.n_bits=32; rw.status=UVM_IS_OK;
  endfunction
endclass
class predict_monitor extends uvm_monitor;
  \`uvm_component_utils(predict_monitor)
  uvm_analysis_port #(predict_bus_item) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); ap=new("ap",this); endfunction
endclass
class predictor_wiring_test extends uvm_test;
  \`uvm_component_utils(predictor_wiring_test)
  predict_block model;
  predict_adapter adapter;
  predict_monitor monitor;
  uvm_reg_predictor #(predict_bus_item) predictor;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=predict_block::type_id::create("model"); model.build();
    adapter=predict_adapter::type_id::create("adapter");
    monitor=predict_monitor::type_id::create("monitor",this);
    predictor=uvm_reg_predictor#(predict_bus_item)::type_id::create("predictor",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    predictor.map=model.map0; predictor.adapter=adapter;
    monitor.ap.connect(predictor.bus_in);
  endfunction
  task run_phase(uvm_phase phase);
    predict_bus_item item=predict_bus_item::type_id::create("item");
    phase.raise_objection(this);
    item.addr='h10; item.data='h5A;
    monitor.ap.write(item);
    if (model.data_reg.get_mirrored_value()!='h5A)
      \`uvm_fatal("PREDICT","Observed bus write did not update mirror")
    \`uvm_info("LAB","PASS: monitor-to-predictor-to-RAL mirror",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-predictor-wiring']),
  'uvm-cv-112': entry('獨立主範例：RAL HDL Backdoor 路徑', 'tb_uvm_ral_backdoor', 'ral_backdoor_test',
    '情境：RAL 暫存器透過 HDL 路徑讀寫 DUT 內部 8-bit storage，驗證 backdoor 寫入與讀回。',
    `module backdoor_dut;
  logic [7:0] storage=0;
endmodule
class backdoor_reg extends uvm_reg;
  \`uvm_object_utils(backdoor_reg)
  uvm_reg_field value;
  function new(string name="backdoor_reg"); super.new(name,8,UVM_NO_COVERAGE); endfunction
  function void build();
    value=uvm_reg_field::type_id::create("value");
    value.configure(this,8,0,"RW",0,0,1,1,0);
    add_hdl_path_slice("storage",-1,-1);
  endfunction
endclass
class backdoor_block extends uvm_reg_block;
  \`uvm_object_utils(backdoor_block)
  backdoor_reg reg0;
  uvm_reg_map map0;
  function new(string name="backdoor_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    set_hdl_path_root("tb_uvm_ral_backdoor.dut");
    map0=create_map("map0",0,1,UVM_LITTLE_ENDIAN);
    reg0=backdoor_reg::type_id::create("reg0"); reg0.configure(this); reg0.build();
    map0.add_reg(reg0,0,"RW"); lock_model();
  endfunction
endclass
class ral_backdoor_test extends uvm_test;
  \`uvm_component_utils(ral_backdoor_test)
  backdoor_block model;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); model=backdoor_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    uvm_status_e status;
    uvm_reg_data_t value;
    phase.raise_objection(this);
    if (!model.reg0.has_hdl_path()) \`uvm_fatal("BD","Register path absent")
    model.reg0.write(status,8'hA5,UVM_BACKDOOR);
    if (status!=UVM_IS_OK) \`uvm_fatal("BD","Backdoor write failed")
    model.reg0.read(status,value,UVM_BACKDOOR);
    if (status!=UVM_IS_OK || value[7:0]!=8'hA5)
      \`uvm_fatal("BD","Backdoor round trip mismatch")
    \`uvm_info("LAB","PASS: RAL backdoor writes and reads RTL storage",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-backdoor','DPI-VPI']),
  'uvm-cv-113': entry('獨立主範例：APB 寄存器與 RAL 對照', 'tb_uvm_apb_reg_model', 'apb_reg_model_test',
    '情境：簡化 APB DUT 寫入控制暫存器後讀回，RAL model 同步預測並核對 mirror。',
    `interface simple_apb_if(input logic clk);
  logic psel=0, penable=0, pwrite=0;
  logic [7:0] paddr=0;
  logic [31:0] pwdata=0, prdata;
endinterface
module apb_reg_dut(simple_apb_if bus);
  logic [31:0] control=0;
  always @(posedge bus.clk)
    if (bus.psel && bus.penable && bus.pwrite && bus.paddr==8'h04)
      control <= bus.pwdata;
  assign bus.prdata=(bus.psel && !bus.pwrite && bus.paddr==8'h04)?control:0;
endmodule
class apb_control_reg extends uvm_reg;
  \`uvm_object_utils(apb_control_reg)
  uvm_reg_field value;
  function new(string name="apb_control_reg"); super.new(name,32,UVM_NO_COVERAGE); endfunction
  function void build();
    value=uvm_reg_field::type_id::create("value"); value.configure(this,32,0,"RW",0,0,1,1,0);
  endfunction
endclass
class apb_control_block extends uvm_reg_block;
  \`uvm_object_utils(apb_control_block)
  apb_control_reg control;
  uvm_reg_map map0;
  function new(string name="apb_control_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    map0=create_map("map0",0,4,UVM_LITTLE_ENDIAN);
    control=apb_control_reg::type_id::create("control"); control.configure(this); control.build();
    map0.add_reg(control,'h04,"RW"); lock_model();
  endfunction
endclass
class apb_reg_model_test extends uvm_test;
  \`uvm_component_utils(apb_reg_model_test)
  virtual simple_apb_if apb_vif;
  apb_control_block reg_blk;
  function new(string inst = "apb_reg_model_test", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    reg_blk = apb_control_block::type_id::create("reg_blk");
    reg_blk.build();
    if (!uvm_config_db#(virtual simple_apb_if)::get(this, "", "vif", apb_vif))
      \`uvm_fatal("APB_RAL", "APB virtual interface handle not configured")
  endfunction
  task run_phase(uvm_phase ph);
    logic [31:0] readback_word;
    ph.raise_objection(this);
    @(negedge apb_vif.clk);
    apb_vif.psel = 1'b1; apb_vif.penable = 1'b1; apb_vif.pwrite = 1'b1;
    apb_vif.paddr = 8'h04; apb_vif.pwdata = 32'h0000_CAFE;
    @(posedge apb_vif.clk); #1;
    reg_blk.control.predict(32'h0000_CAFE);
    @(negedge apb_vif.clk); apb_vif.pwrite = 1'b0;
    #1; readback_word = apb_vif.prdata;
    if (readback_word !== 32'h0000_CAFE || reg_blk.control.get_mirrored_value() !== readback_word)
      \`uvm_fatal("APB_RAL", "DUT readback value and RAL mirrored register diverged")
    \`uvm_info("LAB", "PASS: APB register readback equals RAL mirror", UVM_LOW)
    apb_vif.psel = 1'b0; apb_vif.penable = 1'b0;
    ph.drop_objection(this);
  endtask
endclass`, ['apb-rtl','ral-mirror']),
  'uvm-cv-114': entry('獨立主範例：get_next_item 與 item_done 配對', 'tb_uvm_pull_handshake', 'pull_handshake_test',
    '情境：sequence 送兩筆交易，driver 每次取得 item 後都完成 item_done；檢查次數與總和。',
    `class pull_item extends uvm_sequence_item;
  \`uvm_object_utils(pull_item)
  int value;
  function new(string name="pull_item"); super.new(name); endfunction
endclass
class pull_sequence extends uvm_sequence #(pull_item);
  \`uvm_object_utils(pull_sequence)
  function new(string name="pull_sequence"); super.new(name); endfunction
  task body();
    pull_item item;
    for (int i=1;i<=2;i++) begin
      item=pull_item::type_id::create($sformatf("item%0d",i));
      start_item(item); item.value=i; finish_item(item);
    end
  endtask
endclass
class pull_driver extends uvm_driver #(pull_item);
  \`uvm_component_utils(pull_driver)
  int count=0,sum=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      count++; sum+=req.value;
      seq_item_port.item_done();
    end
  endtask
endclass
class pull_handshake_test extends uvm_test;
  \`uvm_component_utils(pull_handshake_test)
  uvm_sequencer #(pull_item) sqr;
  pull_driver driver;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sqr=uvm_sequencer#(pull_item)::type_id::create("sqr",this);
    driver=pull_driver::type_id::create("driver",this);
  endfunction
  function void connect_phase(uvm_phase phase); driver.seq_item_port.connect(sqr.seq_item_export); endfunction
  task run_phase(uvm_phase phase);
    pull_sequence seq=pull_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sqr);
    if (driver.count!=2 || driver.sum!=3) \`uvm_fatal("PULL","Handshake lost an item")
    \`uvm_info("LAB","PASS: two get_next_item/item_done pairs",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['get-next-item']),
  'uvm-cv-115': entry('獨立主範例：Transaction 深拷貝與比較', 'tb_uvm_transaction_object', 'transaction_object_test',
    '情境：交易含控制欄與動態載荷；copy 後修改來源，目的交易資料不應變化。',
    `class reusable_tx extends uvm_sequence_item;
  \`uvm_object_utils(reusable_tx)
  bit write_op;
  bit [31:0] address;
  byte unsigned payload[];
  function new(string name="reusable_tx"); super.new(name); endfunction
  function void do_copy(uvm_object rhs);
    reusable_tx src;
    if (!$cast(src,rhs)) \`uvm_fatal("COPY","Wrong transaction type")
    super.do_copy(rhs);
    write_op=src.write_op; address=src.address;
    payload=new[src.payload.size()];
    foreach(payload[i]) payload[i]=src.payload[i];
  endfunction
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    reusable_tx other;
    if (!$cast(other,rhs)) return 0;
    if (!super.do_compare(rhs,comparer) || write_op!=other.write_op ||
        address!=other.address || payload.size()!=other.payload.size()) return 0;
    foreach(payload[i]) if (payload[i]!=other.payload[i]) return 0;
    return 1;
  endfunction
endclass
class transaction_object_test extends uvm_test;
  \`uvm_component_utils(transaction_object_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    reusable_tx src=reusable_tx::type_id::create("src");
    reusable_tx dst=reusable_tx::type_id::create("dst");
    phase.raise_objection(this);
    src.write_op=1; src.address='h1000; src.payload=new[2];
    src.payload[0]=8'h12; src.payload[1]=8'h34;
    dst.copy(src);
    if (!dst.compare(src)) \`uvm_fatal("TX","Copy and compare mismatch")
    src.payload[0]=8'hFF;
    if (dst.payload[0]!=8'h12 || dst.compare(src))
      \`uvm_fatal("TX","Copy was aliased or compare ignored payload")
    \`uvm_info("LAB","PASS: transaction copy isolates dynamic payload",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['transaction-copy-compare']),
  'uvm-cv-116': entry('獨立主範例：Driver get／put 回應', 'tb_uvm_get_put_response', 'get_put_response_test',
    '情境：driver 用 get 取 request，計算後用 put 回 response；sequence 以 get_response 驗證 ID 與資料。',
    `class response_item extends uvm_sequence_item;
  \`uvm_object_utils(response_item)
  int value;
  function new(string name="response_item"); super.new(name); endfunction
endclass
class response_sequence extends uvm_sequence #(response_item);
  \`uvm_object_utils(response_sequence)
  bit verified=0;
  function new(string name="response_sequence"); super.new(name); endfunction
  task body();
    response_item req=response_item::type_id::create("req");
    response_item rsp;
    start_item(req); req.value=13; finish_item(req);
    get_response(rsp);
    if (rsp==null || rsp.value!=26) \`uvm_fatal("RSP","Driver response mismatch")
    verified=1;
  endtask
endclass
class response_driver extends uvm_driver #(response_item);
  \`uvm_component_utils(response_driver)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    response_item rsp;
    forever begin
      seq_item_port.get(req);
      rsp=response_item::type_id::create("rsp");
      rsp.set_id_info(req); rsp.value=2*req.value;
      seq_item_port.put(rsp);
    end
  endtask
endclass
class get_put_response_test extends uvm_test;
  \`uvm_component_utils(get_put_response_test)
  uvm_sequencer #(response_item) sqr;
  response_driver driver;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sqr=uvm_sequencer#(response_item)::type_id::create("sqr",this);
    driver=response_driver::type_id::create("driver",this);
  endfunction
  function void connect_phase(uvm_phase phase); driver.seq_item_port.connect(sqr.seq_item_export); endfunction
  task run_phase(uvm_phase phase);
    response_sequence seq=response_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sqr);
    if (!seq.verified) \`uvm_fatal("RSP","Sequence did not receive response")
    \`uvm_info("LAB","PASS: get/put response path",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequencer-get-put']),
  'uvm-cv-117': entry('獨立主範例：HDL 節點讀取、Deposit 與 Force', 'tb_uvm_hdl_routines', 'hdl_routines_test',
    '情境：直接用 UVM HDL API 存取 DUT 內部節點，檢查路徑、deposit、force、release 的狀態。',
    `module hdl_probe_dut;
  logic [7:0] storage=8'h11;
endmodule
class hdl_routines_test extends uvm_test;
  \`uvm_component_utils(hdl_routines_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    uvm_hdl_data_t value;
    string path="tb_uvm_hdl_routines.dut.storage";
    phase.raise_objection(this);
    if (!uvm_hdl_check_path(path) || !uvm_hdl_deposit(path,8'h22) ||
        !uvm_hdl_read(path,value) || value[7:0]!=8'h22)
      \`uvm_fatal("HDL","Deposit/read failed")
    if (!uvm_hdl_force(path,8'hA5) || !uvm_hdl_read(path,value) || value[7:0]!=8'hA5)
      \`uvm_fatal("HDL","Force/read failed")
    if (!uvm_hdl_release(path)) \`uvm_fatal("HDL","Release failed")
    \`uvm_info("LAB","PASS: HDL check, deposit, read, force and release",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['DPI-VPI','hdl-access'])
};

uvmFinalLabs['uvm-cv-112'].code = uvmFinalLabs['uvm-cv-112'].code.replace(
  'module tb_uvm_ral_backdoor;', 'module tb_uvm_ral_backdoor; backdoor_dut dut();'
);
uvmFinalLabs['uvm-cv-113'].code = uvmFinalLabs['uvm-cv-113'].code.replace(
  'module tb_uvm_apb_reg_model;',
  'module tb_uvm_apb_reg_model; logic clk=0; always #5 clk=~clk; simple_apb_if bus(clk); apb_reg_dut dut(bus); initial uvm_config_db#(virtual simple_apb_if)::set(null,"uvm_test_top","vif",bus);'
);
uvmFinalLabs['uvm-cv-117'].code = uvmFinalLabs['uvm-cv-117'].code.replace(
  'module tb_uvm_hdl_routines;', 'module tb_uvm_hdl_routines; hdl_probe_dut dut();'
);
