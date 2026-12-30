# M4.2 Mini SoC Real Peripheral Integration Report (P0-06)

## 1. Architecture Upgrade (`projects/mini_soc/dut.sv`)
Replaced register-level loopback stubs (`uart_rx_data <= pwdata`, `spi_rx_data <= pwdata`) with real integrated serial peripheral controllers behind a true 3-state APB4 bridge:
- **`soc_clk_rst_ctrl`**: 2-stage reset synchronizer + independent clock-enable gating (`tmr_clk_en`, `uart_clk_en`, `spi_clk_en`).
- **`soc_apb_bridge`**: True 3-state AMBA APB4 FSM (`APB_IDLE -> APB_SETUP -> APB_ACCESS`) with configurable wait states (`0x10C`).
- **`soc_uart_ctrl` (`0x400..0x40C`)**: Real TX/RX serial FSM (`BAUD_DIV=4`), start/stop bits, even/odd parity, framing error, overflow, configurable serial loopback (`uart_tx_pin -> uart_rx_in`), and RX interrupt (`IRQ[1]`).
- **`soc_spi_ctrl` (`0x500..0x50C`)**: Real SPI serial engine (`SCLK`, `MOSI`, `MISO`, `CS_N`), Modes 0–3 (`CPOL`/`CPHA`), MSB/LSB first, clock divider, serial loopback (`spi_mosi -> spi_miso_in`), and transfer-complete interrupt (`IRQ[2]`).
- **Timer + W1C IRQ Controller (`0x200..0x304`)**: Hardware IRQ set takes priority over simultaneous software W1C clear (`(irq_pend & ~w1c_clr) | hw_set`).

## 2. Verification Environment & Scenarios (`projects/mini_soc/tb_ref.sv`)
- **Monitors & Scoreboard**: Host BFM, APB4 Protocol Checker, UART Serial Monitor (`uart_tx_pin` start-bit edges), SPI Serial Monitor (`spi_sclk` edges & `spi_cs_n` active cycles), IRQ Monitor, End-to-End SRAM/Peripheral Scoreboard, and VCD dump (`mini_soc_wave.vcd`).
- **Verified Scenarios (Icarus 3/3 seeds + Verilator CI)**:
  1. APB Write -> Real UART TX serial -> RX loopback -> `IRQ[1]` -> APB Read (`0x5A` with even parity)
  2. APB Write -> Real SPI serial transfer -> `IRQ[2]` -> APB Read (`0xC3`, Mode 0)
  3. Concurrent UART (`0xA7`) + SPI (`0x3D`) serial traffic
  4. Timer `IRQ[0]` firing during active SPI/UART transfers (`irq_pend[2:0] == 3'b111`)
  5. Reset during ongoing UART + SPI transfers with clean post-reset recovery
  6. Peripheral clock enable/disable (`CLK_EN=0` suppresses UART/SPI triggers; re-enable resumes)
  7. Unmapped address `PSLVERR` (`0x7FC`) + clean recovery
  8. W1C IRQ clear and simultaneous HW/SW collision protection
- **Mutation Testing**: 5/5 mutants detected (`SOC-M01`..`SOC-M05`, 100%), including `SOC-M05` (APB bridge skips SETUP phase).
