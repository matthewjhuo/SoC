# M4-06 Verification Project Architecture

All 6 industry-oriented verification projects share a unified architecture:
1. **Original Educational RTL** (`projects/<name>/dut.sv` or `fifoPlaygroundProject.js`) — 100% original SystemVerilog, zero proprietary/third-party IP.
2. **Independent Reference Testbench & Scoreboard** (`projects/<name>/tb_ref.sv`) — supports deterministic `+SEED=<N>` randomization, directed + boundary + negative tests, and explicit `CHECKER_FAIL` / `PASS:` reporting.
3. **Mutation Engine** (`scripts/verify-fifo-project.mjs` + `scripts/verify-m4-projects.mjs`) — injects technically meaningful RTL faults; NEVER counts compile errors or timeouts as detected bugs.
4. **4 Verification Modes** (`demonstration`, `guided-lab`, `rtl-challenge`, `verification-challenge`) integrated with M3.2.1 fail-closed `evaluateCreditEligibility()`.
5. **Local Runner Security** (`127.0.0.1` only, `shell: false`, timeout/output/size caps, process tree cleanup; NOT claimed as OS-level production sandbox).
