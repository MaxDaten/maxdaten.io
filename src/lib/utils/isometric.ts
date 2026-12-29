/**
 * Isometric projection for flat SVG drawings. `w` runs to the lower right, `t` to the upper right,
 * `z` up; the viewer sees the top, the left (−t) and the right (+w) side of every box.
 */
const COS = 0.866;
const SIN = 0.5;

export type Point = { x: number; y: number };
export type Face = { side: 'top' | 'left' | 'right'; points: string };

const round = (value: number) => Number(value.toFixed(1));

export function project(w: number, t: number, z = 0): Point {
    return { x: round((w + t) * COS), y: round((w - t) * SIN - z) };
}

/** The three visible faces of a box centred on (w, t) and standing on z, in painting order. */
export function box(
    w: number,
    t: number,
    width: number,
    depth: number,
    height: number,
    z = 0
): Face[] {
    const [w0, w1] = [w - width / 2, w + width / 2];
    const [t0, t1] = [t - depth / 2, t + depth / 2];
    const top = z + height;
    const face = (side: Face['side'], corners: Point[]): Face => ({
        side,
        points: corners.map(({ x, y }) => `${x},${y}`).join(' '),
    });
    return [
        face('left', [
            project(w0, t0, z),
            project(w1, t0, z),
            project(w1, t0, top),
            project(w0, t0, top),
        ]),
        face('right', [
            project(w1, t0, z),
            project(w1, t1, z),
            project(w1, t1, top),
            project(w1, t0, top),
        ]),
        face('top', [
            project(w0, t0, top),
            project(w1, t0, top),
            project(w1, t1, top),
            project(w0, t1, top),
        ]),
    ];
}

/** SVG transform that lays flat artwork on the plane at height z; its x axis follows t. */
export function lay(z: number, scale = 1): string {
    const [a, b] = [round(COS * scale * 1000) / 1000, SIN * scale];
    return `matrix(${a} ${-b} ${a} ${b} 0 ${-z})`;
}
