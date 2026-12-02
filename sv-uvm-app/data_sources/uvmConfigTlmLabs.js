import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmConfigTlmLabs = {
  'uvm-cv-81': entry('獨立主範例：單一實例 Factory 覆寫', 'tb_uvm_instance_override', 'override_test',
    '情境：同型別建立兩個 agent，只覆寫右側實例；同時證明 factory create 會套用規則。',
    `class basic_agent extends uvm_agent;
  \`uvm_component_utils(basic_agent)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class fast_agent extends basic_agent;
  \`uvm_component_utils(fast_agent)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class override_env extends uvm_env;
  \`uvm_component_utils(override_env)
  basic_agent left_agent, right_agent;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left_agent=basic_agent::type_id::create("left_agent",this);
    right_agent=basic_agent::type_id::create("right_agent",this);
  endfunction
endclass
class override_test extends uvm_test;
  \`uvm_component_utils(override_test)
  override_env env;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    set_inst_override_by_type("env.right_agent",basic_agent::get_type(),fast_agent::get_type());
    env=override_env::type_id::create("env",this);
  endfunction
  task run_phase(uvm_phase phase);
    fast_agent fast;
    phase.raise_objection(this);
    if ($cast(fast,env.left_agent) || !$cast(fast,env.right_agent))
      \`uvm_fatal("FACTORY","Instance override affected wrong agent")
    \`uvm_info("LAB","PASS: only right agent was factory-overridden",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['factory-instance-override']),
  'uvm-cv-82': entry('獨立主範例：多個從屬元件共用配置型別', 'tb_uvm_component_config', 'config_object_test',
    '情境：兩個從屬 agent 各取得獨立配置物件；檢查 ID 與位址不會交叉污染。',
    `class slave_cfg extends uvm_object;
  \`uvm_object_utils(slave_cfg)
  int id;
  bit [31:0] base_addr;
  function new(string name="slave_cfg"); super.new(name); endfunction
endclass
class slave_agent extends uvm_agent;
  \`uvm_component_utils(slave_agent)
  slave_cfg cfg;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(slave_cfg)::get(this,"","cfg",cfg) || cfg==null)
      \`uvm_fatal("CFG","Missing slave configuration")
  endfunction
endclass
class config_object_test extends uvm_test;
  \`uvm_component_utils(config_object_test)
  slave_cfg first_cfg, second_cfg;
  slave_agent first, second;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    first_cfg=slave_cfg::type_id::create("first_cfg");
    second_cfg=slave_cfg::type_id::create("second_cfg");
    first_cfg.id=0; first_cfg.base_addr='h1000;
    second_cfg.id=1; second_cfg.base_addr='h2000;
    uvm_config_db#(slave_cfg)::set(this,"first","cfg",first_cfg);
    uvm_config_db#(slave_cfg)::set(this,"second","cfg",second_cfg);
    first=slave_agent::type_id::create("first",this);
    second=slave_agent::type_id::create("second",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (first.cfg==second.cfg || first.cfg.id!=0 || second.cfg.id!=1 ||
        first.cfg.base_addr!='h1000 || second.cfg.base_addr!='h2000)
      \`uvm_fatal("CFG","Per-agent configuration mismatch")
    \`uvm_info("LAB","PASS: per-agent configuration objects remain independent",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['config-object']),
  'uvm-cv-83': entry('獨立主範例：Resource DB 寫入與更新', 'tb_uvm_resource_probe', 'resource_probe_test',
    '情境：先確認資源不存在，再依 scope 寫入、讀取與更新，並驗證不同型別不會誤取。',
    `class resource_probe_test extends uvm_test;
  \`uvm_component_utils(resource_probe_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    int value;
    string wrong_type;
    phase.raise_objection(this);
    if (uvm_resource_db#(int)::read_by_name("LAB_SCOPE","limit",value,this))
      \`uvm_fatal("RES","Resource unexpectedly present")
    uvm_resource_db#(int)::set("LAB_SCOPE","limit",5,this);
    if (!uvm_resource_db#(int)::read_by_name("LAB_SCOPE","limit",value,this) || value!=5)
      \`uvm_fatal("RES","Initial resource read failed")
    if (!uvm_resource_db#(int)::write_by_name("LAB_SCOPE","limit",9,this))
      \`uvm_fatal("RES","Resource update failed")
    if (!uvm_resource_db#(int)::read_by_name("LAB_SCOPE","limit",value,this) || value!=9 ||
        uvm_resource_db#(string)::read_by_name("LAB_SCOPE","limit",wrong_type,this))
      \`uvm_fatal("RES","Resource type or updated value mismatch")
    \`uvm_info("LAB","PASS: scoped resource typed read and update",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['resource-db']),
  'uvm-cv-84': entry('獨立主範例：Config DB 四種操作', 'tb_uvm_config_methods', 'config_methods_test',
    '情境：leaf 先使用 exists/get 讀取初值，等待 test 於 4ns 更新設定後再驗證 wait_modified。',
    `class config_watcher extends uvm_component;
  \`uvm_component_utils(config_watcher)
  int initial_value, final_value;
  bit saw_update;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(int)::exists(this,"","limit") ||
        !uvm_config_db#(int)::get(this,"","limit",initial_value))
      \`uvm_fatal("CONFIG","Initial setting absent")
  endfunction
  task run_phase(uvm_phase phase);
    uvm_config_db#(int)::wait_modified(this,"","limit");
    if (!uvm_config_db#(int)::get(this,"","limit",final_value))
      \`uvm_fatal("CONFIG","Updated setting unreadable")
    saw_update=1;
  endtask
endclass
class config_methods_test extends uvm_test;
  \`uvm_component_utils(config_methods_test)
  config_watcher watcher;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this,"watcher","limit",3);
    watcher=config_watcher::type_id::create("watcher",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #4; uvm_config_db#(int)::set(this,"watcher","limit",7);
    #1;
    if (watcher.initial_value!=3 || !watcher.saw_update || watcher.final_value!=7)
      \`uvm_fatal("CONFIG","wait_modified update mismatch")
    \`uvm_info("LAB","PASS: set/get/exists/wait_modified",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['config-db-wait-modified']),
  'uvm-cv-85': entry('獨立主範例：Sequence 依 Sequencer 讀取配置', 'tb_uvm_sequence_config', 'sequence_config_test',
    '情境：test 對 sequencer 設定筆數，sequence 以 m_sequencer 作為配置查詢脈絡並累計工作筆數。',
    `class configured_seq extends uvm_sequence #(uvm_sequence_item);
  \`uvm_object_utils(configured_seq)
  int count_seen;
  function new(string name="configured_seq"); super.new(name); endfunction
  task body();
    int count;
    if (m_sequencer==null ||
        !uvm_config_db#(int)::get(m_sequencer,"","repeat_count",count))
      \`uvm_fatal("SEQCFG","Sequence could not read sequencer configuration")
    repeat(count) count_seen++;
  endtask
endclass
class sequence_config_test extends uvm_test;
  \`uvm_component_utils(sequence_config_test)
  uvm_sequencer #(uvm_sequence_item) sqr;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this,"sqr","repeat_count",4);
    sqr=uvm_sequencer#(uvm_sequence_item)::type_id::create("sqr",this);
  endfunction
  task run_phase(uvm_phase phase);
    configured_seq seq=configured_seq::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sqr);
    if (seq.count_seen!=4) \`uvm_fatal("SEQCFG","Sequence config not applied")
    \`uvm_info("LAB","PASS: sequence read its sequencer-scoped config",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-config-db']),
  'uvm-cv-86': entry('獨立主範例：雙向 Blocking Transport', 'tb_uvm_transport', 'transport_test',
    '情境：requester 送出數值 12，responder 在 transport 中計算並回傳 25；連線與回應同檔完成。',
    `class transport_requester extends uvm_component;
  \`uvm_component_utils(transport_requester)
  uvm_blocking_transport_port #(int,int) port;
  int answer;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); port=new("port",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    port.transport(12,answer);
    if (answer!=25) \`uvm_fatal("TRANSPORT","Bad response")
    \`uvm_info("LAB","PASS: request and response via transport",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass
class transport_responder extends uvm_component;
  \`uvm_component_utils(transport_responder)
  uvm_blocking_transport_imp #(int,int,transport_responder) imp;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); imp=new("imp",this);
  endfunction
  task transport(input int req, output int rsp);
    #2; rsp=2*req+1;
  endtask
endclass
class transport_test extends uvm_test;
  \`uvm_component_utils(transport_test)
  transport_requester requester;
  transport_responder responder;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    requester=transport_requester::type_id::create("requester",this);
    responder=transport_responder::type_id::create("responder",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    requester.port.connect(responder.imp);
  endfunction
endclass`, ['blocking-transport']),
  'uvm-cv-87': entry('獨立主範例：Blocking Put 背壓', 'tb_uvm_blocking_put', 'blocking_put_test',
    '情境：producer 連續送出三個整數，consumer 每次需 3ns；驗證第三筆完成於 9ns。',
    `class put_source extends uvm_component;
  \`uvm_component_utils(put_source)
  uvm_blocking_put_port #(int) port;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); port=new("port",this); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    for (int i=0;i<3;i++) port.put(i+1);
    if ($time!=9) \`uvm_fatal("PUT","Producer was not back-pressured")
    \`uvm_info("LAB","PASS: three blocking puts consumed in 9ns",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass
class put_sink extends uvm_component;
  \`uvm_component_utils(put_sink)
  uvm_blocking_put_imp #(int,put_sink) imp;
  int count=0, sum=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  task put(int value); #3; count++; sum+=value; endtask
endclass
class blocking_put_test extends uvm_test;
  \`uvm_component_utils(blocking_put_test)
  put_source source;
  put_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    source=put_source::type_id::create("source",this);
    sink=put_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase); source.port.connect(sink.imp); endfunction
  function void check_phase(uvm_phase phase);
    if (sink.count!=3 || sink.sum!=6) \`uvm_fatal("PUT","Missing or corrupted puts")
  endfunction
endclass`, ['blocking-put']),
  'uvm-cv-88': entry('獨立主範例：Blocking Get 與 Peek', 'tb_uvm_get_peek', 'get_peek_test',
    '情境：consumer 先預覽 7 再正式取出 7，接著取出 8；驗證 peek 不消耗資料。',
    `class get_source extends uvm_component;
  \`uvm_component_utils(get_source)
  uvm_blocking_get_peek_imp #(int,get_source) imp;
  int values[$];
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); imp=new("imp",this);
    values.push_back(7); values.push_back(8);
  endfunction
  task get(output int value);
    if (values.size()==0) \`uvm_fatal("GET","Queue empty")
    value=values.pop_front();
  endtask
  task peek(output int value);
    if (values.size()==0) \`uvm_fatal("PEEK","Queue empty")
    value=values[0];
  endtask
endclass
class get_consumer extends uvm_component;
  \`uvm_component_utils(get_consumer)
  uvm_blocking_get_peek_port #(int) port;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); port=new("port",this); endfunction
  task run_phase(uvm_phase phase);
    int preview, first, second;
    phase.raise_objection(this);
    port.peek(preview); port.get(first); port.get(second);
    if (preview!=7 || first!=7 || second!=8)
      \`uvm_fatal("GET","Peek consumed data or get order changed")
    \`uvm_info("LAB","PASS: peek leaves the next get unchanged",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass
class get_peek_test extends uvm_test;
  \`uvm_component_utils(get_peek_test)
  get_source source;
  get_consumer consumer;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    source=get_source::type_id::create("source",this);
    consumer=get_consumer::type_id::create("consumer",this);
  endfunction
  function void connect_phase(uvm_phase phase); consumer.port.connect(source.imp); endfunction
endclass`, ['blocking-get-peek']),
  'uvm-cv-89': entry('獨立主範例：有界 TLM FIFO 水位與清除', 'tb_uvm_fifo_watermark', 'fifo_watermark_test',
    '情境：深度 2 的 FIFO 寫入兩筆後應滿載；取出一筆再清除，最後應為空。',
    `class fifo_watermark_test extends uvm_test;
  \`uvm_component_utils(fifo_watermark_test)
  uvm_tlm_fifo #(int) fifo;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); fifo=new("fifo",this,2);
  endfunction
  task run_phase(uvm_phase phase);
    int value;
    phase.raise_objection(this);
    fifo.put(11); fifo.put(22);
    if (fifo.used()!=2 || !fifo.is_full()) \`uvm_fatal("FIFO","Full-state mismatch")
    fifo.get(value);
    if (value!=11 || fifo.used()!=1 || fifo.is_full()) \`uvm_fatal("FIFO","Get-state mismatch")
    fifo.flush();
    if (fifo.used()!=0 || !fifo.is_empty()) \`uvm_fatal("FIFO","Flush failed")
    \`uvm_info("LAB","PASS: bounded FIFO watermarks and flush",UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-fifo']),
  'uvm-cv-90': entry('獨立主範例：跨階層 TLM Port 轉接', 'tb_uvm_hierarchical_tlm', 'hierarchical_tlm_test',
    '情境：內層 source 連到父層 port，父層 port 再接外部 sink；驗證連線方向與資料到達。',
    `class inner_source extends uvm_component;
  \`uvm_component_utils(inner_source)
  uvm_blocking_put_port #(int) port;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); port=new("port",this); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    port.put(42);
    phase.drop_objection(this);
  endtask
endclass
class source_wrapper extends uvm_component;
  \`uvm_component_utils(source_wrapper)
  inner_source source;
  uvm_blocking_put_port #(int) outward;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    source=inner_source::type_id::create("source",this);
    outward=new("outward",this);
  endfunction
  function void connect_phase(uvm_phase phase); source.port.connect(outward); endfunction
endclass
class outer_sink extends uvm_component;
  \`uvm_component_utils(outer_sink)
  uvm_blocking_put_imp #(int,outer_sink) imp;
  int received=0;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase); super.build_phase(phase); imp=new("imp",this); endfunction
  task put(int value); received=value; endtask
endclass
class hierarchical_tlm_test extends uvm_test;
  \`uvm_component_utils(hierarchical_tlm_test)
  source_wrapper wrapper;
  outer_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    wrapper=source_wrapper::type_id::create("wrapper",this);
    sink=outer_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase); wrapper.outward.connect(sink.imp); endfunction
  function void check_phase(uvm_phase phase);
    if (sink.received!=42) \`uvm_fatal("TLM","Hierarchical port path dropped transaction")
    \`uvm_info("LAB","PASS: child-to-parent-to-sink TLM path",UVM_LOW)
  endfunction
endclass`, ['hierarchical-tlm'])
};
