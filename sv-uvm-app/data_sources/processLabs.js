export const processLabs = {
  'sv-ch21': {
    title: '獨立主範例：交易 Timeout 不誤殺先前啟動的工作',
    top: 'tb_guarded_fork',
    content: '情境：背景紀錄器需在 40ns 完成，交易在 10ns timeout；取消交易分支時須保留背景紀錄器。完整單檔，採用外層 fork...join 保護罩隔離 disable fork。iverilog -g2012 -s tb_guarded_fork -o lab.vvp lab.sv；vvp lab.vvp。預期：timeout 在 10ns、背景紀錄器在 40ns 完成，印出 PASS。此例不假設兩個同時到期分支的排程順序。',
    code: `module tb_guarded_fork;
  timeunit 1ns; timeprecision 1ps;
  bit background_done = 0, timed_out = 0, late_response = 0;
  initial begin
    fork
      begin #40; background_done = 1; end
    join_none
    fork
      begin : transaction_owner
        fork
          begin #25; late_response = 1; end
          begin #10; timed_out = 1; end
        join_any
        disable fork; // Only the direct children of transaction_owner.
      end
    join
    if (!timed_out || late_response || $time != 10)
      $fatal(1, "Wrong transaction winner");
    wait fork;
    if (!background_done || late_response || $time != 40)
      $fatal(1, "Background work was killed or late response survived");
    $display("PASS: transaction timed out at 10ns; background survived to 40ns");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  },
  'sv-ch22': {
    title: '獨立主範例：以 Process Handle 精準中止單一工作者',
    top: 'tb_process_handles',
    simulator: 'full-systemverilog',
    requiredFeatures: ['process-class', 'process-self', 'process-kill'],
    content: '情境：兩個工作者各自取得 process::self() handle；控制端只中止慢速工作者，快速工作者仍完成。使用不同延遲避免同時間槽競爭。完整單檔，不依賴其他章節；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_process_handles -do "run -all; quit -f"。預期：快速工作者於 10ns 完成、慢速工作者於 5ns 被中止、最後印出 PASS。本環境尚未實際模擬。',
    code: '`timescale 1ns/1ps\n' + `module tb_process_handles;
  process slow_handle, fast_handle;
  bit slow_done = 0, fast_done = 0;
  initial begin
    fork
      begin
        slow_handle = process::self();
        #30;
        slow_done = 1;
      end
      begin
        fast_handle = process::self();
        #10;
        fast_done = 1;
      end
      begin
        wait (slow_handle != null && fast_handle != null);
        #5;
        slow_handle.kill();
      end
    join
    if (!fast_done || slow_done || $time != 10)
      $fatal(1, "Wrong worker was killed or fast worker did not finish");
    if (slow_handle.status() != process::KILLED)
      $fatal(1, "Slow worker did not report KILLED");
    $display("PASS: slow worker killed at 5ns, fast worker completed at 10ns");
    $finish;
  end
  initial begin #100; $fatal(1, "Watchdog expired"); end
endmodule`
  }
};
