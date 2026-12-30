// Project 02: Original APB4 Register Bank (M4-06)
// Features: Setup/Access phases, PREADY wait states, PSLVERR on unmapped address,
// RW / RO / WO / W1C / W1S / Byte-Enable (PSTRB) / Reserved-Zero / HW-SW collision.
`timescale 1ns/1ps
module apb_regbank #(
  parameter int WAIT_CYCLES = 1
) (
  input  logic        pclk,
  input  logic        presetn,
  input  logic        psel,
  input  logic        penable,
  input  logic        pwrite,
  input  logic [7:0]  paddr,
  input  logic [31:0] pwdata,
  input  logic [3:0]  pstrb,
  input  logic        hw_irq_pulse,
  output logic [31:0] prdata,
  output logic        pready,
  output logic        pslverr,
  output logic        wo_kick_pulse,
  output logic [31:0] ctrl_reg_o
);
  localparam logic [7:0] ADDR_CTRL   = 8'h00; // RW with PSTRB, bits [31:16] reserved-0
  localparam logic [7:0] ADDR_ID     = 8'h04; // RO = 32'h534F_4302
  localparam logic [7:0] ADDR_KICK   = 8'h08; // WO (reads return 0, write bit0 pulses wo_kick_pulse)
  localparam logic [7:0] ADDR_STATUS = 8'h0C; // W1C (bit0 set by hw_irq_pulse, cleared by writing 1)
  localparam logic [7:0] ADDR_SETREG = 8'h10; // W1S (writing 1 sets bit, writing 0 has no effect)

  logic [31:0] ctrl_q;
  logic [31:0] status_q;
  logic [31:0] setreg_q;
  logic [2:0]  wait_cnt;
  logic        valid_addr;

  assign valid_addr = (paddr == ADDR_CTRL) || (paddr == ADDR_ID) || (paddr == ADDR_KICK) ||
                      (paddr == ADDR_STATUS) || (paddr == ADDR_SETREG);
  assign ctrl_reg_o = ctrl_q;

  // Wait state counter
  always_ff @(posedge pclk or negedge presetn) begin
    if (!presetn) begin
      wait_cnt <= 3'd0;
    end else if (psel && penable) begin
      if (wait_cnt < WAIT_CYCLES) wait_cnt <= wait_cnt + 3'd1;
      else wait_cnt <= 3'd0;
    end else begin
      wait_cnt <= 3'd0;
    end
  end

  assign pready  = (psel && penable && (wait_cnt == WAIT_CYCLES));
  assign pslverr = pready && !valid_addr;

  logic access_fire;
  assign access_fire = psel && penable && pready;

  always_ff @(posedge pclk or negedge presetn) begin
    if (!presetn) begin
      ctrl_q        <= 32'h0000_00A5; // Reset value
      status_q      <= 32'h0000_0000;
      setreg_q      <= 32'h0000_0000;
      wo_kick_pulse <= 1'b0;
    end else begin
      wo_kick_pulse <= 1'b0;
      // HW event sets bit 0 of status_q (HW/SW collision: simultaneous HW pulse & SW W1C preserves HW set)
      if (hw_irq_pulse) status_q[0] <= 1'b1;

      if (access_fire && pwrite && valid_addr) begin
        case (paddr)
          ADDR_CTRL: begin
            if (pstrb[0]) ctrl_q[7:0]   <= pwdata[7:0];
            if (pstrb[1]) ctrl_q[15:8]  <= pwdata[15:8];
            // Bits [31:16] are reserved and always read 0
            ctrl_q[31:16] <= 16'h0000;
          end
          ADDR_KICK: begin
            if (pstrb[0] && pwdata[0]) wo_kick_pulse <= 1'b1;
          end
          ADDR_STATUS: begin
            // W1C: clear written 1-bits unless simultaneously pulsed by hardware
            if (pstrb[0]) begin
              status_q[7:0] <= (status_q[7:0] & ~pwdata[7:0]) | (hw_irq_pulse ? 8'h01 : 8'h00);
            end
          end
          ADDR_SETREG: begin
            if (pstrb[0]) setreg_q[7:0] <= setreg_q[7:0] | pwdata[7:0];
          end
          default: ;
        endcase
      end
    end
  end

  always_comb begin
    prdata = 32'h0000_0000;
    if (psel && !pwrite && valid_addr) begin
      case (paddr)
        ADDR_CTRL:   prdata = {16'h0000, ctrl_q[15:0]};
        ADDR_ID:     prdata = 32'h534F_4302;
        ADDR_KICK:   prdata = 32'h0000_0000; // WO always reads 0
        ADDR_STATUS: prdata = status_q;
        ADDR_SETREG: prdata = setreg_q;
        default:     prdata = 32'h0000_0000;
      endcase
    end
  end
endmodule
