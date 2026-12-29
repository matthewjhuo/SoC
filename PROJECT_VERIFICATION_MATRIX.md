# M4-06 Project Verification Matrix

| # | Project ID | Name | Golden Icarus (3 Seeds) | Mutants Detected | Key Verified Features | Limitations |
| :-: | :--- | :--- | :---: | :---: | :--- | :--- |
| 1 | `sync-fifo-v1` | Synchronous FIFO | PASS (3/3) | **12 / 12 (100%)** | Full/Empty/Count, Overflow/Underflow, Sim R/W, Wrap, Reset | IEEE covergroup `NOT_ASSESSED` on Icarus |
| 2 | `apb-regbank-v1` | APB Register Bank | PASS (3/3) | **5 / 5 (100%)** | Setup/Access, PREADY Wait, PSLVERR, RW/RO/WO/W1C/W1S, PSTRB | Single-subordinate APB4 educational model |
| 3 | `uart-ctrl-v1` | UART Controller | PASS (3/3) | **5 / 5 (100%)** | TX/RX Loopback, Parity + Error Injection, Framing Error, RX Overflow, Reset | Fixed integer BAUD_DIV (no fractional PLL) |
| 4 | `spi-ctrl-v1` | SPI Controller | PASS (3/3) | **5 / 5 (100%)** | CPOL/CPHA Modes 0–3, MSB/LSB, Clock Divider, Full Duplex, IRQ, Reset | Single-bit standard SPI (no QSPI/DDR) |
| 5 | `axi4lite-slave-v1` | AXI4-Lite Slave | PASS (3/3) | **5 / 5 (100%)** | AW-before-W, W-before-AW, Simultaneous, BREADY/RREADY Backpressure, WSTRB, SLVERR | Explicitly AXI4-Lite (no Full AXI4 bursts/IDs) |
| 6 | `mini-soc-v1` | Mini SoC Integration | PASS (3/3) | **5 / 5 (100%)** | Boot ID, SRAM, Control Reg, Timer + IRQ (W1C), Unmapped Error, Reset Recovery | Educational bus fabric (no cache coherency) |
