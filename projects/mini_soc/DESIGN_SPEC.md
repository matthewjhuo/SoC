# Mini SoC Integration — Design Specification & Verification Plan (M4.2 P0-05 + P0-06)

## 1. Architecture & Block Diagram
```
  Host BFM (req/we/addr/wdata/ack/rdata/err)
        │
        ├──► 16x32-bit SRAM (0x000..0x03C, 1-cycle)
        │
        └──► soc_apb_bridge (True 3-State APB4 FSM: APB_IDLE -> APB_SETUP -> APB_ACCESS)
                   │  PSEL / PENABLE / PREADY / PSLVERR / PADDR / PWRITE / PWDATA / PRDATA / PSTRB
                   ▼
             soc_interconnect (Address Decode & Wait-State Generator, 0..3 wait cycles)
              ├──► SysReg + Clk/Rst Ctrl (0x100..0x10C) — 2-stage reset sync + periph clk_en
              ├──► Timer Subsystem       (0x200..0x208) — reloadable counter + IRQ[0]
              ├──► IRQ Controller        (0x300..0x304) — MASK + W1C PENDING (HW-set priority)
              ├──► soc_uart_ctrl         (0x400..0x40C) — Real TX/RX serial FSM, baud div, parity, IRQ[1]
              └──► soc_spi_ctrl          (0x500..0x50C) — Real SCLK/MOSI/MISO/CS_N FSM, Modes 0..3, IRQ[2]
```

## 2. APB4 Bridge FSM Rules (P0-05)
- `APB_IDLE`: `PSEL=0, PENABLE=0`. Latches `PADDR, PWRITE, PWDATA, PSTRB` on `req` and transitions to `APB_SETUP`.
- `APB_SETUP`: `PSEL=1, PENABLE=0` for exactly 1 cycle; transitions to `APB_ACCESS`.
- `APB_ACCESS`: `PSEL=1, PENABLE=1`; holds control signals strictly stable while `!PREADY`; completes transfer when `PSEL && PENABLE && PREADY`.
- All peripheral side effects (register writes, W1C clears, UART TX trigger, UART RX pop, SPI start) are strictly qualified by `apb_xfer = psel && penable && pready`.

## 3. Register Map
| Address | Name | Access | Description |
| :--- | :--- | :--- | :--- |
| `0x000..0x03C` | `SRAM[0..15]` | RW | 16 × 32-bit internal SRAM |
| `0x100` | `SYS_CTRL` | RW | System control register (reset `0`) |
| `0x104` | `BOOT_ID` | RO | Fixed Boot ID `32'h534F_4306` |
| `0x108` | `CLK_EN` | RW | Peripheral clock enables `[0]=TMR, [1]=UART, [2]=SPI` (reset `3'b111`) |
| `0x10C` | `APB_WAIT` | RW | Configurable APB wait-state count `0..3` (reset `0`) |
| `0x200..0x208` | `TMR_EN/RELOAD/COUNT` | RW/RO | Reloadable timer generating `IRQ[0]` |
| `0x300..0x304` | `IRQ_MASK/PEND` | RW/W1C | Interrupt mask & W1C pending (`[0]=TMR, [1]=UART, [2]=SPI`) |
| `0x400..0x40C` | `UART_TX/RX/STAT/CFG` | WO/RO/RW | Real serial UART (`BAUD_DIV=4`, parity, framing error, loopback) |
| `0x500..0x50C` | `SPI_TX/RX/STAT/CFG` | WO/RO/RW | Real serial SPI (CPOL/CPHA, MSB/LSB, clk_div, loopback) |

## 4. Verification Plan & Mutation Suite
- **Protocols & Monitors**: Host BFM, APB4 Protocol Checker (verifies SETUP→ACCESS ordering, no `PENABLE` without `PSEL`, stable control during wait states), UART Serial Monitor (`uart_tx_pin`), SPI Serial Monitor (`spi_sclk`, `spi_cs_n`), IRQ Monitor, E2E Scoreboard, and VCD dump (`mini_soc_wave.vcd`).
- **Mutants (`SOC-M01`..`SOC-M05`)**: Boot ID corruption, IRQ mask bypass, W1C failure, PSLVERR suppression, and APB SETUP-phase bypass (`SOC-M05`).
