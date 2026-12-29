<script lang="ts">
    import { page } from '$app/state';
    import Logo from '#lib/components/atoms/Logo.svelte';
    import RssLink from '#lib/components/atoms/RssLink.svelte';
    import LanguageSwitcher from '#lib/components/molecules/LanguageSwitcher.svelte';
    import { getContext } from 'svelte';
    import { homeHref, siteHref, t, type Locale } from '#lib/i18n/index.js';

    interface Props {
        showBackground?: boolean;
    }

    let { showBackground = false }: Props = $props();

    const getLocale: () => Locale = getContext('locale');
    let locale = $derived(getLocale());

    function isActive(href: string): boolean {
        const pathname = page.url.pathname;
        // Exact match for the section root
        if (pathname === href) return true;
        // Section match for nested routes (e.g., /blog/my-post matches /blog)
        if (pathname.startsWith(href + '/')) return true;
        return false;
    }
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- siteHref() gives each page's final URL, which may be on the other domain -->
<header class:has-background={showBackground}>
    <nav class="container">
        <a
            class="logo"
            href={homeHref(locale, page.url.origin)}
            aria-label="maxdaten.io"
        >
            <Logo />
        </a>
        <div class="links">
            <a
                href={siteHref('/blog', page.url.origin)}
                class:active={isActive('/blog')}
                aria-current={isActive('/blog') ? 'page' : undefined}
                >{t(locale, 'nav.blog')}</a
            >
            <a
                href={siteHref('/gems', page.url.origin)}
                class:active={isActive('/gems')}
                aria-current={isActive('/gems') ? 'page' : undefined}
                >{t(locale, 'nav.gems')}</a
            >
            <LanguageSwitcher />
            <span class="rss"><RssLink /></span>
        </div>
    </nav>
</header>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
    header {
        position: relative;
        padding: var(--space-block) 0;
        border-bottom: 1px solid var(--color-bar-start);

        &.has-background {
            background: linear-gradient(
                60deg,
                var(--color-bar-start) 0%,
                var(--color-bar-end) 100%
            );
        }

        .container {
            display: flex;
            /* The links stand on the same line as the letters of the logo. */
            align-items: baseline;
            gap: var(--space-group);
        }

        .logo {
            flex: none;
            padding-block: var(--space-inline);
        }

        .links {
            flex: 1;
            display: flex;
            align-items: baseline;
            justify-content: flex-end;
            gap: var(--space-group);

            a {
                position: relative;
                padding: var(--space-inline) 0;
                color: var(--color-text);
                text-decoration: none;

                /* Active state: orange underline */
                &.active {
                    color: var(--color-accent);

                    &::after {
                        content: '';
                        position: absolute;
                        left: 0;
                        right: 0;
                        bottom: calc(-1 * var(--space-hairline));
                        height: 2px;
                        background: var(--color-accent);
                    }
                }

                /* Hover only on non-active links */
                &:not(.active):hover {
                    color: var(--color-accent);
                    filter: drop-shadow(0px 0px 3px var(--color-accent));
                }
            }
        }

        .rss {
            display: flex;
            align-self: center;
        }

        @media (max-width: 767px) {
            padding: var(--space-stack) 0;

            .container {
                gap: var(--space-stack);
            }

            /* Too narrow for every link at 320px; the footer carries the same feed link */
            .rss {
                display: none;
            }

            .links {
                gap: var(--space-inline);

                a {
                    min-height: 44px;
                    display: flex;
                    align-items: center;
                }
            }
        }

        /* The logo gets smaller here too, so the language switcher stays on screen. */
        @media (max-width: 359px) {
            .container {
                gap: var(--space-inline);
            }
        }
    }
</style>
