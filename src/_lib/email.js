/** Elk teken als numerieke HTML-entiteit, tegen scrapers die platte tekst zoeken. */
export const encodeEntities = value => [...value].map(ch => `&#${ch.codePointAt(0)};`).join('');

/** Een mailto-link waarin adres en tekst volledig als numerieke entiteiten staan. */
export function emailLink(address) {
    return `<a href="${encodeEntities(`mailto:${address}`)}">${encodeEntities(address)}</a>`;
}
