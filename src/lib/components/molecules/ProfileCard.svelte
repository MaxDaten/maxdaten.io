<script lang="ts">
    import Glitter from '#lib/components/atoms/Glitter.svelte';
    import HoloCard from '#lib/components/molecules/HoloCard.svelte';
    import linen from '#lib/assets/images/card/linen.webp';
    import MeSrc from '#lib/assets/images/authors/jloos-v2.jpeg?enhanced';
    import { YEARS_OF_EXPERIENCE } from '#lib/data/experience.js';
    import { getContext } from 'svelte';
    import { t, type Locale } from '#lib/i18n/index.js';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());
</script>

<!-- The profile trading card. Its parent should set `container-type: inline-size` so the card
     can follow its width. -->
<!-- The card face is English on both home pages; only the ability description is translated. -->
<HoloCard worn>
    <div class="trading-card" lang="en" style:--linen={`url("${linen}")`}>
        <div class="card-header" data-holo-shield>
            <span class="card-title">MAXDATEN.IO</span>
            <!-- One level per year in IT. -->
            <span class="card-level"><Glitter />LVL {YEARS_OF_EXPERIENCE}</span>
        </div>
        <div class="avatar-container">
            <!-- Largest element above the fold (LCP): fetch it first. -->
            <enhanced:img
                src={MeSrc}
                class="avatar-image"
                alt="Jan-Philip Loos"
                loading="eager"
                fetchpriority="high"
                sizes="(max-width: 767px) 90vw, 436px"
            />
            <!-- The same image again above the foil: it covers the foiled one at 50%, so the
                 shimmer shows at half strength across the face. -->
            <div class="avatar-shield" data-holo-shield aria-hidden="true">
                <enhanced:img
                    src={MeSrc}
                    class="avatar-shield-image"
                    alt=""
                    loading="eager"
                    fetchpriority="high"
                    sizes="(max-width: 767px) 90vw, 436px"
                />
            </div>
        </div>
        <div class="card-name" data-holo-shield>JAN-PHILIP</div>
        <div class="card-role" data-holo-shield>
            Platform & Product Engineer
        </div>
        <!-- Shielded from the foil: the shimmer only glows faintly behind the ability text. -->
        <div class="ability-box" data-holo-shield>
            <Glitter />
            <div class="ability-header">
                <span class="pro-badge">PRO</span>
                <span class="ability-name">Enterprise Rollouts</span>
            </div>
            <p class="ability-description" lang={locale}>
                {t(locale, 'hero.abilityDescription')}
            </p>
        </div>
        <div class="card-footer" data-holo-shield>
            <span class="card-edition"
                ><Glitter />#001 &middot; HAMBURG, DE</span
            >
        </div>
    </div>
</HoloCard>

<style>
    /* Trading Card Interior - 2.5:3.5 trading card ratio */
    .trading-card {
        font-family: var(--font--mono), monospace;
        display: flex;
        flex-direction: column;
        gap: var(--space-inline);
        /* Follows its container; the text keeps its size and the portrait gives way. */
        width: 100cqi;
        aspect-ratio: 5 / 7;
    }

    /* Printed on top of the foil, so a flash never washes the text out. */
    .card-title,
    .card-name,
    .card-role {
        text-shadow: var(--holo-text-halo);
    }

    /* Muted and accent text needs more than a halo: a matt plate, barely seen until the foil lights up. */
    .card-level,
    .card-edition {
        position: relative;
        isolation: isolate;
        padding: 0 var(--space-inline);
        border-radius: var(--radius-tag);
        /* Linen finish, as on playing cards: matt parts have a weave where the foil has a shine. */
        background:
            var(--linen) 0 0 / 60px,
            var(--holo-plate);
    }

    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: var(--text-caption);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .card-title {
        font-family: var(--font-logo), sans-serif;
        color: var(--color-text);
    }

    .card-level {
        /* The plate reaches past the text, which stays flush with the portrait. */
        margin-right: calc(-1 * var(--space-inline));
        color: var(--color-accent);
    }

    .avatar-container {
        position: relative;
        flex: 1;
        min-height: 60cqi;
        border-radius: var(--radius-block);
        overflow: hidden;
        background-color: rgba(var(--color-text-rgb), var(--opacity-tint));

        :global(.avatar-image),
        :global(.avatar-shield-image) {
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: 50% 18%;
        }
    }

    /* Sits above the foil (data-holo-shield); its opacity sets how much of the foil it hides.
       Nested so `absolute` outranks HoloCard's shield rule. */
    .avatar-container .avatar-shield {
        position: absolute;
        inset: 0;
        opacity: var(--holo-shield-strength);
    }

    .card-name {
        font-family: var(--font-logo), sans-serif;
        font-size: var(--text-card-name);
        font-weight: 700;
        text-transform: uppercase;
        color: var(--color-text);
        letter-spacing: 0.05em;
    }

    .card-role {
        /* One line of monospace, down to the smallest readable size. */
        font-size: clamp(var(--text-caption), 100cqi / 23, var(--text-small));
        color: var(--color-text);
    }

    .ability-box {
        /* The well over the mostly opaque card base, which dims the foil beneath to a faint glow. */
        background:
            var(--linen) 0 0 / 60px,
            linear-gradient(var(--color-well), var(--color-well)),
            var(--holo-shield-base);
        border-radius: var(--radius-tag);
        padding: var(--space-tight);
        border-left: 3px solid var(--color-accent);
        box-shadow: inset 0 1px 0 var(--color-hairline);
        display: flex;
        flex-direction: column;
        gap: var(--space-hairline);
    }

    .ability-header {
        display: flex;
        align-items: center;
        gap: var(--space-inline);
    }

    .pro-badge {
        font-size: var(--text-caption);
        font-weight: 700;
        padding: 0 var(--space-inline);
        background-color: var(--color-accent);
        color: var(--color-text-inverse);
        border-radius: var(--radius-tag);
        text-transform: uppercase;
    }

    .ability-name {
        font-size: var(--text-small);
        font-weight: 600;
        color: var(--color-text);
    }

    .ability-description {
        font-size: var(--text-caption);
        color: var(--color-text-dim);
        line-height: var(--leading-ui);
        margin: 0;
    }

    .card-footer {
        font-size: var(--text-caption);
        font-weight: 500;
        letter-spacing: 0.05em;
        color: var(--color-text-dim);
        text-align: center;
        padding-top: var(--space-inline);
        border-top: 1px solid var(--color-hairline);
    }
</style>
