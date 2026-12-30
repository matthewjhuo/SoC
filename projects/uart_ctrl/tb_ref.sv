// Project 03: Reference Testbench & End-to-End Scoreboard for UART Controller
`timescale 1ns/1ps
module tb_uart_ctrl;
  logic       clk = 0, rst_n = 0, parity_en = 0, parity_odd = 0;
  logic       tx_valid = 0, rx_pop = 0, force_rx_low = 0;
  logic [7:0] tx_data = 0, rx_data;
  logic       tx_ready, tx_pin, rx_pin, rx_valid, rx_parity_err, rx_frame_err, rx_overflow;

  assign rx_pin = force_rx_low ? 1'b0 : tx_pin;
  uart_ctrl #(.BAUD_DIV(4)) dut (
    .clk(clk), .rst_n(rst_n), .parity_en(parity_en), .parity_odd(parity_odd),
    .tx_valid(tx_valid), .tx_data(tx_data), .tx_ready(tx_ready), .tx_pin(tx_pin),
    .rx_pin(rx_pin), .rx_pop(rx_pop), .rx_valid(rx_valid), .rx_data(rx_data),
    .rx_parity_err(rx_parity_err), .rx_frame_err(rx_frame_err), .rx_overflow(rx_overflow)
  );
  always #5 clk = ~clk;

  int err_cnt = 0, checks = 0, seed = 101, i;

  task automatic check_eq(string tag, logic [7:0] got, logic [7:0] exp);
    checks++;
    if (got !== exp) begin
      $display("CHECKER_FAIL [%s]: got=0x%02h exp=0x%02h", tag, got, exp);
      err_cnt++;
    end
  endtask

  task automatic send_and_recv(input logic [7:0] byte_in, output logic [7:0] byte_out);
    @(negedge clk);
    while (!tx_ready) @(negedge clk);
    tx_valid = 1; tx_data = byte_in;
    @(posedge clk);
    @(negedge clk); tx_valid = 0;
    while (!rx_valid) @(posedge clk);
    byte_out = rx_data;
    @(negedge clk); rx_pop = 1; @(posedge clk); @(negedge clk); rx_pop = 0;
  endtask

  logic [7:0] got_b;

  initial begin
    if (!$value$plusargs("SEED=%d", seed)) seed = 101;
    rst_n = 0; repeat (3) @(posedge clk); rst_n = 1;

    // 1. Basic loopback (no parity)
    send_and_recv(8'hA5, got_b); check_eq("basic_a5", got_b, 8'hA5); check_eq("no_ferr", rx_frame_err, 0);
    // 2. Even parity
    parity_en = 1; parity_odd = 0;
    send_and_recv(8'h3C, got_b); check_eq("even_par", got_b, 8'h3C); check_eq("even_perr", rx_parity_err, 0);
    // 3. Odd parity + Negative parity error injection (RX expects opposite parity)
    parity_odd = 1;
    send_and_recv(8'h5A, got_b); check_eq("odd_par", got_b, 8'h5A); check_eq("odd_perr", rx_parity_err, 0);
    @(negedge clk); while (!tx_ready) @(negedge clk);
    parity_en = 1; parity_odd = 0; tx_valid = 1; tx_data = 8'h55; @(posedge clk); @(negedge clk); tx_valid = 0;
    repeat (8) @(posedge clk); parity_odd = 1; // Flip RX expected parity mid-frame -> must flag rx_parity_err=1
    while (!rx_valid) @(posedge clk);
    check_eq("neg_par_err", rx_parity_err, 1);
    @(negedge clk); rx_pop = 1; @(posedge clk); @(negedge clk); rx_pop = 0;

    // 4. Back-to-back randomized frames
    parity_en = 0;
    for (i = 0; i < 6; i++) begin
      logic [7:0] v;
      v = $random(seed) & 8'hFF;
      send_and_recv(v, got_b);
      check_eq("rand_frame", got_b, v);
    end

    // 5. RX overflow detection (do not pop first byte, send second byte)
    @(negedge clk); while (!tx_ready) @(negedge clk);
    tx_valid = 1; tx_data = 8'h11; @(posedge clk); @(negedge clk); tx_valid = 0;
    while (!rx_valid) @(posedge clk);
    @(negedge clk); while (!tx_ready) @(negedge clk);
    tx_valid = 1; tx_data = 8'h22; @(posedge clk); @(negedge clk); tx_valid = 0;
    repeat (60) @(posedge clk);
    check_eq("rx_ovf", rx_overflow, 1);
    @(negedge clk); rx_pop = 1; @(posedge clk); @(negedge clk); rx_pop = 0;

    // 6. Framing error detection (hold RX low during stop bit)
    force_rx_low = 1;
    repeat (50) @(posedge clk);
    force_rx_low = 0;
    repeat (5) @(posedge clk);
    check_eq("frame_err", rx_frame_err, 1);

    // 7. Reset recovery during traffic
    rst_n = 0; repeat (2) @(posedge clk); rst_n = 1;
    send_and_recv(8'h7E, got_b); check_eq("post_rst", got_b, 8'h7E);

    if (err_cnt == 0) $display("PASS: uart_ctrl verified (%0d checks, seed=%0d)", checks, seed);
    else $fatal(1, "FAIL: uart_ctrl errors=%0d", err_cnt);
    $finish;
  end
endmodule
