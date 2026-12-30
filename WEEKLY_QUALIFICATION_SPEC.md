# M4-02 Weekly Qualification Specification

- **Rules Source**: `sv-uvm-app/src/data/weeklyQualificationRules.js`
- **Engine**: `sv-uvm-app/src/utils/weeklyQualificationEngine.js`
- **Dashboard Integration**: `sv-uvm-app/src/pages/LearningDashboardPage.jsx`

## Qualification Rules
1. Every week (`1..24`) defines explicit `requiredChapters`, `minQuizAccuracy` (80%), `verificationType`, and `actionRoute`.
2. `weekQualified` requires `readingCompleted && quizPassed && assessmentPassed && assignmentCompleted && competencyVerified`.
3. Weeks with automated HDL labs (`Weeks 1–7, 20–22`) require verified independent `PASS` lab executions (Guided/Demo modes excluded).
4. Week 8 requires DV Studio Bug-Hunt debug evidence; Week 12 requires midterm mock exam; Week 23 requires verified project challenge; Week 24 requires verified project + mock exam.
5. Weeks whose practical deliverables require human/commercial-EDA review default to `PENDING_REVIEW` (never silently promoted to `QUALIFIED`).
6. **Week 14 Alignment**: Week 13 (4 chapters) + Week 14 (6 chapters: `uvm-cv-55..58`, `uvm-ch3`, `uvm-ch4`) = exact 10 cumulative UVM Core chapters.
7. Learners may freely read any chapter ahead of schedule, while formal qualification remains fail-closed.
