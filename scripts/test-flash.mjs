// Compile from the repository root with relative paths; run in an isolated directory.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = 'mx25l1605-spi-flash';
mkdirSync(path.join(root, '.tmp'), { recursive: true });
const dir = mkdtempSync(path.join(root, '.tmp', 'flash-'));
copyFileSync(path.join(root, source, 'verification/sim/init.dat'), path.join(dir, 'init.dat'));
const binary = path.relative(root, path.join(dir, 'flash.vvp')).replaceAll('\\', '/');
execFileSync('iverilog', ['-g2012', '-o', binary, source + '/mx25L1605.v',
    source + '/verification/test_cases/simple_basic_test.sv'], { cwd: root, timeout: 30000, stdio: 'pipe' });
const log = execFileSync('vvp', ['flash.vvp'], { cwd: dir, timeout: 30000, encoding: 'utf8' });
console.log(log);
assert.match(log, /ALL TESTS PASSED/);
assert.equal(log.match(/^PASS:/gm)?.length, 3);
assert.doesNotMatch(log, /FAIL:|ERROR:|FATAL:/);
