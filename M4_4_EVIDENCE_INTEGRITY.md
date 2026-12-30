# M4.4 Evidence Integrity Specification (P0-02, P0-03, P1-01)

## 1. Trusted Mutation Manifest (`sv-uvm-app/src/data/trustedMutationManifest.js`)
- `sync-fifo-v1`: **12** (`MUT-01`..`MUT-12`)
- `apb-regbank-v1`, `uart-ctrl-v1`, `spi-ctrl-v1`, `axi4lite-slave-v1`, `mini-soc-v1`: **5** each
- `final-credit-arbiter-v1`: **4** (`FA-M01`..`FA-M04`)
- `isValidMutationReport(projectId, mut, expectedScore)` never trusts submitted `requiredMutantCount`, enforces exact manifest count and ID set (when per-mutant outcomes exist), rejects `INFRA_ERROR`/`TIMEOUT`/`COMPILE_ERROR`/`SIMULATION_ERROR`/`UNEXECUTED`, and verifies `score === mutationScore` within 0.5%.

## 2. Final Assessment Evidence Binding (`isVerifiedFinalAssessment` & `saveFinalAssessmentRecord`)
- Strictly requires `dutId === 'final-credit-arbiter-v1'`.
- Strictly requires `simulationEvidence.timestamp <= reviewedAt` (rejects review earlier than simulation) and non-future/non-stale timestamps.
- Verifies `reviewedRunId === simulationEvidence.runId` and `reviewedTbHash === simulationEvidence.submittedTbHash` when bound.
- `saveFinalAssessmentRecord()` automatically clears prior `humanReviewCompleted`, `reviewer`, `reviewId`, `reviewedAt`, `reviewedRunId`, and `reviewedTbHash` whenever `tbSource`, `runId`, or `submittedTbHash` changes, resetting `reviewStatus` to `PENDING_REVIEW`.

## 3. Independent Debugging Rubric (`deriveIndependentFinalRubricEvidence`)
- Debugging NEVER derives from Mutation Score.
- Requires explicit 5-pillar `debuggingEvidence` (`failureReproduced`, `waveformAnalyzed`, `rootCauseIdentified`, `fixVerified`, `regressionConfirmed`); stays `null` (`Not Assessed`) when absent.
