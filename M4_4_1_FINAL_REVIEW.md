# M4.4.1 Final Assessment Evidence Hotfix — Technical Review

- **Branch**: `feature/m4-learning-quality`
- **Baseline SHA**: `19ec5efdc2782a95a01fde37350f4d1e21169de5`
- **Scope**: Release-Freeze scoped hotfix (`P0-01`, `P0-02`, `P1-01`, `P0-03`). Zero changes to the 7 reviewed chapters, zero auto-sign-off, zero new features, zero M5 work, zero merge/deploy.

## Closed Hotfix Items
1. **P0-01 Mutation Classification Alignment (`scripts/lib/mutationEngine.mjs`, `competencyMatrix14.js`, `learningProfileStorage.js`)**:
   - Unified canonical outcome schema on `classification` while retaining backward-compatible legacy `status` support.
   - `resolveCanonicalMutantClassification()` rejects `classification` vs `status` contradictions, rejects all 9 non-qualifying states (`TIMEOUT`, `COMPILE_ERROR`, `INFRA_ERROR`, `SIMULATION_ERROR`, `RESOURCE_ERROR`, `INVALID_TESTBENCH`, `UNEXECUTED`, `EQUIVALENT_REVIEW_REQUIRED`, `UNKNOWN`), strictly accepts only `DETECTED` and `SURVIVING`, and enforces `detected` boolean consistency.
   - `isValidMutationReport()` recomputes `detectedCount`, `executedMutantCount`, `executionCompleteness`, and `mutationScore` directly from per-mutant outcomes rather than trusting summary fields.
   - `learningProfileStorage.js` preserves canonical per-mutant `outcomes` across Export/Import, Backup/Restore, and Reload.
2. **P0-02 Mandatory Human Review Binding (`competencyMatrix14.js`)**:
   - `isVerifiedFinalAssessment()` strictly requires all 5 human review fields (`reviewer`, `reviewId`, `reviewedAt`, `reviewedRunId`, `reviewedTbHash`) AND strictly enforces `reviewedRunId === simulationEvidence.runId` and `reviewedTbHash === submittedTbHash === executedTbHash`.
   - Added `classifyFinalAssessmentReviewState()`: legacy records without binding fields preserve history as `LEGACY_UNBOUND` and never earn formal qualification.
3. **P1-01 Actual DUT-Sampled 8-Bit IRQ Cross Coverage (`projects/mini_soc/tb_ref.sv`)**:
   - Replaced loop-indexed tracking with a continuous `posedge clk` DUT signal monitor sampling `{dut.irq_pend[0], dut.hw_set[0], dut.w1c_clr[0]}`, verifying `next_pending = (prev_pending & ~w1c_clr) | hw_set` on every cycle, populating `irq_cov_bitmap[7:0]`, and asserting `irq_cov_bitmap === 8'hFF` (including `{0,1,1}` without premature Timer firing) while keeping `SOC-M03` wrong-priority detection 100% intact on both Icarus and Verilator.
