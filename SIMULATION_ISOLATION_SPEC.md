# Local Simulation Runner Isolation & Security Specification (`SIMULATION_ISOLATION_SPEC.md`)

> **Implementation**: `scripts/local-sim-runner.mjs`  
> **Tests**: `sv-uvm-app/tests/playground_suite.test.mjs` (§3 Isolation & Security Validation)

---

## 1. Network & Deployment Boundaries

- **Loopback-Only Bind**: The local runner binds strictly to `127.0.0.1` (default port `4179`), **never** `0.0.0.0` or any external interface.
- **CORS Allowlist**: Only `http://localhost:*` and `http://127.0.0.1:*` origins are permitted.
- **No Public Deployment**: No remote execution API is deployed to the public internet, and zero paid cloud resources are provisioned. GitHub Pages remains 100% static.

---

## 2. Sandbox & Execution Controls (`RUNNER_LIMITS`)

| Control | Enforcement Mechanism | Limit |
| :--- | :--- | :--- |
| **Isolated Workspace** | Per-run temporary directory `.tmp/sim-runs/run-<uuid>/` | Created per run, cleaned up in `finally` |
| **No Arbitrary Shell** | `child_process.spawn(..., { shell: false })` ONLY; browser cannot specify binaries or shell strings | Strictly `iverilog`, `vvp`, `verilator`, `V<top>` |
| **Restricted Filenames** | Regex `/^[A-Za-z0-9_-]+\.(sv\|svh\|v\|vh)$/` | Rejects `..`, `/`, `\`, hidden files, `.sh`/`.py`/`.c` |
| **Static Source Sanitizer** | Rejects `$system(...)`, `` `include `` with `..`/`/`/`\`, `$readmemh`/`$readmemb`/`$fopen` with absolute/parent paths | Fail-closed before writing files to disk |
| **Workspace Size Caps** | Max files, per-file byte limit, total workspace byte limit | `8` files / `64 KB` per file / `256 KB` total |
| **Execution Timeouts** | Hard `SIGKILL` timer per subprocess | Compile `15s` (`30s` Verilator) / Sim `10s` |
| **Output & VCD Caps** | Bounded stdout/stderr accumulator + VCD file size check | Logs `256 KB` / VCD `2 MB` |
| **Relative CLI Paths** | Simulator invoked with `cwd: workDir` and relative filenames only | No host absolute paths leaked to simulator |
