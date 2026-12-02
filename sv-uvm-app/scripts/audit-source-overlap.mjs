import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

// One-time comparison against the pre-removal source snapshot in Git history.
// Absence of exact overlap is not a legal originality determination.
const baseline = process.argv.slice(2).find(argument => !argument.startsWith('--')) || '621e4f6d3ca925b35f7d8bda572b4c3118c4a771';
const root = new URL('../../', import.meta.url);
const normalize = value => String(value || '').replace(/\s+/g, '');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const parseHistoricalExport = path => {
  const raw = execFileSync('git', ['show', `${baseline}:${path}`], { cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  return JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
};

const sourceSections = ['chipverifyCourses', 'cvUvmCourses']
  .flatMap(name => parseHistoricalExport(`sv-uvm-app/data_sources/${name}.js`))
  .flatMap(course => course.chapters)
  .flatMap(chapter => chapter.sections);
const sourceCodes = sourceSections.map(section => normalize(section.code))
  .filter(code => code.length >= 120);
const sourceTexts = sourceSections.map(section => normalize(section.content))
  .filter(content => content.length >= 120);

const chapters = ['sv', 'uvm'].flatMap(course =>
  JSON.parse(fs.readFileSync(new URL(`../public/${course}Chapters.json`, import.meta.url), 'utf8')))
  .filter(chapter => chapter.id.includes('-cv-'));
const matches = [];
const quizMatches = [];
const lessonMatches = [];
const existingAuditPath = new URL('../../CONTENT_RIGHTS_AUDIT.json', import.meta.url);
const existingRecords = fs.existsSync(existingAuditPath)
  ? new Map(JSON.parse(fs.readFileSync(existingAuditPath, 'utf8')).records.map(r => [r.id, r]))
  : new Map();
const records = [];
for (const chapter of chapters) {
  const lab = normalize(chapter.sections.find(section => section.exampleRole === 'primary')?.code);
  if (!lab) throw new Error(`Missing main lab: ${chapter.id}`);
  const exact = sourceCodes.some(code => code === lab);
  const longSpans = [];
  for (let offset = 0; offset + 160 <= lab.length; offset += 80) {
    const span = lab.slice(offset, offset + 160);
    if (sourceCodes.some(code => code.includes(span))) longSpans.push(offset);
  }
  if (exact || longSpans.length) matches.push({ chapter: chapter.id, exact, matched160CharacterSpans: longSpans });
  const chapterQuizMatches = [];
  const lessonText = normalize(`${chapter.desc}${chapter.sections[0]?.content}`);
  const chapterLessonMatches = [];
  for (let offset = 0; offset + 120 <= lessonText.length; offset += 60) {
    if (sourceTexts.some(source => source.includes(lessonText.slice(offset, offset + 120)))) {
      chapterLessonMatches.push(offset);
      lessonMatches.push({ chapter: chapter.id, offset });
    }
  }
  chapter.quiz.forEach((question, index) => {
    const text = normalize(`${question.question}${question.explanation}`);
    for (let offset = 0; offset + 120 <= text.length; offset += 60) {
      if (sourceTexts.some(source => source.includes(text.slice(offset, offset + 120)))) {
        const match = { chapter: chapter.id, question: index, offset };
        quizMatches.push(match);
        chapterQuizMatches.push(match);
      }
    }
  });
  const contentSha256 = digest({ title: chapter.title, desc: chapter.desc, sections: chapter.sections, quiz: chapter.quiz });
  const prev = existingRecords.get(chapter.id);
  const preserveSignoff = prev && prev.contentSha256 === contentSha256 && prev.editorialReview === 'approved' && prev.rightsReview === 'approved';
  const entry = {
    id: chapter.id,
    title: chapter.title,
    contentSha256,
    primaryCodeExactMatch: exact,
    primaryCodeMatched160CharacterSpans: longSpans,
    lessonTextMatched120CharacterSpans: chapterLessonMatches,
    quizTextMatched120CharacterSpans: chapterQuizMatches,
    simulation: chapter.sections.find(section => section.exampleRole === 'primary')?.simulator === 'full-systemverilog'
      ? 'not-verified-full-systemverilog' : 'icarus-regression',
    editorialReview: preserveSignoff ? prev.editorialReview : 'pending',
    rightsReview: preserveSignoff ? prev.rightsReview : 'pending-human-signoff',
  };
  if (preserveSignoff) {
    if (prev.reviewedBy) entry.reviewedBy = prev.reviewedBy;
    if (prev.reviewedAt) entry.reviewedAt = prev.reviewedAt;
    if (prev.rightsBasis) entry.rightsBasis = prev.rightsBasis;
    if (prev.reviewNotes) entry.reviewNotes = prev.reviewNotes;
    if (prev.overlapDisposition) entry.overlapDisposition = prev.overlapDisposition;
  }
  records.push(entry);
}
if (process.argv.includes('--write-manifest')) {
  fs.writeFileSync(new URL('../../CONTENT_RIGHTS_AUDIT.json', import.meta.url),
    `${JSON.stringify({ sourceBaselineCommit: baseline, method: 'exact source-code comparison plus 160-character code and 120-character lesson/quiz-text spans; not a legal opinion', records }, null, 2)}\n`);
}
console.log(JSON.stringify({ baseline, chaptersChecked: chapters.length, sourceCodeBlocks: sourceCodes.length,
  sourceTextBlocks: sourceTexts.length, potentialCodeOverlap: matches,
  potentialLessonTextOverlap: lessonMatches, potentialQuizTextOverlap: quizMatches }, null, 2));
if (matches.length || quizMatches.length || lessonMatches.length) process.exitCode = 1;
