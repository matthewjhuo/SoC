# M4.4 Mini SoC Protocol Coverage Report (P1-02)

## 1. SPI 8/8 Full Cross Matrix (`CPOL × CPHA × Bit Order`) — External Slave BFM
Executed in `projects/mini_soc/tb_ref.sv` (`loopback=0`, non-loopback full-duplex):
| Case | CPOL | CPHA | Bit Order | Checks Verified (Idle SCLK, CS_N, 16 SCLK Edges, MOSI, MISO, IRQ) |
| :--- | :---: | :---: | :---: | :--- |
| Mode 0 MSB | 0 | 0 | MSB | PASS (Icarus + Verilator) |
| Mode 0 LSB | 0 | 0 | LSB | PASS (Icarus + Verilator) |
| Mode 1 MSB | 0 | 1 | MSB | PASS (Icarus + Verilator) |
| Mode 1 LSB | 0 | 1 | LSB | PASS (Icarus + Verilator) |
| Mode 2 MSB | 1 | 0 | MSB | PASS (Icarus + Verilator) |
| Mode 2 LSB | 1 | 0 | LSB | PASS (Icarus + Verilator) |
| Mode 3 MSB | 1 | 1 | MSB | PASS (Icarus + Verilator) |
| Mode 3 LSB | 1 | 1 | LSB | PASS (Icarus + Verilator) |

## 2. IRQ HW-Set vs SW-W1C Same-Clock-Edge Collision 8/8 Truth Table
Design specification: `next_pend = (prev_pend & ~w1c) | hw_set` (HW set has priority over simultaneous SW W1C).
- All 8 combinations `(prev_pend, hw_set, w1c) ∈ {0,1}³` executed deterministically on the exact APB W1C transfer completion edge (`TMR_RELOAD=0`).
- **Wrong-Priority Mutant Proof (`SOC-M03`)**: Mutating RTL to `irq_pend <= (irq_pend | hw_set) & ~w1c_clr;` is deterministically caught (`CHECKER_FAIL: IRQ truth table row (prev=0,hw=1,w1c=1) expected 1 got 0`) — 100% detected!
- Retained full APB4 FSM (wait states, back-to-back, `PSLVERR`, `SOC-M05` SETUP bypass), UART loopback + external Parity/Framing error injection, Timer, and mid-transaction Reset recovery.
