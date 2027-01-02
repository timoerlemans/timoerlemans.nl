/**
 * Mapt een array van RSS-items naar het interne post-formaat.
 * @param {Array} items
 * @returns {Array<{title: string, url: string, date: Date, teaser: string}>}
 */
export function parseSubstackFeed(items) {
  return items.map(item => {
    const snippet = item.contentSnippet || '';
    const teaser = snippet.length > 200
      ? snippet.slice(0, 200) + '...'
      : snippet;

    return {
      title: item.title || '',
      url: item.link || '',
      date: item.pubDate ? new Date(item.pubDate) : new Date(0),
      teaser
    };
  });
}
