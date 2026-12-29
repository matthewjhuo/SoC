# M4-06C Coverage Evidence Specification

Seven coverage dimensions are strictly separated in `sv-uvm-app/src/data/verificationProjects.js`:
1. **Requirement Coverage** — supported on Icarus & Verilator
2. **Scenario Coverage** — supported on Icarus & Verilator
3. **Boundary Coverage** — supported on Icarus & Verilator
4. **Checker Execution Coverage** — supported on Icarus & Verilator
5. **Mutation Detection Coverage** — supported on Icarus & Verilator
6. **IEEE Functional Coverage (`covergroup`)** — `score: null, status: 'NOT_ASSESSED'` on Icarus (never conflated with scenario counters!)
7. **Code Coverage (Line/Toggle/FSM)** — `score: null, status: 'NOT_ASSESSED'` unless explicitly collected with Verilator `--coverage` or commercial EDA.
