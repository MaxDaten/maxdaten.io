import { describe, expect, it } from 'vitest';
import { box, lay, project } from './isometric';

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
        expect(lay(20)).toBe('matrix(0.866 -0.5 0.866 0.5 0 -20)');
    });
});
