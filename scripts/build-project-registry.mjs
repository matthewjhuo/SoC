// Generates sv-uvm-app/src/data/playgroundProjectRegistry.js from projects/*/dut.sv & tb_ref.sv
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = rel => fs.readFileSync(path.join(rootDir, rel), 'utf8').replace(/\r\n/g, '\n');

const extraSpecs = [
  {
    id: 'apb-regbank-v1',
    title: 'APB4 Register Bank Verification Project',
    titleZh: 'APB4 暫存器群組驗證專案',
    rtlFile: 'apb_regbank.sv',
    tbFile: 'tb_apb_regbank.sv',
    topModule: 'tb_apb_regbank',
    dutPath: 'projects/apb_regbank/dut.sv',
    tbPath: 'projects/apb_regbank/tb_ref.sv',
    specSummary: [
      'APB4 Setup/Access 兩階段握手與可設定 PREADY Wait States',
      '位址空間：0x00 CTRL (RW+PSTRB, [31:16] Reserved-0), 0x04 ID (RO=0x534F4302), 0x08 KICK (WO), 0x0C STATUS (W1C+HW碰撞), 0x10 SETREG (W1S)',
      '非法位址必須回傳 PSLVERR=1',
    ],
    requiredScenarios: ['reset_ctrl', 'ro_protect', 'rsvd_zero', 'pstrb_low_byte', 'wo_read_zero', 'w1c_write1_clears', 'w1s_or_accum', 'invalid_wr_err'],
    mutants: [
      { mutationId: 'APB-M01', title: 'Wrong CTRL Reset Value', severity: 'HIGH', description: 'CTRL reset value 0x0 instead of 0xA5', find: "ctrl_q        <= 32'h0000_00A5;", replace: "ctrl_q        <= 32'h0000_0000;" },
      { mutationId: 'APB-M02', title: 'Corrupted RO ID', severity: 'HIGH', description: 'RO ID returns 0x0 instead of 0x534F4302', find: "ADDR_ID:     prdata = 32'h534F_4302;", replace: "ADDR_ID:     prdata = 32'h0000_0000;" },
      { mutationId: 'APB-M03', title: 'PSTRB Byte0 Ignored', severity: 'HIGH', description: 'Byte 0 written even when pstrb[0]=0', find: 'if (pstrb[0]) ctrl_q[7:0]   <= pwdata[7:0];', replace: 'ctrl_q[7:0] <= pwdata[7:0];' },
      { mutationId: 'APB-M04', title: 'W1C Broken', severity: 'CRITICAL', description: 'Writing 1 to W1C sets instead of clearing', find: "status_q[7:0] <= (status_q[7:0] & ~pwdata[7:0]) | (hw_irq_pulse ? 8'h01 : 8'h00);", replace: 'status_q[7:0] <= status_q[7:0] | pwdata[7:0];' },
      { mutationId: 'APB-M05', title: 'PSLVERR Suppressed', severity: 'HIGH', description: 'Invalid address returns PSLVERR=0', find: 'assign pslverr = pready && !valid_addr;', replace: "assign pslverr = 1'b0;" },
    ],
  },
  {
    id: 'uart-ctrl-v1',
    title: 'UART Controller Verification Project',
    titleZh: 'UART 串列控制器驗證專案',
    rtlFile: 'uart_ctrl.sv',
    tbFile: 'tb_uart_ctrl.sv',
    topModule: 'tb_uart_ctrl',
    dutPath: 'projects/uart_ctrl/dut.sv',
    tbPath: 'projects/uart_ctrl/tb_ref.sv',
    specSummary: [
      '支援 TX/RX 全雙工、可調 BAUD_DIV、Start/Stop 位元與 Even/Odd Parity',
      '具備 Framing Error、Parity Error 注入偵測、RX Overflow 偵測與重置恢復',
    ],
    requiredScenarios: ['basic_a5', 'even_par', 'odd_par', 'neg_par_err', 'rand_frame', 'rx_ovf', 'frame_err', 'post_rst'],
    mutants: [
      { mutationId: 'UART-M01', title: 'Inverted TX Parity', severity: 'HIGH', description: 'TX parity bit inverted', find: 'assign tx_par_bit = (^tx_data) ^ parity_odd;', replace: 'assign tx_par_bit = ~((^tx_data) ^ parity_odd);' },
      { mutationId: 'UART-M02', title: 'RX Overflow Dropped', severity: 'HIGH', description: 'rx_overflow never asserted', find: "rx_overflow <= 1'b1;", replace: "rx_overflow <= 1'b0;" },
      { mutationId: 'UART-M03', title: 'Framing Error Suppressed', severity: 'HIGH', description: 'rx_frame_err stuck at 0', find: "rx_frame_err  <= (rx_pin !== 1'b1);", replace: "rx_frame_err  <= 1'b0;" },
      { mutationId: 'UART-M04', title: 'TX Data Bit0 Flip', severity: 'CRITICAL', description: 'TX LSB corrupted', find: "tx_shift     <= {2'b11, tx_data, 1'b0};", replace: "tx_shift     <= {2'b11, tx_data ^ 8'h01, 1'b0};" },
      { mutationId: 'UART-M05', title: 'RX Parity Error Suppressed', severity: 'HIGH', description: 'rx_parity_err stuck at 0', find: "rx_parity_err <= parity_en ? (rx_par_sample !== ((^rx_shift) ^ parity_odd)) : 1'b0;", replace: "rx_parity_err <= 1'b0;" },
    ],
  },
  {
    id: 'spi-ctrl-v1',
    title: 'SPI Controller Verification Project',
    titleZh: 'SPI 主控端驗證專案',
    rtlFile: 'spi_ctrl.sv',
    tbFile: 'tb_spi_ctrl.sv',
    topModule: 'tb_spi_ctrl',
    dutPath: 'projects/spi_ctrl/dut.sv',
    tbPath: 'projects/spi_ctrl/tb_ref.sv',
    specSummary: [
      '支援全部 4 組 SPI 模式（CPOL/CPHA 00, 01, 10, 11）、MSB/LSB First 與 Clock Divider',
      '全雙工傳輸、CS_N 控制、Done IRQ 與傳輸中重置恢復',
    ],
    requiredScenarios: ['msb_mode', 'lsb_mode', 'rand_spi', 'cs_deassert', 'rst_idle', 'post_rst_spi'],
    mutants: [
      { mutationId: 'SPI-M01', title: 'LSB-First Ignored', severity: 'HIGH', description: 'Always drives MSB first', find: 'mosi      <= lsb_first ? tx_data[0] : tx_data[7];', replace: 'mosi      <= tx_data[7];' },
      { mutationId: 'SPI-M02', title: 'CS_N Stuck Low', severity: 'HIGH', description: 'cs_n not deasserted on completion', find: "cs_n     <= 1'b1;\n              done_irq <= 1'b1;", replace: "cs_n     <= 1'b0;\n              done_irq <= 1'b1;" },
      { mutationId: 'SPI-M03', title: 'CPHA=0 RX Corrupt', severity: 'CRITICAL', description: 'RX shift inverts MISO', find: 'rx_sh <= lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso};', replace: 'rx_sh <= {rx_sh[6:0], ~miso};' },
      { mutationId: 'SPI-M04', title: 'CPHA=1 RX Corrupt', severity: 'CRITICAL', description: 'RX capture XORs 0xFF', find: 'rx_data  <= cpha ? (lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso}) : rx_sh;', replace: "rx_data  <= rx_sh ^ 8'hFF;" },
      { mutationId: 'SPI-M05', title: 'Reset Busy Stuck', severity: 'HIGH', description: 'busy stays 1 on reset', find: "busy      <= 1'b0;", replace: "busy      <= 1'b1;" },
    ],
  },
  {
    id: 'axi4lite-slave-v1',
    title: 'AXI4-Lite Slave Verification Project',
    titleZh: 'AXI4-Lite 從端驗證專案',
    rtlFile: 'axi4lite_slave.sv',
    tbFile: 'tb_axi4lite_slave.sv',
    topModule: 'tb_axi4lite_slave',
    dutPath: 'projects/axi4lite_slave/dut.sv',
    tbPath: 'projects/axi4lite_slave/tb_ref.sv',
    specSummary: [
      '獨立 AW/W 通道（AW-before-W、W-before-AW、Simultaneous AW+W）與 B/AR/R 握手',
      'VALID/READY 背壓、WSTRB Byte Enable、非法位址 SLVERR（明確區分於 Full AXI4）',
    ],
    requiredScenarios: ['sim_rd', 'aw_first_rd', 'w_first_rd', 'wstrb_rd', 'bvalid_held', 'inv_wr_slverr', 'inv_rd_slverr'],
    mutants: [
      { mutationId: 'AXI-M01', title: 'Write SLVERR Lost', severity: 'HIGH', description: 'Invalid write returns OKAY', find: 'bresp <= RESP_SLVERR;', replace: 'bresp <= RESP_OKAY;' },
      { mutationId: 'AXI-M02', title: 'Read SLVERR Lost', severity: 'HIGH', description: 'Invalid read returns OKAY', find: 'rresp <= RESP_SLVERR;', replace: 'rresp <= RESP_OKAY;' },
      { mutationId: 'AXI-M03', title: 'WSTRB Byte0 Ignored', severity: 'HIGH', description: 'Byte 0 always overwritten', find: 'if (eff_wstrb[0]) mem[idx][7:0]   <= eff_wdata[7:0];', replace: 'mem[idx][7:0] <= eff_wdata[7:0];' },
      { mutationId: 'AXI-M04', title: 'W-before-AW Latch Lost', severity: 'CRITICAL', description: 'Uses live wdata instead of latched w_lat', find: 'assign eff_wdata  = w_seen  ? w_lat  : wdata;', replace: 'assign eff_wdata  = wdata;' },
      { mutationId: 'AXI-M05', title: 'BVALID Drops Without BREADY', severity: 'CRITICAL', description: 'Clears bvalid ignoring bready backpressure', find: "if (bvalid && bready) bvalid <= 1'b0;", replace: "if (bvalid) bvalid <= 1'b0;" },
    ],
  },
  {
    id: 'mini-soc-v1',
    title: 'Mini SoC Integration Verification Project',
    titleZh: 'Mini SoC 系統整合驗證專案',
    rtlFile: 'mini_soc_top.sv',
    tbFile: 'tb_mini_soc.sv',
    topModule: 'tb_mini_soc',
    dutPath: 'projects/mini_soc/dut.sv',
    tbPath: 'projects/mini_soc/tb_ref.sv',
    specSummary: [
      '整合 Host BFM、soc_clk_rst_ctrl、soc_apb_bridge、Interconnect、SRAM、SysReg、Timer、IRQ、UART 與 SPI',
      '驗證開機序列、SRAM 隨機完整性、UART/SPI/Timer 中斷路由與 W1C 清除、非法位址錯誤與重置恢復',
    ],
    requiredScenarios: ['boot_id', 'sram_rd_ok', 'uart_rx', 'spi_rx', 'tmr_irq_asserted', 'unmapped_err', 'post_rst_ctrl'],
    mutants: [
      { mutationId: 'SOC-M01', title: 'Boot ID Corrupted', severity: 'HIGH', description: 'Boot ID returns 0', find: "else if (paddr == 12'h104) rdata <= 32'h534F_4306;", replace: "else if (paddr == 12'h104) rdata <= 32'h0000_0000;" },
      { mutationId: 'SOC-M02', title: 'IRQ Output Masked Out', severity: 'CRITICAL', description: 'irq_out stuck at 0', find: 'assign irq_out = |(irq_mask & irq_pend);', replace: "assign irq_out = 1'b0;" },
      { mutationId: 'SOC-M03', title: 'IRQ W1C Broken', severity: 'HIGH', description: 'Writing 1 to pending ORs instead of clearing', find: "else if (paddr == 12'h304) irq_pend        <= irq_pend & ~wdata[7:0];", replace: "else if (paddr == 12'h304) irq_pend        <= irq_pend | wdata[7:0];" },
      { mutationId: 'SOC-M04', title: 'Unmapped Err Suppressed', severity: 'HIGH', description: 'err stuck at 0', find: 'err <= req && !is_valid;', replace: "err <= 1'b0;" },
      { mutationId: 'SOC-M05', title: 'Reset SysCtrl Corrupted', severity: 'HIGH', description: 'sys_ctrl resets to 0xDEADBEEF', find: "sys_ctrl      <= 32'h0;", replace: "sys_ctrl      <= 32'hDEAD_BEEF;" },
    ],
  },
];

const built = extraSpecs.map(s => {
  const goldenRtl = load(s.dutPath);
  const referenceGraderTb = load(s.tbPath);
  const mutants = s.mutants.map(m => ({
    mutationId: m.mutationId,
    title: m.title,
    severity: m.severity,
    description: m.description,
    code: goldenRtl.replace(m.find, m.replace),
  }));
  return {
    id: s.id,
    title: s.title,
    titleZh: s.titleZh,
    rtlFilename: s.rtlFile,
    tbFilename: s.tbFile,
    topModule: s.topModule,
    specSummary: s.specSummary,
    requiredScenarios: s.requiredScenarios,
    coveragePlan: s.requiredScenarios.map((sc, i) => ({ id: `CP-${i + 1}`, scenario: sc, target: 'Verified via reference scoreboard & checker' })),
    goldenRtl,
    referenceGraderTb,
    mutants,
    defaultFiles: {
      [s.rtlFile]: goldenRtl,
      [s.tbFile]: referenceGraderTb,
    },
  };
});

const out = `// M4.1 P0-05 Unified 6-Project Playground Registry (FIFO + APB RegBank + UART + SPI + AXI4-Lite + Mini SoC)
// Auto-generated by scripts/build-project-registry.mjs from projects/*/dut.sv & tb_ref.sv.
import { FIFO_PLAYGROUND_PROJECT } from './fifoPlaygroundProject.js';
import { FIFO_MUTANTS } from './fifoMutants.js';

const EXTRA_PROJECTS = ${JSON.stringify(built, null, 2)};

export const PLAYGROUND_PROJECT_REGISTRY = Object.freeze([
  {
    ...FIFO_PLAYGROUND_PROJECT,
    rtlFilename: 'sync_fifo.sv',
    tbFilename: 'tb_sync_fifo.sv',
    mutants: FIFO_MUTANTS,
  },
  ...EXTRA_PROJECTS,
]);

export function getPlaygroundProjectById(projectId) {
  return PLAYGROUND_PROJECT_REGISTRY.find(p => p.id === projectId) || PLAYGROUND_PROJECT_REGISTRY[0];
}
`;

fs.writeFileSync(path.join(rootDir, 'sv-uvm-app', 'src', 'data', 'playgroundProjectRegistry.js'), out, 'utf8');
console.log(`Generated playgroundProjectRegistry.js with ${built.length + 1} projects.`);
