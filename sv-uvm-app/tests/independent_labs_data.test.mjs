import assert from 'node:assert/strict';
import fs from 'node:fs';
import { independentLabs } from '../data_sources/independentLabs.js';
import { independentQuizEdits } from '../data_sources/independentQuizEdits.js';

const chapters = ['sv', 'uvm', 'soc'].flatMap(course =>
  JSON.parse(fs.readFileSync(new URL(`../public/${course}Chapters.json`, import.meta.url), 'utf8')));
const normalizedSources = new Set();
for (const [id, lab] of Object.entries(independentLabs)) {
  const chapter = chapters.find(c => c.id === id);
  assert.ok(chapter, `Unknown chapter ${id}`);
  const mainExamples = chapter.sections.filter(s => s.exampleRole === 'primary');
  assert.equal(mainExamples.length, 1, `${id}: expected one reviewed main example`);
  assert.deepEqual(mainExamples[0], { ...lab, lang: 'verilog', exampleRole: 'primary' }, `${id}: dataset/source drift`);
  assert.match(lab.code, new RegExp(`module\\s+${lab.top}\\b`), `${id}: missing standalone top`);
  assert.match(lab.code, /\$finish\s*;/, `${id}: no successful termination`);
  assert.match(lab.code, /\$fatal\s*\(/, `${id}: no self-check failure path`);
  assert.match(lab.code, /PASS:/, `${id}: missing success marker`);
  assert.doesNotMatch(lab.code.replaceAll('`include "uvm_macros.svh"', ''), /`include\b|\.\.\./, `${id}: external dependency or placeholder`);
  assert.ok(lab.content.includes(lab.top), `${id}: no run instructions for top`);
  assert.match(lab.content, /預期/, `${id}: no expected result`);
  if (lab.companionCode) {
    assert.equal(lab.companionName, 'lab.c', `${id}: unexpected companion filename`);
    assert.match(lab.companionCode, /\b(?:int|void)\s+c_\w+\s*\(/, `${id}: missing C implementation`);
    assert.match(lab.content, /lab\.c/, `${id}: C source not documented`);
  }
  assert.ok(!lab.simulator || lab.simulator === 'full-systemverilog', `${id}: unknown simulator profile`);
  if (lab.simulator === 'full-systemverilog') {
    assert.ok(lab.requiredFeatures?.length, `${id}: missing simulator requirements`);
    assert.match(lab.content, /尚未.*實際模擬/, `${id}: missing unverified status`);
  }
  const normalized = lab.code.replace(/\/\/[^\n]*/g, '').replace(/\s+/g, '');
  assert.ok(!normalizedSources.has(normalized), `${id}: duplicated main example`);
  normalizedSources.add(normalized);
  for (const question of chapter.quiz) {
    assert.doesNotMatch(`${question.question}\n${question.explanation}`, /如範例中|觀察範例程式碼中|承上題|同上題/, `${id}: context-dependent quiz`);
    assert.doesNotMatch(question.question, /在上方|觀察上方|閱讀上方|參考上方/, `${id}: question refers to surrounding content`);
    assert.doesNotMatch(question.question, /範例|上方|上述|如圖|前題|程式碼中|本章/, `${id}: question needs surrounding example context`);
  }
}
let revisedQuestions = 0;
for (const [id, revisions] of Object.entries(independentQuizEdits)) {
  const chapter = chapters.find(c => c.id === id);
  for (const [index, revision] of Object.entries(revisions)) {
    for (const [field, value] of Object.entries(revision)) {
      assert.deepEqual(chapter.quiz[index][field], value, `${id} quiz ${index}: revision drift`);
    }
    revisedQuestions++;
  }
}
console.log(`Independent lab data: ${normalizedSources.size} source/dataset pairs and ${revisedQuestions} quiz revisions checked (not HDL simulation).`);
