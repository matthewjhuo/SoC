# Release Readiness Assessment — M1.5 Closure (`feature/v1.6-content-quality`)

> **Branch**: `feature/v1.6-content-quality`  
> **Official Version**: `1.5.0-rc.1` *(unchanged per Decision 4 Rule 5; no version bump executed)*  
> **Overall Qualification Classification**: **`DEVELOPMENT BUILD`** *(not yet `COMMERCIAL RELEASE CANDIDATE` or `STORE PRODUCTION QUALIFIED`)*  
> **Date**: `2026-12-28`

---

## 1. Readiness Verdict Summary

| Gate | Status | Blocking Reason(s) |
| :--- | :---: | :--- |
| **Engineering Technical Quality (M1 + M1.5 Scope)** | **PASS** | All M1 (`P0-01..05, P0-08`) and M1.5 (`M1.5-01..08`) local engineering items completed and verified |
| **Merge Readiness (`feature/v1.6-content-quality` → `main`)** | **CONDITIONAL / NOT YET READY** | 1) Human technical review of M1.5 deliverables required; 2) 3 SPI spec ambiguities (`AMB-SPI-01..03`) require design owner sign-off; 3) 87 modified `-cv-` chapters require human content sign-off before `main` CI `release:content-check` can pass |
| **Commercial Web/PWA Release Readiness (`v1.6`)** | **NO (BLOCKED)** | Blocked by: 1) **87 / 164** `-cv-` chapters in `pending-human-signoff` (`release:content-check` exits 1); 2) GitHub Actions Linux CI (`deploy-pages.yml` including Verilator L4 cross-lint) is **`NOT_RUN`** |
| **iOS App Store & Google Play Production Readiness** | **NO (BLOCKED)** | In addition to Web blockers above: Tier 4 physical-device signed QA & StoreKit 2 / Google Play Billing sandbox receipts (`NOT_RUN`), and Tier 5 store console submission (`NOT_RUN`) |

---

## 2. Five-Tier Release Qualification Breakdown

| Tier | Scope | Local M1.5 Status | Honest Evidence / Blockers |
| :---: | :--- | :---: | :--- |
| **Tier 1** | Deterministic unit tests, quiz quality, provenance, negative CI gates, content sign-off | **PARTIAL BLOCK (22/23 + expected rights gate block)** | 22/23 unit tests PASS (`13,774` data quality checks, `10/10` CI negative tests, `0` overlaps, `0` stale hashes). `release_qualification.test.mjs` and `release:content-check` **intentionally fail closed** until 87 modified `-cv-` chapters are human-signed. |
| **Tier 2** | Real-browser E2E, responsive mobile, PWA offline, Node 22 build | **PASS (Local)** | Node `v22.14.0` LTS build (`1719` modules, `264` precache files, `0` errors) + `21/21` real headless Chrome CDP E2E tests PASS (including real `dist/` Service Worker offline navigation + 8 PNG screenshots). |
| **Tier 3** | Commercial clean-room isolation, repo hygiene, integrity, L0–L5 code audit | **PASS (Hygiene/Integrity) / BLOCKED (Sign-off + Verilator L4)** | Hygiene `0` violations; `verify-integrity.mjs` `0` errors; `pyslang 12.3.0` L1 `275/275 + apb_spi`; `Icarus 12.0` L3 `52 + apb_spi`; Verilator **`BLOCKED`** locally (no WSL Linux/Docker/Verilator); GitHub Actions **`NOT_RUN`**. |
| **Tier 4** | Physical iOS/Android signed build & StoreKit 2 / Play Billing sandbox QA | **NOT_RUN** | Requires signed native builds & physical device receipts via `scripts/record-device-qa.mjs`. |
| **Tier 5** | App Store Connect & Google Play Console production approval | **NOT_RUN** | Requires Tier 1–4 closure first. |

---

## 3. Exact Checklist to Unlock Each Gate

### A. To Reach **Merge Ready** (into `main`, passing all CI checks)
1. **Human Technical Review** of `M1_5_TECHNICAL_REVIEW.md`, `REGRESSION_SUMMARY.md`, `SIMULATOR_COMPATIBILITY_MATRIX.md`, `QUIZ_QUALITY_REGRESSION.md`, and `SPI_SPEC_TRACEABILITY.md`.
2. **Human Decision on 3 SPI Spec Ambiguities** (`SPI_SPEC_TRACEABILITY.md` §4):
   - `AMB-SPI-01`: Approve/revise `WAIT_CYCLES` default (`0`) and wait-state synthesis behavior.
   - `AMB-SPI-02`: Approve/revise `PSLVERR` on unmapped offsets and RO `SPISR` writes.
   - `AMB-SPI-03`: Confirm `SPIF` arming (`spif == 1` required during `SPISR` read) & same-cycle `DONE` HW-priority policy (`TT-06`).
3. **Human Content Sign-Off for 87 Modified `-cv-` Chapters**:
   - Open `CONTENT_REVIEW_DASHBOARD.html` offline in any browser (prioritized: `P1-HIGH Code = 8`, `P2-MEDIUM Core Quiz = 13`, `P3-STANDARD Hint Leak = 66`).
   - Run `node sv-uvm-app/scripts/review-chapter.mjs --inspect <id>` and `--signoff <id> --reviewer "<Name>" --basis "<Basis>"` for each reviewed chapter.
   - Confirm `npm run release:content-check` exits `0` (`164/164 approved`) and `node sv-uvm-app/tests/release_qualification.test.mjs` exits `0`.
4. **Clean Commit & Push to PR** (only after explicit user authorization) so GitHub Actions executes Ubuntu CI (`Node 22`, `pyslang`, `iverilog`, `verilator`, `vite build`, `verify-integrity.mjs`).

### B. To Reach **Commercial Web/PWA Release Ready (`v1.6.0`)**
1. Complete all items in Checklist A above.
2. Verify GitHub Actions Linux CI run completes green with archived `Verilator` cross-lint evidence (and promote qualifying blocks to L4 only if full dual-simulator simulation evidence is archived).
3. Author explicit release version bump (`1.5.0-rc.1 → 1.6.0`) and release tag after user approval.

### C. To Reach **Mobile Store Production Ready (iOS / Android)**
1. Complete Checklist B.
2. Run `.github/workflows/store-release-signed.yml` with real signing credentials and complete Tier 4 physical-device QA + sandbox IAP purchase/restore verification (`scripts/record-device-qa.mjs`).
3. Submit to App Store Connect & Google Play Console (Tier 5).

---

## 4. Recommended M2 (`v1.7`) Entry Criteria

Do **NOT** start M2 (`P0-06` Chapter 0 Digital Logic/Linux prerequisites + `P0-07` `curriculumGraph.json` & `/diagnostic`) until all 5 criteria below are satisfied:

1. **Human Approval of M1.5 Technical Review** (`M1_5_TECHNICAL_REVIEW.md` signed off by owner).
2. **SPI Specification Ambiguities Closed** (`AMB-SPI-01..03` resolved and recorded in `SPI_SPEC_TRACEABILITY.md`).
3. **Human Content Sign-Off Completed** (`164/164` approved in `CONTENT_RIGHTS_AUDIT.json`, `npm run release:content-check` exit `0`, `release_qualification.test.mjs` exit `0`) — at minimum all `8` P1-HIGH code chapters and `13` P2-MEDIUM core quiz chapters must be signed off before branching M2, and all `87` before merging `feature/v1.6-content-quality` to `main`.
4. **Green Linux CI Execution** on `feature/v1.6-content-quality` (or merged `main`), verifying Node 22 build, `pyslang`, `iverilog`, `verilator` cross-lint, and `ci_negative_gates.test.mjs` in Ubuntu CI.
5. **Clean Branch Baseline**: `feature/v1.6-content-quality` merged cleanly to `main` (or explicitly forked from an approved M1.5 tag) so M2 does not accumulate unreviewed diff debt on top of M1.5.
