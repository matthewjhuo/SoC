import Prism from 'prismjs';
import 'prismjs/components/prism-verilog.js';
import 'prismjs/components/prism-c.js';
import 'prismjs/components/prism-bash.js';

const languages = {
    verilog: Prism.languages.verilog,
    systemverilog: Prism.languages.verilog,
    c: Prism.languages.c,
    bash: Prism.languages.bash,
};

export function highlightCode(code, lang = 'verilog') {
    const source = String(code ?? '');
    const grammar = languages[lang];
    // Prism tokenizes the original source once and escapes it while rendering.
    // Never run text replacements over generated HTML: that corrupts token tags.
    return grammar ? Prism.highlight(source, grammar, lang) : Prism.util.encode(source);
}
