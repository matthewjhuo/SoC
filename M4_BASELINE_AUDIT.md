# M4-00 Baseline Audit Report

- **Audit Date**: `2026-12-30`
- **Repository**: `matthewjhuo/SoC`
- **Reference Baseline**: `84603cbd4046521514178fefa18e4ea42176e1c3`
- **Actual `origin/main` HEAD**: `40f25a75f4574d3f62c8042def3fa536963edac5` (+1 commit: beginner UX polish, CI Run `52560884923` PASS)
- **M4 Branch**: `feature/m4-learning-quality`
- **External Review Patch Files**: `M4-01.patch`, `M4-01.md`, `SoC-Audit.mjs`, `SoC-Learning-Review.html` — all absent (`False`); implementing directly from authoritative M4 specification.

## 1. Programmatically Measured Baseline Metrics

| Metric | Baseline Value | Target (M4) |
| :--- | :--- | :--- |
| Total Chapters | **287** (Foundation 12, SV 147, UVM 117, SoC 11) | 287+ (dynamically computed) |
| Chapter Quizzes | **1,530** (Fnd 60, SV 755, UVM 605, SoC 110) | 1,530 (redesigned distractors) |
| Independent Diagnostic Questions | **20** | 20 (conservative placement messaging) |
| Quiz Unique Longest Correct Rate | **820 / 1,530 (53.59%)** | <= 35% |
| Quiz Tied Longest Correct | **80 / 1,530 (5.23%)** | Monitored |
| 100% Longest-Guessable Chapters | **117** (SV 70, UVM 47, Fnd 0, SoC 0) | **0** |
| Content Rights Approvals | **164 / 164 approved** (`0` stale) | Preserve unchanged; mark modified `pending-human-signoff` |
| Mandatory Cross-Sim (L4) | **22 / 22** (11 SoC + 11 Foundation) | Maintain >= 22/22 + new M4-06 projects |
| Verification Projects | **1** (Synchronous FIFO, 12 Mutants) | **6** (FIFO, APB RegBank, UART, SPI, AXI4-Lite, Mini SoC) |
| DV Competency Dimensions | **8** | **14** |
| Bootcamp Standard / Professional Hours | `169h` / `350h` (`learningPaths.js` had hardcoded `168`) | Dynamic `169h` / `350h` (Available vs Planned explicitly separated) |

## 2. Confirmed Baseline Defects (Reproduced Directly in Source)

1. **M4-01A Bootcamp Completion Leakage** (`sv-uvm-app/src/utils/recommendationEngine.js:274`):
   - `const completed = reqTotal > 0 && reqRead === reqTotal && reqQuizPassed === reqTotal;`
   - Allows `24/24` weeks completion with zero labs, zero assignments, zero projects, zero simulation evidence.
2. **M4-01B Cross-Path Evidence Leakage** (`sv-uvm-app/src/utils/recommendationEngine.js:74`):
   - Fallback `(totalExecutedLabsAll > 0 ? Math.min(100, totalExecutedLabsAll * 20) : 0)` leaks 5 Foundation PASS records into `100%` Lab Execution Score and `30%` Engineering Competency on unrelated paths.
3. **M4-01C Diagnostic Overclaim** (`sv-uvm-app/src/utils/diagnosticEngine.js:126-135`):
   - `levelLabel = '高階 SoC 驗證工程師水準'` and `'已具備一線 DV 能力'` from 20 multiple-choice questions without practical evidence.
4. **M4-01D Hardcoded `168` Hours** (`sv-uvm-app/src/data/learningPaths.js:27`):
   - Hardcoded `estimatedHours: 168` instead of dynamically deriving `169` from `bootcampPlan.js`.
5. **M4-02A Week 14 Chapter Mismatch** (`sv-uvm-app/src/data/bootcampPlan.js`):
   - Week 14 completion criteria references 10 cumulative chapters while requiredChapters only lists 8.
6. **M4-05B Learning Path vs Bootcamp Scope Mismatch**:
   - `verification-engineer-bootcamp` path lists 68 chapters whereas 24-week `requiredChapters` spans 93 unique chapters.
