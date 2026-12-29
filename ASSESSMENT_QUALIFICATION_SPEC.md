# Independent Submission Qualification Specification (`ASSESSMENT_QUALIFICATION_SPEC.md`)

> **Bug ID**: `M3.2-BUG-01` (M3.2-01 Independent Submission Qualification)  
> **Implementations**: `sv-uvm-app/src/utils/submissionQualification.js`, `sv-uvm-app/src/data/fifoAssessmentFixtures.js`  
> **Tests**: `sv-uvm-app/tests/m3_2_assessment_closure.test.mjs` (§1)

---

## 1. Root Cause & Fix Traceability (`M3.2-BUG-01`)

- **Root Cause**: M3.1 checked raw SHA-256 equality (`submittedRtlHash === defaultGoldenRtlHash`) only. Prepending a single comment to Golden RTL or renaming `tb_sync_fifo_grader` to `tb_sync_fifo` bypassed credit protection.
- **Failing Test Before Fix**: `// student comment\n` + `FIFO_GOLDEN_RTL` and `FIFO_REFERENCE_GRADER_TB.replaceAll('tb_sync_fifo_grader', 'tb_sync_fifo')` were treated as independent student submissions.
- **Implementation Change**:
  1. Created genuinely independent fixtures in `fifoAssessmentFixtures.js`: `FIFO_STARTER_RTL` (incomplete skeleton), `INDEPENDENT_STUDENT_RTL_FIXTURE` (5-bit MSB-extended wrap-pointer architecture), `INDEPENDENT_STUDENT_TB_FIXTURE` (independent behavioral queue + boundary event monitors + `CHECKER_FAIL:` checkers), and `LONG_RUNNING_CANCEL_TB`.
  2. Added `canonicalizeHdlSource()` (strips `//` & `/* */` comments, normalizes whitespace, normalizes module/`$dumpvars` names) and `qualifySubmission()` with token Jaccard similarity.
- **Passing Test After Fix**: All 7 negative cases (`UNMODIFIED_REFERENCE`, `COMMENT_OR_WHITESPACE_ONLY` ×2, `REFERENCE_SOLUTION_LOADED`, `INCOMPLETE_STARTER` ×2, `REFERENCE_TB_RENAMED`, `MISSING_DELIVERABLES` ×2) return `qualified: false`; ambiguous high-similarity edits (`>= 0.92`) return `status: 'REVIEW_REQUIRED'`; genuine independent fixtures return `qualified: true`.
- **Remaining Limitations**: Automated canonical/token comparison cannot mathematically prove 100% authorship originality; ambiguous cases are honestly routed to `REVIEW_REQUIRED` for instructor inspection.
