# Cross-Platform Canonical Source Hash & Evidence Provenance Specification (`CROSS_PLATFORM_HASH_SPEC.md`)

> **Version**: Schema `2` (`canonical-lf-v2`)  
> **Implementations**:
> - JavaScript: `scripts/lib/sourceHash.mjs`, `scripts/lib/evidenceProvenance.mjs`
> - Python: `scripts/verify-sv-pyslang.py` (`canonical_sha256_file`, `compute_snapshot_digest`, `get_evidence_provenance`)
> - Test Suite: `sv-uvm-app/tests/source_hash_governance.test.mjs`

---

## 1. Objective

Guarantee that any evidence JSON generated on Windows, macOS, or Linux produces **bit-for-bit identical SHA-256 digests** for text source files regardless of OS line endings (`CRLF`, `CR`, `LF`, or UTF-8 BOM), while preserving **unmodified raw-byte SHA-256 digests** for binary files, and failing closed on any modification, missing file, schema mismatch, or corruption.

---

## 2. Git Line-Ending Governance (`.gitattributes`)

The repository enforces explicit line-ending rules in `.gitattributes`:
- All source, HDL, script, JSON, YAML, Markdown, and web assets (`*.js`, `*.mjs`, `*.jsx`, `*.py`, `*.sv`, `*.svh`, `*.v`, `*.json`, `*.md`, `*.yml`, etc.) are committed and checked out with `text eol=lf`.
- Windows-only scripts (`*.bat`, `*.ps1`) use `text eol=crlf`.
- Binary assets (`*.png`, `*.jpg`, `*.pdf`, `*.woff2`, `*.zip`, `*.vcd`, `*.vvp`, etc.) are explicitly marked `binary` (never line-ending normalized).
- Third-party reference model `mx25l1605-spi-flash/**` is marked `-text` (excluded from commercial bundle; preserved verbatim without renormalizing unrelated upstream files).

---

## 3. Canonical Hashing Algorithm (`hashSchemaVersion = 2`)

### 3.1 Text vs. Binary Classification
A file is classified as **binary** (`mode = "binary-raw"`) if and only if:
1. Its lowercase file extension is in `BINARY_EXTENSIONS`:
   `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.ico`, `.bmp`, `.pdf`, `.zip`, `.gz`, `.tar`, `.7z`, `.rar`, `.woff`, `.woff2`, `.ttf`, `.otf`, `.eot`, `.mp3`, `.mp4`, `.wav`, `.ogg`, `.webm`, `.vvp`, `.vcd`, `.fsdb`, `.bin`, `.exe`, `.dll`, `.so`, `.dylib`
2. **OR** its first 8,192 bytes contain a NUL byte (`0x00`).

Otherwise, the file is classified as **text** (`mode = "text-lf"`).

### 3.2 Digest Computation
- **Text (`text-lf`)**:
  1. Decode raw bytes as UTF-8.
  2. Strip a single leading UTF-8 BOM (`U+FEFF`), if present.
  3. Normalize all `\r\n` → `\n`, then all remaining `\r` → `\n`.
  4. Encode as UTF-8 bytes and compute lowercase hexadecimal `SHA-256`.
- **Binary (`binary-raw`)**:
  1. Compute lowercase hexadecimal `SHA-256` directly over the **exact unmodified raw bytes**.
  2. Changing even a single `0x0D 0x0A` sequence to `0x0A` inside a binary file **must** change its digest.

### 3.3 Snapshot Digest (`sourceSnapshotSha256`)
1. Sort the keys of `sourceHashes` in lexicographical UTF-16/ASCII order.
2. Serialize the sorted key-value object as compact JSON (`JSON.stringify(ordered)` in JS; `json.dumps(ordered, separators=(",", ":"), ensure_ascii=False)` in Python).
3. Compute lowercase hexadecimal `SHA-256` of the UTF-8 serialization.

---

## 4. Strict Fail-Closed Freshness Validation (`checkEvidenceFreshness`)

Every evidence JSON must pass **all** checks below before granting `L1`, `L3`, or `L4` qualification; failure of any check immediately downgrades the affected blocks to `L0`:

| Check | Failure Reason Code | Effect |
| :--- | :--- | :--- |
| Evidence is a non-null, non-array JSON object | `CORRUPTED_EVIDENCE` | Rejected (`L0`) |
| `evidence.hashSchemaVersion === 2` | `INVALID_SCHEMA_VERSION` | Rejected (`L0`) |
| `evidence.sourceHashes` is a non-empty map | `MISSING_HASH` | Rejected (`L0`) |
| Every hash value matches `/^[a-f0-9]{64}$/i` | `CORRUPTED_HASH` | Rejected (`L0`) |
| Every referenced relative path exists on disk | `MISSING_SOURCE` | Rejected (`L0`) |
| Live canonical SHA-256 equals recorded digest | `STALE_EVIDENCE` | Rejected (`L0`) |
| `sourceSnapshotSha256` matches recomputed digest | `CORRUPTED_SNAPSHOT_DIGEST` | Rejected (`L0`) |

---

## 5. Evidence Provenance & Source Snapshot ↔ Git Commit Binding (P1-03)

A Git commit cannot contain its own SHA-1/SHA-256 hash inside a committed file. To eliminate self-referential commit-hash drift while maintaining airtight traceability:

1. **Authoritative Source Binding**: Validity is established by content-addressed `sourceHashes` + `sourceSnapshotSha256` verified live against workspace files.
2. **Required Provenance Fields** (enforced by `validateEvidenceGovernance()`):
   - `hashSchemaVersion` (`2`)
   - `sourceHashes` & `sourceSnapshotSha256`
   - `toolVersion`
   - `timestamp` (ISO-8601 UTC)
   - `gitRevision` (full 40-hex commit SHA; `GITHUB_SHA` in CI, `HEAD` locally)
   - `gitBranch`
   - `gitWorkingTreeDirty` (boolean reflecting full workspace status)
   - `sourceFilesDirty` (array of any dirty files specifically within `sourceHashes` keys)
   - `sourceSnapshotBinding` (`HEAD_CLEAN_SOURCES` when `sourceFilesDirty.length === 0`, else `UNCOMMITTED_SOURCE_CHANGES`)
   - `ciWorkflowStatus` (`CI_EXECUTED` in GitHub Actions with `ciRunId` + `ciRunUrl`, or `LOCAL_EXECUTED_NOT_CI` locally)
3. **CI Artifact Authority**: GitHub Actions (`ci-validation.yml` Step 16) uploads `ci-validation-evidence-<run_id>` generated directly from a clean checkout of `GITHUB_SHA`, providing an immutable, exact-commit evidence archive without requiring a follow-up commit.

---

## 6. Automated Test Coverage (`source_hash_governance.test.mjs`)

All 10 required positive & negative test cases pass deterministically in both Windows local runs and Ubuntu 24.04 CI:
1. LF and CRLF (and BOM+CRLF) equivalent text sources produce identical hashes.
2. JS (`scripts/lib/sourceHash.mjs`) and Python (`scripts/verify-sv-pyslang.py`) produce bit-identical hashes.
3. Real source modification triggers `STALE_EVIDENCE`.
4. Missing source file triggers `MISSING_SOURCE`.
5. Corrupted evidence / non-hex hash / tampered snapshot digest triggers `CORRUPTED_EVIDENCE` / `CORRUPTED_HASH` / `CORRUPTED_SNAPSHOT_DIGEST`.
6. Missing or empty `sourceHashes` triggers `MISSING_HASH`.
7. Stale evidence passed to `buildCodeBlocksAudit()` forces `L3 = 0`, `L1 = 0`, and `APB-SPI = L0`.
8. Missing, v1, or v99 `hashSchemaVersion` triggers `INVALID_SCHEMA_VERSION`.
9. Binary modification (`0x0D 0x0A` → `0x0A` inside `.png`) changes hash and invalidates freshness.
10. Live evidence JSON governance validation (`validateEvidenceGovernance`) + programmatic platform metrics verification (`287` chapters, `1,530` chapter quizzes, `20` diagnostic questions, `63` simulated chapter labs, `1` standalone APB-SPI project).
