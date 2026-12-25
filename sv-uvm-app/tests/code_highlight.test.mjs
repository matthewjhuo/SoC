import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseFragment } from 'parse5';
import { highlightCode } from '../src/utils/highlightCode.js';

function checkRenderedSource(source, lang, label) {
    const html = highlightCode(source, lang);
    function visible(node) {
        if (node.nodeName === '#text') return node.value;
        assert.ok(node.tagName === 'span' && node.attrs.length === 1 &&
            node.attrs[0].name === 'class' && node.attrs[0].value.split(' ').includes('token'),
            `${label}: unexpected markup`);
        return node.childNodes.map(visible).join('');
    }
    assert.equal(parseFragment(html).childNodes.map(visible).join(''), source, `${label}: visible code differs from source`);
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
