import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { normalizeReadwiseBooks } from '../src/_lib/readwise.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/readwise.json', import.meta.url), 'utf8'));

describe('normalizeReadwiseBooks', () => {
    const books = normalizeReadwiseBooks(fixture);

    it('sorts by last highlight, newest first, with null last', () => {
        expect(books.map(b => b.title)).toEqual([
            'Team Topologies',
            'Coachen van Agile Teams',
            'Scrum',
            'Zonder Highlights'
        ]);
        expect(books[3].lastHighlightAt).toBeNull();
        expect(books[0].lastHighlightAt).toBeInstanceOf(Date);
    });

    it('keeps only https source urls', () => {
        expect(books[0].url).toBe('https://teamtopologies.com/book');
        expect(books[1].url).toBeNull();
        expect(books[2].url).toBeNull();
    });

    it('keeps the author', () => {
        expect(books[0].author).toBe('Matthew Skelton & Manuel Pais');
    });

    it('returns an empty list for an empty or missing response', () => {
        expect(normalizeReadwiseBooks({})).toEqual([]);
        expect(normalizeReadwiseBooks(null)).toEqual([]);
    });
});
