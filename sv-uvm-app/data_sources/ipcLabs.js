export const ipcLabs = {
  'sv-ch14': {
    title: '獨立主範例：兩個測試執行緒共用記憶體通道',
    top: 'tb_shared_memory_gate',
    simulator: 'full-systemverilog',
    requiredFeatures: ['semaphores', 'class-based-IPC'],
    content: '情境：兩個測試執行緒各送三筆記憶體操作，單鑰匙 semaphore 保證同時最多一筆進入通道。完整單檔，與其他章節無關。需支援 semaphore 的完整 SV 模擬器；Questa 在新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_shared_memory_gate -do "run -all; quit -f"。預期：try_get 在通道占用時失敗，六筆操作均完成、未重疊，印出 PASS。等待順序不作假設。本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_shared_memory_gate;
  semaphore gate;
  int in_flight = 0, completed = 0;
  task automatic send_three(input int source_id);
    repeat (3) begin
      gate.get(1);
      in_flight++;
      if (in_flight != 1) $fatal(1, "Memory channel overlap");
      #2;
      completed++;
      in_flight--;
      gate.put(1);
    end
  endtask
  initial begin
    gate = new(1);
    if (gate.try_get(1) != 1) $fatal(1, "Initial key unavailable");
    if (gate.try_get(1) != 0) $fatal(1, "Acquired a second nonexistent key");
    gate.put(1);
    fork
      send_three(0);
      send_three(1);
    join
    if (completed != 6 || in_flight != 0) $fatal(1, "Missing or stuck operation");
    $display("PASS: six non-overlapping operations with one semaphore key");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch15': {
    title: '獨立主範例：容量為二的感測器樣本信箱',
    top: 'tb_sensor_mailbox',
    simulator: 'full-systemverilog',
    requiredFeatures: ['typed-mailboxes'],
    content: '情境：感測器以有界 mailbox 傳送三筆整數樣本。先檢查容量限制，再由消費端取走一筆，驗證 peek 不移除資料；剩餘資料依 FIFO 順序檢查。此例只傳值型別，不涉及物件 handle 別名。完整單檔；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_sensor_mailbox -do "run -all; quit -f"。預期：容量檢查、peek 與 11／22／33 順序皆正確，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_sensor_mailbox;
  mailbox #(int) samples;
  int item;
  initial begin
    samples = new(2);
    if (samples.try_put(11) != 1 || samples.try_put(22) != 1)
      $fatal(1, "Could not fill bounded mailbox");
    if (samples.try_put(33) != 0 || samples.num() != 2)
      $fatal(1, "Bounded mailbox accepted overflow");
    samples.peek(item);
    if (item != 11 || samples.num() != 2) $fatal(1, "peek removed or changed head");
    samples.get(item);
    if (item != 11) $fatal(1, "First sample out of order");
    if (samples.try_put(33) != 1) $fatal(1, "Freed slot remained blocked");
    samples.get(item);
    if (item != 22) $fatal(1, "Second sample out of order");
    samples.get(item);
    if (item != 33 || samples.num() != 0) $fatal(1, "Third sample or drain failed");
    $display("PASS: bounded mailbox, peek, FIFO order, complete drain");
    $finish;
  end
endmodule`
  },
  'sv-ch16': {
    title: '獨立主範例：以事件同步感測器校準與讀取',
    top: 'tb_sensor_ready_event',
    simulator: 'full-systemverilog',
    requiredFeatures: ['named-events', 'event-triggered-property'],
    content: '情境：校準程序在 7ns 完成後觸發 ready，讀取程序等待 ready；另用觸發後同一時間槽的 wait(ready.triggered) 示範不漏接既有事件。每次等待只執行一次，不使用零時間 forever 迴圈。完整單檔；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_sensor_ready_event -do "run -all; quit -f"。預期：兩個等待者都在 7ns 通過、讀值為 42、印出 PASS。本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_sensor_ready_event;
  event ready;
  int reading = 0;
  bit early_waiter_done = 0, late_waiter_done = 0;
  initial begin
    fork
      begin
        wait (ready.triggered);
        if (reading != 42 || $time != 7) $fatal(1, "Early waiter saw wrong value or time");
        early_waiter_done = 1;
      end
      begin
        #7;
        reading = 42;
        ->ready;
        wait (ready.triggered); // This remains true for the current time slot.
        if (reading != 42 || $time != 7) $fatal(1, "Same-slot waiter missed event");
        late_waiter_done = 1;
      end
    join
    if (!early_waiter_done || !late_waiter_done) $fatal(1, "An event waiter was lost");
    $display("PASS: early and same-slot event waiters observed reading 42 at 7ns");
    $finish;
  end
  initial begin #50; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
