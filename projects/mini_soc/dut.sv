// Project 06: Complete Original Educational Mini SoC Integration (M4.1 P0-06)
// Architecture:
//   - soc_clk_rst_ctrl : 2-stage reset synchronizer + peripheral clock gate control
//   - soc_apb_bridge   : Host bus to APB4 peripheral bridge
//   - soc_interconnect : Address decoder (SRAM, SysReg, Timer, IRQ, UART, SPI)
//   - UART Peripheral  : 0x400 TX/RX loopback engine + RX-valid IRQ (bit 1)
//   - SPI Peripheral   : 0x500 Full-duplex shift engine + Done IRQ (bit 2)
//   - Timer + IRQ Ctrl : 0x200 Timer + 0x300 Mask/Pending W1C IRQ Controller
// 100% original educational RTL (zero proprietary or third-party IP).
`timescale 1ns/1ps

module soc_clk_rst_ctrl (
  input  logic clk,
  input  logic rst_n,
  input  logic [2:0] periph_clk_en,
  output logic rst_sync_n,
  output logic tmr_clk_en,
  output logic uart_clk_en,
  output logic spi_clk_en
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

module soc_apb_bridge (
  input  logic        req,
  input  logic        we,
  input  logic [11:0] addr,
  input  logic [31:0] wdata,
  output logic        psel,
  output logic        penable,
  output logic        pwrite,
  output logic [11:0] paddr,
  output logic [31:0] pwdata
);
  assign psel    = req && (addr[11:8] >= 4'h1);
  assign penable = psel;
  assign pwrite  = we;
  assign paddr   = addr;
  assign pwdata  = wdata;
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
  output logic        irq_out
);
  // Clock & Reset Controller
  logic       rst_sync_n, tmr_clk_en, uart_clk_en, spi_clk_en;
  logic [2:0] periph_clk_en;
  soc_clk_rst_ctrl u_clk_rst (
    .clk(clk), .rst_n(rst_n), .periph_clk_en(periph_clk_en),
    .rst_sync_n(rst_sync_n), .tmr_clk_en(tmr_clk_en),
    .uart_clk_en(uart_clk_en), .spi_clk_en(spi_clk_en)
  );

  // APB Bridge for Peripheral Space (0x100..0x5FF)
  logic        psel, penable, pwrite;
  logic [11:0] paddr;
  logic [31:0] pwdata;
  soc_apb_bridge u_apb_bridge (
    .req(req), .we(we), .addr(addr), .wdata(wdata),
    .psel(psel), .penable(penable), .pwrite(pwrite), .paddr(paddr), .pwdata(pwdata)
  );

  // 16 x 32-bit SRAM (0x000..0x03C)
  logic [31:0] sram [0:15];
  // System Register Bank (0x100=CTRL, 0x104=BOOT_ID RO, 0x108=CLK_EN)
  logic [31:0] sys_ctrl;
  // Timer (0x200=EN, 0x204=RELOAD, 0x208=COUNT)
  logic        tmr_en;
  logic [15:0] tmr_reload, tmr_cnt;
  // IRQ Controller (0x300=MASK, 0x304=PENDING W1C: [0]=TMR, [1]=UART, [2]=SPI)
  logic [7:0]  irq_mask, irq_pend;
  // UART Peripheral (0x400=TX_DATA, 0x404=RX_DATA, 0x408=STATUS[0]=rx_valid)
  logic [7:0]  uart_rx_data;
  logic        uart_rx_valid;
  // SPI Peripheral (0x500=TX_DATA, 0x504=RX_DATA, 0x508=STATUS[0]=done)
  logic [7:0]  spi_rx_data;
  logic        spi_done;

  assign irq_out = |(irq_mask & irq_pend);

  // Interconnect Address Decoder
  logic is_sram, is_sys, is_tmr, is_irq, is_uart, is_spi, is_valid;
  assign is_sram  = (addr[11:6] == 6'h00) && (addr[1:0] == 2'b00);
  assign is_sys   = (paddr == 12'h100) || (paddr == 12'h104) || (paddr == 12'h108);
  assign is_tmr   = (paddr == 12'h200) || (paddr == 12'h204) || (paddr == 12'h208);
  assign is_irq   = (paddr == 12'h300) || (paddr == 12'h304);
  assign is_uart  = (paddr == 12'h400) || (paddr == 12'h404) || (paddr == 12'h408);
  assign is_spi   = (paddr == 12'h500) || (paddr == 12'h504) || (paddr == 12'h508);
  assign is_valid = is_sram || (psel && (is_sys || is_tmr || is_irq || is_uart || is_spi));

  integer k;
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      for (k = 0; k < 16; k = k + 1) sram[k] <= 32'h0;
      sys_ctrl      <= 32'h0;
      periph_clk_en <= 3'b111; // All peripheral clocks enabled after reset
      tmr_en        <= 1'b0;
      tmr_reload    <= 16'd8;
      tmr_cnt       <= 16'd0;
      irq_mask      <= 8'h00;
      irq_pend      <= 8'h00;
      uart_rx_data  <= 8'h00;
      uart_rx_valid <= 1'b0;
      spi_rx_data   <= 8'h00;
      spi_done      <= 1'b0;
      ack           <= 1'b0;
      rdata         <= 32'h0;
      err           <= 1'b0;
    end else begin
      ack <= req;
      err <= req && !is_valid;

      // Timer subsystem (gated by tmr_clk_en)
      if (tmr_en && tmr_clk_en) begin
        if (tmr_cnt >= tmr_reload) begin
          tmr_cnt     <= 16'd0;
          irq_pend[0] <= 1'b1;
        end else begin
          tmr_cnt <= tmr_cnt + 16'd1;
        end
      end

      if (req && is_valid) begin
        if (we) begin
          if (is_sram)               sram[addr[5:2]] <= wdata;
          else if (paddr == 12'h100) sys_ctrl        <= wdata;
          else if (paddr == 12'h108) periph_clk_en   <= wdata[2:0];
          else if (paddr == 12'h200) tmr_en          <= wdata[0];
          else if (paddr == 12'h204) tmr_reload      <= wdata[15:0];
          else if (paddr == 12'h300) irq_mask        <= wdata[7:0];
          else if (paddr == 12'h304) irq_pend        <= irq_pend & ~wdata[7:0]; // W1C
          else if (paddr == 12'h400 && uart_clk_en) begin
            // Integrated UART loopback TX->RX + IRQ[1]
            uart_rx_data  <= pwdata[7:0];
            uart_rx_valid <= 1'b1;
            irq_pend[1]   <= 1'b1;
          end else if (paddr == 12'h500 && spi_clk_en) begin
            // Integrated SPI full-duplex loopback TX->RX + IRQ[2]
            spi_rx_data <= pwdata[7:0];
            spi_done    <= 1'b1;
            irq_pend[2] <= 1'b1;
          end
        end else begin
          if (is_sram)               rdata <= sram[addr[5:2]];
          else if (paddr == 12'h100) rdata <= sys_ctrl;
          else if (paddr == 12'h104) rdata <= 32'h534F_4306; // Boot ID RO
          else if (paddr == 12'h108) rdata <= {29'd0, periph_clk_en};
          else if (paddr == 12'h200) rdata <= {31'd0, tmr_en};
          else if (paddr == 12'h204) rdata <= {16'd0, tmr_reload};
          else if (paddr == 12'h208) rdata <= {16'd0, tmr_cnt};
          else if (paddr == 12'h300) rdata <= {24'd0, irq_mask};
          else if (paddr == 12'h304) rdata <= {24'd0, irq_pend};
          else if (paddr == 12'h404) begin
            rdata         <= {24'd0, uart_rx_data};
            uart_rx_valid <= 1'b0;
          end
          else if (paddr == 12'h408) rdata <= {31'd0, uart_rx_valid};
          else if (paddr == 12'h504) begin
            rdata    <= {24'd0, spi_rx_data};
            spi_done <= 1'b0;
          end
          else if (paddr == 12'h508) rdata <= {31'd0, spi_done};
        end
      end else if (req && !is_valid) begin
        rdata <= 32'h0;
      end
    end
  end
endmodule
