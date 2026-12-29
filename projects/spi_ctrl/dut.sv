// Project 04: Original SPI Controller (Modes 0..3 CPOL/CPHA, MSB/LSB First, Full Duplex, IRQ)
`timescale 1ns/1ps
module spi_ctrl (
  input  logic       clk,
  input  logic       rst_n,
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
            // First edge of bit period
            phase_tog <= 1'b1;
            if (!cpha) begin
              // Sample on leading edge
              rx_sh <= lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso};
            end else begin
              // Shift out on leading edge
              mosi <= lsb_first ? tx_sh[0] : tx_sh[7];
            end
          end else begin
            // Second edge of bit period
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
endmodule
