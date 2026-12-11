import { describe, it, expect } from 'vitest';
import { formatDate, isoDate } from '../src/_lib/dates.js';

describe('formatDate', () => {
    const date = new Date('2026-03-12T10:00:00Z');

    it('nl short', () => {
        expect(formatDate(date, 'nl', 'short')).toBe('12 mrt 2026');
    });

    it('nl long', () => {
        expect(formatDate(date, 'nl', 'long')).toBe('12 maart 2026');
    });

    it('en short', () => {
        expect(formatDate(date, 'en', 'short')).toBe('12 Mar 2026');
    });

    it('uses Amsterdam time', () => {
        expect(formatDate(new Date('2026-03-12T23:30:00Z'), 'nl', 'long')).toBe('13 maart 2026');
    });

    it('accepts date strings', () => {
        expect(formatDate('2026-12-07', 'nl', 'long')).toBe('7 december 2026');
    });
});

describe('isoDate', () => {
    it('gives the calendar day in Europe/Amsterdam', () => {
        expect(isoDate(new Date('2026-05-05T23:30:00Z'))).toBe('2026-05-06');
        expect(isoDate(new Date('2026-01-12T12:00:00Z'))).toBe('2026-01-12');
    });
});
