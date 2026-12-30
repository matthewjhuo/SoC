// M4.2 P0-08: Final Assessment Starter Testbench (Student must implement checkers & scenarios!)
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
    // TODO: Implement reset check, round-robin fairness, credit exhaustion,
    //       saturation at MAX_CREDIT, simultaneous grant+refill, and scoreboard!
    rst_n = 0;
    repeat (2) @(posedge clk);
    rst_n = 1;
    @(posedge clk);
    $display("CHECKER_FAIL: Starter testbench incomplete");
    $fatal(1);
  end
endmodule
