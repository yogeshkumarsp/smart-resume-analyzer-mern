
/**
 * Normalize accidental HTML line breaks in Markdown.
 * Preserve fenced code blocks, inline code and Markdown tables.
 */
export const normalizeMarkdown = (text) => {
    const raw = String(text || '').replace(/\r\n/g, '\n');

    if (!raw.trim()) return '';

    const segments = raw.split(/(```[\s\S]*?```|`[^`\n]+`)/g);

    return segments
        .map((segment, idx) => {
            if (idx % 2 === 1) return segment;

            return segment
                .split('\n')
                .map((line) => {
                    if (/^\s*\|/.test(line)) {
                        return line.replace(/\s*<br\s*\/?>\s*/gi, ', ');
                    }

                    return line.replace(/[ \t]*<br\s*\/?>[ \t]*/gi, '\n');
                })
                .join('\n')
                .replace(/\n{3,}/g, '\n\n');
        })
        .join('')
        .trim();
};
