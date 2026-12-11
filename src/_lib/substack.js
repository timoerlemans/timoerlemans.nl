import { plainText, rssItems, stripHtml, text } from './xml.js';

const TEASER_MAX = 200;

function teaser(description) {
    const plain = stripHtml(description);
    if (plain.length <= TEASER_MAX) {
        return plain;
    }
    const cut = plain.slice(0, TEASER_MAX + 1);
    const lastSpace = cut.lastIndexOf(' ');
    const base = lastSpace > 0 ? cut.slice(0, lastSpace) : plain.slice(0, TEASER_MAX);
    return `${base.replace(/[\s.,;:!?–-]+$/, '')}…`;
}

export function parseSubstackFeed(xml) {
    return rssItems(xml)
        .map(item => ({
            title: plainText(text(item.title)),
            url: text(item.link),
            date: new Date(text(item.pubDate)),
            teaser: teaser(text(item.description))
        }))
        .filter(post => post.title && post.url.startsWith('https://') && !Number.isNaN(post.date.getTime()))
        .sort((a, b) => b.date - a.date);
}
