import fetchSource from '../_lib/fetch-source.js';
import { parseLetterboxdFeed } from '../_lib/letterboxd.js';

export default async function () {
    const xml = await fetchSource('https://letterboxd.com/timoerlemans/rss/', { type: 'text' });
    return parseLetterboxdFeed(xml);
}
