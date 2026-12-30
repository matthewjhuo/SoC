# M4.4.1 Mini SoC Actual DUT-Sampled IRQ Coverage Report (P1-01)

## 1. Root Cause Fixed
In M4.4, enabling Timer with `TMR_RELOAD=0` before launching the 3-cycle APB W1C transaction caused `tmr_irq_pulse` to set `dut.irq_pend[0]=1` before `w1c_clr[0]` asserted, preventing `{prev_pending=0, hw_set=1, w1c_clr=1}` from occurring on real DUT signals.

## 2. Actual DUT Signal Coverage Monitor (`projects/mini_soc/tb_ref.sv`)
- Samples `dut.irq_pend[0]`, `dut.hw_set[0]`, and `dut.w1c_clr[0]` directly on every `posedge clk` during `irq_cov_en = 1`.
- Verifies `dut.irq_pend[0] === ((chk_prev & ~chk_w1c) | chk_hw)` on the subsequent clock edge (immediate `$fatal(1)` on mismatch).
- Sets `irq_cov_bitmap[{chk_prev, chk_hw, chk_w1c}] <= 1'b1;` exclusively from observed DUT signals (never from loop indices).
- Uses `TMR_RELOAD=6` with aligned APB W1C launch so `{0,1,1}` is deterministically observed without premature Timer firing.
- Strictly asserts `irq_cov_bitmap === 8'hFF` (8/8 bins hit: `000, 001, 010, 011, 100, 101, 110, 111`).
- **Mutation Proof (`SOC-M03`)**: Wrong-priority mutant `irq_pend <= (irq_pend | hw_set) & ~w1c_clr;` is deterministically caught (`CHECKER_FAIL: Actual DUT IRQ collision`) on both Icarus Verilog and Verilator.
