<script lang="ts">
    import type { MarkComponentProps } from '@portabletext/svelte';
    import type { Snippet } from 'svelte';
    import {
        internalLinkPath,
        type InternalLinkReference,
    } from '#lib/sanity/internal-link.js';

    interface GlossaryTermValue {
        /** Null while the term is unpublished. */
        reference?:
            | (InternalLinkReference & { term: string; definition: string })
            | null;
    }

    interface Props {
        portableText: MarkComponentProps<GlossaryTermValue>;
        children: Snippet;
    }

    let { portableText, children }: Props = $props();
    let entry = $derived(portableText.value.reference ?? undefined);
    let href = $derived(internalLinkPath(entry));

    const id = $props.id();
    const anchor = `--term-${id}`;

    let term = $state<HTMLElement>();
    let popover = $state<HTMLElement>();
    let open = $state(false);
    // Pressing the term already closes an open popover; the click that follows must not reopen it.
    let closedByPress = false;
    // The wire between the two: which side of the definition it leaves, and where along that side.
    let above = $state(false);
    let wire = $state(0);

    /** Measured here: anchoring the wire in CSS misplaces it in some browsers and freezes Safari. */
    function placeWire() {
        if (!term || !popover?.matches(':popover-open')) return;
        const box = popover.getBoundingClientRect();
        const lines = term.getClientRects();
        above = box.top < lines[0].top;
        // The line of a wrapped term that is next to the definition.
        const line = above ? lines[0] : lines[lines.length - 1];
        wire = line.left - box.left + Math.min(16, line.width / 2);
    }

    function toggle(event: MouseEvent) {
        // Cmd/Ctrl/Shift-click keeps opening the glossary entry in a new tab or window.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (!closedByPress) popover?.togglePopover();
        placeWire();
        closedByPress = false;
    }
</script>

<svelte:window onscroll={placeWire} onresize={placeWire} />

<!-- A link, not a button: browsers may break the line between a button and a following comma. It also
     leads to the glossary without JavaScript. Only phrasing content, as the mark sits in a paragraph. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -- paths from internalLinkPath -->
{#if entry && href}
    <a
        bind:this={term}
        {href}
        class="glossary-term"
        aria-haspopup="dialog"
        aria-expanded={open}
        style:anchor-name={anchor}
        onpointerdown={() => (closedByPress = open)}
        onclick={toggle}>{@render children()}</a
    ><span
        bind:this={popover}
        class="definition"
        class:above
        popover="auto"
        role="dialog"
        aria-labelledby="term-{id}-name"
        style:position-anchor={anchor}
        style:--wire="{wire}px"
        ontoggle={(event) => (open = event.newState === 'open')}
    >
        <strong id="term-{id}-name">{entry.term}</strong>
        <span>{entry.definition}</span>
        <a {href}>More in the glossary</a>
    </span>
{:else}
    {@render children()}
{/if}

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
    .glossary-term {
        color: inherit;
        /* Dotted: a definition opens here. Solid orange stays the sign of a link. */
        text-decoration: underline dotted var(--color-accent);
        text-underline-offset: 3px;
        cursor: help;

        &:hover,
        &[aria-expanded='true'] {
            color: var(--color-accent-text);
        }

        /* The wire to the definition starts from this line. */
        &[aria-expanded='true'] {
            text-decoration-style: solid;
            text-decoration-thickness: 2px;
        }
    }

    .definition {
        --gap: var(--space-tight);
        /* Without anchor positioning, the definition sits at the bottom edge. */
        inset: auto var(--space-stack) var(--space-stack);
        width: auto;
        max-width: 24rem;
        margin: 0 auto;
        padding: 0;
        /* The wire reaches out of the box. */
        overflow: visible;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-block);
        background: var(--color-surface-elevated);
        /* A margin in the page's colour keeps the text around it from touching the edge. */
        box-shadow: 0 0 0 var(--space-hairline) var(--color-surface);
        color: var(--color-text);
        /* The mark may sit in a heading, quote or bold text. */
        font-family: var(--font--default);
        font-size: var(--text-ui);
        font-style: normal;
        font-weight: var(--font-weight-normal);
        line-height: var(--leading-ui);
        letter-spacing: normal;
        text-align: start;

        &:popover-open {
            display: grid;
        }

        strong {
            padding: var(--space-stack) var(--space-stack) 0;
            font-family: var(--font--title);
            font-size: var(--text-large);
            font-weight: var(--font-weight-semibold);
            line-height: var(--leading-title);
            letter-spacing: -0.01em;

            &::first-letter {
                text-transform: uppercase;
            }
        }

        span {
            padding: var(--space-inline) var(--space-stack) var(--space-stack);
            text-wrap: pretty;
        }

        /* The whole row leads to the glossary. */
        a {
            display: flex;
            align-items: center;
            min-height: var(--size-tap-target);
            padding: 0 var(--space-stack);
            border-top: 1px solid
                rgba(var(--color-text-rgb), var(--opacity-wash));
            border-radius: 0 0 var(--radius-block) var(--radius-block);
            font-size: var(--text-small);

            &:hover {
                background: rgba(var(--color-accent-rgb), var(--opacity-tint));
            }

            &:focus-visible {
                outline-offset: calc(-1 * var(--space-hairline));
            }
        }

        @supports (position-area: block-end) {
            /* Phones: across the screen, below or above the term. */
            inset: auto;
            max-width: none;
            margin: var(--gap) var(--space-stack);
            position-area: block-end span-all;
            position-try-fallbacks: flip-block;

            @media (min-width: 768px) {
                width: 24rem;
                margin: var(--gap) 0;
                position-area: block-end span-inline-end;
                position-try-fallbacks:
                    flip-block,
                    flip-inline,
                    flip-block flip-inline;
            }

            /* A wire from the term to its definition, like the callouts in the services drawing. */
            &::before {
                content: '';
                position: absolute;
                bottom: 100%;
                left: var(--wire);
                /* Reaches the underline. */
                height: calc(var(--gap) + 3px);
                border-left: 2px solid var(--color-accent);
                transform-origin: top;
                pointer-events: none;
            }

            &.above::before {
                top: 100%;
                bottom: auto;
                height: var(--gap);
                transform-origin: bottom;
            }
        }

        @media (prefers-reduced-motion: no-preference) {
            &:popover-open {
                animation: appear 150ms cubic-bezier(0.25, 1, 0.5, 1);
            }

            &::before {
                animation: draw 250ms cubic-bezier(0.25, 1, 0.5, 1);
            }
        }
    }

    @keyframes appear {
        from {
            opacity: 0;
        }
    }

    @keyframes draw {
        from {
            transform: scaleY(0);
        }
    }
</style>
