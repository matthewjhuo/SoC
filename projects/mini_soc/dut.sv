// Project 06: Complete Original Educational Mini SoC Integration (M4.2 P0-05 + P0-06)
// Architecture:
//   - soc_clk_rst_ctrl : 2-stage reset synchronizer + peripheral clock enable control
//   - soc_apb_bridge   : True 3-state AMBA APB4 Bridge FSM (APB_IDLE -> APB_SETUP -> APB_ACCESS)
//                        supporting zero-wait, multi-wait, back-to-back, PSTRB, PSLVERR, stable controls
//   - soc_uart_ctrl    : Real serial UART Controller (TX/RX FSM, baud generator, start/stop/parity,
//                        framing error, overflow, serial loopback & RX interrupt)
//   - soc_spi_ctrl     : Real serial SPI Controller (SCLK/MOSI/MISO/CS_N, CPOL/CPHA modes 0..3,
//                        MSB/LSB first, clock divider, serial loopback & transfer-complete IRQ)
//   - soc_interconnect : Address decoder (SRAM, SysReg, Timer, IRQ, UART, SPI)
// 100% original educational RTL (zero proprietary or third-party IP).
`timescale 1ns/1ps

module soc_clk_rst_ctrl (
  input  logic       clk,
  input  logic       rst_n,
  input  logic [2:0] periph_clk_en,
  output logic       rst_sync_n,
  output logic       tmr_clk_en,
  output logic       uart_clk_en,
  output logic       spi_clk_en
);
  logic rst_s1;
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      rst_s1     <= 1'b0;
      rst_sync_n <= 1'b0;
    end else begin
      rst_s1     <= 1'b1;
      rst_sync_n <= rst_s1;
    end
  end
  assign tmr_clk_en  = periph_clk_en[0];
  assign uart_clk_en = periph_clk_en[1];
  assign spi_clk_en  = periph_clk_en[2];
endmodule

// M4.2 P0-05: True 3-State APB4 Bridge FSM (IDLE -> SETUP -> ACCESS)
module soc_apb_bridge (
  input  logic        clk,
  input  logic        rst_n,
  input  logic        req,
  input  logic        we,
  input  logic [11:0] addr,
  input  logic [31:0] wdata,
  input  logic [3:0]  wstrb,
  output logic        host_ack,
  output logic [31:0] host_rdata,
  output logic        host_err,
  // AMBA APB4 Master Interface
  output logic        psel,
  output logic        penable,
  output logic        pwrite,
  output logic [11:0] paddr,
  output logic [31:0] pwdata,
  output logic [3:0]  pstrb,
  input  logic        pready,
  input  logic        pslverr,
  input  logic [31:0] prdata
);
  typedef enum logic [1:0] { APB_IDLE = 2'd0, APB_SETUP = 2'd1, APB_ACCESS = 2'd2 } apb_st_t;
  apb_st_t st;

  assign psel    = (st == APB_SETUP) || (st == APB_ACCESS);
  assign penable = (st == APB_ACCESS);

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      st         <= APB_IDLE;
      pwrite     <= 1'b0;
      paddr      <= 12'd0;
      pwdata     <= 32'd0;
      pstrb      <= 4'hF;
      host_ack   <= 1'b0;
      host_rdata <= 32'd0;
      host_err   <= 1'b0;
    end else begin
      host_ack <= 1'b0;
      host_err <= 1'b0;
      case (st)
        APB_IDLE: begin
          if (req) begin
            pwrite <= we;
            paddr  <= addr;
            pwdata <= wdata;
            pstrb  <= we ? wstrb : 4'h0;
            st     <= APB_SETUP;
          end
        end
        APB_SETUP: begin
          // Exactly 1 cycle of PSEL=1, PENABLE=0 before entering ACCESS
          st <= APB_ACCESS;
        end
        APB_ACCESS: begin
          // Hold PADDR/PWRITE/PWDATA/PSTRB strictly stable while !PREADY
          if (pready) begin
            host_ack   <= 1'b1;
            host_rdata <= prdata;
            host_err   <= pslverr;
            st         <= APB_IDLE;
          end
        end
        default: st <= APB_IDLE;
      endcase
    end
  end
endmodule

// Real Serial UART Controller integrated in Mini SoC (TX/RX FSM, baud divider, parity, framing error)
module soc_uart_ctrl #(
  parameter int BAUD_DIV = 4
) (
  input  logic       clk,
  input  logic       rst_n,
  input  logic       clk_en,
  input  logic       parity_en,
  input  logic       parity_odd,
  input  logic       tx_valid,
  input  logic [7:0] tx_data,
  output logic       tx_ready,
  output logic       tx_pin,
  input  logic       rx_pin,
  input  logic       rx_pop,
  output logic       rx_valid,
  output logic [7:0] rx_data,
  output logic       rx_parity_err,
  output logic       rx_frame_err,
  output logic       rx_overflow,
  output logic       rx_irq_pulse
);
  typedef enum logic [1:0] { TX_IDLE = 2'd0, TX_SEND = 2'd1 } tx_st_t;
  tx_st_t      tx_st;
  logic [10:0] tx_shift;
  logic [3:0]  tx_bits_left;
  logic [7:0]  tx_div_cnt;
  logic        tx_par_bit;

  assign tx_ready   = (tx_st == TX_IDLE);
  assign tx_par_bit = (^tx_data) ^ parity_odd;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      tx_st        <= TX_IDLE;
      tx_pin       <= 1'b1;
      tx_shift     <= 11'h7FF;
      tx_bits_left <= 4'd0;
      tx_div_cnt   <= 8'd0;
    end else if (clk_en) begin
      case (tx_st)
        TX_IDLE: begin
          tx_pin <= 1'b1;
          if (tx_valid) begin
            if (parity_en) begin
              tx_shift     <= {1'b1, tx_par_bit, tx_data, 1'b0};
              tx_bits_left <= 4'd11;
            end else begin
              tx_shift     <= {2'b11, tx_data, 1'b0};
              tx_bits_left <= 4'd10;
            end
            tx_div_cnt <= 8'd0;
            tx_st      <= TX_SEND;
          end
        end
        TX_SEND: begin
          tx_pin <= tx_shift[0];
          if (tx_div_cnt == BAUD_DIV - 1) begin
            tx_div_cnt <= 8'd0;
            tx_shift   <= {1'b1, tx_shift[10:1]};
            if (tx_bits_left == 4'd1) begin
              tx_st <= TX_IDLE;
            end else begin
              tx_bits_left <= tx_bits_left - 4'd1;
            end
          end else begin
            tx_div_cnt <= tx_div_cnt + 8'd1;
          end
        end
        default: tx_st <= TX_IDLE;
      endcase
    end
  end

  typedef enum logic [1:0] { RX_IDLE = 2'd0, RX_DATA = 2'd1, RX_PAR = 2'd2, RX_STOP = 2'd3 } rx_st_t;
  rx_st_t     rx_st;
  logic [7:0] rx_div_cnt;
  logic [2:0] rx_bit_idx;
  logic [7:0] rx_shift;
  logic       rx_par_sample;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      rx_st         <= RX_IDLE;
      rx_div_cnt    <= 8'd0;
      rx_bit_idx    <= 3'd0;
      rx_shift      <= 8'd0;
      rx_par_sample <= 1'b0;
      rx_valid      <= 1'b0;
      rx_data       <= 8'd0;
      rx_parity_err <= 1'b0;
      rx_frame_err  <= 1'b0;
      rx_overflow   <= 1'b0;
      rx_irq_pulse  <= 1'b0;
    end else begin
      rx_irq_pulse <= 1'b0;
      if (rx_pop && rx_valid) begin
        rx_valid    <= 1'b0;
        rx_overflow <= 1'b0;
      end
      if (clk_en) begin
        case (rx_st)
          RX_IDLE: begin
            if (rx_pin == 1'b0) begin
              rx_div_cnt <= 8'd0;
              rx_bit_idx <= 3'd0;
              rx_st      <= RX_DATA;
            end
          end
          RX_DATA: begin
            if (rx_div_cnt == BAUD_DIV - 1) begin
              rx_div_cnt <= 8'd0;
              rx_shift[rx_bit_idx] <= rx_pin;
              if (rx_bit_idx == 3'd7) begin
                rx_st <= parity_en ? RX_PAR : RX_STOP;
              end else begin
                rx_bit_idx <= rx_bit_idx + 3'd1;
              end
            end else begin
              rx_div_cnt <= rx_div_cnt + 8'd1;
            end
          end
          RX_PAR: begin
            if (rx_div_cnt == BAUD_DIV - 1) begin
              rx_div_cnt    <= 8'd0;
              rx_par_sample <= rx_pin;
              rx_st         <= RX_STOP;
            end else begin
              rx_div_cnt <= rx_div_cnt + 8'd1;
            end
          end
          RX_STOP: begin
            if (rx_div_cnt == BAUD_DIV - 1) begin
              rx_div_cnt <= 8'd0;
              rx_st      <= RX_IDLE;
              if (rx_valid && !rx_pop) begin
                rx_overflow <= 1'b1;
              end else begin
                rx_valid      <= 1'b1;
                rx_data       <= rx_shift;
                rx_frame_err  <= (rx_pin !== 1'b1);
                rx_parity_err <= parity_en ? (rx_par_sample !== ((^rx_shift) ^ parity_odd)) : 1'b0;
                rx_irq_pulse  <= 1'b1;
              end
            end else begin
              rx_div_cnt <= rx_div_cnt + 8'd1;
            end
          end
          default: rx_st <= RX_IDLE;
        endcase
      end
    end
  end
endmodule

// Real Serial SPI Controller integrated in Mini SoC (Modes 0..3, MSB/LSB, clock divider, IRQ)
module soc_spi_ctrl (
  input  logic       clk,
  input  logic       rst_n,
  input  logic       clk_en,
  input  logic       cpol,
  input  logic       cpha,
  input  logic       lsb_first,
  input  logic [2:0] clk_div,
  input  logic       start,
  input  logic [7:0] tx_data,
  output logic [7:0] rx_data,
  output logic       busy,
  output logic       done_irq,
  output logic       cs_n,
  output logic       sclk,
  output logic       mosi,
  input  logic       miso
);
  logic [7:0] tx_sh, rx_sh;
  logic [3:0] bit_cnt;
  logic [3:0] div_cnt;
  logic       phase_tog;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      busy      <= 1'b0;
      done_irq  <= 1'b0;
      cs_n      <= 1'b1;
      sclk      <= 1'b0;
      mosi      <= 1'b0;
      rx_data   <= 8'd0;
      tx_sh     <= 8'd0;
      rx_sh     <= 8'd0;
      bit_cnt   <= 4'd0;
      div_cnt   <= 4'd0;
      phase_tog <= 1'b0;
    end else begin
      done_irq <= 1'b0;
      if (clk_en) begin
        if (!busy) begin
          sclk <= cpol;
          cs_n <= 1'b1;
          if (start) begin
            busy      <= 1'b1;
            cs_n      <= 1'b0;
            tx_sh     <= tx_data;
            rx_sh     <= 8'd0;
            bit_cnt   <= 4'd8;
            div_cnt   <= 4'd0;
            phase_tog <= 1'b0;
            mosi      <= lsb_first ? tx_data[0] : tx_data[7];
          end
        end else begin
          if (div_cnt == {1'b0, clk_div}) begin
            div_cnt <= 4'd0;
            sclk    <= ~sclk;
            if (!phase_tog) begin
              phase_tog <= 1'b1;
              if (!cpha) begin
                rx_sh <= lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso};
              end else begin
                mosi <= lsb_first ? tx_sh[0] : tx_sh[7];
              end
            end else begin
              phase_tog <= 1'b0;
              if (cpha) begin
                rx_sh <= lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso};
              end
              if (bit_cnt == 4'd1) begin
                busy     <= 1'b0;
                cs_n     <= 1'b1;
                done_irq <= 1'b1;
                rx_data  <= cpha ? (lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso}) : rx_sh;
              end else begin
                bit_cnt <= bit_cnt - 4'd1;
                if (lsb_first) begin
                  tx_sh <= {1'b0, tx_sh[7:1]};
                  if (!cpha) mosi <= tx_sh[1];
                end else begin
                  tx_sh <= {tx_sh[6:0], 1'b0};
                  if (!cpha) mosi <= tx_sh[6];
                end
              end
            end
          end else begin
            div_cnt <= div_cnt + 4'd1;
          end
        end
      end
    end
  end
endmodule

module mini_soc_top (
  input  logic        clk,
  input  logic        rst_n,
  // Host Bus Interface (driven by Host BFM)
  input  logic        req,
  input  logic        we,
  input  logic [11:0] addr,
  input  logic [31:0] wdata,
  output logic        ack,
  output logic [31:0] rdata,
  output logic        err,
  output logic        irq_out,
  // Real Serial Peripheral Pins & APB Protocol Monitor Tap
  output logic        uart_tx_pin,
  input  logic        ext_uart_rx_pin,
  output logic        spi_sclk,
  output logic        spi_mosi,
  input  logic        ext_spi_miso,
  output logic        spi_cs_n,
  output logic        mon_psel,
  output logic        mon_penable,
  output logic        mon_pready,
  output logic        mon_pslverr,
  output logic        mon_pwrite,
  output logic [11:0] mon_paddr
);
  // Clock & Reset Controller
  logic       rst_sync_n, tmr_clk_en, uart_clk_en, spi_clk_en;
  logic [2:0] periph_clk_en;
  soc_clk_rst_ctrl u_clk_rst (
    .clk(clk), .rst_n(rst_n), .periph_clk_en(periph_clk_en),
    .rst_sync_n(rst_sync_n), .tmr_clk_en(tmr_clk_en),
    .uart_clk_en(uart_clk_en), .spi_clk_en(spi_clk_en)
  );

  // Interconnect split: SRAM (0x000..0x03C) vs APB Peripheral Space (>= 0x100)
  logic is_sram_req, is_apb_req;
  assign is_sram_req = req && (addr[11:6] == 6'h00) && (addr[1:0] == 2'b00);
  assign is_apb_req  = req && !is_sram_req;

  // Real 3-State APB4 Bridge
  logic        psel, penable, pwrite, pready, pslverr;
  logic [11:0] paddr;
  logic [31:0] pwdata, prdata;
  logic [3:0]  pstrb;
  logic        apb_ack, apb_err;
  logic [31:0] apb_rdata;

  soc_apb_bridge u_apb_bridge (
    .clk(clk), .rst_n(rst_n),
    .req(is_apb_req), .we(we), .addr(addr), .wdata(wdata), .wstrb(4'hF),
    .host_ack(apb_ack), .host_rdata(apb_rdata), .host_err(apb_err),
    .psel(psel), .penable(penable), .pwrite(pwrite), .paddr(paddr),
    .pwdata(pwdata), .pstrb(pstrb),
    .pready(pready), .pslverr(pslverr), .prdata(prdata)
  );

  // Expose APB protocol monitor signals
  assign mon_psel    = psel;
  assign mon_penable = penable;
  assign mon_pready  = pready;
  assign mon_pslverr = pslverr;
  assign mon_pwrite  = pwrite;
  assign mon_paddr   = paddr;

  // 16 x 32-bit SRAM (0x000..0x03C)
  logic [31:0] sram [0:15];
  logic        sram_ack;
  logic [31:0] sram_rdata;

  // System Registers
  logic [31:0] sys_ctrl;
  logic [1:0]  apb_wait_cfg, wait_cnt;
  // Timer
  logic        tmr_en;
  logic [15:0] tmr_reload, tmr_cnt;
  logic        tmr_irq_pulse;
  // IRQ Controller ([0]=TMR, [1]=UART, [2]=SPI)
  logic [7:0]  irq_mask, irq_pend;

  // UART configuration & signals
  logic        uart_parity_en, uart_parity_odd, uart_loopback_en;
  logic        uart_tx_valid, uart_tx_ready, uart_rx_pop, uart_rx_valid;
  logic        uart_rx_par_err, uart_rx_frm_err, uart_rx_ovf, uart_irq_pulse;
  logic [7:0]  uart_tx_data, uart_rx_data;
  logic        uart_rx_in;
  assign uart_rx_in = uart_loopback_en ? uart_tx_pin : ext_uart_rx_pin;

  soc_uart_ctrl #(.BAUD_DIV(4)) u_uart (
    .clk(clk), .rst_n(rst_n), .clk_en(uart_clk_en),
    .parity_en(uart_parity_en), .parity_odd(uart_parity_odd),
    .tx_valid(uart_tx_valid), .tx_data(uart_tx_data), .tx_ready(uart_tx_ready),
    .tx_pin(uart_tx_pin), .rx_pin(uart_rx_in),
    .rx_pop(uart_rx_pop), .rx_valid(uart_rx_valid), .rx_data(uart_rx_data),
    .rx_parity_err(uart_rx_par_err), .rx_frame_err(uart_rx_frm_err),
    .rx_overflow(uart_rx_ovf), .rx_irq_pulse(uart_irq_pulse)
  );

  // SPI configuration & signals
  logic        spi_cpol, spi_cpha, spi_lsb_first, spi_loopback_en;
  logic [2:0]  spi_clk_div;
  logic        spi_start, spi_busy, spi_done_irq, spi_done_sticky;
  logic [7:0]  spi_tx_data, spi_rx_data;
  logic        spi_miso_in;
  assign spi_miso_in = spi_loopback_en ? spi_mosi : ext_spi_miso;

  soc_spi_ctrl u_spi (
    .clk(clk), .rst_n(rst_n), .clk_en(spi_clk_en),
    .cpol(spi_cpol), .cpha(spi_cpha), .lsb_first(spi_lsb_first), .clk_div(spi_clk_div),
    .start(spi_start), .tx_data(spi_tx_data), .rx_data(spi_rx_data),
    .busy(spi_busy), .done_irq(spi_done_irq),
    .cs_n(spi_cs_n), .sclk(spi_sclk), .mosi(spi_mosi), .miso(spi_miso_in)
  );

  // APB Address Decode & Wait-State Generator
  logic is_sys, is_tmr, is_irq, is_uart, is_spi, is_apb_valid;
  assign is_sys  = (paddr == 12'h100) || (paddr == 12'h104) || (paddr == 12'h108) || (paddr == 12'h10C);
  assign is_tmr  = (paddr == 12'h200) || (paddr == 12'h204) || (paddr == 12'h208);
  assign is_irq  = (paddr == 12'h300) || (paddr == 12'h304);
  assign is_uart = (paddr == 12'h400) || (paddr == 12'h404) || (paddr == 12'h408) || (paddr == 12'h40C);
  assign is_spi  = (paddr == 12'h500) || (paddr == 12'h504) || (paddr == 12'h508) || (paddr == 12'h50C);
  assign is_apb_valid = is_sys || is_tmr || is_irq || is_uart || is_spi;

  assign pready  = penable && (wait_cnt >= apb_wait_cfg);
  assign pslverr = pready && !is_apb_valid;
  // Valid APB Transfer Completion qualifier (all peripheral side effects MUST bind to this!)
  logic apb_xfer;
  assign apb_xfer = psel && penable && pready;

  // Combinational APB Read Mux
  always_comb begin
    prdata = 32'h0;
    if (paddr == 12'h100)      prdata = sys_ctrl;
    else if (paddr == 12'h104) prdata = 32'h534F_4306;
    else if (paddr == 12'h108) prdata = {29'd0, periph_clk_en};
    else if (paddr == 12'h10C) prdata = {30'd0, apb_wait_cfg};
    else if (paddr == 12'h200) prdata = {31'd0, tmr_en};
    else if (paddr == 12'h204) prdata = {16'd0, tmr_reload};
    else if (paddr == 12'h208) prdata = {16'd0, tmr_cnt};
    else if (paddr == 12'h300) prdata = {24'd0, irq_mask};
    else if (paddr == 12'h304) prdata = {24'd0, irq_pend};
    else if (paddr == 12'h404) prdata = {24'd0, uart_rx_data};
    else if (paddr == 12'h408) prdata = {27'd0, uart_rx_ovf, uart_rx_frm_err, uart_rx_par_err, uart_tx_ready, uart_rx_valid};
    else if (paddr == 12'h40C) prdata = {29'd0, uart_loopback_en, uart_parity_odd, uart_parity_en};
    else if (paddr == 12'h504) prdata = {24'd0, spi_rx_data};
    else if (paddr == 12'h508) prdata = {30'd0, spi_done_sticky, spi_busy};
    else if (paddr == 12'h50C) prdata = {25'd0, spi_loopback_en, spi_clk_div, spi_lsb_first, spi_cpha, spi_cpol};
  end

  assign irq_out = |(irq_mask & irq_pend);
  assign ack     = sram_ack || apb_ack;
  assign rdata   = sram_ack ? sram_rdata : apb_rdata;
  assign err     = apb_ack && apb_err;

  // One-cycle trigger pulses gated strictly by valid APB transfer completion
  assign uart_tx_valid = apb_xfer && pwrite && (paddr == 12'h400) && uart_clk_en;
  assign uart_tx_data  = pwdata[7:0];
  assign uart_rx_pop   = apb_xfer && !pwrite && (paddr == 12'h404);
  assign spi_start     = apb_xfer && pwrite && (paddr == 12'h500) && spi_clk_en;
  assign spi_tx_data   = pwdata[7:0];

  logic [7:0]  w1c_clr, hw_set;
  assign w1c_clr = (apb_xfer && pwrite && (paddr == 12'h304)) ? pwdata[7:0] : 8'h00;
  assign hw_set  = {5'd0, spi_done_irq, uart_irq_pulse, tmr_irq_pulse};

  integer k;
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      for (k = 0; k < 16; k = k + 1) sram[k] <= 32'h0;
      sram_ack         <= 1'b0;
      sram_rdata       <= 32'h0;
      sys_ctrl         <= 32'h0;
      periph_clk_en    <= 3'b111;
      apb_wait_cfg     <= 2'd0;
      wait_cnt         <= 2'd0;
      tmr_en           <= 1'b0;
      tmr_reload       <= 16'd8;
      tmr_cnt          <= 16'd0;
      tmr_irq_pulse    <= 1'b0;
      irq_mask         <= 8'h00;
      irq_pend         <= 8'h00;
      uart_parity_en   <= 1'b0;
      uart_parity_odd  <= 1'b0;
      uart_loopback_en <= 1'b1;
      spi_cpol         <= 1'b0;
      spi_cpha         <= 1'b0;
      spi_lsb_first    <= 1'b0;
      spi_clk_div      <= 3'd1;
      spi_loopback_en  <= 1'b1;
      spi_done_sticky  <= 1'b0;
    end else begin
      // SRAM 1-cycle path
      sram_ack <= is_sram_req;
      if (is_sram_req) begin
        if (we) sram[addr[5:2]] <= wdata;
        else    sram_rdata      <= sram[addr[5:2]];
      end

      // APB Wait-state counter
      if (penable && !pready) begin
        wait_cnt <= wait_cnt + 2'd1;
      end else begin
        wait_cnt <= 2'd0;
      end

      // Timer subsystem
      tmr_irq_pulse <= 1'b0;
      if (tmr_en && tmr_clk_en) begin
        if (tmr_cnt >= tmr_reload) begin
          tmr_cnt       <= 16'd0;
          tmr_irq_pulse <= 1'b1;
        end else begin
          tmr_cnt <= tmr_cnt + 16'd1;
        end
      end

      if (spi_done_irq) spi_done_sticky <= 1'b1;

      // IRQ Pending: HW set wins over simultaneous SW W1C (never drops concurrent HW IRQ!)
      irq_pend <= (irq_pend & ~w1c_clr) | hw_set;

      // APB Peripheral Register Writes (strictly bound to valid transfer completion!)
      if (apb_xfer && pwrite && is_apb_valid) begin
        if (paddr == 12'h100)      sys_ctrl         <= pwdata;
        else if (paddr == 12'h108) periph_clk_en    <= pwdata[2:0];
        else if (paddr == 12'h10C) apb_wait_cfg     <= pwdata[1:0];
        else if (paddr == 12'h200) tmr_en           <= pwdata[0];
        else if (paddr == 12'h204) tmr_reload       <= pwdata[15:0];
        else if (paddr == 12'h300) irq_mask         <= pwdata[7:0];
        else if (paddr == 12'h40C) begin
          uart_parity_en   <= pwdata[0];
          uart_parity_odd  <= pwdata[1];
          uart_loopback_en <= pwdata[2];
        end else if (paddr == 12'h508) begin
          if (pwdata[1]) spi_done_sticky <= 1'b0;
        end else if (paddr == 12'h50C) begin
          spi_cpol        <= pwdata[0];
          spi_cpha        <= pwdata[1];
          spi_lsb_first   <= pwdata[2];
          spi_clk_div     <= pwdata[5:3];
          spi_loopback_en <= pwdata[6];
        end
      end
    end
  end
endmodule
