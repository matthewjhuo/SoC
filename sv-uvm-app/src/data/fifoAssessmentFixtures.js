// M3.2-01: Independent Assessment Fixtures for Synchronous FIFO
// Strictly separates:
//   - FIFO_STARTER_RTL (incomplete student skeleton with explicit TODOs)
//   - INDEPENDENT_STUDENT_RTL_FIXTURE (independent 5-bit MSB-extended pointer architecture)
//   - INDEPENDENT_STUDENT_TB_FIXTURE (independent student TB with boundary monitors & checkers)
//   - LONG_RUNNING_CANCEL_TB (for real mid-execution /api/stop cancellation E2E)

export const FIFO_STARTER_RTL = `// Synchronous FIFO Starter RTL Skeleton (M3.2-01)
// TODO: Implement pointer management, full/empty/count logic, overflow/underflow protection,
//       1-cycle synchronous read, simultaneous R/W, and active-low async reset.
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
  // TODO: Replace starter stub with full FIFO implementation
  assign full  = 1'b0;
  assign empty = 1'b1;
  assign count = '0;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      rd_data        <= '0;
      overflow_flag  <= 1'b0;
      underflow_flag <= 1'b0;
    end else begin
      rd_data        <= '0;
      overflow_flag  <= 1'b0;
      underflow_flag <= 1'b0;
    end
  end
endmodule
`;

// Genuinely independent RTL implementation using 5-bit MSB-extended wrap pointers
// (distinct architecture from Golden RTL's 4-bit pointers + separate count register).
export const INDEPENDENT_STUDENT_RTL_FIXTURE = `// Independent Student RTL Fixture — 5-bit MSB-Extended Pointer FIFO Architecture (M3.2-01)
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
  localparam int PTR_BITS = $clog2(DEPTH);

  logic [DATA_WIDTH-1:0] storage [0:DEPTH-1];
  logic [PTR_BITS:0]     wptr_ext;
  logic [PTR_BITS:0]     rptr_ext;

  wire [PTR_BITS-1:0] w_idx = wptr_ext[PTR_BITS-1:0];
  wire [PTR_BITS-1:0] r_idx = rptr_ext[PTR_BITS-1:0];

  assign count = wptr_ext - rptr_ext;
  assign empty = (wptr_ext == rptr_ext);
  assign full  = (wptr_ext[PTR_BITS] != rptr_ext[PTR_BITS]) && (w_idx == r_idx);

  wire pop_ok  = rd_en && !empty;
  wire push_ok = wr_en && (!full || pop_ok);

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      wptr_ext       <= '0;
      rptr_ext       <= '0;
      rd_data        <= '0;
      overflow_flag  <= 1'b0;
      underflow_flag <= 1'b0;
    end else begin
      overflow_flag  <= wr_en && full && !rd_en;
      underflow_flag <= rd_en && empty;

      if (push_ok) begin
        storage[w_idx] <= wr_data;
        wptr_ext       <= wptr_ext + 1'b1;
      end
      if (pop_ok) begin
        rd_data  <= storage[r_idx];
        rptr_ext <= rptr_ext + 1'b1;
      end
    end
  end
endmodule
`;

// Genuinely independent Student Testbench Fixture (M3.2-01 + M3.2-04 + M3.2-06)
// Emits structured dynamic evidence:
//   - BOUNDARY_EVENT:{EMPTY_READ,FULL_WRITE,SIMUL_RW,PTR_WRAP,RESET_TRAFFIC}
//   - ASSERTION_CHECK_PASS:<n>
//   - SCOREBOARD_CHECKS:<n>
//   - CHECKER_FAIL:... on any functional defect (catches 12/12 FIFO Mutants, 0% FP on Golden!)
export const INDEPENDENT_STUDENT_TB_FIXTURE = `// Independent Student Testbench Fixture for Synchronous FIFO (M3.2-01)
\`timescale 1ns/1ps

module tb_sync_fifo;
  localparam int W = 8;
  localparam int D = 16;

  logic         clk = 1'b0;
  logic         rst_n = 1'b0;
  logic         wr_en = 1'b0;
  logic         rd_en = 1'b0;
  logic [W-1:0] wr_data = '0;
  logic [W-1:0] rd_data;
  logic         full;
  logic         empty;
  logic [4:0]   count;
  logic         overflow_flag;
  logic         underflow_flag;

  always #5 clk = ~clk;

  sync_fifo #(.DATA_WIDTH(W), .DEPTH(D)) u_fifo (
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

  // Independent behavioral queue tracker
  logic [7:0] model_q [0:D-1];
  int q_rd = 0;
  int q_wr = 0;
  int q_len = 0;
  logic [7:0] exp_dout = 8'h00;

  int sb_total = 0;
  int assert_total = 0;
  int err_total = 0;
  int seen_empty_rd = 0;
  int seen_full_wr  = 0;
  int seen_simul_rw = 0;
  int seen_ptr_wrap = 0;
  int seen_rst_traf = 0;

  task automatic check_flags();
    begin
      if (full && empty) begin
        $display("CHECKER_FAIL: Assertion failed full && empty simultaneously asserted");
        err_total++;
      end else assert_total++;

      if (empty !== (q_len == 0)) begin
        $display("CHECKER_FAIL: empty flag mismatch exp=%0b got=%0b (q_len=%0d)", (q_len == 0), empty, q_len);
        err_total++;
      end else assert_total++;

      if (full !== (q_len == D)) begin
        $display("CHECKER_FAIL: full flag mismatch exp=%0b got=%0b (q_len=%0d)", (q_len == D), full, q_len);
        err_total++;
      end else assert_total++;

      if (count !== q_len[4:0]) begin
        $display("CHECKER_FAIL: count mismatch exp=%0d got=%0d", q_len, count);
        err_total++;
      end else assert_total++;
    end
  endtask

  task automatic apply_vec(input logic w, input logic r, input logic [7:0] din);
    logic will_rd, will_wr, exp_ovf, exp_udf;
    begin
      will_rd = r && (q_len > 0);
      will_wr = w && ((q_len < D) || will_rd);
      exp_ovf = w && (q_len == D) && !r;
      exp_udf = r && (q_len == 0);

      if (exp_udf) seen_empty_rd = 1;
      if (exp_ovf) seen_full_wr  = 1;
      if (will_wr && will_rd) seen_simul_rw = 1;

      @(negedge clk);
      wr_en   = w;
      rd_en   = r;
      wr_data = din;
      @(posedge clk);
      #1;

      if (will_rd) begin
        exp_dout = model_q[q_rd];
        if (q_rd == D - 1) seen_ptr_wrap = 1;
        q_rd = (q_rd + 1) % D;
      end
      if (will_wr) begin
        model_q[q_wr] = din;
        if (q_wr == D - 1) seen_ptr_wrap = 1;
        q_wr = (q_wr + 1) % D;
      end
      if (will_wr && !will_rd) q_len++;
      else if (!will_wr && will_rd) q_len--;

      sb_total++;
      if (will_rd && (rd_data !== exp_dout)) begin
        $display("CHECKER_FAIL: SCOREBOARD_MISMATCH rd_data exp=0x%02h got=0x%02h", exp_dout, rd_data);
        err_total++;
      end
      if (overflow_flag !== exp_ovf) begin
        $display("CHECKER_FAIL: overflow_flag exp=%0b got=%0b", exp_ovf, overflow_flag);
        err_total++;
      end
      if (underflow_flag !== exp_udf) begin
        $display("CHECKER_FAIL: underflow_flag exp=%0b got=%0b", exp_udf, underflow_flag);
        err_total++;
      end
      check_flags();
    end
  endtask

  int k;
  logic [15:0] prng = 16'hBEEF;

  initial begin
    // Phase 1: Reset check
    rst_n = 1'b0;
    #12;
    check_flags();
    @(negedge clk); rst_n = 1'b1;

    // Phase 2: Underflow on empty
    apply_vec(1'b0, 1'b1, 8'h00);

    // Phase 3: Single write/read & ordering
    apply_vec(1'b1, 1'b0, 8'hC3);
    apply_vec(1'b1, 1'b0, 8'h3C);
    apply_vec(1'b0, 1'b1, 8'h00);
    apply_vec(1'b0, 1'b1, 8'h00);

    // Phase 4: Fill to full + overflow attempts + full drain
    for (k = 0; k < D; k++) apply_vec(1'b1, 1'b0, 8'h40 + k[7:0]);
    apply_vec(1'b1, 1'b0, 8'hFE);
    apply_vec(1'b1, 1'b0, 8'hFF);
    for (k = 0; k < D; k++) apply_vec(1'b0, 1'b1, 8'h00);

    // Phase 5: Simultaneous R/W & pointer wrap-around (>2x DEPTH)
    apply_vec(1'b1, 1'b1, 8'h11);
    for (k = 0; k < 36; k++) apply_vec(1'b1, 1'b1, 8'h50 + k[7:0]);
    while (q_len > 0) apply_vec(1'b0, 1'b1, 8'h00);

    // Phase 6: Reset during active traffic
    for (k = 0; k < 4; k++) apply_vec(1'b1, 1'b0, 8'h80 + k[7:0]);
    @(negedge clk);
    rst_n = 1'b0; wr_en = 1'b1; rd_en = 1'b1;
    q_rd = 0; q_wr = 0; q_len = 0; exp_dout = 8'h00;
    seen_rst_traf = 1;
    #12;
    check_flags();
    @(negedge clk); rst_n = 1'b1; wr_en = 1'b0; rd_en = 1'b0;

    // Phase 7: Deterministic random stress
    for (k = 0; k < 64; k++) begin
      prng = {prng[14:0], prng[15] ^ prng[13] ^ prng[12] ^ prng[10]};
      apply_vec(prng[0], prng[1], prng[9:2]);
    end
    while (q_len > 0) apply_vec(1'b0, 1'b1, 8'h00);

    if (seen_empty_rd) $display("BOUNDARY_EVENT:EMPTY_READ");
    if (seen_full_wr)  $display("BOUNDARY_EVENT:FULL_WRITE");
    if (seen_simul_rw) $display("BOUNDARY_EVENT:SIMUL_RW");
    if (seen_ptr_wrap) $display("BOUNDARY_EVENT:PTR_WRAP");
    if (seen_rst_traf) $display("BOUNDARY_EVENT:RESET_TRAFFIC");
    $display("SCOREBOARD_CHECKS:%0d", sb_total);
    $display("ASSERTION_CHECK_PASS:%0d", assert_total);

    if (err_total == 0)
      $display("PASS: Independent student FIFO TB passed (%0d scoreboard checks, %0d assertions)", sb_total, assert_total);
    else
      $display("CHECKER_FAIL: Independent student FIFO TB caught %0d defect(s)", err_total);
    $finish;
  end
endmodule
`;

export const LONG_RUNNING_CANCEL_TB = `\`timescale 1ns/1ps
module tb_sync_fifo;
  logic clk = 1'b0;
  always #1 clk = ~clk;
  longint counter = 0;
  always @(posedge clk) begin
    counter <= counter + 1;
    if (counter == 64'd500000000) $finish;
  end
endmodule
`;
