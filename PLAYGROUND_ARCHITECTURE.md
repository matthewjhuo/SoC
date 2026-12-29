# Verification Playground Architecture (`PLAYGROUND_ARCHITECTURE.md`)

> **Route**: `/playground` (lazy-loaded via `React.lazy()` in `sv-uvm-app/src/App.jsx`)  
> **UI Implementation**: `sv-uvm-app/src/pages/VerificationPlaygroundPage.jsx`

---

## 1. System Topology

```mermaid
flowchart LR
  UI["VerificationPlaygroundPage (/playground)"] --> CM["SvCodeEditor (CodeMirror 6, Lazy Chunk)"]
  UI --> WS["playgroundWorkspace.js (Auto-save / Export / Import)"]
  UI --> AD["simulationAdapter.js (Local | Remote | Demo)"]
  AD -->|"127.0.0.1 HTTP (Local Mode)"| RUN["scripts/local-sim-runner.mjs"]
  RUN -->|"shell:false, Isolated Temp Dir"| EDA["Icarus Verilog / Verilator"]
  RUN --> GR["scripts/lib/autoGrader.mjs (Independent Ref TB)"]
  EDA -->|"sim.vcd + logs"| RUN
  RUN -->|"RunEvidence + VCD"| UI
  UI --> WV["WaveformViewer.jsx + vcdParser.js"]
  UI -->|"PASS + Verified Provenance ONLY"| EV["learningProfileStorage.js (Schema v4)"]
```

---

## 2. Code Editor Evaluation: CodeMirror 6 vs. Monaco Editor (M3-02)

| Criterion | CodeMirror 6 (Selected) | Monaco Editor |
| :--- | :--- | :--- |
| **Bundle Size (Lazy Chunk)** | **~112 KB gzip** (entire Playground incl. Editor + VCD + FIFO; **0 KB** in main `index-*.js`) | ~2.5 – 4.0 MB gzip |
| **Mobile Compatibility** | Native touch, selection & IME on iOS Safari / Android Chrome | Officially unsupported on mobile touch devices |
| **Web Worker Requirement** | Zero mandatory worker bundles (100% clean PWA precache) | Requires multiple dedicated language/editor workers |
| **Offline Capability** | 100% offline, zero CDN, zero runtime fetches | Complex worker pathing in offline PWA/Capacitor |
| **SystemVerilog Highlighting** | Custom IEEE 1800 `StreamLanguage` tokenizer (`SvCodeEditor.jsx`) | Requires custom Monarch grammar |
| **Memory Usage** | ~5 – 15 MB | ~60 – 150 MB |
| **Licensing** | MIT (commercial clean-room safe) | MIT |

**Decision**: **CodeMirror 6** (`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`) is selected and strictly lazy-loaded inside `VerificationPlaygroundPage.jsx`. Verified by `scripts/verify-bundle-size.mjs`: `hasCodeMirrorInEntry === false`.

---

## 3. UI Panels & Responsive Layout

- **Specification Panel**: Frozen FIFO parameters, boundary behavior rules, 10-scenario Coverage Plan, and one-click **Buggy RTL Variant** loader (3 reproducible mutants).
- **File Explorer & Editor**: Multi-file tabs (`sync_fifo.sv`, `tb_sync_fifo.sv`), Undo/Redo, line numbers, compiler error line jump, auto-save (`localStorage`), Reset Workspace, JSON Export/Import.
- **Execution Bar**: Adapter selector (`Local Simulation Runner`, `Read-Only Demo Mode`, `Remote Runner`), Simulator selector (`Icarus Verilog`, `Verilator`), Independent Reference Grader toggle, `Compile`, `Run & Grade`, `Stop`, `Reset Workspace`.
- **Inspection Tabs**: `Simulation Console` (with clickable file:line error jumps), `Test Results` (10 scenarios + scoreboard/assertion counts), `Waveform Viewer` (real VCD), `Evidence Summary` (11 required audit fields).
- **Static GitHub Pages Compatibility**: Works 100% statically offline; when no local runner is attached, honestly reports `BLOCKED` or `NOT_RUN` (never simulates fake `PASS`).
