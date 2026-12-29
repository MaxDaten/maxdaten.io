<script lang="ts">
    /** The services' glyphs in the icon set's 1.5 stroke: a cube for platforms, a loop for
     * continuous delivery, a pointer for product UI. */
    export type GlyphKind = 'cube' | 'loop' | 'pointer';

    interface Props {
        kind: GlyphKind;
        width?: string;
        height?: string;
    }

    let { kind, width = '24px', height = '24px' }: Props = $props();
</script>

<svg
    {width}
    {height}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    xmlns="http://www.w3.org/2000/svg"
>
    {#if kind === 'cube'}
        <path d="M12 2.75 20 7.25v9.5l-8 4.5-8-4.5v-9.5z" />
        <path d="m4 7.25 8 4.5 8-4.5" />
        <path d="M12 11.75v9.5" />
    {:else if kind === 'loop'}
        <path
            d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4z"
        />
    {:else}
        <path d="m4.5 4.5 5.75 15 2.25-6.25 6.25-2.25z" />
        <path d="m12.5 13.25 6 6" />
    {/if}
</svg>
