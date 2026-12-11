import { describe, it, expect } from 'vitest';
import { hobbySentence, isRecent } from '../src/_lib/hobbies.js';

const chess = 'https://www.chess.com/member/Blauwdruq';
const now = new Date('2026-12-07T12:00:00+01:00');
const B = { title: 'Coachen van Agile Teams', author: 'Lyssa Adkins', url: null, lastHighlightAt: new Date('2026-12-01T10:00:00Z') };
const F = {
    title: 'Office Romance',
    year: 2026,
    rating: '★★★',
    url: 'https://letterboxd.com/timoerlemans/film/office-romance-2026/',
    watchedDate: new Date('2026-11-21')
};

describe('hobbySentence (nl)', () => {
    it('book and film', () => {
        expect(hobbySentence({ book: B, film: F, lang: 'nl', now })).toBe(
            `Ik <a href="${chess}">schaak veel</a>, lees <em>Coachen van Agile Teams</em> en keek laatst <a href="${F.url}"><em>Office Romance</em></a> <span aria-hidden="true">★★★</span><span class="vh">3 van 5 sterren</span>.`
        );
    });

    it('only a book', () => {
        expect(hobbySentence({ book: B, lang: 'nl', now })).toBe(
            `Ik <a href="${chess}">schaak veel</a> en lees <em>Coachen van Agile Teams</em>.`
        );
    });

    it('only a film', () => {
        expect(hobbySentence({ film: F, lang: 'nl', now })).toBe(
            `Ik <a href="${chess}">schaak veel</a> en keek laatst <a href="${F.url}"><em>Office Romance</em></a> <span aria-hidden="true">★★★</span><span class="vh">3 van 5 sterren</span>.`
        );
    });

    it('nothing', () => {
        expect(hobbySentence({ lang: 'nl', now })).toBe(`Ik <a href="${chess}">schaak veel</a>.`);
    });
});

describe('hobbySentence (en)', () => {
    it('book and film', () => {
        expect(hobbySentence({ book: B, film: F, lang: 'en', now })).toBe(
            `I <a href="${chess}">play a lot of chess</a>, I’m reading <em>Coachen van Agile Teams</em> and recently watched <a href="${F.url}"><em>Office Romance</em></a> <span aria-hidden="true">★★★</span><span class="vh">3 out of 5 stars</span>.`
        );
    });

    it('only a book', () => {
        expect(hobbySentence({ book: B, lang: 'en', now })).toBe(
            `I <a href="${chess}">play a lot of chess</a> and I’m reading <em>Coachen van Agile Teams</em>.`
        );
    });
});

describe('hobbySentence details', () => {
    it('links a book with a url', () => {
        const out = hobbySentence({ book: { ...B, url: 'https://example.com/b' }, lang: 'nl', now });
        expect(out).toContain('<a href="https://example.com/b"><em>Coachen van Agile Teams</em></a>');
    });

    it('ends a film without rating on </a>.', () => {
        const out = hobbySentence({ film: { ...F, rating: '' }, lang: 'nl', now });
        expect(out.endsWith('</a>.')).toBe(true);
        expect(out).not.toContain(' .');
        expect(out).not.toContain('undefined');
    });

    it('escapes titles', () => {
        const out = hobbySentence({ film: { ...F, title: 'Candy & Bonita' }, book: { ...B, title: '<b>"Q"</b>' }, lang: 'nl', now });
        expect(out).toContain('Candy &amp; Bonita');
        expect(out).toContain('&lt;b&gt;&quot;Q&quot;&lt;/b&gt;');
    });

    it('escapes urls', () => {
        const out = hobbySentence({ film: { ...F, url: 'https://x.test/?a=1&b="2"' }, lang: 'nl', now });
        expect(out).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
    });

    it('drops a film older than 60 days', () => {
        const out = hobbySentence({ film: { ...F, watchedDate: new Date('2026-10-07') }, lang: 'nl', now });
        expect(out).toBe(`Ik <a href="${chess}">schaak veel</a>.`);
    });

    it('drops a book without highlight date', () => {
        const out = hobbySentence({ book: { ...B, lastHighlightAt: null }, lang: 'nl', now });
        expect(out).toBe(`Ik <a href="${chess}">schaak veel</a>.`);
    });
});

describe('isRecent', () => {
    it.each([
        ['2026-10-08 (60 days)', new Date('2026-10-08'), true],
        ['2026-10-07 (61 days)', new Date('2026-10-07'), false],
        ['today', new Date('2026-12-07'), true],
        ['null', null, false],
        ['invalid', new Date('x'), false]
    ])('%s', (_label, date, expected) => {
        expect(isRecent(date, now)).toBe(expected);
    });

    it('uses Amsterdam calendar days', () => {
        // 23:30 UTC on 7 Oct is 8 Oct 01:30 in Amsterdam: 60 days.
        expect(isRecent(new Date('2026-10-07T23:30:00Z'), now)).toBe(true);
    });
});
