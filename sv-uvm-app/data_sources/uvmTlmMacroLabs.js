import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmTlmMacroLabs = {
  'uvm-cv-91': entry('獨立主範例：Analysis Port 一對多廣播', 'tb_uvm_analysis_broadcast', 'analysis_broadcast_test',
    '情境：producer 廣播同一筆交易給兩個不修改資料的接收者；驗證兩者各收到一次。',
    `class broadcast_tx extends uvm_object;
  \`uvm_object_utils(broadcast_tx)
  int value;
  function new(string name="broadcast_tx"); super.new(name); endfunction
endclass
class broadcast_source extends uvm_component;
  \`uvm_component_utils(broadcast_source)
  uvm_analysis_port #(broadcast_tx) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); ap=new("ap",this); endfunction
  task run_phase(uvm_phase phase);
    broadcast_tx tx=broadcast_tx::type_id::create("tx");
    phase.raise_objection(this);
    tx.value=27; ap.write(tx);
    phase.drop_objection(this);
  endtask
endclass
class broadcast_sink extends uvm_component;
  \`uvm_component_utils(broadcast_sink)
  uvm_analysis_imp #(broadcast_tx,broadcast_sink) imp;
  int count=0, last_value;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  function void write(broadcast_tx tx); count++; last_value=tx.value; endfunction
endclass
class analysis_broadcast_test extends uvm_test;
  \`uvm_component_utils(analysis_broadcast_test)
  broadcast_source source;
  broadcast_sink a,b;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    source=broadcast_source::type_id::create("source",this);
    a=broadcast_sink::type_id::create("a",this);
    b=broadcast_sink::type_id::create("b",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    source.ap.connect(a.imp); source.ap.connect(b.imp);
  endfunction
  function void check_phase(uvm_phase phase);
    if (source.ap.size()!=2 || a.count!=1 || b.count!=1 || a.last_value!=27 || b.last_value!=27)
      \`uvm_fatal("ANALYSIS","Broadcast did not reach both sinks")
    \`uvm_info("LAB","PASS: one-to-two analysis broadcast",UVM_LOW)
  endfunction
endclass`, ['analysis-port']),
  'uvm-cv-92': entry('獨立主範例：TLM-2.0 Blocking Socket', 'tb_uvm_tlm2_socket', 'socket_test',
    '情境：initiator 以 socket 傳送載荷 9，target 完成處理並將同一交易標為 18。',
    `class socket_payload extends uvm_object;
  \`uvm_object_utils(socket_payload)
  int value;
  function new(string name="socket_payload"); super.new(name); endfunction
endclass
class socket_initiator extends uvm_component;
  \`uvm_component_utils(socket_initiator)
  uvm_tlm_b_initiator_socket #(socket_payload) socket;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); socket=new("socket",this); endfunction
  task run_phase(uvm_phase phase);
    socket_payload tx=socket_payload::type_id::create("tx");
    uvm_tlm_time delay=new("delay");
    phase.raise_objection(this);
    tx.value=9; socket.b_transport(tx,delay);
    if (tx.value!=18) \`uvm_fatal("SOCKET","Target response missing")
    \`uvm_info("LAB","PASS: blocking socket completed payload update",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass
class socket_target extends uvm_component;
  \`uvm_component_utils(socket_target)
  uvm_tlm_b_target_socket #(socket_target,socket_payload) socket;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); socket=new("socket",this,this); endfunction
  task b_transport(socket_payload tx, uvm_tlm_time delay);
    #2; tx.value=2*tx.value;
  endtask
endclass
class socket_test extends uvm_test;
  \`uvm_component_utils(socket_test)
  socket_initiator initiator;
  socket_target target;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    initiator=socket_initiator::type_id::create("initiator",this);
    target=socket_target::type_id::create("target",this);
  endfunction
  function void connect_phase(uvm_phase phase); initiator.socket.connect(target.socket); endfunction
endclass`, ['tlm2-blocking-socket']),
  'uvm-cv-93': entry('獨立主範例：雙 Imp 後綴巨集', 'tb_uvm_dual_imp', 'dual_imp_test',
    '情境：單一接收元件有兩個 blocking put imp；後綴巨集將兩個 put 方法分流並各自累計。',
    `\`uvm_blocking_put_imp_decl(_left)
\`uvm_blocking_put_imp_decl(_right)
class dual_imp_sink extends uvm_component;
  \`uvm_component_utils(dual_imp_sink)
  uvm_blocking_put_imp_left #(int,dual_imp_sink) left_imp;
  uvm_blocking_put_imp_right #(int,dual_imp_sink) right_imp;
  int left_sum=0, right_sum=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left_imp=new("left_imp",this); right_imp=new("right_imp",this);
  endfunction
  task put_left(int value); left_sum+=value; endtask
  task put_right(int value); right_sum+=value; endtask
endclass
class dual_imp_test extends uvm_test;
  \`uvm_component_utils(dual_imp_test)
  uvm_blocking_put_port #(int) left_port, right_port;
  dual_imp_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left_port=new("left_port",this); right_port=new("right_port",this);
    sink=dual_imp_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    left_port.connect(sink.left_imp); right_port.connect(sink.right_imp);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    left_port.put(3); right_port.put(7);
    if (sink.left_sum!=3 || sink.right_sum!=7)
      \`uvm_fatal("IMP","Suffix dispatch reached wrong method")
    \`uvm_info("LAB","PASS: two imp methods remain independent",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-imp-decl']),
  'uvm-cv-94': entry('獨立主範例：Nonblocking Put 重試', 'tb_uvm_try_put', 'try_put_test',
    '情境：sink 尚未就緒時 try_put 立即失敗；2ns 後變成就緒，再送同一筆交易並成功。',
    `class try_put_sink extends uvm_component;
  \`uvm_component_utils(try_put_sink)
  uvm_nonblocking_put_imp #(int,try_put_sink) imp;
  bit ready=0;
  int received=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  function bit can_put(); return ready; endfunction
  function bit try_put(int value);
    if (!ready) return 0;
    received=value; return 1;
  endfunction
  task run_phase(uvm_phase phase); #2; ready=1; endtask
endclass
class try_put_test extends uvm_test;
  \`uvm_component_utils(try_put_test)
  uvm_nonblocking_put_port #(int) port;
  try_put_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    port=new("port",this); sink=try_put_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase); port.connect(sink.imp); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (port.can_put() || port.try_put(17)) \`uvm_fatal("TRYPUT","Busy sink accepted item")
    #3;
    if (!port.can_put() || !port.try_put(17) || sink.received!=17)
      \`uvm_fatal("TRYPUT","Retry failed after sink became ready")
    \`uvm_info("LAB","PASS: nonblocking put returns failure then succeeds",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['nonblocking-put']),
  'uvm-cv-95': entry('獨立主範例：Port→Export→Imp', 'tb_uvm_port_export_imp', 'port_export_imp_test',
    '情境：test 的 put port 連到 wrapper 的 export，再轉接到子元件 imp，確認資料完整到達。',
    `class exported_sink extends uvm_component;
  \`uvm_component_utils(exported_sink)
  uvm_blocking_put_imp #(int,exported_sink) imp;
  int seen;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  task put(int value); seen=value; endtask
endclass
class sink_wrapper extends uvm_component;
  \`uvm_component_utils(sink_wrapper)
  uvm_blocking_put_export #(int) export_port;
  exported_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    export_port=new("export_port",this);
    sink=exported_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase); export_port.connect(sink.imp); endfunction
endclass
class port_export_imp_test extends uvm_test;
  \`uvm_component_utils(port_export_imp_test)
  uvm_blocking_put_port #(int) port;
  sink_wrapper wrapper;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    port=new("port",this); wrapper=sink_wrapper::type_id::create("wrapper",this);
  endfunction
  function void connect_phase(uvm_phase phase); port.connect(wrapper.export_port); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    port.put(41);
    if (wrapper.sink.seen!=41) \`uvm_fatal("PEI","Export did not forward to child imp")
    \`uvm_info("LAB","PASS: port/export/imp chain",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-export']),
  'uvm-cv-96': entry('獨立主範例：Nonblocking Get 探測', 'tb_uvm_try_get', 'try_get_test',
    '情境：來源佇列先空後有資料；consumer 的 try_get 不會阻塞，稍後取得 23。',
    `class try_get_source extends uvm_component;
  \`uvm_component_utils(try_get_source)
  uvm_nonblocking_get_imp #(int,try_get_source) imp;
  int pending[$];
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  function bit can_get(); return pending.size()!=0; endfunction
  function bit try_get(output int value);
    if (pending.size()==0) return 0;
    value=pending.pop_front(); return 1;
  endfunction
  task run_phase(uvm_phase phase); #2; pending.push_back(23); endtask
endclass
class try_get_test extends uvm_test;
  \`uvm_component_utils(try_get_test)
  uvm_nonblocking_get_port #(int) port;
  try_get_source source;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    port=new("port",this); source=try_get_source::type_id::create("source",this);
  endfunction
  function void connect_phase(uvm_phase phase); port.connect(source.imp); endfunction
  task run_phase(uvm_phase phase);
    int value;
    phase.raise_objection(this);
    if (port.can_get() || port.try_get(value)) \`uvm_fatal("TRYGET","Empty source returned data")
    #3;
    if (!port.can_get() || !port.try_get(value) || value!=23 || port.can_get())
      \`uvm_fatal("TRYGET","Available data not consumed once")
    \`uvm_info("LAB","PASS: nonblocking get polls without waiting",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['nonblocking-get']),
  'uvm-cv-97': entry('獨立主範例：巢狀 Sequence start', 'tb_uvm_nested_start', 'nested_start_test',
    '情境：父序列用 start(sequencer,this) 啟動子序列；檢查子序列的 parent 與執行次數。',
    `class child_start_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(child_start_seq)
  int runs=0;
  function new(string name="child_start_seq"); super.new(name); endfunction
  task body();
    if (get_parent_sequence()==null) \`uvm_fatal("START","Parent sequence missing")
    runs++;
  endtask
endclass
class parent_start_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(parent_start_seq)
  child_start_seq child;
  function new(string name="parent_start_seq"); super.new(name); endfunction
  task body();
    child=child_start_seq::type_id::create("child");
    child.start(m_sequencer,this,100);
    if (child.runs!=1) \`uvm_fatal("START","Child did not finish before start returned")
  endtask
endclass
class nested_start_test extends uvm_test;
  \`uvm_component_utils(nested_start_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    parent_start_seq seq=parent_start_seq::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sqr);
    if (seq.child==null || seq.child.runs!=1) \`uvm_fatal("START","Nested sequence lost")
    \`uvm_info("LAB","PASS: nested sequence start completed synchronously",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-start']),
  'uvm-cv-98': entry('獨立主範例：uvm_do_with 子序列巨集', 'tb_uvm_do_with', 'do_with_test',
    '情境：父序列用 uvm_do_with 建立並約束子序列，驗證巨集完成子序列 body。',
    `class count_child_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(count_child_seq)
  rand int unsigned cycles;
  static int observed=0;
  constraint bounded { cycles inside {[1:4]}; }
  function new(string name="count_child_seq"); super.new(name); endfunction
  task body(); observed=cycles; endtask
endclass
class do_with_parent_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(do_with_parent_seq)
  count_child_seq child;
  function new(string name="do_with_parent_seq"); super.new(name); endfunction
  task body();
    \`uvm_do_with(child,{ cycles == 3; })
  endtask
endclass
class do_with_test extends uvm_test;
  \`uvm_component_utils(do_with_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    do_with_parent_seq seq=do_with_parent_seq::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sqr);
    if (seq.child==null || seq.child.cycles!=3 || count_child_seq::observed!=3)
      \`uvm_fatal("MACRO","do_with failed to create, constrain or start child")
    \`uvm_info("LAB","PASS: uvm_do_with constrained a child sequence",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-macros']),
  'uvm-cv-99': entry('獨立主範例：巨集內聯約束的外層變數', 'tb_uvm_macro_scope', 'macro_scope_test',
    '情境：父序列目標數值為 6；用 local:: 將該值傳入子序列的 inline constraint。',
    `class scoped_child_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(scoped_child_seq)
  rand int unsigned target;
  static int observed=0;
  function new(string name="scoped_child_seq"); super.new(name); endfunction
  task body(); observed=target; endtask
endclass
class scoped_parent_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(scoped_parent_seq)
  int unsigned desired=6;
  scoped_child_seq child;
  function new(string name="scoped_parent_seq"); super.new(name); endfunction
  task body();
    \`uvm_do_with(child,{ target == local::desired; })
  endtask
endclass
class macro_scope_test extends uvm_test;
  \`uvm_component_utils(macro_scope_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    scoped_parent_seq seq=scoped_parent_seq::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sqr);
    if (seq.child==null || seq.child.target!=6 || scoped_child_seq::observed!=6)
      \`uvm_fatal("SCOPE","Inline constraint missed outer desired value")
    \`uvm_info("LAB","PASS: local scope resolved in inline constraint",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-inline-constraint']),
  'uvm-cv-100': entry('獨立主範例：傳送預先建立的子序列', 'tb_uvm_preexisting_send', 'preexisting_send_test',
    '情境：父序列先建立並配置子序列的 mode，再用 uvm_send 執行原物件，避免重新建立覆蓋設定。',
    `class directed_child_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(directed_child_seq)
  int mode;
  static int observed=0;
  function new(string name="directed_child_seq"); super.new(name); endfunction
  task body(); observed=mode; endtask
endclass
class directed_parent_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(directed_parent_seq)
  directed_child_seq child, original;
  function new(string name="directed_parent_seq"); super.new(name); endfunction
  task body();
    child=directed_child_seq::type_id::create("child");
    original=child; child.mode=5;
    \`uvm_send(child)
    if (child!=original || child.mode!=5)
      \`uvm_fatal("SEND","Pre-existing sequence was replaced")
  endtask
endclass
class preexisting_send_test extends uvm_test;
  \`uvm_component_utils(preexisting_send_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    directed_parent_seq seq=directed_parent_seq::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sqr);
    if (directed_child_seq::observed!=5) \`uvm_fatal("SEND","Configured child did not run")
    \`uvm_info("LAB","PASS: uvm_send preserved a pre-existing child",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-action-macros'])
};
