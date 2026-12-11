function toDate(value) {
    if (!value) {
        return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function normalizeReadwiseBooks(json) {
    const results = Array.isArray(json?.results) ? json.results : [];
    return results
        .filter(book => book && typeof book.title === 'string' && book.title.trim())
        .map(book => ({
            title: book.title.trim(),
            author: typeof book.author === 'string' ? book.author.trim() : '',
            url: typeof book.source_url === 'string' && book.source_url.startsWith('https://') ? book.source_url : null,
            lastHighlightAt: toDate(book.last_highlight_at)
        }))
        .sort((a, b) => {
            if (!a.lastHighlightAt || !b.lastHighlightAt) {
                return (a.lastHighlightAt ? 0 : 1) - (b.lastHighlightAt ? 0 : 1);
            }
            return b.lastHighlightAt - a.lastHighlightAt;
        });
}
