# M4 Web Release Rollback Plan

## 1. Rollback Triggers
- Production `deploy-pages.yml` failure on `main`
- Broken asset paths under `/SoC/` base URL or Service Worker cache regression
- Runtime error on Home, Chapter Reader, Bootcamp, Dashboard, Playground, or Portfolio
- Unexpected data migration error affecting existing user `localStorage` profiles

## 2. Immediate Rollback Procedure (Zero Data Loss)
1. Identify the last known-good `main` commit prior to PR #2 merge (`git log -n 5 main`).
2. Revert the merge commit safely on `main` (preferred over force-push to preserve audit history):
   ```bash
   git checkout main
   git pull origin main
   git revert -m 1 <PR2_MERGE_COMMIT_SHA>
   git push origin main
   ```
3. Wait for `.github/workflows/deploy-pages.yml` (~4 minutes) to redeploy the reverted static site to `https://matthewjhuo.github.io/SoC/`.
4. Verify live site health and confirm user `localStorage` (`soc_learning_progress_v1`, `soc_learning_profile_v2`, `soc_learning_backup_v2`) remains intact and backward-compatible.
5. Open a post-mortem issue documenting root cause before attempting re-merge.
