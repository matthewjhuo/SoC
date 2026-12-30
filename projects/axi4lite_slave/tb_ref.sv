// Project 05: Reference Testbench for AXI4-Lite Slave (AW-before-W, W-before-AW, Simultaneous, Backpressure, SLVERR)
`timescale 1ns/1ps
module tb_axi4lite_slave;
  logic        aclk = 0, aresetn = 0;
  logic        awvalid = 0, awready, wvalid = 0, wready, bvalid, bready = 1;
  logic        arvalid = 0, arready, rvalid, rready = 1;
  logic [7:0]  awaddr = 0, araddr = 0;
  logic [31:0] wdata = 0, rdata;
  logic [3:0]  wstrb = 4'hF;
  logic [1:0]  bresp, rresp;

  axi4lite_slave dut (
    .aclk(aclk), .aresetn(aresetn),
    .awvalid(awvalid), .awready(awready), .awaddr(awaddr),
    .wvalid(wvalid), .wready(wready), .wdata(wdata), .wstrb(wstrb),
    .bvalid(bvalid), .bready(bready), .bresp(bresp),
    .arvalid(arvalid), .arready(arready), .araddr(araddr),
    .rvalid(rvalid), .rready(rready), .rdata(rdata), .rresp(rresp)
  );
  always #5 aclk = ~aclk;

  int err_cnt = 0, checks = 0, seed = 101, i;

  task automatic check_eq(string tag, logic [31:0] got, logic [31:0] exp);
    checks++;
    if (got !== exp) begin
      $display("CHECKER_FAIL [%s]: got=0x%08h exp=0x%08h", tag, got, exp);
      err_cnt++;
    end
  endtask

  task automatic axi_write(input logic [7:0] addr, input logic [31:0] data, input logic [3:0] strb, input int order_mode, output logic [1:0] resp);
    // order_mode: 0=simultaneous, 1=AW-before-W, 2=W-before-AW
    @(negedge aclk);
    if (order_mode == 0) begin
      awvalid = 1; awaddr = addr; wvalid = 1; wdata = data; wstrb = strb;
      @(posedge aclk); @(negedge aclk); awvalid = 0; wvalid = 0;
    end else if (order_mode == 1) begin
      awvalid = 1; awaddr = addr; @(posedge aclk); @(negedge aclk); awvalid = 0;
      @(posedge aclk);
      @(negedge aclk); wvalid = 1; wdata = data; wstrb = strb; @(posedge aclk); @(negedge aclk); wvalid = 0;
    end else begin
      wvalid = 1; wdata = data; wstrb = strb; @(posedge aclk); @(negedge aclk); wvalid = 0; wdata = 32'h0;
      @(posedge aclk);
      @(negedge aclk); awvalid = 1; awaddr = addr; @(posedge aclk); @(negedge aclk); awvalid = 0;
    end
    while (!bvalid) @(posedge aclk);
    resp = bresp;
    @(posedge aclk);
  endtask

  task automatic axi_read(input logic [7:0] addr, output logic [31:0] data, output logic [1:0] resp);
    @(negedge aclk); arvalid = 1; araddr = addr; @(posedge aclk); @(negedge aclk); arvalid = 0;
    while (!rvalid) @(posedge aclk);
    data = rdata; resp = rresp;
    @(posedge aclk);
  endtask

  logic [31:0] rd;
  logic [1:0]  rp;

  initial begin
    if (!$value$plusargs("SEED=%d", seed)) seed = 101;
    aresetn = 0; repeat (3) @(posedge aclk); aresetn = 1;

    // 1. Simultaneous AW+W
    axi_write(8'h00, 32'h1122_3344, 4'hF, 0, rp); check_eq("sim_bresp", rp, 0);
    axi_read(8'h00, rd, rp); check_eq("sim_rd", rd, 32'h1122_3344); check_eq("sim_rresp", rp, 0);

    // 2. AW-before-W
    axi_write(8'h04, 32'hAABB_CCDD, 4'hF, 1, rp); check_eq("aw_first_b", rp, 0);
    axi_read(8'h04, rd, rp); check_eq("aw_first_rd", rd, 32'hAABB_CCDD);

    // 3. W-before-AW
    axi_write(8'h08, 32'h5566_7788, 4'hF, 2, rp); check_eq("w_first_b", rp, 0);
    axi_read(8'h08, rd, rp); check_eq("w_first_rd", rd, 32'h5566_7788);

    // 4. Byte strobes (WSTRB)
    axi_write(8'h00, 32'hFF00_EE00, 4'b1010, 0, rp);
    axi_read(8'h00, rd, rp); check_eq("wstrb_rd", rd, 32'hFF22_EE44);

    // 5. Backpressure on BREADY & RREADY
    bready = 0;
    @(negedge aclk); awvalid = 1; awaddr = 8'h0C; wvalid = 1; wdata = 32'hCAFE_0001; wstrb = 4'hF;
    @(posedge aclk); @(negedge aclk); awvalid = 0; wvalid = 0;
    repeat (2) @(posedge aclk);
    check_eq("bvalid_held", bvalid, 1);
    bready = 1; @(posedge aclk); @(negedge aclk);
    axi_read(8'h0C, rd, rp); check_eq("post_bp_rd", rd, 32'hCAFE_0001);

    // 6. Invalid address SLVERR
    axi_write(8'h40, 32'h9999, 4'hF, 0, rp); check_eq("inv_wr_slverr", rp, 2'b10);
    axi_read(8'h40, rd, rp); check_eq("inv_rd_slverr", rp, 2'b10);

    // 7. Randomized seed-driven read/write scoreboard
    for (i = 0; i < 8; i++) begin
      logic [31:0] v;
      logic [7:0]  a;
      v = $random(seed);
      a = {4'h0, i[1:0], 2'b00};
      axi_write(a, v, 4'hF, i % 3, rp); check_eq("rand_b", rp, 0);
      axi_read(a, rd, rp); check_eq("rand_r", rd, v);
    end

    if (err_cnt == 0) $display("PASS: axi4lite_slave verified (%0d checks, seed=%0d)", checks, seed);
    else $fatal(1, "FAIL: axi4lite_slave errors=%0d", err_cnt);
    $finish;
  end
endmodule
