# M4 Release Qualification Summary

- **Classification**: **`COMMERCIAL RELEASE CANDIDATE`** (Web / PWA Release Closure)
- **Store Production Qualified**: **`false`** (Tiers 4 & 5 strictly `NOT_EXECUTED`)

| Tier | Status | Evidence Summary |
| :---: | :---: | :--- |
| **Tier 1** | **PASSED** | 164/164 human-approved rights sign-off (`0` pending, `0` stale), 13,774/13,774 curriculum data checks, 275+11 pyslang L1, 52 Icarus L3 + 22/22 Verilator L4 Cross-Sim, 12/12 FIFO Mutants, 25/25 M4 Project Mutants (8/8 SPI + 8/8 DUT-sampled IRQ `8'hFF`), M4.4.1/M4.4/M4.3/M4.2/M4.1/M3.2.1 negative suites |
| **Tier 2** | **PASSED** | Core E2E **26/26 PASS** + Real Browser-to-Runner E2E **24/24 PASS** (fresh commit-matched CI evidence) |
| **Tier 3** | **PASSED** | Commercial Repo Hygiene **0 violations**, Clean-room bundle allowlist verified, Production Build & GitHub Pages Dry-Run (`VITE_BASE_PATH=/SoC/`) verified, Bundle Size within budget, Required CI Artifact Manifest 100% valid |
| **Tier 4** | **NOT_EXECUTED** | Signed iOS/Android physical-device QA & sandbox IAP receipts not executed in Web Release Closure |
| **Tier 5** | **NOT_EXECUTED** | App Store Connect & Google Play Console production submission not executed |

*Enforced by `node scripts/release-qualification.mjs --tier1-passed --require-commit-match --require-candidate` in GitHub Actions CI.*
