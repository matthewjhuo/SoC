# Real Browser-to-Runner E2E & Waveform Performance Report (`REAL_RUNNER_E2E_REPORT.md`)

> **E2E Suite**: `sv-uvm-app/tests_e2e/run-real-runner-e2e.mjs` (ZERO mocks; live `127.0.0.1:4179` runner + real `dist` build + real headless Chrome CDP)  
> **VCD Benchmark Suite**: `scripts/benchmark-vcd-parser.mjs` (`docs/evidence/vcd-benchmark-evidence.json`)

---

## 1. Real Browser-to-Runner E2E Scenarios (14 / 14 Live Scenarios, M3.1-06)

| ID | Scenario | Verified Behavior |
| :---: | :--- | :--- |
| `RR-01` | Runner Health Check | Browser probes `GET /api/health` on live `127.0.0.1:4179` runner → displays `Connected (127.0.0.1)` |
| `RR-02` | Compile Success | Real `iverilog -g2012` compiles default FIFO → `Status: NOT_RUN` (compile-only) |
| `RR-03` | Compile Failure | Broken syntax triggers real `iverilog` error → `Status: COMPILE_ERROR` + clickable `Jump sync_fifo.sv:` button |
| `RR-04` | Golden FIFO Simulation | Student-modified RTL in `rtl-challenge` passes 10/10 Reference Grader scenarios → `Status: PASS` |
| `RR-05` | Buggy RTL Detection | Loading `MUT-01` (Overflow Corruption) → real Icarus simulation catches defect → `Status: FAIL` |
| `RR-06` | Student TB Assessment | `verification-challenge` executes student TB against Golden DUT + all 12 Mutants → `Mutation Score 100%` |
| `RR-07` | VCD Loading | Real `sim.vcd` parsed & rendered in `<svg aria-label="VCD Waveform Canvas">` |
| `RR-08` | Signal Selection | Toggling Signal Tree checkbox dynamically updates active visible signal count |
| `RR-09` | Failure Timestamp Navigation | Real `MUT-01` `ERROR:` / `Assertion` logs surfaced in Simulation Console |
| `RR-10` | Simulation Stop | Live `POST /api/stop` cancellation endpoint verified |
| `RR-11` | Evidence Persistence | Schema `v5` `soc_learning_profile_v2` persists across full page reload |
| `RR-12` | Dashboard Synchronization | `/dashboard` reflects synchronized Playground verified evidence |
| `RR-13` | Workspace Recovery | Auto-saved workspace persists across reload; `Reset Workspace` cleanly restores default |
| `RR-14` | Demo Credit Prevention | Default Golden RTL in `demonstration` mode grants **zero** `projectEvidence` completion credit |

Runner server, static `dist` server, Chrome process, and temporary workspaces are deterministically torn down in `finally`.

---

## 2. Waveform Parser Web Worker & 8-Case Benchmark Results (M3.1-09)

Web Worker off-main-thread parsing is implemented in `sv-uvm-app/src/workers/vcdParser.worker.js` and automatically activated by `WaveformViewer.jsx` for VCD payloads `>= 64 KB` (preserving instant synchronous parsing for small VCDs).

| Benchmark Case | Size (Bytes) | Signals | Timestamps | Parse Time | Render Est. | Memory Delta | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Small VCD (~35 KB) | 35,851 | 12 | 2,135 | **2.38 ms** | 0.10 ms | 1,360 KB | **PASS** |
| 512 KB VCD | 524,299 | 16 | 28,143 | **18.83 ms** | 0.06 ms | 7,202 KB | **PASS** |
| 1 MB VCD | 1,048,579 | 24 | 50,000 (cap) | **28.21 ms** | 0.06 ms | 14,794 KB | **PASS** |
| 2 MB VCD (limit boundary) | 1,996,814 | 24 | 50,000 (cap) | **34.73 ms** | 0.05 ms | 0 KB | **PASS** |
| Malformed VCD | 50 | 0 | 0 | **0.03 ms** | 0.00 ms | 2 KB | **REJECTED (`ok: false`)** |
| Large Signal Count (256) | 262,152 | 256 | 13,088 | **5.95 ms** | 0.03 ms | 10,656 KB | **PASS** |
| Long Simulation Time (50k) | 868,024 | 6 | 50,000 | **14.54 ms** | 0.01 ms | 36,341 KB | **PASS** |
| Unknown X/Z Values | 65,548 | 12 | 3,819 | **2.44 ms** | 0.01 ms | 2,934 KB | **PASS** |
