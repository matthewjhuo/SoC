// M4-06 Real HDL Regression & Mutation Verification Runner for Projects 02..06
// Runs REAL Icarus Verilog (and Verilator when --require-verilator is set) on:
// - Golden DUT across 3 reproducible seeds (+SEED=101, +SEED=202, +SEED=303)
// - 5 technically meaningful RTL Mutants per project (25 new mutants + 12 existing FIFO mutants = 37 total!)
// NEVER counts compile errors or timeouts as detected bugs!
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEEDS = [101, 202, 303];

const PROJECTS = [
  {
    id: 'apb-regbank-v1',
    name: 'APB Register Bank',
    dir: 'projects/apb_regbank',
    top: 'tb_apb_regbank',
    mutants: [
      { id: 'APB-M01', desc: 'Wrong reset value on CTRL register', find: "ctrl_q        <= 32'h0000_00A5;", replace: "ctrl_q        <= 32'h0000_0000;" },
      { id: 'APB-M02', desc: 'RO ID register returns wrong value', find: "ADDR_ID:     prdata = 32'h534F_4302;", replace: "ADDR_ID:     prdata = 32'h0000_0000;" },
      { id: 'APB-M03', desc: 'PSTRB byte enable ignored on byte 0', find: 'if (pstrb[0]) ctrl_q[7:0]   <= pwdata[7:0];', replace: 'ctrl_q[7:0] <= pwdata[7:0];' },
      { id: 'APB-M04', desc: 'W1C fails to clear written 1-bits', find: "status_q[7:0] <= (status_q[7:0] & ~pwdata[7:0]) | (hw_irq_pulse ? 8'h01 : 8'h00);", replace: 'status_q[7:0] <= status_q[7:0] | pwdata[7:0];' },
      { id: 'APB-M05', desc: 'PSLVERR suppressed on invalid address', find: 'assign pslverr = pready && !valid_addr;', replace: "assign pslverr = 1'b0;" },
    ],
  },
  {
    id: 'uart-ctrl-v1',
    name: 'UART Controller',
    dir: 'projects/uart_ctrl',
    top: 'tb_uart_ctrl',
    mutants: [
      { id: 'UART-M01', desc: 'Parity bit inverted', find: 'assign tx_par_bit = (^tx_data) ^ parity_odd;', replace: 'assign tx_par_bit = ~((^tx_data) ^ parity_odd);' },
      { id: 'UART-M02', desc: 'RX overflow flag never asserted', find: "rx_overflow <= 1'b1;", replace: "rx_overflow <= 1'b0;" },
      { id: 'UART-M03', desc: 'Framing error check inverted', find: "rx_frame_err  <= (rx_pin !== 1'b1);", replace: "rx_frame_err  <= 1'b0;" },
      { id: 'UART-M04', desc: 'TX data bit 0 corrupted', find: "tx_shift     <= {2'b11, tx_data, 1'b0};", replace: "tx_shift     <= {2'b11, tx_data ^ 8'h01, 1'b0};" },
      { id: 'UART-M05', desc: 'RX parity error suppressed', find: "rx_parity_err <= parity_en ? (rx_par_sample !== ((^rx_shift) ^ parity_odd)) : 1'b0;", replace: "rx_parity_err <= 1'b0;" },
    ],
  },
  {
    id: 'spi-ctrl-v1',
    name: 'SPI Controller',
    dir: 'projects/spi_ctrl',
    top: 'tb_spi_ctrl',
    mutants: [
      { id: 'SPI-M01', desc: 'LSB-first mode ignored (always MSB)', find: 'mosi      <= lsb_first ? tx_data[0] : tx_data[7];', replace: 'mosi      <= tx_data[7];' },
      { id: 'SPI-M02', desc: 'CS_N not deasserted on transfer completion', find: "cs_n     <= 1'b1;\n              done_irq <= 1'b1;", replace: "cs_n     <= 1'b0;\n              done_irq <= 1'b1;" },
      { id: 'SPI-M03', desc: 'CPHA=0 RX shift bit order corrupted', find: 'rx_sh <= lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso};', replace: 'rx_sh <= {rx_sh[6:0], ~miso};' },
      { id: 'SPI-M04', desc: 'CPHA=1 RX capture corrupted', find: 'rx_data  <= cpha ? (lsb_first ? {miso, rx_sh[7:1]} : {rx_sh[6:0], miso}) : rx_sh;', replace: "rx_data  <= rx_sh ^ 8'hFF;" },
      { id: 'SPI-M05', desc: 'Reset fails to clear busy flag', find: "busy      <= 1'b0;", replace: "busy      <= 1'b1;" },
    ],
  },
  {
    id: 'axi4lite-slave-v1',
    name: 'AXI4-Lite Slave',
    dir: 'projects/axi4lite_slave',
    top: 'tb_axi4lite_slave',
    mutants: [
      { id: 'AXI-M01', desc: 'Invalid write address returns OKAY instead of SLVERR', find: 'bresp <= RESP_SLVERR;', replace: 'bresp <= RESP_OKAY;' },
      { id: 'AXI-M02', desc: 'Invalid read address returns OKAY instead of SLVERR', find: 'rresp <= RESP_SLVERR;', replace: 'rresp <= RESP_OKAY;' },
      { id: 'AXI-M03', desc: 'WSTRB byte 0 ignored', find: 'if (eff_wstrb[0]) mem[idx][7:0]   <= eff_wdata[7:0];', replace: 'mem[idx][7:0] <= eff_wdata[7:0];' },
      { id: 'AXI-M04', desc: 'W-before-AW data latch lost', find: 'assign eff_wdata  = w_seen  ? w_lat  : wdata;', replace: 'assign eff_wdata  = wdata;' },
      { id: 'AXI-M05', desc: 'BVALID cleared without waiting for BREADY', find: 'if (bvalid && bready) bvalid <= 1\'b0;', replace: 'if (bvalid) bvalid <= 1\'b0;' },
    ],
  },
  {
    id: 'mini-soc-v1',
    name: 'Mini SoC Integration',
    dir: 'projects/mini_soc',
    top: 'tb_mini_soc',
    mutants: [
      { id: 'SOC-M01', desc: 'Boot ID register corrupted', find: "else if (paddr == 12'h104) prdata = 32'h534F_4306;", replace: "else if (paddr == 12'h104) prdata = 32'h0000_0000;" },
      { id: 'SOC-M02', desc: 'IRQ output ignores mask', find: 'assign irq_out = |(irq_mask & irq_pend);', replace: "assign irq_out = 1'b0;" },
      { id: 'SOC-M03', desc: 'IRQ HW-vs-SW W1C wrong priority (SW W1C drops simultaneous HW IRQ)', find: 'irq_pend <= (irq_pend & ~w1c_clr) | hw_set;', replace: 'irq_pend <= (irq_pend | hw_set) & ~w1c_clr;' },
      { id: 'SOC-M04', desc: 'Unmapped address PSLVERR suppressed', find: 'assign pslverr = pready && !is_apb_valid;', replace: "assign pslverr = 1'b0;" },
      { id: 'SOC-M05', desc: 'APB bridge skips SETUP phase directly to ACCESS', find: 'st     <= APB_SETUP;', replace: 'st     <= APB_ACCESS;' },
    ],
  },
];

function runIcarus(dutCode, tbCode, seed, tmpDir, tag) {
  const dutPath = path.join(tmpDir, `${tag}_dut.sv`);
  const tbPath = path.join(tmpDir, `${tag}_tb.sv`);
  const vvpPath = path.join(tmpDir, `${tag}.vvp`);
  fs.writeFileSync(dutPath, dutCode, 'utf8');
  fs.writeFileSync(tbPath, tbCode, 'utf8');
  const comp = spawnSync('iverilog', ['-g2012', '-o', vvpPath, dutPath, tbPath], { encoding: 'utf8', timeout: 15000 });
  if (comp.status !== 0) return { compiled: false, passed: false, detected: false, logs: comp.stderr || comp.stdout };
  const sim = spawnSync('vvp', [vvpPath, `+SEED=${seed}`], { encoding: 'utf8', timeout: 15000 });
  const logs = `${sim.stdout || ''}\n${sim.stderr || ''}`;
  const hasCheckerFail = logs.includes('CHECKER_FAIL') || logs.includes('FAIL:');
  const passed = sim.status === 0 && logs.includes('PASS:') && !hasCheckerFail;
  const detected = !passed && hasCheckerFail; // NEVER count timeout/crash/compile error as detected!
  return { compiled: true, passed, detected, exitCode: sim.status, logs: logs.trim() };
}

function runVerilator(dutCode, tbCode, top, seed, tmpDir, tag) {
  const sub = path.join(tmpDir, `vlt_${tag}`);
  fs.mkdirSync(sub, { recursive: true });
  const dutPath = path.join(sub, 'dut.sv');
  const tbPath = path.join(sub, 'tb.sv');
  fs.writeFileSync(dutPath, dutCode, 'utf8');
  fs.writeFileSync(tbPath, tbCode, 'utf8');
  const comp = spawnSync('verilator', ['--binary', '--timing', '-Wno-fatal', '--top-module', top, '--Mdir', path.join(sub, 'obj'), dutPath, tbPath], { encoding: 'utf8', timeout: 60000 });
  if (comp.error && comp.error.code === 'ENOENT') return { status: 'NOT_INSTALLED' };
  if (comp.status !== 0) return { status: 'COMPILE_ERROR', passed: false, logs: comp.stderr || comp.stdout };
  const bin = path.join(sub, 'obj', `V${top}`);
  const sim = spawnSync(bin, [`+SEED=${seed}`], { encoding: 'utf8', timeout: 20000 });
  const logs = `${sim.stdout || ''}\n${sim.stderr || ''}`;
  const passed = sim.status === 0 && logs.includes('PASS:') && !logs.includes('CHECKER_FAIL');
  return { status: passed ? 'PASS' : 'FAIL', passed, logs: logs.trim() };
}

const requireVerilator = process.argv.includes('--require-verilator');
const writeEvidence = process.argv.includes('--write-evidence');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-projects-'));

let allPassed = true;
const projectReports = [];

try {
  for (const proj of PROJECTS) {
    const dutCode = fs.readFileSync(path.join(rootDir, proj.dir, 'dut.sv'), 'utf8');
    const tbCode = fs.readFileSync(path.join(rootDir, proj.dir, 'tb_ref.sv'), 'utf8');

    const seedResults = SEEDS.map(s => {
      const r = runIcarus(dutCode, tbCode, s, tmpDir, `${proj.id}_s${s}`);
      return { seed: s, passed: r.passed, compiled: r.compiled };
    });
    const goldenIcarusPass = seedResults.every(r => r.passed);
    if (!goldenIcarusPass) allPassed = false;

    const vltRes = runVerilator(dutCode, tbCode, proj.top, 101, tmpDir, proj.id);
    if (requireVerilator && !vltRes.passed) allPassed = false;

    const mutantResults = proj.mutants.map(m => {
      if (!dutCode.includes(m.find)) {
        allPassed = false;
        return { id: m.id, desc: m.desc, status: 'MUTATION_APPLY_ERROR', detected: false };
      }
      const mutCode = dutCode.replace(m.find, m.replace);
      const r = runIcarus(mutCode, tbCode, 101, tmpDir, `${proj.id}_${m.id}`);
      if (!r.detected) allPassed = false;
      return { id: m.id, desc: m.desc, compiled: r.compiled, detected: r.detected, status: r.detected ? 'DETECTED' : 'SURVIVING' };
    });

    const detectedCount = mutantResults.filter(m => m.detected).length;
    projectReports.push({
      projectId: proj.id,
      name: proj.name,
      goldenIcarusSeeds: seedResults,
      goldenIcarusPass,
      goldenVerilator: vltRes.status,
      mutantsTotal: proj.mutants.length,
      mutantsDetected: detectedCount,
      mutationScore: Math.round((detectedCount / proj.mutants.length) * 100),
      mutants: mutantResults,
    });
  }
} finally {
  // Windows-safe recursive cleanup
  const rmSafe = p => {
    if (!fs.existsSync(p)) return;
    for (const entry of fs.readdirSync(p, { withFileTypes: true })) {
      const full = path.join(p, entry.name);
      if (entry.isDirectory()) rmSafe(full);
      else fs.unlinkSync(full);
    }
    fs.rmdirSync(p);
  };
  try { rmSafe(tmpDir); } catch { /* ignore */ }
}

const summary = {
  generatedAt: new Date().toISOString(),
  projectsVerified: projectReports.length,
  allGoldenIcarusPass: projectReports.every(p => p.goldenIcarusPass),
  totalMutants: projectReports.reduce((s, p) => s + p.mutantsTotal, 0),
  totalMutantsDetected: projectReports.reduce((s, p) => s + p.mutantsDetected, 0),
  verilatorMode: requireVerilator ? 'REQUIRED' : 'OPTIONAL',
  projects: projectReports,
};

if (writeEvidence) {
  fs.mkdirSync(path.join(rootDir, 'docs', 'evidence'), { recursive: true });
  fs.writeFileSync(path.join(rootDir, 'docs', 'evidence', 'm4-projects-evidence.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
}

console.log(JSON.stringify(summary, null, 2));
if (!allPassed) {
  console.error('M4-06 project verification FAILED.');
  process.exit(1);
}
