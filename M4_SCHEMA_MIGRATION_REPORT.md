# M4 Schema Migration & Backward Compatibility Report

- **Storage Engine**: `sv-uvm-app/src/utils/learningProfileStorage.js` + `sv-uvm-app/src/utils/evidenceRegistry.js`
- **Compatibility**: Preserves 100% backward compatibility with Schema v1 (`soc_learning_progress_v1`), v2, v3, v4, and v5 profiles.
- **Migration Guarantees**:
  - Automatic pre-migration backup (`createLearningBackup`).
  - Idempotent migration; zero loss of chapters, quizzes, bookmarks, notes, wrong questions, or assessment history.
  - Legacy reading/quiz records are NEVER converted into Lab Execution or Project Evidence.
  - Legacy evidence missing M4 metadata is preserved with `legacy: true` and never silently upgraded to independent credit.
