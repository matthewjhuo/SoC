import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmVirtualEventLabs = {
  'uvm-cv-101': entry('獨立主範例：Virtual Sequence 協調兩路', 'tb_uvm_virtual_flow', 'virtual_flow_test',
    '情境：不傳送 item 的協調序列先後啟動兩個子序列，分別在兩個 sequencer 記錄執行次數。',
    `class lane_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(lane_seq)
  static int calls=0;
  function new(string name="lane_seq"); super.new(name); endfunction
  task body(); calls++; endtask
endclass
class flow_vseq extends uvm_sequence;
  \`uvm_object_utils(flow_vseq)
  uvm_sequencer #(uvm_sequence_item) a_sqr,b_sqr;
  function new(string name="flow_vseq"); super.new(name); endfunction
  task body();
    lane_seq a=lane_seq::type_id::create("a");
    lane_seq b=lane_seq::type_id::create("b");
    if (a_sqr==null || b_sqr==null || a_sqr==b_sqr) \`uvm_fatal("VSEQ","Sequencer binding missing")
    a.start(a_sqr); b.start(b_sqr);
  endtask
endclass
class virtual_flow_test extends uvm_test;
  \`uvm_component_utils(virtual_flow_test)
  uvm_sequencer #(uvm_sequence_item) a_sqr,b_sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    a_sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("a_sqr",this);
    b_sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("b_sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    flow_vseq flow=flow_vseq::type_id::create("flow");
    phase.raise_objection(this);
    flow.a_sqr=a_sqr; flow.b_sqr=b_sqr; flow.start(null);
    if (lane_seq::calls!=2) \`uvm_fatal("VSEQ","Two lanes were not scheduled")
    \`uvm_info("LAB","PASS: virtual flow coordinated two sequencers",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['virtual-sequence']),
  'uvm-cv-102': entry('獨立主範例：Virtual Sequencer 句柄容器', 'tb_uvm_virtual_sequencer', 'virtual_sequencer_test',
    '情境：env 將兩個實體 sequencer 綁到 virtual sequencer；序列用 p_sequencer 存取並檢查它們不同。',
    `class holder_vseqr extends uvm_sequencer #(uvm_sequence_item);
  \`uvm_component_utils(holder_vseqr)
  uvm_sequencer #(uvm_sequence_item) control_sqr, data_sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class holder_vseq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(holder_vseq)
  \`uvm_declare_p_sequencer(holder_vseqr)
  bit verified=0;
  function new(string name="holder_vseq"); super.new(name); endfunction
  task body();
    if (p_sequencer.control_sqr==null || p_sequencer.data_sqr==null ||
        p_sequencer.control_sqr==p_sequencer.data_sqr)
      \`uvm_fatal("VSEQR","Physical sequencer handles not wired")
    verified=1;
  endtask
endclass
class virtual_sequencer_test extends uvm_test;
  \`uvm_component_utils(virtual_sequencer_test)
  holder_vseqr vseqr;
  uvm_sequencer #(uvm_sequence_item) control_sqr,data_sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    vseqr=holder_vseqr::type_id::create("vseqr",this);
    control_sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("control_sqr",this);
    data_sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("data_sqr",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    vseqr.control_sqr=control_sqr; vseqr.data_sqr=data_sqr;
  endfunction
  task run_phase(uvm_phase phase);
    holder_vseq seq=holder_vseq::type_id::create("seq");
    phase.raise_objection(this); seq.start(vseqr);
    if (!seq.verified) \`uvm_fatal("VSEQR","Virtual sequence did not verify handles")
    \`uvm_info("LAB","PASS: virtual sequencer carries two physical handles",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['virtual-sequencer']),
  'uvm-cv-103': entry('獨立主範例：Sequence Library 動態登錄', 'tb_uvm_sequence_library', 'dynamic_library_test',
    '情境：library 動態登錄兩個無 item 子序列，使用 USER 選擇模式各執行一次。',
    `class library_a extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(library_a)
  static int calls=0;
  function new(string name="library_a"); super.new(name); endfunction
  task body(); calls++; endtask
endclass
class library_b extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(library_b)
  static int calls=0;
  function new(string name="library_b"); super.new(name); endfunction
  task body(); calls++; endtask
endclass
class round_robin_library extends uvm_sequence_library #(uvm_sequence_item);
  \`uvm_object_utils(round_robin_library)
  \`uvm_sequence_library_utils(round_robin_library)
  int next_choice=0;
  function new(string name="round_robin_library"); super.new(name); init_sequence_library(); endfunction
  function int unsigned select_sequence(int unsigned max);
    int unsigned choice=next_choice % (max+1); next_choice++; return choice;
  endfunction
endclass
class dynamic_library_test extends uvm_test;
  \`uvm_component_utils(dynamic_library_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    round_robin_library lib=round_robin_library::type_id::create("lib");
    phase.raise_objection(this);
    lib.add_sequence(library_a::get_type()); lib.add_sequence(library_b::get_type());
    lib.selection_mode=UVM_SEQ_LIB_USER; lib.sequence_count=2; lib.start(sqr);
    if (library_a::calls!=1 || library_b::calls!=1)
      \`uvm_fatal("LIB","Dynamic library did not choose both types")
    \`uvm_info("LAB","PASS: library dynamically selected two child types",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-library']),
  'uvm-cv-104': entry('獨立主範例：Sequencer 仲裁模式切換', 'tb_uvm_arbitration_mode', 'arbitration_mode_test',
    '情境：在同一 sequencer 切換 FIFO 與 STRICT_FIFO 模式並讀回；檢查仲裁設定確實生效。',
    `class arbitration_mode_test extends uvm_test;
  \`uvm_component_utils(arbitration_mode_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    sqr.set_arbitration(UVM_SEQ_ARB_FIFO);
    if (sqr.get_arbitration()!=UVM_SEQ_ARB_FIFO) \`uvm_fatal("ARB","FIFO mode not applied")
    sqr.set_arbitration(UVM_SEQ_ARB_STRICT_FIFO);
    if (sqr.get_arbitration()!=UVM_SEQ_ARB_STRICT_FIFO)
      \`uvm_fatal("ARB","Strict FIFO mode not applied")
    \`uvm_info("LAB","PASS: sequencer arbitration mode switches",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-arbitration']),
  'uvm-cv-105': entry('獨立主範例：Callback 動態掛載與移除', 'tb_uvm_callback_attach', 'callback_attach_test',
    '情境：host 呼叫 callback；掛載時累計一次，移除後再呼叫則計數不變。',
    `class hook_callback extends uvm_callback;
  \`uvm_object_utils(hook_callback)
  int calls=0;
  function new(string name="hook_callback"); super.new(name); endfunction
  virtual function void before_action(); calls++; endfunction
endclass
class hook_host extends uvm_component;
  \`uvm_component_utils(hook_host)
  \`uvm_register_cb(hook_host,hook_callback)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void action(); \`uvm_do_callbacks(hook_host,hook_callback,before_action()) endfunction
endclass
class callback_attach_test extends uvm_test;
  \`uvm_component_utils(callback_attach_test)
  hook_host host;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); host=hook_host::type_id::create("host",this);
  endfunction
  task run_phase(uvm_phase phase);
    hook_callback cb=hook_callback::type_id::create("cb");
    phase.raise_objection(this);
    uvm_callbacks#(hook_host,hook_callback)::add(host,cb);
    host.action();
    uvm_callbacks#(hook_host,hook_callback)::delete(host,cb);
    host.action();
    if (cb.calls!=1) \`uvm_fatal("CALLBACK","Attach/delete lifecycle failed")
    \`uvm_info("LAB","PASS: callback executed only while attached",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-callback']),
  'uvm-cv-106': entry('獨立主範例：UVM Event 等待與重設', 'tb_uvm_event_lifecycle', 'event_lifecycle_test',
    '情境：等待者在事件觸發後醒來；事件維持 on 狀態，reset 後恢復 off。',
    `class event_lifecycle_test extends uvm_test;
  \`uvm_component_utils(event_lifecycle_test)
  uvm_event ev;
  bit woke=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); ev=new("ev");
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    fork
      begin ev.wait_trigger(); woke=1; end
      begin #2; ev.trigger(); end
    join
    if (!woke || !ev.is_on()) \`uvm_fatal("EVENT","Trigger did not wake waiter")
    ev.reset();
    if (ev.is_on()) \`uvm_fatal("EVENT","Reset did not clear event")
    \`uvm_info("LAB","PASS: event trigger, waiter, reset",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-event']),
  'uvm-cv-107': entry('獨立主範例：Event Pool 依名稱共用事件', 'tb_uvm_event_pool', 'event_pool_test',
    '情境：兩次以相同名稱向同一個 pool 查詢應得同一事件；不同名稱則隔離。',
    `class event_pool_test extends uvm_test;
  \`uvm_component_utils(event_pool_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    uvm_event_pool pool=new("local_pool");
    uvm_event first, same, other;
    phase.raise_objection(this);
    first=pool.get("done"); same=pool.get("done"); other=pool.get("error");
    if (first==null || same!=first || other==first || !pool.exists("done"))
      \`uvm_fatal("POOL","Event pool identity mismatch")
    first.trigger();
    if (!same.is_on() || other.is_on()) \`uvm_fatal("POOL","Named events not isolated")
    \`uvm_info("LAB","PASS: pool reuses named events and isolates keys",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-event-pool'])
};
