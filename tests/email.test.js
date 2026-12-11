import { describe, it, expect } from 'vitest';
import { emailLink, encodeEntities } from '../src/_lib/email.js';

const decode = html => html.replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)));

describe('emailLink', () => {
    const html = emailLink('tim@oerlemans.dev');

    it('hides the address from plain-text scrapers', () => {
        expect(html).not.toContain('@');
        expect(html).not.toContain('tim');
    });

    it('decodes to a mailto link', () => {
        expect(decode(html)).toBe('<a href="mailto:tim@oerlemans.dev">tim@oerlemans.dev</a>');
    });
});

describe('encodeEntities', () => {
    it('encodes every character as a numeric entity', () => {
        expect(encodeEntities('a@b')).toBe('&#97;&#64;&#98;');
    });
});
