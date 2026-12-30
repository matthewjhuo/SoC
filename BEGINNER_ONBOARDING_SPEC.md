# M4-04A Beginner Onboarding Specification

- **Engine**: `sv-uvm-app/src/utils/onboardingEngine.js`
- **UI**: `sv-uvm-app/src/components/OnboardingWizard.jsx` (mounted on `HomePage.jsx`)
- Captures 6 learning backgrounds, 7 goals, 5 weekly hour presets + custom hours, and local EDA availability.
- Outputs deterministic recommended path, starting route (`/fundamentals`, `/foundation/fnd-ch1`, `/diagnostic`, or `/playground`), estimated completion weeks/date (explicitly marked `isEstimateOnly: true`), and tool guidance.
- Supports skip & reset at any time without modifying or erasing existing learning progress.
