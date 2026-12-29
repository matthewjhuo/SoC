# Unified Simulation Adapter Specification (`SIMULATION_ADAPTER_SPEC.md`)

> **Implementation**: `sv-uvm-app/src/utils/simulationAdapter.js`  
> **Tests**: `sv-uvm-app/tests/playground_suite.test.mjs`

---

## 1. Adapter Interface Contract

All simulation backends extend `BaseSimulationAdapter` and implement:
- `compile(req)` → compiles HDL workspace without running simulation
- `run(req)` → compiles, simulates, parses VCD, and optionally invokes the independent Auto Grader
- `stop()` → terminates active execution by `runId`
- `getStatus()` → returns current execution/verification status
- `getLogs()` → returns captured simulator stdout/stderr
- `getWaveform()` → returns raw VCD text from real simulation (or `null`)
- `getEvidence()` → returns structured `SimulationRunEvidence`

---

## 2. Supported Execution Modes

| Adapter Class | Mode ID | Behavior | Can Produce `PASS`? |
| :--- | :--- | :--- | :---: |
| `LocalSimulationAdapter` | `local-runner` | Connects to `http://127.0.0.1:4179` (`scripts/local-sim-runner.mjs`). If offline/refused, returns `BLOCKED`. | **Only on real connected simulator + Auto Grader PASS** |
| `RemoteSimulationAdapter` | `remote-runner` | Reserved interface for future authorized remote execution service. Returns `BLOCKED` while undeployed. | **No (BLOCKED in M3)** |
| `ReadOnlyDemoAdapter` | `read-only-demo` | Static offline / GitHub Pages inspection mode. Returns `NOT_RUN` with instructions to launch local runner. | **NEVER (`NOT_RUN`)** |

---

## 3. Mandatory Run Evidence Schema (11 Required Fields)

Every `compile()` and `run()` invocation produces all 11 fields (`REQUIRED_RUN_EVIDENCE_FIELDS`):
1. `runId` (UUID v4)
2. `sourceHash` (canonical LF SHA-256 of RTL)
3. `testbenchHash` (canonical LF SHA-256 of TB)
4. `simulator` (`icarus` | `verilator` | `none (read-only-demo)`)
5. `simulatorVersion` (exact version banner or `DISCONNECTED` / `NOT_DEPLOYED` / `N/A`)
6. `timestamp` (ISO-8601 UTC)
7. `exitCode` (integer or `null`)
8. `duration` (elapsed ms)
9. `expectedResult`
10. `actualResult`
11. `verificationStatus` (`PASS` | `FAIL` | `COMPILE_ERROR` | `TIMEOUT` | `UNSUPPORTED` | `BLOCKED` | `NOT_RUN`)

### Non-Negotiable Red Lines
- Pre-recorded outputs or waveforms are **never** disguised as live simulation results.
- Disconnected or demo adapters **never** return `PASS` and **never** promote student evidence.
