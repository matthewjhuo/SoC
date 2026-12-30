# M4-05B Learning Path Alignment Specification

- **Single Source of Truth**: `verification-engineer-bootcamp.chapterIds` in `sv-uvm-app/src/data/learningPaths.js` is now programmatically derived from `BOOTCAMP_24_WEEKS.flatMap(w => w.requiredChapters)` (deduplicated in week order).
- Previously mismatched (`68` path chapters vs `93` Bootcamp required chapters) -> now **100% aligned** (exact 95 unique required chapters after Week 14 alignment).
- All 4 paths include explicit `objective`, `targetAudience`, `entryRequirements`, `requiredChapters`, `optionalChapters`, `requiredLabs`, `requiredProjects`, `requiredAssessments`, `estimatedHours`, and `exitCompetencies`.
