# M4-05C & M4-05D Adaptive Learning & Time Estimation Specification

- **Module**: `sv-uvm-app/src/utils/adaptiveLearningEngine.js`
- **Multi-Component Time Estimation**: Explicitly separates `readingHours`, `quizHours`, `practiceHours`, `debugHours`, `projectHours`, `reviewHours`, `totalTrainingHours`, and `remainingTrainingHours`, dynamically projecting completion weeks & date from user weekly hours (`isEstimateOnly: true` until >= 7 real study days exist).
- **Spaced Repetition**: Intervals `[1, 3, 7, 14, 30]` days; resets to `1` day on active errors or accuracy < 70%, advances on repeated mastery.
- **Honest Weakness Detection**: Unassessed, not-run, or tool-unsupported skills are NEVER misclassified as weak.
