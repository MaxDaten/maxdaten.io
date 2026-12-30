<script lang="ts">
    import Button from '#lib/components/atoms/Button.svelte';
    import MeSrc from '#lib/assets/images/authors/jloos-v2.jpeg?enhanced';
    import CalendarIcon from '#lib/icons/calendar.svelte';
    import { getContext } from 'svelte';
    import { t, type Locale } from '#lib/i18n/index.js';
    import { BOOKING_URL } from '#lib/utils/booking.js';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());
</script>

<!-- As wide as the screen, so it belongs outside the page's container; its words line up with it. -->
<section id="closing">
    <div class="container">
        <div class="words">
            <h2>{t(locale, 'closing.title')}</h2>
            <Button href={BOOKING_URL} color="dark">
                {#snippet icon()}
                    <CalendarIcon />
                {/snippet}
                {t(locale, 'hero.ctaBook')}
            </Button>
        </div>
    </div>
    <!-- Decoration: the card at the top of the page shows and names the same portrait. -->
    <div class="portrait" aria-hidden="true">
        <enhanced:img
            src={MeSrc}
            alt=""
            loading="lazy"
            sizes="(max-width: 767px) 100vw, 640px"
        />
    </div>
</section>

<style>
    #closing {
        --portrait: clamp(260px, 34vw, 640px);
        /* An orange ring would vanish on the band. */
        --color-focus-ring: var(--color-surface);

        position: relative;
        background: var(--color-accent);
        color: var(--color-surface);
    }

    .words {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        min-height: 440px;
        padding: var(--space-page) 0;
    }

    h2 {
        margin: 0 0 var(--space-group);
        font-size: var(--text-poster);
        font-weight: 700;
        line-height: 1;
        letter-spacing: -0.035em;
        /* Two lines in both languages, at every width. */
        max-width: 8.4em;
        text-wrap: balance;
    }

    .portrait {
        position: absolute;
        inset: 0 0 0 auto;
        width: var(--portrait);

        :global(img) {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: 50% 20%;
        }

        /* The band runs into the picture as a print raster. */
        &::after {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(
                    circle,
                    var(--color-accent) 34%,
                    transparent 37%
                )
                0 0 / 12px 12px;
            mask-image: linear-gradient(
                60deg,
                var(--color-accent),
                transparent 55%
            );
        }
    }

    @media (min-width: 768px) {
        .words {
            /* From the centred column's left edge (50vw - 50%) to just short of the portrait. */
            max-width: calc(50vw + 50% - var(--portrait) - var(--space-group));
        }
    }

    @media (max-width: 767px) {
        /* The container drops its padding at 320px; on a filled band the words need it. */
        .container {
            padding-inline: var(--space-stack);
        }

        .words {
            min-height: 0;
            padding: var(--space-section) 0;
        }

        .portrait {
            position: relative;
            width: 100%;
            height: 360px;
        }
    }
</style>
