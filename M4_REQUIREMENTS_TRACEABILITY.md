# M4 Requirements Traceability Matrix

| Req ID | Requirement Summary | Planned Implementation Files | Verification Suite | Status |
| :--- | :--- | :--- | :--- | :---: |
| **M4-00** | Baseline audit, branch & 5 planning docs | `M4_*.md` | Baseline audit script | DONE |
| **M4-01A** | Bootcamp completion separation (`weekQualified` != reading+quiz) | `recommendationEngine.js`, `weeklyQualificationEngine.js` | `m4_1_assessment_integrity.test.mjs` | PENDING |
| **M4-01B** | Cross-path evidence isolation (no fallback 100%) | `recommendationEngine.js`, `learningProfileStorage.js` | `m4_1_assessment_integrity.test.mjs` | PENDING |
| **M4-01C** | Diagnostic conservative messaging & 6-part result | `diagnosticEngine.js`, `DiagnosticPage.jsx` | `m4_1_assessment_integrity.test.mjs` | PENDING |
| **M4-01D** | Dynamic statistics (287ch/1,530q/169h/350h, 0 hardcoded `168`) | `learningPaths.js`, `platformStats.js`, UI pages | `m4_1_assessment_integrity.test.mjs` | PENDING |
| **M4-01E** | 14 positive/negative regression cases | `sv-uvm-app/tests/m4_1_assessment_integrity.test.mjs` | `npm test` + CI | PENDING |
| **M4-02** | 24-week qualification engine, Evidence Registry, Pro Track closure | `weeklyQualificationRules.js`, `weeklyQualificationEngine.js`, `evidenceRegistry.js`, `LearningDashboardPage.jsx` | `m4_2_bootcamp_qualification.test.mjs` | PENDING |
| **M4-03** | 1,530-quiz quality redesign + Content Rights pending-signoff governance | `scripts/audit-quiz-quality.mjs`, `svChapters.json`, `uvmChapters.json`, `CONTENT_RIGHTS_AUDIT.json`, `CONTENT_REVIEW_DASHBOARD.html` | `audit-quiz-quality.mjs --strict` | PENDING |
| **M4-04** | Onboarding, 15 Interactive Fundamentals, My First RTL Lab, EDA Setup Wizard | `OnboardingWizard.jsx`, `InteractiveFundamentalsPage.jsx`, `FirstRtlLabPage.jsx`, `EdaSetupWizardPage.jsx` | `m4_4_beginner_onboarding.test.mjs` + E2E | PENDING |
| **M4-05** | 287-ch prerequisite audit, path alignment, time estimation, adaptive SR | `curriculumGraph.js`, `learningPaths.js`, `adaptiveLearningEngine.js` | `m4_5_curriculum_adaptive.test.mjs` | PENDING |
| **M4-06** | 6 Verification Projects (FIFO, APB, UART, SPI, AXI4-Lite, Mini SoC) | `projects/apb_regbank/`, `projects/uart/`, `projects/spi/`, `projects/axi4lite/`, `projects/mini_soc/`, `scripts/verify-m4-projects.mjs` | Real Icarus + Verilator sim + `m4_6_projects.test.mjs` | PENDING |
| **M4-07** | 14-dim competency, Level 0–5, Final Assessment, `/portfolio`, Schema v6 | `dvCompetencyRubric.js`, `finalAssessment.js`, `PortfolioPage.jsx`, `learningProfileStorage.js` | `m4_7_competency_portfolio.test.mjs` + E2E | PENDING |
