<script lang="ts">
    import ProfileCard from '#lib/components/molecules/ProfileCard.svelte';
    import Button from '#lib/components/atoms/Button.svelte';
    import Sparkles from '#lib/components/atoms/Sparkles.svelte';
    import CalendarIcon from '#lib/icons/calendar.svelte';
    import { getContext } from 'svelte';
    import { t, type Locale } from '#lib/i18n/index.js';
    import { BOOKING_URL } from '#lib/utils/booking.js';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());
</script>

<section id="hero">
    <div class="hero-grid">
        <!-- Left Column: Value Proposition -->
        <div class="content">
            <span class="badge">{t(locale, 'hero.badge')}</span>
            <h1 class="headline">
                {t(locale, 'hero.headline')}.
                <span class="accent">{t(locale, 'hero.headlineAccent')}.</span>
            </h1>
            <p class="subheadline">{t(locale, 'hero.subheadline')}</p>
            <div class="ctas">
                <Sparkles>
                    <Button
                        size="medium"
                        style="solid"
                        color="primary"
                        href={BOOKING_URL}
                    >
                        {#snippet icon()}
                            <CalendarIcon />
                        {/snippet}
                        {t(locale, 'hero.ctaBook')}
                    </Button>
                </Sparkles>
                <Button
                    size="medium"
                    style="ghost"
                    color="secondary"
                    href="#results"
                >
                    {t(locale, 'hero.ctaProjects')}
                </Button>
            </div>
            <div class="proof">
                <p class="facts">{t(locale, 'hero.facts')}</p>
                <p class="tools">Kubernetes · GitOps · Nix · devenv</p>
            </div>
        </div>

        <!-- Right Column: Trading Card -->
        <div class="card-column">
            <ProfileCard />
        </div>
    </div>
</section>

<style>
    #hero {
        padding: var(--space-page) 0;

        @media (max-width: 900px) {
            padding: var(--space-section) 0;
        }
        @media (max-width: 767px) {
            padding: var(--space-group) 0;
        }
    }

    .hero-grid {
        display: grid;
        /* minmax(0, …): a plain 3fr track can't shrink below its content, which squeezed the
           headline between 900 and 1100px */
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        gap: var(--space-section);
        align-items: center;

        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    .content {
        display: flex;
        flex-direction: column;
        gap: var(--space-block);
        /* The headline measures itself against this column. */
        container-type: inline-size;
    }

    .badge {
        font-family: var(--font--mono), monospace;
        font-size: var(--text-small);
        padding: var(--space-inline) var(--space-stack);
        border: 1px solid rgba(var(--color-accent-rgb), var(--opacity-border));
        border-radius: var(--radius-full);
        color: var(--color-accent);
        background: var(--color-well);
        width: fit-content;
    }

    .headline {
        /* The longer of the two sentences in ems: both stay on one line each, at any width. */
        --measure: 9.4;
        font-size: min(var(--text-hero), 100cqi / var(--measure));
        line-height: var(--text-heading-leading);
        letter-spacing: -0.02em;
        font-weight: 700;
        color: var(--color-text);
        margin: 0;

        &:lang(de) {
            --measure: 11.4;
        }

        .accent {
            display: block;
            color: var(--color-accent);
        }
    }

    .subheadline {
        font-size: var(--text-large);
        line-height: var(--text-body-leading);
        color: var(--color-text-lead);
        margin: 0;
        max-width: 540px;
        text-wrap: pretty;
    }

    .ctas {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-tight);
    }

    .proof {
        display: flex;
        flex-direction: column;
        gap: var(--space-inline);
    }

    .facts {
        font-size: var(--text-ui);
        line-height: var(--text-body-leading);
        color: var(--color-text-dim);
        margin: 0;
        max-width: 48ch;
        text-wrap: pretty;
    }

    .tools {
        font-family: var(--font--mono), monospace;
        font-size: var(--text-small);
        line-height: var(--text-body-leading);
        color: var(--color-text-dim);
        margin: 0;
    }

    .card-column {
        display: flex;
        justify-content: center;
        width: 100%;
        max-width: calc(400rem / 18);
        margin-inline: auto;
        /* The card scales to this container (ProfileCard's container query); the padding makes
           room for the holo card's own inner padding, which sits outside the scaled area */
        padding-inline: var(--space-block);
        container-type: inline-size;
    }
</style>
