// M4.2 P0-08: Final Assessment Reference Testbench (Golden + 4-Mutant Verification)
`timescale 1ns/1ps
module tb_credit_arbiter;
  logic       clk = 0, rst_n = 0;
  logic [1:0] req = 2'b00, refill = 2'b00, gnt;
  logic [3:0] credit0, credit1;

  always #5 clk = ~clk;

  credit_arbiter dut (
    .clk(clk), .rst_n(rst_n), .req(req), .refill(refill),
    .gnt(gnt), .credit0(credit0), .credit1(credit1)
  );

  initial begin
    $dumpfile("final_arbiter_wave.vcd");
    $dumpvars(0, tb_credit_arbiter);

    // 1. Reset check
    rst_n = 0;
    repeat (3) @(posedge clk);
    #1;
    if (credit0 !== 4'd4 || credit1 !== 4'd4 || gnt !== 2'b00) begin
      $display("CHECKER_FAIL: Reset state invalid c0=%0d c1=%0d gnt=%b", credit0, credit1, gnt);
      $fatal(1);
    end
    rst_n = 1;

    // 2. Credit saturation check (refill at MAX_CREDIT must not overflow)
    @(negedge clk); req = 2'b00; refill = 2'b11;
    @(posedge clk); #1;
    if (credit0 !== 4'd4 || credit1 !== 4'd4) begin
      $display("CHECKER_FAIL: Credit saturation violated c0=%0d c1=%0d", credit0, credit1);
      $fatal(1);
    end

    // 3. Round-robin fairness when both ports request
    @(negedge clk); req = 2'b11; refill = 2'b00;
    #1;
    if (gnt !== 2'b01) begin $display("CHECKER_FAIL: RR first grant expected 01 got %b", gnt); $fatal(1); end
    @(posedge clk); #1;
    if (gnt !== 2'b10) begin $display("CHECKER_FAIL: RR second grant expected 10 got %b", gnt); $fatal(1); end
    @(posedge clk); #1;
    if (credit0 !== 4'd3 || credit1 !== 4'd3) begin
      $display("CHECKER_FAIL: Credits after 1 grant each expected 3/3 got %0d/%0d", credit0, credit1); $fatal(1);
    end

    // 4. Simultaneous grant + refill on port 0 keeps credit0 unchanged
    @(negedge clk); req = 2'b01; refill = 2'b01;
    @(posedge clk); #1;
    if (credit0 !== 4'd3) begin
      $display("CHECKER_FAIL: Simultaneous grant+refill changed credit0 to %0d", credit0); $fatal(1);
    end

    // 5. Credit exhaustion blocks grant when credit == 0
    @(negedge clk); req = 2'b01; refill = 2'b00;
    repeat (3) @(posedge clk);
    #1;
    if (credit0 !== 4'd0 || gnt !== 2'b00) begin
      $display("CHECKER_FAIL: Exhausted port 0 still granted or credit!=0 c0=%0d gnt=%b", credit0, gnt); $fatal(1);
    end

    $display("PASS: Final Assessment credit_arbiter (reset, saturation, round-robin, sim-grant-refill, exhaustion) verified.");
    $finish;
  end
endmodule
