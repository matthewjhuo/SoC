// Project 04: Reference Testbench for SPI Controller (Modes 0..3, MSB/LSB, Full Duplex)
`timescale 1ns/1ps
module tb_spi_ctrl;
  logic       clk = 0, rst_n = 0, cpol = 0, cpha = 0, lsb_first = 0, start = 0;
  logic [2:0] clk_div = 3'd1;
  logic [7:0] tx_data = 0, rx_data;
  logic       busy, done_irq, cs_n, sclk, mosi, miso;

  assign miso = mosi; // Full-duplex loopback
  spi_ctrl dut (
    .clk(clk), .rst_n(rst_n), .cpol(cpol), .cpha(cpha), .lsb_first(lsb_first),
    .clk_div(clk_div), .start(start), .tx_data(tx_data), .rx_data(rx_data),
    .busy(busy), .done_irq(done_irq), .cs_n(cs_n), .sclk(sclk), .mosi(mosi), .miso(miso)
  );
  always #5 clk = ~clk;

  int err_cnt = 0, checks = 0, seed = 101, m, i;

  task automatic check_eq(string tag, logic [7:0] got, logic [7:0] exp);
    checks++;
    if (got !== exp) begin
      $display("CHECKER_FAIL [%s]: got=0x%02h exp=0x%02h", tag, got, exp);
      err_cnt++;
    end
  endtask

  task automatic xfer(input logic [7:0] v, output logic [7:0] r);
    @(negedge clk); tx_data = v; start = 1; @(posedge clk); @(negedge clk); start = 0;
    while (!done_irq) @(posedge clk);
    r = rx_data;
    check_eq("cs_deassert", cs_n, 1);
  endtask

  logic [7:0] got;

  initial begin
    if (!$value$plusargs("SEED=%d", seed)) seed = 101;
    rst_n = 0; repeat (3) @(posedge clk); rst_n = 1;

    // Test all 4 SPI modes (CPOL/CPHA 00, 01, 10, 11) in MSB-first & LSB-first
    for (m = 0; m < 4; m++) begin
      cpol = m[1]; cpha = m[0];
      lsb_first = 0;
      xfer(8'hA5 ^ m[7:0], got); check_eq("msb_mode", got, 8'hA5 ^ m[7:0]);
      lsb_first = 1;
      xfer(8'h3D ^ m[7:0], got); check_eq("lsb_mode", got, 8'h3D ^ m[7:0]);
    end

    // Randomized back-to-back transfers with divider variations
    cpol = 0; cpha = 0; lsb_first = 0;
    for (i = 0; i < 6; i++) begin
      logic [7:0] v;
      v = $random(seed) & 8'hFF;
      clk_div = (i % 3) + 1;
      xfer(v, got);
      check_eq("rand_spi", got, v);
    end

    // Reset during transfer recovery
    @(negedge clk); tx_data = 8'hFF; start = 1; @(posedge clk); @(negedge clk); start = 0;
    repeat (4) @(posedge clk);
    rst_n = 0; repeat (2) @(posedge clk); rst_n = 1;
    check_eq("rst_idle", busy, 0);
    xfer(8'h96, got); check_eq("post_rst_spi", got, 8'h96);

    if (err_cnt == 0) $display("PASS: spi_ctrl verified (%0d checks, seed=%0d)", checks, seed);
    else $fatal(1, "FAIL: spi_ctrl errors=%0d", err_cnt);
    $finish;
  end
endmodule
