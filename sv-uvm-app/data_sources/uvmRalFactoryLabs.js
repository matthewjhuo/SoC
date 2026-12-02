import { uvmEntry as entry } from './uvmBasicsLabs.js';

const registerModel = (regName = 'demo_register', blockName = 'demo_block') => `class ${regName} extends uvm_reg;
  \`uvm_object_utils(${regName})
  uvm_reg_field data;
  function new(string name="${regName}"); super.new(name, 32, UVM_NO_COVERAGE); endfunction
  function void build();
    data = uvm_reg_field::type_id::create("data");
    data.configure(this, 32, 0, "RW", 0, 0, 1, 1, 0);
  endfunction
endclass
class ${blockName} extends uvm_reg_block;
  \`uvm_object_utils(${blockName})
  ${regName} reg0;
  uvm_reg_map map0;
  function new(string name="${blockName}"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    map0 = create_map("map0", 0, 4, UVM_LITTLE_ENDIAN);
    reg0 = ${regName}::type_id::create("reg0");
    reg0.configure(this); reg0.build();
    map0.add_reg(reg0, 'h20, "RW");
    lock_model();
  endfunction
endclass`;

export const uvmRalFactoryLabs = {
  'uvm-ch31': entry('獨立主範例：RAL Adapter 雙向轉換', 'tb_uvm_adapter', 'adapter_test',
    '情境：reg2bus 將暫存器寫入轉成 bus item，bus2reg 再還原並映射回覆狀態；test 核對位址、資料及方向。',
    `class adapter_bus_item extends uvm_sequence_item;
  \`uvm_object_utils(adapter_bus_item)
  bit write_op;
  bit [31:0] address, value;
  bit error;
  function new(string name="adapter_bus_item"); super.new(name); endfunction
endclass
class simple_adapter extends uvm_reg_adapter;
  \`uvm_object_utils(simple_adapter)
  function new(string name="simple_adapter");
    super.new(name); provides_responses=0; supports_byte_enable=0;
  endfunction
  function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    adapter_bus_item item = adapter_bus_item::type_id::create("item");
    item.write_op = (rw.kind == UVM_WRITE);
    item.address = rw.addr; item.value = rw.data;
    return item;
  endfunction
  function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    adapter_bus_item item;
    if (!$cast(item, bus_item)) \`uvm_fatal("ADAPTER", "Wrong bus item type")
    rw.kind = item.write_op ? UVM_WRITE : UVM_READ;
    rw.addr = item.address; rw.data = item.value; rw.n_bits = 32;
    rw.status = item.error ? UVM_NOT_OK : UVM_IS_OK;
  endfunction
endclass
class adapter_test extends uvm_test;
  \`uvm_component_utils(adapter_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    simple_adapter adapter = simple_adapter::type_id::create("adapter");
    uvm_reg_bus_op input_op, output_op;
    uvm_sequence_item generic_item;
    adapter_bus_item bus_item;
    phase.raise_objection(this);
    input_op.kind=UVM_WRITE; input_op.addr='h20; input_op.data='h5a; input_op.n_bits=32;
    generic_item = adapter.reg2bus(input_op);
    if (!$cast(bus_item, generic_item)) \`uvm_fatal("ADAPTER", "reg2bus type mismatch")
    if (!bus_item.write_op || bus_item.address!='h20 || bus_item.value!='h5a)
      \`uvm_fatal("ADAPTER", "reg2bus values mismatch")
    adapter.bus2reg(bus_item, output_op);
    if (output_op.kind!=UVM_WRITE || output_op.addr!='h20 ||
        output_op.data!='h5a || output_op.status!=UVM_IS_OK)
      \`uvm_fatal("ADAPTER", "bus2reg values mismatch")
    \`uvm_info("LAB", "PASS: RAL adapter round-trip", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-adapter']),
  'uvm-ch32': entry('獨立主範例：Explicit Predictor 更新 Mirror', 'tb_uvm_predictor', 'predictor_test',
    '情境：analysis port 廣播一筆觀察到的 bus write；predictor 經 adapter 查表並更新 RAL mirror，且停用 auto prediction。',
    `${registerModel('predict_register', 'predict_block')}
class predict_bus_item extends uvm_sequence_item;
  \`uvm_object_utils(predict_bus_item)
  bit write_op;
  bit [31:0] address, value;
  function new(string name="predict_bus_item"); super.new(name); endfunction
endclass
class predict_adapter extends uvm_reg_adapter;
  \`uvm_object_utils(predict_adapter)
  function new(string name="predict_adapter"); super.new(name); endfunction
  function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    predict_bus_item item = predict_bus_item::type_id::create("item");
    item.write_op=(rw.kind==UVM_WRITE); item.address=rw.addr; item.value=rw.data;
    return item;
  endfunction
  function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    predict_bus_item item;
    if (!$cast(item, bus_item)) \`uvm_fatal("PREDICT", "Wrong item type")
    rw.kind=item.write_op ? UVM_WRITE : UVM_READ;
    rw.addr=item.address; rw.data=item.value; rw.n_bits=32; rw.status=UVM_IS_OK;
  endfunction
endclass
class predictor_test extends uvm_test;
  \`uvm_component_utils(predictor_test)
  predict_block model;
  predict_adapter adapter;
  uvm_reg_predictor #(predict_bus_item) predictor;
  uvm_analysis_port #(predict_bus_item) observed;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=predict_block::type_id::create("model"); model.build();
    adapter=predict_adapter::type_id::create("adapter");
    predictor=uvm_reg_predictor#(predict_bus_item)::type_id::create("predictor", this);
    observed=new("observed", this);
    model.map0.set_auto_predict(0);
    predictor.map=model.map0; predictor.adapter=adapter;
  endfunction
  function void connect_phase(uvm_phase phase);
    observed.connect(predictor.bus_in);
  endfunction
  task run_phase(uvm_phase phase);
    predict_bus_item item=predict_bus_item::type_id::create("item");
    phase.raise_objection(this);
    item.write_op=1; item.address='h20; item.value='h5a;
    observed.write(item);
    if (model.reg0.get_mirrored_value()!='h5a)
      \`uvm_fatal("PREDICT", "Observed bus write did not update mirror")
    \`uvm_info("LAB", "PASS: explicit predictor updated mirror", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-explicit-predictor']),
  'uvm-ch33': entry('獨立主範例：自訂 Frontdoor 間接存取', 'tb_uvm_frontdoor', 'frontdoor_test',
    '情境：自訂 frontdoor 把 RAL 的寫入與讀取導向間接儲存區；test 從 frontdoor 寫入後讀回核對。',
    `${registerModel('indirect_register', 'indirect_block')}
class indirect_store;
  static bit [31:0] value;
endclass
class indirect_frontdoor extends uvm_reg_frontdoor;
  \`uvm_object_utils(indirect_frontdoor)
  function new(string name="indirect_frontdoor"); super.new(name); endfunction
  task body();
    if (rw_info.kind == UVM_WRITE)
      indirect_store::value = rw_info.value[0];
    else if (rw_info.kind == UVM_READ)
      rw_info.value[0] = indirect_store::value;
    else \`uvm_fatal("FRONTDOOR", "Unsupported register operation")
    rw_info.status = UVM_IS_OK;
  endtask
endclass
class frontdoor_test extends uvm_test;
  \`uvm_component_utils(frontdoor_test)
  indirect_block model;
  indirect_frontdoor door;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=indirect_block::type_id::create("model"); model.build();
    door=indirect_frontdoor::type_id::create("door");
    model.reg0.set_frontdoor(door, model.map0);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_status_e status;
    uvm_reg_data_t value;
    phase.raise_objection(this);
    model.reg0.write(status, 'h5a, UVM_FRONTDOOR, model.map0);
    if (status!=UVM_IS_OK) \`uvm_fatal("FRONTDOOR", "Write failed")
    model.reg0.read(status, value, UVM_FRONTDOOR, model.map0);
    if (status!=UVM_IS_OK || value!='h5a || indirect_store::value!='h5a)
      \`uvm_fatal("FRONTDOOR", "Indirect readback mismatch")
    \`uvm_info("LAB", "PASS: custom frontdoor readback", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-frontdoor', 'indirect-access']),
  'uvm-ch34': (() => {
    const lab = entry('獨立主範例：RAL Backdoor HDL Path 讀寫', 'tb_uvm_backdoor', 'backdoor_test',
      '情境：測試頂層實例化單一 RTL 暫存器；RAL 設定階層 HDL path 後以 poke/peek 直接寫入與讀回並核對 DUT 值。',
      `module backdoor_dut;
  logic [31:0] value = 0;
endmodule
class backdoor_register extends uvm_reg;
  \`uvm_object_utils(backdoor_register)
  uvm_reg_field data;
  function new(string name="backdoor_register"); super.new(name, 32, UVM_NO_COVERAGE); endfunction
  function void build();
    data=uvm_reg_field::type_id::create("data");
    data.configure(this, 32, 0, "RW", 0, 0, 1, 1, 0);
    add_hdl_path_slice("value", 0, 32);
  endfunction
endclass
class backdoor_block extends uvm_reg_block;
  \`uvm_object_utils(backdoor_block)
  backdoor_register reg0;
  uvm_reg_map map0;
  function new(string name="backdoor_block"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    map0=create_map("map0", 0, 4, UVM_LITTLE_ENDIAN);
    reg0=backdoor_register::type_id::create("reg0");
    reg0.configure(this); reg0.build(); map0.add_reg(reg0, 0, "RW");
    add_hdl_path("tb_uvm_backdoor.dut");
    lock_model();
  endfunction
endclass
class backdoor_test extends uvm_test;
  \`uvm_component_utils(backdoor_test)
  backdoor_block model;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=backdoor_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    uvm_status_e status;
    uvm_reg_data_t value;
    phase.raise_objection(this);
    model.reg0.poke(status, 'h5a);
    if (status!=UVM_IS_OK) \`uvm_fatal("BACKDOOR", "Poke failed")
    model.reg0.peek(status, value);
    if (status!=UVM_IS_OK || value!='h5a || tb_uvm_backdoor.dut.value!='h5a)
      \`uvm_fatal("BACKDOOR", "Peek or DUT value mismatch")
    \`uvm_info("LAB", "PASS: HDL backdoor poke/peek", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-backdoor', 'hdl-path']);
    lab.code = lab.code.replace('module tb_uvm_backdoor;\n', 'module tb_uvm_backdoor;\n  backdoor_dut dut();\n');
    return lab;
  })(),
  'uvm-ch35': entry('獨立主範例：RAL Desired、Mirror 與 Predict', 'tb_uvm_mirror', 'mirror_test',
    '情境：set 只改 desired，predict 同步 desired 與 mirror，reset 再還原兩者；test 逐步核對三種操作。',
    `${registerModel('mirror_register', 'mirror_block')}
class mirror_test extends uvm_test;
  \`uvm_component_utils(mirror_test)
  mirror_block model;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=mirror_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    model.reset();
    model.reg0.set('h5a);
    if (model.reg0.get()!='h5a || model.reg0.get_mirrored_value()!=0 ||
        !model.reg0.needs_update()) \`uvm_fatal("MIRROR", "set changed the mirror")
    if (!model.reg0.predict('h5a)) \`uvm_fatal("MIRROR", "Prediction failed")
    if (model.reg0.get()!='h5a || model.reg0.get_mirrored_value()!='h5a ||
        model.reg0.needs_update()) \`uvm_fatal("MIRROR", "Prediction did not synchronize values")
    model.reset();
    if (model.reg0.get()!=0 || model.reg0.get_mirrored_value()!=0)
      \`uvm_fatal("MIRROR", "Reset did not restore model")
    \`uvm_info("LAB", "PASS: desired, mirror, predict, reset", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-mirror', 'ral-predict']),
  'uvm-ch36': entry('獨立主範例：Built-in Reset 與 Bit-Bash 序列', 'tb_uvm_builtin', 'builtin_test',
    '情境：安全的 RW register 透過自訂 frontdoor 對接簡易儲存模型；執行 hw_reset 與 bit_bash 內建序列，並檢查報告無錯誤。',
    `${registerModel('built_register', 'built_block')}
class built_storage;
  static bit [31:0] value;
endclass
class built_frontdoor extends uvm_reg_frontdoor;
  \`uvm_object_utils(built_frontdoor)
  function new(string name="built_frontdoor"); super.new(name); endfunction
  task body();
    if (rw_info.kind==UVM_WRITE) built_storage::value=rw_info.value[0];
    else if (rw_info.kind==UVM_READ) rw_info.value[0]=built_storage::value;
    else \`uvm_fatal("BUILTIN", "Unexpected access")
    rw_info.status=UVM_IS_OK;
  endtask
endclass
class builtin_test extends uvm_test;
  \`uvm_component_utils(builtin_test)
  built_block model;
  built_frontdoor door;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model=built_block::type_id::create("model"); model.build();
    door=built_frontdoor::type_id::create("door");
    model.reg0.set_frontdoor(door, model.map0);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_reg_hw_reset_seq reset_seq=uvm_reg_hw_reset_seq::type_id::create("reset_seq");
    uvm_reg_bit_bash_seq bit_seq=uvm_reg_bit_bash_seq::type_id::create("bit_seq");
    phase.raise_objection(this);
    built_storage::value=0;
    reset_seq.model=model; reset_seq.start(null);
    bit_seq.model=model; bit_seq.start(null);
    if (uvm_report_server::get_server().get_severity_count(UVM_ERROR)!=0)
      \`uvm_fatal("BUILTIN", "Register built-in sequence reported errors")
    \`uvm_info("LAB", "PASS: hw_reset and bit_bash completed", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-built-in-sequences']),
  'uvm-ch37': entry('獨立主範例：Callback 掛載與解除錯誤注入', 'tb_uvm_callback', 'callback_test',
    '情境：driver 的 hook 透過 callback 將資料最低位反轉；刪除 callback 後相同輸入恢復原值，test 核對兩種狀態。',
    `class inject_callback extends uvm_callback;
  \`uvm_object_utils(inject_callback)
  function new(string name="inject_callback"); super.new(name); endfunction
  virtual function void transform(ref int value); endfunction
endclass
class flip_callback extends inject_callback;
  \`uvm_object_utils(flip_callback)
  function new(string name="flip_callback"); super.new(name); endfunction
  function void transform(ref int value); value ^= 1; endfunction
endclass
class callback_driver extends uvm_component;
  \`uvm_component_utils(callback_driver)
  \`uvm_register_cb(callback_driver, inject_callback)
  int last;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void drive(int input_value);
    int value=input_value;
    \`uvm_do_callbacks(callback_driver, inject_callback, transform(value))
    last=value;
  endfunction
endclass
class callback_test extends uvm_test;
  \`uvm_component_utils(callback_test)
  callback_driver driver;
  flip_callback injected;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    driver=callback_driver::type_id::create("driver", this);
    injected=flip_callback::type_id::create("injected");
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    uvm_callbacks#(callback_driver, inject_callback)::add(driver, injected);
    driver.drive('h54);
    if (driver.last!='h55) \`uvm_fatal("CALLBACK", "Injection did not change data")
    uvm_callbacks#(callback_driver, inject_callback)::delete(driver, injected);
    driver.drive('h54);
    if (driver.last!='h54) \`uvm_fatal("CALLBACK", "Deleted callback still active")
    \`uvm_info("LAB", "PASS: callback injected then detached", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-callbacks']),
  'uvm-ch38': entry('獨立主範例：Type 與 Instance Override 優先權', 'tb_uvm_override', 'override_test',
    '情境：type override 將一般 worker 換成 fast_worker，instance override 將 special 換成 debug_worker；test 檢查兩個實例型別。',
    `class base_worker extends uvm_component;
  \`uvm_component_utils(base_worker)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class fast_worker extends base_worker;
  \`uvm_component_utils(fast_worker)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class debug_worker extends base_worker;
  \`uvm_component_utils(debug_worker)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class override_test extends uvm_test;
  \`uvm_component_utils(override_test)
  base_worker ordinary, special;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    uvm_factory factory=uvm_coreservice_t::get().get_factory();
    super.build_phase(phase);
    factory.set_type_override_by_type(base_worker::get_type(), fast_worker::get_type());
    factory.set_inst_override_by_type(base_worker::get_type(), debug_worker::get_type(),
                                      "uvm_test_top.special");
    ordinary=base_worker::type_id::create("ordinary", this);
    special=base_worker::type_id::create("special", this);
  endfunction
  task run_phase(uvm_phase phase);
    fast_worker fast;
    debug_worker debug_obj;
    phase.raise_objection(this);
    if (!$cast(fast, ordinary) || !$cast(debug_obj, special))
      \`uvm_fatal("FACTORY", "Instance override did not take precedence")
    \`uvm_info("LAB", "PASS: type and instance overrides selected correctly", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['factory-type-override', 'factory-instance-override']),
  'uvm-ch39': entry('獨立主範例：Factory 查詢與除錯輸出', 'tb_uvm_factory_debug', 'factory_debug_test',
    '情境：註冊 worker override 後，先用 find_override_by_type 查詢決策，再用 debug_create_by_type 與 print 印出追蹤資訊。',
    `class original_worker extends uvm_component;
  \`uvm_component_utils(original_worker)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class replacement_worker extends original_worker;
  \`uvm_component_utils(replacement_worker)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class factory_debug_test extends uvm_test;
  \`uvm_component_utils(factory_debug_test)
  original_worker worker;
  bit resolved;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    uvm_factory factory=uvm_coreservice_t::get().get_factory();
    super.build_phase(phase);
    factory.set_type_override_by_type(original_worker::get_type(), replacement_worker::get_type());
    resolved=(factory.find_override_by_type(original_worker::get_type(),
              "uvm_test_top.worker") == replacement_worker::get_type());
    worker=original_worker::type_id::create("worker", this);
  endfunction
  function void end_of_elaboration_phase(uvm_phase phase);
    uvm_factory factory=uvm_coreservice_t::get().get_factory();
    replacement_worker actual;
    super.end_of_elaboration_phase(phase);
    factory.debug_create_by_type(original_worker::get_type(), get_full_name(), "worker");
    factory.print(0);
    if (!resolved || !$cast(actual, worker))
      \`uvm_fatal("FACTORY", "Factory query disagrees with created worker")
    \`uvm_info("LAB", "PASS: factory decision matches created type", UVM_LOW)
  endfunction
endclass`, ['factory-debug']),
  'uvm-ch40': entry('獨立主範例：參數化類別的 by-type Factory', 'tb_uvm_param_factory', 'parameter_factory_test',
    '情境：8-bit 與 16-bit 交易各自擁有 factory specialization；只覆寫 8-bit 類別，並檢查 16-bit 不受影響。',
    `class param_item #(int WIDTH=8) extends uvm_sequence_item;
  \`uvm_object_param_utils(param_item#(WIDTH))
  bit [WIDTH-1:0] data;
  function new(string name="param_item"); super.new(name); endfunction
  function string get_type_name(); return $sformatf("param_item#(%0d)", WIDTH); endfunction
endclass
class special_item8 extends param_item#(8);
  \`uvm_object_utils(special_item8)
  function new(string name="special_item8"); super.new(name); endfunction
endclass
class param_driver #(int WIDTH=8) extends uvm_component;
  \`uvm_component_param_utils(param_driver#(WIDTH))
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function int width(); return WIDTH; endfunction
endclass
class parameter_factory_test extends uvm_test;
  \`uvm_component_utils(parameter_factory_test)
  param_driver#(8) driver8;
  param_driver#(16) driver16;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    driver8=param_driver#(8)::type_id::create("driver8", this);
    driver16=param_driver#(16)::type_id::create("driver16", this);
  endfunction
  task run_phase(uvm_phase phase);
    param_item#(8) item8;
    param_item#(16) item16;
    special_item8 special;
    phase.raise_objection(this);
    param_item#(8)::type_id::set_type_override(special_item8::get_type());
    item8=param_item#(8)::type_id::create("item8");
    item16=param_item#(16)::type_id::create("item16");
    if (!$cast(special, item8) || item16.get_type_name()!="param_item#(16)" ||
        driver8.width()!=8 || driver16.width()!=16)
      \`uvm_fatal("PARAM", "Parameterized factory specializations mixed")
    \`uvm_info("LAB", "PASS: 8-bit override left 16-bit specialization intact", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['parameterized-factory'])
};
