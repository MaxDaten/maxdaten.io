<script lang="ts">
    import Button from '#lib/components/atoms/Button.svelte';
    import CalendarIcon from '#lib/icons/calendar.svelte';
    import { getContext } from 'svelte';
    import { t, type Locale } from '#lib/i18n/index.js';
    import { BOOKING_URL } from '#lib/utils/booking.js';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());
</script>

<section id="closing">
    <h2>{t(locale, 'closing.title')}</h2>
    <Button href={BOOKING_URL}>
        {#snippet icon()}
            <CalendarIcon />
        {/snippet}
        {t(locale, 'hero.ctaBook')}
    </Button>
</section>

<style>
    #closing {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-block) var(--space-section);
        padding: var(--space-page) 0;

        h2 {
            margin: 0;
            font-size: var(--text-section);
            font-weight: 700;
            text-wrap: balance;

            @media (max-width: 767px) {
                font-size: var(--text-section-compact);
            }
        }
    }
</style>
