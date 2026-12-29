# Simulator Compatibility Matrix (`SIMULATOR_COMPATIBILITY_MATRIX.md`)

> **Scope**: All **289 legacy chapter code blocks** (`svChapters.json`, `uvmChapters.json`, `socChapters.json`) + **11 Foundation SV chapter labs** (`foundationChapters.json`) + **1 standalone project RTL** (`soc-spi-project:apb_spi`)
> **Environments**:
> - **GitHub Actions Linux CI (`ubuntu-24.04`, Run `52535557390`, Commit `6f7853a7`)**: `Node v22.14.0`, `Python 3.12.16`, `pyslang 12.3.0`, `Icarus Verilog 12.0 (stable)`, **`Verilator 5.020`** (`g++ 13.3.0`) — **EXECUTED & VERIFIED (`16/16` steps PASS)**.
> - **Local Windows Host**: `Icarus Verilog 12.0`, `pyslang 12.3.0`, `Node v24.4.1`; Verilator / WSL Linux / Docker: **NOT AVAILABLE (`BLOCKED` locally; verified in Linux CI)**.
> **Strict 6-State Evidence Taxonomy (M1.5-03 + M2 Part A.3)**:
> - **`PASS`**: Executed by the named tool and met all deterministic pass criteria (exit 0 + positive marker + 0 negative patterns).
> - **`FAIL`**: Executed by the named tool and encountered an error, failure pattern, or timeout.
> - **`UNSUPPORTED`**: Target simulator lacks language/library support for the block's IEEE 1800 / 1800.2 features (e.g., Icarus Verilog 12.0 on SV classes/constraints/covergroups/SVA/UVM). **Never** classified as `PASS`.
> - **`NOT_RUN`**: Tool/workflow exists in configuration (e.g., GitHub Actions Linux CI) but has not yet been executed on this branch revision.
> - **`BLOCKED`**: Required local toolchain is unavailable on this host (e.g., no `verilator`, WSL Linux distro, or Docker Desktop locally).
> - **`SKIPPED`**: Explicitly bypassed optional execution (distinct from `UNSUPPORTED`; `0` chapter blocks are silently skipped).
> - Static Analysis (`pyslang` Syntax/Elaboration = `L1`) is **never** classified as Compile (`L2`) or Simulation (`L3`).

---

## 1. Stage-by-Stage Aggregate Summary (289 Legacy Chapter Code Blocks + 11 Foundation SV Labs)

| Verification Stage | Tool | `PASS` | `FAIL` | `UNSUPPORTED` | `NOT_RUN` | `BLOCKED` | `SKIPPED` | Total |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Syntax Check (L1)** | `pyslang 12.3.0` | **275** | 0 | 1 | 13 | 0 | 0 | 289 |
| **Elaboration / Semantic (L1)** | `pyslang 12.3.0` | **275** | 0 | 11 | 3 | 0 | 0 | 289 |
| **Simulator Compile (L2)** | `iverilog 12.0 -g2012` | **52** | 0 | 237 | 0 | 0 | 0 | 289 |
| **Runtime Simulation (L3)** | `vvp 12.0` (deterministic log check) | **52** | 0 | 237 | 0 | 0 | 0 | 289 |
| **Cross-Simulator (L4 — Phase 1 SoC, Linux CI)** | `Verilator 5.020 --binary --timing` + `Icarus 12.0` | **11** | 0 | 131 | 147 | 0 | 0 | 289 |
| **Foundation SV Labs (Phase 2 Evaluation, Linux CI)** | `pyslang 12.3.0` + `Icarus 12.0` + `Verilator 5.020 --binary --timing` | **11** | 0 | 0 | 0 | 0 | 0 | 11 |

> **M2.1 P0-03 L4 Rule**: `--lint-only` and compile-only are **never** promoted to `L4`. Only labs that compile in Verilator (`--binary --timing --sv`), generate a native C++ binary (`V<top>`), execute simulation, pass deterministic log assertions, **and** match Icarus Verilog's `PASS:` output character-for-character earn `L4-cross-simulator-verified`. In CI Run `52535557390`, **11/11 SoC Primary Labs (Phase 1)** and **11/11 Foundation SV Labs (Phase 2)** achieved full dual-simulator `PASS` (`22/22`).

> **Re-confirmed Classification Basis for the 223 Unsimulated Primary Labs**: Every one of the 223 unsimulated primary labs carries explicit `simulator: "full-systemverilog"` and `requiredFeatures: [...]` metadata in `sv-uvm-app/data_sources/*Labs.js` (verified 1:1 against `sv-uvm-app/public/{sv,uvm}Chapters.json` by `tests/independent_labs_data.test.mjs`). Under `Icarus Verilog 12.0 -g2012`, all 223 are deterministically classified **`UNSUPPORTED`** (and verified `PASS` at `L1` static elaboration via `pyslang 12.3.0`, never `L2`/`L3`).

### Standalone Project RTL (`SocSpiProjectPage.jsx`)

| Block ID | Syntax (`pyslang`) | Elaboration (`pyslang`) | Compile (`iverilog`) | Simulation (`vvp`) | Cross-Simulator (`Verilator`) | Level |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `soc-spi-project:apb_spi` | **PASS** | **PASS** | **PASS** | **PASS** (`WAIT_CYCLES=0,1,2,5,10`; assertions + scoreboard; `AMB-SPI-01..03`) | **BLOCKED** (no local Verilator) / **NOT_RUN** (CI) | **L3** |

---

## 2. Classification of the 223 Unsimulated Primary Labs (`Icarus = UNSUPPORTED`)

| Feature Category | Count | Share of 223 | `pyslang 12.3.0` (L1) | `Icarus 12.0` (L3) | Target Commercial / OSS Simulator Requirement |
| :--- | :---: | :---: | :---: | :---: | :--- |
| IEEE 1800.2 UVM Framework (Components, TLM, Sequences, RAL, Phasing) | **117** | 52.5% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| SystemVerilog OOP Classes, Inheritance & Polymorphism | **26** | 11.7% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| Constrained Randomization & Constraint Solver | **24** | 10.8% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| Advanced SV Array/Streaming/Control Methods (find/sort/unique/break/continue/unique-case) | **16** | 7.2% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| Interfaces, Modports, Clocking Blocks & Program Blocks | **12** | 5.4% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| Concurrent Assertions (SVA) & Cover Property | **11** | 4.9% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| Functional Coverage (Covergroups, Bins, Cross) | **8** | 3.6% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| IPC, Typed Mailboxes, Semaphores & Process Control | **6** | 2.7% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| SystemVerilog DPI-C Foreign Language Interface | **3** | 1.3% | **PASS** | `UNSUPPORTED` | Full IEEE 1800-2017 / 1800.2 simulator (Questa / VCS / Xcelium; partial subset in Verilator 5.x) |
| **Total Unsimulated Primary Labs** | **223** | **100.0%** | **223 / 223 PASS** | **223 UNSUPPORTED** | Explicitly marked `L1-syntax-checked` (NOT simulated) |

---

## 3. `pyslang` UVM Library Provenance, Configuration & Workarounds

| Parameter | Exact Configuration Used in `scripts/verify-sv-pyslang.py` |
| :--- | :--- |
| **Tool & Version** | `pyslang 12.3.0` (Python `3.13.5`, nanobind wheel `pyslang-12.3.0-cp311-abi3-win_amd64.whl`) |
| **UVM Library** | Accellera UVM Reference Implementation (`IEEE 1800.2-2020.3.1`) |
| **UVM Source Origin** | Local repository reference folder `UVM-1800.2-2020.3.1/1800.2-2020.3.1/src` *(strictly excluded from commercial release bundle allowlist)* |
| **Include Path** | `SourceManager.addUserDirectories("UVM-1800.2-2020.3.1/1800.2-2020.3.1/src")` |
| **Entry Compilation Unit** | `uvm_pkg.sv` parsed once into a shared `SyntaxTree` and added to each UVM `Compilation` alongside `<block_id>.sv` |
| **Preprocessor Defines** | None (default Accellera IEEE 1800.2 defines; no `+define+UVM_NO_DPI` or macro hacks) |
| **Stubs / Mock Headers** | **None** — real Accellera IEEE 1800.2 headers used locally |
| **Diagnostic Filtering** | Diagnostics reported strictly for `<block_id>.sv` (7 upstream warnings originating inside `uvm_pkg.sv` itself are not charged to chapter labs, while all errors/warnings in chapter code are preserved and reported) |
| **Clean-Room Fallback (When UVM Folder Absent)** | In clean-room bundles / GitHub Actions checkouts where `UVM-1800.2-2020.3.1/` is excluded, `verify-sv-pyslang.py` falls back to `pyslang-syntax-only-no-uvm-headers` (explicitly recorded in JSON `mode` field; ignores only the missing `` `include "uvm_macros.svh" `` directive) |
| **Windows Path Workaround** | `os.chdir(repo_root)` + relative path `UVM-1800.2-2020.3.1/...` used because `pyslang` C++ `SourceManager` fails on non-ASCII Windows user directory characters in absolute paths |

---

## 4. Verilator Binary Cross-Simulation Results (M2.1 P0-03, CI Run `52535557390`)

- **Local Windows Host**: `verilator` / WSL / Docker unavailable (`BLOCKED` locally; `verify-verilator-cross-sim.mjs` reports honest `BLOCKED` status).
- **Linux CI (`ubuntu-24.04`, `Verilator 5.020`, `g++ 13.3.0`, `Icarus 12.0`)**: Executed `node scripts/verify-verilator-cross-sim.mjs --require-verilator --write-evidence` in Step 11 of `ci-validation.yml`.
- **Phase 1 — 11 SoC Primary Labs (`soc-ch1` .. `soc-ch11`, Blocking Gate)**: **11 / 11 PASS** (`verilatorCompiled=true`, `verilatorBinaryGenerated=true`, `verilatorSimulated=true`, `icarusSimulated=true`, `icarusMatch=true`, `crossSimVerified=true` → **`L4`**).
- **Phase 2 — 11 Foundation SV Labs (`fnd-ch1` .. `fnd-ch11`, Evaluation)**: **11 / 11 PASS** (`verilatorCompiled=true`, `verilatorBinaryGenerated=true`, `verilatorSimulated=true`, `icarusSimulated=true`, `icarusMatch=true`, `crossSimVerified=true`).

| Foundation Lab ID | Top Module | Icarus 12.0 | Verilator 5.020 Binary Sim | Output Match | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `fnd-ch1` | `tb_fnd_ch1_semiconductor` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch2` | `tb_fnd_ch2_cmos` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch3` | `tb_fnd_ch3_binary` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch4` | `tb_fnd_ch4_boolean` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch5` | `tb_fnd_ch5_comb` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch6` | `tb_fnd_ch6_seq` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch7` | `tb_fnd_ch7_reset` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch8` | `tb_fnd_ch8_timing` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch9` | `tb_fnd_ch9_fsm` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch10` | `tb_fnd_ch10_rtl` | PASS | PASS | Exact Match | **PASS (L4)** |
| `fnd-ch11` | `tb_fnd_ch11_sim` | PASS | PASS | Exact Match | **PASS (L4)** |

---

## 5. Complete 289-Block Compatibility Table

| Block ID | Course | Type | Level | Syntax (`pyslang`) | Elaboration (`pyslang`) | Compile (`iverilog`) | Simulation (`vvp`) | Cross-Sim (`Verilator`) | `pyslang` Warns | Notes / Limiting Features |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `sv-ch1:sec2` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch2:sec2` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 1 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch35:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch36:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (enum-methods, enum-next) |
| `sv-cv-51:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-53:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 1 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-54:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-55:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 1 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-56:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-57:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (enum-methods, enum-next-prev) |
| `sv-cv-58:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-59:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (net-alias, typedef-arrays) |
| `sv-cv-60:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 2 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch3:sec2` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch27:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (array-locator-methods, array-unique-method) |
| `sv-ch28:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (array-ordering-methods, array-reduction-methods) |
| `sv-ch38:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch39:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (associative-arrays, associative-array-methods) |
| `sv-cv-61:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (array-locator-methods, array-ordering-methods, array-reduction-with) |
| `sv-cv-62:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-63:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (streaming-concatenation, array-query-functions) |
| `sv-cv-64:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-65:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-66:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (associative-arrays, string-keys, last-prev-delete) |
| `sv-ch40:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch47:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 6 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch48:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch49:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 2 | Icarus UNSUPPORTED (unique-case-runtime-checks, priority-if-runtime-checks) |
| `sv-cv-67:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-68:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-69:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-70:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-71:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 1 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-72:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (break-statement, continue-statement) |
| `sv-cv-73:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (unique-if-runtime-checks, priority-if-runtime-checks) |
| `sv-cv-74:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (case-inside, unique-case-runtime-checks) |
| `sv-cv-75:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch4:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, virtual-methods) |
| `sv-ch25:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, polymorphism, dynamic-cast) |
| `sv-ch26:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (virtual-classes, interface-classes, pure-virtual-methods) |
| `sv-ch41:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (parameterized-classes, static-class-members) |
| `sv-ch42:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, object-cloning) |
| `sv-ch43:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (forward-class-typedef, classes) |
| `sv-ch44:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch50:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, virtual-callback-methods) |
| `sv-cv-76:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, constructors) |
| `sv-cv-77:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, object-handles) |
| `sv-cv-78:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, inherited-constructors) |
| `sv-cv-79:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, inherited-constraints, constraint-solver) |
| `sv-cv-80:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, virtual-methods, class-queues) |
| `sv-cv-81:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, virtual-method-inheritance) |
| `sv-cv-82:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, super-method-calls) |
| `sv-cv-83:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, this-reference) |
| `sv-cv-84:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (parameterized-classes, type-parameters) |
| `sv-cv-85:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, static-class-members) |
| `sv-cv-86:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, object-copy) |
| `sv-cv-87:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, dynamic-cast) |
| `sv-cv-88:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-89:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (virtual-classes, pure-virtual-methods) |
| `sv-cv-90:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (forward-class-typedef, extern-class-methods) |
| `sv-cv-91:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (const-ref-arguments, classes) |
| `sv-cv-140:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, scope-resolution) |
| `sv-cv-141:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, extern-methods) |
| `sv-cv-142:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, local-protected-members) |
| `sv-cv-143:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (ref-arguments, named-arguments) |
| `sv-cv-144:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-146:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (classes, virtual-callback-methods, dynamic-registration) |
| `sv-ch5:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 9 | Icarus UNSUPPORTED (classes, constraints, random-dynamic-arrays) |
| `sv-ch31:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, pre-randomize, post-randomize) |
| `sv-ch32:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, soft-constraints, inline-randomize) |
| `sv-ch33:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, implication-constraints, solve-before) |
| `sv-ch34:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, dist-operator, unique-constraint) |
| `sv-cv-92:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, object-srandom) |
| `sv-cv-93:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (randc, class-randomization) |
| `sv-cv-94:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (pre-randomize, post-randomize, class-constraints) |
| `sv-cv-95:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-randomization, rand-mode) |
| `sv-cv-96:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (randcase) |
| `sv-cv-97:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (rand-dynamic-arrays, foreach-constraints, array-sum-constraint) |
| `sv-cv-98:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, countones-in-constraints) |
| `sv-cv-99:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (extern-constraint, class-randomization) |
| `sv-cv-100:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, inline-randomize) |
| `sv-cv-101:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, inside-operator) |
| `sv-cv-102:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, bitwise-constraint-expressions) |
| `sv-cv-103:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, implication-constraints) |
| `sv-cv-104:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, solve-before) |
| `sv-cv-105:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, multidimensional-foreach) |
| `sv-cv-106:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (static-constraints, class-randomization) |
| `sv-cv-107:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (soft-constraints, inline-randomize) |
| `sv-cv-108:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (constraint-mode, class-randomization) |
| `sv-cv-109:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (class-constraints, bus-alignment) |
| `sv-cv-110:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (class-constraints, array-foreach) |
| `sv-ch6:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch14:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (semaphores, class-based-IPC) |
| `sv-ch15:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (typed-mailboxes) |
| `sv-ch16:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (named-events, event-triggered-property) |
| `sv-ch21:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch22:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (process-class, process-self, process-kill) |
| `sv-cv-126:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-127:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-128:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (forever-loop, break-statement) |
| `sv-cv-129:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (automatic-fork-variables, join-none) |
| `sv-cv-130:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-131:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-132:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-133:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (named-events, typed-mailboxes, semaphores) |
| `sv-cv-134:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (named-events, nonblocking-event-trigger, event-triggered-property) |
| `sv-cv-135:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (semaphores, try-get) |
| `sv-cv-136:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (typed-mailboxes, try-put-get-peek) |
| `sv-ch7:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-ports, modports, virtual-interfaces, classes) |
| `sv-ch8:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-ports, clocking-blocks) |
| `sv-ch29:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (parameterized-interfaces, virtual-interface-arrays, classes) |
| `sv-ch30:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-ports, modports, clocking-blocks) |
| `sv-cv-120:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-tasks, interface-ports) |
| `sv-cv-121:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-ports, modports) |
| `sv-cv-122:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (interface-arrays, generate-loops) |
| `sv-cv-123:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (clocking-blocks, output-skew) |
| `sv-cv-124:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (default-clocking, cycle-delay) |
| `sv-cv-125:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (modports, interface-ports) |
| `sv-ch9:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, cross-coverage) |
| `sv-ch11:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 6 | Icarus UNSUPPORTED (covergroups, filtered-bins) |
| `sv-ch12:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, cross-coverage) |
| `sv-ch13:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, transition-bins, wildcard-bins) |
| `sv-cv-111:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, coverage-start-stop) |
| `sv-cv-112:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, functional-coverage) |
| `sv-cv-113:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, array-bins) |
| `sv-cv-114:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (covergroups, cross-coverage, ignore-bins) |
| `sv-ch10:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, cover-property) |
| `sv-ch17:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (immediate-assertions, concurrent-assertions) |
| `sv-ch18:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, cover-property) |
| `sv-ch19:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, sequence-repetition, cover-property) |
| `sv-ch20:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, throughout-operator, cover-property) |
| `sv-cv-115:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, cover-property) |
| `sv-cv-116:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-117:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 1 | Icarus UNSUPPORTED (SVA-local-variables, concurrent-assertions, cover-property) |
| `sv-cv-118:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (sampled-value-functions, concurrent-assertions, cover-property) |
| `sv-cv-119:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (concurrent-assertions, SVA-cycle-delay, cover-property) |
| `sv-ch23:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (DPI-C-import, C-shared-library) |
| `sv-ch23:sec1:companion` | SV | companion-c | **L0** | NOT_RUN | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | DPI-C companion C file (lab.c); requires C compiler + DPI-capable SV simulator |
| `sv-ch24:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (DPI-C-export, DPI-C-context-task, C-shared-library) |
| `sv-ch24:sec1:companion` | SV | companion-c | **L0** | NOT_RUN | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | DPI-C companion C file (lab.c); requires C compiler + DPI-capable SV simulator |
| `sv-ch37:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch45:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-ch46:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-52:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (typed-mailboxes, fork-join) |
| `sv-cv-137:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (program-blocks, reactive-region) |
| `sv-cv-138:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-139:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `sv-cv-145:sec1` | SV | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | BLOCKED | 0 | Icarus UNSUPPORTED (DPI-C-pure-import, DPI-C-context-callback, C-shared-library) |
| `sv-cv-145:sec1:companion` | SV | companion-c | **L0** | NOT_RUN | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | DPI-C companion C file (lab.c); requires C compiler + DPI-capable SV simulator |
| `sv-cv-147:sec1` | SV | primary-lab | **L3** | PASS | PASS | PASS | PASS | BLOCKED | 0 | Icarus -g2012 L3 PASS; Verilator BLOCKED locally (no Linux/WSL/Docker) |
| `uvm-ch1:sec2` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes) |
| `uvm-ch2:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes) |
| `uvm-ch11:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-phasing, component-topology) |
| `uvm-ch47:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 10 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, field-macros, manual-copy-compare) |
| `uvm-cv-53:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-installation, factory-probe) |
| `uvm-cv-54:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-test-selection) |
| `uvm-cv-55:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-class-library) |
| `uvm-cv-56:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 7 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, virtual-interface, uvm-driver, uvm-monitor, dut) |
| `uvm-cv-57:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 10 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-object, copy-clone) |
| `uvm-cv-58:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-sequence-item, constraints) |
| `uvm-cv-59:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-component, hierarchy-query) |
| `uvm-cv-71:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, transaction-recording) |
| `uvm-cv-72:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, component-hierarchy) |
| `uvm-cv-73:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 8 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-packer) |
| `uvm-cv-74:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 8 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-comparer) |
| `uvm-cv-75:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 20 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-printer) |
| `uvm-cv-76:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 52 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, field-automation) |
| `uvm-cv-77:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 93 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, field-flags) |
| `uvm-ch3:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequencer-driver-handshake) |
| `uvm-ch4:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, analysis-port) |
| `uvm-ch5:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, config-db, uvm-agent) |
| `uvm-ch7:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-env, analysis-connection) |
| `uvm-ch8:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-test, inheritance) |
| `uvm-ch10:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, scoreboard, analysis-imp) |
| `uvm-ch50:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, out-of-order-scoreboard, reference-model) |
| `uvm-cv-60:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-driver, reset-recovery) |
| `uvm-cv-61:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-monitor, x-check) |
| `uvm-cv-62:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-subscriber, analysis-broadcast, functional-coverage) |
| `uvm-cv-66:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 4 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-scoreboard, reference-memory) |
| `uvm-cv-67:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-agent, active-passive) |
| `uvm-cv-68:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-env, analysis-fanout) |
| `uvm-cv-69:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-test, test-inheritance) |
| `uvm-cv-70:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, testbench-top, virtual-interface) |
| `uvm-cv-115:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, transaction-copy-compare) |
| `uvm-ch6:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence, sequencer) |
| `uvm-ch22:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, virtual-sequence, multi-interface) |
| `uvm-ch23:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, virtual-sequencer, null-sequencer) |
| `uvm-ch24:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-arbitration, strict-priority) |
| `uvm-ch25:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-lock, sequence-grab) |
| `uvm-ch26:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, layered-sequences, protocol-translation) |
| `uvm-ch27:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-library, user-selection) |
| `uvm-cv-51:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, constrained-random, transaction-model) |
| `uvm-cv-52:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-composition) |
| `uvm-cv-63:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-sequencer, custom-sequencer) |
| `uvm-cv-64:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-lifecycle, response-handler) |
| `uvm-cv-65:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-launch, concurrent-sequences) |
| `uvm-cv-97:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-start) |
| `uvm-cv-98:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-macros) |
| `uvm-cv-99:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-inline-constraint) |
| `uvm-cv-100:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-action-macros) |
| `uvm-cv-101:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, virtual-sequence) |
| `uvm-cv-102:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, virtual-sequencer) |
| `uvm-cv-103:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-library) |
| `uvm-cv-104:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-arbitration) |
| `uvm-cv-114:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, get-next-item) |
| `uvm-cv-116:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequencer-get-put) |
| `uvm-ch12:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, runtime-subphases) |
| `uvm-ch13:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, phase-jump, reset-on-the-fly) |
| `uvm-ch14:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, custom-phase, phase-domain) |
| `uvm-ch15:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, objection, drain-time) |
| `uvm-ch16:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-heartbeat, objection) |
| `uvm-cv-78:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, common-phases) |
| `uvm-cv-79:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, objection-drain) |
| `uvm-cv-80:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, custom-phase) |
| `uvm-ch38:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, factory-type-override, factory-instance-override) |
| `uvm-ch39:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, factory-debug) |
| `uvm-ch40:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, parameterized-factory) |
| `uvm-ch41:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, config-db-precedence, wildcard-scope) |
| `uvm-ch42:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, config-db-trace) |
| `uvm-ch43:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, resource-db) |
| `uvm-ch44:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-cmdline-processor) |
| `uvm-cv-81:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, factory-instance-override) |
| `uvm-cv-82:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, config-object) |
| `uvm-cv-83:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, resource-db) |
| `uvm-cv-84:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, config-db-wait-modified) |
| `uvm-cv-85:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, sequence-config-db) |
| `uvm-ch9:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-blocking-put) |
| `uvm-ch17:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-blocking-get) |
| `uvm-ch18:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-nonblocking-put, backpressure) |
| `uvm-ch19:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, analysis-port, uvm-subscriber, functional-coverage) |
| `uvm-ch20:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, analysis-fifo, analysis-imp-decl) |
| `uvm-ch21:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm2-sockets, generic-payload) |
| `uvm-cv-86:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, blocking-transport) |
| `uvm-cv-87:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, blocking-put) |
| `uvm-cv-88:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, blocking-get-peek) |
| `uvm-cv-89:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-fifo) |
| `uvm-cv-90:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, hierarchical-tlm) |
| `uvm-cv-91:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, analysis-port) |
| `uvm-cv-92:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm2-blocking-socket) |
| `uvm-cv-93:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-imp-decl) |
| `uvm-cv-94:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, nonblocking-put) |
| `uvm-cv-95:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, tlm-export) |
| `uvm-cv-96:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, nonblocking-get) |
| `uvm-ch28:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-field-policies) |
| `uvm-ch29:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-block-hierarchy, submap) |
| `uvm-ch30:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-address-map, endianness) |
| `uvm-ch31:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 4 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-adapter) |
| `uvm-ch32:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 4 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-explicit-predictor) |
| `uvm-ch33:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-frontdoor, indirect-access) |
| `uvm-ch34:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 1 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-backdoor, hdl-path) |
| `uvm-ch35:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-mirror, ral-predict) |
| `uvm-ch36:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 2 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-built-in-sequences) |
| `uvm-cv-108:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-register-map) |
| `uvm-cv-109:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-class-family) |
| `uvm-cv-110:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 4 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-environment) |
| `uvm-cv-111:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 4 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-predictor-wiring) |
| `uvm-cv-112:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, ral-backdoor, DPI-VPI) |
| `uvm-cv-113:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 3 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, apb-rtl, ral-mirror) |
| `uvm-cv-117:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, DPI-VPI, hdl-access) |
| `uvm-ch37:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-callbacks) |
| `uvm-ch45:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-reporting, verbosity) |
| `uvm-ch46:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, report-catcher) |
| `uvm-ch48:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-event, event-pool) |
| `uvm-ch49:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-barrier, barrier-pool) |
| `uvm-cv-105:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-callback) |
| `uvm-cv-106:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-event) |
| `uvm-cv-107:sec1` | UVM | primary-lab | **L1** | PASS | PASS | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | 0 | Icarus UNSUPPORTED (UVM-library, SystemVerilog-classes, uvm-event-pool) |
| `soc-ch1:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch1:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch2:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch2:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch3:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch3:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch4:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch4:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch5:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch5:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch6:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch6:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 5 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch7:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch7:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 7 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch8:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch8:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch9:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch9:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 1 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch10:sec3` | SOC | supplementary-reference | **L0** | NOT_RUN | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Non-standalone SoC architectural reference snippet (references external IP/macros) |
| `soc-ch10:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
| `soc-ch11:sec3` | SOC | supplementary-reference | **L0** | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | UNSUPPORTED | - | Embedded C CMSIS firmware reference snippet (not HDL) |
| `soc-ch11:sec4` | SOC | primary-lab | **L4** | PASS | PASS | PASS | PASS | PASS (CI) | 0 | Icarus 12.0 + Verilator 5.020 binary cross-sim L4 PASS (Run `52535557390`) |
