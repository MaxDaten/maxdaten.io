<script lang="ts">
    import { page } from '$app/state';
    import Card from '#lib/components/atoms/Card.svelte';
    import { siteHref } from '#lib/i18n/index.js';
    import {
        formatAbsoluteDate,
        formatDateISO,
    } from '#lib/utils/format-date.js';
    import Tag from '#lib/components/atoms/Tag.svelte';
    import type { ListingPost } from '#lib/sanity/listing.js';
    import { urlFor, generateSrcSet } from '#lib/sanity/image.js';

    type Props = {
        post: ListingPost;
        showImage?: boolean;
        /** The cover's rendered width, as an <img sizes> value; depends on the grid slot. */
        sizes?: string;
        /** The first cover on the page is the likely LCP element: fetch it first, lazy-load the rest. */
        priority?: boolean;
        /** One level below the heading of the section the card sits in. */
        headingLevel?: 'h2' | 'h3';
        /** For short lists: featured sets a large title, brief drops the excerpt. Both show the date. */
        variant?: 'default' | 'featured' | 'brief';
    };

    let {
        post,
        showImage = true,
        sizes = '(max-width: 900px) calc(100vw - 2rem), 500px',
        priority = false,
        headingLevel = 'h2',
        variant = 'default',
    }: Props = $props();

    const COVER_WIDTHS = [320, 400, 480, 640, 800, 1000, 1280, 1600, 2000];

    // Check if this post has a cover image
    const hasCoverImage = $derived(post.coverImage?.url);
</script>

{#snippet sanityImage()}
    {#if post.coverImage?.url}
        <!-- Decorative inside the card link: the title names it; alt text would only pad the link name. -->
        <img
            class="cover-image sanity-cover"
            src={urlFor(post.coverImage).width(500).auto('format').url()}
            srcset={generateSrcSet(post.coverImage, COVER_WIDTHS)}
            {sizes}
            loading={priority ? 'eager' : 'lazy'}
            fetchpriority={priority ? 'high' : undefined}
            alt=""
            style:background-image={post.coverImage.lqip
                ? `url(${post.coverImage.lqip})`
                : undefined}
            style:background-size="cover"
        />
    {/if}
{/snippet}

<Card
    href={siteHref(`/${post.slug}`, page.url.origin)}
    class="blog-post-card {variant}"
    image={showImage && hasCoverImage ? sanityImage : undefined}
>
    {#snippet content()}
        <svelte:element this={headingLevel} class="title">
            {post.title}
        </svelte:element>
        {#if post.excerpt && variant !== 'brief'}
            <p class="text">
                {post.excerpt}
            </p>
        {/if}
    {/snippet}
    {#snippet footer()}
        {#if variant !== 'default'}
            <div class="tags dated">
                <time datetime={formatDateISO(post.date)}
                    >{formatAbsoluteDate(post.date)}</time
                >
                {#each post.tags.slice(0, 1) as tag (tag)}
                    <Tag>{tag}</Tag>
                {/each}
            </div>
        {:else if post.tags?.length}
            <div class="tags">
                {#each post.tags.slice(0, 2) as tag, index (index)}
                    <Tag>{tag}</Tag>
                {/each}
            </div>
        {/if}
    {/snippet}
</Card>

<style>
    :global(.blog-post-card) {
        .title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            font-size: var(--text-heading-4);
            font-family: var(--font--title), serif;
            font-weight: 700;
            line-height: var(--leading-title);
            text-wrap: balance;
            margin: 0;
        }

        .tags.dated {
            gap: var(--space-inline) var(--space-stack);

            time {
                font-family: var(--font--mono), monospace;
                font-size: var(--text-small);
                color: var(--color-text-dim);
            }
        }

        .tags {
            display: flex;
            align-items: center;
            gap: var(--space-hairline);
            flex-wrap: wrap;
        }

        .text {
            margin: var(--space-inline) 0 0 0;
            font-size: var(--text-ui);
            text-wrap: pretty;
        }

        &:global(.featured) {
            .title {
                font-size: var(--text-section-compact);
                line-height: var(--text-heading-leading);
                text-wrap: balance;
            }

            .text {
                margin-top: var(--space-stack);
                font-size: var(--text-body);
                color: var(--color-text-lead);
            }
        }

        :global(.cover-image) {
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center;
        }
    }
</style>
