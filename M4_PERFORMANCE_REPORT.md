# M4 Performance & Bundle Budget Report

- All new M4 pages (`/fundamentals`, `/first-rtl-lab`, `/eda-setup`, `/portfolio`) are strictly lazy-loaded via `React.lazy()` in `sv-uvm-app/src/App.jsx`.
- CodeMirror 6 remains excluded from the home page main chunk.
- Existing `scripts/verify-bundle-size.mjs` budget gate is preserved untouched without raising limits.
- Web Worker off-main-thread VCD parsing (`vcdParser.worker.js`) remains intact.
