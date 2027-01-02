import Parser from 'rss-parser';
import { parseSubstackFeed } from '../../build/substack.js';

const FEED_URL = 'https://oerlemans.substack.com/feed';
const parser = new Parser();

/**
 * 11ty global data functie — haalt Substack RSS op bij elke build.
 * Houd dit bestand bij alleen een default export: met een extra named export
 * geeft Eleventy het hele module-object door in plaats van de posts.
 * Geeft lege array terug bij een fout zodat de build altijd slaagt.
 */
export default async function substackData() {
  try {
    const feed = await parser.parseURL(FEED_URL);
    return parseSubstackFeed(feed.items);
  } catch (err) {
    console.warn('[substack] RSS ophalen mislukt:', err.message);
    return [];
  }
}
