import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export function computeChapterDigest(chapter) {
  return createHash('sha256')
    .update(JSON.stringify({
      title: chapter.title,
      desc: chapter.desc,
      sections: chapter.sections,
      quiz: chapter.quiz,
    }))
    .digest('hex');
}

export function loadWorkspace(rootDir) {
  const auditPath = path.join(rootDir, 'CONTENT_RIGHTS_AUDIT.json');
  const svPath = path.join(rootDir, 'sv-uvm-app', 'public', 'svChapters.json');
  const uvmPath = path.join(rootDir, 'sv-uvm-app', 'public', 'uvmChapters.json');
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
  const svChapters = JSON.parse(fs.readFileSync(svPath, 'utf8'));
  const uvmChapters = JSON.parse(fs.readFileSync(uvmPath, 'utf8'));
  return { auditPath, svPath, uvmPath, audit, svChapters, uvmChapters };
}

function findChapter(id, svChapters, uvmChapters) {
  const svIdx = svChapters.findIndex(ch => ch.id === id);
  if (svIdx >= 0) return { course: 'sv', index: svIdx, chapter: svChapters[svIdx] };
  const uvmIdx = uvmChapters.findIndex(ch => ch.id === id);
  if (uvmIdx >= 0) return { course: 'uvm', index: uvmIdx, chapter: uvmChapters[uvmIdx] };
  return null;
}

export function getReviewStatus(rootDir) {
  const { audit, svChapters, uvmChapters } = loadWorkspace(rootDir);
  const allById = new Map([...svChapters, ...uvmChapters].map(ch => [ch.id, ch]));
  let approved = 0;
  let stale = 0;
  const pendingIds = [];
  const overlapPending = [];
  for (const record of audit.records) {
    const ch = allById.get(record.id);
    const liveHash = ch ? computeChapterDigest(ch) : null;
    const hashMatches = liveHash === record.contentSha256;
    if (!hashMatches) stale++;
    const isApproved =
      ch?.editorialStatus === 'approved' &&
      record.editorialReview === 'approved' &&
      record.rightsReview === 'approved' &&
      Boolean(record.reviewedBy && record.reviewedAt && record.rightsBasis) &&
      hashMatches &&
      (!record.primaryCodeMatched160CharacterSpans.length || Boolean(record.overlapDisposition));
    if (isApproved) approved++;
    else pendingIds.push(record.id);
    if (record.primaryCodeMatched160CharacterSpans.length && !record.overlapDisposition) {
      overlapPending.push(record.id);
    }
  }
  return {
    total: audit.records.length,
    approved,
    pending: pendingIds.length,
    staleHashes: stale,
    overlapPending,
    nextPending: pendingIds.slice(0, 15),
  };
}

export function inspectChapter(rootDir, id) {
  const { audit, svChapters, uvmChapters } = loadWorkspace(rootDir);
  const found = findChapter(id, svChapters, uvmChapters);
  if (!found) throw new Error(`Unknown chapter id: ${id}`);
  const record = audit.records.find(r => r.id === id);
  if (!record) throw new Error(`Chapter ${id} is not in CONTENT_RIGHTS_AUDIT.json`);
  const liveHash = computeChapterDigest(found.chapter);
  return {
    id,
    course: found.course,
    group: found.chapter.group,
    title: found.chapter.title,
    desc: found.chapter.desc,
    editorialStatus: found.chapter.editorialStatus,
    hashMatchesAudit: liveHash === record.contentSha256,
    liveHash,
    auditRecord: record,
    sections: found.chapter.sections,
    quiz: found.chapter.quiz,
  };
}

export function applySignOff({ audit, svChapters, uvmChapters }, { id, reviewer, basis, notes = '', disposition = '', date = new Date().toISOString().slice(0, 10) }) {
  if (!id || id.includes('*') || id.toLowerCase() === 'all') {
    throw new Error('Single explicit chapter id is required; batch sign-off is not allowed.');
  }
  const cleanReviewer = String(reviewer || '').trim();
  const cleanBasis = String(basis || '').trim();
  if (cleanReviewer.length < 2) throw new Error('--reviewer must be a real reviewer name (at least 2 characters).');
  if (cleanBasis.length < 8) throw new Error('--basis must describe the originality/rights basis (at least 8 characters).');

  const found = findChapter(id, svChapters, uvmChapters);
  if (!found) throw new Error(`Unknown chapter id: ${id}`);
  const record = audit.records.find(r => r.id === id);
  if (!record) throw new Error(`Chapter ${id} is not in CONTENT_RIGHTS_AUDIT.json`);

  const liveHash = computeChapterDigest(found.chapter);
  if (liveHash !== record.contentSha256) {
    throw new Error(`Content hash for ${id} differs from CONTENT_RIGHTS_AUDIT.json. Re-run audit-source-overlap.mjs first.`);
  }
  if (record.primaryCodeMatched160CharacterSpans.length && !String(disposition || '').trim()) {
    throw new Error(`Chapter ${id} has overlap spans and requires --disposition explaining human review.`);
  }

  record.editorialReview = 'approved';
  record.rightsReview = 'approved';
  record.reviewedBy = cleanReviewer;
  record.reviewedAt = date;
  record.rightsBasis = cleanBasis;
  if (String(notes || '').trim()) record.reviewNotes = String(notes).trim();
  if (String(disposition || '').trim()) record.overlapDisposition = String(disposition).trim();

  found.chapter.editorialStatus = 'approved';
  found.chapter.reviewedBy = cleanReviewer;
  found.chapter.reviewedAt = date;
  found.chapter.rightsBasis = cleanBasis;

  return { course: found.course, id, reviewedBy: cleanReviewer, reviewedAt: date, rightsBasis: cleanBasis };
}

export function signOffChapter(rootDir, opts) {
  const workspace = loadWorkspace(rootDir);
  const result = applySignOff(workspace, opts);
  fs.writeFileSync(workspace.auditPath, `${JSON.stringify(workspace.audit, null, 2)}\n`, 'utf8');
  const coursePath = result.course === 'sv' ? workspace.svPath : workspace.uvmPath;
  const courseList = result.course === 'sv' ? workspace.svChapters : workspace.uvmChapters;
  fs.writeFileSync(coursePath, `${JSON.stringify(courseList, null, 2)}\n`, 'utf8');
  return result;
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--status') opts.mode = 'status';
    else if (arg === '--inspect') { opts.mode = 'inspect'; opts.id = argv[++i]; }
    else if (arg === '--signoff') { opts.mode = 'signoff'; opts.id = argv[++i]; }
    else if (arg === '--reviewer') opts.reviewer = argv[++i];
    else if (arg === '--basis') opts.basis = argv[++i];
    else if (arg === '--notes') opts.notes = argv[++i];
    else if (arg === '--disposition') opts.disposition = argv[++i];
    else if (arg === '--date') opts.date = argv[++i];
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const opts = parseArgs(process.argv.slice(2));
  if (opts.mode === 'status') {
    console.log(JSON.stringify(getReviewStatus(rootDir), null, 2));
  } else if (opts.mode === 'inspect') {
    console.log(JSON.stringify(inspectChapter(rootDir, opts.id), null, 2));
  } else if (opts.mode === 'signoff') {
    console.log(JSON.stringify(signOffChapter(rootDir, opts), null, 2));
  } else {
    console.log([
      'Usage (human chapter-by-chapter review helper; never auto-approves):',
      '  node sv-uvm-app/scripts/review-chapter.mjs --status',
      '  node sv-uvm-app/scripts/review-chapter.mjs --inspect <chapter-id>',
      '  node sv-uvm-app/scripts/review-chapter.mjs --signoff <chapter-id> --reviewer "Name" --basis "Original lab & quiz verified against IEEE 1800"',
    ].join('\n'));
  }
}
