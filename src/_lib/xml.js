import { XMLParser, XMLValidator } from 'fast-xml-parser';

const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: false });

/** Geeft de items van een RSS-feed als array, of [] bij alles wat geen geldige RSS is. */
export function rssItems(xml) {
    if (typeof xml !== 'string' || XMLValidator.validate(xml) !== true) {
        return [];
    }
    try {
        const item = parser.parse(xml)?.rss?.channel?.item;
        if (!item) {
            return [];
        }
        return Array.isArray(item) ? item : [item];
    } catch {
        return [];
    }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' };

/** Ontsleutelt entiteiten (ook in CDATA, waar de parser dat niet doet) en voegt witruimte samen. Voor titels. */
export function plainText(value) {
    return String(value ?? '')
        .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
            if (code[0] === '#') {
                const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
                return Number.isFinite(n) ? String.fromCodePoint(n) : match;
            }
            return ENTITIES[code.toLowerCase()] ?? match;
        })
        .replace(/\s+/g, ' ')
        .trim();
}

/** Haalt HTML-tags weg en ontsleutelt entiteiten. Alleen voor HTML zoals een description, niet voor titels. */
export function stripHtml(html) {
    return plainText(String(html ?? '').replace(/<[^>]*>/g, ' '));
}

/** Tekst van een XML-knoop (string, getal of object met #text). */
export function text(node) {
    if (node === null || node === undefined) {
        return '';
    }
    if (typeof node === 'object') {
        return String(node['#text'] ?? '').trim();
    }
    return String(node).trim();
}
