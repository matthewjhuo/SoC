# Local Simulation Runner Isolation Report (`RUNNER_ISOLATION_REPORT.md`)

> **Implementation**: `scripts/local-sim-runner.mjs` (`ISOLATION_CAPABILITIES`, `RUNNER_LIMITS`)  
> **Status**: **Local Developer Runner ONLY — `productionSandboxReady: false`**

---

## 1. Honest 3-Layer Isolation Classification (M3.1-07)

### Layer 1: Application-Level Controls (Implemented)
- Strict filename allowlist (`/^[A-Za-z0-9_-]+\.(sv|svh|v|vh)$/`).
- Static HDL source sanitizer blocking `$system(...)`, `` `include `` with `..`/`/`/`\`, and `$readmemh`/`$readmemb`/`$fopen` with absolute or parent paths.
- Bounded size limits: request body `512 KB` (HTTP `413`), workspace `256 KB`, per-file `64 KB`, max `8` files, stdout/stderr `256 KB`, VCD `2 MB`.
- Concurrency & queue governance: `maxConcurrentJobs = 2`, `maxQueuedJobs = 4` (excess requests fail closed with `BLOCKED`).

### Layer 2: Process-Level Controls (Implemented)
- Zero shell invocation (`child_process.spawn(..., { shell: false })` ONLY; browser cannot specify binaries or shell strings).
- Per-run isolated temporary workspace (`.tmp/sim-runs/run-<uuid>/`) with guaranteed cleanup in `finally`.
- Hard execution timeouts (`15s` Icarus compile / `30s` Verilator compile / `10s` simulation) + **Process-Tree Termination** (`taskkill /T /F` on Windows, negative-PID process-group `SIGKILL` on POSIX) and `POST /api/stop` cancellation.
- Loopback-only HTTP bind (`127.0.0.1:4179`, never `0.0.0.0`) and localhost-only CORS.
- Resource usage telemetry recorded per run (`wallTimeMs`, `cpuUserMs`, `cpuSystemMs`, `peakOutputBytes`, `vcdBytes`, `outputTruncated`).

### Layer 3: OS-Level Isolation (`NOT_ENABLED_LOCAL_DEV`)
- **Not Implemented in M3.1**: The local Node runner does **not** run inside a Linux user/network/mount namespace, seccomp-bpf filter, cgroup v2 memory/CPU hard cap, or ephemeral container.
- **Explicit Disclaimer**: Because OS-level isolation is absent, `ISOLATION_CAPABILITIES.productionSandboxReady` is strictly `false`. This service **must never** be exposed to the public internet or used to execute untrusted multi-tenant code. Remote Runner remains `BLOCKED` and zero paid cloud infrastructure is provisioned.
