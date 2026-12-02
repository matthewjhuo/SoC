import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmRalOverviewLabs = {
  'uvm-cv-108': entry('獨立主範例：以名稱映射暫存器位址', 'tb_uvm_ral_overview', 'ral_overview_test',
    '情境：兩個 32-bit 暫存器以物件名稱映射至 0x00 與 0x04，避免測試直接硬編碼位址。',
    `class overview_reg extends uvm_reg;
  \`uvm_object_utils(overview_reg)
  uvm_reg_field value;
  function new(string name="overview_reg"); super.new(name,32,UVM_NO_COVERAGE); endfunction
  function void build();
    value=uvm_reg_field::type_id::create("value");
    value.configure(this,32,0,"RW",0,0,1,1,0);
  endfunction
endclass
class overview_block extends uvm_reg_block;
  \`uvm_object_utils(overview_block)
  overview_reg control,status;
  uvm_reg_map bus_map;
  function new(string name="overview_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    bus_map=create_map("bus_map",'h0,4,UVM_LITTLE_ENDIAN);
    control=overview_reg::type_id::create("control"); control.configure(this); control.build();
    status=overview_reg::type_id::create("status"); status.configure(this); status.build();
    bus_map.add_reg(control,'h0,"RW"); bus_map.add_reg(status,'h4,"RW");
    lock_model();
  endfunction
endclass
class ral_overview_test extends uvm_test;
  \`uvm_component_utils(ral_overview_test)
  overview_block model;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); model=overview_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (model.control.get_address(model.bus_map)!='h0 ||
        model.status.get_address(model.bus_map)!='h4 || model.control==model.status)
      \`uvm_fatal("RAL","Named register mapping mismatch")
    \`uvm_info("LAB","PASS: named registers map to distinct addresses",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-register-map']),
  'uvm-cv-109': entry('獨立主範例：Register／Field／Block 類別關係', 'tb_uvm_ral_classes', 'ral_classes_test',
    '情境：16-bit 暫存器含低位控制欄與高位狀態欄，block 映射後檢查寬度、存取權與父子關係。',
    `class class_demo_reg extends uvm_reg;
  \`uvm_object_utils(class_demo_reg)
  uvm_reg_field enable,status;
  function new(string name="class_demo_reg"); super.new(name,16,UVM_NO_COVERAGE); endfunction
  function void build();
    enable=uvm_reg_field::type_id::create("enable");
    status=uvm_reg_field::type_id::create("status");
    enable.configure(this,1,0,"RW",0,0,1,1,0);
    status.configure(this,8,8,"RO",0,0,1,0,0);
  endfunction
endclass
class class_demo_block extends uvm_reg_block;
  \`uvm_object_utils(class_demo_block)
  class_demo_reg ctrl;
  uvm_reg_map map0;
  function new(string name="class_demo_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    map0=create_map("map0",0,2,UVM_LITTLE_ENDIAN);
    ctrl=class_demo_reg::type_id::create("ctrl"); ctrl.configure(this); ctrl.build();
    map0.add_reg(ctrl,'h10,"RW"); lock_model();
  endfunction
endclass
class ral_classes_test extends uvm_test;
  \`uvm_component_utils(ral_classes_test)
  class_demo_block model;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); model=class_demo_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (model.ctrl.get_parent()!=model || model.ctrl.enable.get_parent()!=model.ctrl ||
        model.ctrl.get_n_bits()!=16 || model.ctrl.status.get_lsb_pos()!=8 ||
        model.ctrl.status.get_access()!="RO" || model.ctrl.get_address(model.map0)!='h10)
      \`uvm_fatal("RAL","Register family hierarchy or field layout mismatch")
    \`uvm_info("LAB","PASS: field, register, block and map relationships",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-class-family']),
  'uvm-cv-110': entry('獨立主範例：可複用 Register Environment', 'tb_uvm_register_env', 'register_env_test',
    '情境：reg_env 集中建立 RAL model、adapter、predictor 與 sequencer，connect_phase 綁定 map。',
    `class env_bus_item extends uvm_sequence_item;
  \`uvm_object_utils(env_bus_item)
  bit write_op; bit [31:0] addr,data;
  function new(string name="env_bus_item"); super.new(name); endfunction
endclass
class env_register extends uvm_reg;
  \`uvm_object_utils(env_register)
  uvm_reg_field field0;
  function new(string name="env_register"); super.new(name,32,UVM_NO_COVERAGE); endfunction
  function void build();
    field0=uvm_reg_field::type_id::create("field0");
    field0.configure(this,32,0,"RW",0,0,1,1,0);
  endfunction
endclass
class env_reg_block extends uvm_reg_block;
  \`uvm_object_utils(env_reg_block)
  env_register control;
  uvm_reg_map bus_map;
  function new(string name="env_reg_block"); super.new(name,UVM_NO_COVERAGE); endfunction
  function void build();
    bus_map=create_map("bus_map",0,4,UVM_LITTLE_ENDIAN);
    control=env_register::type_id::create("control"); control.configure(this); control.build();
    bus_map.add_reg(control,'h20,"RW"); lock_model();
  endfunction
endclass
class env_adapter extends uvm_reg_adapter;
  \`uvm_object_utils(env_adapter)
  function new(string name="env_adapter"); super.new(name); endfunction
  function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    env_bus_item item=env_bus_item::type_id::create("item");
    item.write_op=(rw.kind==UVM_WRITE); item.addr=rw.addr; item.data=rw.data;
    return item;
  endfunction
  function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    env_bus_item item;
    if (!$cast(item,bus_item)) \`uvm_fatal("ADAPTER","Wrong bus type")
    rw.kind=item.write_op?UVM_WRITE:UVM_READ;
    rw.addr=item.addr; rw.data=item.data; rw.n_bits=32; rw.status=UVM_IS_OK;
  endfunction
endclass
class reusable_reg_env extends uvm_env;
  \`uvm_component_utils(reusable_reg_env)
  env_reg_block model;
  env_adapter adapter;
  uvm_reg_predictor #(env_bus_item) predictor;
  uvm_sequencer #(env_bus_item) sequencer;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=env_reg_block::type_id::create("model"); model.build();
    adapter=env_adapter::type_id::create("adapter");
    predictor=uvm_reg_predictor#(env_bus_item)::type_id::create("predictor",this);
    sequencer=uvm_sequencer#(env_bus_item)::type_id::create("sequencer",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    model.bus_map.set_sequencer(sequencer,adapter);
    predictor.map=model.bus_map; predictor.adapter=adapter;
  endfunction
endclass
class register_env_test extends uvm_test;
  \`uvm_component_utils(register_env_test)
  reusable_reg_env env;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); env=reusable_reg_env::type_id::create("env",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (env.model.bus_map.get_sequencer()!=env.sequencer ||
        env.model.bus_map.get_adapter()!=env.adapter ||
        env.predictor.map!=env.model.bus_map || env.predictor.adapter!=env.adapter)
      \`uvm_fatal("RALENV","Register environment wiring mismatch")
    \`uvm_info("LAB","PASS: register environment wired map, adapter, predictor",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-environment'])
};
