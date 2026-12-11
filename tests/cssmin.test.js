import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import cssmin from '../src/_lib/cssmin.js';

describe('cssmin', () => {
    it('minifies plain css', () => {
        expect(cssmin('a { color: red; }\n\n')).toBe('a{color:red}');
    });

    it('keeps tokens and the dark scheme of site.css', () => {
        const out = cssmin(readFileSync('src/_includes/css/site.css', 'utf8'));
        expect(out).toContain('--paper:#f7f3ec');
        expect(out).toContain('prefers-color-scheme:dark');
    });
});
