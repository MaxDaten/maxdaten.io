<script lang="ts">
    import { getContext } from 'svelte';
    import flecks from '#lib/assets/images/card/flecks.webp';
    import glints from '#lib/assets/images/card/glints.webp';

    // Set by HoloCard: where its light falls, in percent, and how bright it is.
    const getLight: () => { x: number; y: number; lit: number } =
        getContext('holo-light');
    let light = $derived(getLight());
</script>

<!-- Glitter in a HoloCard. The flecks stay where they are; as the card tilts, soft spots of light
     slide over them, so that always a different few light up. Lies between the background and the
     content of its parent, which has to be a stacking context. -->
<span
    class="glitter"
    aria-hidden="true"
    style:background-image={`url("${flecks}")`}
    style:--glints={`url("${glints}")`}
    style:mask-position="{light.x * 1.3}px {light.y * 1.1}px"
    style:opacity={0.16 + 0.62 * light.lit}
></span>

<style>
    .glitter {
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: inherit;
        pointer-events: none;
        background-size: 160px;
        mask-image: var(--glints);
        mask-size: 110px;
    }
</style>
