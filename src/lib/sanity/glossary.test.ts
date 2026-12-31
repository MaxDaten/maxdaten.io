import { describe, expect, test } from 'vitest';
import { groupByLetter } from './glossary.js';

const letters = (...terms: string[]) =>
    groupByLetter(terms.map((term) => ({ term }))).map(
        ({ letter, terms }) =>
            `${letter}: ${terms.map((t) => t.term).join(', ')}`
    );

describe('groupByLetter', () => {
    test('puts upper and lower case under one letter', () => {
        expect(letters('ensemble programming', 'Event Storming')).toEqual([
            'E: ensemble programming, Event Storming',
        ]);
    });

    test('files accents under their base letter and the rest under #', () => {
        expect(letters('12-factor app', 'architecture', 'Ökosystem')).toEqual([
            '#: 12-factor app',
            'A: architecture',
            'O: Ökosystem',
        ]);
    });
});
