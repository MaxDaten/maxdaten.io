<script lang="ts">
    import ServiceStack from '#lib/components/molecules/ServiceStack.svelte';
    import ContentSection from '#lib/components/organisms/ContentSection.svelte';
    import { getContext } from 'svelte';
    import { t, type Locale } from '#lib/i18n/index.js';
    import Glyph, { type GlyphKind } from '#lib/icons/glyph.svelte';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());

    const services = ['product', 'delivery', 'platform'] as const;
    const serviceGlyph: Record<(typeof services)[number], GlyphKind> = {
        platform: 'cube',
        delivery: 'loop',
        product: 'pointer',
    };
    // Names, dates and roles read the same in both languages; only the outcome is translated.
    const results: {
        id: 'klingel' | 'fielmann' | 'papego';
        company: string;
        years: string;
        role: string;
    }[] = [
        {
            id: 'klingel',
            company: 'Klingel Gruppe',
            years: '2021–2023',
            role: 'Senior DevOps Engineer',
        },
        {
            id: 'fielmann',
            company: 'Fielmann AG',
            years: '2018–2020',
            role: 'Technical PM',
        },
        {
            id: 'papego',
            company: 'Briends GmbH',
            years: '2012–2023',
            role: 'Co-Founder',
        },
    ];
</script>

<section id="services" class="merged" aria-labelledby="services-title">
    <header>
        <h2 id="services-title">{t(locale, 'services.title')}</h2>
        <p>{t(locale, 'services.description')}</p>
    </header>

    <div class="stack">
        <ServiceStack />
    </div>

    <!-- Callouts, as in a technical drawing: a wire runs from each layer and underlines its name. -->
    <ol class="callouts">
        {#each services as service (service)}
            <li>
                <h3>
                    <!-- Names the layer where the wire can't reach the drawing (narrow screens). -->
                    <span class="glyph" aria-hidden="true">
                        <Glyph
                            kind={serviceGlyph[service]}
                            width="100%"
                            height="100%"
                        />
                    </span>
                    <span class="name"
                        >{t(locale, `services.${service}.title`)}</span
                    >
                </h3>
                <span class="wire" aria-hidden="true"></span>
                <p>{t(locale, `services.${service}.text`)}</p>
            </li>
        {/each}
    </ol>
</section>

<ContentSection id="results" title={t(locale, 'results.title')} align="start">
    <ul class="cards">
        {#each results as result (result.id)}
            <li class="card">
                <p class="company">{result.company}</p>
                <h3>{t(locale, `results.${result.id}.title`)}</h3>
                <p>{t(locale, `results.${result.id}.text`)}</p>
                <p class="meta">
                    <span>{result.role}</span>
                    <span>{result.years}</span>
                </p>
            </li>
        {/each}
    </ul>
</ContentSection>

<style>
    /* The services band in the forge palette. An ember wash with
     * ambient light pooled in two corners. Each service is wired to its layer in the drawing. */
    .merged {
        /* Drawing units: 1/18rem each, shared with ServiceStack. One layer per service. */
        --unit: calc(1rem / 18);
        --layer: calc(192 * var(--unit));
        /* From the drawing's top edge to the middle of its first layer. */
        --first-layer: calc(102 * var(--unit));

        position: relative;
        isolation: isolate;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        column-gap: calc(64 * var(--unit));
        row-gap: var(--space-block);
        margin: var(--space-section) 0;
        padding: var(--space-section);
        border: 1px solid var(--color-bar-start);
        border-radius: var(--radius-card);
        background:
            radial-gradient(
                ellipse 70% 90% at 0% 100%,
                var(--color-merged-glow-violet),
                transparent 60%
            ),
            radial-gradient(
                ellipse 60% 70% at 100% 0%,
                var(--color-merged-glow-forge),
                transparent 50%
            ),
            linear-gradient(
                60deg,
                var(--color-bar-start) 0%,
                var(--color-bar-end) 100%
            );

        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);
            padding: var(--space-block);
        }

        /* Pointing at a service carries its wire on around the layer. */
        @media (hover: hover) {
            &:has(.callouts li:nth-child(1):hover) :global(.product),
            &:has(.callouts li:nth-child(2):hover) :global(.delivery),
            &:has(.callouts li:nth-child(3):hover) :global(.platform) {
                :global(.base) {
                    stroke: var(--color-accent);
                    stroke-width: 2;
                }

                @media (prefers-reduced-motion: no-preference) {
                    :global(.light) {
                        opacity: 1;
                        animation: run 6s linear infinite;
                    }
                }
            }
        }
    }

    header {
        grid-column: 1 / -1;

        h2 {
            margin: 0;
            color: var(--color-accent-text);
            font-size: var(--text-section);
            font-weight: 700;
            text-wrap: balance;

            @media (max-width: 767px) {
                font-size: var(--text-section-compact);
            }
        }

        p {
            max-width: 48ch;
            margin: var(--space-tight) 0 0;
            color: var(--color-text-lead);
            text-wrap: balance;
        }
    }

    .stack {
        @media (max-width: 900px) {
            display: grid;
            justify-items: center;
        }
    }

    /* The wire sits at the middle of its layer: a two-line title fits above it, the text hangs
     * below. */
    .callouts {
        --title: calc(2lh + var(--space-inline));
        --wire: 2px;

        font-size: var(--text-title);
        line-height: var(--leading-title);
        list-style: none;
        margin: calc(var(--first-layer) - var(--title)) 0 0;
        padding: 0;

        li {
            position: relative;
            display: grid;
            grid-template-rows: var(--title) auto;
            align-content: start;
            margin: 0;
            min-height: var(--layer);
        }

        h3 {
            align-self: end;
            margin: 0;
            padding-bottom: var(--space-inline);
            font-size: inherit;
            line-height: inherit;
            font-weight: 700;
            text-wrap: balance;
        }

        .name {
            color: var(--color-accent-text);
        }

        .glyph {
            display: none;
        }

        p {
            max-width: 52ch;
            margin: 0;
            padding-top: var(--space-tight);
            font-size: var(--text-body);
            color: var(--color-text-lead);
            line-height: var(--leading-ui);
            text-wrap: pretty;
        }

        @media (max-width: 900px) {
            margin-top: 0;

            li {
                grid-template-rows: auto;
                min-height: 0;
                padding-bottom: var(--space-group);

                &:last-child {
                    padding-bottom: 0;
                }
            }

            h3 {
                display: flex;
                align-items: center;
                gap: var(--space-tight);
            }

            .glyph {
                display: block;
                flex: none;
                width: 1.2em;
                height: 1.2em;
                color: var(--color-accent);

                :global(svg) {
                    display: block;
                }
            }
        }
    }

    /* From the layer's corner, across the gap, along the whole title. */
    .wire {
        position: absolute;
        top: calc(var(--title) - var(--wire) / 2);
        left: calc(-67 * var(--unit));
        right: 0;
        height: var(--wire);
        background: linear-gradient(
            to right,
            var(--color-accent),
            rgba(var(--color-accent-rgb), var(--opacity-border))
        );

        @media (max-width: 900px) {
            position: relative;
            top: auto;
            left: auto;
        }
    }

    /* One lap around the rim, measured at the light's head. */
    @keyframes run {
        from {
            stroke-dashoffset: var(--tail);
        }
        to {
            stroke-dashoffset: calc(var(--tail) - 100px);
        }
    }

    .cards {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--space-block);
        list-style: none;
        padding: 0;
        margin: 0;
        width: 100%;

        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    .card {
        display: flex;
        flex-direction: column;
        gap: var(--space-tight);
        margin: 0;
        padding: var(--space-block);
        border-radius: var(--radius-card);
        background-color: var(--color-surface-elevated);
        box-shadow: inset 0 1px 0 var(--color-hairline);

        h3 {
            font-size: var(--text-title);
            font-weight: 700;
            letter-spacing: -0.01em;
            text-wrap: balance;
            margin: 0;
        }

        p {
            margin: 0;
            font-size: var(--text-ui);
            color: var(--color-text-lead);
            line-height: var(--text-body-leading);
            text-wrap: pretty;
        }

        .company,
        .meta {
            font-family: var(--font--mono), monospace;
            font-size: var(--text-small);
        }

        .company {
            color: var(--color-accent-text);
        }

        .meta {
            display: grid;
            margin-top: auto;
            padding-top: var(--space-inline);
            color: var(--color-text-dim);
        }
    }
</style>
