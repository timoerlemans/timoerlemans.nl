import { amsterdamDay } from './dates.js';
import { escapeHtml } from './html.js';
import { starsHtml } from './letterboxd.js';

const CHESS_URL = 'https://www.chess.com/member/Blauwdruq';

const TEXT = {
    nl: { start: 'Ik', chess: 'schaak veel', book: 'lees', film: 'keek laatst', and: 'en' },
    en: { start: 'I', chess: 'play a lot of chess', book: 'I’m reading', film: 'recently watched', and: 'and' }
};

/** true als de datum geldig is en hooguit `days` kalenderdagen (Amsterdam) voor `now` ligt. */
export function isRecent(date, now, days = 60) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        return false;
    }
    const diff = amsterdamDay(now) - amsterdamDay(date);
    return diff >= 0 && diff <= days;
}

function link(url, inner) {
    return url ? `<a href="${escapeHtml(url)}">${inner}</a>` : inner;
}

function bookPart(book) {
    return link(book.url, `<em>${escapeHtml(book.title)}</em>`);
}

function filmPart(film, lang) {
    const stars = film.rating ? ` ${starsHtml(escapeHtml(film.rating), lang)}` : '';
    return `${link(film.url, `<em>${escapeHtml(film.title)}</em>`)}${stars}`;
}

/** De hobbyzin als HTML. Boek en film vallen weg als ze ouder zijn dan 60 dagen. */
export function hobbySentence({ book, film, lang = 'nl', now = new Date() } = {}) {
    const t = TEXT[lang] ?? TEXT.nl;
    const parts = [`<a href="${CHESS_URL}">${t.chess}</a>`];
    if (book && book.title && isRecent(book.lastHighlightAt, now)) {
        parts.push(`${t.book} ${bookPart(book)}`);
    }
    if (film && film.title && isRecent(film.watchedDate, now)) {
        parts.push(`${t.film} ${filmPart(film, lang)}`);
    }
    const last = parts.pop();
    const body = parts.length ? `${parts.join(', ')} ${t.and} ${last}` : last;
    return `${t.start} ${body}.`;
}
