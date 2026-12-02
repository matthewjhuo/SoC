import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/check-commercial-content.mjs', import.meta.url));
const warning = spawnSync(process.execPath, [script, '--warn-only'], { encoding: 'utf8' });
assert.equal(warning.status, 0, warning.stderr);
assert.match(warning.stdout + warning.stderr, /::warning title=Commercial content review pending::/);

const strict = spawnSync(process.execPath, [script], { encoding: 'utf8' });
assert.equal(strict.status, 1, 'strict commercial release check must still fail while content is pending');
assert.match(strict.stderr, /Commercial content gate FAILED/);
console.log('Content review warning is non-blocking; strict commercial release check remains blocking.');
