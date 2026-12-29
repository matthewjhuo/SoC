// Project 06: Original Educational Mini SoC Integration (M4-06)
// Subsystems: Address Decoder + SRAM (0x0000..0x003F) + Control/Status RegBank (0x0100..0x010F)
// + Timer (0x0200..0x020F) + Interrupt Controller (0x0300..0x030F) + Reset Recovery.
// 100% original educational RTL (zero third-party or proprietary IP).
`timescale 1ns/1ps
module mini_soc_top (
  input  logic        clk,
  input  logic        rst_n,
  // Host Bus Interface
  input  logic        req,
  input  logic        we,
  input  logic [11:0] addr,
  input  logic [31:0] wdata,
  output logic        ack,
  output logic [31:0] rdata,
  output logic        err,
  output logic        irq_out
);
  // 16 x 32-bit SRAM (0x000..0x03C)
  logic [31:0] sram [0:15];
  // Control/Scratch Register (0x100) + Boot ID RO (0x104)
  logic [31:0] sys_ctrl;
  // Timer: 0x200=CTRL(bit0=en), 0x204=RELOAD, 0x208=COUNT
  logic        tmr_en;
  logic [15:0] tmr_reload, tmr_cnt;
  // IRQ Controller: 0x300=MASK, 0x304=PENDING (W1C)
  logic [7:0]  irq_mask, irq_pend;

  assign irq_out = |(irq_mask & irq_pend);

  logic is_sram, is_sys, is_tmr, is_irq, is_valid;
  assign is_sram  = (addr[11:6] == 6'h00) && (addr[1:0] == 2'b00);
  assign is_sys   = (addr == 12'h100) || (addr == 12'h104);
  assign is_tmr   = (addr == 12'h200) || (addr == 12'h204) || (addr == 12'h208);
  assign is_irq   = (addr == 12'h300) || (addr == 12'h304);
  assign is_valid = is_sram || is_sys || is_tmr || is_irq;

  integer k;
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      for (k = 0; k < 16; k = k + 1) sram[k] <= 32'h0;
      sys_ctrl   <= 32'h0;
      tmr_en     <= 1'b0;
      tmr_reload <= 16'd8;
      tmr_cnt    <= 16'd0;
      irq_mask   <= 8'h00;
      irq_pend   <= 8'h00;
      ack        <= 1'b0;
      rdata      <= 32'h0;
      err        <= 1'b0;
    end else begin
      ack <= req;
      err <= req && !is_valid;

      // Timer tick & IRQ generation
      if (tmr_en) begin
        if (tmr_cnt >= tmr_reload) begin
          tmr_cnt     <= 16'd0;
          irq_pend[0] <= 1'b1;
        end else begin
          tmr_cnt <= tmr_cnt + 16'd1;
        end
      end

      if (req && is_valid) begin
        if (we) begin
          if (is_sram)          sram[addr[5:2]] <= wdata;
          else if (addr == 12'h100) sys_ctrl    <= wdata;
          else if (addr == 12'h200) tmr_en      <= wdata[0];
          else if (addr == 12'h204) tmr_reload  <= wdata[15:0];
          else if (addr == 12'h300) irq_mask    <= wdata[7:0];
          else if (addr == 12'h304) irq_pend    <= irq_pend & ~wdata[7:0]; // W1C
        end else begin
          if (is_sram)              rdata <= sram[addr[5:2]];
          else if (addr == 12'h100) rdata <= sys_ctrl;
          else if (addr == 12'h104) rdata <= 32'h534F_4306; // Boot ID
          else if (addr == 12'h200) rdata <= {31'd0, tmr_en};
          else if (addr == 12'h204) rdata <= {16'd0, tmr_reload};
          else if (addr == 12'h208) rdata <= {16'd0, tmr_cnt};
          else if (addr == 12'h300) rdata <= {24'd0, irq_mask};
          else if (addr == 12'h304) rdata <= {24'd0, irq_pend};
        end
      end else if (req && !is_valid) begin
        rdata <= 32'h0;
      end
    end
  end
endmodule
