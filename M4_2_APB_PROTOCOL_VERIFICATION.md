# M4.2 APB4 Protocol Verification Report (P0-05)

## 1. FSM Redesign (`soc_apb_bridge` in `projects/mini_soc/dut.sv`)
- Eliminated combinational `assign penable = psel;`.
- Implemented true 3-state AMBA APB4 Bridge FSM:
  - **`APB_IDLE`** (`PSEL=0, PENABLE=0`): Captures `PADDR, PWRITE, PWDATA, PSTRB` on host `req` and transitions to `APB_SETUP`.
  - **`APB_SETUP`** (`PSEL=1, PENABLE=0`): Guaranteed 1-cycle setup phase before `APB_ACCESS`.
  - **`APB_ACCESS`** (`PSEL=1, PENABLE=1`): Holds `PADDR, PWRITE, PWDATA, PSTRB` strictly stable while `!PREADY`; completes transfer when `PSEL && PENABLE && PREADY`.
- All peripheral side effects (register writes, W1C clears, UART TX trigger, UART RX pop, SPI start) are strictly bound to valid transfer completion (`apb_xfer = psel && penable && pready`).

## 2. Protocol Checker & Verified Properties (`projects/mini_soc/tb_ref.sv`)
- **Rule A1**: `PENABLE` must never assert without `PSEL`.
- **Rule A2**: Every transition into `ACCESS` (`PENABLE` rising) must be immediately preceded by `SETUP` (`PSEL=1, PENABLE=0`).
- **Rule A3**: `PADDR` and `PWRITE` must remain strictly stable across all `!PREADY` wait cycles (tested with `APB_WAIT=2`, verified >= 4 wait cycles).
- **Negative Mutant Proof (`SOC-M05`)**: Injecting `st <= APB_ACCESS` (skipping `APB_SETUP`) is deterministically caught with `CHECKER_FAIL: APB skipped SETUP phase (entered ACCESS directly)`.
- **Error & Reset**: Invalid address `0x7FC` asserts `PSLVERR=1`, followed by clean recovery; async reset during active traffic cleanly returns FSM to `APB_IDLE`.
