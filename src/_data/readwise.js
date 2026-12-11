import fetchSource from '../_lib/fetch-source.js';
import { normalizeReadwiseBooks } from '../_lib/readwise.js';

export default async function () {
    const token = process.env.READWISE_TOKEN;
    if (!token) {
        console.warn('[data] readwise: READWISE_TOKEN ontbreekt');
        return [];
    }
    const json = await fetchSource('https://readwise.io/api/v2/books/?category=books&page_size=1000', {
        type: 'json',
        headers: { Authorization: `Token ${token}` }
    });
    return normalizeReadwiseBooks(json);
}
