import EleventyFetch from '@11ty/eleventy-fetch';

/**
 * Haalt een externe bron op. Gooit nooit: bij elke fout (of offline) volgt null.
 * Headers worden nooit gelogd. De cache staat in SITE_CACHE_DIR, standaard .cache.
 */
export default async function fetchSource(url, { type = 'text', headers = {}, timeoutMs = 5000, duration = '1d' } = {}) {
    if (process.env.SITE_OFFLINE === '1') {
        return null;
    }

    let timer;
    try {
        const request = EleventyFetch(url, {
            type,
            duration,
            directory: process.env.SITE_CACHE_DIR || '.cache',
            verbose: false,
            fetchOptions: { headers, signal: AbortSignal.timeout(timeoutMs) }
        });
        const timeout = new Promise((_resolve, reject) => {
            timer = setTimeout(() => reject(new Error(`time-out na ${timeoutMs} ms`)), timeoutMs + 100);
        });
        return await Promise.race([request, timeout]);
    } catch (err) {
        console.warn(`[data] ${new URL(url).host}: ${err.message}`);
        return null;
    } finally {
        clearTimeout(timer);
    }
}
