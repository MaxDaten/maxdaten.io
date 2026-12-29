<script lang="ts">
    import BlogPostCard from '#lib/components/molecules/BlogPostCard.svelte';
    import ContentSection from '#lib/components/organisms/ContentSection.svelte';
    import type { ListingPost } from '#lib/sanity/listing.js';
    import { page } from '$app/state';
    import { getContext } from 'svelte';
    import { siteHref, t, type Locale } from '#lib/i18n/index.js';

    interface Props {
        posts: ListingPost[];
    }

    let { posts }: Props = $props();

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());
</script>

<ContentSection
    id="recent-posts"
    title={t(locale, 'recentPosts.title')}
    align="start"
>
    {#snippet button()}
        <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the blog lives on maxdaten.io -->
        <a class="all" href={siteHref('/blog', page.url.origin)}
            >{t(locale, 'recentPosts.viewMore')}</a
        >
    {/snippet}
    <!-- Posts are written in English, also on the German home page. The newest one leads. -->
    <div class="grid" lang="en">
        {#each posts as post, index (post.slug)}
            <BlogPostCard
                {post}
                showImage={false}
                headingLevel="h3"
                variant={index === 0 ? 'featured' : 'brief'}
            />
        {/each}
    </div>
</ContentSection>

<style>
    .all {
        display: inline-flex;
        align-items: center;
        min-height: var(--size-tap-target);
        color: var(--color-accent-text);
        font-weight: 600;

        &:hover {
            filter: drop-shadow(0px 0px 3px var(--color-accent));
        }
    }

    .grid {
        width: 100%;
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
        gap: var(--space-stack) var(--space-block);

        /* The lead post stands beside the other three. */
        > :global(:first-child) {
            grid-row: 1 / span 3;
        }

        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);

            > :global(:first-child) {
                grid-row: auto;
            }
        }
    }
</style>
