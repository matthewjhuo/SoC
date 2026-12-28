import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmSequenceRalLabs = {
  'uvm-ch21': entry('獨立主範例：TLM 2.0 Generic Payload 讀寫', 'tb_uvm_tlm2', 'tlm2_test',
    '情境：initiator 經 blocking socket 對單一位址寫入 8-bit 值再讀回；target 回填 response status，test 驗證資料。',
    `class memory_target extends uvm_component;
  \`uvm_component_utils(memory_target)
  uvm_tlm_b_target_socket #(memory_target) socket;
  byte unsigned mem_cell;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); socket = new("socket", this, this);
  endfunction
  task b_transport(uvm_tlm_generic_payload tx, uvm_tlm_time delay);
    byte unsigned data[];
    if (tx.get_address() != 'h100 || tx.get_data_length() != 1)
      \`uvm_fatal("ADDRESS", "Unsupported address or length")
    if (tx.is_write()) begin
      tx.get_data(data); mem_cell = data[0];
    end else if (tx.is_read()) begin
      data = new[1]; data[0] = mem_cell; tx.set_data(data);
    end else \`uvm_fatal("COMMAND", "Expected read or write")
    tx.set_response_status(UVM_TLM_OK_RESPONSE);
  endtask
endclass
class memory_initiator extends uvm_component;
  \`uvm_component_utils(memory_initiator)
  uvm_tlm_b_initiator_socket socket;
  bit passed;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); socket = new("socket", this);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_tlm_generic_payload tx;
    uvm_tlm_time delay;
    byte unsigned data[];
    tx = new("tx"); delay = new("delay");
    data = new[1]; data[0] = 'h5a;
    tx.set_address('h100); tx.set_data(data); tx.set_data_length(1);
    tx.set_write(); socket.b_transport(tx, delay);
    if (tx.get_response_status() != UVM_TLM_OK_RESPONSE)
      \`uvm_fatal("WRITE", "Write response failed")
    tx.set_read(); socket.b_transport(tx, delay); tx.get_data(data);
    passed = (tx.get_response_status() == UVM_TLM_OK_RESPONSE && data[0] == 'h5a);
  endtask
endclass
class tlm2_test extends uvm_test;
  \`uvm_component_utils(tlm2_test)
  memory_initiator initiator;
  memory_target target;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    initiator = memory_initiator::type_id::create("initiator", this);
    target = memory_target::type_id::create("target", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    initiator.socket.connect(target.socket);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #1;
    if (!initiator.passed || target.mem_cell != 'h5a)
      \`uvm_fatal("TLM2", "Generic payload readback mismatch")
    \`uvm_info("LAB", "PASS: TLM2 write/read returned 5a", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm2-sockets', 'generic-payload']),
  'uvm-ch22': entry('獨立主範例：Virtual Sequence 協調兩個介面', 'tb_uvm_vseq', 'vseq_test',
    '情境：virtual sequence 依序在 APB 與 AXI sequencer 上啟動子序列；兩個 driver 分別記錄資料並由 test 檢查。',
    `class bus_item extends uvm_sequence_item;
  \`uvm_object_utils(bus_item)
  int value;
  function new(string name="bus_item"); super.new(name); endfunction
endclass
class bus_sequence extends uvm_sequence #(bus_item);
  \`uvm_object_utils(bus_sequence)
  int value;
  function new(string name="bus_sequence"); super.new(name); endfunction
  task body();
    bus_item item = bus_item::type_id::create("item");
    start_item(item); item.value = value; finish_item(item);
  endtask
endclass
class bus_driver extends uvm_driver #(bus_item);
  \`uvm_component_utils(bus_driver)
  int seen;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); seen = req.value; seq_item_port.item_done();
    end
  endtask
endclass
class coordinated_sequence extends uvm_sequence;
  \`uvm_object_utils(coordinated_sequence)
  uvm_sequencer #(bus_item) apb_sqr, axi_sqr;
  function new(string name="coordinated_sequence"); super.new(name); endfunction
  task body();
    bus_sequence apb = bus_sequence::type_id::create("apb");
    bus_sequence axi = bus_sequence::type_id::create("axi");
    if (apb_sqr == null || axi_sqr == null) \`uvm_fatal("VSEQ", "Child sequencers missing")
    apb.value = 11; axi.value = 22;
    apb.start(apb_sqr); axi.start(axi_sqr);
  endtask
endclass
class vseq_test extends uvm_test;
  \`uvm_component_utils(vseq_test)
  uvm_sequencer #(bus_item) apb_sqr, axi_sqr;
  bus_driver apb_driver, axi_driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    apb_sqr = uvm_sequencer#(bus_item)::type_id::create("apb_sqr", this);
    axi_sqr = uvm_sequencer#(bus_item)::type_id::create("axi_sqr", this);
    apb_driver = bus_driver::type_id::create("apb_driver", this);
    axi_driver = bus_driver::type_id::create("axi_driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    apb_driver.seq_item_port.connect(apb_sqr.seq_item_export);
    axi_driver.seq_item_port.connect(axi_sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    coordinated_sequence seq = coordinated_sequence::type_id::create("seq");
    phase.raise_objection(this);
    seq.apb_sqr = apb_sqr; seq.axi_sqr = axi_sqr;
    seq.start(null);
    if (apb_driver.seen != 11 || axi_driver.seen != 22)
      \`uvm_fatal("COORD", "Cross-interface sequence failed")
    \`uvm_info("LAB", "PASS: APB 11 then AXI 22", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['virtual-sequence', 'multi-interface']),
  'uvm-ch23': entry('獨立主範例：Virtual Sequencer 與 Null Sequencer', 'tb_uvm_vseqr', 'vseqr_test',
    '情境：同一 virtual sequence 先透過 virtual sequencer，後以 null sequencer 加上顯式 handle 啟動；driver 應收到兩筆。',
    `class control_item extends uvm_sequence_item;
  \`uvm_object_utils(control_item)
  int value;
  function new(string name="control_item"); super.new(name); endfunction
endclass
class control_driver extends uvm_driver #(control_item);
  \`uvm_component_utils(control_driver)
  int count, sum;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); count++; sum += req.value; seq_item_port.item_done();
    end
  endtask
endclass
class control_vseqr extends uvm_sequencer #(uvm_sequence_item);
  \`uvm_component_utils(control_vseqr)
  uvm_sequencer #(control_item) data_sqr;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class flexible_sequence extends uvm_sequence;
  \`uvm_object_utils(flexible_sequence)
  uvm_sequencer #(control_item) explicit_sqr;
  control_vseqr parent_sqr;
  int value;
  function new(string name="flexible_sequence"); super.new(name); endfunction
  task body();
    control_item item = control_item::type_id::create("item");
    if (m_sequencer != null) begin
      if (!$cast(parent_sqr, m_sequencer)) \`uvm_fatal("VSEQR", "Wrong virtual sequencer")
      explicit_sqr = parent_sqr.data_sqr;
    end
    if (explicit_sqr == null) \`uvm_fatal("VSEQR", "Data sequencer missing")
    start_item(item, -1, explicit_sqr);
    item.value = value;
    finish_item(item);
  endtask
endclass
class vseqr_test extends uvm_test;
  \`uvm_component_utils(vseqr_test)
  uvm_sequencer #(control_item) data_sqr;
  control_vseqr vseqr;
  control_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    data_sqr = uvm_sequencer#(control_item)::type_id::create("data_sqr", this);
    vseqr = control_vseqr::type_id::create("vseqr", this);
    driver = control_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(data_sqr.seq_item_export);
    vseqr.data_sqr = data_sqr;
  endfunction
  task run_phase(uvm_phase phase);
    flexible_sequence via_vseqr = flexible_sequence::type_id::create("via_vseqr");
    flexible_sequence via_null = flexible_sequence::type_id::create("via_null");
    phase.raise_objection(this);
    via_vseqr.value = 3; via_vseqr.start(vseqr);
    via_null.value = 4; via_null.explicit_sqr = data_sqr; via_null.start(null);
    if (driver.count != 2 || driver.sum != 7) \`uvm_fatal("VSEQR", "Two modes diverged")
    \`uvm_info("LAB", "PASS: virtual and null sequencer modes", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['virtual-sequencer', 'null-sequencer']),
  'uvm-ch24': entry('獨立主範例：Strict FIFO 仲裁高優先序列', 'tb_uvm_arb', 'arbitration_test',
    '情境：兩個 sequence 同時請求同一 sequencer，driver 延遲取件；STRICT_FIFO 應先服務較高優先權。',
    `class arb_item extends uvm_sequence_item;
  \`uvm_object_utils(arb_item)
  int value;
  function new(string name="arb_item"); super.new(name); endfunction
endclass
class arb_sequence extends uvm_sequence #(arb_item);
  \`uvm_object_utils(arb_sequence)
  int value;
  function new(string name="arb_sequence"); super.new(name); endfunction
  task body();
    arb_item item = arb_item::type_id::create("item");
    start_item(item); item.value = value; finish_item(item);
  endtask
endclass
class arb_driver extends uvm_driver #(arb_item);
  \`uvm_component_utils(arb_driver)
  int values[$];
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    #1;
    forever begin
      seq_item_port.get_next_item(req); values.push_back(req.value); seq_item_port.item_done();
    end
  endtask
endclass
class arbitration_test extends uvm_test;
  \`uvm_component_utils(arbitration_test)
  uvm_sequencer #(arb_item) sequencer;
  arb_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer = uvm_sequencer#(arb_item)::type_id::create("sequencer", this);
    driver = arb_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    arb_sequence low = arb_sequence::type_id::create("low");
    arb_sequence high = arb_sequence::type_id::create("high");
    phase.raise_objection(this);
    sequencer.set_arbitration(UVM_SEQ_ARB_STRICT_FIFO);
    low.value = 1; high.value = 9;
    fork
      low.start(sequencer, null, 100);
      high.start(sequencer, null, 200);
    join
    if (driver.values.size() != 2 || driver.values[0] != 9 || driver.values[1] != 1)
      \`uvm_fatal("ARBITER", "Strict priority order was not observed")
    \`uvm_info("LAB", "PASS: high-priority sequence won arbitration", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-arbitration', 'strict-priority']),
  'uvm-ch25': entry('獨立主範例：Sequence Lock 與 Grab 配對釋放', 'tb_uvm_lock', 'lock_test',
    '情境：sequence 先 lock/unlock 再 grab/ungrab，分別送出一筆交易；driver 核對順序，結尾檢查 sequencer 無殘留鎖。',
    `class lock_item extends uvm_sequence_item;
  \`uvm_object_utils(lock_item)
  int value;
  function new(string name="lock_item"); super.new(name); endfunction
endclass
class lock_driver extends uvm_driver #(lock_item);
  \`uvm_component_utils(lock_driver)
  int values[$];
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); values.push_back(req.value); seq_item_port.item_done();
    end
  endtask
endclass
class exclusive_sequence extends uvm_sequence #(lock_item);
  \`uvm_object_utils(exclusive_sequence)
  function new(string name="exclusive_sequence"); super.new(name); endfunction
  task body();
    lock_item item;
    lock(m_sequencer);
    item = lock_item::type_id::create("locked_item");
    start_item(item); item.value = 1; finish_item(item);
    unlock(m_sequencer);
    grab(m_sequencer);
    item = lock_item::type_id::create("grabbed_item");
    start_item(item); item.value = 2; finish_item(item);
    ungrab(m_sequencer);
  endtask
endclass
class lock_test extends uvm_test;
  \`uvm_component_utils(lock_test)
  uvm_sequencer #(lock_item) sequencer;
  lock_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer = uvm_sequencer#(lock_item)::type_id::create("sequencer", this);
    driver = lock_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    exclusive_sequence seq = exclusive_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sequencer);
    if (sequencer.is_grabbed() || driver.values.size() != 2 ||
        driver.values[0] != 1 || driver.values[1] != 2)
      \`uvm_fatal("EXCLUSIVE", "Lock/grab was not released or data order changed")
    \`uvm_info("LAB", "PASS: lock and grab released cleanly", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-lock', 'sequence-grab']),
  'uvm-ch26': entry('獨立主範例：Burst 轉成三筆底層 Beat', 'tb_uvm_layered', 'layered_test',
    '情境：上層送出一筆 burst；轉換元件在回覆上層 item_done 前先完成三筆底層 beat，test 驗證全部資料。',
    `class burst_req extends uvm_sequence_item;
  \`uvm_object_utils(burst_req)
  int data[3];
  function new(string name="burst_req"); super.new(name); endfunction
endclass
class beat_req extends uvm_sequence_item;
  \`uvm_object_utils(beat_req)
  int value;
  function new(string name="beat_req"); super.new(name); endfunction
endclass
class burst_seq extends uvm_sequence #(burst_req);
  \`uvm_object_utils(burst_seq)
  function new(string name="burst_seq"); super.new(name); endfunction
  task body();
    burst_req item = burst_req::type_id::create("burst");
    start_item(item);
    item.data[0]=1; item.data[1]=2; item.data[2]=3;
    finish_item(item);
  endtask
endclass
class beat_seq extends uvm_sequence #(beat_req);
  \`uvm_object_utils(beat_seq)
  int value;
  function new(string name="beat_seq"); super.new(name); endfunction
  task body();
    beat_req item = beat_req::type_id::create("beat");
    start_item(item); item.value = value; finish_item(item);
  endtask
endclass
class beat_driver extends uvm_driver #(beat_req);
  \`uvm_component_utils(beat_driver)
  int count, sum;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); count++; sum += req.value; seq_item_port.item_done();
    end
  endtask
endclass
class burst_translator extends uvm_driver #(burst_req);
  \`uvm_component_utils(burst_translator)
  uvm_sequencer #(beat_req) beat_sqr;
  int completed;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    beat_seq seq;
    forever begin
      seq_item_port.get_next_item(req);
      if (beat_sqr == null) \`uvm_fatal("LAYER", "Lower sequencer missing")
      foreach (req.data[i]) begin
        seq = beat_seq::type_id::create($sformatf("beat_%0d", i));
        seq.value = req.data[i]; seq.start(beat_sqr);
      end
      completed++;
      seq_item_port.item_done();
    end
  endtask
endclass
class layered_test extends uvm_test;
  \`uvm_component_utils(layered_test)
  uvm_sequencer #(burst_req) burst_sqr;
  uvm_sequencer #(beat_req) beat_sqr;
  burst_translator translator;
  beat_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    burst_sqr = uvm_sequencer#(burst_req)::type_id::create("burst_sqr", this);
    beat_sqr = uvm_sequencer#(beat_req)::type_id::create("beat_sqr", this);
    translator = burst_translator::type_id::create("translator", this);
    driver = beat_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    translator.seq_item_port.connect(burst_sqr.seq_item_export);
    translator.beat_sqr = beat_sqr;
    driver.seq_item_port.connect(beat_sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    burst_seq seq = burst_seq::type_id::create("seq");
    phase.raise_objection(this); seq.start(burst_sqr);
    if (translator.completed != 1 || driver.count != 3 || driver.sum != 6)
      \`uvm_fatal("LAYER", "Burst was not fully translated")
    \`uvm_info("LAB", "PASS: one burst became three beats", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['layered-sequences', 'protocol-translation']),
  'uvm-ch27': entry('獨立主範例：Sequence Library 交替選取', 'tb_uvm_library', 'library_test',
    '情境：sequence library 登錄兩種序列，以 USER 模式輪流選取四次；driver 驗證兩種資料各出現兩次。',
    `class library_item extends uvm_sequence_item;
  \`uvm_object_utils(library_item)
  int value;
  function new(string name="library_item"); super.new(name); endfunction
endclass
class one_sequence extends uvm_sequence #(library_item);
  \`uvm_object_utils(one_sequence)
  function new(string name="one_sequence"); super.new(name); endfunction
  task body();
    library_item item = library_item::type_id::create("item");
    start_item(item); item.value=1; finish_item(item);
  endtask
endclass
class two_sequence extends uvm_sequence #(library_item);
  \`uvm_object_utils(two_sequence)
  function new(string name="two_sequence"); super.new(name); endfunction
  task body();
    library_item item = library_item::type_id::create("item");
    start_item(item); item.value=2; finish_item(item);
  endtask
endclass
class alternating_library extends uvm_sequence_library #(library_item);
  \`uvm_object_utils(alternating_library)
  \`uvm_sequence_library_utils(alternating_library)
  int next_index;
  function new(string name="alternating_library");
    super.new(name); init_sequence_library();
  endfunction
  function int unsigned select_sequence(int unsigned max);
    int unsigned choice = next_index % (max + 1);
    next_index++;
    return choice;
  endfunction
endclass
class library_driver extends uvm_driver #(library_item);
  \`uvm_component_utils(library_driver)
  int ones, twos;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      if (req.value==1) ones++; else if (req.value==2) twos++;
      else \`uvm_fatal("LIB", "Unexpected item")
      seq_item_port.item_done();
    end
  endtask
endclass
class library_test extends uvm_test;
  \`uvm_component_utils(library_test)
  uvm_sequencer #(library_item) sequencer;
  library_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer = uvm_sequencer#(library_item)::type_id::create("sequencer", this);
    driver = library_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    alternating_library lib = alternating_library::type_id::create("lib");
    phase.raise_objection(this);
    lib.add_sequence(one_sequence::get_type());
    lib.add_sequence(two_sequence::get_type());
    lib.selection_mode = UVM_SEQ_LIB_USER;
    lib.sequence_count = 4;
    lib.start(sequencer);
    if (driver.ones != 2 || driver.twos != 2)
      \`uvm_fatal("LIB", "Library did not alternate two sequences")
    \`uvm_info("LAB", "PASS: library chose each sequence twice", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-library', 'user-selection']),
  'uvm-ch28': entry('獨立主範例：RAL 四種 Field 存取政策', 'tb_uvm_fields', 'field_test',
    '情境：32-bit register 分成 RW、RO、W1C、RC 四個 byte field；建模後檢查存取政策與位元位置。',
    `class policy_register extends uvm_reg;
  \`uvm_object_utils(policy_register)
  uvm_reg_field rw, ro, w1c, rc;
  function new(string name="policy_register"); super.new(name, 32, UVM_NO_COVERAGE); endfunction
  function void build();
    rw = uvm_reg_field::type_id::create("rw");
    ro = uvm_reg_field::type_id::create("ro");
    w1c = uvm_reg_field::type_id::create("w1c");
    rc = uvm_reg_field::type_id::create("rc");
    rw.configure(this, 8, 0, "RW", 0, 0, 1, 1, 0);
    ro.configure(this, 8, 8, "RO", 0, 0, 1, 0, 0);
    w1c.configure(this, 8, 16, "W1C", 0, 0, 1, 0, 0);
    rc.configure(this, 8, 24, "RC", 0, 0, 1, 0, 0);
  endfunction
endclass
class policy_block extends uvm_reg_block;
  \`uvm_object_utils(policy_block)
  policy_register reg0;
  uvm_reg_map map0;
  function new(string name="policy_block"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    map0 = create_map("map0", 0, 4, UVM_LITTLE_ENDIAN);
    reg0 = policy_register::type_id::create("reg0");
    reg0.configure(this); reg0.build(); map0.add_reg(reg0, 'h0, "RW");
    lock_model();
  endfunction
endclass
class field_test extends uvm_test;
  \`uvm_component_utils(field_test)
  policy_block model;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model = policy_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (model.reg0.rw.get_access() != "RW" || model.reg0.ro.get_access() != "RO" ||
        model.reg0.w1c.get_access() != "W1C" || model.reg0.rc.get_access() != "RC" ||
        model.reg0.rc.get_lsb_pos() != 24)
      \`uvm_fatal("RAL", "Field policies or offsets mismatch")
    \`uvm_info("LAB", "PASS: four RAL access policies configured", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-field-policies']),
  'uvm-ch29': entry('獨立主範例：RAL 子 Block 階層', 'tb_uvm_blocks', 'block_test',
    '情境：SoC block 將兩個相同 IP block 分別映射至 0x1000 與 0x2000，test 檢查階層及寄存器位址。',
    `class id_register extends uvm_reg;
  \`uvm_object_utils(id_register)
  uvm_reg_field id;
  function new(string name="id_register"); super.new(name, 32, UVM_NO_COVERAGE); endfunction
  function void build();
    id = uvm_reg_field::type_id::create("id");
    id.configure(this, 32, 0, "RO", 0, 'h1234, 1, 0, 0);
  endfunction
endclass
class ip_block extends uvm_reg_block;
  \`uvm_object_utils(ip_block)
  id_register id_reg;
  uvm_reg_map local_map;
  function new(string name="ip_block"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    local_map = create_map("local_map", 0, 4, UVM_LITTLE_ENDIAN);
    id_reg = id_register::type_id::create("id_reg");
    id_reg.configure(this); id_reg.build();
    local_map.add_reg(id_reg, 'h20, "RO");
  endfunction
endclass
class soc_registers extends uvm_reg_block;
  \`uvm_object_utils(soc_registers)
  ip_block ip0, ip1;
  uvm_reg_map soc_map;
  function new(string name="soc_registers"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    soc_map = create_map("soc_map", 0, 4, UVM_LITTLE_ENDIAN);
    ip0 = ip_block::type_id::create("ip0"); ip0.configure(this); ip0.build();
    ip1 = ip_block::type_id::create("ip1"); ip1.configure(this); ip1.build();
    soc_map.add_submap(ip0.local_map, 'h1000);
    soc_map.add_submap(ip1.local_map, 'h2000);
    lock_model();
  endfunction
endclass
class block_test extends uvm_test;
  \`uvm_component_utils(block_test)
  soc_registers model;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model = soc_registers::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (model.ip0.get_parent() != model || model.ip1.get_parent() != model ||
        model.ip0.id_reg.get_address(model.ip0.local_map) != 'h1020 ||
        model.ip1.id_reg.get_address(model.ip1.local_map) != 'h2020)
      \`uvm_fatal("RAL", "Sub-block hierarchy or addresses mismatch")
    \`uvm_info("LAB", "PASS: two IP register blocks mapped independently", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-block-hierarchy', 'submap']),
  'uvm-ch30': entry('獨立主範例：同一 Register 的雙 Endian Map', 'tb_uvm_maps', 'map_test',
    '情境：單一 register 同時置入 APB little-endian 與 Host big-endian map；test 檢查端序與各自基底位址。',
    `class status_register extends uvm_reg;
  \`uvm_object_utils(status_register)
  uvm_reg_field value;
  function new(string name="status_register"); super.new(name, 32, UVM_NO_COVERAGE); endfunction
  function void build();
    value = uvm_reg_field::type_id::create("value");
    value.configure(this, 32, 0, "RW", 0, 0, 1, 1, 0);
  endfunction
endclass
class dual_map_block extends uvm_reg_block;
  \`uvm_object_utils(dual_map_block)
  status_register status;
  uvm_reg_map apb_map, host_map;
  function new(string name="dual_map_block"); super.new(name, UVM_NO_COVERAGE); endfunction
  function void build();
    apb_map = create_map("apb_map", 0, 4, UVM_LITTLE_ENDIAN);
    host_map = create_map("host_map", 'h1000, 4, UVM_BIG_ENDIAN);
    status = status_register::type_id::create("status");
    status.configure(this); status.build();
    apb_map.add_reg(status, 'h20, "RW");
    host_map.add_reg(status, 'h20, "RW");
    set_default_map(apb_map); lock_model();
  endfunction
endclass
class map_test extends uvm_test;
  \`uvm_component_utils(map_test)
  dual_map_block model;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    model = dual_map_block::type_id::create("model"); model.build();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (model.apb_map.get_endian() != UVM_LITTLE_ENDIAN ||
        model.host_map.get_endian() != UVM_BIG_ENDIAN ||
        model.status.get_address(model.apb_map) != 'h20 ||
        model.status.get_address(model.host_map) != 'h1020)
      \`uvm_fatal("RAL", "Dual map layout mismatch")
    \`uvm_info("LAB", "PASS: little and big endian maps have distinct addresses", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['ral-address-map', 'endianness'])
};
