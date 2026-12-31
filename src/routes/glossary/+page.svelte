<script lang="ts">
    import { PageTransition } from 'ssgoi';
    import { PortableText } from '@portabletext/svelte';
    import ContentSection from '#lib/components/organisms/ContentSection.svelte';
    import { portableTextComponents } from '#lib/sanity/portable-text/index.js';
    import '#lib/scss/markdown.css';
    import type { PageProps } from './$types';

    let { data }: PageProps = $props();

    const termLink = ({ term, slug }: { term: string; slug: string }) => ({
        text: term,
        href: `#${slug}`,
    });
</script>

{#snippet links(label: string, items: { text: string; href: string }[])}
    {#if items.length}
        <p class="reference">
            {label}:
            {#each items as { text, href }, index (href)}
                {index > 0 ? ', ' : ''}<a {href}>{text}</a>
            {/each}
        </p>
    {/if}
{/snippet}

<PageTransition>
    <div class="container">
        <ContentSection
            title="Glossary"
            headingLevel="h1"
            description="What I mean by the terms I use in my posts."
        >
            <div class="entries prose">
                {#each data.terms as entry (entry._id)}
                    <article class="entry" id={entry.slug}>
                        <h2><dfn>{entry.term}</dfn></h2>
                        <p>{entry.definition}</p>
                        {#if entry.explanation?.length}
                            <PortableText
                                value={entry.explanation}
                                components={portableTextComponents}
                            />
                        {/if}
                        {@render links(
                            'Not to be confused with',
                            entry.notToConfuseWith.map(termLink)
                        )}
                        {@render links('Related', entry.related.map(termLink))}
                        {@render links(
                            'Used in',
                            entry.usedIn.map(({ title, slug }) => ({
                                text: title,
                                href: `/${slug}`,
                            }))
                        )}
                        {#if entry.source}
                            <p class="reference">
                                Source:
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
                            </p>
                        {/if}
                    </article>
                {:else}
                    <p class="reference">No terms yet.</p>
                {/each}
            </div>
        </ContentSection>
    </div>
</PageTransition>

<style>
    .entries {
        width: min(680px, 100%);
    }

    .entry {
        padding: var(--space-block) 0;
        border-top: 1px solid rgba(var(--color-text-rgb), var(--opacity-wash));

        &:first-child {
            border-top: 0;
        }

        h2 {
            margin: 0;

            &::first-letter {
                text-transform: uppercase;
            }
        }

        /* The entry a post's link landed on. */
        &:target h2 {
            color: var(--color-accent-text);
        }
    }

    dfn {
        font-style: normal;
    }

    .entry .reference {
        margin: var(--space-inline) 0 0;
        color: var(--color-text-muted);
        font-size: var(--text-ui);
    }
</style>
