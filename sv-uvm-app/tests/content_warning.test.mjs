import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/check-commercial-content.mjs', import.meta.url));
const audit = JSON.parse(fs.readFileSync(new URL('../../CONTENT_RIGHTS_AUDIT.json', import.meta.url), 'utf8'));
const pendingCount = audit.records.filter(r => r.editorialReview !== 'approved' || r.rightsReview !== 'approved').length;

const warning = spawnSync(process.execPath, [script, '--warn-only'], { encoding: 'utf8' });
assert.equal(warning.status, 0, warning.stderr);

const strict = spawnSync(process.execPath, [script], { encoding: 'utf8' });
if (pendingCount > 0) {
  assert.match(warning.stdout + warning.stderr, /::warning title=Commercial content review pending::/);
  assert.equal(strict.status, 1, 'strict commercial release check must still fail while content is pending');
  assert.match(strict.stderr, /Commercial content gate FAILED/);
  console.log(`Content review warning is non-blocking (${pendingCount} pending); strict commercial release check remains blocking.`);
} else {
  assert.equal(strict.status, 0, strict.stderr);
  assert.match(strict.stdout, /all 164 replacement chapters have review records/);
  console.log('Commercial content release gate passed: all 164 replacement chapters have approved review records.');
}
