# M4.2 Quiz Semantic Quality Review & Exception Report (P0-04)

## 1. Root Cause & Corrective Action
- **M4.1 Defect**: Automatic comma/parenthesis/length truncation modified 630 correct answers, causing 16 unbalanced fullwidth parentheses (e.g., `sv-cv-55 Q1`: `` `0`（False ``), dropping second halves of dual questions (`sv-cv-58 Q1`: dropped `r.s`), and dropping simulation outcomes (`sv-cv-59 Q5`: dropped `` `8'hxx` ``).
- **M4.2 Fix**: Permanently removed ALL automatic truncation and fixed distractor suffix templates from `scripts/redesign-m4-quizzes.mjs`. Restored all 630 previously auto-truncated answers to their technically complete `c7d27231` originals, and added `auditQuizSemanticIntegrity()` in `scripts/audit-quiz-quality-m4.mjs` (enforcing 0 unbalanced fullwidth parens, 0 broken Markdown backticks, 0 dangling truncation punctuation) alongside `detectTemplateLeakage()` (0 suspicious templates).

## 2. Priority Reproduction Verification (Before → After)
- **`sv-cv-55 Q1`**: `` `0`（False `` → `` `0`（False，混算轉無號使 `-1` 成為 `32'hFFFF_FFFF`） `` (balanced parens, complete bit-width rationale).
- **`sv-cv-58 Q1`**: `` `r.b = 0` `` → `` `r.b = 0`，但 `r.s` 與整數 `0` 型別不相容須另指定 `string: ""` `` (answers both `r.b` and `r.s`).
- **`sv-cv-59 Q5`**: `兩者實際上是同一條線網` → `` 兩者實際上是同一條線網，因此發生多驅動衝突並解析出 `8'hxx` `` (retains exact simulation output `` `8'hxx` ``).

## 3. Quality & Rights Governance Summary
- **Template Leakage**: `0` (PASSED)
- **Semantic / Formatting Integrity Issues**: `0` (16 unbalanced fullwidth parens → `0`)
- **Answer Hint Leakage**: `0` | **Duplicate Questions**: `0` | **Explanation Completeness**: `100%`
- **Core Quiz Gate (`audit-quiz-quality.mjs --strict`)**: `CORE uniqueLongest = 27.19% <= 35%`, `ALL uniqueLongest = 54.63% <= 60%`, `ALL expectedGuess = 56.64% <= 65%` (PASSED)
- **Hand-Crafted Revisions**: 7 questions across 7 chapters (`sv-cv-71, sv-cv-98, sv-cv-105, sv-cv-124, sv-cv-127, uvm-cv-80, uvm-cv-104`) honestly marked `pending-human-signoff` (157 unchanged audited chapters retain original human sign-offs; 0 stale hashes). Full diff in `QUIZ_REVISION_DIFF_REPORT.md` and `CONTENT_REVIEW_DASHBOARD.html`.

## 4. Technical Correctness Exception Report
Per P0-04 governance ("禁止為長度指標犧牲技術正確性；允許經合理技術判定後保留較長正解，並以 Exception Report 說明"), the remaining 113 chapters where technically complete answers (containing dual-part explanations, exact bit-widths, simulation outputs, or SV/UVM syntax rules) are longer than concise distractors are **intentionally retained untruncated** rather than risking semantic corruption or artificial padding. Future distractor expansion will be performed solely by human-authored engineering misconceptions per chapter.
