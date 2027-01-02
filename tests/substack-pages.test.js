import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Eleventy from '@11ty/eleventy';
import Parser from 'rss-parser';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let output;

const feedItems = Array.from({ length: 7 }, (_, index) => ({
  title: `Post ${index + 1} <b>&`,
  link: `https://oerlemans.substack.com/p/post-${index + 1}`,
  pubDate: 'Fri, 19 Apr 2024 10:00:00 +0000',
  contentSnippet: `Eerste alinea ${index + 1}.\n\nTweede alinea.`
}));

async function buildSite() {
  const site = new Eleventy('src', output, { source: 'cli', configPath: 'eleventy.config.js', quietMode: true });
  await site.write();
  return {
    home: fs.readFileSync(path.join(output, 'index.html'), 'utf8'),
    blog: fs.readFileSync(path.join(output, 'blog/index.html'), 'utf8')
  };
}

const countPosts = html => html.split('class="post-item"').length - 1;

beforeEach(() => {
  output = fs.mkdtempSync(path.join(os.tmpdir(), 'substack-pages-'));
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(output, { recursive: true, force: true });
});

describe('Substack-posts in de gebouwde site', () => {
  it('toont 5 posts op de homepage en alle posts op /blog', async () => {
    vi.spyOn(Parser.prototype, 'parseURL').mockResolvedValue({ items: feedItems });
    const { home, blog } = await buildSite();

    expect(countPosts(home)).toBe(5);
    expect(countPosts(blog)).toBe(7);
    expect(blog).toContain('href="https://oerlemans.substack.com/p/post-7"');
    expect(blog).toContain('19 april 2024');
    expect(blog).toContain('Post 1 &lt;b&gt;&amp;');
  }, 60000);

  it('bouwt de site met een verwijzing naar Substack als de feed faalt', async () => {
    vi.spyOn(Parser.prototype, 'parseURL').mockRejectedValue(new Error('offline'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { home, blog } = await buildSite();

    expect(countPosts(home)).toBe(0);
    expect(blog).toContain('Geen posts gevonden');
    expect(warn).toHaveBeenCalled();
  }, 60000);
});
