// M4.2 P0-08: Independent Final Assessment DUT — 2-Port Credit-Based Arbiter
// 100% original educational RTL (not duplicated from any chapter solution).
// Specification:
//   - Two requestors: req[0], req[1] with independent 4-bit credit counters (MAX_CREDIT = 4).
//   - Reset initializes credits to MAX_CREDIT (4) and gnt to 2'b00.
//   - Grant requires req[i] && (credit[i] > 0); priority rotates round-robin when both eligible.
//   - Grant consumes 1 credit from granted port; refill[i] adds 1 credit saturating at MAX_CREDIT.
//   - Simultaneous grant + refill on the same port keeps credit unchanged.
`timescale 1ns/1ps
module credit_arbiter #(
  parameter int MAX_CREDIT = 4
) (
  input  logic       clk,
  input  logic       rst_n,
  input  logic [1:0] req,
  input  logic [1:0] refill,
  output logic [1:0] gnt,
  output logic [3:0] credit0,
  output logic [3:0] credit1
);
  logic       rr_ptr;
  logic [1:0] elig;

  assign elig[0] = req[0] && (credit0 > 4'd0);
  assign elig[1] = req[1] && (credit1 > 4'd0);

  always_comb begin
    gnt = 2'b00;
    if (elig == 2'b11) begin
      gnt = rr_ptr ? 2'b10 : 2'b01;
    end else if (elig[0]) begin
      gnt = 2'b01;
    end else if (elig[1]) begin
      gnt = 2'b10;
    end
  end

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) begin
      credit0 <= MAX_CREDIT[3:0];
      credit1 <= MAX_CREDIT[3:0];
      rr_ptr  <= 1'b0;
    end else begin
      if (gnt[0]) rr_ptr <= 1'b1;
      else if (gnt[1]) rr_ptr <= 1'b0;

      // Port 0 credit update with saturation & simultaneous grant+refill handling
      if (gnt[0] && !refill[0]) begin
        credit0 <= credit0 - 4'd1;
      end else if (!gnt[0] && refill[0]) begin
        if (credit0 < MAX_CREDIT[3:0]) credit0 <= credit0 + 4'd1;
      end

      // Port 1 credit update with saturation & simultaneous grant+refill handling
      if (gnt[1] && !refill[1]) begin
        credit1 <= credit1 - 4'd1;
      end else if (!gnt[1] && refill[1]) begin
        if (credit1 < MAX_CREDIT[3:0]) credit1 <= credit1 + 4'd1;
      end
    end
  end
endmodule
