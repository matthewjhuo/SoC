# VCD Waveform Viewer Specification (`WAVEFORM_VIEWER_SPEC.md`)

> **Parser**: `sv-uvm-app/src/utils/vcdParser.js`  
> **UI Component**: `sv-uvm-app/src/components/WaveformViewer.jsx`  
> **Tests**: `sv-uvm-app/tests/playground_suite.test.mjs` (§4 VCD Parser Tests)

---

## 1. MVP Capabilities

- **Real VCD Data Source**: Parses actual IEEE 1364 VCD output (`sim.vcd`) produced by Icarus Verilog or Verilator. Never substitutes synthetic/pre-recorded waveforms when unexecuted.
- **Signal Tree & Selection**: Parses `$scope` / `$upscope` / `$var` hierarchy; auto-selects core FIFO signals (`clk`, `rst_n`, `wr_en`, `rd_en`, `wr_data`, `rd_data`, `full`, `empty`, `count`, `overflow_flag`, `underflow_flag`) with interactive checkboxes.
- **Zoom & Time Cursor**: `Zoom +`, `Zoom -`, `Fit`, and click-anywhere interactive yellow dashed time cursor with binary-search signal value readout (`getSignalValueAt()`).
- **Radix & X/Z Visualization**: Supports `Hex`, `Dec`, and `Bin` formatting; renders `X` in red (`#ef4444`) and `Z` in amber (`#f59e0b`).
- **Navigation**: Rising clock-edge navigation (`◀ Prev Clk`, `Next Clk ▶`) via `findAdjacentClockEdge()`, plus Failure Timestamp Navigation (`⚠ Jump Fail @<time>`) parsed from console `ERROR:`/`FAIL:`/`Assertion failed` logs.
- **Export**: One-click `Export VCD` download of the captured `sim.vcd`.

---

## 2. Large VCD Performance & Safeguards Evaluation

| Technique | Current M3 Implementation | Future Scaling Path (M4+) |
| :--- | :--- | :--- |
| **File Size Limits** | Enforced at both runner (`2 MB`) and parser (`MAX_VCD_BYTES = 2 MB`, `MAX_VCD_TIMESTAMPS = 50,000`) | Streamed range slicing from IndexedDB / local runner |
| **Virtualized Rendering** | Visible signal rows capped to 24 active selected signals per viewport | Windowed Canvas 2D renderer with horizontal time-slice culling |
| **Web Worker** | Evaluated: for typical learning VCDs (FIFO `sim.vcd` = 35 KB), synchronous parse takes `< 5 ms` | Offload `parseVcd()` to dedicated Web Worker when VCD > `512 KB` |
| **Incremental Parsing** | Line-by-line single-pass parser with early truncation guard | Chunked `ReadableStream` header-first + on-demand signal body parsing |
