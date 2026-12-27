import assert from 'node:assert/strict';
import {
    SVA_PATTERNS,
    VPLAN_SCOPE_OPTIONS,
    VPLAN_TEMPLATES,
    buildVplanOutput,
    synthesizeSvaCode,
} from '../src/utils/vplanStudioEngine.js';
import {
    canAccessSvaPattern,
    canAccessVplanTemplate,
    createDefaultEntitlement,
} from '../src/utils/entitlements.js';

// 1. vPlan Templates & Output Integrity
assert.equal(VPLAN_TEMPLATES.length, 6, 'Expected 6 IP vPlan templates');
const allScopes = VPLAN_SCOPE_OPTIONS.map(s => s.id);
for (const tpl of VPLAN_TEMPLATES) {
    const out = buildVplanOutput(tpl.id, allScopes, 'hybrid');
    assert.equal(out.items.length, 6, `${tpl.id}: expected 6 items across all scopes`);
    assert.ok(out.p0Count >= 3, `${tpl.id}: expected >= 3 P0 requirements`);
    assert.ok(out.markdown.includes(`# Verification Plan (vPlan) — ${tpl.name}`));
    assert.ok(out.markdown.includes('| ID | Priority |'));
    assert.ok(out.covergroupCode.includes(`covergroup ${tpl.covergroupName}`));
    assert.ok(out.covergroupCode.includes('cx_core_matrix: cross'));
}

// Scope filtering works deterministically
const subset = buildVplanOutput('axi4-dma', ['reset_clock'], 'formal_sva');
assert.equal(subset.items.length, 1);
assert.ok(subset.markdown.includes('Formal SVA'));

// 2. Parameterized SVA Synthesizer (all 6 patterns + anti-vacuous cover + sanitization)
assert.equal(SVA_PATTERNS.length, 6, 'Expected 6 SVA patterns');
for (const pat of SVA_PATTERNS) {
    const out = synthesizeSvaCode(pat.id, {
        clk: 'sys_clk',
        rstN: 'sys_rst_n',
        sigA: 'tx_valid',
        sigB: 'tx_ready',
        payload: 'tx_bus',
        minCyc: 2,
        maxCyc: 12,
    });
    assert.ok(out.code.includes('@(posedge sys_clk) disable iff (!sys_rst_n)'), `${pat.id}: missing clock/reset guard`);
    assert.ok(out.code.includes('assert property'), `${pat.id}: missing assert property`);
    assert.ok(out.code.includes('cover property'), `${pat.id}: missing anti-vacuous cover property`);
    assert.ok(out.code.includes('$error'), `${pat.id}: missing $error diagnostic`);
}

// Sanitization strips unsafe characters from custom signal names
const sanitized = synthesizeSvaCode('valid-ready-stable', { clk: 'clk; drop table', sigA: 'v_sig' });
assert.equal(sanitized.params.clk.includes(';'), false);
assert.equal(sanitized.params.clk.includes(' '), false);

// 3. Free vs Pro Entitlement Boundaries
const freeEnt = createDefaultEntitlement();
const proEnt = { ...freeEnt, tier: 'pro', source: 'preview-local', planKey: 'yearly' };

assert.equal(canAccessVplanTemplate('axi4-dma', freeEnt), true);
assert.equal(canAccessVplanTemplate('spi-qspi-ctrl', freeEnt), true);
assert.equal(canAccessVplanTemplate('pcie-gen5-ep', freeEnt), false);
assert.equal(canAccessVplanTemplate('pcie-gen5-ep', proEnt), true);

assert.equal(canAccessSvaPattern('valid-ready-stable', freeEnt), true);
assert.equal(canAccessSvaPattern('req-ack-bounded', freeEnt), true);
assert.equal(canAccessSvaPattern('onehot-arbiter', freeEnt), true);
assert.equal(canAccessSvaPattern('cdc-data-stable', freeEnt), false);
assert.equal(canAccessSvaPattern('cdc-data-stable', proEnt), true);

console.log(`vPlan & SVA Studio tests passed: ${VPLAN_TEMPLATES.length} IP vPlan templates, ${SVA_PATTERNS.length} SVA synthesizers & Free/Pro gates verified.`);
