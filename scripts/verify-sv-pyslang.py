#!/usr/bin/env python3
"""
Deterministic IEEE 1800-2017 / 1800.2 Syntax & Elaboration Gate (L1) using pyslang.
- Verifies all 275 primary chapter labs (SV 147, UVM 117, SoC 11) plus APB_SPI_RTL.
- Strictly classifies results as L1-syntax-checked ONLY (never L2/L3 simulation).
- Uses repo-relative paths only (zero hardcoded user paths for repo hygiene).
"""
import argparse
import datetime
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
import pyslang


def get_pyslang_version():
    return f"{pyslang.VersionInfo.getMajor()}.{pyslang.VersionInfo.getMinor()}.{pyslang.VersionInfo.getPatch()}"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def get_git_metadata():
    def run_git(args):
        try:
            r = subprocess.run(["git", *args], capture_output=True, text=True, timeout=5)
            return r.stdout.strip() if r.returncode == 0 else "unknown"
        except Exception:
            return "unknown"
    rev = run_git(["rev-parse", "--short", "HEAD"])
    branch = run_git(["rev-parse", "--abbrev-ref", "HEAD"])
    dirty = bool(run_git(["status", "--porcelain"]))
    return {"gitRevision": rev, "gitBranch": branch, "gitWorkingTreeDirty": dirty}


def extract_diagnostics(diags, sm, only_file=None):
    eng = pyslang.DiagnosticEngine(sm)
    errors, warnings = [], []
    for d in diags:
        if only_file and d.location:
            if sm.getFileName(d.location) != only_file:
                continue
        sev = eng.getSeverity(d.code, d.location)
        txt = pyslang.DiagnosticEngine.reportAll(sm, [d]).strip()
        first_line = txt.splitlines()[0] if txt else str(d.code)
        if sev in (pyslang.DiagnosticSeverity.Error, pyslang.DiagnosticSeverity.Fatal):
            errors.append(first_line)
        elif sev == pyslang.DiagnosticSeverity.Warning:
            warnings.append(first_line)
    return errors, warnings


def main():
    parser = argparse.ArgumentParser(description="Verify SV/UVM/SoC primary labs with pyslang (L1).")
    parser.add_argument("--write-evidence", action="store_true", help="Write docs/evidence/pyslang-evidence.json")
    args = parser.parse_args()

    # Work relative to repository root to stay portable & avoid non-ASCII Windows codepage issues.
    repo_root = Path(__file__).resolve().parent.parent
    import os
    os.chdir(repo_root)

    ver = get_pyslang_version()
    uvm_src = Path("UVM-1800.2-2020.3.1/1800.2-2020.3.1/src")
    uvm_headers_available = (uvm_src / "uvm_pkg.sv").exists()

    uvm_pkg_sm = None
    uvm_pkg_tree = None
    if uvm_headers_available:
        uvm_pkg_sm = pyslang.SourceManager()
        uvm_pkg_sm.addUserDirectories(str(uvm_src).replace("\\", "/"))
        uvm_pkg_tree = pyslang.syntax.SyntaxTree.fromFile(
            str(uvm_src / "uvm_pkg.sv").replace("\\", "/"), uvm_pkg_sm, pyslang.Bag()
        )

    blocks = {}
    primary_total = 0
    primary_passed = 0
    primary_failed = []
    warning_blocks = 0

    for course in ["sv", "uvm", "soc"]:
        chs = json.loads(Path(f"sv-uvm-app/public/{course}Chapters.json").read_text(encoding="utf-8"))
        for ch in chs:
            for idx, sec in enumerate(ch.get("sections", [])):
                code = sec.get("code")
                if not code:
                    continue
                bid = f"{ch['id']}:sec{idx}"
                role = sec.get("exampleRole", "supplementary")
                if role != "primary":
                    continue
                primary_total += 1
                is_uvm = (course == "uvm") or ("uvm_macros.svh" in code) or ("uvm_pkg" in code)
                vfile = f"{bid}.sv"

                if is_uvm and uvm_pkg_tree is not None:
                    sm = uvm_pkg_sm
                    tree = pyslang.syntax.SyntaxTree.fromText(code, sm, vfile, "", pyslang.Bag())
                    comp = pyslang.ast.Compilation()
                    comp.addSyntaxTree(uvm_pkg_tree)
                    comp.addSyntaxTree(tree)
                    perrs, _ = extract_diagnostics(list(tree.diagnostics), sm, vfile)
                    cerrs, cwarns = extract_diagnostics(list(comp.getAllDiagnostics()), sm, vfile)
                    mode = "pyslang-elaboration-with-uvm-1800.2"
                elif is_uvm:
                    # Clean-room fallback when UVM reference headers are excluded: syntax-tree parse check only.
                    sm = pyslang.SourceManager()
                    tree = pyslang.syntax.SyntaxTree.fromText(code, sm, vfile, "", pyslang.Bag())
                    perrs, cwarns = extract_diagnostics(list(tree.diagnostics), sm, vfile)
                    # Ignore missing uvm_macros.svh include error only in clean-room fallback
                    perrs = [e for e in perrs if "uvm_macros.svh" not in e]
                    cerrs = list(perrs)
                    mode = "pyslang-syntax-only-no-uvm-headers"
                else:
                    sm = pyslang.SourceManager()
                    tree = pyslang.syntax.SyntaxTree.fromText(code, sm, vfile, "", pyslang.Bag())
                    comp = pyslang.ast.Compilation()
                    comp.addSyntaxTree(tree)
                    perrs, _ = extract_diagnostics(list(tree.diagnostics), sm, vfile)
                    cerrs, cwarns = extract_diagnostics(list(comp.getAllDiagnostics()), sm, None)
                    mode = "pyslang-elaboration-ieee-1800"

                passed = (len(perrs) == 0 and len(cerrs) == 0)
                if passed:
                    primary_passed += 1
                else:
                    primary_failed.append({"id": bid, "errors": cerrs or perrs})
                if cwarns:
                    warning_blocks += 1

                blocks[bid] = {
                    "passed": passed,
                    "mode": mode,
                    "parseErrors": len(perrs),
                    "elaborationErrors": len(cerrs),
                    "warnings": len(cwarns),
                    "sampleErrors": (cerrs or perrs)[:3],
                }

    # Also verify APB_SPI_RTL embedded in SocSpiProjectPage.jsx
    page_text = Path("sv-uvm-app/src/pages/SocSpiProjectPage.jsx").read_text(encoding="utf-8")
    m = re.search(r"const APB_SPI_RTL = `([\s\S]*?)`;", page_text)
    apb_spi_result = {"passed": False, "errors": ["APB_SPI_RTL not found"]}
    if m:
        rtl = m.group(1).replace("\\`", "`").replace("\\$", "$")
        sm = pyslang.SourceManager()
        tree = pyslang.syntax.SyntaxTree.fromText(rtl, sm, "apb_spi.sv", "", pyslang.Bag())
        comp = pyslang.ast.Compilation()
        comp.addSyntaxTree(tree)
        perrs, _ = extract_diagnostics(list(tree.diagnostics), sm, "apb_spi.sv")
        cerrs, cwarns = extract_diagnostics(list(comp.getAllDiagnostics()), sm, None)
        apb_spi_result = {
            "passed": len(perrs) == 0 and len(cerrs) == 0,
            "mode": "pyslang-elaboration-ieee-1800",
            "parseErrors": len(perrs),
            "elaborationErrors": len(cerrs),
            "warnings": len(cwarns),
            "sampleErrors": (cerrs or perrs)[:3],
        }
        if not apb_spi_result["passed"]:
            primary_failed.append({"id": "soc-spi-project:apb_spi", "errors": apb_spi_result["sampleErrors"]})

    # Also verify Chapter 0 Foundation SV labs (11 executable SV labs) tracked separately from 275 core chapters
    fnd_path = Path("sv-uvm-app/public/foundationChapters.json")
    fnd_checked = 0
    fnd_passed = 0
    if fnd_path.exists():
        fnd_chs = json.loads(fnd_path.read_text(encoding="utf-8"))
        for ch in fnd_chs:
            for idx, sec in enumerate(ch.get("sections", [])):
                if sec.get("simulator") != "icarus" or not sec.get("code"):
                    continue
                fnd_checked += 1
                vfile = f"{ch['id']}:sec{idx}.sv"
                sm = pyslang.SourceManager()
                tree = pyslang.syntax.SyntaxTree.fromText(sec["code"], sm, vfile, "", pyslang.Bag())
                comp = pyslang.ast.Compilation()
                comp.addSyntaxTree(tree)
                perrs, _ = extract_diagnostics(list(tree.diagnostics), sm, vfile)
                cerrs, _ = extract_diagnostics(list(comp.getAllDiagnostics()), sm, None)
                if len(perrs) == 0 and len(cerrs) == 0:
                    fnd_passed += 1
                else:
                    primary_failed.append({"id": f"{ch['id']}:sec{idx}", "errors": (cerrs or perrs)[:3]})

    exit_code = 0 if len(primary_failed) == 0 else 1
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    git_meta = get_git_metadata()
    source_files = [
        "sv-uvm-app/public/svChapters.json",
        "sv-uvm-app/public/uvmChapters.json",
        "sv-uvm-app/public/socChapters.json",
        "sv-uvm-app/public/foundationChapters.json",
        "sv-uvm-app/src/pages/SocSpiProjectPage.jsx",
    ]
    source_hashes = {rel: sha256_file(Path(rel)) for rel in source_files if Path(rel).exists()}
    evidence = {
        "toolName": "pyslang",
        "toolVersion": ver,
        "command": "python scripts/verify-sv-pyslang.py --write-evidence",
        "verifiedAt": now_utc.strftime("%Y-%m-%d"),
        "timestamp": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "gitRevision": git_meta["gitRevision"],
        "gitBranch": git_meta["gitBranch"],
        "gitWorkingTreeDirty": git_meta["gitWorkingTreeDirty"],
        "ciWorkflowStatus": "NOT_RUN",
        "sourceHashes": source_hashes,
        "uvmHeadersAvailable": uvm_headers_available,
        "languageStandards": ["IEEE 1800-2017", "IEEE 1800.2-2020"],
        "verificationLevelGranted": "L1-syntax-checked",
        "expectedResult": "275/275 primary labs + 11/11 Chapter 0 SV labs + APB_SPI_RTL pass pyslang parse & elaboration with 0 errors",
        "actualResult": f"{primary_passed}/{primary_total} primary labs + {fnd_passed}/{fnd_checked} foundation labs passed; APB_SPI_RTL passed={apb_spi_result['passed']}; warningBlocks={warning_blocks}",
        "exitCode": exit_code,
        "evidencePath": "docs/evidence/pyslang-evidence.json",
        "knownLimitations": [
            "pyslang performs static IEEE 1800 syntax/semantic elaboration (L1) only; it does NOT compile or simulate HDL runtime behavior (never L2/L3).",
            "Supplementary non-standalone snippets and 3 DPI-C companion files remain L0.",
            "GitHub Actions Linux CI workflow has status NOT_RUN for this local branch commit.",
        ],
        "summary": {
            "primaryTotal": primary_total,
            "primaryPassed": primary_passed,
            "primaryFailed": len(primary_failed),
            "foundationTotal": fnd_checked,
            "foundationPassed": fnd_passed,
            "warningBlocks": warning_blocks,
            "apbSpiPassed": apb_spi_result["passed"],
        },
        "apbSpi": apb_spi_result,
        "failures": primary_failed,
        "blocks": blocks,
    }

    if args.write_evidence:
        out_path = Path("docs/evidence/pyslang-evidence.json")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(evidence, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(json.dumps({
        "tool": f"pyslang {ver}",
        "uvmHeadersAvailable": uvm_headers_available,
        "summary": evidence["summary"],
        "exitCode": exit_code,
    }, indent=2))
    if primary_failed:
        print("FAILURES:", json.dumps(primary_failed[:10], indent=2), file=sys.stderr)
    sys.exit(exit_code)


if __name__ == "__main__":
    main()
