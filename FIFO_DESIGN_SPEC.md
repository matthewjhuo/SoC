# Synchronous FIFO Design Specification (`FIFO_DESIGN_SPEC.md`)

> **Project ID**: `sync-fifo-v1`  
> **Golden RTL**: `FIFO_GOLDEN_RTL` in `sv-uvm-app/src/data/fifoPlaygroundProject.js` (`sync_fifo.sv`)

---

## 1. Parameters & Interface

| Port / Parameter | Direction / Value | Width | Description |
| :--- | :---: | :---: | :--- |
| `DATA_WIDTH` | Parameter | `8` | Data payload width (default 8-bit) |
| `DEPTH` | Parameter | `16` | Number of FIFO entries (`ADDR_WIDTH = $clog2(DEPTH) = 4`) |
| `clk` | `input` | `1` | Rising-edge synchronous clock |
| `rst_n` | `input` | `1` | Active-low asynchronous reset (**highest priority**) |
| `wr_en` | `input` | `1` | Write enable request |
| `rd_en` | `input` | `1` | Read enable request |
| `wr_data` | `input` | `DATA_WIDTH` | Write payload |
| `rd_data` | `output` | `DATA_WIDTH` | Registered read payload (**1-cycle read latency**) |
| `full` | `output` | `1` | High when `count == DEPTH` |
| `empty` | `output` | `1` | High when `count == 0` |
| `count` | `output` | `$clog2(DEPTH)+1` (`5`) | Current occupancy (`0 .. 16`) |
| `overflow_flag` | `output` | `1` | Registered 1-cycle pulse on rejected overflow write |
| `underflow_flag` | `output` | `1` | Registered 1-cycle pulse on rejected underflow read |

---

## 2. Frozen Boundary & Timing Rules

1. **Reset Priority**: `rst_n == 0` asynchronously forces `wr_ptr = 0`, `rd_ptr = 0`, `count = 0`, `rd_data = 0`, `overflow_flag = 0`, `underflow_flag = 0`, `empty = 1`, `full = 0`, overriding simultaneous `wr_en` / `rd_en`.
2. **Read Latency**: **1-cycle synchronous registered read**. When `do_rd = rd_en && !empty`, `rd_data <= mem[rd_ptr]` updates on `posedge clk`.
3. **Full Boundary & Overflow Protection**:
   - `do_wr = wr_en && (!full || do_rd)`.
   - When `full && wr_en && !rd_en`: write is **ignored**, memory and `wr_ptr` remain unchanged, `count` stays `DEPTH`, and `overflow_flag <= 1'b1`.
4. **Empty Boundary & Underflow Protection**:
   - When `empty && rd_en`: read is **ignored**, `rd_ptr` and `rd_data` remain unchanged, and `underflow_flag <= 1'b1`.
5. **Simultaneous Read & Write (`wr_en && rd_en`)**:
   - **Mid-level (`!empty && !full`)**: Both read and write execute on the same clock edge; both pointers advance modulo `DEPTH`; `count` remains **unchanged**.
   - **Full (`full && wr_en && rd_en`)**: Pop frees a slot while push fills the freed slot (`do_rd = 1, do_wr = 1`); `count` remains `DEPTH`; `overflow_flag = 0`.
   - **Empty (`empty && wr_en && rd_en`)**: Write succeeds (`count` becomes `1`); read is ignored (`underflow_flag = 1`).
6. **Pointer Wrap-Around**: Both `wr_ptr` and `rd_ptr` increment modulo `DEPTH` (`15 → 0`). `full` and `empty` are derived from the 5-bit `count`, never from `wr_ptr == rd_ptr` alone.
