import { uvmEntry as entry } from './uvmBasicsLabs.js';

export const uvmServicesLabs = {
  'uvm-ch41': entry('獨立主範例：Config DB 階層優先權', 'tb_uvm_config', 'config_test',
    '情境：test 對 env.* 設定通用模式 7，env 對 leaf 設定局部模式 2；build-time 較高階層設定應勝出。',
    `class config_leaf extends uvm_component;
  \`uvm_component_utils(config_leaf)
  int mode;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(int)::get(this, "", "mode", mode))
      \`uvm_fatal("CONFIG", "Mode missing")
  endfunction
endclass
class config_env extends uvm_env;
  \`uvm_component_utils(config_env)
  config_leaf leaf;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this, "leaf", "mode", 2);
    leaf=config_leaf::type_id::create("leaf", this);
  endfunction
endclass
class config_test extends uvm_test;
  \`uvm_component_utils(config_test)
  config_env env;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this, "env.*", "mode", 7);
    env=config_env::type_id::create("env", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (env.leaf.mode!=7) \`uvm_fatal("CONFIG", "Higher-level build setting lost")
    \`uvm_info("LAB", "PASS: parent wildcard setting won", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['config-db-precedence', 'wildcard-scope']),
  'uvm-ch42': entry('獨立主範例：Config DB 使用追蹤與診斷', 'tb_uvm_config_trace', 'config_trace_test',
    '情境：test 設定 leaf 的 timeout，leaf 讀取並記錄；end_of_elaboration_phase 印出配置並檢查未使用設定。可另加 +UVM_CONFIG_DB_TRACE 查看查詢軌跡。',
    `class trace_leaf extends uvm_component;
  \`uvm_component_utils(trace_leaf)
  int timeout_ns;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(int)::get(this, "", "timeout_ns", timeout_ns))
      \`uvm_fatal("CONFIG", "timeout_ns was not configured")
  endfunction
endclass
class config_trace_test extends uvm_test;
  \`uvm_component_utils(config_trace_test)
  trace_leaf leaf;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this, "leaf", "timeout_ns", 25);
    leaf=trace_leaf::type_id::create("leaf", this);
  endfunction
  function void end_of_elaboration_phase(uvm_phase phase);
    super.end_of_elaboration_phase(phase);
    leaf.print_config_settings();
    check_config_usage();
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    if (leaf.timeout_ns!=25) \`uvm_fatal("TRACE", "Config readback mismatch")
    \`uvm_info("LAB", "PASS: config setting was consumed", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['config-db-trace']),
  'uvm-ch43': entry('獨立主範例：Resource DB 讀寫同名資源', 'tb_uvm_resource', 'resource_test',
    '情境：以完整 scope 設定資源，再用 read_by_name 讀取、write_by_name 更新；檢查更新值與查詢失敗路徑。',
    `class resource_test extends uvm_test;
  \`uvm_component_utils(resource_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    int value;
    phase.raise_objection(this);
    uvm_resource_db#(int)::set(get_full_name(), "threshold", 7, this);
    if (!uvm_resource_db#(int)::read_by_name(get_full_name(), "threshold", value, this) || value!=7)
      \`uvm_fatal("RESOURCE", "Initial resource lookup failed")
    if (!uvm_resource_db#(int)::write_by_name(get_full_name(), "threshold", 9, this))
      \`uvm_fatal("RESOURCE", "Resource update failed")
    if (!uvm_resource_db#(int)::read_by_name(get_full_name(), "threshold", value, this) || value!=9)
      \`uvm_fatal("RESOURCE", "Updated resource not visible")
    \`uvm_info("LAB", "PASS: resource lookup and update", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['resource-db']),
  'uvm-ch44': (() => {
    const lab=entry('獨立主範例：命令列單值、多值與旗標解析', 'tb_uvm_cmdline', 'cmdline_test',
      '情境：解析 +LAB_MODE=stress、兩個 +LAB_TAG= 與 +LAB_FLAG；未提供參數時使用內建預設，提供時逐項核對。',
      `class cmdline_test extends uvm_test;
  \`uvm_component_utils(cmdline_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    uvm_cmdline_processor cmd=uvm_cmdline_processor::get_inst();
    string mode, tags[$], flags[$];
    int count;
    phase.raise_objection(this);
    count=cmd.get_arg_value("+LAB_MODE=", mode);
    if (count==0) mode="default";
    else if (count!=1 || mode!="stress") \`uvm_fatal("ARGS", "Mode mismatch")
    count=cmd.get_arg_values("+LAB_TAG=", tags);
    if (count!=0 && (count!=2 || tags[0]!="alpha" || tags[1]!="beta"))
      \`uvm_fatal("ARGS", "Tag list mismatch")
    count=cmd.get_arg_matches("+LAB_FLAG", flags);
    if (count>1 || (count==1 && flags[0]!="+LAB_FLAG"))
      \`uvm_fatal("ARGS", "Flag mismatch")
    \`uvm_info("LAB", $sformatf("PASS: mode=%s tags=%0d flags=%0d",mode,tags.size(),flags.size()), UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-cmdline-processor']);
    lab.runArgs=['+LAB_MODE=stress', '+LAB_TAG=alpha', '+LAB_TAG=beta', '+LAB_FLAG'];
    lab.content+=' 啟動模擬時請加上 +LAB_MODE=stress +LAB_TAG=alpha +LAB_TAG=beta +LAB_FLAG，以走完整參數驗證路徑。';
    return lab;
  })(),
  'uvm-ch45': entry('獨立主範例：Report Verbosity 與 Action', 'tb_uvm_reporting', 'reporting_test',
    '情境：僅開啟 DETAIL ID 的 HIGH 訊息，並把 NOTE ID 設成無輸出；test 查詢設定並印出可見訊息。',
    `class reporting_test extends uvm_test;
  \`uvm_component_utils(reporting_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    set_report_id_verbosity("DETAIL", UVM_HIGH);
    set_report_id_action("NOTE", UVM_NO_ACTION);
    if (!uvm_report_enabled(UVM_HIGH,UVM_INFO,"DETAIL") ||
        get_report_action(UVM_INFO,"NOTE")!=UVM_NO_ACTION)
      \`uvm_fatal("REPORT", "Report filters were not applied")
    \`uvm_info("DETAIL", "High-verbosity detail is visible", UVM_HIGH)
    \`uvm_info("NOTE", "This message is suppressed", UVM_LOW)
    \`uvm_info("LAB", "PASS: report verbosity and action configured", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-reporting', 'verbosity']),
  'uvm-ch46': entry('獨立主範例：Report Catcher 降級預期錯誤', 'tb_uvm_catcher', 'catcher_test',
    '情境：只把 ID=EXPECTED 的 UVM_ERROR 降為 INFO；test 驗證 catcher 命中一次且全域錯誤計數仍為零。',
    `class expected_error_catcher extends uvm_report_catcher;
  \`uvm_object_utils(expected_error_catcher)
  int matched;
  function new(string name="expected_error_catcher"); super.new(name); endfunction
  function action_e catch();
    if (get_severity()==UVM_ERROR && get_id()=="EXPECTED") begin
      matched++;
      set_severity(UVM_INFO);
    end
    return THROW;
  endfunction
endclass
class catcher_test extends uvm_test;
  \`uvm_component_utils(catcher_test)
  expected_error_catcher catcher;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    catcher=expected_error_catcher::type_id::create("catcher");
    uvm_report_cb::add(this, catcher);
    \`uvm_error("EXPECTED", "Intentional protocol fault")
    if (catcher.matched!=1 || uvm_report_server::get_server().get_severity_count(UVM_ERROR)!=0)
      \`uvm_fatal("CATCHER", "Expected error was not demoted")
    uvm_report_cb::delete(this, catcher);
    \`uvm_info("LAB", "PASS: expected error demoted once", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['report-catcher']),
  'uvm-ch47': entry('獨立主範例：Field Macro 與手寫 Copy／Compare', 'tb_uvm_copy', 'copy_test',
    '情境：相同資料分別交由 field macro 與手寫 do_copy/do_compare；test 檢查複製後相等、改值後不等。',
    `class macro_item extends uvm_object;
  int value;
  \`uvm_object_utils_begin(macro_item)
    \`uvm_field_int(value, UVM_DEFAULT)
  \`uvm_object_utils_end
  function new(string name="macro_item"); super.new(name); endfunction
endclass
class manual_item extends uvm_object;
  \`uvm_object_utils(manual_item)
  int value;
  function new(string name="manual_item"); super.new(name); endfunction
  function void do_copy(uvm_object rhs);
    manual_item src;
    super.do_copy(rhs);
    if (!$cast(src, rhs)) \`uvm_fatal("COPY", "Wrong source type")
    value=src.value;
  endfunction
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    manual_item other;
    if (!$cast(other, rhs)) return 0;
    return super.do_compare(rhs, comparer) && value==other.value;
  endfunction
endclass
class copy_test extends uvm_test;
  \`uvm_component_utils(copy_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    macro_item ma=macro_item::type_id::create("ma");
    macro_item mb=macro_item::type_id::create("mb");
    manual_item ha=manual_item::type_id::create("ha");
    manual_item hb=manual_item::type_id::create("hb");
    phase.raise_objection(this);
    ma.value=42; ha.value=42;
    mb.copy(ma); hb.copy(ha);
    if (!mb.compare(ma) || !hb.compare(ha) || mb.value!=42 || hb.value!=42)
      \`uvm_fatal("COPY", "Copy or compare mismatch")
    mb.value=43; hb.value=43;
    if (mb.compare(ma) || hb.compare(ha)) \`uvm_fatal("COMPARE", "Mutation was not detected")
    \`uvm_info("LAB", "PASS: macro and manual object operations", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['field-macros', 'manual-copy-compare']),
  'uvm-ch48': entry('獨立主範例：Event Pool 跨元件傳遞資料', 'tb_uvm_event', 'event_test',
    '情境：producer 從全域 event pool 取得 irq 事件，1ns 後帶 payload 觸發；test 以 wait_ptrigger_data 接收並核對。',
    `class irq_payload extends uvm_object;
  \`uvm_object_utils(irq_payload)
  int code;
  function new(string name="irq_payload"); super.new(name); endfunction
endclass
class irq_producer extends uvm_component;
  \`uvm_component_utils(irq_producer)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    uvm_event ev=uvm_event_pool::get_global_pool().get("irq");
    irq_payload payload=irq_payload::type_id::create("payload");
    #1; payload.code=7; ev.trigger(payload);
  endtask
endclass
class event_test extends uvm_test;
  \`uvm_component_utils(event_test)
  irq_producer producer;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    producer=irq_producer::type_id::create("producer", this);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_event ev=uvm_event_pool::get_global_pool().get("irq");
    uvm_object data;
    irq_payload payload;
    phase.raise_objection(this);
    ev.wait_ptrigger_data(data);
    if (!$cast(payload, data) || payload.code!=7)
      \`uvm_fatal("EVENT", "Event payload mismatch")
    \`uvm_info("LAB", "PASS: event pool delivered IRQ code 7", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-event', 'event-pool']),
  'uvm-ch49': entry('獨立主範例：Barrier Pool 三路匯合', 'tb_uvm_barrier', 'barrier_test',
    '情境：三個並行工作分別在 1、2、3ns 到達 barrier；全部應在 3ns 才通過，test 核對通過時間。',
    `class barrier_test extends uvm_test;
  \`uvm_component_utils(barrier_test)
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  task run_phase(uvm_phase phase);
    uvm_barrier gate=uvm_barrier_pool::get_global_pool().get("three_way");
    time passed_at[3];
    phase.raise_objection(this);
    gate.set_threshold(3);
    fork
      begin #1; gate.wait_for(); passed_at[0]=$time; end
      begin #2; gate.wait_for(); passed_at[1]=$time; end
      begin #3; gate.wait_for(); passed_at[2]=$time; end
    join
    if (passed_at[0]!=3 || passed_at[1]!=3 || passed_at[2]!=3)
      \`uvm_fatal("BARRIER", "Threads passed before all arrived")
    \`uvm_info("LAB", "PASS: three workers crossed at 3ns", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['uvm-barrier', 'barrier-pool']),
  'uvm-ch50': entry('獨立主範例：跨 ID 亂序、同 ID 保序 Scoreboard', 'tb_uvm_ooo', 'ooo_test',
    '情境：兩個 ID 各有預期資料；實際回應跨 ID 亂序但同 ID 保序，scoreboard 逐 ID 配對並在 check_phase 檢查無遺漏。',
    `class response_item extends uvm_sequence_item;
  \`uvm_object_utils(response_item)
  int id, value;
  function new(string name="response_item"); super.new(name); endfunction
endclass
typedef int expected_queue_t[$];
class ooo_scoreboard extends uvm_scoreboard;
  \`uvm_component_utils(ooo_scoreboard)
  uvm_analysis_imp #(response_item, ooo_scoreboard) analysis_export;
  expected_queue_t expected[int];
  int matched;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase); analysis_export=new("analysis_export", this);
  endfunction
  function void add_expected(int id, int value); expected[id].push_back(value); endfunction
  function void write(response_item item);
    int wanted;
    if (!expected.exists(item.id) || expected[item.id].size()==0)
      \`uvm_fatal("OOO", "Unexpected response ID")
    wanted=expected[item.id].pop_front();
    if (item.value!=wanted) \`uvm_fatal("OOO", "Same-ID order or data mismatch")
    matched++;
  endfunction
  function void check_phase(uvm_phase phase);
    super.check_phase(phase);
    foreach (expected[id])
      if (expected[id].size()!=0) \`uvm_fatal("OOO", "Missing response")
    if (matched!=3) \`uvm_fatal("OOO", "Wrong total response count")
  endfunction
endclass
class ooo_test extends uvm_test;
  \`uvm_component_utils(ooo_test)
  uvm_analysis_port #(response_item) actual;
  ooo_scoreboard scoreboard;
  function new(string name, uvm_component parent); super.new(name, parent); endfunction
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    actual=new("actual", this);
    scoreboard=ooo_scoreboard::type_id::create("scoreboard", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    actual.connect(scoreboard.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    response_item item;
    phase.raise_objection(this);
    scoreboard.add_expected(0,10); scoreboard.add_expected(0,11); scoreboard.add_expected(1,20);
    item=response_item::type_id::create("id1"); item.id=1; item.value=20; actual.write(item);
    item=response_item::type_id::create("id0_a"); item.id=0; item.value=10; actual.write(item);
    item=response_item::type_id::create("id0_b"); item.id=0; item.value=11; actual.write(item);
    if (scoreboard.matched!=3) \`uvm_fatal("OOO", "Responses were not consumed")
    \`uvm_info("LAB", "PASS: cross-ID reorder and same-ID order", UVM_LOW)
    phase.drop_objection(this);
  endtask
endclass`, ['out-of-order-scoreboard', 'reference-model'])
};
