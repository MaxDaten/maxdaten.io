/**
 * A fixed light above a foil card. The foil throws it back only when the card is tilted just so;
 * at every other angle, lying flat included, it stays dark.
 */

/** The tilts that catch the light, with how hard it hits. Full tilt sideways is about ±1. */
const CATCHES = [
    { at: -0.52, strength: 1 },
    { at: 0.62, strength: 0.8 },
];

/** How far past the right angle the light still shows. */
const SPREAD = 0.24;

/** How far the reflection slides, in percent of the foil, while the card turns by 1. */
const SLIDE = 110;

/** The way the foil's bands run, as a CSS gradient angle: the reflection crosses the card along it. */
export const FOIL_ANGLE = 115;
const ACROSS = Math.sin((FOIL_ANGLE * Math.PI) / 180);
const DOWN = -Math.cos((FOIL_ANGLE * Math.PI) / 180);

/** How far a card tilted by `rotateX`/`rotateY` degrees faces along the foil; `max` is full tilt. */
export function facing(tilt: { x: number; y: number }, max: number): number {
    return (tilt.y * ACROSS - tilt.x * DOWN) / max;
}

/** What the foil throws back: how bright (0–1), and where the streak lies (50 is the middle). */
export function reflection(facing: number): { flash: number; at: number } {
    const [nearest] = CATCHES.toSorted(
        (a, b) => Math.abs(facing - a.at) - Math.abs(facing - b.at)
    );
    const off = facing - nearest.at;
    return {
        flash: nearest.strength * Math.exp(-((off / SPREAD) ** 2)),
        // Against the turn, as a reflection does.
        at: 50 - off * SLIDE,
    };
}
