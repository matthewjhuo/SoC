# Student Evidence & Schema v4 Specification (`STUDENT_EVIDENCE_SPEC.md`)

> **Version**: Profile Storage Schema `v4` / Recommendation Engine `2.0.0`  
> **Implementations**: `sv-uvm-app/src/utils/learningProfileStorage.js`, `sv-uvm-app/src/utils/recommendationEngine.js`  
> **Tests**: `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs`, `sv-uvm-app/tests/backward_compatibility.test.mjs`, `sv-uvm-app/tests/playground_suite.test.mjs`

---

## 1. M3-00C Learning Evidence Separation Correction

Per M2.1 technical review follow-up (M3-00C), **theoretical assessments are strictly separated from Project Evidence**:

| Dimension | Authoritative Data Sources | Notes |
| :--- | :--- | :--- |
| **1. Reading Evidence** | `progress.completed` | `0%` direct weight on Engineering Competency |
| **2. Knowledge Evidence** | `progress.quizzes` + `diagnosticResult` + **`protocolsMastered`** + **`examHistory`** | All theoretical quizzes, mock exams, and protocol mastery reside strictly here |
| **3. Lab Execution Evidence** | `progress.labExecutions` (`status === 'PASS'`) | Textbook L3/L4 qualification is NEVER counted as student lab completion |
| **4. Debug Evidence** | `progress.bugHuntSolved` | Hands-on waveform / bug-hunt solutions |
| **5. Project Evidence** | `progress.projectEvidence` (`status === 'completed'`) **ONLY** | Strictly completed Project Deliverables & verification results (e.g., `sync-fifo-v1`) |

### Mandatory Negative Test (Verified in `diagnostic_and_recommendation.test.mjs`)
- Input: `Knowledge = 100%`, `Mock Exam = Completed (2)`, `Protocol Mastery = 100% (5)`, `Lab Execution = 0`, `Debug = 0`, `Actual Project Completion = 0`
- Verified Output: `Project Evidence = 0`, `Practical Evidence = 0`, `Engineering Competency <= 40%`, `Tier = Theoretical-Only`.

---

## 2. Student Evidence Provenance Tiers (M3-07)

Every `labExecutions` and `projectEvidence` entry in Schema `v4` records an explicit provenance tier (`EVIDENCE_PROVENANCE_LEVELS`):
1. `Self-Reported`
2. `Local Simulation Verified`
3. `Remote Simulation Verified`
4. `Instructor Reviewed`

### Promotion Rule (`recordPlaygroundVerification`)
- Only Playground runs with `verificationStatus === 'PASS'` **AND** a verified provenance tier (`Local Simulation Verified`, `Remote Simulation Verified`, or `Instructor Reviewed`) promote `labExecutions[projectId]` and `projectEvidence[projectId]`.
- `Read-Only Demo Mode` (`NOT_RUN`), disconnected `BLOCKED`, `COMPILE_ERROR`, `TIMEOUT`, and `FAIL` runs are logged to `playgroundRuns` for auditability but **never** promote student evidence.

---

## 3. Non-Destructive Schema Migration (`v1 / v2 / v3 → v4`)

- Automatically creates a pre-migration backup snapshot in `soc_learning_backup_v2`.
- Preserves all legacy `v1`/`v2`/`v3` records (`completed`, `quizzes`, `wrongQuestions`, `bookmarks`, `diagnosticResult`, `bootcampTrack`, `labExecutions`, `projectEvidence`, entitlements).
- Records `migratedFromV3At` timestamp and initializes `playgroundRuns: []`.
- Full JSON export/import supports `schemaVersion` `1`, `2`, `3`, and `4`.
