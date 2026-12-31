<script lang="ts">
    import { PageTransition } from 'ssgoi';
    import { PortableText } from '@portabletext/svelte';
    import { groupByLetter } from '#lib/sanity/glossary.js';
    import { portableTextComponents } from '#lib/sanity/portable-text/index.js';
    import '#lib/scss/markdown.css';
    import type { PageProps } from './$types';

    let { data }: PageProps = $props();

    const groups = $derived(groupByLetter(data.terms));
    const letterId = (letter: string) =>
        `letter-${letter === '#' ? 'other' : letter.toLowerCase()}`;

    const termLink = ({ term, slug }: { term: string; slug: string }) => ({
        text: term,
        href: `#${slug}`,
    });
</script>

{#snippet links(label: string, items: { text: string; href: string }[])}
    {#if items.length}
        <div>
            <dt>{label}</dt>
            {#each items as { text, href } (href)}
                <dd><a {href}>{text}</a></dd>
            {/each}
        </div>
    {/if}
{/snippet}

<PageTransition>
    <div class="container glossary">
        <header>
            <h1>Glossary</h1>
            <p>What I mean by the terms I use in my posts.</p>
        </header>

        {#if groups.length}
            <nav aria-label="Terms by letter">
                {#each groups as { letter } (letter)}
                    <a href="#{letterId(letter)}">{letter}</a>
                {/each}
            </nav>
        {:else}
            <p class="empty">No terms yet.</p>
        {/if}

        {#each groups as { letter, terms } (letter)}
            <section id={letterId(letter)} aria-label={letter}>
                <span class="letter" aria-hidden="true">{letter}</span>
                <div>
                    {#each terms as entry (entry._id)}
                        <article class="entry" id={entry.slug}>
                            <h2><dfn>{entry.term}</dfn></h2>
                            <div class="meaning prose">
                                <p>{entry.definition}</p>
                                {#if entry.explanation?.length}
                                    <PortableText
                                        value={entry.explanation}
                                        components={portableTextComponents}
                                    />
                                {/if}
                            </div>
                            {#if entry.notToConfuseWith.length || entry.related.length || entry.usedIn.length || entry.source}
                                <dl>
                                    {@render links(
                                        'Not to be confused with',
                                        entry.notToConfuseWith.map(termLink)
                                    )}
                                    {@render links(
                                        'Related',
                                        entry.related.map(termLink)
                                    )}
                                    {@render links(
                                        'Used in',
                                        entry.usedIn.map(({ title, slug }) => ({
                                            text: title,
                                            href: `/${slug}`,
                                        }))
                                    )}
                                    {#if entry.source}
                                        <div>
                                            <dt>Source</dt>
                                            <dd>
                                                {#if entry.source.url}
                                                    <a
                                                        href={entry.source.url}
                                                        target="_blank"
                                                        rel="external noopener"
                                                        >{entry.source.title}</a
                                                    >
                                                {:else}
                                                    {entry.source.title}
                                                {/if}
                                            </dd>
                                        </div>
                                    {/if}
                                </dl>
                            {/if}
                        </article>
                    {/each}
                </div>
            </section>
        {/each}
    </div>
</PageTransition>

<style>
    .glossary {
        padding-block: var(--space-major) var(--space-page);
    }

    header p {
        margin: var(--space-inline) 0 0;
        color: var(--color-text-lead);
        font-size: var(--text-large);
    }

    h1 {
        margin: 0;
    }

    .empty {
        margin: var(--space-group) 0 0;
        color: var(--color-text-muted);
    }

    nav {
        display: flex;
        flex-wrap: wrap;
        /* The first letter stands on the column's edge; its tap target reaches past it. */
        margin: var(--space-block) calc(-1 * var(--space-stack));

        /* The container has no padding to reach into. */
        @media (max-width: 320px) {
            margin-inline: 0;
        }

        a {
            display: grid;
            place-items: center;
            width: var(--size-tap-target);
            height: var(--size-tap-target);
            color: var(--color-text);
            font-family: var(--font--title);
            font-size: var(--text-large);
            font-weight: var(--font-weight-semibold);
            text-decoration: none;

            &:hover {
                color: var(--color-accent);
                filter: drop-shadow(0 0 3px var(--color-accent));
            }
        }
    }

    /* A ledger: letter, term, meaning, links. */
    section {
        display: grid;
        grid-template-columns: var(--space-section) minmax(0, 1fr);
        border-top: 1px solid var(--color-border);

        @media (min-width: 768px) {
            grid-template-columns: var(--space-page) minmax(0, 1fr);
        }
    }

    /* Stays in view while its terms pass. */
    .letter {
        position: sticky;
        top: var(--space-header-clear);
        align-self: start;
        padding: var(--space-stack) 0;
        color: var(--color-accent);
        font-family: var(--font--title);
        font-size: var(--text-section-compact);
        font-weight: var(--font-weight-bold);
        line-height: 1;

        @media (min-width: 768px) {
            padding: var(--space-tight) 0;
            font-size: var(--text-display);
        }
    }

    .entry {
        position: relative;
        display: grid;
        gap: var(--space-inline);
        padding: var(--space-block) 0;

        & + & {
            border-top: 1px solid
                rgba(var(--color-text-rgb), var(--opacity-wash));
        }

        @media (min-width: 768px) {
            grid-template-columns: 200px minmax(0, 1fr);
            gap: var(--space-stack) var(--space-block);
        }

        @media (min-width: 1100px) {
            grid-template-columns: 200px minmax(0, 1fr) 220px;
        }

        /* The row a link landed on lights up, then rests with an orange rule and name. */
        &:target {
            h2 {
                color: var(--color-accent-text);
            }

            &::before {
                content: '';
                position: absolute;
                inset: -1px calc(-1 * var(--space-tight)) auto;
                height: 2px;
                background: var(--color-accent);
            }

            &::after {
                content: '';
                position: absolute;
                inset: 0 calc(-1 * var(--space-tight));
                background: rgba(var(--color-accent-rgb), var(--opacity-wash));
                opacity: 0;
                pointer-events: none;
            }

            @media (prefers-reduced-motion: no-preference) {
                &::after {
                    animation: light 1.6s ease-out;
                }
            }
        }
    }

    @keyframes light {
        from,
        40% {
            opacity: 1;
        }
    }

    h2 {
        margin: 0;
        font-size: var(--text-large);
        font-weight: var(--font-weight-semibold);
        line-height: var(--leading-title);
    }

    dfn {
        display: inline-block;
        font-style: normal;

        &::first-letter {
            text-transform: uppercase;
        }
    }

    .meaning {
        max-width: 60ch;
        text-wrap: pretty;

        /* The first line stands level with the term. */
        > :global(:first-child) {
            margin-top: calc(-1 * var(--space-hairline));
        }

        > :global(:last-child) {
            margin-bottom: 0;
        }
    }

    dl {
        display: grid;
        gap: var(--space-hairline);
        align-content: start;
        margin: 0;
        font-size: var(--text-small);
        line-height: var(--leading-ui);

        @media (min-width: 768px) and (max-width: 1099px) {
            grid-column: 2;
        }
    }

    /* Label and links share a line and wrap together. */
    dl > div {
        display: flex;
        flex-wrap: wrap;
        column-gap: var(--space-hairline);
        align-items: baseline;
    }

    dt {
        color: var(--color-text-muted);

        &::after {
            content: ':';
        }
    }

    dd {
        margin: 0;

        &:not(:last-child)::after {
            content: ',';
        }

        a {
            /* At least 24px high, so neighbouring links are easy to tap. */
            display: inline-block;
            padding-block: calc(var(--space-hairline) / 2);
            color: var(--color-accent-text);
            text-decoration: underline;
            text-decoration-thickness: 1px;
            text-underline-offset: 2px;

            &:hover {
                text-decoration-thickness: 2px;
            }
        }
    }
</style>
