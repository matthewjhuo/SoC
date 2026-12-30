# Project 06: Mini SoC Integration — Design Specification & Verification Plan

## Block Diagram
```mermaid
flowchart LR
  HostBFM["Host BFM"] --> Interconnect["soc_interconnect (Address Decoder)"]
  ClkRst["soc_clk_rst_ctrl (2-Stage Reset Sync + Clock Gates)"] --> Interconnect
  Interconnect --> SRAM["SRAM (0x000..0x03C)"]
  Interconnect --> APB["soc_apb_bridge (0x100..0x5FF)"]
  APB --> SysReg["System RegBank (0x100..0x108)"]
  APB --> Timer["Timer (0x200..0x208)"]
  APB --> IRQ["IRQ Controller W1C (0x300..0x304)"]
  APB --> UART["UART Peripheral (0x400..0x408)"]
  APB --> SPI["SPI Peripheral (0x500..0x508)"]
  Timer --> IRQ
  UART --> IRQ
  SPI --> IRQ
```

## Register Map
- `0x000..0x03C`: 16×32-bit SRAM (RW)
- `0x100`: `SYS_CTRL` (RW, reset `0x0`)
- `0x104`: `BOOT_ID` (RO, `0x534F_4306`)
- `0x108`: `PERIPH_CLK_EN` (RW, bits `[2:0]` = `{spi, uart, tmr}`, reset `3'b111`)
- `0x200` / `0x204` / `0x208`: Timer `EN` / `RELOAD` / `COUNT`
- `0x300` / `0x304`: IRQ `MASK` / `PENDING` (W1C: `[0]=TMR, [1]=UART, [2]=SPI`)
- `0x400` / `0x404` / `0x408`: UART `TX_DATA` / `RX_DATA` / `STATUS`
- `0x500` / `0x504` / `0x508`: SPI `TX_DATA` / `RX_DATA` / `STATUS`
