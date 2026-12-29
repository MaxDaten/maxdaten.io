<script lang="ts">
    import { box, lay, project, type Face } from '#lib/utils/isometric.js';

    // One layer per service, in the order of the callouts beside it: what people use on top,
    // the platform at the bottom. One unit is 1/18rem, so the drawing grows with the text.
    const SIZE = 170;
    const THICKNESS = 20;
    const slab = box(0, 0, SIZE, SIZE, THICKNESS);
    const edge = project(SIZE / 2, SIZE / 2).x;

    // Platform: equal blocks, back to front, the middle one lit.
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
    ].map(([w, t]) => ({
        faces: box(w * 46, t * 46, 38, 38, 22, THICKNESS),
        lit: w === 0 && t === 0,
    }));

    const button = box(33, 28, 24, 56, 8, 26);
    const pointer = project(36, 34, 34);
    const loop =
        'M0 0C-18-26-34-36-50-36A36 36 0 1 0-50 36C-34 36-18 26 0 0C18-26 34-36 50-36A36 36 0 1 1 50 36C34 36 18 26 0 0z';

    const layers = [0, 1, 2];
    const step = 192;
</script>

{#snippet solid(faces: Face[], tone: 'base' | 'part' | 'lit')}
    {#each faces as face (face.side)}
        <polygon class="{tone} {face.side}" points={face.points} />
    {/each}
{/snippet}

<!-- Decoration: the services beside it say the same in words. -->
<svg class="stack" viewBox="-150 -112 300 588" aria-hidden="true">
    {#each layers as layer (layer)}
        {@const y = layer * step - THICKNESS / 2}
        {#if layer > 0}
            {#each [-edge, edge] as x (x)}
                <path class="riser" d="M{x} {y - 10}V{y - step + 10}" />
            {/each}
        {/if}
    {/each}

    <!-- Bottom layer first: each one covers the back of the layer below. -->
    <g transform="translate(0 {2 * step})">
        <g class="layer platform">
            {@render solid(slab, 'base')}
            {#each blocks as block, index (index)}
                {@render solid(block.faces, block.lit ? 'lit' : 'part')}
            {/each}
        </g>
    </g>

    <g transform="translate(0 {step})">
        <g class="layer delivery">
            {@render solid(slab, 'base')}
            {#each [20, 22, 24, 26, 28, 30] as z (z)}
                <path
                    class="loop"
                    class:shadow={z === 20}
                    class:wall={z > 20 && z < 30}
                    d={loop}
                    transform={lay(z, 0.8)}
                />
            {/each}
        </g>
    </g>

    <g class="layer product">
        {@render solid(slab, 'base')}
        {@render solid(box(0, 0, 112, 136, 6, THICKNESS), 'part')}
        <g transform={lay(26)}>
            <path class="line" d="M-68-32H68" />
            <circle class="dot" cx="-57" cy="-44" r="3.5" />
            <circle class="dot" cx="-45" cy="-44" r="3.5" />
            <path class="copy" d="M-52-12H30M-52 6H8" />
        </g>
        {@render solid(button, 'lit')}
        <path
            class="pointer"
            transform="translate({pointer.x} {pointer.y}) scale(1.35)"
            d="M0 0V26l6.5-6 4.5 10 5-2.2-4.5-9.8H20z"
        />
    </g>
</svg>

<style>
    .stack {
        /* Three tones of one warm material, and its edge. */
        --material: color-mix(
            in srgb,
            var(--color-accent-shade) 20%,
            var(--color-surface-elevated)
        );
        --edge: color-mix(in srgb, var(--color-accent) 40%, var(--material));

        display: block;
        width: calc(300rem / 18);
        height: auto;
        max-width: 100%;
        overflow: visible;
        stroke-linejoin: round;
    }

    polygon {
        stroke: var(--edge);
        stroke-width: 1.5;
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

    .riser {
        fill: none;
        stroke: rgba(var(--color-accent-rgb), var(--opacity-half));
        stroke-width: 1.5;
        stroke-dasharray: 5 6;
    }

    .layer {
        transition: transform 0.25s ease-out;

        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    }
</style>
