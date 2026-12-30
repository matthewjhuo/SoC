# M4.3 Final Assessment Workflow & Browser E2E Report (P0-03, P0-05, P0-06)

- **Unified Endpoint**: Eliminated hardcoded port `4177` and direct `fetch()` in `sv-uvm-app/src/pages/PortfolioPage.jsx`. All simulation requests now route through `LocalSimulationAdapter` (`DEFAULT_LOCAL_RUNNER_URL = http://127.0.0.1:4179`, overridable via `soc_local_runner_url` for dynamic CI E2E ports).
- **Real Browser-to-Runner Portfolio UI E2E (`RR-24` in `tests_e2e/run-real-runner-e2e.mjs`)**:
  1. Navigates to `/portfolio` in real Chromium.
  2. Enters an independent SystemVerilog `tb_credit_arbiter` testbench into the UI editor.
  3. Clicks **"編譯並執行 Final Assessment 模擬 + Mutation Testing"**.
  4. Executes Golden DUT + 4 Mutants (`FA-M01`..`FA-M04`) on live `local-sim-runner.mjs` via `LocalSimulationAdapter`.
  5. Verifies `Mutation Score=100%`, `deliverables.testbench === true`, `reviewStatus === 'PENDING_REVIEW'`.
  6. Reloads `/portfolio`, performs localStorage Export/Import round-trip, and re-verifies `Testbench 實測證據：VERIFIED` with `PENDING_REVIEW` preserved.
- **Independent Rubric**: `deriveIndependentFinalRubricEvidence()` separates Stimulus Quality, Scoreboard/Ref Model, Assertion Checker, and Debugging with zero 4× copy of `mutScore`.
