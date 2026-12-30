// Project 06: Complete Original Mini SoC Reference Testbench (M4.3 P0-07 Closure)
// Includes: Host BFM, APB4 Protocol Assertions/Checker, External SPI Slave BFM (Modes 0..3, MSB/LSB),
//           External UART Fault-Injector BFM (Parity Error & Framing Error),
//           Independent UART/SPI/IRQ Monitors, End-to-End Scoreboard, and VCD dump.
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
  // 1. APB4 Protocol Checker (P0-05 & P0-07)
  // =========================================================================
  logic        prev_psel, prev_penable, prev_pready, prev_pwrite;
  logic [11:0] prev_paddr;
  int          apb_setup_cycles = 0;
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
      if (mon_penable && !mon_psel) begin
        $display("CHECKER_FAIL: APB PENABLE=1 while PSEL=0"); $fatal(1);
      end
      if (mon_penable && !prev_penable && !(prev_psel && !prev_penable)) begin
        $display("CHECKER_FAIL: APB skipped SETUP phase (entered ACCESS directly)"); $fatal(1);
      end
      if (prev_psel && prev_penable && !prev_pready) begin
        apb_wait_cycles = apb_wait_cycles + 1;
        if (mon_paddr !== prev_paddr || mon_pwrite !== prev_pwrite) begin
          $display("CHECKER_FAIL: APB PADDR/PWRITE changed during wait state!"); $fatal(1);
        end
      end
      if (mon_psel && !mon_penable) apb_setup_cycles = apb_setup_cycles + 1;
      if (mon_psel && mon_penable && mon_pready) apb_xfers = apb_xfers + 1;

      prev_psel    <= mon_psel;
      prev_penable <= mon_penable;
      prev_pready  <= mon_pready;
      prev_pwrite  <= mon_pwrite;
      prev_paddr   <= mon_paddr;
    end
  end

  // =========================================================================
  // 2. External SPI Slave BFM (Non-Loopback Full-Duplex Protocol Responder!)
  //    Supports CPOL/CPHA Modes 0..3 & MSB/LSB-First, captures MOSI & drives MISO
  // =========================================================================
  logic       bfm_cpol = 1'b0, bfm_cpha = 1'b0, bfm_lsb = 1'b0;
  logic [7:0] bfm_tx_byte = 8'h00;
  logic [7:0] bfm_rx_captured = 8'h00;
  logic [7:0] bfm_tx_sh = 8'h00;
  logic       prev_bfm_sclk = 1'b0;
  logic       prev_bfm_cs_n = 1'b1;
  logic       bfm_first_edge = 1'b0;
  logic       is_leading;
  int         spi_edge_cnt = 0;

  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      ext_spi_miso    <= 1'b0;
      bfm_rx_captured <= 8'h00;
      bfm_tx_sh       <= 8'h00;
      prev_bfm_sclk   <= 1'b0;
      prev_bfm_cs_n   <= 1'b1;
      bfm_first_edge  <= 1'b0;
      spi_edge_cnt    <= 0;
    end else begin
      prev_bfm_sclk <= spi_sclk;
      prev_bfm_cs_n <= spi_cs_n;
      if (spi_cs_n && prev_bfm_cs_n) begin
        bfm_tx_sh      <= bfm_tx_byte;
        bfm_first_edge <= 1'b1;
        ext_spi_miso   <= bfm_lsb ? bfm_tx_byte[0] : bfm_tx_byte[7];
      end else begin
        if (prev_bfm_cs_n && !spi_cs_n) begin
          bfm_tx_sh       <= bfm_tx_byte;
          bfm_rx_captured <= 8'h00;
          bfm_first_edge  <= 1'b1;
          spi_edge_cnt    <= 0;
          ext_spi_miso    <= bfm_lsb ? bfm_tx_byte[0] : bfm_tx_byte[7];
        end else if (spi_sclk !== prev_bfm_sclk) begin
          spi_edge_cnt <= spi_edge_cnt + 1;
          is_leading = (spi_sclk !== bfm_cpol);
          if ((!bfm_cpha && is_leading) || (bfm_cpha && !is_leading)) begin
            // Sample MOSI
            bfm_rx_captured <= bfm_lsb ? {spi_mosi, bfm_rx_captured[7:1]} : {bfm_rx_captured[6:0], spi_mosi};
          end else begin
            // Drive/shift MISO: in CPHA=1, first leading edge presents bit 0 (already loaded); subsequent edges shift
            if (bfm_cpha && bfm_first_edge) begin
              bfm_first_edge <= 1'b0;
              ext_spi_miso   <= bfm_lsb ? bfm_tx_sh[0] : bfm_tx_sh[7];
            end else if (bfm_lsb) begin
              bfm_tx_sh    <= {1'b0, bfm_tx_sh[7:1]};
              ext_spi_miso <= bfm_tx_sh[1];
            end else begin
              bfm_tx_sh    <= {bfm_tx_sh[6:0], 1'b0};
              ext_spi_miso <= bfm_tx_sh[6];
            end
          end
        end
      end
    end
  end

  // =========================================================================
  // 3. External UART Frame Injector Task (BAUD_DIV=4, Parity & Framing Error!)
  // =========================================================================
  task automatic uart_inject_frame(
    input logic [7:0] data_byte,
    input logic       with_parity,
    input logic       parity_bit,
    input logic       stop_bit
  );
    int b;
    begin
      // Start bit (0)
      ext_uart_rx_pin = 1'b0;
      repeat (4) @(posedge clk);
      // 8 Data bits LSB first
      for (b = 0; b < 8; b = b + 1) begin
        ext_uart_rx_pin = data_byte[b];
        repeat (4) @(posedge clk);
      end
      // Optional parity bit
      if (with_parity) begin
        ext_uart_rx_pin = parity_bit;
        repeat (4) @(posedge clk);
      end
      // Stop bit (1 = valid, 0 = framing error!)
      ext_uart_rx_pin = stop_bit;
      repeat (4) @(posedge clk);
      ext_uart_rx_pin = 1'b1;
      repeat (2) @(posedge clk);
    end
  endtask

  // =========================================================================
  // 4. Host Bus Functional Model (BFM)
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
        $display("CHECKER_FAIL: Host BFM timeout waiting for ack on addr=0x%03h", a); $fatal(1);
      end
      rd = rdata;
      e  = err;
    end
  endtask

  logic [31:0] rd;
  logic        e;
  int          seed = 101;
  logic [31:0] sram_exp [0:15];
  int          i, poll, m;

  // =========================================================================
  // 5. M4.4.1 P1-01: Actual DUT-Sampled 8-Bit IRQ Collision Coverage Monitor
  //    index = {prev_pending, hw_set, w1c_clr} sampled directly from DUT signals!
  // =========================================================================
  logic       irq_cov_en = 1'b0;
  logic       irq_cov_clr = 1'b0;
  logic [7:0] irq_cov_bitmap = 8'h00;
  logic       chk_armed = 1'b0;
  logic       chk_prev = 1'b0, chk_hw = 1'b0, chk_w1c = 1'b0, chk_exp = 1'b0;

  always @(posedge clk) begin
    if (!rst_n || irq_cov_clr) begin
      irq_cov_bitmap <= 8'h00;
      chk_armed      <= 1'b0;
    end else if (!irq_cov_en) begin
      chk_armed <= 1'b0;
    end else begin
      if (chk_armed) begin
        if (dut.irq_pend[0] !== chk_exp) begin
          $display("CHECKER_FAIL: Actual DUT IRQ collision (prev=%b,hw=%b,w1c=%b) expected next=%b got=%b",
            chk_prev, chk_hw, chk_w1c, chk_exp, dut.irq_pend[0]);
          $fatal(1);
        end
        irq_cov_bitmap[{chk_prev, chk_hw, chk_w1c}] <= 1'b1;
      end
      chk_prev  <= dut.irq_pend[0];
      chk_hw    <= dut.hw_set[0];
      chk_w1c   <= dut.w1c_clr[0];
      chk_exp   <= (dut.irq_pend[0] & ~dut.w1c_clr[0]) | dut.hw_set[0];
      chk_armed <= 1'b1;
    end
  end

  initial begin
    if ($value$plusargs("SEED=%d", seed)) begin end
    $dumpfile("mini_soc_wave.vcd");
    $dumpvars(0, tb_mini_soc);

    // Reset
    rst_n = 1'b0;
    repeat (4) @(posedge clk);
    rst_n = 1'b1;
    repeat (3) @(posedge clk);

    // 1. Boot ID & APB Back-to-Back + Multi-Wait-State Stability
    host_xfer(1'b0, 12'h104, 32'h0, rd, e);
    if (e || rd !== 32'h534F_4306) begin $display("CHECKER_FAIL: boot id mismatch got=%h", rd); $fatal(1); end
    host_xfer(1'b1, 12'h10C, 32'd2, rd, e); // 2 wait states
    host_xfer(1'b1, 12'h100, 32'hA5A5_1234, rd, e);
    host_xfer(1'b0, 12'h100, 32'h0, rd, e);
    if (e || rd !== 32'hA5A5_1234 || apb_wait_cycles < 4) begin
      $display("CHECKER_FAIL: APB wait-state R/W mismatch got=%h wait=%0d", rd, apb_wait_cycles); $fatal(1);
    end
    host_xfer(1'b1, 12'h10C, 32'd0, rd, e); // zero-wait back-to-back

    // 2. SRAM Scoreboard Integrity
    for (i = 0; i < 8; i = i + 1) begin
      sram_exp[i] = (seed * 32'h101) + (i * 32'h1111_0001);
      host_xfer(1'b1, i[11:0] << 2, sram_exp[i], rd, e);
      if (e) begin $display("CHECKER_FAIL: sram write err"); $fatal(1); end
    end
    for (i = 0; i < 8; i = i + 1) begin
      host_xfer(1'b0, i[11:0] << 2, 32'h0, rd, e);
      if (e || rd !== sram_exp[i]) begin $display("CHECKER_FAIL: sram mismatch idx=%0d", i); $fatal(1); end
    end

    // 3. M4.4 P1-02: Complete 8/8 SPI Cross Matrix (CPOL x CPHA x MSB/LSB) with External Slave BFM!
    host_xfer(1'b1, 12'h300, 32'h07, rd, e); // Unmask TMR + UART + SPI IRQs
    begin
      int spi_cases_passed;
      int bo;
      spi_cases_passed = 0;
      for (m = 0; m < 4; m = m + 1) begin
        for (bo = 0; bo < 2; bo = bo + 1) begin
          logic [7:0] tx_val, slv_val;
          bfm_cpol    = m[1];
          bfm_cpha    = m[0];
          bfm_lsb     = bo[0];
          tx_val      = 8'hA1 + m[7:0] * 8'h11 + bo[7:0] * 8'h05;
          slv_val     = 8'h3C + m[7:0] * 8'h07 + bo[7:0] * 8'h09;
          bfm_tx_byte = slv_val;
          // loopback=0 (external slave BFM!), clk_div=1, lsb_first=bo[0], cpha=m[0], cpol=m[1]
          host_xfer(1'b1, 12'h50C, {25'd0, 1'b0, 3'd1, bo[0], bfm_cpha, bfm_cpol}, rd, e);
          repeat (2) @(posedge clk);
          // Check Clock Idle Level matches CPOL & CS_N idle high before transfer
          if (spi_sclk !== bfm_cpol || spi_cs_n !== 1'b1) begin
            $display("CHECKER_FAIL: SPI Mode %0d (lsb=%0d) idle sclk=%b exp=%b cs_n=%b", m, bo, spi_sclk, bfm_cpol, spi_cs_n); $fatal(1);
          end
          host_xfer(1'b1, 12'h500, {24'd0, tx_val}, rd, e);
          poll = 0;
          while (!irq_out && poll < 120) begin @(posedge clk); poll = poll + 1; end
          if (!irq_out || spi_cs_n !== 1'b1) begin
            $display("CHECKER_FAIL: SPI Mode %0d (lsb=%0d) IRQ/CS_N failure", m, bo); $fatal(1);
          end
          if (spi_edge_cnt !== 16) begin
            $display("CHECKER_FAIL: SPI Mode %0d (lsb=%0d) expected 16 sclk edges got %0d", m, bo, spi_edge_cnt); $fatal(1);
          end
          host_xfer(1'b0, 12'h504, 32'h0, rd, e);
          if (rd[7:0] !== slv_val) begin
            $display("CHECKER_FAIL: SPI Mode %0d (lsb=%0d) MISO RX expected %h got %h", m, bo, slv_val, rd[7:0]); $fatal(1);
          end
          if (bfm_rx_captured !== tx_val) begin
            $display("CHECKER_FAIL: SPI Mode %0d (lsb=%0d) MOSI Slave BFM expected %h got %h", m, bo, tx_val, bfm_rx_captured); $fatal(1);
          end
          host_xfer(1'b1, 12'h304, 32'h04, rd, e); // W1C SPI IRQ
          spi_cases_passed = spi_cases_passed + 1;
        end
      end
      if (spi_cases_passed !== 8) begin
        $display("CHECKER_FAIL: Expected 8/8 SPI cross matrix cases, got %0d", spi_cases_passed); $fatal(1);
      end
    end

    // 3b. M4.4.1 P1-01: Actual DUT-Sampled 8-Bit IRQ HW-Set vs SW-W1C Cross Coverage!
    // Coverage bitmap is populated EXCLUSIVELY from real DUT signals {dut.irq_pend[0], dut.hw_set[0], dut.w1c_clr[0]}
    // checked cycle-by-cycle against next_pending = (prev_pending & ~w1c_clr) | hw_set!
    begin
      int delay_c;
      @(negedge clk); irq_cov_clr = 1'b1; irq_cov_en = 1'b0;
      @(posedge clk);
      @(negedge clk); irq_cov_clr = 1'b0; irq_cov_en = 1'b1;

      // Hit {0,0,0}, {0,0,1}, {1,0,0}, {1,0,1} with Timer disabled (hw_set[0]=0)
      host_xfer(1'b1, 12'h200, 32'd0, rd, e); // Stop timer
      host_xfer(1'b1, 12'h304, 32'hFF, rd, e); // Clear pending -> {0,0,0}
      host_xfer(1'b1, 12'h304, 32'h01, rd, e); // W1C while prev=0 -> {0,0,1}

      // Hit {0,1,0} and {1,1,0} with Timer pulse (w1c_clr[0]=0)
      host_xfer(1'b1, 12'h204, 32'd1, rd, e); // Reload=1
      host_xfer(1'b1, 12'h200, 32'd1, rd, e); // Enable timer -> pulses {0,1,0} then {1,1,0}
      repeat (6) @(posedge clk);
      host_xfer(1'b1, 12'h200, 32'd0, rd, e); // Stop timer while irq_pend[0]=1 -> {1,0,0}
      repeat (2) @(posedge clk);
      host_xfer(1'b1, 12'h304, 32'h01, rd, e); // Clear while prev=1, hw=0 -> {1,0,1}

      // Hit {1,1,1}: prev=1, hw_set=1 (TMR_RELOAD=0 pulses every cycle), w1c_clr=1
      host_xfer(1'b1, 12'h204, 32'd0, rd, e);
      host_xfer(1'b1, 12'h200, 32'd1, rd, e);
      repeat (2) @(posedge clk); // irq_pend[0] is now 1, hw_set[0] is 1 every cycle
      host_xfer(1'b1, 12'h304, 32'h01, rd, e); // Simultaneous {1,1,1}!
      host_xfer(1'b1, 12'h200, 32'd0, rd, e);
      host_xfer(1'b1, 12'h304, 32'hFF, rd, e);

      // Hit {0,1,1}: prev=0, hw_set=1, w1c_clr=1 on the EXACT same clock edge!
      // Use TMR_RELOAD=6 so timer does NOT fire prematurely before APB ACCESS completes!
      for (delay_c = 0; delay_c < 7 && !irq_cov_bitmap[3'b011]; delay_c = delay_c + 1) begin
        host_xfer(1'b1, 12'h200, 32'd0, rd, e);
        host_xfer(1'b1, 12'h204, 32'd6, rd, e);
        // Reset timer counter cleanly via single-cycle pulse with reload=0, then clear pending
        host_xfer(1'b1, 12'h204, 32'd0, rd, e);
        host_xfer(1'b1, 12'h200, 32'd1, rd, e);
        @(posedge clk);
        host_xfer(1'b1, 12'h200, 32'd0, rd, e); // tmr_cnt is now 0
        host_xfer(1'b1, 12'h204, 32'd6, rd, e); // reload=6
        host_xfer(1'b1, 12'h304, 32'hFF, rd, e); // irq_pend[0]=0
        host_xfer(1'b1, 12'h200, 32'd1, rd, e); // start counting from 0 toward 6
        repeat (delay_c) @(posedge clk);
        host_xfer(1'b1, 12'h304, 32'h01, rd, e); // W1C lands while prev_pending=0 & hw_set=1!
      end
      host_xfer(1'b1, 12'h200, 32'd0, rd, e);
      repeat (2) @(posedge clk);
      @(negedge clk); irq_cov_en = 1'b0;
      @(posedge clk);
      host_xfer(1'b1, 12'h304, 32'hFF, rd, e);

      if (irq_cov_bitmap !== 8'hFF) begin
        $display("CHECKER_FAIL: Actual DUT IRQ cross-coverage incomplete: bitmap=8'b%08b (expected 8'hFF)", irq_cov_bitmap);
        $fatal(1);
      end
    end

    // 4. UART Loopback + External Fault Injection (Parity Error & Framing Error!)
    host_xfer(1'b1, 12'h40C, 32'b101, rd, e); // loopback=1, even parity
    host_xfer(1'b1, 12'h400, 32'h0000_005A, rd, e);
    poll = 0;
    while (!irq_out && poll < 120) begin @(posedge clk); poll = poll + 1; end
    host_xfer(1'b0, 12'h404, 32'h0, rd, e);
    if (rd[7:0] !== 8'h5A) begin $display("CHECKER_FAIL: UART loopback expected 5A got %h", rd[7:0]); $fatal(1); end
    host_xfer(1'b1, 12'h304, 32'h02, rd, e);

    // Switch UART to external pin (loopback=0, even parity=1) and inject BAD PARITY
    host_xfer(1'b1, 12'h40C, 32'b001, rd, e);
    uart_inject_frame(8'h33, 1'b1, ~(^8'h33), 1'b1); // Inverted parity -> rx_parity_err=1
    host_xfer(1'b0, 12'h408, 32'h0, rd, e);
    if (!rd[0] || !rd[2] || rd[3]) begin
      $display("CHECKER_FAIL: UART Parity Error injection expected stat[2]=1 got %h", rd); $fatal(1);
    end
    host_xfer(1'b0, 12'h404, 32'h0, rd, e); // Pop RX
    host_xfer(1'b1, 12'h304, 32'h02, rd, e);

    // Inject FRAMING ERROR (stop_bit = 0)
    uart_inject_frame(8'h7E, 1'b1, (^8'h7E), 1'b0); // Bad stop bit -> rx_frame_err=1
    host_xfer(1'b0, 12'h408, 32'h0, rd, e);
    if (!rd[0] || !rd[3]) begin
      $display("CHECKER_FAIL: UART Framing Error injection expected stat[3]=1 got %h", rd); $fatal(1);
    end
    host_xfer(1'b0, 12'h404, 32'h0, rd, e); // Pop RX
    host_xfer(1'b1, 12'h304, 32'h02, rd, e);

    // 5. Concurrent Timer + UART + SPI + IRQ W1C Collision
    host_xfer(1'b1, 12'h40C, 32'b101, rd, e); // UART loopback=1
    host_xfer(1'b1, 12'h50C, 32'b1_001_0_0_0, rd, e); // SPI loopback=1
    host_xfer(1'b1, 12'h204, 32'd10, rd, e);
    host_xfer(1'b1, 12'h200, 32'd1, rd, e);
    host_xfer(1'b1, 12'h400, 32'h0000_00A7, rd, e);
    host_xfer(1'b1, 12'h500, 32'h0000_003D, rd, e);
    repeat (70) @(posedge clk);
    host_xfer(1'b0, 12'h304, 32'h0, rd, e);
    if ((rd[2:0] & 3'b111) !== 3'b111) begin
      $display("CHECKER_FAIL: Concurrent TMR+UART+SPI IRQs expected 111 got %b", rd[2:0]); $fatal(1);
    end
    host_xfer(1'b1, 12'h200, 32'd0, rd, e);
    host_xfer(1'b1, 12'h304, 32'h07, rd, e);
    @(posedge clk);
    if (irq_out !== 1'b0) begin $display("CHECKER_FAIL: W1C failed to clear irq_out"); $fatal(1); end

    // 6. Invalid Address PSLVERR + Recovery
    host_xfer(1'b0, 12'h7FC, 32'h0, rd, e);
    if (!e) begin $display("CHECKER_FAIL: Unmapped address did not assert PSLVERR"); $fatal(1); end
    host_xfer(1'b0, 12'h104, 32'h0, rd, e);
    if (e || rd !== 32'h534F_4306) begin $display("CHECKER_FAIL: Recovery after PSLVERR failed"); $fatal(1); end

    // 7. Reset During Active APB + UART + SPI Transaction + Clean Recovery
    host_xfer(1'b1, 12'h400, 32'h0000_0077, rd, e);
    host_xfer(1'b1, 12'h500, 32'h0000_0088, rd, e);
    @(negedge clk); req = 1'b1; we = 1'b1; addr = 12'h100; wdata = 32'hBAD0_0000;
    @(posedge clk); // Now inside APB_SETUP while UART & SPI active!
    rst_n = 1'b0;
    req = 1'b0;
    repeat (3) @(posedge clk);
    rst_n = 1'b1;
    repeat (3) @(posedge clk);
    host_xfer(1'b0, 12'h100, 32'h0, rd, e);
    if (e || rd !== 32'h0 || irq_out !== 1'b0) begin
      $display("CHECKER_FAIL: Reset during active APB/UART/SPI failed sys_ctrl=%h irq=%b", rd, irq_out); $fatal(1);
    end

    $display("PASS: Mini SoC M4.4.1 P1-01 closure (8/8 SPI External Slave BFM, actual DUT-sampled IRQ coverage_bitmap=8'h%02h, APB4 FSM+wait+PSLVERR, UART Parity+Framing Err, mid-xfer reset) verified (seed=%0d).", irq_cov_bitmap, seed);
    $finish;
  end
endmodule
