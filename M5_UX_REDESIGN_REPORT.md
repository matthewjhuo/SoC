# M5 — Learning Experience & UI/UX Redesign Report

- **Branch**: `feature/m5-ux-redesign`
- **Base Commit (`main`)**: `dc95b5f8fd24fde5e1596b6e08eda610ef0826e9`
- **Governance Red Lines Preserved**:
  - `164/164` human-signed chapters untouched (`0 pending`, `0 staleHashes`, `0 overlapPending`)
  - `287` chapters & `1,530` chapter quizzes dynamically calculated
  - `22/22` Mandatory Cross-Simulation (Icarus + Verilator), `12/12` Mutation Detection, and all M1–M4 assessment integrity gates intact
  - Zero fabricated simulation `PASS`, Remote Runner remains `BLOCKED`, 100% offline PWA preserved

---

## Summary of Implemented Tracks (M5-01 through M5-06)

### M5-01 — Diagram & Waveform Readability (P0)
- **Files**: `sv-uvm-app/src/components/MermaidChart.jsx`, `sv-uvm-app/src/components/MermaidChart.css`, `sv-uvm-app/src/components/WaveformViewer.jsx`
- **Upgrades**:
  - Auto-fill available container width based on SVG `viewBox` aspect ratio (verified `fnd-ch11` Self-Checking Testbench renders at `768px` wide instead of cramped center box).
  - Enforced `>= 14px` typography (`15px` Mermaid base, `14.5px` SVG text/node labels, `14px` edge labels).
  - Added mouse wheel zoom (`Ctrl+Wheel` inline / direct wheel in fullscreen, `50%–300%`), pointer drag-to-pan, mobile two-finger pinch-zoom, and direct click-to-fullscreen modal (`Esc` / `+` / `-` / `0` keyboard shortcuts).
  - Added pure-presentation semantic signal-path coloring (`Clock` cyan, `Reset` amber, `Data/DUT` emerald, `Verification` violet, `Error/Assert` rose) with inline color legend.
  - Added fullscreen modal & wheel zoom to `WaveformViewer.jsx`.

### M5-02 — Immersive Reading Mode (P0)
- **Files**: `sv-uvm-app/src/utils/readingPreferences.js`, `sv-uvm-app/src/pages/ChapterPage.jsx`, `sv-uvm-app/src/components/CodeBlock.jsx`, `sv-uvm-app/src/App.jsx`
- **Upgrades**:
  - **Focus Mode**: One-click hide/show sidebar (`localStorage` persisted, with floating exit chip).
  - **Typography Controls**: Custom font size (`14–22px`) & line height (`1.6` / `1.75` / `1.95`) + live reading progress percentage pill.
  - **Floating Right-Side ScrollSpy TOC**: Sticky desktop chapter outline tracking active section on scroll.
  - **CodeBlock Fullscreen Mode**: One-click fullscreen code reader (`Esc` to exit).
  - **Text Highlight & Note Capture**: Selecting text in `.chapter-content` reveals one-click highlight & note sync, persisted offline per chapter.
  - **Split-Screen Lab Mode**: Side-by-side chapter prose + primary RTL/SV Lab pane with direct Playground launcher.

### M5-03 — Personalized Home & Chinese-First Sidebar (P1)
- **Files**: `sv-uvm-app/src/utils/chapterTitleFormat.js`, `sv-uvm-app/src/components/Sidebar.jsx`, `sv-uvm-app/src/pages/HomePage.jsx`
- **Upgrades**:
  - **HomePage 3-Card Focus Hub**: Prioritizes (1) 繼續學習, (2) 今天的學習任務, and (3) 目前能力與進度 above the fold; secondary tools cleanly grouped below.
  - **Chinese-First Sidebar**: Presentation-only title parser renders Chinese title on line 1 (up to 2 lines, untruncated), English terminology on line 2 + hover tooltip, plus completion (`✓`) and quiz pass (`Q`) badges across all 287 chapters without modifying any signed JSON files.

### M5-04 — Playground IDE Workspace (P1)
- **Files**: `sv-uvm-app/src/pages/VerificationPlaygroundPage.jsx`
- **Upgrades**:
  - Refactored into a VS Code / EDA Playground 3-pane IDE layout: Slim top command bar (`Simulator`, `Compile`, `Run & Grade`, `Stop`, pane toggles), Left pane (`Project`, `Files`, `Specification`), Center pane (`RTL / TB CodeMirror 6 Editor`), Right pane (`Assessment Mode`, `Verification Plan`, `RTL Mutants`), and Bottom Dock (`Console`, `Test Results`, `Waveform Viewer`, `Evidence Summary`).
  - Setup Wizard automatically collapses once Local Runner connects or when dismissed.

### M5-05 & M5-06 — Mobile Polish, Design Tokens & Regression Tests (P2)
- **Files**: `sv-uvm-app/src/index.css`, `sv-uvm-app/tests/m5_ux_redesign.test.mjs`, `sv-uvm-app/package.json`
- **Verification**:
  - Tier 1 Unit & Data Quality Suite: **PASS** (including 3/3 new `m5_ux_redesign.test.mjs` tests + 13,774/13,774 data checks + 164/164 rights gate + 0 hygiene violations).
  - Real-Browser M5 UX E2E: **6/6 PASS** (`0` console errors, `0` page errors, `0px` horizontal overflow across `375px`, `390px`, and `430px`).
