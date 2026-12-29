// M3-08: Synchronous FIFO Verification Project — Complete Spec, Golden RTL, Starter TB,
// Independent Reference Grader TB, Coverage Plan & 3 Reproducible Buggy RTL Variants.
// All HDL files target IEEE 1800-2012 subset verified in BOTH Icarus Verilog 12.0 & Verilator 5.020.

export const FIFO_PROJECT_ID = 'sync-fifo-v1';

// M3.1-01: Strictly separated Assessment Modes (separate from Execution Mode & Grading Mode)
export const ASSESSMENT_MODES = Object.freeze([
  {
    id: 'demonstration',
    label: 'Demonstration Mode',
    labelZh: '示範模式（Demonstration）',
    gradingMode: 'none',
    eligibleForProjectCredit: false,
    description: '使用完整 Golden RTL 與範例 Testbench 觀察真實模擬與波形；可記錄示範執行，但絕不核發專案完成學分。',
  },
  {
    id: 'guided-lab',
    label: 'Guided Lab Mode',
    labelZh: '引導實驗模式（Guided Lab）',
    gradingMode: 'rtl-reference-grader',
    eligibleForProjectCredit: false,
    description: '依循明確步驟驗證 Reset、Overflow、Simultaneous R/W 與 Wrap-Around 邊界行為。',
  },
  {
    id: 'rtl-challenge',
    label: 'RTL Design Challenge',
    labelZh: 'RTL 設計挑戰（RTL Challenge）',
    gradingMode: 'rtl-reference-grader',
    eligibleForProjectCredit: true,
    description: '由學生實作 sync_fifo.sv，透過獨立可信 Reference Testbench（10 情境＋Scoreboard＋斷言）驗收；未修改之預設 Golden 範例不得直接取得學分。',
  },
  {
    id: 'verification-challenge',
    label: 'Verification Challenge',
    labelZh: '驗證工程挑戰（Verification Challenge）',
    gradingMode: 'tb-mutation-grader',
    eligibleForProjectCredit: true,
    description: '由學生撰寫 tb_sync_fifo.sv（絕不替換學生 TB），須先通過 Golden DUT（0% 誤報）並偵測 12 組 FIFO Mutants。',
  },
]);

export const GUIDED_LAB_STEPS = Object.freeze([
  { step: 1, title: '檢查 Active-Low Reset 與 1-cycle 同步讀取延遲', target: 'T01_RESET, T02_SINGLE_WR_RD' },
  { step: 2, title: '驗證 Fill-to-Full / Drain-to-Empty 與 Overflow/Underflow 保護', target: 'T03..T06' },
  { step: 3, title: '驗證 Simultaneous R/W 與 Pointer Wrap-Around 邊界條件', target: 'T07_SIMUL_RW, T08_WRAP_AROUND' },
  { step: 4, title: '載入缺陷 Mutant 並透過 VCD Waveform Viewer 定位錯誤時間點', target: 'MUT-01..MUT-12' },
]);

export const FIFO_REQUIRED_SCENARIOS = Object.freeze([
  'T01_RESET',
  'T02_SINGLE_WR_RD',
  'T03_FILL_TO_FULL',
  'T04_DRAIN_TO_EMPTY',
  'T05_OVERFLOW',
  'T06_UNDERFLOW',
  'T07_SIMUL_RW',
  'T08_WRAP_AROUND',
  'T09_RESET_DURING_TRAFFIC',
  'T10_RANDOM_STRESS',
]);

export const FIFO_GOLDEN_RTL = `// Synchronous FIFO Golden RTL (M3-08)
// Parameters: DATA_WIDTH=8, DEPTH=16, Active-Low Async Reset, Rising-Edge Sync Read (1-cycle latency)
\`timescale 1ns/1ps

module sync_fifo #(
  parameter int DATA_WIDTH = 8,
  parameter int DEPTH      = 16
) (
  input  logic                  clk,
  input  logic                  rst_n,
  input  logic                  wr_en,
  input  logic                  rd_en,
  input  logic [DATA_WIDTH-1:0] wr_data,
  output logic [DATA_WIDTH-1:0] rd_data,
  output logic                  full,
  output logic                  empty,
  output logic [$clog2(DEPTH):0] count,
  output logic                  overflow_flag,
  output logic                  underflow_flag
);
  localparam int ADDR_WIDTH = $clog2(DEPTH);

  logic [DATA_WIDTH-1:0] mem [0:DEPTH-1];
  logic [ADDR_WIDTH-1:0] wr_ptr;
  logic [ADDR_WIDTH-1:0] rd_ptr;

  assign empty = (count == 0);
  assign full  = (count == DEPTH);

  // Boundary policy:
  // - Simultaneous R/W when full is allowed (pop frees a slot for push; count stays DEPTH).
  // - Overflow occurs only when wr_en && full && !rd_en.
  // - Underflow occurs whenever rd_en && empty (even if wr_en is asserted simultaneously).
  logic do_wr;
  logic do_rd;
  assign do_rd = rd_en && !empty;
  assign do_wr = wr_en && (!full || do_rd);

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      wr_ptr         <= '0;
      rd_ptr         <= '0;
      count          <= '0;
      rd_data        <= '0;
      overflow_flag  <= 1'b0;
      underflow_flag <= 1'b0;
    end else begin
      overflow_flag  <= wr_en && full && !rd_en;
      underflow_flag <= rd_en && empty;

      if (do_wr) begin
        mem[wr_ptr] <= wr_data;
        wr_ptr      <= (wr_ptr == DEPTH - 1) ? '0 : (wr_ptr + 1'b1);
      end

      if (do_rd) begin
        rd_data <= mem[rd_ptr];
        rd_ptr  <= (rd_ptr == DEPTH - 1) ? '0 : (rd_ptr + 1'b1);
      end

      case ({do_wr, do_rd})
        2'b10:   count <= count + 1'b1;
        2'b01:   count <= count - 1'b1;
        default: count <= count;
      endcase
    end
  end
endmodule
`;

export const FIFO_STARTER_TB = `// Starter Testbench for Synchronous FIFO (M3-08)
// Students can extend this testbench with directed/random scenarios and inspect sim.vcd in Waveform Viewer.
\`timescale 1ns/1ps

module tb_sync_fifo;
  localparam int DATA_WIDTH = 8;
  localparam int DEPTH      = 16;

  logic                  clk = 1'b0;
  logic                  rst_n;
  logic                  wr_en;
  logic                  rd_en;
  logic [DATA_WIDTH-1:0] wr_data;
  logic [DATA_WIDTH-1:0] rd_data;
  logic                  full;
  logic                  empty;
  logic [$clog2(DEPTH):0] count;
  logic                  overflow_flag;
  logic                  underflow_flag;

  always #5 clk = ~clk;

  sync_fifo #(.DATA_WIDTH(DATA_WIDTH), .DEPTH(DEPTH)) dut (
    .clk(clk), .rst_n(rst_n),
    .wr_en(wr_en), .rd_en(rd_en),
    .wr_data(wr_data), .rd_data(rd_data),
    .full(full), .empty(empty), .count(count),
    .overflow_flag(overflow_flag), .underflow_flag(underflow_flag)
  );

  initial begin
    $dumpfile("sim.vcd");
    $dumpvars(0, tb_sync_fifo);
  end

  int errors = 0;
  int checks = 0;

  task automatic step_cycle(input logic w, input logic r, input logic [7:0] d);
    begin
      @(negedge clk);
      wr_en   = w;
      rd_en   = r;
      wr_data = d;
      @(posedge clk);
      #1;
    end
  endtask

  initial begin
    rst_n = 1'b0; wr_en = 1'b0; rd_en = 1'b0; wr_data = 8'h00;
    #12;
    if (!empty || full || count !== 0) begin
      $display("FAIL: Reset state mismatch empty=%0b full=%0b count=%0d", empty, full, count);
      errors++;
    end
    checks++;

    @(negedge clk); rst_n = 1'b1;

    // Single write then single read (1-cycle synchronous read latency)
    step_cycle(1'b1, 1'b0, 8'hA5);
    if (count !== 1 || empty) begin
      $display("FAIL: Expected count=1 after write, got %0d", count);
      errors++;
    end
    checks++;

    step_cycle(1'b0, 1'b1, 8'h00);
    if (rd_data !== 8'hA5 || !empty || count !== 0) begin
      $display("FAIL: Expected rd_data=0xA5 empty=1, got rd_data=0x%02h empty=%0b count=%0d", rd_data, empty, count);
      errors++;
    end
    checks++;

    // Fill to full (16 entries)
    for (int i = 0; i < DEPTH; i++) begin
      step_cycle(1'b1, 1'b0, 8'h10 + i[7:0]);
    end
    if (!full || count !== DEPTH) begin
      $display("FAIL: Expected full=1 count=16, got full=%0b count=%0d", full, count);
      errors++;
    end
    checks++;

    // Overflow protection check
    step_cycle(1'b1, 1'b0, 8'hFF);
    if (!overflow_flag || count !== DEPTH) begin
      $display("FAIL: Overflow protection failed overflow=%0b count=%0d", overflow_flag, count);
      errors++;
    end
    checks++;

    // Drain and verify FIFO order
    for (int i = 0; i < DEPTH; i++) begin
      step_cycle(1'b0, 1'b1, 8'h00);
      if (rd_data !== (8'h10 + i[7:0])) begin
        $display("FAIL: Drain mismatch at idx=%0d exp=0x%02h got=0x%02h", i, 8'h10 + i[7:0], rd_data);
        errors++;
      end
      checks++;
    end

    if (errors == 0)
      $display("PASS: Starter FIFO testbench passed (%0d checks)", checks);
    else
      $display("FAIL: Starter FIFO testbench detected %0d error(s)", errors);
    $finish;
  end
endmodule
`;

// Independent Reference Grader Testbench (M3-06 + M3-08)
// Runs against student RTL with an independent circular-queue reference model, scoreboard,
// assertions, and all 10 mandatory verification scenarios.
export const FIFO_REFERENCE_GRADER_TB = `// Independent Reference Model & Auto-Grader Testbench (M3-06 + M3-08)
// Verifies all 10 mandatory scenarios:
//   T01_RESET, T02_SINGLE_WR_RD, T03_FILL_TO_FULL, T04_DRAIN_TO_EMPTY,
//   T05_OVERFLOW, T06_UNDERFLOW, T07_SIMUL_RW, T08_WRAP_AROUND,
//   T09_RESET_DURING_TRAFFIC, T10_RANDOM_STRESS
\`timescale 1ns/1ps

module tb_sync_fifo_grader;
  localparam int DATA_WIDTH = 8;
  localparam int DEPTH      = 16;

  logic                  clk = 1'b0;
  logic                  rst_n;
  logic                  wr_en;
  logic                  rd_en;
  logic [DATA_WIDTH-1:0] wr_data;
  logic [DATA_WIDTH-1:0] rd_data;
  logic                  full;
  logic                  empty;
  logic [$clog2(DEPTH):0] count;
  logic                  overflow_flag;
  logic                  underflow_flag;

  always #5 clk = ~clk;

  sync_fifo #(.DATA_WIDTH(DATA_WIDTH), .DEPTH(DEPTH)) dut (
    .clk(clk), .rst_n(rst_n),
    .wr_en(wr_en), .rd_en(rd_en),
    .wr_data(wr_data), .rd_data(rd_data),
    .full(full), .empty(empty), .count(count),
    .overflow_flag(overflow_flag), .underflow_flag(underflow_flag)
  );

  initial begin
    $dumpfile("sim.vcd");
    $dumpvars(0, tb_sync_fifo_grader);
  end

  // Independent Reference Queue Model (synthesizable circular buffer for Icarus+Verilator parity)
  logic [7:0] ref_mem [0:DEPTH-1];
  int ref_head = 0;
  int ref_tail = 0;
  int ref_cnt  = 0;
  logic [7:0] ref_rd_data = 8'h00;

  int sb_checks   = 0;
  int assert_pass = 0;
  int fail_count  = 0;
  int cov_bins    = 0;

  task automatic reset_ref();
    begin
      ref_head    = 0;
      ref_tail    = 0;
      ref_cnt     = 0;
      ref_rd_data = 8'h00;
    end
  endtask

  task automatic check_invariants(input [255:0] tag);
    begin
      // Assertion 1: full & empty mutually exclusive
      if (full && empty) begin
        $display("Assertion failed [%0s]: full and empty simultaneously high", tag);
        fail_count++;
      end else begin
        assert_pass++;
      end
      // Assertion 2: count within [0, DEPTH]
      if (count > DEPTH) begin
        $display("Assertion failed [%0s]: count=%0d exceeds DEPTH=%0d", tag, count, DEPTH);
        fail_count++;
      end else begin
        assert_pass++;
      end
      // Assertion 3: flags match count
      if ((empty !== (count == 0)) || (full !== (count == DEPTH))) begin
        $display("Assertion failed [%0s]: flag/count mismatch count=%0d empty=%0b full=%0b", tag, count, empty, full);
        fail_count++;
      end else begin
        assert_pass++;
      end
    end
  endtask

  task automatic drive_and_check(
    input logic       w,
    input logic       r,
    input logic [7:0] d,
    input [255:0]     tag
  );
    logic exp_rd, exp_wr, exp_ovf, exp_udf;
    begin
      exp_rd  = r && (ref_cnt > 0);
      exp_wr  = w && ((ref_cnt < DEPTH) || exp_rd);
      exp_ovf = w && (ref_cnt == DEPTH) && !r;
      exp_udf = r && (ref_cnt == 0);

      @(negedge clk);
      wr_en   = w;
      rd_en   = r;
      wr_data = d;
      @(posedge clk);
      #1;

      if (exp_rd) begin
        ref_rd_data = ref_mem[ref_head];
        ref_head    = (ref_head + 1) % DEPTH;
      end
      if (exp_wr) begin
        ref_mem[ref_tail] = d;
        ref_tail          = (ref_tail + 1) % DEPTH;
      end
      if (exp_wr && !exp_rd) ref_cnt = ref_cnt + 1;
      else if (!exp_wr && exp_rd) ref_cnt = ref_cnt - 1;

      sb_checks++;
      if (count !== ref_cnt[4:0]) begin
        $display("ERROR: [%0s] count mismatch exp=%0d got=%0d (w=%0b r=%0b)", tag, ref_cnt, count, w, r);
        fail_count++;
      end
      if (exp_rd && (rd_data !== ref_rd_data)) begin
        $display("ERROR: [%0s] rd_data mismatch exp=0x%02h got=0x%02h", tag, ref_rd_data, rd_data);
        fail_count++;
      end
      if (overflow_flag !== exp_ovf) begin
        $display("ERROR: [%0s] overflow_flag mismatch exp=%0b got=%0b", tag, exp_ovf, overflow_flag);
        fail_count++;
      end
      if (underflow_flag !== exp_udf) begin
        $display("ERROR: [%0s] underflow_flag mismatch exp=%0b got=%0b", tag, exp_udf, underflow_flag);
        fail_count++;
      end
      check_invariants(tag);
    end
  endtask

  int prev_fail;
  logic [31:0] lfsr = 32'hACE1_2026;

  initial begin
    wr_en = 1'b0; rd_en = 1'b0; wr_data = 8'h00;

    // T01: Reset
    prev_fail = fail_count;
    rst_n = 1'b0;
    reset_ref();
    #12;
    check_invariants("T01_RESET");
    if (!empty || full || count !== 0 || rd_data !== 8'h00) begin
      $display("ERROR: [T01_RESET] reset outputs invalid");
      fail_count++;
    end
    @(negedge clk); rst_n = 1'b1;
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T01_RESET"); cov_bins++; end

    // T02: Single Write / Read
    prev_fail = fail_count;
    drive_and_check(1'b1, 1'b0, 8'h5A, "T02_WR");
    drive_and_check(1'b0, 1'b1, 8'h00, "T02_RD");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T02_SINGLE_WR_RD"); cov_bins++; end

    // T03: Fill to Full (16 writes)
    prev_fail = fail_count;
    for (int i = 0; i < DEPTH; i++) begin
      drive_and_check(1'b1, 1'b0, 8'h20 + i[7:0], "T03_FILL");
    end
    if (!full || count !== DEPTH) begin
      $display("ERROR: [T03_FILL_TO_FULL] expected full=1 count=16");
      fail_count++;
    end
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T03_FILL_TO_FULL"); cov_bins++; end

    // T05: Overflow Protection (write when full, verify no data corruption)
    prev_fail = fail_count;
    drive_and_check(1'b1, 1'b0, 8'hEE, "T05_OVF1");
    drive_and_check(1'b1, 1'b0, 8'hDD, "T05_OVF2");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T05_OVERFLOW"); cov_bins++; end

    // T04: Drain to Empty (verify all 16 original entries intact after overflow attempts)
    prev_fail = fail_count;
    for (int i = 0; i < DEPTH; i++) begin
      drive_and_check(1'b0, 1'b1, 8'h00, "T04_DRAIN");
    end
    if (!empty || count !== 0) begin
      $display("ERROR: [T04_DRAIN_TO_EMPTY] expected empty=1 count=0");
      fail_count++;
    end
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T04_DRAIN_TO_EMPTY"); cov_bins++; end

    // T06: Underflow Protection (read when empty)
    prev_fail = fail_count;
    drive_and_check(1'b0, 1'b1, 8'h00, "T06_UDF1");
    drive_and_check(1'b0, 1'b1, 8'h00, "T06_UDF2");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T06_UNDERFLOW"); cov_bins++; end

    // T07: Simultaneous Read / Write (empty, mid-level, and full boundary)
    prev_fail = fail_count;
    drive_and_check(1'b1, 1'b1, 8'h90, "T07_SIMUL_EMPTY");
    drive_and_check(1'b1, 1'b0, 8'h91, "T07_PRELOAD");
    for (int i = 0; i < 6; i++) begin
      drive_and_check(1'b1, 1'b1, 8'hA0 + i[7:0], "T07_SIMUL_MID");
    end
    // Fill remaining slots and test simultaneous R/W at full
    while (ref_cnt < DEPTH) drive_and_check(1'b1, 1'b0, 8'hB0 + ref_cnt[7:0], "T07_TOPUP");
    drive_and_check(1'b1, 1'b1, 8'hCC, "T07_SIMUL_FULL");
    drive_and_check(1'b1, 1'b1, 8'hCD, "T07_SIMUL_FULL2");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T07_SIMUL_RW"); cov_bins++; end

    // T08: Pointer Wrap-Around (>3x DEPTH continuous push/pop)
    prev_fail = fail_count;
    for (int i = 0; i < 8; i++) drive_and_check(1'b0, 1'b1, 8'h00, "T08_HALF_DRAIN");
    for (int i = 0; i < 40; i++) begin
      drive_and_check(1'b1, 1'b1, 8'h30 + i[7:0], "T08_WRAP");
    end
    while (ref_cnt > 0) drive_and_check(1'b0, 1'b1, 8'h00, "T08_CLEAN");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T08_WRAP_AROUND"); cov_bins++; end

    // T09: Reset During Active Traffic
    prev_fail = fail_count;
    for (int i = 0; i < 5; i++) drive_and_check(1'b1, 1'b0, 8'h70 + i[7:0], "T09_TRAFFIC");
    @(negedge clk);
    rst_n = 1'b0; wr_en = 1'b1; rd_en = 1'b1; wr_data = 8'hFF;
    reset_ref();
    #12;
    check_invariants("T09_RST_ACTIVE");
    if (!empty || count !== 0) begin
      $display("ERROR: [T09_RESET_DURING_TRAFFIC] async reset did not clear FIFO");
      fail_count++;
    end
    @(negedge clk); rst_n = 1'b1; wr_en = 1'b0; rd_en = 1'b0;
    drive_and_check(1'b1, 1'b0, 8'h42, "T09_RECOVER_WR");
    drive_and_check(1'b0, 1'b1, 8'h00, "T09_RECOVER_RD");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T09_RESET_DURING_TRAFFIC"); cov_bins++; end

    // T10: Deterministic Pseudo-Random Stress (80 cycles via LFSR for Icarus/Verilator parity)
    prev_fail = fail_count;
    for (int i = 0; i < 80; i++) begin
      lfsr = {lfsr[30:0], lfsr[31] ^ lfsr[21] ^ lfsr[1] ^ lfsr[0]};
      drive_and_check(lfsr[0], lfsr[1], lfsr[9:2], "T10_RAND");
    end
    while (ref_cnt > 0) drive_and_check(1'b0, 1'b1, 8'h00, "T10_FLUSH");
    if (fail_count == prev_fail) begin $display("SCENARIO_PASS:T10_RANDOM_STRESS"); cov_bins++; end

    $display("SCOREBOARD_CHECKS:%0d", sb_checks);
    $display("ASSERTIONS_PASSED:%0d", assert_pass);
    $display("COVERAGE_BINS:%0d/10", cov_bins);

    if (fail_count == 0 && cov_bins == 10)
      $display("PASS: Synchronous FIFO reference regression passed (10/10 scenarios, %0d scoreboard checks, %0d assertions)", sb_checks, assert_pass);
    else
      $display("FAIL: Synchronous FIFO reference regression failed (errors=%0d, scenarios=%0d/10)", fail_count, cov_bins);
    $finish;
  end
endmodule
`;

// 3 Reproducible Buggy RTL Variants (M3-08) to verify Auto Grader & Student TB bug detection!
export const FIFO_BUGGY_VARIANTS = Object.freeze([
  {
    id: 'bug_overflow_corrupt',
    title: 'Buggy Variant #1: Missing Overflow Protection',
    description: '寫入滿佇列時未阻擋寫入，導致覆寫最舊未讀資料並破壞 wr_ptr。',
    expectedCaughtBy: ['T05_OVERFLOW', 'T04_DRAIN_TO_EMPTY'],
    code: FIFO_GOLDEN_RTL
      .replace('assign do_wr = wr_en && (!full || do_rd);', 'assign do_wr = wr_en; // BUG: no overflow guard!')
      .replace('overflow_flag  <= wr_en && full && !rd_en;', 'overflow_flag  <= 1\'b0; // BUG: overflow_flag suppressed'),
  },
  {
    id: 'bug_simul_rw_count',
    title: 'Buggy Variant #2: Simultaneous R/W Count Corruption',
    description: '同時讀寫（wr_en && rd_en）時錯誤將 count 加 1，導致計數與 full/empty 旗標失真。',
    expectedCaughtBy: ['T07_SIMUL_RW'],
    code: FIFO_GOLDEN_RTL.replace(
      'default: count <= count;',
      '2\'b11:   count <= count + 1\'b1; // BUG: simultaneous R/W increments count!\n        default: count <= count;'
    ),
  },
  {
    id: 'bug_wrap_full_flag',
    title: 'Buggy Variant #3: Pointer Wrap-Around Full/Empty Confusion',
    description: '以 wr_ptr == rd_ptr 直接判定 empty 卻未區分繞回，填滿 16 筆後誤判 empty=1。',
    expectedCaughtBy: ['T03_FILL_TO_FULL', 'T08_WRAP_AROUND'],
    code: FIFO_GOLDEN_RTL.replace(
      'assign empty = (count == 0);',
      'assign empty = (wr_ptr == rd_ptr); // BUG: empty asserted when full after wrap-around!'
    ),
  },
]);

export const FIFO_COVERAGE_PLAN = Object.freeze([
  { id: 'COV-01', scenario: 'T01_RESET', target: 'Active-low async reset clears count=0, empty=1, full=0, rd_data=0' },
  { id: 'COV-02', scenario: 'T02_SINGLE_WR_RD', target: 'Single push/pop verifies 1-cycle synchronous read latency' },
  { id: 'COV-03', scenario: 'T03_FILL_TO_FULL', target: '16 consecutive writes reach full=1, count=16' },
  { id: 'COV-04', scenario: 'T04_DRAIN_TO_EMPTY', target: '16 consecutive reads preserve strict FIFO order and reach empty=1' },
  { id: 'COV-05', scenario: 'T05_OVERFLOW', target: 'Write while full&&!rd_en asserts overflow_flag and preserves stored data' },
  { id: 'COV-06', scenario: 'T06_UNDERFLOW', target: 'Read while empty asserts underflow_flag and preserves rd_ptr/count=0' },
  { id: 'COV-07', scenario: 'T07_SIMUL_RW', target: 'Simultaneous R/W at empty, mid-level, and full boundaries' },
  { id: 'COV-08', scenario: 'T08_WRAP_AROUND', target: 'Pointers wrap cleanly across >3x DEPTH without corruption' },
  { id: 'COV-09', scenario: 'T09_RESET_DURING_TRAFFIC', target: 'Async reset during active traffic has highest priority and recovers cleanly' },
  { id: 'COV-10', scenario: 'T10_RANDOM_STRESS', target: '80-cycle deterministic LFSR random traffic matches golden reference queue 100%' },
]);

export const FIFO_PLAYGROUND_PROJECT = Object.freeze({
  id: FIFO_PROJECT_ID,
  title: 'Synchronous FIFO Verification Project',
  titleZh: '同步 FIFO 完整驗證專案（M3-08）',
  topModule: 'tb_sync_fifo',
  graderTopModule: 'tb_sync_fifo_grader',
  parameters: { DATA_WIDTH: 8, DEPTH: 16, ADDR_WIDTH: 4 },
  specSummary: [
    'DATA_WIDTH = 8, DEPTH = 16，Active-Low 非同步重置（rst_n，最高優先權），Rising-Edge 同步操作。',
    'Read Latency = 1 cycle（同步暫存輸出 rd_data，當 rd_en && !empty 時於 posedge clk 更新）。',
    'Overflow Protection：當 full && wr_en && !rd_en 時阻擋寫入並拉高 overflow_flag，既有資料不得損毀。',
    'Underflow Protection：當 empty && rd_en 時阻擋讀取並拉高 underflow_flag，count 維持 0。',
    'Simultaneous R/W：非空時同時讀寫維持 count 不變（包含 full 時允許同時 pop + push）；空佇列時僅寫入成功且拉高 underflow_flag。',
    'Pointer Wrap-around：wr_ptr / rd_ptr 皆於 15 → 0 循環繞回，以獨立 5-bit count 區分 full 與 empty。',
  ],
  defaultFiles: {
    'sync_fifo.sv': FIFO_GOLDEN_RTL,
    'tb_sync_fifo.sv': FIFO_STARTER_TB,
  },
  referenceGraderTb: FIFO_REFERENCE_GRADER_TB,
  requiredScenarios: FIFO_REQUIRED_SCENARIOS,
  coveragePlan: FIFO_COVERAGE_PLAN,
  buggyVariants: FIFO_BUGGY_VARIANTS,
});
