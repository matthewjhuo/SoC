# M4 Risk Register

| Risk ID | Description | Severity | Mitigation |
| :--- | :--- | :---: | :--- |
| **R-M4-01** | Modifying audited chapter quizzes in M4-03 invalidates existing `164/164` human sign-offs | HIGH | Follow M4-03D strictly: recompute `contentSha256`, preserve original approval history, mark ONLY modified chapters `pending-human-signoff`, never auto-approve, generate offline review dashboard & diff report, report engineering CI vs commercial release gate separately. |
| **R-M4-02** | Bundle size regression from 15 Interactive Fundamentals, 6 Projects, and `/portfolio` | MEDIUM | Strictly lazy-load all new pages (`React.lazy`) so main home chunk stays well within `verify-bundle-size.mjs` budget. |
| **R-M4-03** | Backward compatibility breakage when upgrading LocalStorage Schema v5 -> v6 | HIGH | Automatic pre-migration backup, idempotent migration, zero loss of legacy progress/bookmarks/notes/wrong-questions, never convert old reading into practical evidence. |
| **R-M4-04** | Icarus Verilog / Verilator compatibility differences across 5 new HDL projects | MEDIUM | Design all 5 new project RTL & reference testbenches in clean IEEE 1800-2012 subset verified on both `iverilog 12.x` and `verilator 5.x`; mark unsupported IEEE covergroup features explicitly as `NOT_ASSESSED` / `UNSUPPORTED`. |
| **R-M4-05** | Existing M1–M3.2.1 tests asserting old `recommendationEngine` or `diagnosticEngine` shapes | MEDIUM | Keep backward-compatible property aliases while strictly enforcing new fail-closed integrity rules; update only tests that asserted the buggy behavior (and document in diff). |
