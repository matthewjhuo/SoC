// Project 06: Complete Original Mini SoC Reference Testbench (M4.2 P0-05 + P0-06)
// Includes: Host BFM, APB4 Protocol Assertions/Checker, UART Serial Monitor,
//           SPI Serial Monitor, IRQ Monitor, End-to-End Scoreboard, and VCD dump.
`timescale 1ns/1ps
module tb_mini_soc;
  logic        clk = 0;
  logic        rst_n = 0;
  logic        req = 0, we = 0;
  logic [11:0] addr = 0;
  logic [31:0] wdata = 0;
  logic        ack, err, irq_out;
  logic [31:0] rdata;
  logic        uart_tx_pin, ext_uart_rx_pin = 1'b1;
  logic        spi_sclk, spi_mosi, ext_spi_miso = 1'b0, spi_cs_n;
  logic        mon_psel, mon_penable, mon_pready, mon_pslverr, mon_pwrite;
  logic [11:0] mon_paddr;

  always #5 clk = ~clk;

  mini_soc_top dut (
    .clk(clk), .rst_n(rst_n),
    .req(req), .we(we), .addr(addr), .wdata(wdata),
    .ack(ack), .rdata(rdata), .err(err), .irq_out(irq_out),
    .uart_tx_pin(uart_tx_pin), .ext_uart_rx_pin(ext_uart_rx_pin),
    .spi_sclk(spi_sclk), .spi_mosi(spi_mosi), .ext_spi_miso(ext_spi_miso), .spi_cs_n(spi_cs_n),
    .mon_psel(mon_psel), .mon_penable(mon_penable), .mon_pready(mon_pready),
    .mon_pslverr(mon_pslverr), .mon_pwrite(mon_pwrite), .mon_paddr(mon_paddr)
  );

  // =========================================================================
  // 1. APB4 Protocol Checker (P0-05)
  // =========================================================================
  logic        prev_psel, prev_penable, prev_pready, prev_pwrite;
  logic [11:0] prev_paddr;
  int          apb_setup_cycles = 0;
  int          apb_access_cycles = 0;
  int          apb_wait_cycles = 0;
  int          apb_xfers = 0;

  always @(posedge clk) begin
    if (!rst_n) begin
      prev_psel    <= 1'b0;
      prev_penable <= 1'b0;
      prev_pready  <= 1'b0;
      prev_pwrite  <= 1'b0;
      prev_paddr   <= 12'd0;
    end else begin
      // Rule A1: PENABLE must never be high without PSEL
      if (mon_penable && !mon_psel) begin
        $display("CHECKER_FAIL: APB PENABLE=1 while PSEL=0");
        $fatal(1);
      end
      // Rule A2: Entering ACCESS must be preceded by SETUP (PSEL=1, PENABLE=0)
      if (mon_penable && !prev_penable && !(prev_psel && !prev_penable)) begin
        $display("CHECKER_FAIL: APB skipped SETUP phase (entered ACCESS directly)");
        $fatal(1);
      end
      // Rule A3: Control signals must remain strictly stable during wait states
      if (prev_psel && prev_penable && !prev_pready) begin
        apb_wait_cycles = apb_wait_cycles + 1;
        if (mon_paddr !== prev_paddr || mon_pwrite !== prev_pwrite) begin
          $display("CHECKER_FAIL: APB PADDR/PWRITE changed during wait state!");
          $fatal(1);
        end
      end
      if (mon_psel && !mon_penable) apb_setup_cycles = apb_setup_cycles + 1;
      if (mon_psel && mon_penable)  apb_access_cycles = apb_access_cycles + 1;
      if (mon_psel && mon_penable && mon_pready) apb_xfers = apb_xfers + 1;

      prev_psel    <= mon_psel;
      prev_penable <= mon_penable;
      prev_pready  <= mon_pready;
      prev_pwrite  <= mon_pwrite;
      prev_paddr   <= mon_paddr;
    end
  end

  // =========================================================================
  // 2. Real UART & SPI Serial Monitors + IRQ Monitor (P0-06)
  // =========================================================================
  int uart_tx_falling_edges = 0;
  int spi_sclk_edges = 0;
  int spi_cs_active_cycles = 0;
  int irq_assert_events = 0;
  logic prev_uart_tx = 1'b1, prev_spi_sclk = 1'b0, prev_irq = 1'b0;

  always @(posedge clk) begin
    if (!rst_n) begin
      prev_uart_tx  <= 1'b1;
      prev_spi_sclk <= 1'b0;
      prev_irq      <= 1'b0;
    end else begin
      if (prev_uart_tx && !uart_tx_pin) uart_tx_falling_edges = uart_tx_falling_edges + 1;
      if (spi_sclk !== prev_spi_sclk)   spi_sclk_edges = spi_sclk_edges + 1;
      if (!spi_cs_n)                    spi_cs_active_cycles = spi_cs_active_cycles + 1;
      if (!prev_irq && irq_out)         irq_assert_events = irq_assert_events + 1;
      prev_uart_tx  <= uart_tx_pin;
      prev_spi_sclk <= spi_sclk;
      prev_irq      <= irq_out;
    end
  end

  // =========================================================================
  // 3. Host Bus Functional Model (BFM)
  // =========================================================================
  task automatic host_xfer(
    input logic w, input logic [11:0] a, input logic [31:0] wd,
    output logic [31:0] rd, output logic e
  );
    int guard;
    begin
      @(negedge clk);
      req   = 1'b1;
      we    = w;
      addr  = a;
      wdata = wd;
      @(posedge clk);
      @(negedge clk);
      req = 1'b0;
      guard = 0;
      while (!ack && guard < 40) begin
        @(posedge clk);
        #1;
        guard = guard + 1;
      end
      if (!ack) begin
        $display("CHECKER_FAIL: Host BFM timeout waiting for ack on addr=0x%03h", a);
        $fatal(1);
      end
      rd = rdata;
      e  = err;
    end
  endtask

  logic [31:0] rd;
  logic        e;
  int          seed = 101;
  logic [31:0] sram_exp [0:15];
  int          i, poll;

  initial begin
    if ($value$plusargs("SEED=%d", seed)) begin end
    $dumpfile("mini_soc_wave.vcd");
    $dumpvars(0, tb_mini_soc);

    // Reset
    rst_n = 1'b0;
    repeat (4) @(posedge clk);
    rst_n = 1'b1;
    repeat (3) @(posedge clk);

    // 1. Boot ID & Reset State Check + APB Zero-Wait
    host_xfer(1'b0, 12'h104, 32'h0, rd, e);
    if (e || rd !== 32'h534F_4306) begin
      $display("CHECKER_FAIL: boot id mismatch got=%h err=%b", rd, e); $fatal(1);
    end
    host_xfer(1'b0, 12'h100, 32'h0, rd, e);
    if (e || rd !== 32'h0) begin
      $display("CHECKER_FAIL: sys_ctrl reset mismatch got=%h", rd); $fatal(1);
    end

    // 2. APB Multi-Wait-State Stability Check (2 wait cycles)
    host_xfer(1'b1, 12'h10C, 32'd2, rd, e);
    host_xfer(1'b1, 12'h100, 32'hA5A5_1234, rd, e);
    host_xfer(1'b0, 12'h100, 32'h0, rd, e);
    if (e || rd !== 32'hA5A5_1234) begin
      $display("CHECKER_FAIL: APB wait-state R/W mismatch got=%h", rd); $fatal(1);
    end
    if (apb_wait_cycles < 4) begin
      $display("CHECKER_FAIL: expected APB wait cycles >= 4, got %0d", apb_wait_cycles); $fatal(1);
    end
    // Restore zero-wait for fast serial tests
    host_xfer(1'b1, 12'h10C, 32'd0, rd, e);

    // 3. SRAM Scoreboard Integrity
    for (i = 0; i < 8; i = i + 1) begin
      sram_exp[i] = (seed * 32'h101) + (i * 32'h1111_0001);
      host_xfer(1'b1, i[11:0] << 2, sram_exp[i], rd, e);
      if (e) begin $display("CHECKER_FAIL: sram write err"); $fatal(1); end
    end
    for (i = 0; i < 8; i = i + 1) begin
      host_xfer(1'b0, i[11:0] << 2, 32'h0, rd, e);
      if (e || rd !== sram_exp[i]) begin
        $display("CHECKER_FAIL: sram mismatch idx=%0d exp=%h got=%h", i, sram_exp[i], rd); $fatal(1);
      end
    end

    // 4. Scenario 1: APB Write -> Real UART TX Serial -> RX Loopback -> IRQ[1] -> APB Read
    host_xfer(1'b1, 12'h300, 32'h07, rd, e); // Unmask TMR + UART + SPI IRQs
    host_xfer(1'b1, 12'h40C, 32'b101, rd, e); // loopback=1, even parity enabled
    host_xfer(1'b1, 12'h400, 32'h0000_005A, rd, e);
    poll = 0;
    while (!irq_out && poll < 120) begin @(posedge clk); poll = poll + 1; end
    if (!irq_out) begin $display("CHECKER_FAIL: UART serial RX IRQ did not assert"); $fatal(1); end
    host_xfer(1'b0, 12'h408, 32'h0, rd, e);
    if (!rd[0] || rd[2] || rd[3]) begin
      $display("CHECKER_FAIL: UART status invalid got=%h", rd); $fatal(1);
    end
    host_xfer(1'b0, 12'h404, 32'h0, rd, e);
    if (rd[7:0] !== 8'h5A) begin
      $display("CHECKER_FAIL: UART serial loopback expected 0x5A got 0x%02h", rd[7:0]); $fatal(1);
    end
    host_xfer(1'b1, 12'h304, 32'h02, rd, e); // W1C UART IRQ

    // 5. Scenario 2: APB Write -> Real SPI Serial Transfer -> IRQ[2] -> APB Read
    host_xfer(1'b1, 12'h50C, 32'b1_001_0_0_0, rd, e); // loopback=1, clk_div=1, Mode 0
    host_xfer(1'b1, 12'h500, 32'h0000_00C3, rd, e);
    poll = 0;
    while (!irq_out && poll < 120) begin @(posedge clk); poll = poll + 1; end
    if (!irq_out) begin $display("CHECKER_FAIL: SPI serial done IRQ did not assert"); $fatal(1); end
    host_xfer(1'b0, 12'h504, 32'h0, rd, e);
    if (rd[7:0] !== 8'hC3) begin
      $display("CHECKER_FAIL: SPI serial loopback expected 0xC3 got 0x%02h", rd[7:0]); $fatal(1);
    end
    host_xfer(1'b1, 12'h304, 32'h04, rd, e); // W1C SPI IRQ

    // 6. Scenario 3 & 4: Concurrent UART + SPI + Timer IRQ during active SPI transfer!
    host_xfer(1'b1, 12'h204, 32'd10, rd, e); // Timer reload=10
    host_xfer(1'b1, 12'h200, 32'd1, rd, e);  // Timer enable
    host_xfer(1'b1, 12'h400, 32'h0000_00A7, rd, e); // Launch UART
    host_xfer(1'b1, 12'h500, 32'h0000_003D, rd, e); // Launch SPI concurrently
    repeat (70) @(posedge clk);
    host_xfer(1'b0, 12'h304, 32'h0, rd, e);
    if ((rd[2:0] & 3'b111) !== 3'b111) begin
      $display("CHECKER_FAIL: Concurrent TMR+UART+SPI IRQs expected 3'b111 got %b", rd[2:0]); $fatal(1);
    end
    host_xfer(1'b0, 12'h404, 32'h0, rd, e);
    if (rd[7:0] !== 8'hA7) begin $display("CHECKER_FAIL: Concurrent UART got %h", rd[7:0]); $fatal(1); end
    host_xfer(1'b0, 12'h504, 32'h0, rd, e);
    if (rd[7:0] !== 8'h3D) begin $display("CHECKER_FAIL: Concurrent SPI got %h", rd[7:0]); $fatal(1); end
    host_xfer(1'b1, 12'h200, 32'd0, rd, e); // Disable timer
    host_xfer(1'b1, 12'h304, 32'h07, rd, e); // W1C all three IRQs
    @(posedge clk);
    if (irq_out !== 1'b0) begin $display("CHECKER_FAIL: W1C failed to deassert irq_out"); $fatal(1); end

    // 7. Scenario 6: Clock Enable / Disable gating
    host_xfer(1'b1, 12'h108, 32'b000, rd, e); // Disable all peripheral clocks
    host_xfer(1'b1, 12'h400, 32'h0000_00EE, rd, e);
    host_xfer(1'b1, 12'h500, 32'h0000_00DD, rd, e);
    repeat (25) @(posedge clk);
    host_xfer(1'b0, 12'h304, 32'h0, rd, e);
    if (rd[2:0] !== 3'b000) begin
      $display("CHECKER_FAIL: Clock-disabled peripherals should not assert IRQ, got %b", rd[2:0]); $fatal(1);
    end
    host_xfer(1'b1, 12'h108, 32'b111, rd, e); // Re-enable clocks

    // 8. Scenario 7: Invalid Address PSLVERR + Recovery
    host_xfer(1'b0, 12'h7FC, 32'h0, rd, e);
    if (!e) begin $display("CHECKER_FAIL: Unmapped address did not assert PSLVERR"); $fatal(1); end
    host_xfer(1'b0, 12'h104, 32'h0, rd, e);
    if (e || rd !== 32'h534F_4306) begin $display("CHECKER_FAIL: Recovery after PSLVERR failed"); $fatal(1); end

    // 9. Scenario 5: Reset During Ongoing UART+SPI Transfer + Clean Recovery
    host_xfer(1'b1, 12'h400, 32'h0000_0077, rd, e);
    host_xfer(1'b1, 12'h500, 32'h0000_0088, rd, e);
    repeat (5) @(posedge clk);
    rst_n = 1'b0;
    repeat (3) @(posedge clk);
    rst_n = 1'b1;
    repeat (3) @(posedge clk);
    host_xfer(1'b0, 12'h100, 32'h0, rd, e);
    if (e || rd !== 32'h0 || irq_out !== 1'b0) begin
      $display("CHECKER_FAIL: Reset recovery failed sys_ctrl=%h irq=%b", rd, irq_out); $fatal(1);
    end

    // Verify real serial physical activity occurred on UART TX, SPI SCLK/CS_N, and APB SETUP+ACCESS!
    if (apb_setup_cycles < 20 || apb_xfers < 20) begin
      $display("CHECKER_FAIL: Insufficient real APB SETUP/ACCESS phases (%0d/%0d)", apb_setup_cycles, apb_xfers); $fatal(1);
    end
    if (uart_tx_falling_edges < 4 || spi_sclk_edges < 32 || spi_cs_active_cycles < 20) begin
      $display("CHECKER_FAIL: Missing real serial pin activity (uart=%0d spi_clk=%0d cs=%0d)", uart_tx_falling_edges, spi_sclk_edges, spi_cs_active_cycles); $fatal(1);
    end

    $display("PASS: Mini SoC real APB4 FSM (%0d xfers, %0d wait cyc), real UART/SPI serial loopback (%0d/%0d edges), concurrent TMR+UART+SPI IRQs, clk gating, PSLVERR & reset recovery verified (seed=%0d).",
      apb_xfers, apb_wait_cycles, uart_tx_falling_edges, spi_sclk_edges, seed);
    $finish;
  end
endmodule
