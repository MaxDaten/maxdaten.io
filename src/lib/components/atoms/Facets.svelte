<script lang="ts">
    import { getContext } from 'svelte';

    // Rhombi that fill the plane without a gap, as in the cube of the logo: each points in one of
    // three directions. One tile holds two of each, and is as wide as one of the foil's λ, so the two
    // patterns stay in step.
    const WIDTH = 17;
    const HEIGHT = 29;
    const DIRECTIONS = [
        { angle: 0, rhombus: 'l6 3-6 3-6-3z', x: 0, y: -6 },
        { angle: 120, rhombus: 'l6-3v6l-6 3z', x: 0, y: 0 },
        { angle: 240, rhombus: 'l-6-3v6l6 3z', x: 0, y: 0 },
    ];

    function tile({ rhombus, x, y }: (typeof DIRECTIONS)[number]) {
        const path = [
            [0, 0],
            [12, 0],
            [6, 9],
            [0, 18],
            [12, 18],
        ]
            .map(([left, top]) => `M${left + x} ${top + y}${rhombus}`)
            .join('');
        return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${WIDTH}' height='${HEIGHT}' viewBox='0 0 12 18' preserveAspectRatio='none'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
    }

    // Set by HoloCard: where its light falls, in percent, and how bright it is.
    const getLight: () => { x: number; y: number; lit: number } =
        getContext('holo-light');
    let light = $derived(getLight());
</script>

<!-- The cut of the foil in a HoloCard: an unbroken, regular pattern of facets. All that point the
     same way share one spectrum, which runs in that direction and moves with the light, so
     neighbours always differ in colour and brightness. Lies between the background and the content
     of its parent, which has to be a stacking context. -->
<span
    class="facets"
    aria-hidden="true"
    style:opacity={0.035 + 0.045 * light.lit}
    style:--size="{WIDTH}px {HEIGHT}px"
>
    {#each DIRECTIONS as direction (direction.angle)}
        <span
            style:--angle="{direction.angle}deg"
            style:mask-image={tile(direction)}
            style:background-position="{100 - light.x}% {100 - light.y}%"
        ></span>
    {/each}
</span>

<style>
    .facets {
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: inherit;
        pointer-events: none;
    }

    .facets span {
        position: absolute;
        inset: 0;
        mask-size: var(--size);
        background-size: 200% 200%;
        background-image: repeating-linear-gradient(
            var(--angle),
            transparent 0%,
            var(--color-accent) 7%,
            var(--foil-ember) 12%,
            var(--foil-orchid) 17%,
            transparent 25%,
            var(--foil-violet) 33%,
            var(--foil-indigo) 38%,
            var(--foil-ice) 43%,
            transparent 50%
        );
    }
</style>
