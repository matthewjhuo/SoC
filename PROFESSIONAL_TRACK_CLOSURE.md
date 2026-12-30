# M4-02D Professional Track Closure Audit (124h Planned Tasks)

- **Standard Track**: `169 hours`
- **Professional Track**: `350 hours` (`+181 hours` total extension: `57 hours` currently shipped `available`, `124 hours` `planned`)

## Honest Classification of the 124h Planned Tasks

| Category | Planned Hours | Status | Disposition & Reason |
| :--- | :---: | :---: | :--- |
| **Coding Labs (SV/RTL/Protocol)** | 36h | **PARTIALLY CLOSED IN M4-06** | Synchronous FIFO, APB Register Bank, UART, SPI, AXI4-Lite, and Mini SoC projects ship real Icarus/Verilator RTL + TB + Mutants under `/playground` and `projects/`. Remaining full-UVM class/DPI coding labs require commercial IEEE 1800-2017 UVM simulator -> remain **`BLOCKED / PLANNED`**. |
| **Debug Challenges** | 20h | **PLANNED / PARTIAL** | 6 DV Studio Bug-Hunts + FIFO/Project Mutation Debugging are live; full Verdi/FSDB UVM transaction-level waveform debug requires commercial EDA -> **`BLOCKED / PLANNED`**. |
| **Verification Plans** | 18h | **AVAILABLE IN M4-06** | Dedicated Verification Plans & Requirement Traceability shipped for all 6 M4-06 projects + `/vplan-studio`. |
| **Regression & Coverage Closure** | 32h | **PARTIAL / BLOCKED** | Icarus/Verilator regression & Scenario/Boundary/Mutation Coverage shipped; IEEE 1800 `covergroup` + commercial UCDB sign-off coverage closure requires VCS/Xcelium/Questa -> **`BLOCKED / PLANNED`**. |
| **Final Capstone Project** | 18h | **CLOSED IN M4-06 & M4-07** | Mini SoC Integration + Independent Final Assessment & `/portfolio` shipped with real simulation evidence. |

No `planned` item is silently flipped to `available` in `bootcampPlan.js` unless backed by a real shipped route and automated test (enforced by `diagnostic_and_recommendation.test.mjs`).
