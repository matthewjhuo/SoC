const simulator = 'full-systemverilog';
export const uvmCodeFor = (top, test, body) => '`timescale 1ns/1ps\n`include "uvm_macros.svh"\nimport uvm_pkg::*;\n\n' + body + `\nmodule ${top};
  initial begin run_test("${test}"); $finish; end
  initial begin #1000; $fatal(1, "UVM lab watchdog expired"); end
endmodule`;
export const uvmEntry = (title, top, test, scenario, body, features = []) => ({
  title, top, simulator,
  requiredFeatures: ['UVM-library', 'SystemVerilog-classes', ...features],
  content: `${scenario} 單檔 lab.sv 包含所需 UVM 類別與頂層，不依賴其他章節；需支援 UVM 且已編譯／掛載 uvm_pkg 的模擬器。Questa 範例：vlib work；vlog -sv +incdir+$UVM_HOME/src lab.sv；vsim -c ${top} -do "run -all; quit -f"。預期：內部檢查通過並印出 PASS。本環境尚未實際模擬。`,
  code: uvmCodeFor(top, test, body)
});

const entry = uvmEntry;

export const uvmBasicsLabs = {
  'uvm-ch1': entry('獨立主範例：最小 UVM Test 與 Objection', 'tb_uvm_intro', 'intro_test',
    '情境：單一 test 在 run_phase 保持 objection，檢查 UVM 測試頂層名稱後結束。',
    `class intro_test extends uvm_test;
  \`uvm_component_utils(intro_test)
  function new(string name = "intro_test", uvm_component parent = null);
    super.new(name, parent);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (get_full_name() != "uvm_test_top") \`uvm_fatal("PATH", "Unexpected UVM test path")
    \`uvm_info("LAB", "PASS: UVM test ran with an objection", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`),
  'uvm-ch2': entry('獨立主範例：三層 Component 階層路徑', 'tb_uvm_hierarchy', 'hierarchy_test',
    '情境：test→env→leaf 三層元件各在 build_phase 建立，結束 elaboration 後核對完整路徑。',
    `class hierarchy_leaf extends uvm_component;
  \`uvm_component_utils(hierarchy_leaf)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class hierarchy_env extends uvm_env;
  \`uvm_component_utils(hierarchy_env)
  hierarchy_leaf leaf;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    leaf = hierarchy_leaf::type_id::create("leaf", this);
  endfunction
endclass
class hierarchy_test extends uvm_test;
  \`uvm_component_utils(hierarchy_test)
  hierarchy_env env;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    env = hierarchy_env::type_id::create("env", this);
  endfunction
  function void end_of_elaboration_phase(uvm_phase phase);
    if (env.leaf.get_full_name() != "uvm_test_top.env.leaf")
      \`uvm_fatal("PATH", "Component hierarchy is wrong")
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    \`uvm_info("LAB", "PASS: test/env/leaf hierarchy is complete", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`),
  'uvm-ch3': entry('獨立主範例：Driver 取得並完成一筆 Sequence Item', 'tb_uvm_driver', 'driver_test',
    '情境：sequence 發出值 42；driver 從 seq_item_port 取出、核對並呼叫 item_done，test 在 sequence 返回後檢查完成旗標。',
    `class driver_item extends uvm_sequence_item;
  \`uvm_object_utils(driver_item)
  int value;
  function new(string name = "driver_item"); super.new(name); endfunction
endclass
class one_item_sequence extends uvm_sequence #(driver_item);
  \`uvm_object_utils(one_item_sequence)
  function new(string name = "one_item_sequence"); super.new(name); endfunction
  task body();
    driver_item item = driver_item::type_id::create("item");
    start_item(item); item.value = 42; finish_item(item);
  endtask
endclass
class item_driver extends uvm_driver #(driver_item);
  \`uvm_component_utils(item_driver)
  bit seen;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      if (req.value != 42) \`uvm_fatal("DATA", "Driver received wrong item")
      seen = 1;
      seq_item_port.item_done();
    end
  endtask
endclass
class driver_test extends uvm_test;
  \`uvm_component_utils(driver_test)
  uvm_sequencer #(driver_item) sequencer;
  item_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer = uvm_sequencer#(driver_item)::type_id::create("sequencer", this);
    driver = item_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    one_item_sequence seq = one_item_sequence::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sequencer);
    if (!driver.seen) \`uvm_fatal("DATA", "Driver never completed the item")
    \`uvm_info("LAB", "PASS: driver consumed item 42", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequencer-driver-handshake']),
  'uvm-ch4': entry('獨立主範例：Monitor 透過 Analysis Port 廣播樣本', 'tb_uvm_monitor', 'monitor_test',
    '情境：monitor 在 run_phase 廣播整數 21，subscriber 收到後存下；test 於下一時間步核對，無外部 DUT 依賴。',
    `class sample_monitor extends uvm_monitor;
  \`uvm_component_utils(sample_monitor)
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
  endfunction
  task run_phase(uvm_phase phase);
    #1; ap.write(21);
  endtask
endclass
class sample_subscriber extends uvm_subscriber #(int);
  \`uvm_component_utils(sample_subscriber)
  bit received;
  int last;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void write(int t); received = 1; last = t; endfunction
endclass
class monitor_test extends uvm_test;
  \`uvm_component_utils(monitor_test)
  sample_monitor monitor;
  sample_subscriber subscriber;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    monitor = sample_monitor::type_id::create("monitor", this);
    subscriber = sample_subscriber::type_id::create("subscriber", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    monitor.ap.connect(subscriber.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #2;
    if (!subscriber.received || subscriber.last != 21)
      \`uvm_fatal("DATA", "Subscriber missed monitor sample")
    \`uvm_info("LAB", "PASS: monitor broadcast sample 21", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['analysis-port']),
  'uvm-ch5': entry('獨立主範例：Agent 依配置建立 Driver 與 Monitor', 'tb_uvm_agent', 'agent_test',
    '情境：agent 從 config_db 取得 active_mode；active 時同時建立 driver 與 monitor。test 驗證元件確實建立。',
    `class agent_endpoint extends uvm_component;
  \`uvm_component_utils(agent_endpoint)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
endclass
class configured_agent extends uvm_agent;
  \`uvm_component_utils(configured_agent)
  bit active_mode;
  agent_endpoint driver, monitor;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(bit)::get(this, "", "active_mode", active_mode))
      \`uvm_fatal("CFG", "Agent mode missing")
    monitor = agent_endpoint::type_id::create("monitor", this);
    if (active_mode) driver = agent_endpoint::type_id::create("driver", this);
  endfunction
endclass
class agent_test extends uvm_test;
  \`uvm_component_utils(agent_test)
  configured_agent agent;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(bit)::set(this, "agent", "active_mode", 1);
    agent = configured_agent::type_id::create("agent", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (!agent.active_mode || agent.driver == null || agent.monitor == null)
      \`uvm_fatal("AGENT", "Active agent topology is incomplete")
    \`uvm_info("LAB", "PASS: configured active agent built both endpoints", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['config-db', 'uvm-agent']),
  'uvm-ch6': entry('獨立主範例：Sequence 送出三筆 Item', 'tb_uvm_sequence', 'sequence_test',
    '情境：sequence 依序送出 1、2、3；driver 逐筆回覆並累加。test 確認筆數與總和。',
    `class burst_item extends uvm_sequence_item;
  \`uvm_object_utils(burst_item)
  int value;
  function new(string name="burst_item"); super.new(name); endfunction
endclass
class burst_sequence extends uvm_sequence #(burst_item);
  \`uvm_object_utils(burst_sequence)
  function new(string name="burst_sequence"); super.new(name); endfunction
  task body();
    burst_item item;
    for (int i = 1; i <= 3; i++) begin
      item = burst_item::type_id::create($sformatf("item_%0d", i));
      start_item(item);
      item.value = i;
      finish_item(item);
    end
  endtask
endclass
class burst_driver extends uvm_driver #(burst_item);
  \`uvm_component_utils(burst_driver)
  int count, sum;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      count++; sum += req.value;
      seq_item_port.item_done();
    end
  endtask
endclass
class sequence_test extends uvm_test;
  \`uvm_component_utils(sequence_test)
  uvm_sequencer #(burst_item) sequencer;
  burst_driver driver;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sequencer = uvm_sequencer#(burst_item)::type_id::create("sequencer", this);
    driver = burst_driver::type_id::create("driver", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    driver.seq_item_port.connect(sequencer.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    burst_sequence seq = burst_sequence::type_id::create("seq");
    phase.raise_objection(this);
    seq.start(sequencer);
    if (driver.count != 3 || driver.sum != 6) \`uvm_fatal("SEQ", "Unexpected count or sum")
    \`uvm_info("LAB", "PASS: three items, sum 6", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['sequence', 'sequencer']),
  'uvm-ch7': entry('獨立主範例：Environment 連接 Monitor 與 Scoreboard', 'tb_uvm_env', 'environment_test',
    '情境：environment 在 connect_phase 接好分析通道；monitor 送出 7，scoreboard 計入一筆，test 驗證結果。',
    `class env_monitor extends uvm_monitor;
  \`uvm_component_utils(env_monitor)
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); ap = new("ap", this);
  endfunction
  task run_phase(uvm_phase phase); #1; ap.write(7); endtask
endclass
class env_scoreboard extends uvm_scoreboard;
  \`uvm_component_utils(env_scoreboard)
  uvm_analysis_imp #(int, env_scoreboard) analysis_export;
  int count, last;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); analysis_export = new("analysis_export", this);
  endfunction
  function void write(int value); count++; last = value; endfunction
endclass
class tiny_env extends uvm_env;
  \`uvm_component_utils(tiny_env)
  env_monitor monitor;
  env_scoreboard scoreboard;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    monitor = env_monitor::type_id::create("monitor", this);
    scoreboard = env_scoreboard::type_id::create("scoreboard", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    monitor.ap.connect(scoreboard.analysis_export);
  endfunction
endclass
class environment_test extends uvm_test;
  \`uvm_component_utils(environment_test)
  tiny_env env;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); env = tiny_env::type_id::create("env", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #2;
    if (env.scoreboard.count != 1 || env.scoreboard.last != 7)
      \`uvm_fatal("ENV", "Environment did not connect analysis path")
    \`uvm_info("LAB", "PASS: environment routed sample 7", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-env', 'analysis-connection']),
  'uvm-ch8': entry('獨立主範例：Test 繼承並覆寫配置', 'tb_uvm_test', 'derived_test',
    '情境：base_test 建立配置物件，derived_test 在 build_phase 改寫模式；run_phase 驗證覆寫值。',
    `class mode_config extends uvm_object;
  \`uvm_object_utils(mode_config)
  int mode;
  function new(string name="mode_config"); super.new(name); endfunction
endclass
class base_test extends uvm_test;
  \`uvm_component_utils(base_test)
  mode_config config;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    config = mode_config::type_id::create("config");
    config.mode = 1;
  endfunction
endclass
class derived_test extends base_test;
  \`uvm_component_utils(derived_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    config.mode = 2;
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (config == null || config.mode != 2) \`uvm_fatal("TEST", "Override missing")
    \`uvm_info("LAB", "PASS: derived test selected mode 2", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-test', 'inheritance']),
  'uvm-ch9': entry('獨立主範例：TLM Blocking Put Port 與 Imp', 'tb_uvm_tlm', 'tlm_test',
    '情境：producer 經 blocking put port 傳送 21；consumer 的 put 實作保存值；test 核對結果。',
    `class tlm_producer extends uvm_component;
  \`uvm_component_utils(tlm_producer)
  uvm_blocking_put_port #(int) put_port;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); put_port = new("put_port", this);
  endfunction
  task run_phase(uvm_phase phase); #1; put_port.put(21); endtask
endclass
class tlm_consumer extends uvm_component;
  \`uvm_component_utils(tlm_consumer)
  uvm_blocking_put_imp #(int, tlm_consumer) put_export;
  bit received;
  int last;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); put_export = new("put_export", this);
  endfunction
  task put(int value); received = 1; last = value; endtask
endclass
class tlm_test extends uvm_test;
  \`uvm_component_utils(tlm_test)
  tlm_producer producer;
  tlm_consumer consumer;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    producer = tlm_producer::type_id::create("producer", this);
    consumer = tlm_consumer::type_id::create("consumer", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    producer.put_port.connect(consumer.put_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #2;
    if (!consumer.received || consumer.last != 21)
      \`uvm_fatal("TLM", "Blocking put did not arrive")
    \`uvm_info("LAB", "PASS: TLM put delivered 21", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['tlm-blocking-put']),
  'uvm-ch10': entry('獨立主範例：Scoreboard 檢查三筆期望資料', 'tb_uvm_scoreboard', 'scoreboard_test',
    '情境：monitor 發送 2、4、6；scoreboard 的 write 逐筆比對，check_phase 確認總筆數。',
    `class scoreboard_monitor extends uvm_monitor;
  \`uvm_component_utils(scoreboard_monitor)
  uvm_analysis_port #(int) ap;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); ap = new("ap", this);
  endfunction
  task run_phase(uvm_phase phase);
    #1;
    for (int i = 1; i <= 3; i++) ap.write(i * 2);
  endtask
endclass
class checking_scoreboard extends uvm_scoreboard;
  \`uvm_component_utils(checking_scoreboard)
  uvm_analysis_imp #(int, checking_scoreboard) analysis_export;
  int count;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); analysis_export = new("analysis_export", this);
  endfunction
  function void write(int actual);
    int expected = (count + 1) * 2;
    if (actual != expected) \`uvm_fatal("SCORE", $sformatf("Expected %0d, got %0d", expected, actual))
    count++;
  endfunction
  function void check_phase(uvm_phase phase);
    super.check_phase(phase);
    if (count != 3) \`uvm_fatal("SCORE", $sformatf("Expected 3 samples, got %0d", count))
  endfunction
endclass
class scoreboard_test extends uvm_test;
  \`uvm_component_utils(scoreboard_test)
  scoreboard_monitor monitor;
  checking_scoreboard scoreboard;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    monitor = scoreboard_monitor::type_id::create("monitor", this);
    scoreboard = checking_scoreboard::type_id::create("scoreboard", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    monitor.ap.connect(scoreboard.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this); #2;
    if (scoreboard.count != 3) \`uvm_fatal("SCORE", "Not all samples observed")
    \`uvm_info("LAB", "PASS: scoreboard checked 2, 4, 6", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['scoreboard', 'analysis-imp'])
};
