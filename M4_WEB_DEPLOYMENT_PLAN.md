# M4 Web Deployment Plan (GitHub Pages — Pending Final Authorization)

## 1. Pre-Merge Verification Checklist
- [x] `feature/m4-learning-quality` CI (`ci-validation.yml`) **19/19 steps PASSED** with `--require-candidate`
- [x] `164/164` human rights sign-off (`npm run release:content-check` **PASS**, `0` pending, `0` stale)
- [x] `main` untouched; PR #2 `OPEN` & `MERGEABLE` with zero merge conflicts
- [x] Non-deploy GitHub Pages build dry-run (`VITE_BASE_PATH=/SoC/`) **PASSED**
- [x] `.github/workflows/deploy-pages.yml` audited: pinned `ubuntu-24.04`, `Node 22.14.0`, `Python 3.12`, `pyslang 12.3.0`, `iverilog`, `verilator`, `build-essential`, full Tier 1 + strict `release:content-check` + hygiene + pyslang + Icarus + Verilator 22/22 + FIFO mutation + `VITE_BASE_PATH=/SoC/` build + integrity/bundle gates prior to Pages upload

## 2. Deployment Procedure (ONLY After Explicit Merge & Deploy Authorization)
1. Merge PR #2 (`feature/m4-learning-quality` -> `main`) via fast-forward or squash/merge commit on GitHub.
2. Push to `main` automatically triggers `.github/workflows/deploy-pages.yml`.
3. Monitor `Deploy Learning Website to GitHub Pages` workflow to 100% completion.
4. Post-deploy smoke checks on `https://matthewjhuo.github.io/SoC/`:
   - Home page loads 287 chapters / 1,530 quizzes with 0 console errors
   - `/playground` loads all 6 projects cleanly in Read-Only Demo mode (no public remote runner exposed)
   - `/portfolio` renders 14-dimension competency matrix, Final Assessment workflow, and Export/Import backup controls
   - `/bootcamp` and `/dashboard` render 24-week qualification & 4-layer progress cleanly
   - PWA Service Worker installs and serves offline routes cleanly
