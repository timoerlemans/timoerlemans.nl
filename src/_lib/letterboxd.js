import { plainText, rssItems, text } from './xml.js';

/** 3 → '★★★', 4.5 → '★★★★½', null/NaN → ''. */
export function ratingToStars(rating) {
    const value = Number(rating);
    if (rating === null || rating === undefined || rating === '' || !Number.isFinite(value) || value <= 0) {
        return '';
    }
    const halves = Math.round(value * 2);
    return '★'.repeat(Math.floor(halves / 2)) + (halves % 2 ? '½' : '');
}

const STARS_TEXT = { nl: 'van 5 sterren', en: 'out of 5 stars' };

/** '★★★½' → sterren voor het oog, '3½ van 5 sterren' voor een screenreader. Leeg zonder beoordeling. */
export function starsHtml(stars, lang = 'nl') {
    if (!stars) {
        return '';
    }
    const full = (stars.match(/★/g) ?? []).length;
    const amount = `${full || ''}${stars.includes('½') ? '½' : ''}`;
    return `<span aria-hidden="true">${stars}</span><span class="vh">${amount} ${STARS_TEXT[lang] ?? STARS_TEXT.nl}</span>`;
}

/** '2026-11-21' → Date op middernacht UTC (zelfde kalenderdag in Europe/Amsterdam). */
function parseDay(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
    return match ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])) : null;
}

export function parseLetterboxdFeed(xml) {
    return rssItems(xml)
        .map(item => {
            const year = parseInt(text(item['letterboxd:filmYear']), 10);
            return {
                title: plainText(text(item['letterboxd:filmTitle'])),
                year: Number.isFinite(year) ? year : null,
                rating: ratingToStars(text(item['letterboxd:memberRating'])),
                url: text(item.link),
                watchedDate: parseDay(item['letterboxd:watchedDate'])
            };
        })
        .filter(film => film.title && film.url.startsWith('https://') && film.watchedDate)
        .sort((a, b) => b.watchedDate - a.watchedDate);
}
