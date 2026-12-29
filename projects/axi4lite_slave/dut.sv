// Project 05: Original AXI4-Lite Slave (Explicitly AXI4-Lite — NO bursts/IDs/out-of-order of Full AXI4)
// Supports independent AW/W channels (AW-before-W, W-before-AW, simultaneous AW+W), B response,
// AR/R channels, VALID/READY backpressure, WSTRB byte strobes, invalid address SLVERR, reset.
`timescale 1ns/1ps
module axi4lite_slave (
  input  logic        aclk,
  input  logic        aresetn,
  // Write Address Channel
  input  logic        awvalid,
  output logic        awready,
  input  logic [7:0]  awaddr,
  // Write Data Channel
  input  logic        wvalid,
  output logic        wready,
  input  logic [31:0] wdata,
  input  logic [3:0]  wstrb,
  // Write Response Channel
  output logic        bvalid,
  input  logic        bready,
  output logic [1:0]  bresp,
  // Read Address Channel
  input  logic        arvalid,
  output logic        arready,
  input  logic [7:0]  araddr,
  // Read Data Channel
  output logic        rvalid,
  input  logic        rready,
  output logic [31:0] rdata,
  output logic [1:0]  rresp
);
  localparam logic [1:0] RESP_OKAY   = 2'b00;
  localparam logic [1:0] RESP_SLVERR = 2'b10;

  logic [31:0] mem [0:3]; // 4 x 32-bit registers at 0x00, 0x04, 0x08, 0x0C
  logic        aw_seen, w_seen;
  logic [7:0]  aw_lat;
  logic [31:0] w_lat;
  logic [3:0]  wstrb_lat;

  assign awready = !aw_seen && !bvalid;
  assign wready  = !w_seen  && !bvalid;
  assign arready = !rvalid;

  logic aw_fire, w_fire, do_write;
  logic [7:0]  eff_awaddr;
  logic [31:0] eff_wdata;
  logic [3:0]  eff_wstrb;

  assign aw_fire    = awvalid && awready;
  assign w_fire     = wvalid  && wready;
  assign eff_awaddr = aw_seen ? aw_lat : awaddr;
  assign eff_wdata  = w_seen  ? w_lat  : wdata;
  assign eff_wstrb  = w_seen  ? wstrb_lat : wstrb;
  assign do_write   = (aw_seen || aw_fire) && (w_seen || w_fire) && !bvalid;

  always_ff @(posedge aclk or negedge aresetn) begin
    if (!aresetn) begin
      mem[0] <= 32'h0; mem[1] <= 32'h0; mem[2] <= 32'h0; mem[3] <= 32'h0;
      aw_seen <= 1'b0; w_seen <= 1'b0;
      aw_lat <= 8'd0; w_lat <= 32'd0; wstrb_lat <= 4'd0;
      bvalid <= 1'b0; bresp <= RESP_OKAY;
      rvalid <= 1'b0; rdata <= 32'd0; rresp <= RESP_OKAY;
    end else begin
      if (bvalid && bready) bvalid <= 1'b0;
      if (rvalid && rready) rvalid <= 1'b0;

      if (do_write) begin
        aw_seen <= 1'b0;
        w_seen  <= 1'b0;
        bvalid  <= 1'b1;
        if ((eff_awaddr[7:4] == 4'h0) && (eff_awaddr[1:0] == 2'b00)) begin
          logic [1:0] idx;
          idx = eff_awaddr[3:2];
          if (eff_wstrb[0]) mem[idx][7:0]   <= eff_wdata[7:0];
          if (eff_wstrb[1]) mem[idx][15:8]  <= eff_wdata[15:8];
          if (eff_wstrb[2]) mem[idx][23:16] <= eff_wdata[23:16];
          if (eff_wstrb[3]) mem[idx][31:24] <= eff_wdata[31:24];
          bresp <= RESP_OKAY;
        end else begin
          bresp <= RESP_SLVERR;
        end
      end else begin
        if (aw_fire) begin aw_seen <= 1'b1; aw_lat <= awaddr; end
        if (w_fire)  begin w_seen  <= 1'b1; w_lat  <= wdata; wstrb_lat <= wstrb; end
      end

      if (arvalid && arready) begin
        rvalid <= 1'b1;
        if ((araddr[7:4] == 4'h0) && (araddr[1:0] == 2'b00)) begin
          rdata <= mem[araddr[3:2]];
          rresp <= RESP_OKAY;
        end else begin
          rdata <= 32'h0000_0000;
          rresp <= RESP_SLVERR;
        end
      end
    end
  end
endmodule
