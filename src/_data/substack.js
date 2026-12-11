import fetchSource from '../_lib/fetch-source.js';
import { parseSubstackFeed } from '../_lib/substack.js';

const USER_AGENT = 'Mozilla/5.0 (compatible; tim.oerlemans.dev build)';

export default async function () {
    const xml = await fetchSource('https://oerlemans.substack.com/feed', {
        type: 'text',
        headers: { 'User-Agent': USER_AGENT }
    });
    return parseSubstackFeed(xml);
}
