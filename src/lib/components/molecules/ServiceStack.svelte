<script lang="ts">
    import type { Snippet } from 'svelte';
    import { prefersReducedMotion, Spring } from 'svelte/motion';
    import {
        box,
        lay,
        project,
        turned,
        type Face,
    } from '#lib/utils/isometric.js';

    // One layer per service, in the order of the callouts beside it: what people use on top,
    // the platform at the bottom. One unit is 1/18rem, so the drawing grows with the text.
    const SIZE = 170;
    const THICKNESS = 20;
    const TOP = 112;
    const WIDTH = 300;
    const HEIGHT = 588;
    const STEP = 192; // from layer to layer when open
    const CLOSED = 44; // leaves room for the blocks in between
    const WINDOW = { w: 112, t: 136 }; // on its slab; seen from above it is 1.25 times as large

    // Platform: equal blocks, back to front, the middle one lit and stamped with a λ.
    const blocks = [
        [-1, 1],
        [-1, 0],
        [0, 1],
        [-1, -1],
        [0, 0],
        [1, 1],
        [0, -1],
        [1, 0],
        [1, -1],
    ];
    const LID = THICKNESS + 22;
    const lambda =
        'M2 0L5 0L10.9 12L7.9 12L5.5 7.1L3 12L0 12L4 4.3L3.1 2.4L2 2.4z';
    // Its base runs along the lid's lower right edge, like the lines in the window above.
    const stamp = (z: number) => `${lay(z, 2.2, camera)} translate(-5.45 -6)`;
    const loop =
        'M0 0C-18-26-34-36-50-36A36 36 0 1 0-50 36C-34 36-18 26 0 0C18-26 34-36 50-36A36 36 0 1 1 50 36C34 36 18 26 0 0z';

    // On scroll, what looks like a plain window turns out to be the top of a stack: the pointer
    // presses the button, the camera tilts, and the layers below move apart. Runs from 0 to 1.
    // Rendered open, which is also how it stays without scripts and under reduced motion.
    const progress = new Spring(1, {
        stiffness: 0.15,
        damping: 0.9,
        precision: 0.0005,
    });
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
    const share = (from: number, to: number) =>
        clamp((progress.current - from) / (to - from));
    const between = (from: number, to: number) => ease(share(from, to));

    let drawing: HTMLElement;
    $effect(() => {
        if (prefersReducedMotion.current) {
            progress.set(1, { instant: true });
            return;
        }
        const follow = (options?: { instant: boolean }) => {
            const { top, width, height } = drawing.getBoundingClientRect();
            const unit = width / WIDTH;
            // Starts once the whole window is in view, but never before the visitor scrolls, and
            // ends with the open stack in the middle of the screen.
            const start = Math.min(innerHeight - 290 * unit, top + scrollY);
            const end = Math.min(
                (innerHeight - height) / 2,
                start - 300 * unit
            );
            const passed = (start - top) / (start - end);
            progress.set(Math.min(1, Math.max(0, passed)), options);
        };
        const onscroll = () => follow();
        follow({ instant: true });
        addEventListener('scroll', onscroll, { passive: true });
        addEventListener('resize', onscroll);
        return () => {
            removeEventListener('scroll', onscroll);
            removeEventListener('resize', onscroll);
        };
    });

    // The pointer reaches the button and presses it, which sets off the turn.
    const reach = $derived(1 - between(0, 0.08));
    const press = $derived(
        1 - 0.1 * (between(0.07, 0.1) - between(0.11, 0.15))
    );

    const turn = $derived(between(0.12, 0.64));
    const camera = $derived(turned(turn));

    // Seen from above the window covers its slab exactly; the slab grows out from under it.
    const grown = $derived(between(0.12, 0.36));
    const fit = $derived(1.25 - 0.25 * grown);
    const depth = $derived(WINDOW.w * 1.25 * (1 - grown) + SIZE * grown);
    const slab = $derived(box(0, 0, depth, SIZE, THICKNESS, 0, camera));

    // The far corner stays at one height through the turn, clear of the text above.
    const productY = $derived(
        project(-SIZE / 2, SIZE / 2, THICKNESS).y -
            project(-depth / 2, SIZE / 2, THICKNESS, camera).y
    );
    // The layers part evenly and at the pace of the scroll, so that the foot of the stack stays near
    // the bottom of the screen and leaves no hole on the way.
    const gap = $derived(
        (CLOSED + (STEP - CLOSED) * share(0.12, 1)) * camera.z
    );
    const deliveryY = $derived(productY + gap);
    const platformY = $derived(deliveryY + gap);

    // The slab's silhouette in shares of the drawing, to cut the glass to its shape.
    const outline = (y: number) => {
        const corners = [
            [-1, 1, THICKNESS],
            [1, 1, THICKNESS],
            [1, 1, 0],
            [1, -1, 0],
            [-1, -1, 0],
            [-1, -1, THICKNESS],
        ].map(([w, t, z]) => {
            const at = project((w * depth) / 2, (t * SIZE) / 2, z, camera);
            const x = (at.x + WIDTH / 2) / WIDTH;
            return `${x * 100}% ${((at.y + y + TOP) / HEIGHT) * 100}%`;
        });
        return `polygon(${corners.join(',')})`;
    };

    // Around the slab's upper rim, from the corner its wire meets.
    const rim = $derived(
        'M' +
            [
                [1, 1],
                [1, -1],
                [-1, -1],
                [-1, 1],
            ]
                .map(([w, t]) => {
                    const { x, y } = project(
                        (w * depth) / 2,
                        (t * SIZE) / 2,
                        THICKNESS,
                        camera
                    );
                    return `${x} ${y}`;
                })
                .join('L') +
            'z'
    );

    // The slab's side corners, where the rails run.
    const corners = $derived(
        [-1, 1].map((side) =>
            project((side * depth) / 2, (side * SIZE) / 2, 0, camera)
        )
    );

    // Leaders carry the wire under a service's title on to its layer, always level. The product is
    // in place from the start and its leader ends at the slab's edge; the others reach out as their
    // layer draws level.
    const WIRE = 214; // where the wires beside the drawing begin
    const leaders = $derived.by(() => {
        const far = project(-depth / 2, SIZE / 2, THICKNESS, camera);
        const side = project(depth / 2, SIZE / 2, THICKNESS, camera);
        const below = side.y + productY + THICKNESS / 2;
        const edge =
            side.x - (Math.max(0, below) * (side.x - far.x)) / (side.y - far.y);
        const reached = (index: number, y: number) =>
            WIRE - (WIRE - side.x) * ease(1 - (index * STEP - y) / 48);
        return [edge, reached(1, deliveryY), reached(2, platformY)].map(
            (from, index) => `M${from} ${index * STEP - THICKNESS / 2}H${WIRE}`
        );
    });

    // As a layer meets its wire, a light runs once around the rim. The platform's follows the
    // delivery's, which arrives at the same time.
    const LAP = 1800;
    const productLanded = $derived(turn > 0.99);
    const deliveryLanded = $derived(STEP - deliveryY < 2);
    const platformLanded = $derived(2 * STEP - platformY < 2);
    const landing = $state([false, false, false]);
    [() => productLanded, () => deliveryLanded, () => platformLanded].forEach(
        (landed, index) => {
            let before = true; // rendered open: nothing lands on arrival
            $effect(() => {
                if (landed() && !before) {
                    landing[index] = true;
                    setTimeout(() => (landing[index] = false), LAP * 1.25);
                }
                before = landed();
            });
        }
    );

    const pointer = $derived(
        project(36 * fit + 34 * reach, 34 * fit - 14 * reach, 34, camera)
    );
</script>

{#snippet solid(faces: Face[], tone: 'base' | 'part' | 'lit')}
    {#each faces as face (face.side)}
        <polygon class="{tone} {face.side}" points={face.points} />
    {/each}
{/snippet}

<!-- A slab, and the light that runs around its rim while its service is pointed at: strokes of
     different length with a common head, so it trails off softly. -->
{#snippet base()}
    {@render solid(slab, 'base')}
    <polygon class="sheen" points={slab[2].points} fill="url(#glass-sheen)" />
    {#if turn > 0}
        {#each [30, 22, 14, 7] as tail (tail)}
            <path
                class="light"
                style:--tail="{tail}px"
                d={rim}
                pathLength="100"
            />
        {/each}
    {/if}
{/snippet}

<!-- A frosted slab, blurring everything drawn before it, and what stands on it. -->
{#snippet layer(name: string, y: number, artwork: Snippet, lands: boolean)}
    {#if turn > 0}
        <div class="glass" style:clip-path={outline(y)}></div>
    {/if}
    <svg viewBox="{-WIDTH / 2} {-TOP} {WIDTH} {HEIGHT}">
        <g
            class="layer {name}"
            class:landing={lands}
            transform="translate(0 {y})"
        >
            {@render base()}
            {@render artwork()}
        </g>
    </svg>
{/snippet}

{#snippet platform()}
    {#each blocks as [w, t] (`${w} ${t}`)}
        {@render solid(
            box(w * 46, t * 46, 38, 38, LID - THICKNESS, THICKNESS, camera),
            w === 0 && t === 0 ? 'lit' : 'part'
        )}
        {#if w === 0 && t === 0}
            <!-- The walls of the imprint, then its floor, seen through the opening. -->
            <clipPath id="stamp">
                <path d={lambda} transform={stamp(LID)} />
            </clipPath>
            <path class="stamp" d={lambda} transform={stamp(LID)} />
            <g clip-path="url(#stamp)">
                <path
                    class="stamp floor"
                    d={lambda}
                    transform={stamp(LID - 2.5)}
                />
            </g>
        {/if}
    {/each}
{/snippet}

{#snippet delivery()}
    {#each [20, 22, 24, 26, 28, 30] as z (z)}
        <path
            class="loop"
            class:shadow={z === 20}
            class:wall={z > 20 && z < 30}
            d={loop}
            transform={lay(z, 0.8, camera)}
        />
    {/each}
{/snippet}

{#snippet product()}
    {@render solid(
        box(0, 0, WINDOW.w * fit, WINDOW.t * fit, 6, THICKNESS, camera),
        'part'
    )}
    <g transform={lay(26, fit, camera)}>
        <path class="line" d="M-68-32H68" />
        <circle class="dot" cx="-57" cy="-44" r="3.5" />
        <circle class="dot" cx="-45" cy="-44" r="3.5" />
        <path class="copy" d="M-52-12H30M-52 6H8" />
    </g>
    {@render solid(
        box(
            33 * fit,
            28 * fit,
            24 * fit * press,
            56 * fit * press,
            8,
            26,
            camera
        ),
        'lit'
    )}
    <path
        class="pointer"
        transform="translate({pointer.x} {pointer.y}) scale(1.35)"
        d="M0 0V26l6.5-6 4.5 10 5-2.2-4.5-9.8H20z"
    />
{/snippet}

<!-- Decoration: the services beside it say the same in words. The plain window is solid and turns
     to glass as the stack comes out from under it. -->
<div
    bind:this={drawing}
    class="drawing"
    style:--frost={grown}
    style:--lap="{LAP}ms"
    aria-hidden="true"
>
    <!-- The rails between the layers, and the leaders to the wires beside the drawing. -->
    <svg viewBox="{-WIDTH / 2} {-TOP} {WIDTH} {HEIGHT}">
        <linearGradient id="glass-sheen" x1="0" y1="0" x2="0.7" y2="1">
            <stop class="bright" />
            <stop class="faint" offset="1" />
        </linearGradient>
        {#each corners as { x, y } (x)}
            <path class="rail" d="M{x} {productY + y}V{platformY + y}" />
        {/each}
        {#each leaders as d, index (index)}
            <path class="leader" {d} />
        {/each}
    </svg>

    <!-- Bottom layer first. Seen from above the product covers everything below it. -->
    {#if turn > 0}
        {@render layer('platform', platformY, platform, landing[2])}
        {@render layer('delivery', deliveryY, delivery, landing[1])}
    {/if}
    {@render layer('product', productY, product, landing[0])}
</div>

<style>
    .drawing {
        /* Three tones of one warm material, and its edge. */
        --material: color-mix(
            in srgb,
            var(--color-accent-shade) 20%,
            var(--color-surface-elevated)
        );
        --edge: color-mix(in srgb, var(--color-accent) 40%, var(--material));

        --clear: var(--frost);

        position: relative;
        width: calc(300rem / 18);
        max-width: 100%;
        aspect-ratio: 300 / 588;
    }

    /* Asked for as `reduce`, never as `not reduce`: Safari doesn't know this
       query, and to CSS the opposite of an unknown query is false as well. */
    @media (prefers-reduced-transparency: reduce) {
        .drawing {
            --clear: 0;
        }
    }

    svg,
    .glass {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
    }

    svg {
        overflow: visible;
        stroke-linejoin: round;
    }

    .glass {
        -webkit-backdrop-filter: blur(calc(10rem / 18)) saturate(1.5);
        backdrop-filter: blur(calc(10rem / 18)) saturate(1.5);
    }

    /* Light falling on the glass; without it a clear slab is only an outline. */
    .sheen {
        opacity: 0;
    }
    .bright {
        stop-color: rgba(var(--color-text-rgb), 0.22);
    }
    .faint {
        stop-color: rgba(var(--color-text-rgb), 0.05);
    }

    /* How much of what lies behind shines through. */
    @supports (backdrop-filter: blur(1px)) or
        (-webkit-backdrop-filter: blur(1px)) {
        .base {
            fill-opacity: calc(1 - 0.3 * var(--clear));
        }
        .base.top {
            fill-opacity: calc(1 - 0.55 * var(--clear));
        }
        .sheen {
            opacity: var(--clear);
        }
        .product .part {
            fill-opacity: calc(1 - 0.35 * var(--clear));
        }
    }

    polygon:not(.sheen) {
        stroke: var(--edge);
        stroke-width: 1.5;
    }
    .base {
        transition:
            stroke 0.2s ease-out,
            stroke-width 0.2s ease-out;
    }

    .light {
        fill: none;
        stroke: color-mix(
            in srgb,
            var(--color-sparkle) 35%,
            var(--color-accent-text)
        );
        stroke-width: 2;
        stroke-opacity: 0.22;
        stroke-dasharray: var(--tail) calc(100px - var(--tail));
        opacity: 0;
        transition: opacity 0.6s ease-out;
    }

    @media (prefers-reduced-motion: no-preference) {
        .landing .light {
            animation: lap var(--lap) ease-in-out;
        }
        .landing.platform .light {
            animation-delay: 0.2s;
        }
    }

    .top {
        fill: color-mix(in srgb, var(--color-text) 6%, var(--material));
    }
    .left {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 30%,
            var(--material)
        );
    }
    .right {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 55%,
            var(--material)
        );
    }
    .part.top {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 20%,
            var(--material)
        );
    }
    .part.left {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 45%,
            var(--material)
        );
    }
    .part.right {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 65%,
            var(--material)
        );
    }
    .lit.top {
        fill: var(--color-accent-text);
    }
    .lit.left {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 30%,
            var(--color-accent)
        );
    }
    .lit.right {
        fill: var(--color-accent);
    }

    .stamp {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 50%,
            var(--color-accent)
        );

        &.floor {
            fill: color-mix(
                in srgb,
                var(--color-surface-dark) 22%,
                var(--color-accent)
            );
        }
    }

    .line {
        stroke: var(--edge);
        stroke-width: 2;
    }
    .dot {
        fill: var(--edge);
    }
    .copy {
        stroke: var(--color-text-dim);
        stroke-width: 7;
    }
    .pointer {
        fill: var(--color-text);
        stroke: var(--color-surface);
        stroke-width: 1.6;
    }

    .loop {
        fill: none;
        stroke: var(--color-accent);
        stroke-width: 21;

        &.wall {
            stroke: color-mix(
                in srgb,
                var(--color-surface-dark) 30%,
                var(--color-accent)
            );
        }
        &.shadow {
            stroke: var(--color-surface-dark);
            stroke-width: 25;
        }
    }

    .leader {
        fill: none;
        stroke: var(--color-accent);
        stroke-width: 2;

        /* The services stand below the drawing there. */
        @media (max-width: 900px) {
            display: none;
        }
    }

    .rail {
        fill: none;
        stroke: rgba(var(--color-accent-rgb), var(--opacity-half));
        stroke-width: 1.5;
        stroke-dasharray: 5 6;
    }

    /* Leaves from the corner the wire meets and is gone when it returns there. */
    @keyframes lap {
        from {
            stroke-dashoffset: var(--tail);
            opacity: 0;
        }
        20%,
        70% {
            opacity: 1;
        }
        to {
            stroke-dashoffset: calc(var(--tail) - 100px);
            opacity: 0;
        }
    }
</style>
