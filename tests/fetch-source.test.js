import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@11ty/eleventy-fetch', () => ({ default: vi.fn() }));

const { default: EleventyFetch } = await import('@11ty/eleventy-fetch');
const { default: fetchSource } = await import('../src/_lib/fetch-source.js');

describe('fetchSource', () => {
    let warn;

    beforeEach(() => {
        EleventyFetch.mockReset();
        warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        warn.mockRestore();
    });

    it('returns null without network when SITE_OFFLINE=1', async () => {
        vi.stubEnv('SITE_OFFLINE', '1');
        const result = await fetchSource('https://example.com/feed', { type: 'text' });
        expect(result).toBeNull();
        expect(EleventyFetch).not.toHaveBeenCalled();
    });

    it('returns the fetched value', async () => {
        vi.stubEnv('SITE_OFFLINE', '');
        EleventyFetch.mockResolvedValue('<rss/>');
        const result = await fetchSource('https://example.com/feed', { type: 'text' });
        expect(result).toBe('<rss/>');
    });

    it('returns null and warns once, without header values, on failure', async () => {
        vi.stubEnv('SITE_OFFLINE', '');
        EleventyFetch.mockRejectedValue(new Error('boom'));
        const result = await fetchSource('https://example.com/feed', {
            type: 'json',
            headers: { Authorization: 'Token geheim123' }
        });
        expect(result).toBeNull();
        expect(warn).toHaveBeenCalledTimes(1);
        const message = warn.mock.calls[0].join(' ');
        expect(message).toContain('example.com');
        expect(message).not.toContain('geheim123');
    });

    it('resolves to null when the source hangs past the timeout', async () => {
        vi.stubEnv('SITE_OFFLINE', '');
        EleventyFetch.mockImplementation((_url, options) => new Promise((_resolve, reject) => {
            options.fetchOptions.signal.addEventListener('abort', () => reject(new Error('aborted')));
        }));
        const start = Date.now();
        const result = await fetchSource('https://example.com/feed', { type: 'text', timeoutMs: 50 });
        expect(result).toBeNull();
        expect(Date.now() - start).toBeLessThan(1000);
    });
    it('caches in SITE_CACHE_DIR when set, otherwise in .cache', async () => {
        vi.stubEnv('SITE_OFFLINE', '');
        EleventyFetch.mockResolvedValue('<rss/>');
        vi.stubEnv('SITE_CACHE_DIR', '/tmp/elders');
        await fetchSource('https://example.com/feed');
        expect(EleventyFetch.mock.calls[0][1].directory).toBe('/tmp/elders');
        vi.stubEnv('SITE_CACHE_DIR', '');
        await fetchSource('https://example.com/feed');
        expect(EleventyFetch.mock.calls[1][1].directory).toBe('.cache');
    });
});
