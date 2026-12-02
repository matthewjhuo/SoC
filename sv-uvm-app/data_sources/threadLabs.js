const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const threadLabs = {
  'sv-cv-126': {
    title: '獨立主範例：Fork Join 等待三條初始化通道', top: 'tb_parallel_initialization',
    content: '情境：三條通道各需 5、10、15ns 初始化；fork...join 應在最慢通道完成後才繼續，總耗時 15ns 而非 30ns。單檔自檢。iverilog -g2012 -s tb_parallel_initialization -o lab.vvp lab.sv；vvp lab.vvp。預期：三個完成旗標均為 1，時間 15ns，印出 PASS。',
    code: `module tb_parallel_initialization;
  timeunit 1ns; timeprecision 1ps;
  bit first_done, second_done, third_done;
  initial begin
    fork
      begin #5; first_done = 1; end
      begin #10; second_done = 1; end
      begin #15; third_done = 1; end
    join
    if (!first_done || !second_done || !third_done || $time != 15)
      $fatal(1, "Fork join did not wait exactly for slowest branch");
    $display("PASS: three initializers finished together at 15ns");
    $finish;
  end
endmodule`
  },
  'sv-cv-127': {
    title: '獨立主範例：巢狀執行緒等待所有工作收尾', top: 'tb_thread_tree',
    content: '情境：外層派生兩組工作，其中第一組再派生兩條子工作；所有子執行緒完成後才計算總完成數。單檔自檢。iverilog -g2012 -s tb_thread_tree -o lab.vvp lab.sv；vvp lab.vvp。預期：三件工作完成，最晚時間 12ns，印出 PASS。',
    code: `module tb_thread_tree;
  timeunit 1ns; timeprecision 1ps;
  bit work_a, work_b, work_c;
  initial begin
    fork
      begin
        fork
          begin #4; work_a = 1; end
          begin #12; work_b = 1; end
        join
      end
      begin #7; work_c = 1; end
    join
    if (!work_a || !work_b || !work_c || $time != 12)
      $fatal(1, "Nested thread tree did not join correctly");
    $display("PASS: three nested tasks joined by 12ns");
    $finish;
  end
endmodule`
  },
  'sv-cv-128': {
    title: '獨立主範例：Forever Monitor 的明確退出條件', top: 'tb_bounded_monitor', simulator,
    requiredFeatures: ['forever-loop', 'break-statement'],
    content: `情境：monitor 每 2ns 檢查一次，第三次找到 ready 後以 break 離開 forever，另設外部 watchdog 防意外卡住。單檔。${run('tb_bounded_monitor')}預期：第 3 次在 6ns 離開並印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_bounded_monitor;
  int polls = 0;
  bit ready = 0;
  initial begin
    forever begin
      #2;
      polls++;
      if (polls == 3) ready = 1;
      if (ready) break;
    end
    if (polls != 3 || $time != 6)
      $fatal(1, "Forever monitor stopped at wrong time");
    $display("PASS: monitor exited forever after three polls");
    $finish;
  end
  initial begin #30; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-129': {
    title: '獨立主範例：Join None 通道索引的 Automatic 快照', top: 'tb_fanout_snapshots', simulator,
    requiredFeatures: ['automatic-fork-variables', 'join-none'],
    content: `情境：for 迴圈派出三個背景通道；每次迴圈將 index 複製進 automatic 變數，使子程序真正看到 0、1、2，而非父迴圈結束值。單檔自檢。${run('tb_fanout_snapshots')}預期：三個槽各被寫一次，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_fanout_snapshots;
  int observed[0:2];
  initial begin
    for (int i = 0; i < 3; i++) begin
      automatic int snapshot = i;
      fork
        begin #1; observed[snapshot] = snapshot + 1; end
      join_none
    end
    wait fork;
    if (observed[0] != 1 || observed[1] != 2 || observed[2] != 3)
      $fatal(1, "A child used the wrong loop index");
    $display("PASS: three join_none children retained their own index");
    $finish;
  end
  initial begin #20; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-130': {
    title: '獨立主範例：Join Any 回應先於 Watchdog', top: 'tb_race_guard',
    content: '情境：回應在 8ns、watchdog 在 20ns；join_any 取最先完成者，隔離 guard 只取消另一交易分支。單檔自檢。iverilog -g2012 -s tb_race_guard -o lab.vvp lab.sv；vvp lab.vvp。預期：回應勝出、timeout 不發生、時間 8ns，印出 PASS。',
    code: `module tb_race_guard;
  timeunit 1ns; timeprecision 1ps;
  bit acknowledged = 0, timed_out = 0;
  initial begin
    fork
      begin : guarded_owner
        fork
          begin #8; acknowledged = 1; end
          begin #20; timed_out = 1; end
        join_any
        disable fork;
      end
    join
    if (!acknowledged || timed_out || $time != 8)
      $fatal(1, "Wrong branch won join_any race");
    #20;
    if (timed_out) $fatal(1, "Cancelled timeout branch kept running");
    $display("PASS: ack won at 8ns and timeout stayed cancelled");
    $finish;
  end
endmodule`
  },
  'sv-cv-131': {
    title: '獨立主範例：Disable Fork 保護罩保留外部背景工作', top: 'tb_disable_scope',
    content: '情境：背景紀錄器要在 40ns 完成；交易的 5ns 快路徑勝過 30ns 慢路徑，disable fork 不得誤殺外部紀錄器。單檔自檢。iverilog -g2012 -s tb_disable_scope -o lab.vvp lab.sv；vvp lab.vvp。預期：快路徑成立、慢路徑取消、紀錄器在 40ns 完成，印出 PASS。',
    code: `module tb_disable_scope;
  timeunit 1ns; timeprecision 1ps;
  bit logger_done = 0, fast_done = 0, slow_done = 0;
  initial begin
    fork
      begin #40; logger_done = 1; end
    join_none
    fork
      begin : transaction_owner
        fork
          begin #5; fast_done = 1; end
          begin #30; slow_done = 1; end
        join_any
        disable fork;
      end
    join
    if (!fast_done || slow_done || $time != 5)
      $fatal(1, "Transaction cleanup failed");
    wait fork;
    if (!logger_done || slow_done || $time != 40)
      $fatal(1, "Outer logger was killed or stale transaction survived");
    $display("PASS: transaction cleanup preserved external logger");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-132': {
    title: '獨立主範例：Wait Fork 等待兩個背景存檔作業', top: 'tb_wait_fork_jobs',
    content: '情境：兩個 join_none 背景工作分別在 3ns、9ns 完成；父執行緒使用 wait fork 等到全部子程序結束再印出完成。單檔。iverilog -g2012 -s tb_wait_fork_jobs -o lab.vvp lab.sv；vvp lab.vvp。預期：兩旗標皆為 1、時間 9ns，印出 PASS。',
    code: `module tb_wait_fork_jobs;
  timeunit 1ns; timeprecision 1ps;
  bit first_saved = 0, second_saved = 0;
  initial begin
    fork
      begin #3; first_saved = 1; end
      begin #9; second_saved = 1; end
    join_none
    wait fork;
    if (!first_saved || !second_saved || $time != 9)
      $fatal(1, "wait fork returned before all jobs completed");
    $display("PASS: both background jobs finished by 9ns");
    $finish;
  end
  initial begin #30; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-133': {
    title: '獨立主範例：Event、Mailbox 與 Semaphore 協同傳遞', top: 'tb_ipc_pipeline', simulator,
    requiredFeatures: ['named-events', 'typed-mailboxes', 'semaphores'],
    content: `情境：producer 先用 event 通知開始，再把整數 21 放入 mailbox；consumer 取出後以 semaphore 保護共享結果並乘二。單檔。${run('tb_ipc_pipeline')}預期：最終結果 42 且 mailbox 排空，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_ipc_pipeline;
  event start_event;
  mailbox #(int) channel;
  semaphore lock;
  int result = 0;
  initial begin
    channel = new(); lock = new(1);
    fork
      begin
        #1; ->start_event;
        channel.put(21);
      end
      begin
        int value;
        @(start_event);
        channel.get(value);
        lock.get(1);
        result = value * 2;
        lock.put(1);
      end
    join
    if (result != 42 || channel.num() != 0)
      $fatal(1, "IPC pipeline failed");
    $display("PASS: event, typed mailbox and semaphore delivered 42");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-134': {
    title: '獨立主範例：事件別名與非阻塞觸發', top: 'tb_event_alias', simulator,
    requiredFeatures: ['named-events', 'nonblocking-event-trigger', 'event-triggered-property'],
    content: `情境：event alias_event 與 source_event 指向同一事件物件；source 在 7ns 使用 ->> 非阻塞觸發，另一執行緒以 wait(alias_event.triggered) 觀察。單檔。${run('tb_event_alias')}預期：兩方均完成且觀察時間 7ns，印出 PASS。本環境尚未實際模擬。`,
    code: '`timescale 1ns/1ps\n' + `module tb_event_alias;
  event source_event, alias_event;
  bit observed = 0;
  initial begin
    alias_event = source_event;
    fork
      begin #7; ->> source_event; end
      begin
        wait (alias_event.triggered);
        if ($time != 7) $fatal(1, "Alias event observed at wrong time");
        observed = 1;
      end
    join
    if (!observed) $fatal(1, "Alias event was not observed");
    $display("PASS: nonblocking trigger reached event alias at 7ns");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-cv-135': {
    title: '獨立主範例：四鑰匙 Semaphore 的原子配額', top: 'tb_resource_quota', simulator,
    requiredFeatures: ['semaphores', 'try-get'],
    content: `情境：資源池有四把鑰匙；先 get(3)，剩一把時 try_get(2) 必須失敗而 try_get(1) 成功，全部歸還後 get(4) 再次成功。單檔。${run('tb_resource_quota')}預期：配額檢查全通過並印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_resource_quota;
  semaphore pool;
  initial begin
    pool = new(4);
    pool.get(3);
    if (pool.try_get(2) != 0) $fatal(1, "Oversized quota unexpectedly granted");
    if (pool.try_get(1) != 1) $fatal(1, "Remaining key not granted");
    pool.put(4);
    if (pool.try_get(4) != 1) $fatal(1, "Returned pool was not reusable");
    pool.put(4);
    $display("PASS: four-key pool enforced atomic quotas and reuse");
    $finish;
  end
endmodule`
  }
};
