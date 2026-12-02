export const coverageLabs = {
  'sv-ch11': {
    title: '獨立主範例：校準位址的兩次命中門檻',
    top: 'tb_calibration_bins',
    simulator: 'full-systemverilog',
    requiredFeatures: ['covergroups', 'filtered-bins'],
    content: '情境：四個 4-byte 對齊校準位址各須量測兩次才算覆蓋。完整單檔不依賴其他章節。需支援 covergroup 與 with 分箱的模擬器；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_calibration_bins -do "run -all; quit -f"。預期：disabled 樣本不計數，第一輪覆蓋率為 0%，第二輪為 100%，最後 PASS。本環境尚未實際模擬。',
    code: `module tb_calibration_bins;
  covergroup Calibration with function sample(bit enabled, bit [3:0] addr);
    option.per_instance = 1;
    cp_addr: coverpoint addr iff (enabled) {
      option.at_least = 2;
      bins aligned[] = {[0:15]} with (item % 4 == 0);
    }
  endgroup
  Calibration meter;
  initial begin
    meter = new();
    for (int a = 0; a < 16; a += 4) meter.sample(0, a);
    for (int a = 0; a < 16; a += 4) meter.sample(1, a);
    if (meter.get_inst_coverage() != 0.0) $fatal(1, "Disabled sample counted or threshold ignored");
    for (int a = 0; a < 16; a += 4) meter.sample(1, a);
    if (meter.get_inst_coverage() < 99.999) $fatal(1, "Four bins must each have two hits");
    $display("PASS: gated samples ignored, coverage rises from 0 to 100 percent");
    $finish;
  end
endmodule`
  },
  'sv-ch12': {
    title: '獨立主範例：裁剪快取操作的無效交叉組合',
    top: 'tb_cache_cross',
    simulator: 'full-systemverilog',
    requiredFeatures: ['covergroups', 'cross-coverage'],
    content: '情境：快取支援讀、寫、清除三種操作及單筆／批次兩種模式，但清除沒有批次模式。從六個交叉組合排除一個，留下五個必測 bins。單檔無 DUT 依賴。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_cache_cross -do "run -all; quit -f"。預期：前四組命中時 cross 為 80%，最後清除單筆命中後為 100%，印出 PASS。ignore_bins 只排除統計，並不是協定錯誤檢查器。本環境尚未實際模擬。',
    code: `module tb_cache_cross;
  covergroup CacheCoverage with function sample(int operation, bit batch);
    option.per_instance = 1;
    cp_op: coverpoint operation {
      bins read_op = {0}; bins write_op = {1}; bins flush_op = {2};
    }
    cp_batch: coverpoint batch {
      bins single_op = {0}; bins batch_op = {1};
    }
    legal_pairs: cross cp_op, cp_batch {
      ignore_bins no_batch_flush = binsof(cp_op.flush_op) && binsof(cp_batch.batch_op);
    }
  endgroup
  CacheCoverage meter;
  real percent;
  initial begin
    meter = new();
    for (int op = 0; op < 2; op++) begin
      meter.sample(op, 0);
      meter.sample(op, 1);
    end
    percent = meter.legal_pairs.get_inst_coverage();
    if (percent < 79.999 || percent > 80.001) $fatal(1, "Expected four of five bins, got %f", percent);
    meter.sample(2, 0);
    if (meter.legal_pairs.get_inst_coverage() < 99.999) $fatal(1, "Final legal pair missing");
    $display("PASS: five legal cross bins, 80 to 100 percent");
    $finish;
  end
endmodule`
  },
  'sv-ch13': {
    title: '獨立主範例：追蹤感測器轉換流程與命令遮罩',
    top: 'tb_sensor_transitions',
    simulator: 'full-systemverilog',
    requiredFeatures: ['covergroups', 'transition-bins', 'wildcard-bins'],
    content: '情境：感測器有休眠、轉換、完成三態，追蹤一次完成及連續兩次轉換的路徑；命令高兩位分成四類。使用明確 sample()，每次呼叫代表一次取樣，不依賴時脈排程或其他範例。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c -coverage tb_sensor_transitions -do "run -all; quit -f"。預期：兩條轉移路徑與四個命令 bins 全部命中，兩個 coverpoint 都為 100%，印出 PASS。本例只送已知 2-state 命令，不測 X/Z 匹配。本環境尚未實際模擬。',
    code: `module tb_sensor_transitions;
  covergroup SensorCoverage with function sample(bit [1:0] state, bit [3:0] command);
    option.per_instance = 1;
    cp_path: coverpoint state {
      bins short_conversion = (0 => 1 => 2 => 0);
      bins long_conversion = (0 => 1 [*2] => 2 => 0);
    }
    cp_command: coverpoint command {
      wildcard bins config_cmd = {4'b00??};
      wildcard bins start_cmd = {4'b01??};
      wildcard bins read_cmd = {4'b10??};
      wildcard bins sleep_cmd = {4'b11??};
    }
  endgroup
  SensorCoverage meter;
  initial begin
    meter = new();
    meter.sample(0, 4'h1);
    meter.sample(1, 4'h5);
    meter.sample(2, 4'h9);
    meter.sample(0, 4'hd);
    meter.sample(1, 4'h5);
    meter.sample(1, 4'h5);
    meter.sample(2, 4'h9);
    meter.sample(0, 4'hd);
    if (meter.cp_path.get_inst_coverage() < 99.999) $fatal(1, "Conversion path missing");
    if (meter.cp_command.get_inst_coverage() < 99.999) $fatal(1, "Command category missing");
    $display("PASS: two conversion paths and four command masks");
    $finish;
  end
endmodule`
  }
};
