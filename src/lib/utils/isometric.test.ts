import { describe, expect, it } from 'vitest';
import { box, lay, project, turned } from './isometric';

describe('isometric', () => {
    it('projects w to the lower right, t to the upper right and z up', () => {
        expect(project(10, 0)).toEqual({ x: 8.7, y: 5 });
        expect(project(0, 10)).toEqual({ x: 8.7, y: -5 });
        expect(project(0, 0, 10)).toEqual({ x: 0, y: -10 });
    });

    it('draws the visible faces of a box, the top last', () => {
        const faces = box(0, 0, 20, 20, 5);
        expect(faces.map((face) => face.side)).toEqual([
            'left',
            'right',
            'top',
        ]);
        expect(faces[2].points).toBe('-17.3,-5 0,5 17.3,-5 0,-15');
    });

    it('lays artwork on the same axes as project()', () => {
        expect(lay(20)).toBe('matrix(0.867 -0.5 0.866 0.5 0 -20)');
    });

    it('never lays artwork on two axes of the same length', () => {
        // Safari would draw its strokes flat, see lay().
        for (let step = 0; step <= 1000; step++) {
            for (const scale of [0.8, 1, 1.25]) {
                const [a, b, c, d] = lay(0, scale, turned(step / 1000))
                    .slice('matrix('.length)
                    .split(' ')
                    .map(Number);
                expect(Math.hypot(a, b) - Math.hypot(c, d)).toBeGreaterThan(
                    0.0003
                );
            }
        }
    });

    it('turns from a flat view into the isometric one', () => {
        expect(project(10, 0, 5, turned(0))).toEqual({ x: 0, y: 17.3 });
        expect(project(0, 10, 5, turned(0))).toEqual({ x: 17.3, y: 0 });
        expect(project(-30, 40, 20, turned(1))).toEqual(project(-30, 40, 20));
    });

    it('keeps the side corners in place while turning', () => {
        for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
            expect(project(85, 85, 0, turned(progress)).x).toBe(147.2);
        }
    });
});
