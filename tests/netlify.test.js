import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');

describe('netlify.toml', () => {
    it('forbids framing through a CSP header (frame-ancestors does nothing in a meta tag)', () => {
        expect(toml).toMatch(/Content-Security-Policy = "frame-ancestors 'none'"/);
    });
});
