/**
 * data_quality.test.mjs
 * 
 * Unit tests to validate ALL chapter data quality:
 *  1. Every chapter has at least one code example in its sections
 *  2. SV/UVM core chapters have 7 questions, advanced chapters 5; SoC has 10
 *  3. Every quiz question has: question text, 4 options, answer index 0-3, explanation
 *  4. Quiz questions reference the chapter's topic (not generic placeholder text)
 *  5. No duplicate chapter IDs
 *  6. Every chapter has a diagram; question text is unique across all courses
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { auditQuizQuality } from '../../scripts/audit-quiz-quality.mjs';
const readData = name => JSON.parse(fs.readFileSync(new URL(`../public/${name}.json`, import.meta.url), 'utf8'));
const svChapters = readData('svChapters');
const uvmChapters = readData('uvmChapters');
const socChapters = readData('socChapters');
const interviewData = readData('interviewData');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];
const seenQuestions = new Set();
const expectedChapterCounts = { svChapters: 147, uvmChapters: 117, socChapters: 11 };

function assert(condition, testName, detail) {
    totalTests++;
    if (condition) {
        passedTests++;
    } else {
        failedTests++;
        failures.push(`  FAIL: ${testName} — ${detail}`);
    }
}

function testChapterArray(chapters, label) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${label} (${chapters.length} chapters)`);
    console.log('='.repeat(60));

    // ---- Test: No duplicate IDs ----
    const ids = chapters.map(c => c.id);
    const uniqueIds = new Set(ids);
    assert(chapters.length === expectedChapterCounts[label], `${label}: complete curriculum`, `Unexpected chapter count: ${chapters.length}`);
    assert(ids.length === uniqueIds.size, `${label}: No duplicate IDs`,
        `Found ${ids.length - uniqueIds.size} duplicate IDs`);

    for (const ch of chapters) {
        const chLabel = `${label} [${ch.id}] "${ch.title}"`;

        // ---- Test: Has id, num, title, desc ----
        assert(typeof ch.id === 'string' && ch.id.length > 0,
            `${chLabel}: has id`, `id is missing or empty`);
        assert(typeof ch.num === 'number',
            `${chLabel}: has num`, `num is missing`);
        assert(typeof ch.title === 'string' && ch.title.length > 2,
            `${chLabel}: has title`, `title is "${ch.title}"`);
        assert(typeof ch.desc === 'string' && ch.desc.length > 5,
            `${chLabel}: has description`, `desc is "${ch.desc}"`);

        // ---- Test: Has sections with at least one code example ----
        assert(Array.isArray(ch.sections) && ch.sections.length > 0,
            `${chLabel}: has sections`, `sections is missing or empty`);

        const sections = Array.isArray(ch.sections) ? ch.sections : [];
        const hasCode = sections.some(s => typeof s.code === 'string' && s.code.length > 10);
        assert(hasCode, `${chLabel}: has code example`,
            `No section contains a code snippet (>10 chars)`);

        assert(sections.some(s => typeof s.mermaid === 'string' && s.mermaid.trim().length > 10),
            `${chLabel}: has diagram`, 'Missing Mermaid diagram');
        // Standards are introduced at course level, not repeated under a fixed title in every chapter.
        if (ch.id === 'uvm-ch1') assert(sections.some(s => s.title?.includes('IEEE 1800.2')),
            `${chLabel}: introduces IEEE 1800.2`, 'Missing UVM standards introduction');

        // Explicit curriculum contract: core ch1-ch10 = 7, advanced = 5, SoC = 10.
        assert(Array.isArray(ch.quiz),
            `${chLabel}: has quiz array`, `quiz is missing`);

        if (Array.isArray(ch.quiz)) {
            const expectedQuestions = label === 'socChapters' ? 10 : /^(sv|uvm)-ch([1-9]|10)$/.test(ch.id) ? 7 : 5;
            assert(ch.quiz.length === expectedQuestions,
                `${chLabel}: quiz has ${expectedQuestions} questions`, `quiz has ${ch.quiz.length} questions`);

            for (let qi = 0; qi < ch.quiz.length; qi++) {
                const q = ch.quiz[qi];
                const qLabel = `${chLabel} Q${qi + 1}`;

                // Has question text
                assert(typeof q.question === 'string' && q.question.length > 5,
                    `${qLabel}: has question text`, `question is "${q.question}"`);

                // Has 4 options
                assert(Array.isArray(q.options) && q.options.length === 4,
                    `${qLabel}: has 4 options`, `options count: ${q.options?.length}`);

                // Has valid answer (0-3)
                assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3,
                    `${qLabel}: answer is 0-3`, `answer is ${q.answer}`);

                // Has explanation
                assert(typeof q.explanation === 'string' && q.explanation.length > 5,
                    `${qLabel}: has explanation`, `explanation is "${q.explanation}"`);

                // ---- KEY TEST: Question is NOT generic placeholder ----
                const questionText = typeof q.question === 'string' ? q.question.trim().replace(/\s+/g, ' ') : '';
                assert(!seenQuestions.has(questionText), `${qLabel}: globally unique question`, 'Duplicate question text');
                seenQuestions.add(questionText);
                const isGenericPlaceholder =
                    (questionText.includes('選項 A') && questionText.includes('選項 B')) ||
                    questionText === 'placeholder' ||
                    questionText.match(/^Quiz #\d+/);
                assert(!isGenericPlaceholder,
                    `${qLabel}: is not generic placeholder`, `Question appears to be placeholder text`);

                // Options are not all identical
                if (Array.isArray(q.options) && q.options.length === 4) {
                    const uniqueOpts = new Set(q.options.map(o => typeof o === 'string' ? o.trim() : ''));
                    assert(uniqueOpts.size === 4 && !uniqueOpts.has(''),
                        `${qLabel}: options are distinct nonempty strings`, `Invalid or duplicate options`);
                }
            }

            // ---- ANTI-SPAM TEST: Options must not be identical across all questions in the chapter
            const allOptionStrings = ch.quiz.map(q => JSON.stringify(q.options));
            const uniqueOptionSets = new Set(allOptionStrings);
            assert(uniqueOptionSets.size > 2,
                `${chLabel}: quiz options are not repetitive`, `Found only ${uniqueOptionSets.size} unique option sets for ${ch.quiz.length} questions`);
        }
    }
}

function testExtendedCourses(courses) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: courses (${courses.length} courses)`);
    console.log('='.repeat(60));

    assert(courses.length > 0, 'courses: not empty', 'Array is empty');

    for (const course of courses) {
        const cLabel = `extCourse "${course.courseName}"`;

        assert(typeof course.courseId === 'string', `${cLabel}: has courseId`, 'missing courseId');
        assert(typeof course.courseName === 'string', `${cLabel}: has courseName`, 'missing courseName');
        assert(Array.isArray(course.chapters) && course.chapters.length > 0,
            `${cLabel}: has chapters`, 'chapters missing or empty');

        for (const ch of course.chapters) {
            const chLabel = `${cLabel} [${ch.id}] "${ch.title}"`;

            assert(typeof ch.id === 'string', `${chLabel}: has id`, 'missing id');
            assert(typeof ch.title === 'string', `${chLabel}: has title`, 'missing title');
            assert(Array.isArray(ch.sections) && ch.sections.length > 0,
                `${chLabel}: has sections`, 'sections missing or empty');

            const hasCode = ch.sections.some(s => typeof s.code === 'string' && s.code.length > 5);
            assert(hasCode, `${chLabel}: has code example`,
                'No section contains a code snippet');
        }
    }
}

// Run all tests
console.log('\n🧪 SV/UVM Learning Platform — Data Quality Unit Tests\n');

testChapterArray(svChapters, 'svChapters');
testChapterArray(uvmChapters, 'uvmChapters');
testChapterArray(socChapters, 'socChapters');

// Check interviewData format
console.log(`\n${'='.repeat(60)}`);
console.log(`Testing: interviewData`);
console.log('='.repeat(60));
assert(Array.isArray(interviewData.sv) && interviewData.sv.length > 0,
    'interviewData: has sv questions', `sv array length: ${interviewData.sv?.length}`);
assert(Array.isArray(interviewData.uvm) && interviewData.uvm.length > 0,
    'interviewData: has uvm questions', `uvm array length: ${interviewData.uvm?.length}`);
for (const q of [...interviewData.sv, ...interviewData.uvm]) {
    assert(typeof q.q === 'string' && q.q.length > 5, 'interview Q: has question content', `Q is "${q.q}"`);
    assert(typeof q.a === 'string' && q.a.length > 5, 'interview A: has answer content', `A is "${q.a}"`);
}

// Check M1 / P0-03 Quiz Quality Metrics (ALL 1,470 + Core 228)
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const quizQuality = auditQuizQuality(repoRoot);
assert(quizQuality.counts.core === 228, 'quizQuality: core 228 count (SV 64 + UVM 54 + SoC 110)', `got ${quizQuality.counts.core}`);
assert(quizQuality.all.answerHintLeakage === 0, 'quizQuality: zero answer hint leakage across all 1,470 quizzes', `found ${quizQuality.all.answerHintLeakage} leaks`);
assert(quizQuality.all.duplicateQuestions === 0, 'quizQuality: zero duplicate questions across all 1,470 quizzes', `found ${quizQuality.all.duplicateQuestions}`);
assert(quizQuality.core.uniqueLongestRate <= 35, 'quizQuality: core 228 unique longest correct answer rate <= 35%', `got ${quizQuality.core.uniqueLongestRate}%`);
assert(quizQuality.core.explanationCompleteness.rate === 100, 'quizQuality: core 228 explanation completeness 100%', `got ${quizQuality.core.explanationCompleteness.rate}%`);
console.log(`Quiz Quality Gate: ALL leaks=${quizQuality.all.answerHintLeakage}/1470 | CORE(228) uniqueLongest=${quizQuality.core.uniqueLongestRate}% (ratio=${quizQuality.core.distractorQuality.distractorToCorrectRatio})`);

// Print summary
console.log(`\n${'='.repeat(60)}`);
console.log(`📊 RESULTS: ${passedTests}/${totalTests} passed, ${failedTests} failed`);
console.log('='.repeat(60));

if (failures.length > 0) {
    console.log('\n❌ FAILURES:');
    failures.forEach(f => console.log(f));
}

if (failedTests === 0) {
    console.log('\n✅ ALL TESTS PASSED!');
} else {
    console.log(`\n❌ ${failedTests} TESTS FAILED — see details above`);
    process.exit(1);
}
