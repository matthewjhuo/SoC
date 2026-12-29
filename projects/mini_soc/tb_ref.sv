// Project 06: System-Level Reference Testbench for Mini SoC Integration
`timescale 1ns/1ps
module tb_mini_soc;
  logic        clk = 0, rst_n = 0, req = 0, we = 0;
  logic [11:0] addr = 0;
  logic [31:0] wdata = 0, rdata;
  logic        ack, err, irq_out;

  mini_soc_top dut (
    .clk(clk), .rst_n(rst_n), .req(req), .we(we), .addr(addr),
    .wdata(wdata), .ack(ack), .rdata(rdata), .err(err), .irq_out(irq_out)
  );
  always #5 clk = ~clk;

  int err_cnt = 0, checks = 0, seed = 101, i;

  task automatic check_eq(string tag, logic [31:0] got, logic [31:0] exp);
    checks++;
    if (got !== exp) begin
      $display("CHECKER_FAIL [%s]: got=0x%08h exp=0x%08h", tag, got, exp);
      err_cnt++;
    end
  endtask

  task automatic bus_write(input logic [11:0] a, input logic [31:0] d, output logic e);
    @(negedge clk); req = 1; we = 1; addr = a; wdata = d;
    @(posedge clk); @(negedge clk); req = 0; e = err;
  endtask

  task automatic bus_read(input logic [11:0] a, output logic [31:0] d, output logic e);
    @(negedge clk); req = 1; we = 0; addr = a;
    @(posedge clk); @(negedge clk); req = 0; d = rdata; e = err;
  endtask

  logic [31:0] rd;
  logic        be;

  initial begin
    if (!$value$plusargs("SEED=%d", seed)) seed = 101;
    rst_n = 0; repeat (3) @(posedge clk); rst_n = 1;

    // 1. Boot Sequence: Read Boot ID & configure system control
    bus_read(12'h104, rd, be); check_eq("boot_id", rd, 32'h534F_4306); check_eq("boot_err", be, 0);
    bus_write(12'h100, 32'hA5A5_0001, be);
    bus_read(12'h100, rd, be); check_eq("sys_ctrl", rd, 32'hA5A5_0001);

    // 2. SRAM randomized end-to-end data integrity
    for (i = 0; i < 8; i++) begin
      logic [31:0] v;
      v = $random(seed);
      bus_write(i * 4, v, be); check_eq("sram_wr_ok", be, 0);
      bus_read(i * 4, rd, be); check_eq("sram_rd_ok", rd, v);
    end

    // 3. Peripheral config: Timer + IRQ Controller + W1C clear
    bus_write(12'h300, 32'h01, be); // Unmask timer IRQ bit 0
    bus_write(12'h204, 32'd4,  be); // Reload = 4
    bus_write(12'h200, 32'h01, be); // Enable timer
    repeat (8) @(posedge clk);
    check_eq("irq_asserted", irq_out, 1);
    bus_write(12'h200, 32'h00, be); // Disable timer
    bus_write(12'h304, 32'h01, be); // W1C clear pending
    @(posedge clk);
    check_eq("irq_cleared", irq_out, 0);

    // 4. Error response on unmapped address
    bus_read(12'hFFF, rd, be); check_eq("unmapped_err", be, 1);

    // 5. Reset recovery
    rst_n = 0; repeat (2) @(posedge clk); rst_n = 1;
    bus_read(12'h100, rd, be); check_eq("post_rst_ctrl", rd, 32'h0);
    check_eq("post_rst_irq", irq_out, 0);

    if (err_cnt == 0) $display("PASS: mini_soc verified (%0d checks, seed=%0d)", checks, seed);
    else $fatal(1, "FAIL: mini_soc errors=%0d", err_cnt);
    $finish;
  end
endmodule
