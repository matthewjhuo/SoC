// Safe inline rich-text renderer for **bold** and `code` tokens inside chapter titles, tables, quizzes, and explanations.

export function renderInlineRichText(text) {
    if (text === null || text === undefined) return null;
    const str = String(text);
    const tokens = [];
    const pattern = /\*\*(.+?)\*\*|``\s*([^`]+?)\s*``|`([^`]+)`/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(str)) !== null) {
        if (match.index > lastIndex) {
            tokens.push(str.slice(lastIndex, match.index));
        }
        if (match[1] !== undefined) {
            tokens.push(<strong key={match.index}>{match[1]}</strong>);
        } else {
            const codeText = match[2] !== undefined ? match[2] : match[3];
            tokens.push(
                <code
                    key={match.index}
                    style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.88em',
                        padding: '1px 5px',
                        borderRadius: '4px',
                        background: 'rgba(76, 201, 240, 0.12)',
                        color: 'var(--color-accent-cyan)',
                    }}
                >
                    {codeText}
                </code>,
            );
        }
        lastIndex = pattern.lastIndex;
    }

    if (lastIndex < str.length) {
        tokens.push(str.slice(lastIndex));
    }
    return tokens;
}
