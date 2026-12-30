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

    let popover = $state<HTMLElement>();
    let open = $state(false);
    // Pressing the term already closes an open popover; the click that follows must not reopen it.
    let closedByPress = false;

    function toggle(event: MouseEvent) {
        // Cmd/Ctrl/Shift-click keeps opening the glossary entry in a new tab or window.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (!closedByPress) popover?.togglePopover();
        closedByPress = false;
    }
</script>

<!-- A link, not a button: browsers may break the line between a button and a following comma. It also
     leads to the glossary without JavaScript. Only phrasing content, as the mark sits in a paragraph. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -- paths from internalLinkPath -->
{#if entry && href}
    <a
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
        popover="auto"
        role="dialog"
        aria-labelledby="term-{id}-name"
        style:position-anchor={anchor}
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

        &:hover {
            color: var(--color-accent-text);
        }
    }

    .definition {
        /* Without anchor positioning, the definition sits at the bottom edge. */
        inset: auto var(--space-stack) var(--space-stack);
        width: auto;
        max-width: 24rem;
        margin: 0 auto;
        padding: var(--space-stack);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-block);
        background: var(--color-surface-elevated);
        color: var(--color-text);
        /* The mark may sit in a heading, quote or bold text. */
        font-size: var(--text-ui);
        font-style: normal;
        font-weight: var(--font-weight-normal);
        line-height: var(--leading-ui);
        letter-spacing: normal;
        text-align: start;

        &:popover-open {
            display: grid;
            gap: var(--space-inline);
        }

        strong {
            font-weight: var(--font-weight-semibold);

            &::first-letter {
                text-transform: uppercase;
            }
        }

        a {
            justify-self: start;
            font-size: var(--text-small);
        }

        @supports (position-area: block-end) {
            /* Phones: across the screen, below or above the term. */
            inset: auto;
            max-width: none;
            margin: var(--space-inline) var(--space-stack);
            position-area: block-end span-all;
            position-try-fallbacks: flip-block;

            @media (min-width: 768px) {
                width: 24rem;
                margin: var(--space-inline) 0;
                position-area: block-end span-inline-end;
                position-try-fallbacks:
                    flip-block,
                    flip-inline,
                    flip-block flip-inline;
            }
        }
    }
</style>
