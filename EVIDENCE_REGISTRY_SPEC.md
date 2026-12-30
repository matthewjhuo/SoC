# M4-02B Evidence Registry Specification

- **Module**: `sv-uvm-app/src/utils/evidenceRegistry.js`
- **Schema Version**: `1`

## Supported Evidence Types & Mandatory Fields
- `reading`: `chapterId`, `executionTimestamp`
- `quiz`: `chapterId`, `executionTimestamp`, `verificationStatus`
- `lab-simulation`: `chapterId`, `assessmentMode`, `sourceHash`, `simulatorVersion`, `executionTimestamp`, `verificationStatus`, `evidenceProvenance`
- `debug-challenge`: `skillIds`, `executionTimestamp`, `verificationStatus`
- `project-challenge` / `final-assessment`: `projectId`, `assessmentMode`, `sourceHash`, `testbenchHash`, `graderVersion`, `simulatorVersion`, `executionTimestamp`, `verificationStatus`, `evidenceProvenance`
- `weekly-assignment`: `weekId`, `executionTimestamp`, `qualificationStatus`

## Governance Properties
- Expiration check (`EXPIRED`), source hash consistency (`SOURCE_MISMATCH`), semantic deduplication (`deduplicateEvidence`), revocation (`REVOKED`), JSON import/export with legacy tagging.
- **Trust Boundary**: Browser `LocalStorage` is explicitly declared user-local only and NEVER claimed to be tamper-proof or third-party certified.
