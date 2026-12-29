// Curriculum Graph Automated Integrity & Negative Test Suite (M2-02)
// Verifies live 287-chapter curriculumGraph.json AND proves all 6 required negative checks catch defects:
// 1. Missing Dependency
// 2. Circular Dependency
// 3. Duplicate ID
// 4. Unreachable Chapter
// 5. Invalid Next Chapter
// 6. Invalid Assessment Mapping
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCurriculumGraph } from '../src/utils/curriculumGraphValidator.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const publicDir = path.join(rootDir, 'sv-uvm-app', 'public');

const fnd = JSON.parse(fs.readFileSync(path.join(publicDir, 'foundationChapters.json'), 'utf8'));
const sv = JSON.parse(fs.readFileSync(path.join(publicDir, 'svChapters.json'), 'utf8'));
const uvm = JSON.parse(fs.readFileSync(path.join(publicDir, 'uvmChapters.json'), 'utf8'));
const soc = JSON.parse(fs.readFileSync(path.join(publicDir, 'socChapters.json'), 'utf8'));
const graph = JSON.parse(fs.readFileSync(path.join(publicDir, 'curriculumGraph.json'), 'utf8'));

// 1. Positive verification on live 287-chapter graph
assert.equal(graph.totalChapters, 287, 'curriculumGraph.json must cover exactly 287 chapters (12 + 275)');
assert.equal(graph.chapters.length, 287);

const actualQuizMap = new Map();
for (const ch of [...fnd, ...sv, ...uvm, ...soc]) {
  actualQuizMap.set(ch.id, (ch.quiz || []).length);
}
assert.equal(actualQuizMap.size, 287, 'All 287 chapter IDs must be globally unique across all 4 courses');

// Verify ZERO existing 275 chapter IDs were broken
const graphIds = new Set(graph.chapters.map(n => n.id));
for (const ch of [...sv, ...uvm, ...soc]) {
  assert.ok(graphIds.has(ch.id), `Existing chapter ID missing from graph: ${ch.id}`);
}

const liveResult = validateCurriculumGraph(graph, actualQuizMap);
assert.equal(liveResult.valid, true, `Live curriculumGraph.json failed validation: ${JSON.stringify(liveResult.errors.slice(0, 5))}`);
assert.equal(liveResult.errorCount, 0);

// Helper base fixture for the 6 negative tests
const baseFixture = () => ({
  chapters: [
    {
      id: 'a', domain: 'digital-logic', difficulty: 'beginner', estimatedMinutes: 20,
      prerequisites: [], objectives: ['objA'], skills: ['digital-logic'], recommendedNext: ['b'],
      assessment: { chapterId: 'a', quizCount: 5, minPassAccuracy: 80 },
      masteryCriteria: { requireReadingComplete: true, minQuizAccuracy: 80 },
    },
    {
      id: 'b', domain: 'verilog-rtl', difficulty: 'beginner', estimatedMinutes: 25,
      prerequisites: ['a'], objectives: ['objB'], skills: ['verilog-rtl'], recommendedNext: [],
      assessment: { chapterId: 'b', quizCount: 5, minPassAccuracy: 80 },
      masteryCriteria: { requireReadingComplete: true, minQuizAccuracy: 80 },
    },
  ],
});
const baseQuizMap = new Map([['a', 5], ['b', 5]]);
assert.equal(validateCurriculumGraph(baseFixture(), baseQuizMap).valid, true);

// NEG-G1: Missing Dependency
{
  const g = baseFixture();
  g.chapters[1].prerequisites = ['nonexistent-ch'];
  const r = validateCurriculumGraph(g, baseQuizMap);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'MISSING_DEPENDENCY'), 'Must detect Missing Dependency');
}

// NEG-G2: Circular Dependency
{
  const g = baseFixture();
  g.chapters[0].prerequisites = ['b'];
  const r = validateCurriculumGraph(g, baseQuizMap);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'CIRCULAR_DEPENDENCY'), 'Must detect Circular Dependency');
}

// NEG-G3: Duplicate ID
{
  const g = baseFixture();
  g.chapters.push({ ...g.chapters[1] });
  const r = validateCurriculumGraph(g, baseQuizMap);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'DUPLICATE_ID'), 'Must detect Duplicate ID');
}

// NEG-G4: Unreachable Chapter
{
  const g = baseFixture();
  g.chapters.push({
    id: 'orphan1', domain: 'uvm', difficulty: 'advanced', estimatedMinutes: 30,
    prerequisites: ['orphan2'], objectives: ['o1'], skills: ['uvm'], recommendedNext: [],
    assessment: { chapterId: 'orphan1', quizCount: 5, minPassAccuracy: 80 },
    masteryCriteria: { requireReadingComplete: true, minQuizAccuracy: 80 },
  });
  g.chapters.push({
    id: 'orphan2', domain: 'uvm', difficulty: 'advanced', estimatedMinutes: 30,
    prerequisites: ['orphan1'], objectives: ['o2'], skills: ['uvm'], recommendedNext: [],
    assessment: { chapterId: 'orphan2', quizCount: 5, minPassAccuracy: 80 },
    masteryCriteria: { requireReadingComplete: true, minQuizAccuracy: 80 },
  });
  const m = new Map([...baseQuizMap, ['orphan1', 5], ['orphan2', 5]]);
  const r = validateCurriculumGraph(g, m);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'UNREACHABLE_CHAPTER'), 'Must detect Unreachable Chapter');
}

// NEG-G5: Invalid Next Chapter
{
  const g = baseFixture();
  g.chapters[1].recommendedNext = ['does-not-exist'];
  const r = validateCurriculumGraph(g, baseQuizMap);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'INVALID_NEXT_CHAPTER'), 'Must detect Invalid Next Chapter');
}

// NEG-G6: Invalid Assessment Mapping
{
  const g = baseFixture();
  g.chapters[1].assessment.quizCount = 999;
  const r = validateCurriculumGraph(g, baseQuizMap);
  assert.equal(r.valid, false);
  assert.ok(r.errors.some(e => e.type === 'INVALID_ASSESSMENT_MAPPING'), 'Must detect Invalid Assessment Mapping');
}

console.log('Curriculum graph tests passed: 287/287 chapters valid + 6/6 negative integrity checks caught.');
