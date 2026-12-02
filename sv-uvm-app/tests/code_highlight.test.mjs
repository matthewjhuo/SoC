import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from 'cheerio';
import { highlightCode } from '../src/utils/highlightCode.js';

function checkRenderedSource(source, lang, label) {
    const html = highlightCode(source, lang);
    const $ = load(`<code>${html}</code>`);
    const code = $('code');
    assert.equal(code.text(), source, `${label}: visible code differs from source`);
    assert.ok(code.find('*').toArray().every(node =>
        node.name === 'span' && node.attribs.class?.split(' ').includes('token')
    ), `${label}: unexpected or broken markup in highlighted code`);
}

checkRenderedSource('module demo; logic [7:0] x; // class token\nendmodule', 'verilog', 'SV keywords and comments');
checkRenderedSource('"class=\\"token\\"" <script>alert(1)</script> &', 'verilog', 'escaped HTML and quoted tokens');
checkRenderedSource('int main(void) { return 0; }', 'c', 'C companion code');
checkRenderedSource('echo "hello" && ls', 'bash', 'shell code');
checkRenderedSource('<img src=x onerror=alert(1)>', 'unknown', 'plain-text fallback');

let chaptersChecked = 0;
let snippetsChecked = 0;
for (const name of ['svChapters', 'uvmChapters', 'socChapters']) {
    const chapters = JSON.parse(fs.readFileSync(new URL(`../public/${name}.json`, import.meta.url), 'utf8'));
    for (const chapter of chapters) {
        chaptersChecked++;
        for (const [index, section] of chapter.sections.entries()) {
            for (const [field, lang] of [['code', section.lang || 'verilog'], ['companionCode', 'c']]) {
                if (typeof section[field] !== 'string') continue;
                checkRenderedSource(section[field], lang, `${chapter.id} section ${index} ${field}`);
                snippetsChecked++;
            }
        }
    }
}

console.log(`Code highlighting passed: ${chaptersChecked} chapters, ${snippetsChecked} snippets.`);
