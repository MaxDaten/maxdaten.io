<script lang="ts">
    import { page } from '$app/state';
    import Button from '#lib/components/atoms/Button.svelte';
    import Logo from '#lib/components/atoms/Logo.svelte';
    import LanguageSwitcher from '#lib/components/molecules/LanguageSwitcher.svelte';
    import CalendarIcon from '#lib/icons/calendar.svelte';
    import MenuIcon from '#lib/icons/menu.svelte';
    import { getContext, onMount } from 'svelte';
    import { homeHref, siteHref, t, type Locale } from '#lib/i18n/index.js';
    import { BOOKING_URL } from '#lib/utils/booking.js';

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());

    let home = $derived(homeHref(locale, page.url.origin));

    /** The home page section in view, if the navigation links to it. */
    let section = $state('');

    function updateSection() {
        const line = window.innerHeight * 0.4;
        section =
            ['services', 'results'].find((id) => {
                const box = document
                    .getElementById(id)
                    ?.getBoundingClientRect();
                return box && box.top <= line && box.bottom > line;
            }) ?? '';
    }

    function isActive(href: string): boolean {
        const pathname = page.url.pathname;
        // Exact match for the section root
        if (pathname === href) return true;
        // Section match for nested routes (e.g., /blog/my-post matches /blog)
        if (pathname.startsWith(href + '/')) return true;
        return false;
    }

    let menu: HTMLElement;

    /** Links to a place on the same page would leave the menu open. */
    function closeMenu() {
        if (menu.matches(':popover-open')) menu.hidePopover();
    }

    // The menu and its links work before this script runs, but a jump then leaves the menu open.
    onMount(() => {
        updateSection();
        if (window.location.hash) closeMenu();
    });
</script>

<svelte:window
    onscroll={() => {
        updateSection();
        closeMenu();
    }}
    onresize={() => {
        updateSection();
        // The links are back in the bar.
        if (window.innerWidth > 900) closeMenu();
    }}
/>

<!-- eslint-disable svelte/no-navigation-without-resolve -- siteHref() gives each page's final URL, which may be on the other domain -->
<header>
    <nav>
        <a class="logo" href={home} aria-label="maxdaten.io">
            <Logo />
        </a>
        <!-- In the bar where there is room, a menu everywhere else. A native popover: it closes on
             Escape and on a tap outside, and opens without JavaScript. -->
        <div id="site-menu" class="links" popover bind:this={menu}>
            <a
                href="{home}#services"
                class:active={section === 'services'}
                aria-current={section === 'services' ? 'location' : undefined}
                onclick={closeMenu}>{t(locale, 'nav.services')}</a
            >
            <a
                href="{home}#results"
                class:active={section === 'results'}
                aria-current={section === 'results' ? 'location' : undefined}
                onclick={closeMenu}>{t(locale, 'nav.work')}</a
            >
            <a
                href={siteHref('/blog', page.url.origin)}
                class:active={isActive('/blog')}
                aria-current={isActive('/blog') ? 'page' : undefined}
                onclick={closeMenu}>{t(locale, 'nav.blog')}</a
            >
            <a
                href={siteHref('/gems', page.url.origin)}
                class:active={isActive('/gems')}
                aria-current={isActive('/gems') ? 'page' : undefined}
                onclick={closeMenu}>{t(locale, 'nav.gems')}</a
            >
            <LanguageSwitcher />
        </div>
        <div class="book">
            <Button href={BOOKING_URL}>
                {#snippet icon()}
                    <CalendarIcon />
                {/snippet}
                <span class="label">{t(locale, 'hero.ctaBook')}</span>
            </Button>
        </div>
        <button
            class="toggle"
            type="button"
            popovertarget="site-menu"
            aria-label={t(locale, 'nav.menu')}
        >
            <MenuIcon />
        </button>
    </nav>
</header>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
    header {
        position: sticky;
        top: var(--space-header-top);
        z-index: 10;
        margin-top: var(--space-header-top);
        padding: 0 var(--space-inline);
    }

    /* The bar reaches past the text column, so the logo stands exactly on its edge. */
    nav {
        display: flex;
        /* Links and button stand on one line. */
        align-items: baseline;
        gap: var(--space-block);
        height: var(--size-header);
        box-sizing: border-box;
        margin: 0 auto;
        /* The controls sit in the middle; the border takes the last pixel. */
        padding: calc((var(--size-header) - var(--size-tap-target)) / 2 - 1px)
            var(--space-inline) 0 calc(var(--space-block) - 1px);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-full);
        background: var(--color-surface);

        @supports (backdrop-filter: blur(1px)) or
            (-webkit-backdrop-filter: blur(1px)) {
            background: var(--color-glass);
            -webkit-backdrop-filter: blur(calc(16rem / 18)) saturate(1.3);
            backdrop-filter: blur(calc(16rem / 18)) saturate(1.3);
        }

        @media (prefers-reduced-transparency: reduce) {
            background: var(--color-surface);
        }

        @media (min-width: 1201px) {
            max-width: 1080px;
            padding-left: calc(var(--space-group) - 1px);
        }
    }

    .logo {
        /* Centred by its own height, not on the baseline of the links: its letters are so much larger
           that it would sit too high in the bar. */
        align-self: flex-start;
        flex: none;
        display: flex;
        align-items: center;
        height: var(--size-tap-target);
    }

    .links {
        display: flex;
        align-items: baseline;
        gap: var(--space-block);
        margin-left: auto;

        /* A popover brings its own box; in the bar it is just a row. */
        position: static;
        width: auto;
        height: auto;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        overflow: visible;

        :global(a) {
            display: inline-flex;
            align-items: center;
            min-height: var(--size-tap-target);
            color: var(--color-text);
            font-size: var(--text-ui);
            text-decoration: none;

            &:global(.active) {
                color: var(--color-accent-text);
            }

            &:hover {
                color: var(--color-accent);
                filter: drop-shadow(0px 0px 3px var(--color-accent));
            }
        }
    }

    .book {
        flex: none;

        :global(.button) {
            min-height: var(--size-tap-target);
            padding-block: 0;
            white-space: nowrap;
        }

        :global(.icon) {
            display: none;
        }
    }

    .toggle {
        display: none;
        flex: none;
        /* No text, so no baseline to stand on. */
        align-self: flex-start;
        align-items: center;
        justify-content: center;
        width: var(--size-tap-target);
        height: var(--size-tap-target);
        padding: 0;
        border: 0;
        border-radius: var(--radius-full);
        background: none;
        color: var(--color-text);
        cursor: pointer;

        &:hover {
            color: var(--color-accent);
        }
    }

    @media (max-width: 900px) {
        nav {
            gap: var(--space-hairline);
            padding-left: calc(var(--space-stack) - 1px);
        }

        .book {
            margin-left: auto;
        }

        .toggle {
            display: flex;
        }

        .links {
            display: none;

            &:popover-open {
                display: flex;
            }

            /* Hangs below the bar, on its right edge. */
            position: fixed;
            inset: var(--space-header-clear) var(--space-inline) auto auto;
            margin: 0;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            min-width: 220px;
            padding: var(--space-inline) var(--space-block);
            border: 1px solid var(--color-border);
            border-radius: var(--radius-button);
            background: var(--color-surface-elevated);
        }
    }

    /* No room for the words next to the logo; the icon keeps the button, and screen readers still
       read the words. The German ones are longer. */
    @media (max-width: 399px) {
        .book:lang(de) {
            align-self: flex-start;

            :global(.icon) {
                display: block;
            }
            .label {
                font-size: 0;
            }
        }
    }
    @media (max-width: 359px) {
        .book {
            align-self: flex-start;

            :global(.icon) {
                display: block;
            }
            .label {
                font-size: 0;
            }
        }
    }
</style>
