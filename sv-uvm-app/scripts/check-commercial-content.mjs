import fs from 'node:fs';
import { createHash } from 'node:crypto';

const warnOnly = process.argv.includes('--warn-only');

const chapters = ['sv', 'uvm', 'soc'].flatMap(course =>
  JSON.parse(fs.readFileSync(new URL(`../public/${course}Chapters.json`, import.meta.url), 'utf8')));
if (chapters.length !== 275 || new Set(chapters.map(chapter => chapter.id)).size !== 275) {
  console.error('Commercial content gate FAILED: expected 275 unique chapters.');
  process.exit(1);
}
const replacementChapters = chapters.filter(chapter => chapter.id.includes('-cv-'));
if (replacementChapters.length !== 164) {
  console.error(`Commercial content gate FAILED: expected 164 replacement chapters, found ${replacementChapters.length}.`);
  process.exit(1);
}
const audit = JSON.parse(fs.readFileSync(new URL('../../CONTENT_RIGHTS_AUDIT.json', import.meta.url), 'utf8'));
const records = new Map(audit.records.map(record => [record.id, record]));
const digest = chapter => createHash('sha256').update(JSON.stringify({
  title: chapter.title, desc: chapter.desc, sections: chapter.sections, quiz: chapter.quiz,
})).digest('hex');
const pending = replacementChapters.filter(chapter =>
  (chapter.editorialStatus !== 'approved' ||
    records.get(chapter.id)?.contentSha256 !== digest(chapter) ||
    records.get(chapter.id)?.editorialReview !== 'approved' ||
    records.get(chapter.id)?.rightsReview !== 'approved' ||
    !records.get(chapter.id)?.reviewedBy || !records.get(chapter.id)?.reviewedAt || !records.get(chapter.id)?.rightsBasis ||
    (records.get(chapter.id)?.primaryCodeMatched160CharacterSpans.length && !records.get(chapter.id)?.overlapDisposition)));
if (pending.length) {
  const message = `${pending.length} chapters still require originality and rights review; this iOS artifact is a draft, not an approved commercial release.`;
  if (warnOnly) {
    console.warn(`Commercial content WARNING: ${message}`);
    console.log(`::warning title=Commercial content review pending::${message}`);
  } else {
    console.error(`Commercial content gate FAILED: ${message}`);
    process.exitCode = 1;
  }
  console.log(`First pending chapters: ${pending.slice(0, 10).map(chapter => chapter.id).join(', ')}`);
} else {
  console.log('Commercial content gate: all 164 replacement chapters have review records. Confirm other release checks separately.');
}
