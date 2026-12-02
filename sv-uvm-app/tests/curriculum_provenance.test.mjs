import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { originalLessonNotes } from '../data_sources/originalLessonNotes.js';

const audit = JSON.parse(fs.readFileSync(new URL('../../CONTENT_RIGHTS_AUDIT.json', import.meta.url), 'utf8'));
const records = new Map(audit.records.map(record => [record.id, record]));
assert.equal(records.size, 164, 'rights audit must contain 164 unique chapter records');
const digest = chapter => createHash('sha256').update(JSON.stringify({
  title: chapter.title, desc: chapter.desc, sections: chapter.sections, quiz: chapter.quiz,
})).digest('hex');

let pending = 0;
for (const [course, expected] of [['sv', 147], ['uvm', 117]]) {
  const chapters = JSON.parse(fs.readFileSync(new URL(`../public/${course}Chapters.json`, import.meta.url), 'utf8'));
  assert.equal(chapters.length, expected);
  assert.equal(new Set(chapters.map(ch => ch.id)).size, expected);
  chapters.forEach((chapter, index) => {
    assert.equal(chapter.num, index + 1, `${chapter.id}: non-sequential course order`);
    assert.doesNotMatch(JSON.stringify(chapter), /ChipVerify/i, `${chapter.id}: source-branded content remains in public lesson`);
    if (chapter.id.includes('-cv-')) {
      pending++;
      assert.ok(['pending-originality-review', 'approved'].includes(chapter.editorialStatus), chapter.id);
      if (chapter.editorialStatus === 'approved') {
        assert.ok(chapter.reviewedBy && chapter.reviewedAt && chapter.rightsBasis, `${chapter.id}: missing review record`);
      }
      assert.equal(chapter.sections.length, 2, `${chapter.id}: unexpected imported sections`);
      assert.equal(chapter.sections.filter(section => section.exampleRole === 'primary').length, 1, chapter.id);
      assert.equal(chapter.sections.filter(section => section.code).length, 1, chapter.id);
      assert.ok(chapter.sections[0].mermaid.startsWith('flowchart LR'), chapter.id);
      assert.ok(chapter.sections[0].content.includes(originalLessonNotes[chapter.id]), `${chapter.id}: original note missing`);
      assert.equal(records.get(chapter.id)?.contentSha256, digest(chapter), `${chapter.id}: rights audit is stale`);
      assert.ok(!chapter.title.startsWith('進階探討:'), chapter.id);
    }
  });
}
assert.equal(pending, 164);
assert.equal(Object.keys(originalLessonNotes).length, 164);
assert.equal(new Set(Object.values(originalLessonNotes)).size, 164, 'editorial notes must be unique');
const approvedCount = [...records.values()].filter(r => r.editorialReview === 'approved' && r.rightsReview === 'approved').length;
console.log(`Curriculum provenance gate: ${approvedCount}/164 lab-led lessons cleared; imported snippets absent.`);
