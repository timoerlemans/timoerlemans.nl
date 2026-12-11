import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseLetterboxdFeed, ratingToStars, starsHtml } from '../src/_lib/letterboxd.js';

const fixture = readFileSync(new URL('./fixtures/letterboxd.xml', import.meta.url), 'utf8');

describe('ratingToStars', () => {
    it.each([
        [3, '★★★'],
        [4.5, '★★★★½'],
        [0.5, '½'],
        [5, '★★★★★'],
        [null, ''],
        [Number.NaN, ''],
        [undefined, '']
    ])('%s → %s', (rating, stars) => {
        expect(ratingToStars(rating)).toBe(stars);
    });
});

describe('parseLetterboxdFeed', () => {
    const films = parseLetterboxdFeed(fixture);

    it('puts the most recent film first', () => {
        expect(films[0]).toMatchObject({
            title: 'Office Romance',
            year: 2026,
            rating: '★★★',
            url: 'https://letterboxd.com/timoerlemans/film/office-romance-2026/'
        });
        expect(films[0].watchedDate.toISOString().slice(0, 10)).toBe('2026-11-21');
    });

    it('sorts by watched date, newest first', () => {
        for (let i = 1; i < films.length; i++) {
            expect(films[i - 1].watchedDate.getTime()).toBeGreaterThanOrEqual(films[i].watchedDate.getTime());
        }
    });

    it('decodes entities in titles', () => {
        expect(films.map(f => f.title)).toContain('Candy & Bonita');
    });

    it('gives an empty rating when the film was not rated', () => {
        const film = films.find(f => f.title === 'Zonder Sterren');
        expect(film.rating).toBe('');
        expect(film.year).toBe(2020);
    });

    it('skips items that are not films', () => {
        expect(films.some(f => f.url.includes('/list/'))).toBe(false);
        expect(films).toHaveLength(51);
        expect(JSON.stringify(films)).not.toContain('undefined');
    });

    it('returns an empty list for broken xml', () => {
        expect(parseLetterboxdFeed('<rss><channel><item>')).toEqual([]);
        expect(parseLetterboxdFeed(null)).toEqual([]);
    });
});

describe('parseLetterboxdFeed titles', () => {
    const feed = title => `<rss xmlns:letterboxd="https://letterboxd.com"><channel><item><link>https://letterboxd.com/x/film/y/</link><letterboxd:filmTitle>${title}</letterboxd:filmTitle><letterboxd:filmYear>1999</letterboxd:filmYear><letterboxd:watchedDate>2026-11-21</letterboxd:watchedDate></item></channel></rss>`;

    it('keeps text between < and > in a title', () => {
        expect(parseLetterboxdFeed(feed('&lt;Untitled&gt; Story'))[0].title).toBe('<Untitled> Story');
    });

    it('keeps a numeric title as written', () => {
        expect(parseLetterboxdFeed(feed('007'))[0].title).toBe('007');
    });
});

describe('starsHtml', () => {
    it('hides the stars from screen readers and gives a text alternative', () => {
        expect(starsHtml('★★★½', 'nl')).toBe('<span aria-hidden="true">★★★½</span><span class="vh">3½ van 5 sterren</span>');
        expect(starsHtml('★★★★★', 'en')).toBe('<span aria-hidden="true">★★★★★</span><span class="vh">5 out of 5 stars</span>');
        expect(starsHtml('½', 'nl')).toBe('<span aria-hidden="true">½</span><span class="vh">½ van 5 sterren</span>');
    });

    it('gives nothing for a film without rating', () => {
        expect(starsHtml('', 'nl')).toBe('');
    });
});
