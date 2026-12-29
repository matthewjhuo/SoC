// M4-04 Beginner Onboarding, 15 Interactive Fundamentals & First RTL Lab Test Suite
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BACKGROUND_OPTIONS,
  GOAL_OPTIONS,
  WEEKLY_HOURS_PRESETS,
  computeOnboardingPlan,
} from '../src/utils/onboardingEngine.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

assert.equal(BACKGROUND_OPTIONS.length, 6);
assert.equal(GOAL_OPTIONS.length, 7);
assert.deepEqual(WEEKLY_HOURS_PRESETS, [3, 5, 10, 15, 20]);

const zeroBase = computeOnboardingPlan({ background: 'zero-base', goal: 'semiconductor', weeklyHours: 5, hasLocalEda: false });
assert.equal(zeroBase.recommendedPathId, 'digital-design-foundation');
assert.equal(zeroBase.startRoute, '/fundamentals');
assert.equal(zeroBase.isEstimateOnly, true);
assert.ok(zeroBase.estimatedWeeks >= 1);
assert.ok(zeroBase.toolGuidance.includes('/eda-setup'));

const workingDv = computeOnboardingPlan({ background: 'working-dv', goal: 'soc-verification', weeklyHours: 10, hasLocalEda: true });
assert.equal(workingDv.recommendedPathId, 'advanced-soc-verification');
assert.equal(workingDv.startRoute, '/playground');
assert.ok(workingDv.toolGuidance.includes('local-sim-runner.mjs'));

const interview = computeOnboardingPlan({ background: 'interview-prep', goal: 'job-interview', weeklyHours: 15, hasLocalEda: false });
assert.equal(interview.recommendedPathId, 'dv-interview-preparation');
assert.equal(interview.startRoute, '/diagnostic');

// Read-only EDA environment diagnostic CLI runs cleanly without modifying system config
const diag = spawnSync(process.execPath, [path.join(rootDir, 'scripts', 'check-eda-env.mjs')], { encoding: 'utf8', timeout: 15000 });
assert.equal(diag.status, 0, diag.stderr);
const parsed = JSON.parse(diag.stdout);
assert.equal(parsed.readOnlyDiagnostic, true);
assert.equal(parsed.tools.node.installed, true);

console.log('M4-04 Beginner Onboarding, Zero-to-RTL & Read-Only EDA Diagnostic tests PASSED.');
