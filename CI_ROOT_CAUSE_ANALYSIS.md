# CI Root Cause Analysis (`CI_ROOT_CAUSE_ANALYSIS.md`)

> **Scope**: M2.1 P0-01 & P0-02 CI Stabilization  
> **Repository**: `matthewjhuo/SoC`  
> **Branch**: `feature/v1.7-learning-intelligence`  
> **Original Failing Run**: `52320008301` (Job `161812046203`, Commit `e8fa50959bf31111096e660f6c4cae9699e3172f`)  
> **Intermediate Diagnostic Run**: `52535260205` (Job `162538794436`, Commit `b54675407cdcfabcba276ea2258b4e95d92fdfb9`)  
> **Verified Green Run**: `52535557390` (Job `162539810632`, Commit `6f7853a72a04a785ffe02843c1b0f46db636c5be`)

---

## 1. Failure #1 — Original M2 CI Failure (Run `52320008301`)

### Observed Error
```text
AssertionError [ERR_ASSERTION]: expected 52 L3-simulation-verified chapter labs
0 !== 52
    at <ci-workspace>/sv-uvm-app/tests/code_blocks_audit.test.mjs:19:8
```

### Root Cause 1A: Cross-Platform CRLF vs. LF Raw-Byte Hashing (P0-01)
1. The Windows development host had `git config core.autocrlf = true` and the repository had **no `.gitattributes`** file.
2. Evidence generators (`sv-uvm-app/tests/independent_labs.test.mjs`, `sv-uvm-app/tests/apb_spi_regression.test.mjs`, `scripts/verify-sv-pyslang.py`) hashed raw disk bytes via `fs.readFileSync(filePath)` / `path.read_bytes()` without line-ending normalization.
3. On Windows checkout, text files such as `sv-uvm-app/data_sources/independentLabs.js` and `sv-uvm-app/src/pages/SocSpiProjectPage.jsx` contained `\r\n` (CRLF), so the committed evidence JSONs recorded CRLF SHA-256 digests.
4. On Linux GitHub Actions (`ubuntu-latest`), `actions/checkout@v4` checked out the same Git blobs with `\n` (LF).
5. `checkEvidenceFreshness()` in `sv-uvm-app/scripts/audit-code-blocks.mjs` correctly detected a SHA-256 mismatch, flagged `icarus-labs-evidence.json` and `apb-spi-evidence.json` as stale, and downgraded all 52 L3 labs to `L0` (`0 !== 52`).

### Root Cause 1B: Workflow Dependency Order Violation (P0-02)
Even if `code_blocks_audit.test.mjs` had passed, the very next tests in Step 5 of the previous `.github/workflows/ci-validation.yml` were:
- `sv-uvm-app/tests/ci_negative_gates.test.mjs` (requires `iverilog`, `vvp`, `python3`, `pyslang`)
- `sv-uvm-app/tests/foundation_chapters.test.mjs` (requires `iverilog`, `vvp`)

However, Python/pyslang was not installed until Step 7 and Icarus Verilog / Verilator were not installed until Step 9. Therefore, external EDA tool tests were scheduled **before** their required binaries existed on the runner.

---

## 2. Failure #2 — Intermediate Tool Version Gate (Run `52535260205`)

### Observed Error
```text
Icarus Verilog runtime version 12.0 (stable) ()
...
Tool version gate FAILED: vvp=
```

### Root Cause
In Step 7 (`Verify all tool versions & record Runner environment`), the initial version probe used `execFileSync(bin, args)` which only captures `stdout`. On Ubuntu 24.04, `vvp -V` writes its version banner (`Icarus Verilog runtime version 12.0 (stable) ()`) to **`stderr`** and exits `0`, leaving `stdout` empty.

### Fix
Replaced `execFileSync` with `spawnSync` combining `(r.stdout || '') + '\n' + (r.stderr || '')` in `.github/workflows/ci-validation.yml` (Commit `6f7853a7`).

---

## 3. Resolution Summary & Verification

| Root Cause | Fix Implemented | Verification Result |
| :--- | :--- | :--- |
| CRLF/LF hash drift across OS | Added `.gitattributes` (enforcing LF on text/source/HDL/JSON/MD, preserving raw binary files) + unified canonical LF-no-BOM SHA-256 schema v2 (`scripts/lib/sourceHash.mjs` & `scripts/verify-sv-pyslang.py`) | `source_hash_governance.test.mjs` 10/10 PASS (incl. JS↔Python bit-identical parity & raw binary hash) + CI Run `52535557390` Step 8 & Step 12 PASS |
| EDA tools installed after Tier 1 tests | Reordered `.github/workflows/ci-validation.yml` to the exact 16-step sequence (Node 22.14.0 → Python 3.12 → `npm ci` → `pyslang==12.3.0` → `iverilog` + `verilator` + `build-essential` → fail-closed tool version gate → Tier 1 → Quiz/Hygiene → pyslang → Icarus + APB-SPI + Verilator Cross-Sim → Audit → Build → Integrity → E2E → Upload Artifacts) | CI Run `52535557390` 16/16 steps PASS in 3m22s |
| `vvp -V` stderr banner missed | Updated Step 7 tool version probe to read `stdout + stderr` via `spawnSync` | `ci-runner-env.json` recorded `vvp: "Icarus Verilog runtime version 12.0 (stable) ()"`, gate PASSED |

### Rules Upheld
- Expected count (`52` legacy simulated chapter labs = `L3 + L4`) was **not** lowered.
- Freshness checks were **strengthened** (added `hashSchemaVersion === 2`, 64-hex validation, snapshot digest verification, and binary raw-byte protection).
- No stale evidence was marked valid; no hash mismatch was ignored.
