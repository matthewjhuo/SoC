const socEntry = (title, top, scenario, code) => ({
  title, top,
  content: `${scenario} 單檔包含待測邏輯與自檢驗。使用 Icarus Verilog：iverilog -g2012 -s ${top} -o lab.vvp lab.sv；再執行 vvp lab.vvp。預期印出 PASS。`,
  code: '`timescale 1ns/1ps\n' + code
});

export const socIndependentLabs = {
  'soc-ch1': socEntry('獨立主範例：Cortex-M 系統重置同步釋放', 'tb_soc_reset_release',
    '情境：外部低有效重置非同步拉低、同步於兩個時脈正緣釋放。',
    `module soc_reset_sync(input clk, input ext_rst_n, output reg rst_n);
  reg stage;
  always @(posedge clk or negedge ext_rst_n) begin
    if (!ext_rst_n) begin stage<=0; rst_n<=0; end
    else begin stage<=1; rst_n<=stage; end
  end
endmodule
module tb_soc_reset_release;
  reg clk=0, ext_rst_n=1;
  wire rst_n;
  always #5 clk=~clk;
  soc_reset_sync dut(clk,ext_rst_n,rst_n);
  initial begin
    #1; ext_rst_n=0;
    #1; if (rst_n!==0) $fatal(1,"Async reset assertion failed");
    #1; ext_rst_n=1;
    @(posedge clk); #1;
    if (rst_n!==0) $fatal(1,"Reset released after only one edge");
    @(posedge clk); #1;
    if (rst_n!==1) $fatal(1,"Reset not released after two edges");
    ext_rst_n=0; #1;
    if (rst_n!==0) $fatal(1,"Reset did not reassert asynchronously");
    $display("PASS: asynchronous assert and two-edge release"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch2': socEntry('獨立主範例：小端序 Byte-Lane SRAM', 'tb_soc_byte_lanes',
    '情境：完整寫入 32-bit word，再只更新第 1 個 byte lane，驗證其餘位元組不變。',
    `module lane_sram(input clk, input we, input [3:0] byte_en,
  input [31:0] wdata, output [31:0] rdata);
  reg [31:0] word0=0;
  genvar i;
  generate for(i=0;i<4;i=i+1) begin: lanes
    always @(posedge clk)
      if (we && byte_en[i]) word0[i*8+:8]<=wdata[i*8+:8];
  end endgenerate
  assign rdata=word0;
endmodule
module tb_soc_byte_lanes;
  reg clk=0,we=0;
  reg [3:0] byte_en=0;
  reg [31:0] wdata=0;
  wire [31:0] rdata;
  always #5 clk=~clk;
  lane_sram dut(clk,we,byte_en,wdata,rdata);
  initial begin
    @(negedge clk); we=1; byte_en=4'b1111; wdata=32'hAABBCCDD;
    @(posedge clk); #1;
    if (rdata!==32'hAABBCCDD) $fatal(1,"Full-word write failed");
    @(negedge clk); byte_en=4'b0010; wdata=32'h00005500;
    @(posedge clk); #1;
    if (rdata!==32'hAABB55DD) $fatal(1,"Byte-lane update corrupted other bytes");
    $display("PASS: little-endian byte-lane write mask"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch3': socEntry('獨立主範例：APB Setup／Access 協定', 'tb_soc_apb_transfer',
    '情境：APB slave 只在 Access phase 寫入暫存器；Setup phase 不可提前提交。',
    `module apb_word_slave(input clk, input psel,penable,pwrite,
  input [7:0] paddr, input [31:0] pwdata,
  output pready,pslverr, output [31:0] prdata);
  reg [31:0] value=0;
  wire access=psel && penable;
  assign pready=1'b1;
  assign pslverr=access && paddr!=8'h04;
  assign prdata=(access && !pwrite && paddr==8'h04)?value:32'b0;
  always @(posedge clk)
    if (access && pwrite && !pslverr) value<=pwdata;
endmodule
module tb_soc_apb_transfer;
  reg clk=0,psel=0,penable=0,pwrite=0;
  reg [7:0] paddr=0;
  reg [31:0] pwdata=0;
  wire pready,pslverr;
  wire [31:0] prdata;
  always #5 clk=~clk;
  apb_word_slave dut(clk,psel,penable,pwrite,paddr,pwdata,pready,pslverr,prdata);
  initial begin
    @(negedge clk); psel=1; penable=0; pwrite=1; paddr=8'h04; pwdata=32'h12345678;
    @(posedge clk); #1;
    if (dut.value!==0) $fatal(1,"Setup phase wrote early");
    @(negedge clk); penable=1;
    @(posedge clk); #1;
    if (dut.value!==32'h12345678 || !pready || pslverr)
      $fatal(1,"Access phase write failed");
    @(negedge clk); pwrite=0;
    #1; if (prdata!==32'h12345678) $fatal(1,"APB readback failed");
    paddr=8'h08; #1;
    if (!pslverr) $fatal(1,"Unmapped address did not signal error");
    $display("PASS: APB setup/access and address error"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch4': socEntry('獨立主範例：Boot 位址重映射與解碼', 'tb_soc_address_remap',
    '情境：0x0000_0000 視 remap 設定指向 Flash 或 SRAM；未映射位址走預設從屬器。',
    `module boot_decoder(input remap_sram, input [31:0] address,
  output reg [31:0] physical, output reg [1:0] target);
  always @* begin
    physical=address; target=2'd3;
    if (address<32'h00100000) begin
      physical=(remap_sram?32'h20000000:32'h08000000)|address;
      target=remap_sram?2'd1:2'd0;
    end else if (address>=32'h40000000 && address<32'h50000000)
      target=2'd2;
  end
endmodule
module tb_soc_address_remap;
  reg remap_sram=0;
  reg [31:0] address=32'hFFFFFFFF;
  wire [31:0] physical;
  wire [1:0] target;
  boot_decoder dut(remap_sram,address,physical,target);
  initial begin
    address=0; #1;
    if (physical!==32'h08000000 || target!==0) $fatal(1,"Flash boot decode failed");
    remap_sram=1; address=32'h00000020; #1;
    if (physical!==32'h20000020 || target!==1) $fatal(1,"SRAM remap failed");
    address=32'h40000004; #1;
    if (physical!==address || target!==2) $fatal(1,"Peripheral decode failed");
    address=32'h60000000; #1;
    if (target!==3) $fatal(1,"Default slave decode failed");
    $display("PASS: boot remap and default decode"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch5': socEntry('獨立主範例：CoreSight ROM Table 探索', 'tb_soc_debug_rom',
    '情境：從 debug ROM table 讀出兩筆元件偏移與終止項，驗證 walker 的位址還原。',
    `module debug_rom_table(input [1:0] index, output reg [31:0] entry);
  always @* case(index)
    2'd0: entry=32'h00001003;
    2'd1: entry=32'h00002003;
    default: entry=0;
  endcase
endmodule
module tb_soc_debug_rom;
  reg [1:0] index=3;
  wire [31:0] entry;
  reg [31:0] component_addr;
  integer count=0;
  debug_rom_table dut(index,entry);
  initial begin
    for(integer i=0;i<3;i=i+1) begin
      index=i; #1;
      if (i<2) begin
        if (!entry[0]) $fatal(1,"ROM entry not present");
        component_addr=32'hE00FF000 + (entry & 32'hFFFFF000);
        if (component_addr !== (i==0?32'hE0100000:32'hE0101000))
          $fatal(1,"Component address decode failed");
        count=count+1;
      end else if (entry!==0) $fatal(1,"Missing ROM table terminator");
    end
    if (count!=2) $fatal(1,"Incorrect component count");
    $display("PASS: CoreSight ROM table walk found two components"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch6': socEntry('獨立主範例：休眠電源握手', 'tb_soc_sleep_wake',
    '情境：控制器接到 sleep 請求後先 gate 時脈再切電；wake 時先上電再開時脈。',
    `module sleep_controller(input clk,rst_n,sleep_req,wake,
  output reg clock_enabled,power_enabled);
  reg [1:0] state;
  localparam ON=0,GATED=1,OFF=2,RESTORE=3;
  always @(posedge clk or negedge rst_n) begin
    if(!rst_n) begin state<=ON; clock_enabled<=1; power_enabled<=1; end
    else case(state)
      ON: if(sleep_req) begin clock_enabled<=0; state<=GATED; end
      GATED: begin power_enabled<=0; state<=OFF; end
      OFF: if(wake) begin power_enabled<=1; state<=RESTORE; end
      RESTORE: begin clock_enabled<=1; state<=ON; end
    endcase
  end
endmodule
module tb_soc_sleep_wake;
  reg clk=0,rst_n=1,sleep_req=0,wake=0;
  wire clock_enabled,power_enabled;
  always #5 clk=~clk;
  sleep_controller dut(clk,rst_n,sleep_req,wake,clock_enabled,power_enabled);
  initial begin
    #1; rst_n=0; #1; rst_n=1;
    @(negedge clk); sleep_req=1;
    @(posedge clk); #1;
    if(clock_enabled!==0 || power_enabled!==1) $fatal(1,"Clock not gated first");
    @(posedge clk); #1;
    if(power_enabled!==0) $fatal(1,"Power not removed");
    @(negedge clk); sleep_req=0; wake=1;
    @(posedge clk); #1;
    if(power_enabled!==1 || clock_enabled!==0) $fatal(1,"Power not restored first");
    @(posedge clk); #1;
    if(clock_enabled!==1) $fatal(1,"Clock not restored");
    $display("PASS: ordered sleep and wake handshake"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch7': socEntry('獨立主範例：AHB Default Slave 雙週期 ERROR', 'tb_soc_ahb_default',
    '情境：未映射有效傳輸進入預設從屬器，依序回傳一拍等待 ERROR 與一拍完成 ERROR。',
    `module ahb_default_slave(input clk,rst_n,hsel, input [1:0] htrans,
  output reg hreadyout,hresp);
  reg [1:0] state;
  localparam IDLE=0,ERR1=1,ERR2=2;
  always @(posedge clk or negedge rst_n) begin
    if(!rst_n) state<=IDLE;
    else case(state)
      IDLE: if(hsel && htrans[1]) state<=ERR1;
      ERR1: state<=ERR2;
      ERR2: state<=IDLE;
    endcase
  end
  always @* begin
    hreadyout=(state!=ERR1);
    hresp=(state==ERR1 || state==ERR2);
  end
endmodule
module tb_soc_ahb_default;
  reg clk=0,rst_n=1,hsel=0;
  reg [1:0] htrans=0;
  wire hreadyout,hresp;
  always #5 clk=~clk;
  ahb_default_slave dut(clk,rst_n,hsel,htrans,hreadyout,hresp);
  initial begin
    #1; rst_n=0; #1; rst_n=1;
    @(negedge clk); hsel=1; htrans=2'b10;
    @(posedge clk); #1;
    if(hreadyout!==0 || hresp!==1) $fatal(1,"First ERROR cycle incorrect");
    @(negedge clk); hsel=0;
    @(posedge clk); #1;
    if(hreadyout!==1 || hresp!==1) $fatal(1,"Second ERROR cycle incorrect");
    @(posedge clk); #1;
    if(hreadyout!==1 || hresp!==0) $fatal(1,"Default slave did not return to idle");
    $display("PASS: AHB two-cycle default error response"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch8': socEntry('獨立主範例：APB Timer W1C 中斷旗標', 'tb_soc_timer_w1c',
    '情境：timer 到達設定門檻後置位 IRQ；寫入 0 不清除，寫入 1 才清除。',
    `module timer_w1c(input clk,rst_n,enable, input clear_write,clear_bit,
  output reg irq);
  reg [2:0] count;
  always @(posedge clk or negedge rst_n) begin
    if(!rst_n) begin count<=0; irq<=0; end
    else begin
      if(enable && count<3) count<=count+1'b1;
      if(enable && count==2) irq<=1;
      if(clear_write && clear_bit) irq<=0;
    end
  end
endmodule
module tb_soc_timer_w1c;
  reg clk=0,rst_n=1,enable=0,clear_write=0,clear_bit=0;
  wire irq;
  always #5 clk=~clk;
  timer_w1c dut(clk,rst_n,enable,clear_write,clear_bit,irq);
  initial begin
    #1; rst_n=0; #1; rst_n=1; enable=1;
    repeat(3) @(posedge clk); #1;
    if(irq!==1) $fatal(1,"Timer did not raise interrupt");
    @(negedge clk); enable=0; clear_write=1; clear_bit=0;
    @(posedge clk); #1;
    if(irq!==1) $fatal(1,"W1C cleared on zero write");
    @(negedge clk); clear_bit=1;
    @(posedge clk); #1;
    if(irq!==0) $fatal(1,"W1C failed to clear on one write");
    $display("PASS: timer event and write-one-to-clear"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch9': socEntry('獨立主範例：開機向量表讀取', 'tb_soc_boot_vectors',
    '情境：模擬 ROM 的前兩個 32-bit 向量，確認 MSP 位於 SRAM 且 Reset_Handler 帶 Thumb 位元。',
    `module boot_vector_rom(input index, output reg [31:0] value);
  always @* case(index)
    1'b0: value=32'h20001000;
    1'b1: value=32'h00000101;
  endcase
endmodule
module tb_soc_boot_vectors;
  reg index=1;
  wire [31:0] value;
  reg [31:0] msp,reset_handler;
  boot_vector_rom dut(index,value);
  initial begin
    index=0; #1; msp=value;
    index=1; #1; reset_handler=value;
    if(msp[31:28]!==4'h2 || msp[2:0]!==0 || !reset_handler[0])
      $fatal(1,"Invalid Cortex-M boot vector");
    $display("PASS: boot MSP and Thumb reset vector"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch10': socEntry('獨立主範例：四通道 DMA Round-Robin 仲裁', 'tb_soc_dma_round_robin',
    '情境：四通道同時請求時，仲裁器依序授權 0、1、2、3，避免固定優先權飢餓。',
    `module dma_rr(input clk,rst_n, input [3:0] req, output reg [3:0] grant);
  integer pointer,idx,k;
  reg found;
  always @(posedge clk or negedge rst_n) begin
    if(!rst_n) begin pointer<=0; grant<=0; end
    else begin
      grant<=0; found=0;
      for(k=0;k<4;k=k+1) begin
        idx=(pointer+k)%4;
        if(!found && req[idx]) begin
          grant[idx]<=1; pointer<=((idx+1)%4); found=1;
        end
      end
    end
  end
endmodule
module tb_soc_dma_round_robin;
  reg clk=0,rst_n=1;
  reg [3:0] req=0;
  wire [3:0] grant;
  always #5 clk=~clk;
  dma_rr dut(clk,rst_n,req,grant);
  initial begin
    #1; rst_n=0; #1; rst_n=1; req=4'b1111;
    for(integer i=0;i<4;i=i+1) begin
      @(posedge clk); #1;
      if(grant !== (4'b0001<<i)) $fatal(1,"Round-robin order failed at %0d",i);
    end
    $display("PASS: four DMA channels granted without starvation"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`),
  'soc-ch11': socEntry('獨立主範例：Bootloader 向量表切換條件', 'tb_soc_vector_relocation',
    '情境：bootloader 只接受 128-byte 對齊 APP 基址、有效 SRAM MSP 與帶 Thumb bit 的 reset 向量。',
    `module vector_relocator(input clk,rst_n,commit,
  input [31:0] app_base,app_msp,app_reset,
  output reg [31:0] vtor, output reg accepted);
  wire valid=(app_base[6:0]==0) && (app_msp[31:28]==4'h2) && app_reset[0];
  always @(posedge clk or negedge rst_n) begin
    if(!rst_n) begin vtor<=0; accepted<=0; end
    else if(commit) begin
      accepted<=valid;
      if(valid) vtor<=app_base;
    end
  end
endmodule
module tb_soc_vector_relocation;
  reg clk=0,rst_n=1,commit=0;
  reg [31:0] app_base=0,app_msp=0,app_reset=0;
  wire [31:0] vtor;
  wire accepted;
  always #5 clk=~clk;
  vector_relocator dut(clk,rst_n,commit,app_base,app_msp,app_reset,vtor,accepted);
  initial begin
    #1; rst_n=0; #1; rst_n=1;
    @(negedge clk); commit=1; app_base=32'h08004004;
    app_msp=32'h20002000; app_reset=32'h08004101;
    @(posedge clk); #1;
    if(accepted || vtor!==0) $fatal(1,"Unaligned image was accepted");
    @(negedge clk); app_base=32'h08004000; app_reset=32'h08004100;
    @(posedge clk); #1;
    if(accepted || vtor!==0) $fatal(1,"Non-Thumb reset vector was accepted");
    @(negedge clk); app_reset=32'h08004101;
    @(posedge clk); #1;
    if(!accepted || vtor!==32'h08004000) $fatal(1,"Valid image was rejected");
    $display("PASS: bootloader vector relocation validation"); $finish;
  end
  initial begin #100; $fatal(1,"Watchdog expired"); end
endmodule`)
};
