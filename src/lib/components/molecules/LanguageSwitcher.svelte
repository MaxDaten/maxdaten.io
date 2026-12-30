<script lang="ts">
    import { getContext } from 'svelte';
    import { page } from '$app/state';
    import { homeHref, type Locale } from '#lib/i18n/index.js';

    const getLocale: () => Locale = getContext('locale');

    // Offers the language the page is not in, and leads to the home page: only that is translated.
    let other: Locale = $derived(getLocale() === 'de' ? 'en' : 'de');
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve — external domain links -->
<a
    class="language-switcher"
    href={homeHref(other, page.url.origin)}
    hreflang={other}
    lang={other}
    aria-label={other === 'de' ? 'Deutsch' : 'English'}
    >{other === 'de' ? 'DE' : 'EN'}</a
>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
    .language-switcher {
        display: inline-flex;
        align-items: center;
        min-width: var(--space-block);
        min-height: var(--size-tap-target);
        font-family: var(--font--mono), monospace;
        text-decoration: none;
    }
</style>
