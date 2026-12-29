# Diagnostic Assessment Engine Specification (`DIAGNOSTIC_ENGINE_SPEC.md`)

> **Question Bank**: `sv-uvm-app/src/data/diagnosticBank.js` (20 original questions across 10 domains)  
> **Scoring & Placement Engine**: `sv-uvm-app/src/utils/diagnosticEngine.js` (`v1.0.0`, 100% offline deterministic)  
> **UI Route**: `/diagnostic` (`sv-uvm-app/src/pages/DiagnosticPage.jsx`)  
> **Tests**: `sv-uvm-app/tests/diagnostic_and_recommendation.test.mjs`, `E2E-23`

---

## 1. Original Bank Isolation Guarantee (M2-05)

- **Zero Reuse of Unimproved Non-Core Quizzes**: `diagnostic_and_recommendation.test.mjs` asserts `0` prompt overlap between the 20 diagnostic questions and the entire 1,470-question chapter quiz bank.
- **Exact Domain Balance**: Exactly **2 questions per domain** across all **10 mandated domains**:
  1. `digital-logic` (Digital Logic)
  2. `verilog-rtl` (Verilog RTL)
  3. `systemverilog` (SystemVerilog)
  4. `oop` (OOP)
  5. `randomization` (Constraint Randomization)
  6. `sva` (SVA)
  7. `uvm` (UVM)
  8. `amba` (AMBA)
  9. `soc` (SoC)
  10. `debugging` (Debugging)
- **Built-in Quality Gate**: `Unique Longest = 30.0%` (`6 / 20 <= 35%`), `0` hint leakage, `4` distinct options per item, detailed explanation for every item.

---

## 2. Deterministic Scoring & Placement Rules (`R-DIAG-01..05`)

Let:
- `foundationScore` = accuracy across `digital-logic` + `verilog-rtl` (4 questions)
- `svCoreScore` = accuracy across `systemverilog` + `oop` + `randomization` (6 questions)
- `advancedScore` = accuracy across `sva` + `uvm` + `amba` + `soc` (8 questions)
- `overallAccuracy` = accuracy across all 20 questions

| Rule ID | Condition (Evaluated Top-Down) | Assigned Level | Recommended Learning Path | Starting Chapter Selection |
| :---: | :--- | :--- | :--- | :--- |
| **`R-DIAG-01`** | `foundationScore < 75%` | `beginner` | `digital-design-foundation` | `fnd-ch1` (if `digital-logic < 100%`) else `fnd-ch7` |
| **`R-DIAG-02`** | `foundationScore >= 75%` AND `svCoreScore < 67%` | `elementary` | `verification-engineer-bootcamp` | `sv-ch1` (if SV < 100%) else `sv-ch4` (if OOP < 100%) else `sv-ch5` |
| **`R-DIAG-03`** | Foundation & SV pass AND `advancedScore < 75%` | `intermediate` | `advanced-soc-verification` | `sv-ch10` (if SVA < 100%) else `uvm-ch1` (if UVM < 100%) else `soc-ch3` |
| **`R-DIAG-04`** | All 3 tiers `>= 75%` AND `overallAccuracy < 90%` | `upper-intermediate` | `dv-interview-preparation` | First non-mastered domain's `entryChapter` |
| **`R-DIAG-05`** | All 3 tiers `>= 75%` AND `overallAccuracy >= 90%` | `advanced` | `dv-interview-preparation` | `soc-ch8` (advanced SoC / capstone / interview sprint) |

### Prerequisite & Weak-Skill Generation
- Any domain scoring `0%` (`0/2`) is classified **`weak`** (`R-DIAG-WEAK`), `50%` (`1/2`) as **`developing`** (`R-DIAG-DEV`), `100%` (`2/2`) as **`mastered`**.
- `recommendedPrerequisites` deterministically collects up to 8 deduplicated prerequisite chapter IDs ordered weak-first, then developing, verified against `curriculumGraph.json`.
- Every evaluation returns a human-readable `decisionTrace[]` array so learners and reviewers can audit the exact trigger rule.
