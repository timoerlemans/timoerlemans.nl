import { describe, it, expect, vi, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import readwise from '../src/_data/readwise.js';

describe('readwise data', () => {
    let cacheDir;
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        rmSync(cacheDir, { recursive: true, force: true });
    });

    it('asks for up to 1000 books, so the latest highlight is never on a later page', async () => {
        cacheDir = mkdtempSync(join(tmpdir(), 'rw-cache-'));
        const urls = [];
        vi.stubGlobal('fetch', vi.fn(async url => {
            urls.push(String(url));
            return new Response('{"results":[]}', { status: 200 });
        }));
        vi.stubEnv('SITE_OFFLINE', '');
        vi.stubEnv('READWISE_TOKEN', 'test-token');
        vi.stubEnv('SITE_CACHE_DIR', cacheDir);
        await readwise();
        expect(urls).toHaveLength(1);
        expect(new URL(urls[0]).searchParams.get('page_size')).toBe('1000');
    });
});
