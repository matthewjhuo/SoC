import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmPhasingLabs = {
  'uvm-ch11': entry('獨立主範例：Build、Connect 與拓撲檢查', 'tb_uvm_phases', 'topology_test',
    '情境：test 建立 env；env 建立 leaf，connect_phase 設旗標，end_of_elaboration_phase 核對階層及接線。',
    `class phase_leaf extends uvm_component;
  \`uvm_component_utils(phase_leaf)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class phase_env extends uvm_env;
  \`uvm_component_utils(phase_env)
  phase_leaf leaf;
  bit connected;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    leaf = phase_leaf::type_id::create("leaf", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    super.connect_phase(phase);
    connected = 1;
  endfunction
endclass
class topology_test extends uvm_test;
  \`uvm_component_utils(topology_test)
  phase_env env;
  bit checked;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    env = phase_env::type_id::create("env", this);
  endfunction
  function void end_of_elaboration_phase(uvm_phase phase);
    super.end_of_elaboration_phase(phase);
    if (!env.connected || env.leaf.get_full_name() != "uvm_test_top.env.leaf")
      \`uvm_fatal("TOPOLOGY", "Build or connect phase incomplete")
    checked = 1;
  endfunction
  function void start_of_simulation_phase(uvm_phase phase);
    super.start_of_simulation_phase(phase);
    if (!checked) \`uvm_fatal("PHASE", "Elaboration check did not run")
    \`uvm_info("LAB", "PASS: build, connect, elaboration order", UVM_LOW)
  endfunction
endclass`, ['uvm-phasing', 'component-topology']),
  'uvm-ch12': entry('獨立主範例：Reset／Configure／Main／Shutdown 子階段', 'tb_uvm_runtime', 'runtime_test',
    '情境：四個 runtime task phase 依序置位；shutdown_phase 核對前段結果。每個 task phase 自行管理 objection。',
    `class runtime_test extends uvm_test;
  \`uvm_component_utils(runtime_test)
  bit reset_done, configured, main_done;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task reset_phase(uvm_phase phase);
    phase.raise_objection(this);
    #1; reset_done = 1;
    phase.drop_objection(this);
  endtask
  task configure_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (!reset_done) \`uvm_fatal("ORDER", "Configure preceded reset")
    #1; configured = 1;
    phase.drop_objection(this);
  endtask
  task main_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (!configured) \`uvm_fatal("ORDER", "Main preceded configure")
    #1; main_done = 1;
    phase.drop_objection(this);
  endtask
  task shutdown_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (!main_done) \`uvm_fatal("ORDER", "Shutdown preceded main")
    \`uvm_info("LAB", "PASS: runtime phase order", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['runtime-subphases']),
  'uvm-ch13': entry('獨立主範例：Main Phase 跳回 Reset 一次', 'tb_uvm_jump', 'jump_test',
    '情境：main_phase 偵測需重新初始化時跳回 reset_phase；第二次進入 main_phase 後驗證重置次數並完成，避免無限跳轉。',
    `class jump_test extends uvm_test;
  \`uvm_component_utils(jump_test)
  int reset_count, main_count;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task reset_phase(uvm_phase phase);
    phase.raise_objection(this);
    reset_count++;
    #1;
    phase.drop_objection(this);
  endtask
  task main_phase(uvm_phase phase);
    phase.raise_objection(this);
    main_count++;
    if (main_count == 1) begin
      phase.jump(uvm_reset_phase::get());
    end else begin
      if (reset_count != 2 || main_count != 2)
        \`uvm_fatal("JUMP", "Reset was not repeated exactly once")
      \`uvm_info("LAB", "PASS: main phase jumped to reset once", UVM_LOW)
    end
    phase.drop_objection(this);
  endtask
endclass`, ['phase-jump', 'reset-on-the-fly']),
  'uvm-ch14': entry('獨立主範例：自訂 Training Phase 與獨立 Domain', 'tb_uvm_domain', 'domain_test',
    '情境：worker 配置至獨立 domain；在 reset 與 configure 間插入 training_phase，並於 test 的 run_phase 檢查它確實執行。',
    `class training_worker extends uvm_component;
  \`uvm_component_utils(training_worker)
  int trained;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task do_training(); #1; trained++; endtask
endclass
class training_phase extends uvm_task_phase;
  local static training_phase instance;
  function new(string name="training"); super.new(name); endfunction
  static function training_phase get();
    if (instance == null) instance = new();
    return instance;
  endfunction
  task exec_task(uvm_component comp, uvm_phase phase);
    training_worker worker;
    if ($cast(worker, comp)) begin
      phase.raise_objection(worker);
      worker.do_training();
      phase.drop_objection(worker);
    end
  endtask
endclass
class domain_test extends uvm_test;
  \`uvm_component_utils(domain_test)
  training_worker worker;
  uvm_domain training_domain;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    worker = training_worker::type_id::create("worker", this);
    training_domain = new("training_domain");
    uvm_domain::add_uvm_phases(training_domain);
    training_domain.add(training_phase::get(), null, uvm_reset_phase::get(), uvm_configure_phase::get());
    worker.set_domain(training_domain);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #5;
    if (worker.trained != 1) \`uvm_fatal("DOMAIN", "Custom training phase did not run")
    \`uvm_info("LAB", "PASS: isolated domain ran training once", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['custom-phase', 'phase-domain']),
  'uvm-ch15': entry('獨立主範例：Objection Drain Time 等待收尾', 'tb_uvm_drain', 'drain_test',
    '情境：test 於 0ns 降下 objection，但設定 3ns drain time；worker 於 2ns 完成清理，check_phase 驗證未過早結束。',
    `class cleanup_worker extends uvm_component;
  \`uvm_component_utils(cleanup_worker)
  bit completed;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase); #2; completed = 1; endtask
endclass
class drain_test extends uvm_test;
  \`uvm_component_utils(drain_test)
  cleanup_worker worker;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); worker = cleanup_worker::type_id::create("worker", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    phase.phase_done.set_drain_time(this, 3ns);
    phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    super.check_phase(phase);
    if (!worker.completed) \`uvm_fatal("DRAIN", "Cleanup was terminated too early")
    \`uvm_info("LAB", "PASS: drain time preserved cleanup", UVM_LOW)
  endfunction
endclass`, ['objection', 'drain-time']),
  'uvm-ch16': entry('獨立主範例：Heartbeat 監控兩個元件', 'tb_uvm_heartbeat', 'heartbeat_test',
    '情境：兩個 monitor 在每個 5ns 心跳窗內各送一次 objection；heartbeat 使用 UVM_ALL_ACTIVE 檢查兩者，test 核對活動筆數。',
    `class pulse_monitor extends uvm_monitor;
  \`uvm_component_utils(pulse_monitor)
  uvm_objection pulse;
  int count;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    #1;
    repeat (2) begin
      pulse.raise_objection(this);
      count++;
      pulse.drop_objection(this);
      #5;
    end
  endtask
endclass
class heartbeat_test extends uvm_test;
  \`uvm_component_utils(heartbeat_test)
  pulse_monitor first, second;
  uvm_objection pulse;
  uvm_heartbeat hb;
  uvm_event #(uvm_object) tick;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    first = pulse_monitor::type_id::create("first", this);
    second = pulse_monitor::type_id::create("second", this);
    pulse = new("pulse");
    tick = new("tick");
    hb = new("hb", this, pulse);
    first.pulse = pulse; second.pulse = pulse;
  endfunction
  task run_phase(uvm_phase phase);
    uvm_component watched[$];
    phase.raise_objection(this);
    watched.push_back(first); watched.push_back(second);
    hb.set_mode(UVM_ALL_ACTIVE);
    hb.set_heartbeat(tick, watched);
    #5; tick.trigger();
    #5; tick.trigger();
    #1; hb.stop();
    if (first.count != 2 || second.count != 2)
      \`uvm_fatal("HEARTBEAT", "A monitored component missed a pulse")
    \`uvm_info("LAB", "PASS: both monitors pulsed in two windows", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-heartbeat', 'objection']),
  'uvm-ch17': entry('獨立主範例：Blocking Get 點對點拉取', 'tb_uvm_get', 'get_test',
    '情境：consumer 經 get_port 從 producer 的 get_imp 拉取兩筆資料，驗證同步傳輸的值與呼叫次數。',
    `class get_producer extends uvm_component;
  \`uvm_component_utils(get_producer)
  uvm_blocking_get_imp #(int, get_producer) get_imp;
  int next_value;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); get_imp = new("get_imp", this);
  endfunction
  task get(output int value);
    #1; next_value++; value = next_value * 10;
  endtask
endclass
class get_consumer extends uvm_component;
  \`uvm_component_utils(get_consumer)
  uvm_blocking_get_port #(int) get_port;
  int sum, count;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); get_port = new("get_port", this);
  endfunction
  task run_phase(uvm_phase phase);
    int value;
    repeat (2) begin get_port.get(value); sum += value; count++; end
  endtask
endclass
class get_test extends uvm_test;
  \`uvm_component_utils(get_test)
  get_producer producer;
  get_consumer consumer;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    producer = get_producer::type_id::create("producer", this);
    consumer = get_consumer::type_id::create("consumer", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    consumer.get_port.connect(producer.get_imp);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #3;
    if (consumer.count != 2 || consumer.sum != 30 || producer.next_value != 2)
      \`uvm_fatal("GET", "Blocking get results are incorrect")
    \`uvm_info("LAB", "PASS: two blocking gets returned 10 and 20", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-blocking-get']),
  'uvm-ch18': entry('獨立主範例：Nonblocking Put 背壓與重試', 'tb_uvm_try_put', 'try_put_test',
    '情境：容量為二的接收端先接受兩筆，再拒絕第三筆；取走一筆後重試成功。',
    `class bounded_consumer extends uvm_component;
  \`uvm_component_utils(bounded_consumer)
  uvm_nonblocking_put_imp #(int, bounded_consumer) put_imp;
  int queue[$];
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); put_imp = new("put_imp", this);
  endfunction
  function bit can_put(); return queue.size() < 2; endfunction
  function bit try_put(int value);
    if (!can_put()) return 0;
    queue.push_back(value); return 1;
  endfunction
endclass
class try_put_test extends uvm_test;
  \`uvm_component_utils(try_put_test)
  uvm_nonblocking_put_port #(int) port;
  bounded_consumer consumer;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    port = new("port", this);
    consumer = bounded_consumer::type_id::create("consumer", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    port.connect(consumer.put_imp);
  endfunction
  task run_phase(uvm_phase phase);
    int removed;
    phase.raise_objection(this);
    if (!port.try_put(10) || !port.try_put(20) || port.can_put() || port.try_put(30))
      \`uvm_fatal("BACKPRESSURE", "Full queue did not reject item")
    removed = consumer.queue.pop_front();
    if (removed != 10 || !port.can_put() || !port.try_put(30) || consumer.queue[1] != 30)
      \`uvm_fatal("RETRY", "Retry after draining failed")
    \`uvm_info("LAB", "PASS: nonblocking put applied backpressure", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-nonblocking-put', 'backpressure']),
  'uvm-ch19': entry('獨立主範例：Analysis 廣播與交叉覆蓋率', 'tb_uvm_subscriber', 'subscriber_test',
    '情境：test 發出 read/write × low/high 四種交易；subscriber 取樣交叉覆蓋率並檢查四個組合皆命中。',
    `class coverage_item extends uvm_sequence_item;
  \`uvm_object_utils(coverage_item)
  bit is_write, high_addr;
  function new(string name="coverage_item"); super.new(name); endfunction
endclass
class coverage_subscriber extends uvm_subscriber #(coverage_item);
  \`uvm_component_utils(coverage_subscriber)
  bit sampled_write, sampled_high;
  int count;
  covergroup operations;
    cp_write: coverpoint sampled_write { bins read_op={0}; bins write_op={1}; }
    cp_addr: coverpoint sampled_high { bins low_addr={0}; bins high_addr={1}; }
    cross cp_write, cp_addr;
  endgroup
  function new(string name, uvm_component parent);
    super.new(name, parent); operations = new();
  endfunction
  function void write(coverage_item item);
    sampled_write = item.is_write;
    sampled_high = item.high_addr;
    operations.sample(); count++;
  endfunction
endclass
class subscriber_test extends uvm_test;
  \`uvm_component_utils(subscriber_test)
  uvm_analysis_port #(coverage_item) ap;
  coverage_subscriber subscriber;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    subscriber = coverage_subscriber::type_id::create("subscriber", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    ap.connect(subscriber.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    coverage_item item;
    phase.raise_objection(this);
    for (int i=0; i<4; i++) begin
      item = coverage_item::type_id::create($sformatf("item_%0d", i));
      item.is_write = i[0]; item.high_addr = i[1];
      ap.write(item);
    end
    if (subscriber.count != 4 || subscriber.operations.get_inst_coverage() < 100.0)
      \`uvm_fatal("COVERAGE", "Cross coverage is incomplete")
    \`uvm_info("LAB", "PASS: four cross-coverage bins sampled", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['analysis-port', 'uvm-subscriber', 'functional-coverage']),
  'uvm-ch20': entry('獨立主範例：雙 Analysis Imp 與 FIFO 配對', 'tb_uvm_multiport', 'multiport_test',
    '情境：req/rsp 由兩個具名 analysis imp 接收並存入各自 FIFO；scoreboard 配對後比較，test 核對計數。',
    `\`uvm_analysis_imp_decl(_req)
\`uvm_analysis_imp_decl(_rsp)
class pair_scoreboard extends uvm_scoreboard;
  \`uvm_component_utils(pair_scoreboard)
  uvm_analysis_imp_req #(int, pair_scoreboard) req_imp;
  uvm_analysis_imp_rsp #(int, pair_scoreboard) rsp_imp;
  uvm_tlm_analysis_fifo #(int) req_fifo, rsp_fifo;
  int matched;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    req_imp = new("req_imp", this); rsp_imp = new("rsp_imp", this);
    req_fifo = new("req_fifo", this); rsp_fifo = new("rsp_fifo", this);
  endfunction
  function void write_req(int value);
    if (!req_fifo.try_put(value)) \`uvm_fatal("FIFO", "Request enqueue failed")
  endfunction
  function void write_rsp(int value);
    if (!rsp_fifo.try_put(value)) \`uvm_fatal("FIFO", "Response enqueue failed")
  endfunction
  task run_phase(uvm_phase phase);
    int req, rsp;
    forever begin
      req_fifo.get(req); rsp_fifo.get(rsp);
      if (req != rsp) \`uvm_fatal("COMPARE", "Request/response mismatch")
      matched++;
    end
  endtask
endclass
class multiport_test extends uvm_test;
  \`uvm_component_utils(multiport_test)
  uvm_analysis_port #(int) req_ap, rsp_ap;
  pair_scoreboard scoreboard;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    req_ap = new("req_ap", this); rsp_ap = new("rsp_ap", this);
    scoreboard = pair_scoreboard::type_id::create("scoreboard", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    req_ap.connect(scoreboard.req_imp);
    rsp_ap.connect(scoreboard.rsp_imp);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    req_ap.write(42); rsp_ap.write(42);
    #1;
    if (scoreboard.matched != 1) \`uvm_fatal("PAIR", "FIFO pair was not checked")
    \`uvm_info("LAB", "PASS: two analysis imps matched one FIFO pair", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['analysis-fifo', 'analysis-imp-decl'])
};
