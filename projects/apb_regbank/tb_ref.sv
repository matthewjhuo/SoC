// Project 02: Reference Testbench & Independent Scoreboard for APB Register Bank
`timescale 1ns/1ps
module tb_apb_regbank;
  logic        pclk = 0, presetn = 0;
  logic        psel = 0, penable = 0, pwrite = 0;
  logic [7:0]  paddr = 0;
  logic [31:0] pwdata = 0, prdata, ctrl_reg_o;
  logic [3:0]  pstrb = 4'hF;
  logic        hw_irq_pulse = 0, pready, pslverr, wo_kick_pulse;

  apb_regbank #(.WAIT_CYCLES(1)) dut (
    .pclk(pclk), .presetn(presetn), .psel(psel), .penable(penable),
    .pwrite(pwrite), .paddr(paddr), .pwdata(pwdata), .pstrb(pstrb),
    .hw_irq_pulse(hw_irq_pulse), .prdata(prdata), .pready(pready),
    .pslverr(pslverr), .wo_kick_pulse(wo_kick_pulse), .ctrl_reg_o(ctrl_reg_o)
  );
  always #5 pclk = ~pclk;

  int err_cnt = 0;
  int checks = 0;
  int seed = 101;

  task automatic check_eq(string tag, logic [31:0] got, logic [31:0] exp);
    checks++;
    if (got !== exp) begin
      $display("CHECKER_FAIL [%s]: got=0x%08h exp=0x%08h", tag, got, exp);
      err_cnt++;
    end
  endtask

  task automatic apb_write(input logic [7:0] addr, input logic [31:0] data, input logic [3:0] strb, output logic err);
    @(negedge pclk);
    psel = 1; penable = 0; pwrite = 1; paddr = addr; pwdata = data; pstrb = strb;
    @(posedge pclk); // Setup
    @(negedge pclk);
    penable = 1;
    do @(posedge pclk); while (!pready);
    err = pslverr;
    @(negedge pclk);
    psel = 0; penable = 0; pwrite = 0;
  endtask

  task automatic apb_read(input logic [7:0] addr, output logic [31:0] data, output logic err);
    @(negedge pclk);
    psel = 1; penable = 0; pwrite = 0; paddr = addr; pstrb = 4'h0;
    @(posedge pclk);
    @(negedge pclk);
    penable = 1;
    do @(posedge pclk); while (!pready);
    data = prdata;
    err = pslverr;
    @(negedge pclk);
    psel = 0; penable = 0;
  endtask

  logic [31:0] rdata, ref_ctrl;
  logic slverr;
  int i;

  initial begin
    if (!$value$plusargs("SEED=%d", seed)) seed = 101;
    presetn = 0; repeat (3) @(posedge pclk); presetn = 1;

    // 1. Reset value & RO ID check
    apb_read(8'h00, rdata, slverr); check_eq("reset_ctrl", rdata, 32'h0000_00A5); check_eq("reset_err", slverr, 0);
    apb_read(8'h04, rdata, slverr); check_eq("ro_id", rdata, 32'h534F_4302);

    // 2. RO write protection
    apb_write(8'h04, 32'hDEAD_BEEF, 4'hF, slverr);
    apb_read(8'h04, rdata, slverr); check_eq("ro_protect", rdata, 32'h534F_4302);

    // 3. Reserved bits [31:16] & Byte-enable PSTRB
    apb_write(8'h00, 32'hFFFF_1234, 4'b1111, slverr);
    apb_read(8'h00, rdata, slverr); check_eq("rsvd_zero", rdata, 32'h0000_1234);
    apb_write(8'h00, 32'h0000_ABCD, 4'b0001, slverr);
    apb_read(8'h00, rdata, slverr); check_eq("pstrb_low_byte", rdata, 32'h0000_12CD);
    apb_write(8'h00, 32'h0000_5600, 4'b0010, slverr);
    apb_read(8'h00, rdata, slverr); check_eq("pstrb_high_byte", rdata, 32'h0000_56CD);

    // 4. WO register reads 0
    apb_write(8'h08, 32'h0000_0001, 4'hF, slverr);
    apb_read(8'h08, rdata, slverr); check_eq("wo_read_zero", rdata, 32'h0);

    // 5. W1C normal & HW-SW collision
    @(negedge pclk); hw_irq_pulse = 1; @(posedge pclk); @(negedge pclk); hw_irq_pulse = 0;
    apb_read(8'h0C, rdata, slverr); check_eq("w1c_hw_set", rdata, 32'h1);
    apb_write(8'h0C, 32'h0, 4'hF, slverr);
    apb_read(8'h0C, rdata, slverr); check_eq("w1c_write0_keeps", rdata, 32'h1);
    apb_write(8'h0C, 32'h1, 4'hF, slverr);
    apb_read(8'h0C, rdata, slverr); check_eq("w1c_write1_clears", rdata, 32'h0);

    // 6. W1S behavior
    apb_write(8'h10, 32'h0000_0005, 4'hF, slverr);
    apb_write(8'h10, 32'h0000_0002, 4'hF, slverr);
    apb_read(8'h10, rdata, slverr); check_eq("w1s_or_accum", rdata, 32'h7);

    // 7. Invalid address PSLVERR
    apb_write(8'hFC, 32'h1234, 4'hF, slverr); check_eq("invalid_wr_err", slverr, 1);
    apb_read(8'hFC, rdata, slverr); check_eq("invalid_rd_err", slverr, 1);

    // 8. Randomized RW + PSTRB scoreboard loop (seed-driven)
    ref_ctrl = 32'h0000_56CD;
    for (i = 0; i < 12; i++) begin
      logic [31:0] wv;
      logic [3:0] st;
      wv = $random(seed);
      st = wv[3:0];
      apb_write(8'h00, wv, st, slverr);
      if (st[0]) ref_ctrl[7:0]  = wv[7:0];
      if (st[1]) ref_ctrl[15:8] = wv[15:8];
      apb_read(8'h00, rdata, slverr);
      check_eq("rand_ctrl", rdata, ref_ctrl);
    end

    if (err_cnt == 0) $display("PASS: apb_regbank verified (%0d checks, seed=%0d)", checks, seed);
    else $fatal(1, "FAIL: apb_regbank errors=%0d", err_cnt);
    $finish;
  end
endmodule
