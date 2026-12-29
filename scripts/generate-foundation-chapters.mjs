#!/usr/bin/env node
// Writes sv-uvm-app/public/foundationChapters.json deterministically from foundationChaptersSource.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOUNDATION_CHAPTERS } from '../sv-uvm-app/data_sources/foundationChaptersSource.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outPath = path.join(rootDir, 'sv-uvm-app', 'public', 'foundationChapters.json');
const normalized = FOUNDATION_CHAPTERS.map(ch => ({
  ...ch,
  quiz: (ch.quiz || []).map(item => ({
    question: item.question ?? item.q,
    options: item.options,
    answer: item.answer ?? item.ans,
    explanation: item.explanation ?? item.exp,
  })),
}));
fs.writeFileSync(outPath, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
console.log(`Wrote ${normalized.length} foundation chapters (${normalized.reduce((s, c) => s + c.quiz.length, 0)} quizzes) to sv-uvm-app/public/foundationChapters.json`);
