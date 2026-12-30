# M4.3 Mini SoC Protocol Verification Closure Report (P0-07)

## Verified Protocol Matrix (`projects/mini_soc/dut.sv` + `projects/mini_soc/tb_ref.sv`)
| Subsystem / Protocol | Verification Mechanism | Status (Icarus + Verilator) |
| :--- | :--- | :--- |
| **APB4 Bridge FSM** | True 3-state `APB_IDLE -> APB_SETUP -> APB_ACCESS`, back-to-back zero-wait, 2-wait-state stability (`apb_wait_cycles >= 4`), `PSLVERR` on `0x7FC` + recovery, `SOC-M05` SETUP-bypass mutant caught | **PASS** |
| **SPI Controller (Non-Loopback)** | External SPI Slave BFM on `ext_spi_miso` / `spi_mosi` (`loopback=0`), exercising all 4 modes (**Mode 0, 1, 2, 3**) & both **MSB-first / LSB-first**, checking both DUT RX (`slv_val`) and Slave BFM captured MOSI (`tx_val`) | **PASS** |
| **UART Controller (Fault Injection)** | Internal loopback (`0x5A`, even parity) PLUS external `uart_inject_frame` (`loopback=0`) injecting **Parity Error** (`stat[2]==1`) and **Framing Error** (`stop_bit=0`, `stat[3]==1`) | **PASS** |
| **Concurrent Traffic & IRQ W1C** | Concurrent Timer (`IRQ[0]`) + UART (`IRQ[1]`) + SPI (`IRQ[2]`), verifying `irq_pend[2:0] == 3'b111` and W1C deassertion | **PASS** |
| **Mid-Transaction Reset** | Async `rst_n=0` asserted during active `APB_SETUP` + ongoing UART & SPI transfers, followed by clean post-reset register & IRQ recovery | **PASS** |
| **Mutation Suite** | `SOC-M01`..`SOC-M05` (5/5 = 100% detected via `CHECKER_FAIL`) | **PASS** |
