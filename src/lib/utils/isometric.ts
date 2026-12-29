/**
 * Isometric projection for flat SVG drawings, and the turn from a flat view into it. `w` runs to the lower right, `t` to the upper right,
 * `z` up; the viewer sees the top, the left (−t) and the right (+w) side of every box.
 */
export type Point = { x: number; y: number };
export type Face = { side: 'top' | 'left' | 'right'; points: string };

/** How far one unit along each axis moves a point on screen; `z` only ever moves it up. */
export type Camera = {
    w: Point;
    t: Point;
    z: number;
};

const ISOMETRIC: Camera = {
    w: { x: 0.866, y: 0.5 },
    t: { x: 0.866, y: -0.5 },
    z: 1,
};

/**
 * The camera on its way from straight above (0: t runs right, w down, heights vanish) to the
 * isometric view (1). It zooms so that the left and right corners of a square stay in place.
 */
export function turned(progress: number): Camera {
    const yaw = (progress * Math.PI) / 4;
    const flat = Math.PI / 2;
    const pitch = flat - progress * (flat - Math.asin(1 / Math.sqrt(3)));
    const [sin, cos, tilt] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch)];
    const zoom = Math.sqrt(3) / (sin + cos);
    return {
        w: { x: zoom * sin, y: zoom * cos * tilt },
        t: { x: zoom * cos, y: -zoom * sin * tilt },
        z: zoom * Math.cos(pitch),
    };
}

// Adding 0 turns -0 into 0.
const round = (value: number) => Number(value.toFixed(1)) + 0;

export function project(
    w: number,
    t: number,
    z = 0,
    camera = ISOMETRIC
): Point {
    return {
        x: round(w * camera.w.x + t * camera.t.x),
        y: round(w * camera.w.y + t * camera.t.y - z * camera.z),
    };
}

/** The three visible faces of a box centred on (w, t) and standing on z, in painting order. */
export function box(
    w: number,
    t: number,
    width: number,
    depth: number,
    height: number,
    z = 0,
    camera = ISOMETRIC
): Face[] {
    const [w0, w1] = [w - width / 2, w + width / 2];
    const [t0, t1] = [t - depth / 2, t + depth / 2];
    const top = z + height;
    const face = (side: Face['side'], corners: Point[]): Face => ({
        side,
        points: corners.map(({ x, y }) => `${x},${y}`).join(' '),
    });
    const at = (w: number, t: number, z: number) => project(w, t, z, camera);
    return [
        face('left', [
            at(w0, t0, z),
            at(w1, t0, z),
            at(w1, t0, top),
            at(w0, t0, top),
        ]),
        face('right', [
            at(w1, t0, z),
            at(w1, t1, z),
            at(w1, t1, top),
            at(w1, t0, top),
        ]),
        face('top', [
            at(w0, t0, top),
            at(w1, t0, top),
            at(w1, t1, top),
            at(w0, t1, top),
        ]),
    ];
}

/**
 * SVG transform that lays flat artwork on the plane at height z; its x axis follows t.
 *
 * That axis is a hair longer. Safari takes two axes of the same length for a plain zoom, even when
 * they are not at right angles, and then draws strokes at one even width instead of tilting them.
 */
export function lay(z: number, scale = 1, camera = ISOMETRIC): string {
    const axes = [camera.t.x, camera.t.y, camera.w.x, camera.w.y].map(
        (part, index) =>
            (Math.round(part * scale * 1000) + (index === 0 ? 1 : 0)) / 1000
    );
    return `matrix(${axes.join(' ')} 0 ${round(-z * camera.z)})`;
}
