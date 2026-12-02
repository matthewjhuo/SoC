export const containerLabs = {
  'sv-ch36': {
    title: '獨立主範例：FSM Enum 狀態巡覽與非法狀態檢查',
    top: 'tb_fsm_enum',
    simulator: 'full-systemverilog',
    requiredFeatures: ['enum-methods', 'enum-next'],
    content: '情境：控制器有 IDLE、SETUP、ACCESS 三態；以 enum 內建 first/next/last/num 巡覽合法狀態，並確認狀態數與順序。單檔自檢，不依賴前章。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_fsm_enum -do "run -all; quit -f"。預期：三態依序出現，狀態數為 3，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_fsm_enum;
  typedef enum logic [1:0] {IDLE = 2'b00, SETUP = 2'b01, ACCESS = 2'b10} state_t;
  state_t state;
  initial begin
    state = state.first();
    if (state != IDLE || state.num() != 3) $fatal(1, "Wrong enum start or count");
    state = state.next();
    if (state != SETUP) $fatal(1, "Expected SETUP");
    state = state.next();
    if (state != ACCESS || state != state.last()) $fatal(1, "Expected ACCESS as final state");
    $display("PASS: three enum states traversed in declaration order");
    $finish;
  end
endmodule`
  },
  'sv-ch37': {
    title: '獨立主範例：格式化交易日誌與字串欄位擷取',
    top: 'tb_transaction_log',
    content: '情境：將交易 ID 與資料寫成固定格式日誌，再檢查長度、前綴與結尾資料。單檔無其他依賴。iverilog -g2012 -s tb_transaction_log -o lab.vvp lab.sv；vvp lab.vvp。預期：日誌為 ID=07 DATA=2a，檢查通過後印出 PASS。',
    code: `module tb_transaction_log;
  string log_line;
  initial begin
    log_line = $sformatf("ID=%02d DATA=%02h", 7, 8'h2a);
    if (log_line != "ID=07 DATA=2a") $fatal(1, "Formatting failed: %s", log_line);
    if (log_line.len() != 13) $fatal(1, "Unexpected log length");
    if (log_line.substr(0, 4) != "ID=07" || log_line.substr(11, 12) != "2a")
      $fatal(1, "String slicing failed");
    $display("PASS: fixed-format log and independent field checks");
    $finish;
  end
endmodule`
  },
  'sv-ch39': {
    title: '獨立主範例：以 Associative Array 建立稀疏暫存器模型',
    top: 'tb_sparse_registers',
    simulator: 'full-systemverilog',
    requiredFeatures: ['associative-arrays', 'associative-array-methods'],
    content: '情境：僅有 0x1000 與 0xF000 兩個實際暫存器，使用 associative array 避免配置整段位址空間。檢查 exists、num、first 與 next，並明確不讀取不存在的鍵。單檔；Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_sparse_registers -do "run -all; quit -f"。預期：兩個鍵依位址順序巡覽，值為 0x55 與 0xAA，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_sparse_registers;
  bit [7:0] registers[longint unsigned];
  longint unsigned address;
  initial begin
    registers[64'h1000] = 8'h55;
    registers[64'hf000] = 8'haa;
    if (registers.num() != 2 || registers.exists(64'h2000))
      $fatal(1, "Sparse map contains wrong entries");
    if (!registers.first(address) || address != 64'h1000 || registers[address] != 8'h55)
      $fatal(1, "First sparse entry wrong");
    if (!registers.next(address) || address != 64'hf000 || registers[address] != 8'haa)
      $fatal(1, "Second sparse entry wrong");
    if (registers.next(address)) $fatal(1, "Unexpected third entry");
    $display("PASS: sparse register map contains exactly two ordered keys");
    $finish;
  end
endmodule`
  },
  'sv-ch38': {
    title: '獨立主範例：Queue 彈出與 Dynamic Array 擴容',
    top: 'tb_buffer_choices',
    code: `module tb_buffer_choices;
  int fifo[$];
  int samples[];
  int first;
  initial begin
    fifo.push_back(11);
    fifo.push_back(22);
    first = fifo.pop_front();
    if (first != 11 || fifo.size() != 1 || fifo[0] != 22)
      $fatal(1, "Queue FIFO behavior failed");
    samples = new[2];
    samples[0] = 3; samples[1] = 5;
    samples = new[3](samples);
    samples[2] = 8;
    if (samples.size() != 3 || samples[0] != 3 ||
        samples[1] != 5 || samples[2] != 8)
      $fatal(1, "Dynamic array resize lost values");
    $display("PASS: FIFO pop and preserving dynamic-array resize");
    $finish;
  end
endmodule`,
    content: '情境：Queue 作為待處理資料 FIFO；Dynamic Array 保存已收集樣本並擴容。單檔自檢兩種容器的不同操作，不涉及效能基準測量。iverilog -g2012 -s tb_buffer_choices -o lab.vvp lab.sv；vvp lab.vvp。預期：彈出 11 後仍有 22，擴容後保留 3、5 並新增 8，最後印出 PASS。'
  },
  'sv-ch40': {
    title: '獨立主範例：Automatic Task 讓兩條工作執行緒互不覆蓋',
    top: 'tb_reentrant_workers',
    code: `module tb_reentrant_workers;
  timeunit 1ns; timeprecision 1ps;
  int result_a = 0, result_b = 0;
  task automatic compute(input int value, output int result);
    int local_copy;
    local_copy = value;
    #5;
    result = local_copy * 2;
  endtask
  initial begin
    fork
      compute(3, result_a);
      compute(7, result_b);
    join
    if (result_a != 6 || result_b != 14 || $time != 5)
      $fatal(1, "Automatic task frames were not independent");
    $display("PASS: two reentrant task calls completed independently at 5ns");
    $finish;
  end
  initial begin #30; $fatal(1, "Watchdog expired"); end
endmodule`,
    content: '情境：兩個 worker 在同一時間呼叫一個 task，必須各自保留輸入與區域暫存值；將 task 宣告為 automatic。單檔自檢，無外部 DUT。iverilog -g2012 -s tb_reentrant_workers -o lab.vvp lab.sv；vvp lab.vvp。預期：5ns 同時得到 6 與 14，印出 PASS。這只驗證 automatic 呼叫的隔離，不推斷所有 static task 的具體競態結果。'
  }
};
