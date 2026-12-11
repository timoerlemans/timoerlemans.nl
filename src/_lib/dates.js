export const TIME_ZONE = 'Europe/Amsterdam';

const LOCALES = { nl: 'nl-NL', en: 'en-GB' };
const MONTH = { short: 'short', long: 'long' };

function toDate(value) {
    return value instanceof Date ? value : new Date(value);
}

/** 'short' → '12 mrt 2026', 'long' → '12 maart 2026'. Altijd in Europe/Amsterdam. */
export function formatDate(date, lang = 'nl', style = 'long') {
    const d = toDate(date);
    if (Number.isNaN(d.getTime())) {
        return '';
    }
    return new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.nl, {
        day: 'numeric',
        month: MONTH[style] ?? MONTH.long,
        year: 'numeric',
        timeZone: TIME_ZONE
    }).format(d).replace(/\.(?= \d{4}$)/, '');
}

/** Kalenderdagnummer van een datum in Europe/Amsterdam. */
export function amsterdamDay(date) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric', month: '2-digit', day: '2-digit', timeZone: TIME_ZONE
    }).formatToParts(date);
    const get = type => Number(parts.find(p => p.type === type).value);
    return Date.UTC(get('year'), get('month') - 1, get('day')) / 86400000;
}

/** 'YYYY-MM-DD' van de kalenderdag in Europe/Amsterdam, voor <time datetime>. */
export function isoDate(date) {
    return new Date(amsterdamDay(toDate(date)) * 86400000).toISOString().slice(0, 10);
}
