import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmComponentLabs = {
  'uvm-cv-61': (() => {
    const lab=entry('獨立主範例：Monitor 取樣與 X 檢查', 'tb_uvm_monitor_x', 'monitor_x_test',
      '情境：monitor 在時脈邊緣取樣有效資料，若有 X/Z 則報錯；test 送出 0x5a 並檢查 subscriber 收到一次。',
      `interface sample_if(input bit clk);
  logic valid;
  logic [7:0] data;
endinterface
class checked_monitor extends uvm_monitor;
  \`uvm_component_utils(checked_monitor)
  virtual sample_if vif;
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual sample_if)::get(this,"","vif",vif))
      \`uvm_fatal("VIF", "Monitor interface missing")
    ap=new("ap",this);
  endfunction
  task run_phase(uvm_phase phase);
    forever begin
      @(posedge vif.clk);
      if (vif.valid) begin
        if ($isunknown(vif.data)) \`uvm_fatal("XDATA", "Unknown monitor sample")
        ap.write(int'(vif.data));
      end
    end
  endtask
endclass
class sample_sink extends uvm_subscriber #(int);
  \`uvm_component_utils(sample_sink)
  int count,last;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void write(int value); count++; last=value; endfunction
endclass
class monitor_x_test extends uvm_test;
  \`uvm_component_utils(monitor_x_test)
  virtual sample_if vif;
  checked_monitor monitor;
  sample_sink sink;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual sample_if)::get(this,"","vif",vif))
      \`uvm_fatal("VIF", "Test interface missing")
    monitor=checked_monitor::type_id::create("monitor",this);
    sink=sample_sink::type_id::create("sink",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    monitor.ap.connect(sink.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    @(negedge vif.clk); vif.data='h5a; vif.valid=1;
    @(posedge vif.clk); #1; vif.valid=0;
    if (sink.count!=1 || sink.last!='h5a)
      \`uvm_fatal("MONITOR", "Known sample was not captured")
    \`uvm_info("LAB", "PASS: monitor captured known data", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-monitor', 'x-check']);
    lab.code=lab.code.replace('module tb_uvm_monitor_x;\n',
      'module tb_uvm_monitor_x;\n  bit clk=0;\n  always #5 clk=~clk;\n  sample_if bus(clk);\n  initial begin bus.valid=0; bus.data=0; end\n');
    lab.code=lab.code.replace('initial begin run_test("monitor_x_test");',
      'initial begin uvm_config_db#(virtual sample_if)::set(null,"uvm_test_top*","vif",bus); run_test("monitor_x_test");');
    return lab;
  })(),
  'uvm-cv-62': entry('獨立主範例：兩個 Subscriber 同時接收交易', 'tb_uvm_subscribers', 'subscribers_test',
    '情境：同一 analysis port 同時連到覆蓋率 subscriber 與 CSV logger；test 發送 0、1 並核對兩者各收到兩筆。',
    `class binary_coverage extends uvm_subscriber #(int);
  \`uvm_component_utils(binary_coverage)
  int sample_value,count;
  covergroup cg;
    cp: coverpoint sample_value {bins zero={0}; bins one={1};}
  endgroup
  function new(string name, uvm_component parent);
    super.new(name,parent); cg=new();
  endfunction
  function void write(int value);
    sample_value=value; cg.sample(); count++;
  endfunction
endclass
class csv_logger extends uvm_subscriber #(int);
  \`uvm_component_utils(csv_logger)
  int fd,count;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void start_of_simulation_phase(uvm_phase phase);
    super.start_of_simulation_phase(phase);
    fd=$fopen("lab_samples.csv","w");
    if (fd==0) \`uvm_fatal("CSV", "Cannot open output")
    $fdisplay(fd,"value");
  endfunction
  function void write(int value);
    if (fd==0) \`uvm_fatal("CSV", "File not open")
    $fdisplay(fd,"%0d",value); count++;
  endfunction
  function void final_phase(uvm_phase phase);
    if (fd!=0) $fclose(fd);
    super.final_phase(phase);
  endfunction
endclass
class subscribers_test extends uvm_test;
  \`uvm_component_utils(subscribers_test)
  uvm_analysis_port #(int) ap;
  binary_coverage coverage;
  csv_logger logger;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap=new("ap",this);
    coverage=binary_coverage::type_id::create("coverage",this);
    logger=csv_logger::type_id::create("logger",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    ap.connect(coverage.analysis_export);
    ap.connect(logger.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    ap.write(0); ap.write(1);
    if (coverage.count!=2 || logger.count!=2 || coverage.cg.get_inst_coverage()<100.0)
      \`uvm_fatal("SUBSCRIBER", "Broadcast or coverage incomplete")
    \`uvm_info("LAB", "PASS: coverage and CSV subscribers received both samples", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-subscriber', 'analysis-broadcast', 'functional-coverage']),
  'uvm-cv-63': entry('獨立主範例：標準與自訂 Sequencer', 'tb_uvm_sequencers', 'sequencers_test',
    '情境：標準 sequencer 和帶配置值的自訂 sequencer 各啟動一筆交易；各自 driver 計數並核對總值。',
    `class sq_item extends uvm_sequence_item;
  \`uvm_object_utils(sq_item)
  int value;
  function new(string name="sq_item"); super.new(name); endfunction
endclass
class configured_sequencer extends uvm_sequencer #(sq_item);
  \`uvm_component_utils(configured_sequencer)
  int configured_value=9;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class sq_sequence extends uvm_sequence #(sq_item);
  \`uvm_object_utils(sq_sequence)
  int value;
  function new(string name="sq_sequence"); super.new(name); endfunction
  task body();
    sq_item item=sq_item::type_id::create("item");
    start_item(item); item.value=value; finish_item(item);
  endtask
endclass
class sq_driver extends uvm_driver #(sq_item);
  \`uvm_component_utils(sq_driver)
  int count,last;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); count++; last=req.value; seq_item_port.item_done();
    end
  endtask
endclass
class sequencers_test extends uvm_test;
  \`uvm_component_utils(sequencers_test)
  uvm_sequencer #(sq_item) standard;
  configured_sequencer custom;
  sq_driver first, second;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    standard=uvm_sequencer#(sq_item)::type_id::create("standard",this);
    custom=configured_sequencer::type_id::create("custom",this);
    first=sq_driver::type_id::create("first",this);
    second=sq_driver::type_id::create("second",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    first.seq_item_port.connect(standard.seq_item_export);
    second.seq_item_port.connect(custom.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    sq_sequence a=sq_sequence::type_id::create("a");
    sq_sequence b=sq_sequence::type_id::create("b");
    phase.raise_objection(this);
    a.value=3; b.value=custom.configured_value;
    a.start(standard); b.start(custom);
    if (first.count!=1 || first.last!=3 || second.count!=1 || second.last!=9)
      \`uvm_fatal("SEQUENCER", "Sequencer routing mismatch")
    \`uvm_info("LAB", "PASS: standard and custom sequencers", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-sequencer', 'custom-sequencer']),
  'uvm-cv-64': entry('獨立主範例：Sequence 生命週期與 Response Handler', 'tb_uvm_sequence_lifecycle', 'lifecycle_test',
    '情境：sequence 記錄 pre_start、pre_body、body、post_body、post_start，driver 回傳一筆 response；test 核對所有階段與回覆。',
    `class life_item extends uvm_sequence_item;
  \`uvm_object_utils(life_item)
  int value;
  function new(string name="life_item"); super.new(name); endfunction
endclass
class life_sequence extends uvm_sequence #(life_item);
  \`uvm_object_utils(life_sequence)
  bit [4:0] stages;
  int responses;
  function new(string name="life_sequence");
    super.new(name); use_response_handler(1);
  endfunction
  task pre_start(); stages[0]=1; endtask
  task pre_body(); stages[1]=1; endtask
  task body();
    life_item item=life_item::type_id::create("item");
    stages[2]=1;
    start_item(item); item.value=12; finish_item(item);
  endtask
  task post_body(); stages[3]=1; endtask
  task post_start(); stages[4]=1; endtask
  function void response_handler(uvm_sequence_item response);
    life_item item;
    if (!$cast(item,response) || item.value!=13)
      \`uvm_fatal("RESPONSE", "Driver response mismatch")
    responses++;
  endfunction
endclass
class life_driver extends uvm_driver #(life_item);
  \`uvm_component_utils(life_driver)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    life_item rsp;
    forever begin
      seq_item_port.get_next_item(req);
      rsp=life_item::type_id::create("rsp");
      rsp.set_id_info(req); rsp.value=req.value+1;
      seq_item_port.item_done(rsp);
    end
  endtask
endclass
class lifecycle_test extends uvm_test;
  \`uvm_component_utils(lifecycle_test)
  uvm_sequencer #(life_item) sequencer;
  life_driver driver;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer=uvm_sequencer#(life_item)::type_id::create("sequencer",this);
    driver=life_driver::type_id::create("driver",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    life_sequence seq=life_sequence::type_id::create("seq");
    phase.raise_objection(this); seq.start(sequencer); #1;
    if (seq.stages!=5'b11111 || seq.responses!=1)
      \`uvm_fatal("LIFECYCLE", "Callback order or response missing")
    \`uvm_info("LAB", "PASS: sequence lifecycle and response", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-lifecycle', 'response-handler']),
  'uvm-cv-65': entry('獨立主範例：Test 循序與平行啟動 Sequence', 'tb_uvm_launch', 'launch_test',
    '情境：第一支 sequence 先送 1；接著兩支 sequence 並行送 2、3。driver 累計三筆、總和 6。',
    `class launch_item extends uvm_sequence_item;
  \`uvm_object_utils(launch_item)
  int value;
  function new(string name="launch_item"); super.new(name); endfunction
endclass
class launch_sequence extends uvm_sequence #(launch_item);
  \`uvm_object_utils(launch_sequence)
  int value;
  function new(string name="launch_sequence"); super.new(name); endfunction
  task body();
    launch_item item=launch_item::type_id::create("item");
    start_item(item); item.value=value; finish_item(item);
  endtask
endclass
class launch_driver extends uvm_driver #(launch_item);
  \`uvm_component_utils(launch_driver)
  int count,sum;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req); count++; sum+=req.value; seq_item_port.item_done();
    end
  endtask
endclass
class launch_test extends uvm_test;
  \`uvm_component_utils(launch_test)
  uvm_sequencer #(launch_item) sequencer;
  launch_driver driver;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer=uvm_sequencer#(launch_item)::type_id::create("sequencer",this);
    driver=launch_driver::type_id::create("driver",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    launch_sequence first=launch_sequence::type_id::create("first");
    launch_sequence second=launch_sequence::type_id::create("second");
    launch_sequence third=launch_sequence::type_id::create("third");
    phase.raise_objection(this);
    first.value=1; second.value=2; third.value=3;
    first.start(sequencer);
    fork second.start(sequencer); third.start(sequencer); join
    if (driver.count!=3 || driver.sum!=6)
      \`uvm_fatal("LAUNCH", "Sequential/parallel launch mismatch")
    \`uvm_info("LAB", "PASS: three sequence items launched", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence-launch', 'concurrent-sequences']),
  'uvm-cv-66': entry('獨立主範例：初始化追蹤 Scoreboard', 'tb_uvm_refmem', 'refmem_test',
    '情境：對尚未寫入位址讀取時預期 reset 值 0；寫入 42 後再讀應得 42。scoreboard 記錄未初始化讀取次數。',
    `class memory_operation extends uvm_sequence_item;
  \`uvm_object_utils(memory_operation)
  bit write_op;
  int address,value;
  function new(string name="memory_operation"); super.new(name); endfunction
endclass
class memory_scoreboard extends uvm_scoreboard;
  \`uvm_component_utils(memory_scoreboard)
  uvm_analysis_imp #(memory_operation, memory_scoreboard) obs_imp;
  int shadow_mem[int];
  int reads, uninitialized_reads;
  function new(string inst = "memory_scoreboard", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    obs_imp = new("obs_imp", this);
  endfunction
  function void write(memory_operation op);
    int expected_val;
    if (op.write_op) begin
      shadow_mem[op.address] = op.value;
    end else begin
      reads++;
      if (!shadow_mem.exists(op.address)) begin
        expected_val = 0;
        uninitialized_reads++;
      end else begin
        expected_val = shadow_mem[op.address];
      end
      if (op.value != expected_val)
        \`uvm_fatal("REFMEM_CHK", "Observed read data diverged from shadow memory")
    end
  endfunction
endclass
class refmem_test extends uvm_test;
  \`uvm_component_utils(refmem_test)
  uvm_analysis_port #(memory_operation) actual_port;
  memory_scoreboard sb;
  function new(string inst = "refmem_test", uvm_component owner = null);
    super.new(inst, owner);
  endfunction
  function void build_phase(uvm_phase ph);
    super.build_phase(ph);
    actual_port = new("actual_port", this);
    sb = memory_scoreboard::type_id::create("sb", this);
  endfunction
  function void connect_phase(uvm_phase ph);
    actual_port.connect(sb.obs_imp);
  endfunction
  task run_phase(uvm_phase ph);
    memory_operation op = memory_operation::type_id::create("op");
    ph.raise_objection(this);
    op.address = 3; op.write_op = 0; op.value = 0; actual_port.write(op);
    op.write_op = 1; op.value = 42; actual_port.write(op);
    op.write_op = 0; op.value = 42; actual_port.write(op);
    if (sb.reads != 2 || sb.uninitialized_reads != 1 || sb.shadow_mem[3] != 42)
      \`uvm_fatal("REFMEM_CHK", "Shadow memory bookkeeping mismatch")
    \`uvm_info("LAB", "PASS: reset read then written read", UVM_LOW)
    ph.drop_objection(this);
  endtask
endclass`, ['uvm-scoreboard', 'reference-memory']),
  'uvm-cv-67': entry('獨立主範例：Active／Passive Agent 結構', 'tb_uvm_modes', 'agent_modes_test',
    '情境：同一 agent 類別建立 active 與 passive 兩個實例；兩者都有 monitor，只有 active 實例有 driver 與 sequencer。',
    `class agent_item extends uvm_sequence_item;
  \`uvm_object_utils(agent_item)
  function new(string name="agent_item"); super.new(name); endfunction
endclass
class agent_monitor extends uvm_monitor;
  \`uvm_component_utils(agent_monitor)
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); ap=new("ap",this);
  endfunction
endclass
class agent_driver extends uvm_driver #(agent_item);
  \`uvm_component_utils(agent_driver)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
endclass
class switchable_agent extends uvm_agent;
  \`uvm_component_utils(switchable_agent)
  agent_monitor monitor;
  agent_driver driver;
  uvm_sequencer #(agent_item) sequencer;
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap=new("ap",this);
    monitor=agent_monitor::type_id::create("monitor",this);
    if (get_is_active()==UVM_ACTIVE) begin
      driver=agent_driver::type_id::create("driver",this);
      sequencer=uvm_sequencer#(agent_item)::type_id::create("sequencer",this);
    end
  endfunction
  function void connect_phase(uvm_phase phase);
    monitor.ap.connect(ap);
    if (get_is_active()==UVM_ACTIVE)
      driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
endclass
class agent_modes_test extends uvm_test;
  \`uvm_component_utils(agent_modes_test)
  switchable_agent active_agent,passive_agent;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(uvm_active_passive_enum)::set(this,"passive_agent","is_active",UVM_PASSIVE);
    active_agent=switchable_agent::type_id::create("active_agent",this);
    passive_agent=switchable_agent::type_id::create("passive_agent",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (active_agent.driver==null || active_agent.sequencer==null ||
        active_agent.monitor==null || passive_agent.driver!=null ||
        passive_agent.sequencer!=null || passive_agent.monitor==null)
      \`uvm_fatal("AGENT", "Active/passive component topology wrong")
    \`uvm_info("LAB", "PASS: active and passive agents have expected parts", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-agent', 'active-passive']),
  'uvm-cv-68': entry('獨立主範例：Env 封裝廣播與比對', 'tb_uvm_env_bundle', 'env_bundle_test',
    '情境：env 建立 producer、scoreboard 與 coverage subscriber；producer 廣播 7，後兩者各收到一次。',
    `class env_producer extends uvm_monitor;
  \`uvm_component_utils(env_producer)
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); ap=new("ap",this);
  endfunction
  task run_phase(uvm_phase phase); #1; ap.write(7); endtask
endclass
class env_receiver extends uvm_subscriber #(int);
  \`uvm_component_utils(env_receiver)
  int count,last,sampled_val;
  covergroup cg;
    cp: coverpoint sampled_val {bins expected_sample={7};}
  endgroup
  function new(string name, uvm_component parent);
    super.new(name,parent); cg=new();
  endfunction
  function void write(int value);
    count++; last=value; sampled_val=value; cg.sample();
  endfunction
endclass
class bundled_env extends uvm_env;
  \`uvm_component_utils(bundled_env)
  env_producer agent_monitor;
  env_receiver scoreboard,coverage;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    agent_monitor=env_producer::type_id::create("agent_monitor",this);
    scoreboard=env_receiver::type_id::create("scoreboard",this);
    coverage=env_receiver::type_id::create("coverage",this);
  endfunction
  function void connect_phase(uvm_phase phase);
    agent_monitor.ap.connect(scoreboard.analysis_export);
    agent_monitor.ap.connect(coverage.analysis_export);
  endfunction
endclass
class env_bundle_test extends uvm_test;
  \`uvm_component_utils(env_bundle_test)
  bundled_env env;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); env=bundled_env::type_id::create("env",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #2;
    if (env.scoreboard.count!=1 || env.coverage.count!=1 ||
        env.scoreboard.last!=7 || env.coverage.last!=7 ||
        env.coverage.cg.get_inst_coverage()<100.0)
      \`uvm_fatal("ENV", "Environment fanout failed")
    \`uvm_info("LAB", "PASS: env connected both consumers", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-env', 'analysis-fanout']),
  'uvm-cv-69': entry('獨立主範例：Base Test 與壓力測試繼承', 'tb_uvm_stress', 'stress_test',
    '情境：base test 建立計數環境；stress test 覆寫 run_phase 執行四次操作，report_phase 核對並輸出結果。',
    `class counting_env extends uvm_env;
  \`uvm_component_utils(counting_env)
  int operations;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void transact(int value); operations+=value; endfunction
endclass
class base_test extends uvm_test;
  \`uvm_component_utils(base_test)
  counting_env env;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); env=counting_env::type_id::create("env",this);
  endfunction
endclass
class stress_test extends base_test;
  \`uvm_component_utils(stress_test)
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    repeat (4) env.transact(1);
    phase.drop_objection(this);
  endtask
  function void report_phase(uvm_phase phase);
    super.report_phase(phase);
    if (env.operations!=4) \`uvm_fatal("STRESS", "Operation count wrong")
    \`uvm_info("LAB", "PASS: derived stress test ran four operations", UVM_NONE)
  endfunction
endclass`, ['uvm-test', 'test-inheritance']),
  'uvm-cv-70': (() => {
    const lab=entry('獨立主範例：Top 注入兩個 Virtual Interface', 'tb_uvm_top', 'top_test',
      '情境：testbench top 建立兩個獨立介面，精準注入 left/right 元件路徑；test 核對兩者沒有拿錯 handle。可加 +DUMP_WAVE 輸出波形。',
      `interface endpoint_if;
  logic [7:0] data;
endinterface
class interface_endpoint extends uvm_component;
  \`uvm_component_utils(interface_endpoint)
  virtual endpoint_if vif;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual endpoint_if)::get(this,"","vif",vif))
      \`uvm_fatal("VIF", "Endpoint interface missing")
  endfunction
endclass
class top_test extends uvm_test;
  \`uvm_component_utils(top_test)
  interface_endpoint left,right;
  function new(string name, uvm_component parent); super.new(name,parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    left=interface_endpoint::type_id::create("left",this);
    right=interface_endpoint::type_id::create("right",this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (left.vif.data!=8'd11 || right.vif.data!=8'd22)
      \`uvm_fatal("TOP", "Interfaces crossed between endpoints")
    \`uvm_info("LAB", "PASS: two virtual interfaces injected by path", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['testbench-top', 'virtual-interface']);
    lab.code=lab.code.replace('module tb_uvm_top;\n',
      'module tb_uvm_top;\n  endpoint_if bus_left();\n  endpoint_if bus_right();\n  initial if ($test$plusargs("DUMP_WAVE")) begin $dumpfile("lab.vcd"); $dumpvars(0,tb_uvm_top); end\n');
    lab.code=lab.code.replace('initial begin run_test("top_test");',
      'initial begin bus_left.data=11; bus_right.data=22; uvm_config_db#(virtual endpoint_if)::set(null,"uvm_test_top.left","vif",bus_left); uvm_config_db#(virtual endpoint_if)::set(null,"uvm_test_top.right","vif",bus_right); run_test("top_test");');
    return lab;
  })()
};
