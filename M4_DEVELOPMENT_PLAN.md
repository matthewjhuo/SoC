# M4 / v1.9 Development Plan — Learning Quality & Engineering Competency Platform

- **Branch**: `feature/m4-learning-quality`
- **Base Commit**: `40f25a75f4574d3f62c8042def3fa536963edac5` (Reference Baseline `84603cbd4046521514178fefa18e4ea42176e1c3` + 5 beginner UX polish fixes)
- **Previous Release**: M3.2.1 Web Release Closure (`PR #1`, `main` `ba241a89`)

## Execution Phases

| Phase | Scope | Key Deliverables |
| :---: | :--- | :--- |
| **M4-00** | Baseline Audit & Development Preparation | Branch creation, baseline metrics, 5 governance docs |
| **M4-01** | Learning Assessment Integrity | Bootcamp completion separation (`readingCompleted`/`quizPassed`/`labCompleted`/`weekQualified`), Cross-path evidence isolation (no fallback 100%), Diagnostic overclaim fix, Dynamic website statistics (287ch/1,530q/169h/350h), 14+ regression tests |
| **M4-02** | 24-Week Bootcamp Qualification Engine | `weeklyQualificationRules.js`, `weeklyQualificationEngine.js`, `evidenceRegistry.js`, Week 14 alignment, Weekly Dashboard UI, Professional Track 124h closure & honest `PLANNED`/`BLOCKED` marking |
| **M4-03** | Quiz Quality & Assessment Redesign | Full 1,530-quiz audit, distractor & question quality redesign (target Unique Longest <= 35%, Expected Guess <= 40%, 0 chapters 100% longest-guessable), Content Rights Governance (preserve unchanged approvals, mark modified chapters `pending-human-signoff`, offline review dashboard) |
| **M4-04** | Beginner Experience & Zero-to-RTL | Onboarding wizard (background/goals/weekly hours/EDA check), 15 Interactive Fundamentals modules, My First RTL Lab (AND, MUX, 4-bit Counter, DFF with Browser + Verified Local Sim modes), EDA Setup Wizard (Win/WSL2/Linux/macOS + read-only CLI diagnostic), UI/UX polish |
| **M4-05** | Curriculum Graph & Learning Intelligence | Full 287-chapter prerequisite audit & classification, Learning Path & 24-Week Bootcamp alignment, Multi-component time estimation (Reading/Quiz/Practice/Debug/Project/Review), Offline Adaptive Learning & Spaced Repetition (1/3/7/14/30d) |
| **M4-06** | Industry-Oriented Verification Projects | 6 Verification Projects (Synchronous FIFO, APB Register Bank, UART Controller, SPI Controller, AXI4-Lite Slave, Mini SoC Integration), Golden RTL + Starter RTL/TB + Reference TB + >=5 Mutants + Real Icarus/Verilator regression + 4 Verification Modes + Coverage Taxonomy |
| **M4-07** | DV Competency & Engineering Portfolio | 14-dimension Competency Matrix, Level 0–5 internal assessment levels, Independent Final Assessment (unseen original DUT + 100% weighted rubric), `/portfolio` page (PDF/Markdown/JSON/Offline HTML export, privacy scrub, provenance badges), Schema v6 lossless migration |
| **Final** | Full Regression, CI Validation & PR | All 32 regression categories, CI green on `ubuntu-24.04` / Node `22.14.0` / `pyslang 12.3.0` / `iverilog 12.x` / `verilator 5.x`, Pull Request to `main` (NO auto-merge/deploy) |

## Governance Red Lines
- Zero push to `main`, zero auto-merge, zero auto-deploy, zero version bump, zero entry to M5.
- Zero forged `PASS`, zero forged human sign-offs, zero lowered quality gates, zero public Remote Runner.
- All new RTL, Testbenches, quizzes, and specs are 100% original.
