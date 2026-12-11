import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync('src/_includes/css/site.css', 'utf8');
const darkStart = css.indexOf('prefers-color-scheme: dark');
const tokens = text => Object.fromEntries(
    [...text.matchAll(/--([a-z0-9]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1], m[2]])
);
const light = tokens(css.slice(0, darkStart));
const dark = tokens(css.slice(darkStart));

const luminance = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};

describe.each([['light', light], ['dark', dark]])('contrast (%s)', (_name, t) => {
    it('ink on paper is at least 4.5:1', () => {
        expect(ratio(t.ink, t.paper)).toBeGreaterThanOrEqual(4.5);
    });
    it('muted on paper is at least 4.5:1', () => {
        expect(ratio(t.muted, t.paper)).toBeGreaterThanOrEqual(4.5);
    });
    it('focus colour l4 on paper is at least 3:1', () => {
        expect(ratio(t.l4, t.paper)).toBeGreaterThanOrEqual(3);
    });
});
