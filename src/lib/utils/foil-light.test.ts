import { describe, expect, it } from 'vitest';
import { facing, reflection } from './foil-light.js';

const turns = Array.from({ length: 201 }, (_, i) => (i - 100) / 100);
const flashes = turns.map((turn) => reflection(turn).flash);

describe('light on the foil', () => {
    it('stays dark while the card lies flat', () => {
        expect(reflection(facing({ x: 0, y: 0 }, 14)).flash).toBeLessThan(0.02);
    });

    it('flashes at one angle to each side and goes dark in between', () => {
        const peaks = flashes.filter(
            (flash, i) => flash > flashes[i - 1] && flash > flashes[i + 1]
        );
        expect(peaks).toHaveLength(2);
        for (const peak of peaks) expect(peak).toBeGreaterThan(0.75);
        // Bright for a minority of the angles: a flash, not a lamp.
        const bright = flashes.filter((flash) => flash > 0.4).length;
        expect(bright / flashes.length).toBeLessThan(0.45);
    });

    it('never jumps from one turn to the next', () => {
        for (let i = 1; i < flashes.length; i++)
            expect(Math.abs(flashes[i] - flashes[i - 1])).toBeLessThan(0.06);
    });

    it('slides the streak against the turn, through the middle at its brightest', () => {
        const brightest = turns[flashes.indexOf(Math.max(...flashes))];
        expect(reflection(brightest).at).toBeCloseTo(50, 0);
        expect(reflection(brightest + 0.1).at).toBeLessThan(
            reflection(brightest).at
        );
    });

    it('turns the same way for a tilt to the right and a tilt down', () => {
        expect(facing({ x: 0, y: 14 }, 14)).toBeGreaterThan(0);
        expect(facing({ x: -14, y: 0 }, 14)).toBeGreaterThan(0);
    });
});
