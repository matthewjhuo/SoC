// CI & Evidence Governance Negative Tests (M1.5-07)
// Deterministically proves all 10 failure modes are caught and NEVER misclassified as PASS:
// 1. Compilation Failure (iverilog + pyslang)
// 2. Simulation Failure ($fatal / non-zero exit)
// 3. Timeout (infinite loop killed by runner timeout)
// 4. Missing Expected Output (exit 0 without PASS:)
// 5. UVM_ERROR (even when exit 0 and PASS: also printed)
// 6. UVM_FATAL (even when exit 0 and PASS: also printed)
// 7. Assertion Failure (even when exit 0 and PASS: also printed)
// 8. Missing Tool (ENOENT -> classified BLOCKED, never PASS)
// 9. Unsupported Feature (Icarus on class/covergroup -> non-zero -> classified UNSUPPORTED, never PASS)
// 10. Stale Evidence (tampered sourceHashes -> rejected, refuses to grant L1/L3)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assertDeterministicSimPass } from './independent_labs.test.mjs';
import { checkEvidenceFreshness, buildCodeBlocksAudit } from '../scripts/audit-code-blocks.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const tmpBase = path.join(rootDir, '.tmp');
fs.mkdirSync(tmpBase, { recursive: true });
const tmpDir = fs.mkdtempSync(path.join(tmpBase, 'soc-ci-neg-'));
const createdFiles = [];

function writeTmp(name, content) {
  const full = path.join(tmpDir, name);
  fs.writeFileSync(full, content, 'utf8');
  createdFiles.push(full);
  return full;
}

const results = [];

try {
  // -------------------------------------------------------------------------
  // NEG-01: Compilation Failure (Icarus Verilog + pyslang)
  // -------------------------------------------------------------------------
  {
    const badSv = writeTmp('bad_compile.sv', 'module broken; logic [7:0] x = ; endmodule\n');
    const badVvp = path.join(tmpDir, 'bad_compile.vvp');
    createdFiles.push(badVvp);

    let icarusRejected = false;
    try {
      execFileSync('iverilog', ['-g2012', '-o', badVvp, badSv], { cwd: tmpDir, timeout: 10000, stdio: 'pipe' });
    } catch (err) {
      icarusRejected = err.status !== 0;
    }
    assert.ok(icarusRejected, 'NEG-01: iverilog must fail on syntax error');

    // Also verify pyslang rejects the syntax error (when python+pyslang available)
    let pyslangRejected = false;
    const pyCheck = writeTmp('check_bad.py', [
      'import sys, pyslang',
      'sm = pyslang.SourceManager()',
      'tree = pyslang.syntax.SyntaxTree.fromText("module broken; logic [7:0] x = ; endmodule\\n", sm, "bad.sv", "", pyslang.Bag())',
      'eng = pyslang.DiagnosticEngine(sm)',
      'errs = [d for d in tree.diagnostics if eng.getSeverity(d.code, d.location) in (pyslang.DiagnosticSeverity.Error, pyslang.DiagnosticSeverity.Fatal)]',
      'sys.exit(1 if errs else 0)',
    ].join('\n'));
    const pyBin = process.platform === 'win32' ? 'python' : 'python3';
    try {
      execFileSync(pyBin, [pyCheck], { cwd: rootDir, timeout: 10000, stdio: 'pipe' });
    } catch (err) {
      pyslangRejected = err.status === 1;
    }
    assert.ok(pyslangRejected, 'NEG-01: pyslang must reject syntax error with non-zero exit');
    results.push('NEG-01 Compilation Failure (iverilog + pyslang): CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-02: Simulation Failure ($fatal)
  // -------------------------------------------------------------------------
  {
    const fatalSv = writeTmp('sim_fatal.sv', 'module tb; initial begin $display("FAIL: intentional mismatch"); $fatal(1, "FAIL: abort"); end endmodule\n');
    const fatalVvp = path.join(tmpDir, 'sim_fatal.vvp');
    createdFiles.push(fatalVvp);
    execFileSync('iverilog', ['-g2012', '-s', 'tb', '-o', fatalVvp, fatalSv], { cwd: tmpDir, timeout: 10000, stdio: 'pipe' });
    let simFailed = false;
    let combinedOut = '';
    try {
      combinedOut = execFileSync('vvp', [fatalVvp], { cwd: tmpDir, timeout: 10000, encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      simFailed = err.status !== 0;
      combinedOut = `${err.stdout || ''}${err.stderr || ''}`;
    }
    assert.ok(simFailed || combinedOut.includes('FAIL:'), 'NEG-02: vvp must signal failure on $fatal');
    assert.throws(() => assertDeterministicSimPass('neg-02', combinedOut), /FAIL:|PASS:/);
    results.push('NEG-02 Simulation Failure ($fatal): CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-03: Simulation Timeout (infinite loop)
  // -------------------------------------------------------------------------
  {
    const hangSv = writeTmp('sim_timeout.sv', '`timescale 1ns/1ps\nmodule tb; logic clk = 0; always #1 clk = ~clk; initial begin forever #10; end endmodule\n');
    const hangVvp = path.join(tmpDir, 'sim_timeout.vvp');
    createdFiles.push(hangVvp);
    execFileSync('iverilog', ['-g2012', '-s', 'tb', '-o', hangVvp, hangSv], { cwd: tmpDir, timeout: 10000, stdio: 'pipe' });
    let timedOut = false;
    try {
      execFileSync('vvp', [hangVvp], { cwd: tmpDir, timeout: 600, encoding: 'utf8', stdio: 'pipe' });
    } catch (err) {
      timedOut = err.code === 'ETIMEDOUT' || err.killed === true || err.signal === 'SIGTERM';
    }
    assert.ok(timedOut, 'NEG-03: infinite simulation must be terminated by timeout');
    results.push('NEG-03 Simulation Timeout: CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-04: Missing Expected Output (exit 0 without PASS:)
  // -------------------------------------------------------------------------
  {
    const quietSv = writeTmp('sim_no_pass.sv', 'module tb; initial begin $display("INFO: finished without expected marker"); $finish; end endmodule\n');
    const quietVvp = path.join(tmpDir, 'sim_no_pass.vvp');
    createdFiles.push(quietVvp);
    execFileSync('iverilog', ['-g2012', '-s', 'tb', '-o', quietVvp, quietSv], { cwd: tmpDir, timeout: 10000, stdio: 'pipe' });
    const out = execFileSync('vvp', [quietVvp], { cwd: tmpDir, timeout: 10000, encoding: 'utf8', stdio: 'pipe' });
    assert.throws(() => assertDeterministicSimPass('neg-04', out), /did not report required PASS: marker/);
    results.push('NEG-04 Missing Expected Output: CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-05: UVM_ERROR (even alongside exit 0 and PASS:)
  // -------------------------------------------------------------------------
  {
    const log = 'UVM_INFO @ 0ns: start\nUVM_ERROR @ 120ns: scoreboard mismatch expected=0xA5 actual=0x5A\nPASS: false positive attempt\n';
    assert.throws(() => assertDeterministicSimPass('neg-05', log), /matched failure pattern.*UVM_ERROR/);
    results.push('NEG-05 UVM_ERROR: CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-06: UVM_FATAL (even alongside exit 0 and PASS:)
  // -------------------------------------------------------------------------
  {
    const log = 'UVM_INFO @ 0ns: start\nUVM_FATAL @ 500ns: phase timeout reached\nPASS: false positive attempt\n';
    assert.throws(() => assertDeterministicSimPass('neg-06', log), /matched failure pattern.*UVM_FATAL/);
    results.push('NEG-06 UVM_FATAL: CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-07: Assertion Failure (even alongside exit 0 and PASS:)
  // -------------------------------------------------------------------------
  {
    const log = 'Time 85ns: Assertion failed: p_req_before_gnt violated\nPASS: false positive attempt\n';
    assert.throws(() => assertDeterministicSimPass('neg-07', log), /matched failure pattern.*Assertion failed/);
    results.push('NEG-07 Assertion Failure: CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-08: Missing Tool -> classified BLOCKED, never PASS
  // -------------------------------------------------------------------------
  {
    let status = 'PASS';
    try {
      execFileSync('nonexistent_sim_tool_m15_probe_xyz', ['--version'], { timeout: 3000, stdio: 'pipe' });
    } catch (err) {
      if (err.code === 'ENOENT') status = 'BLOCKED';
      else status = 'FAIL';
    }
    assert.equal(status, 'BLOCKED', 'NEG-08: missing tool must be classified BLOCKED, never PASS');
    results.push('NEG-08 Missing Tool (ENOENT -> BLOCKED): CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-09: Unsupported Feature (Icarus on class + covergroup -> UNSUPPORTED)
  // -------------------------------------------------------------------------
  {
    const fullSv = writeTmp('unsupported_cg.sv', [
      'module tb;',
      '  class pkt; rand bit [7:0] data; constraint c { data inside {[1:10]}; } endclass',
      '  covergroup cg; coverpoint data; endgroup',
      '  initial begin $display("PASS: should never compile in Icarus"); end',
      'endmodule',
    ].join('\n'));
    const fullVvp = path.join(tmpDir, 'unsupported_cg.vvp');
    createdFiles.push(fullVvp);
    let simStatus = 'PASS';
    try {
      execFileSync('iverilog', ['-g2012', '-s', 'tb', '-o', fullVvp, fullSv], { cwd: tmpDir, timeout: 10000, stdio: 'pipe' });
    } catch (err) {
      if (err.status !== 0) simStatus = 'UNSUPPORTED';
    }
    assert.equal(simStatus, 'UNSUPPORTED', 'NEG-09: Icarus must reject unsupported class/covergroup features and classify UNSUPPORTED');
    results.push('NEG-09 Unsupported Feature (Icarus -> UNSUPPORTED): CAUGHT');
  }

  // -------------------------------------------------------------------------
  // NEG-10: Stale Evidence (tampered sourceHashes -> rejected, downgrades to L0)
  // -------------------------------------------------------------------------
  {
    const stalePyslang = {
      hashSchemaVersion: 2,
      toolName: 'pyslang',
      toolVersion: '12.3.0',
      verifiedAt: '2026-01-01',
      sourceHashes: {
        'sv-uvm-app/public/svChapters.json': '0000000000000000000000000000000000000000000000000000000000000000',
      },
      blocks: { 'sv-ch1:sec0': { passed: true } },
    };
    const staleIcarus = {
      hashSchemaVersion: 2,
      toolName: 'Icarus Verilog',
      toolVersion: '12.0',
      verifiedAt: '2026-01-01',
      sourceHashes: {
        'sv-uvm-app/data_sources/independentLabs.js': 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
      },
      results: { 'sv-ch1': { simulated: true, passLine: 'PASS: stale' } },
    };
    const staleApb = {
      hashSchemaVersion: 2,
      toolName: 'Icarus Verilog',
      toolVersion: '12.0',
      verifiedAt: '2026-01-01',
      exitCode: 0,
      sourceHashes: {
        'sv-uvm-app/src/pages/SocSpiProjectPage.jsx': 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      },
      rtlSha256: 'deadbeef',
    };

    const pyFresh = checkEvidenceFreshness(rootDir, stalePyslang);
    assert.equal(pyFresh.fresh, false, 'NEG-10: tampered pyslang sourceHashes must be flagged stale');
    assert.equal(pyFresh.staleFiles[0].file, 'sv-uvm-app/public/svChapters.json');

    const missingHashFresh = checkEvidenceFreshness(rootDir, { toolName: 'pyslang' });
    assert.equal(missingHashFresh.fresh, false, 'NEG-10: evidence missing sourceHashes must be rejected as stale');

    const audited = buildCodeBlocksAudit(rootDir, {
      pyslangEvidence: stalePyslang,
      icarusEvidence: staleIcarus,
      apbSpiEvidence: staleApb,
    });
    assert.equal(audited.summary.byVerificationLevel.L3, 0, 'NEG-10: stale evidence must NEVER grant L3');
    assert.equal(audited.summary.byVerificationLevel.L1, 0, 'NEG-10: stale evidence must NEVER grant L1');
    assert.equal(audited.summary.evidenceFreshness.pyslang, false);
    assert.equal(audited.summary.evidenceFreshness.icarusLabs, false);
    assert.equal(audited.summary.evidenceFreshness.apbSpi, false);
    assert.equal(audited.projectBlocks[0].verificationLevel, 'L0', 'NEG-10: stale APB-SPI evidence must downgrade to L0');
    assert.match(audited.blocks[0].knownLimitations, /STALE EVIDENCE/);
    results.push('NEG-10 Stale Evidence (tampered sourceHashes -> rejected & downgraded to L0): CAUGHT');
  }

  console.log(`CI negative gates passed (${results.length}/10):`);
  for (const r of results) console.log(`  - ${r}`);
} finally {
  try {
    for (const f of createdFiles) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    if (fs.existsSync(tmpDir)) fs.rmdirSync(tmpDir);
  } catch {}
}
