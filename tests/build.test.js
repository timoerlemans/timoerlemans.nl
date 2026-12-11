import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Eleventy from '@11ty/eleventy';

let outDir;
const read = path => readFileSync(join(outDir, path), 'utf8');
const decode = value => value.replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)));

beforeAll(async () => {
    process.env.SITE_OFFLINE = '1';
    outDir = mkdtempSync(join(tmpdir(), 'site-build-'));
    const eleventy = new Eleventy('src', outDir, { configPath: 'eleventy.config.js', quietMode: true });
    await eleventy.write();
}, 60000);

afterAll(() => {
    delete process.env.SITE_OFFLINE;
    rmSync(outDir, { recursive: true, force: true });
});

describe('layout (index.html)', () => {
    let html;
    beforeAll(() => {
        html = read('index.html');
    });

    it('is Dutch', () => {
        expect(html).toContain('<html lang="nl">');
    });

    it('has the decorative baton', () => {
        const baton = html.match(/<div class="baton"[^>]*>(.*?)<\/div>/s);
        expect(baton).not.toBeNull();
        expect(baton[0]).toContain('aria-hidden="true"');
        expect(baton[1].match(/<i><\/i>/g)).toHaveLength(4);
    });

    it('has the navigation and the language switch', () => {
        for (const url of ['/werk/', '/blog/', '/now/']) {
            expect(html).toMatch(new RegExp(`<nav[^>]*>.*href="${url}".*</nav>`, 's'));
        }
        expect(html).toMatch(/<a [^>]*href="\/en\/"[^>]*hreflang="en"/);
    });

    it('has a skip link to the main content', () => {
        expect(html).toMatch(/<a [^>]*href="#main-content"/);
        expect(html).toContain('id="main-content"');
    });

    it('has rel="me" for exactly the six profiles', () => {
        const hrefs = new Set();
        for (const tag of html.match(/<(?:a|link)\b[^>]*rel="me"[^>]*>/g) ?? []) {
            hrefs.add(decode(tag.match(/href="([^"]+)"/)[1]));
        }
        expect([...hrefs].sort()).toEqual([
            'https://bsky.app/profile/groenoranjerood.bsky.social',
            'https://github.com/timoerlemans',
            'https://mastodon.social/@oerlemans',
            'https://oerlemans.substack.com',
            'https://www.linkedin.com/in/timoerlemans',
            'mailto:tim@oerlemans.dev'
        ]);
    });

    it('drops old services and scripts', () => {
        for (const needle of ['fonts.googleapis', 'webmention', 'indieauth', 'last.fm', 'threads', 'instagram', 'steam', 'main.js']) {
            expect(html.toLowerCase()).not.toContain(needle);
        }
    });

    it('has a CSP that allows the Substack form and no Google Fonts', () => {
        const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
        expect(csp).toContain('form-action \'self\' https://oerlemans.substack.com https://substack.com');
        expect(csp).not.toContain('frame-ancestors');
        expect(csp).not.toContain('fonts.g');
    });

    it('has a theme-color per color scheme', () => {
        const tags = html.match(/<meta name="theme-color"[^>]*>/g) ?? [];
        expect(tags).toHaveLength(2);
        for (const tag of tags) {
            expect(tag).toContain('media=');
        }
    });

    it('has the footer with the build date', () => {
        expect(html).toMatch(/<footer[^>]*>.*Gebouwd op \d{1,2} [a-z]+ \d{4}\..*<\/footer>/s);
    });

    it('keeps Umami and the Google verification', () => {
        expect(html).toContain('data-website-id="6b5a5a34-b2f6-4e32-b181-fab14b35f53e"');
        expect(html.match(/google-site-verification/g)).toHaveLength(2);
    });

    it('has an svg favicon and an apple touch icon', () => {
        expect(html).toMatch(/<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml">/);
        expect(html).toMatch(/<link rel="apple-touch-icon" href="\/apple-touch-icon\.png">/);
        const svg = read('favicon.svg');
        expect(svg).toContain('prefers-color-scheme: dark');
        for (const colour of ['#f7f3ec', '#2a2622', '#c4352c', '#b07d00', '#2a7d4f', '#2459b8']) {
            expect(svg).toContain(colour);
        }
        expect(existsSync(join(outDir, 'apple-touch-icon.png'))).toBe(true);
    });

    it('gives the language switch an accessible name that starts with its visible text', () => {
        const link = html.match(/<a class="lang"[^>]*>.*?<\/a>/s)[0];
        expect(link).not.toContain('aria-label');
        expect(link).toMatch(/>EN<span class="vh">, Read in English<\/span><\/a>/);
    });

    it('never renders undefined', () => {
        expect(html).not.toContain('undefined');
    });
});

describe('homepage (NL)', () => {
    let html;
    beforeAll(() => {
        html = read('index.html');
    });

    it('has the heading, the work link and the offline hobby sentence', () => {
        expect(html).toMatch(/<h1[^>]*>Teams die lopen als een estafetteploeg\.<\/h1>/);
        expect(html).toMatch(/<main[^>]*>.*href="\/werk\/".*<\/main>/s);
        expect(html).toContain('Ik <a href="https://www.chess.com/member/Blauwdruq">schaak veel</a>.');
    });

    it('has the Substack signup form with a labelled email field', () => {
        expect(html).toContain('action="https://oerlemans.substack.com/api/v1/free?nojs=true"');
        expect(html).toContain('method="post"');
        const input = html.match(/<input [^>]*name="email"[^>]*>/)[0];
        expect(input).toContain('type="email"');
        const id = input.match(/id="([^"]+)"/)[1];
        expect(html).toContain(`<label for="${id}">`);
    });

    it('has the hreflang alternates', () => {
        expect(html).toMatch(/<link rel="alternate" hreflang="en"/);
        expect(html).toMatch(/<link rel="alternate" hreflang="x-default"/);
    });
});

describe('homepage (EN)', () => {
    let html;
    beforeAll(() => {
        html = read('en/index.html');
    });

    it('is English with the translated heading', () => {
        expect(html).toContain('<html lang="en">');
        expect(html).toMatch(/<h1[^>]*>Teams that run like a relay team\.<\/h1>/);
        expect(html).toContain('(in Dutch)');
        expect(html).toMatch(/<main[^>]*>.*href="https:\/\/www\.linkedin\.com\/in\/timoerlemans".*<\/main>/s);
    });

    it('marks no navigation item as current', () => {
        const nav = html.match(/<nav[^>]*>.*?<\/nav>/s)[0];
        expect(nav).not.toContain('aria-current');
    });
});

describe('/werk/', () => {
    let html;
    beforeAll(() => {
        html = read('werk/index.html');
    });

    it('has all sections and facts', () => {
        for (const heading of ['Van developer naar scrum master', 'Twee voorbeelden', 'Loopbaan', 'Certificaten', 'Contact']) {
            expect(html).toMatch(new RegExp(`<h2[^>]*>${heading}</h2>`));
        }
        for (const text of ['februari 2021 – heden', 'PSM I', 'SAFe']) {
            expect(html).toContain(text);
        }
    });

    it('hides the email address from plain-text scrapers', () => {
        expect(html).not.toContain('tim@oerlemans.dev');
        expect(html).toContain('&#109;&#97;&#105;&#108;&#116;&#111;&#58;');
    });

    it('marks Werk as the current page', () => {
        expect(html).toMatch(/<a href="\/werk\/" aria-current="page">/);
    });
});

describe('/blog/', () => {
    it('shows the fallback and the form when the feed is unavailable', () => {
        const html = read('blog/index.html');
        expect(html).toMatch(/kon(den)? even niet .*href="https:\/\/oerlemans\.substack\.com"/s);
        expect(html).toContain('action="https://oerlemans.substack.com/api/v1/free?nojs=true"');
    });
});

describe('/now/', () => {
    let html;
    beforeAll(() => {
        html = read('now/index.html');
    });

    it('has the update date and the chess link', () => {
        expect(html).toContain('Bijgewerkt op');
        expect(html).toContain('href="https://www.chess.com/member/Blauwdruq"');
    });

    it('shows no chess rating', () => {
        const chess = html.match(/<h2[^>]*>Schaken<\/h2>(.*?)(<h2|<\/main>)/s)[1];
        expect(chess).not.toMatch(/\b\d{3,4}\b/);
    });

    it('has no empty headings when the sources are unavailable', () => {
        expect(html).not.toMatch(/<\/h2>\s*<(ul|ol)[^>]*>\s*<\/(ul|ol)>/);
    });
});

describe('404', () => {
    it('links back home', () => {
        expect(read('404.html')).toContain('href="/"');
    });
});

describe('old content', () => {
    it('is gone from the output', () => {
        expect(existsSync(join(outDir, 'blog/2024'))).toBe(false);
        expect(existsSync(join(outDir, 'blog/2021-09-22'))).toBe(false);
    });
});

describe('online build with mocked sources', () => {
    const fixture = name => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
    let onlineDir;
    let cacheDir;
    const readOnline = path => readFileSync(join(onlineDir, path), 'utf8');

    beforeAll(async () => {
        const bodies = {
            'oerlemans.substack.com': fixture('substack.xml'),
            'letterboxd.com': fixture('letterboxd.xml'),
            'readwise.io': fixture('readwise.json')
        };
        vi.stubGlobal('fetch', vi.fn(async url => new Response(bodies[new URL(url).host], { status: 200 })));
        vi.stubEnv('SITE_OFFLINE', '');
        vi.stubEnv('READWISE_TOKEN', 'test-token');
        onlineDir = mkdtempSync(join(tmpdir(), 'site-online-'));
        // Een lege cachemap voorkomt dat echte, eerder opgehaalde data meedoet.
        cacheDir = mkdtempSync(join(tmpdir(), 'site-cache-'));
        vi.stubEnv('SITE_CACHE_DIR', cacheDir);
        const eleventy = new Eleventy('src', onlineDir, { configPath: 'eleventy.config.js', quietMode: true });
        await eleventy.write();
    }, 60000);

    afterAll(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        rmSync(onlineDir, { recursive: true, force: true });
        rmSync(cacheDir, { recursive: true, force: true });
    });

    it('shows the five newest posts on the homepage', () => {
        const list = readOnline('index.html').match(/<ol class="posts"[^>]*>(.*?)<\/ol>/s)[1];
        expect(list.match(/<li>/g)).toHaveLength(5);
    });

    it('shows five films and the four books on /now/', () => {
        const html = readOnline('now/index.html');
        const films = html.match(/<h2[^>]*>Kijken<\/h2>\s*<ol[^>]*>(.*?)<\/ol>/s)[1];
        expect(films.match(/<li>/g)).toHaveLength(5);
        const books = html.match(/<h2[^>]*>Lezen<\/h2>\s*<ul[^>]*>(.*?)<\/ul>/s)[1];
        expect(books.match(/<li>/g)).toHaveLength(4);
        expect(books).toContain('Matthew Skelton &amp; Manuel Pais');
    });

    it('shows all posts with teasers on /blog/', () => {
        const list = readOnline('blog/index.html').match(/<ol class="posts archive"[^>]*>(.*?)<\/ol>/s)[1];
        expect(list.match(/<li>/g)).toHaveLength(10);
        expect(list).toContain('<p>');
    });
});
