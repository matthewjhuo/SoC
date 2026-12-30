# M4.2 Evidence Integrity Specification (P0-01, P0-02, P0-03)

## 1. Single Authoritative Score Extraction (`extractCanonicalRunScores`)
- **Verification Challenge**: Score is extracted exclusively from `runEvidence.mutationReport.mutationScore` (rounded to 2 decimal places). Missing or non-finite values yield `score: null, mutationScore: null` (`Not Assessed`) — **never** `100`.
- **RTL Challenge**: Score is extracted from `normalizedScore`, `score`, or `passedScenarios / totalScenarios * 100`; missing values yield `null`.
- **Cross-Layer Consistency**: The exact same numeric value flows from Local Runner -> `playgroundRuns[]` -> `projectEvidence[projectId]` -> `computeFourteenDimensionCompetency()` -> `buildPortfolioPayload()` -> Unified Export/Import & Reload.

## 2. Mandatory Simulation Project Evidence Schema (`isVerifiedCreditedProject`)
Simulated independent project evidence (`Local Simulation Verified` / `Remote Simulation Verified`) is accepted for Level 3–5 and DV Competency **only** when ALL fields are present and valid:
- `projectId` (known registry ID, matching map key)
- `assessmentMode` (`'rtl-challenge'` | `'verification-challenge'`)
- `runId` (non-empty string; deduplicated across projects so a single run cannot inflate Level 4)
- `executionTimestamp` (valid ISO-8601 date, not in the future beyond 60s skew, not older than `maxAgeDays`)
- `submittedRtlHash`, `submittedTbHash`, `executedRtlHash`, `executedTbHash` (all valid 64-hex SHA-256 digests)
- `graderVersion`, `simulatorVersion` (non-empty strings)
- `verificationStatus === 'PASS'`, `creditGranted === true`, `competencyVerified === true`
- `score` (finite number in `[0, 100]`), `revoked !== true`, `stale !== true`, `compiled !== false`
- No contradiction (`verification-challenge` with `mutationScore < 75` rejected)

`Instructor Reviewed` uses an explicit manual specification requiring `reviewId`, `reviewer`, and valid non-future `reviewedAt`.

## 3. Fail-Closed Storage Invariants (`recordStudentLabExecution` & `sanitizeLabExecutions`)
- Missing `provenance` defaults to `'Self-Reported'` (never `'Local Simulation Verified'`).
- Missing `assessmentMode` defaults to `null` (never `'rtl-challenge'`).
- `creditGranted` defaults to `false` unless explicit `true` + verified provenance + independent mode + `runId` + `sourceHash`.
- Enforced identically on write, read, reload, `migrateStorageV1ToV2`, and `importUnifiedProgressJson`.
- **Honest Storage Disclaimer**: Browser LocalStorage is a local persistence mechanism only and is never represented as a tamper-proof third-party credential.
