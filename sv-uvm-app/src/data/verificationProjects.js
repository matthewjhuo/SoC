// M4-06 Unified Catalog of 6 Industry-Oriented Verification Projects + M4-06C Coverage Taxonomy
export const COVERAGE_TAXONOMY_CATEGORIES = Object.freeze([
  { id: 'requirement', label: 'Requirement Coverage', icarusSupported: true },
  { id: 'scenario', label: 'Scenario Coverage', icarusSupported: true },
  { id: 'boundary', label: 'Boundary Coverage', icarusSupported: true },
  { id: 'checker', label: 'Checker Execution Coverage', icarusSupported: true },
  { id: 'mutation', label: 'Mutation Detection Coverage', icarusSupported: true },
  { id: 'functional-ieee', label: 'IEEE Functional Coverage (covergroup)', icarusSupported: false },
  { id: 'code-coverage', label: 'Code Coverage (Line/Toggle/FSM)', icarusSupported: false },
]);

export function buildProjectCoverageReport(observed = {}, simulator = 'icarus') {
  const isIcarus = simulator === 'icarus';
  return {
    requirement: observed.requirement != null ? { score: observed.requirement, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' },
    scenario: observed.scenario != null ? { score: observed.scenario, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' },
    boundary: observed.boundary != null ? { score: observed.boundary, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' },
    checker: observed.checker != null ? { score: observed.checker, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' },
    mutation: observed.mutation != null ? { score: observed.mutation, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' },
    // M4-06C RED LINE: Icarus does not support IEEE covergroup; NEVER present scenario/event counts as IEEE Functional Coverage!
    functionalIeee: isIcarus
      ? { score: null, status: 'NOT_ASSESSED', reason: 'Icarus Verilog does not support IEEE 1800 covergroup; use commercial SV simulator for IEEE Functional Coverage.' }
      : (observed.functionalIeee != null ? { score: observed.functionalIeee, status: 'ASSESSED' } : { score: null, status: 'NOT_ASSESSED' }),
    codeCoverage: observed.codeCoverage != null
      ? { score: observed.codeCoverage, status: 'ASSESSED' }
      : { score: null, status: 'NOT_ASSESSED', reason: 'Requires Verilator --coverage or commercial EDA coverage database.' },
  };
}

export const VERIFICATION_PROJECTS = Object.freeze([
  {
    id: 'sync-fifo-v1',
    num: 1,
    name: 'Synchronous FIFO',
    titleZh: '同步 FIFO 完整驗證專案',
    rtlPath: 'sv-uvm-app/src/data/fifoPlaygroundProject.js',
    mutantsCount: 12,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['rtl-design', 'systemverilog', 'assertion-based-verification', 'scoreboard-ref-model', 'debugging', 'regression-closure'],
    keyFeatures: ['Parameterized WIDTH/DEPTH', 'Full/Empty/Count', 'Overflow/Underflow Protection', 'Simultaneous R/W', 'Pointer Wrap-around', 'Reset During Traffic'],
  },
  {
    id: 'apb-regbank-v1',
    num: 2,
    name: 'APB Register Bank',
    titleZh: 'APB4 暫存器群組與權限驗證專案',
    rtlPath: 'projects/apb_regbank/dut.sv',
    tbPath: 'projects/apb_regbank/tb_ref.sv',
    mutantsCount: 5,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['amba-protocol', 'register-verification', 'scoreboard-ref-model', 'rtl-design', 'debugging'],
    keyFeatures: ['Setup/Access Phases', 'PREADY Wait States', 'PSLVERR Invalid Address', 'RW/RO/WO/W1C/W1S', 'PSTRB Byte Enables', 'Reserved-Zero', 'HW/SW Collision'],
  },
  {
    id: 'uart-ctrl-v1',
    num: 3,
    name: 'UART Controller',
    titleZh: 'UART 串列控制器驗證專案',
    rtlPath: 'projects/uart_ctrl/dut.sv',
    tbPath: 'projects/uart_ctrl/tb_ref.sv',
    mutantsCount: 5,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['rtl-design', 'systemverilog', 'scoreboard-ref-model', 'debugging', 'regression-closure'],
    keyFeatures: ['TX/RX Full Loopback', 'Configurable Baud Divider', 'Even/Odd Parity + Injection', 'Framing Error', 'RX Overflow', 'Back-to-back Frames', 'Reset Recovery'],
  },
  {
    id: 'spi-ctrl-v1',
    num: 4,
    name: 'SPI Controller',
    titleZh: 'SPI 主控端全四模式驗證專案',
    rtlPath: 'projects/spi_ctrl/dut.sv',
    tbPath: 'projects/spi_ctrl/tb_ref.sv',
    mutantsCount: 5,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['rtl-design', 'systemverilog', 'scoreboard-ref-model', 'debugging', 'soc-integration'],
    keyFeatures: ['CPOL/CPHA Modes 0..3', 'MSB/LSB First', 'Clock Divider', 'Chip Select Control', 'Full Duplex', 'Done IRQ', 'Reset During Transfer'],
  },
  {
    id: 'axi4lite-slave-v1',
    num: 5,
    name: 'AXI4-Lite Slave',
    titleZh: 'AXI4-Lite 從端介面驗證專案（非 Full AXI4）',
    rtlPath: 'projects/axi4lite_slave/dut.sv',
    tbPath: 'projects/axi4lite_slave/tb_ref.sv',
    mutantsCount: 5,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['amba-protocol', 'rtl-design', 'assertion-based-verification', 'scoreboard-ref-model', 'debugging'],
    keyFeatures: ['Independent AW/W Channels (AW-before-W, W-before-AW, Simultaneous)', 'BREADY/RREADY Backpressure', 'WSTRB Byte Strobes', 'SLVERR Invalid Address', 'Explicitly AXI4-Lite (no Full AXI4 bursts/IDs)'],
  },
  {
    id: 'mini-soc-v1',
    num: 6,
    name: 'Mini SoC Integration',
    titleZh: '原創教學用 Mini SoC 系統整合驗證專案',
    rtlPath: 'projects/mini_soc/dut.sv',
    tbPath: 'projects/mini_soc/tb_ref.sv',
    mutantsCount: 5,
    seeds: [101, 202, 303],
    modes: ['demonstration', 'guided-lab', 'rtl-challenge', 'verification-challenge'],
    skills: ['soc-integration', 'amba-protocol', 'register-verification', 'scoreboard-ref-model', 'regression-closure', 'debugging'],
    keyFeatures: ['Host Bus + Address Decoder', 'SRAM + Control/Boot ID', 'Timer + Interrupt Controller (W1C)', 'Unmapped Error Response', 'Boot Sequence & Reset Recovery', '100% Original Educational RTL'],
  },
]);
