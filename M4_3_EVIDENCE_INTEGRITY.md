# M4.3 Evidence Integrity Specification (P0-04, P0-05, P0-06)

## 1. Strict Project Evidence (`isVerifiedCreditedProject`)
- `record.projectId` must exist and strictly match the map key `projectId`.
- **Mode-Aware Controlled Reference Replacement**:
  - `rtl-challenge`: requires `submittedRtlHash === executedRtlHash` (allows `executedTbHash` to be trusted Reference Grader TB).
  - `verification-challenge`: requires `submittedTbHash === executedTbHash` (allows `executedRtlHash` to be Golden DUT), requires explicit finite numeric `mutationScore` in `[75, 100]` (NEVER falls back to `score`), and validates `mutationReport` (`requiredMutantCount === executedMutantCount`, `executionCompleteness === 100`, `goldenDutPassRate === 100`, `passed === true`, and `detectedCount / requiredMutantCount * 100` consistent with `mutationScore`).
- `runId` deduplication prevents duplicate evidence from inflating Level 4.

## 2. Strict Final Assessment Evidence (`isVerifiedFinalAssessment`)
- Rejects boolean-only records.
- Requires valid `dutId`, `qualified === true`, `creditGranted === true`, verified provenance, non-revoked/non-stale state, all 3 deliverables, complete `simulationEvidence` (`runId`, non-future `timestamp`, `graderVersion`, `simulatorVersion`, valid 64-hex `submittedTbHash === executedTbHash`, `executedRtlHash`, `verificationStatus === 'PASS'`, `creditGranted === true`, valid `mutationReport`), AND complete human review record (`humanReviewCompleted === true`, `reviewStatus === 'APPROVED'`, non-empty `reviewer`, `reviewId`, valid non-future `reviewedAt`).
- **Honest LocalStorage Disclaimer**: Offline-imported Browser LocalStorage JSON is transparently distinguished from verified live execution and is never claimed to be tamper-proof third-party certification.

## 3. Independent Final Assessment Rubric (`deriveIndependentFinalRubricEvidence`)
- `stimulus-quality`: derived strictly from `dynamicEvidence.scenariosPassed` count (missing => `null` / `Not Assessed`).
- `scoreboard-ref-model`: derived strictly from `dynamicEvidence.scoreboardChecksExecuted` (missing => `null` / `Not Assessed`).
- `assertion-checker`: derived strictly from `dynamicEvidence.assertionChecksExecuted` (missing => `null` / `Not Assessed`).
- `debugging`: derived strictly from `mutationReport.mutationScore` when completeness & Golden pass are 100% (missing => `null` / `Not Assessed`).
- Human-review criteria (45% weight) stay strictly `PENDING_REVIEW`; unsupported coverage (10% weight) stays `NOT_ASSESSED`.
