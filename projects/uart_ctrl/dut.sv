// Project 03: Original UART Controller (TX + RX Loopback-Capable, Parity, Framing Error, Overflow)
`timescale 1ns/1ps
module uart_ctrl #(
  parameter int BAUD_DIV = 4
) (
  input  logic       clk,
  input  logic       rst_n,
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
  output logic       rx_overflow
);
  // TX FSM
  typedef enum logic [1:0] { TX_IDLE, TX_SEND } tx_st_t;
  tx_st_t      tx_st;
  logic [10:0] tx_shift;
  logic [3:0]  tx_bits_left;
  logic [7:0]  tx_div_cnt;

  assign tx_ready = (tx_st == TX_IDLE);
  logic tx_par_bit;
  assign tx_par_bit = (^tx_data) ^ parity_odd;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      tx_st        <= TX_IDLE;
      tx_pin       <= 1'b1;
      tx_shift     <= 11'h7FF;
      tx_bits_left <= 4'd0;
      tx_div_cnt   <= 8'd0;
    end else begin
      case (tx_st)
        TX_IDLE: begin
          tx_pin <= 1'b1;
          if (tx_valid) begin
            // Frame: start(0), data[7:0], optional parity, stop(1)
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

  // RX FSM (samples at mid-bit)
  typedef enum logic [1:0] { RX_IDLE, RX_DATA, RX_PAR, RX_STOP } rx_st_t;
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
    end else begin
      if (rx_pop && rx_valid) begin
        rx_valid    <= 1'b0;
        rx_overflow <= 1'b0;
      end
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
            end
          end else begin
            rx_div_cnt <= rx_div_cnt + 8'd1;
          end
        end
        default: rx_st <= RX_IDLE;
      endcase
    end
  end
endmodule
