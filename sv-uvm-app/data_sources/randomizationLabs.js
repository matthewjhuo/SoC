export const randomizationLabs = {
  'sv-ch31': {
    title: '獨立主範例：隨機交易前後的生命週期檢查',
    top: 'tb_randomization_hooks',
    simulator: 'full-systemverilog',
    requiredFeatures: ['class-constraints', 'pre-randomize', 'post-randomize'],
    content: '情境：產生單位址與資料欄位；pre_randomize 記錄呼叫次數，post_randomize 將兩欄位 XOR 成校驗碼。單檔自帶類別與檢查，不依賴固定 seed。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_randomization_hooks -do "run -all; quit -f"。預期：八次成功求解、兩個 hook 各呼叫八次，每筆校驗碼正確，印出 PASS。本環境尚未實際模擬。',
    code: `class SimpleFrame;
  rand bit [7:0] address, data;
  bit [7:0] checksum;
  int before_calls = 0, after_calls = 0;
  constraint c_address { address inside {[1:15]}; }
  function void pre_randomize(); before_calls++; endfunction
  function void post_randomize();
    checksum = address ^ data;
    after_calls++;
  endfunction
endclass
module tb_randomization_hooks;
  SimpleFrame frame;
  initial begin
    frame = new();
    repeat (8) begin
      if (!frame.randomize()) $fatal(1, "Frame solver failed");
      if (frame.address < 1 || frame.address > 15 ||
          frame.checksum != (frame.address ^ frame.data))
        $fatal(1, "Frame field or checksum mismatch");
    end
    if (frame.before_calls != 8 || frame.after_calls != 8)
      $fatal(1, "Randomization hooks did not run exactly eight times");
    $display("PASS: eight solved frames and matching pre/post hooks");
    $finish;
  end
endmodule`
  },
  'sv-ch32': {
    title: '獨立主範例：以硬式 Inline 約束覆寫預設位址',
    top: 'tb_soft_address',
    simulator: 'full-systemverilog',
    requiredFeatures: ['class-constraints', 'soft-constraints', 'inline-randomize'],
    content: '情境：一般請求位址預設位於低記憶體；特殊測試改選高記憶體，不應因預設 soft 約束而無解。單檔自帶類別與定向檢查。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_soft_address -do "run -all; quit -f"。預期：一般請求低於 128，inline 請求為 200，印出 PASS。不以隨機分布比例判斷結果。本環境尚未實際模擬。',
    code: `class AddressRequest;
  rand bit [7:0] address;
  constraint default_region { soft address < 8'd128; }
endclass
module tb_soft_address;
  AddressRequest request;
  initial begin
    request = new();
    if (!request.randomize()) $fatal(1, "Default randomization failed");
    if (request.address >= 128) $fatal(1, "Soft default not applied");
    if (!request.randomize() with { address == 8'd200; })
      $fatal(1, "Inline override failed");
    if (request.address != 200) $fatal(1, "Wrong inline address");
    $display("PASS: soft low-region default overridden by hard address 200");
    $finish;
  end
endmodule`
  },
  'sv-ch33': {
    title: '獨立主範例：先選模式再求解其資料欄位',
    top: 'tb_mode_ordering',
    simulator: 'full-systemverilog',
    requiredFeatures: ['class-constraints', 'implication-constraints', 'solve-before'],
    content: '情境：讀取模式只允許偶數資料，寫入模式只允許奇數資料；solve mode before value 指定求解順序，不改變合法解集合。單檔自帶類別及 20 次檢查。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_mode_ordering -do "run -all; quit -f"。預期：所有成功求解的配對均符合模式規則，並分別以 inline 約束強制檢查模式 0、1，印出 PASS。不以有限次抽樣推斷機率。此例尚未實際模擬。',
    code: `class ModeValue;
  rand bit mode;
  rand bit [3:0] value;
  constraint legal {
    solve mode before value;
    (mode == 0) -> (value % 2 == 0);
    (mode == 1) -> (value % 2 == 1);
  }
endclass
module tb_mode_ordering;
  ModeValue item;
  task automatic check();
    if ((int'(item.value) % 2) != int'(item.mode))
      $fatal(1, "Mode/value parity mismatch");
  endtask
  initial begin
    item = new();
    repeat (20) begin
      if (!item.randomize()) $fatal(1, "Solver failed");
      check();
    end
    if (!item.randomize() with { mode == 0; }) $fatal(1, "Mode zero failed");
    check();
    if (!item.randomize() with { mode == 1; }) $fatal(1, "Mode one failed");
    check();
    $display("PASS: implication constraints hold under both ordered modes");
    $finish;
  end
endmodule`
  },
  'sv-ch34': {
    title: '獨立主範例：加權長度與四通道互異優先級',
    top: 'tb_weighted_priorities',
    simulator: 'full-systemverilog',
    requiredFeatures: ['class-constraints', 'dist-operator', 'unique-constraint'],
    content: '情境：DMA 長度以 dist 加權選 1、2、4；四通道優先級須互異。單檔自帶類別及逐次合法性檢查。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_weighted_priorities -do "run -all; quit -f"。預期：20 次求解均合法且四個優先級恰涵蓋 0–3，印出 PASS。加權分布是傾向而非每 20 次必須達成的硬性命中數。本環境尚未實際模擬。',
    code: `class DmaPriorities;
  rand bit [2:0] length;
  rand bit [1:0] priority[4];
  constraint legal {
    length dist {1 := 1, 2 := 2, 4 := 4};
    unique {priority};
  }
endclass
module tb_weighted_priorities;
  DmaPriorities cfg;
  bit [3:0] seen;
  initial begin
    cfg = new();
    repeat (20) begin
      if (!cfg.randomize()) $fatal(1, "Weighted solver failed");
      if (!(cfg.length inside {1, 2, 4})) $fatal(1, "Illegal length");
      seen = 0;
      foreach (cfg.priority[i]) seen[cfg.priority[i]] = 1;
      if (seen !== 4'b1111) $fatal(1, "Priorities are not a permutation");
    end
    $display("PASS: 20 legal weighted-length configurations with unique priorities");
    $finish;
  end
endmodule`
  }
};
