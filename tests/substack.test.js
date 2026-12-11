import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseSubstackFeed } from '../src/_lib/substack.js';

const fixture = readFileSync(new URL('./fixtures/substack.xml', import.meta.url), 'utf8');

describe('parseSubstackFeed', () => {
    const posts = parseSubstackFeed(fixture);

    it('returns ten posts, newest first', () => {
        expect(posts).toHaveLength(10);
        expect(posts[0].title).toBe('Hoe leg je een kind uit dat vrijheid niet vanzelfsprekend is?');
        expect(posts[0].url.startsWith('https://oerlemans.substack.com/p/')).toBe(true);
        for (let i = 0; i < posts.length; i++) {
            expect(posts[i].date).toBeInstanceOf(Date);
            expect(Number.isNaN(posts[i].date.getTime())).toBe(false);
            if (i > 0) {
                expect(posts[i - 1].date.getTime()).toBeGreaterThanOrEqual(posts[i].date.getTime());
            }
        }
    });

    it('gives short teasers without html', () => {
        for (const post of posts) {
            expect(post.teaser.length).toBeLessThanOrEqual(201);
            expect(post.teaser).not.toContain('<');
        }
    });

    it('truncates long descriptions on a word boundary with an ellipsis', () => {
        const long = 'woord '.repeat(60);
        const xml = `<rss><channel><item><title>T</title><link>https://oerlemans.substack.com/p/t</link><pubDate>Tue, 05 May 2026 21:25:11 GMT</pubDate><description><![CDATA[<p>${long}</p>]]></description></item></channel></rss>`;
        const [post] = parseSubstackFeed(xml);
        expect(post.teaser.endsWith('woord…')).toBe(true);
        expect(post.teaser.length).toBeLessThanOrEqual(201);
    });

    it('returns an empty list for an html error page', () => {
        expect(parseSubstackFeed('<html><body>404</body></html>')).toEqual([]);
    });

    it('returns an empty list for broken xml', () => {
        expect(parseSubstackFeed('<rss><channel><item>')).toEqual([]);
    });

    it('returns an empty list for null', () => {
        expect(parseSubstackFeed(null)).toEqual([]);
    });
});

describe('parseSubstackFeed titles', () => {
    const feed = title => `<rss><channel><item><title>${title}</title><link>https://oerlemans.substack.com/p/t</link><pubDate>Tue, 05 May 2026 21:25:11 GMT</pubDate><description>x</description></item></channel></rss>`;

    it('keeps a literal < and > in a title', () => {
        expect(parseSubstackFeed(feed('Love &lt;3 &gt; Hate'))[0].title).toBe('Love <3 > Hate');
    });

    it('keeps a numeric title as written', () => {
        expect(parseSubstackFeed(feed('007'))[0].title).toBe('007');
    });
});
