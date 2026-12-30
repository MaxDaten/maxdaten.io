import { type Page, expect, test } from '@playwright/test';

/**
 * body { overflow-x: hidden } hides anything wider than the viewport instead of letting the page
 * scroll, so overflow shows up as controls that silently vanish. Check them directly.
 */
async function offscreenControls(page: import('@playwright/test').Page) {
    return page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        return [...document.querySelectorAll('a, button')]
            .filter((el) => {
                const style = getComputedStyle(el);
                if (style.visibility === 'hidden' || style.display === 'none')
                    return false;
                if (el.getAttribute('tabindex') === '-1') return false;
                const box = el.getBoundingClientRect();
                if (box.width === 0 || box.height === 0) return false;
                return box.left < -1 || box.right > width + 1;
            })
            .map(
                (el) =>
                    `${el.tagName} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim()}"`
            );
    });
}

test.describe('touch targets on phones', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

    const sizes = (page: import('@playwright/test').Page, selector: string) =>
        page.$$eval(selector, (els) =>
            els.map((el) => {
                const box = el.getBoundingClientRect();
                return {
                    name: (
                        el.getAttribute('aria-label') ??
                        el.getAttribute('title') ??
                        el.textContent ??
                        ''
                    ).trim(),
                    width: Math.round(box.width),
                    height: Math.round(box.height),
                };
            })
        );

    test('footer icon links are at least 44x44px', async ({ page }) => {
        await page.goto('/en');
        const icons = await sizes(page, 'footer .socials a');
        expect(icons.length).toBeGreaterThan(0);
        for (const icon of icons) {
            expect(icon.width, icon.name).toBeGreaterThanOrEqual(44);
            expect(icon.height, icon.name).toBeGreaterThanOrEqual(44);
        }
    });

    test('header, menu and legal links are at least 44px tall', async ({
        page,
    }) => {
        await page.goto('/en');
        await page.getByRole('button', { name: 'Menu' }).click();
        const links = await sizes(
            page,
            'header .button, header .toggle, #site-menu a, footer .legal a'
        );
        expect(links.length).toBe(10);
        for (const link of links) {
            expect(link.height, link.name).toBeGreaterThanOrEqual(44);
            expect(link.width, link.name).toBeGreaterThanOrEqual(24);
        }
    });
});

for (const width of [920, 1000, 1100, 1280]) {
    test.describe(`two-column hero at ${width}px`, () => {
        test.use({ viewport: { width, height: 900 } });

        test('shares the row between headline and card', async ({ page }) => {
            await page.goto('/en');
            const box = async (selector: string) =>
                (await page.locator(selector).first().boundingBox())!;
            const grid = await box('.hero-grid');
            const content = await box('.hero-grid .content');
            const column = await box('.card-column');
            const card = await box('.holo-card');

            expect(content.width).toBeGreaterThanOrEqual(grid.width * 0.4);
            expect(card.x).toBeGreaterThanOrEqual(column.x - 1);
            expect(card.x + card.width).toBeLessThanOrEqual(
                column.x + column.width + 1
            );
        });
    });
}

for (const path of ['/', '/en']) {
    test.describe(`hero on a phone (${path})`, () => {
        test.use({ viewport: { width: 390, height: 664 } });

        test('shows headline and call to action before scrolling', async ({
            page,
        }) => {
            await page.goto(path);
            await expect(page.locator('.headline')).toBeInViewport({
                ratio: 1,
            });
            await expect(page.locator('.ctas a').first()).toBeInViewport({
                ratio: 1,
            });
        });

        test('keeps each headline sentence on one line', async ({ page }) => {
            await page.goto(path);
            const lines = await page.locator('.headline').evaluate((el) => {
                const { height } = el.getBoundingClientRect();
                return Math.round(
                    height / parseFloat(getComputedStyle(el).lineHeight)
                );
            });
            expect(lines).toBe(2);
        });
    });
}

test.describe('services drawing', () => {
    test.use({ viewport: { width: 1280, height: 900 } });

    // Scrolls until the drawing's top edge is `top` pixels below the viewport's.
    const scrollDrawingTo = (page: Page, top: number) =>
        page.evaluate((top) => {
            const now = document
                .querySelector('#services .drawing')!
                .getBoundingClientRect().top;
            scrollBy({ top: now - top, behavior: 'instant' });
        }, top);

    // The height of the window's face, and where the layers below sit relative to the first.
    const drawing = (page: Page) =>
        page.evaluate(() => {
            const box = (selector: string) =>
                document
                    .querySelector(`#services .layer${selector}`)
                    ?.getBoundingClientRect();
            const first = box('.product polygon.base')!.top;
            return {
                window: Math.round(box('.product .part.top')!.height),
                layers: ['delivery', 'platform'].flatMap((layer) => {
                    const slab = box(`.${layer} polygon.base`);
                    return slab ? [Math.round(slab.top - first)] : [];
                }),
            };
        });

    const flat = { window: 242, layers: [] };
    const open = { window: 124, layers: [192, 384] };

    test('turns the window into a stack on scroll and back', async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto('/');
        await scrollDrawingTo(page, 610);
        await expect.poll(() => drawing(page)).toEqual(flat);
        await scrollDrawingTo(page, 100);
        await expect.poll(() => drawing(page)).toEqual(open);
        await scrollDrawingTo(page, 610);
        await expect.poll(() => drawing(page)).toEqual(flat);
    });

    test('shows the plain window until the visitor scrolls', async ({
        page,
    }) => {
        // So tall that the section is in view from the start.
        await page.setViewportSize({ width: 1280, height: 2000 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto('/');
        await expect.poll(() => drawing(page)).toEqual(flat);
    });

    test('outlines the layer of the service pointed at, without moving it', async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto('/');
        await scrollDrawingTo(page, 100);
        await expect.poll(() => drawing(page)).toEqual(open);
        await page.locator('.callouts li').nth(1).hover();
        const edge = (layer: string) =>
            page.locator(`#services .layer.${layer} polygon.base.top`);
        await expect(edge('delivery')).toHaveCSS('stroke', 'rgb(255, 128, 0)');
        await expect(edge('platform')).not.toHaveCSS(
            'stroke',
            'rgb(255, 128, 0)'
        );
        expect(await drawing(page)).toEqual(open);

        const light = (layer: string) =>
            page.locator(`#services .layer.${layer} .light`).first();
        await expect(light('delivery')).toHaveCSS('opacity', '1');
        await expect(light('platform')).toHaveCSS('opacity', '0');
        // Halfway through its lap it is halfway around, not waiting at the start.
        const halfway = await light('delivery').evaluate((path) => {
            const [lap] = path
                .getAnimations()
                .filter((animation) => animation instanceof CSSAnimation);
            lap.pause();
            lap.currentTime =
                Number(lap.effect!.getComputedTiming().duration) / 2;
            return parseFloat(getComputedStyle(path).strokeDashoffset);
        });
        expect(halfway).toBeCloseTo(30 - 50);

        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect(light('delivery')).toHaveCSS('opacity', '0');
    });

    test('keeps the stack open under reduced motion', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        await scrollDrawingTo(page, 610);
        await expect.poll(() => drawing(page)).toEqual(open);
    });

    test('wires a service to its layer once the two are level', async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto('/');
        // How far each leader reaches from its wire towards the drawing, and how far it would have
        // to reach for the side of its slab.
        const leaders = () =>
            page.$$eval('#services .leader', (paths) =>
                paths.map((path, index) => {
                    const box = path.getBoundingClientRect();
                    const wire = document
                        .querySelectorAll('.wire')
                        [index].getBoundingClientRect();
                    const slab = document
                        .querySelectorAll('#services .product polygon.base')[1]
                        .getBoundingClientRect();
                    const level = Math.abs(
                        box.top + box.height / 2 - wire.top - wire.height / 2
                    );
                    return {
                        straight: level <= 1 && box.height <= 2,
                        joined: Math.abs(box.right - wire.left) <= 1,
                        short: Math.abs(Math.round(box.left - slab.right)),
                    };
                })
            );
        const wired = { straight: true, joined: true, short: 0 };
        const waiting = { straight: true, joined: true, short: 67 };

        await scrollDrawingTo(page, 610);
        await expect.poll(leaders).toEqual([wired, waiting, waiting]);
        const delivery = page.locator('#services .layer.delivery');
        await scrollDrawingTo(page, 100);
        // The rim lights up for one lap as they meet, then rests.
        await expect(delivery).toHaveClass(/landing/);
        await expect.poll(leaders).toEqual([wired, wired, wired]);
        await expect(delivery).not.toHaveClass(/landing/);
    });
});

for (const width of [320, 344, 360, 390, 1280]) {
    test(`logo is centred and links share a baseline at ${width}px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/en');
        await page.evaluate(() => document.fonts.ready);
        const { offset, links } = await page.evaluate(() => {
            const bar = document
                .querySelector('header nav')!
                .getBoundingClientRect();
            // Half the height of the logo's small letters, in its own units.
            const letters = new DOMPoint(0, -247).matrixTransform(
                document
                    .querySelector<SVGSVGElement>('header svg.logo')!
                    .getScreenCTM()!
            ).y;
            const baseline = (link: Element) => {
                // An empty inline block rests on the baseline of the text it follows.
                const probe = document.createElement('span');
                probe.style.display = 'inline-block';
                const text = document.createElement('span');
                text.append(...link.childNodes, probe);
                link.append(text);
                return probe.getBoundingClientRect().bottom;
            };
            return {
                offset: letters - (bar.top + bar.height / 2),
                // The menu is closed on phones, and the narrowest button is an icon.
                links: [
                    ...document.querySelectorAll(
                        'header .links a, header .button .label'
                    ),
                ]
                    .filter(
                        (link) =>
                            link.checkVisibility() &&
                            getComputedStyle(link).fontSize !== '0px'
                    )
                    .map(baseline),
            };
        });
        expect(links).toHaveLength(width > 900 ? 6 : width < 360 ? 0 : 1);
        for (const link of links)
            expect(Math.abs(link - links[0])).toBeLessThan(1);
        // Those of the links hang 1.4px below the middle, because of their capitals.
        expect(offset).toBeGreaterThanOrEqual(0);
        expect(offset).toBeLessThan(1.4);
        expect(await offscreenControls(page)).toEqual([]);
    });
}

for (const width of [320, 390, 768, 920, 1280]) {
    test(`the card is 5:7 and shows the whole portrait at ${width}px`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/en');
        // offset sizes throughout, because the card may be tilted
        const card = await page
            .locator('.holo-card')
            .evaluate(
                (el) =>
                    (el as HTMLElement).offsetWidth /
                    (el as HTMLElement).offsetHeight
            );
        expect(card).toBeCloseTo(5 / 7, 2);

        const images = page.locator('.avatar-container img');
        await expect(images).toHaveCount(2);
        for (const image of await images.all()) {
            await expect(image).toHaveJSProperty('complete', true);
            const { frame, box, picture } = await image.evaluate((el) => {
                const img = el as HTMLImageElement;
                return {
                    frame: img.closest<HTMLElement>('.avatar-container')!
                        .offsetHeight,
                    box: img.offsetHeight,
                    picture:
                        (img.offsetWidth * img.naturalHeight) /
                        img.naturalWidth,
                };
            });
            expect(box).toBe(frame);
            // Flatter than its frame, the picture is cut at the sides only.
            expect(picture).toBeLessThanOrEqual(frame);
        }
    });
}

test.describe('floating header', () => {
    test('stays in view, stops jumps below itself and marks the section', async ({
        page,
    }) => {
        await page.goto('/en');
        const header = page.locator('header nav');
        const services = header.getByRole('link', { name: 'Services' });
        const work = header.getByRole('link', { name: 'Work' });

        for (const [link, id, other] of [
            [services, '#services', work],
            [work, '#results', services],
        ] as const) {
            await link.click();
            await expect(link).toHaveAttribute('aria-current', 'location');
            await expect(other).not.toHaveAttribute('aria-current', /./);
            await expect(header).toBeInViewport({ ratio: 1 });
            const bar = (await header.boundingBox())!;
            await expect
                .poll(async () => (await page.locator(id).boundingBox())!.y)
                .toBeLessThan(bar.y + bar.height + 40);
            expect(
                (await page.locator(id).boundingBox())!.y
            ).toBeGreaterThanOrEqual(bar.y + bar.height);
        }
    });

    test('its section links lead home from other pages', async ({ page }) => {
        await page.goto('/blog');
        await page
            .locator('header')
            .getByRole('link', { name: 'Services' })
            .click();
        await expect(page).toHaveURL(/\/en#services$/);
        await expect(
            page.getByRole('heading', { level: 2, name: 'What I do' })
        ).toBeInViewport();
    });

    for (const [path, menu, first] of [
        ['/', 'Menü', 'Leistungen'],
        ['/en', 'Menu', 'Services'],
    ]) {
        test(`opens and closes its menu on a phone (${path})`, async ({
            page,
        }) => {
            await page.setViewportSize({ width: 390, height: 844 });
            await page.goto(path);
            const toggle = page.getByRole('button', { name: menu });
            const link = page
                .locator('#site-menu')
                .getByRole('link', { name: first });
            await expect(link).toBeHidden();

            await toggle.click();
            await expect(link).toBeVisible();
            expect(await offscreenControls(page)).toEqual([]);
            await page.keyboard.press('Escape');
            await expect(link).toBeHidden();

            await toggle.click();
            await link.click();
            await expect(link).toBeHidden();
            await expect(page).toHaveURL(/#services$/);
        });
    }
});

test('text scales with the browser default font size', async ({ page }) => {
    // A reader who raises the default font size from 16px to 20px expects 25% larger text.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 20 } });
    await page.goto('/en');
    const rootSize = await page.evaluate(
        () => getComputedStyle(document.documentElement).fontSize
    );
    expect(rootSize).toBe('22.5px');
    // The hero lead is 20px at the default size
    await expect(page.locator('.subheadline')).toHaveCSS('font-size', '25px');
});

for (const width of [320, 360, 375]) {
    test.describe(`no controls clipped at ${width}px`, () => {
        test.use({ viewport: { width, height: 800 } });

        for (const path of ['/', '/en', '/blog', '/gems', '/glossary']) {
            test(path, async ({ page }) => {
                await page.goto(path);
                expect(await offscreenControls(page)).toEqual([]);
            });
        }
    });
}

test.describe('long URLs in post content', () => {
    test.use({ viewport: { width: 320, height: 800 } });

    test('wrap inside list items, paragraphs and callouts', async ({
        page,
    }) => {
        // A post with lists and callouts; the long URL is injected so the check doesn't depend on
        // whatever a post happens to contain today.
        await page.goto('/blog');
        const posts = await page
            .locator('a.blog-post-card')
            .evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
        let post: string | undefined;
        for (const path of posts) {
            await page.goto(path);
            if (
                (await page
                    .locator(
                        '.content aside.callout li, .content aside.callout p'
                    )
                    .count()) > 0 &&
                (await page.locator('.content li').count()) > 0
            ) {
                post = path;
                break;
            }
        }
        expect(post, 'a post with a callout and a list').toBeDefined();

        const overflowing = await page.evaluate(() => {
            const url = `https://example.com/${'averylongpathsegment'.repeat(10)}end`;
            // Measure the text itself: a block's box keeps its width while its text spills out.
            const range = document.createRange();
            const targets = [
                document.querySelector('.content li'),
                document.querySelector('.content p'),
                document.querySelector('.content aside.callout li') ??
                    document.querySelector('.content aside.callout p'),
            ];
            const width = document.documentElement.clientWidth;
            return targets.flatMap((el) => {
                if (!el) return ['missing target'];
                const text = document.createTextNode(` ${url}`);
                el.append(text);
                range.selectNodeContents(text);
                const box = range.getBoundingClientRect();
                return box.right > width + 1
                    ? [
                          `${el.tagName.toLowerCase()} ends at ${Math.round(box.right)}px`,
                      ]
                    : [];
            });
        });
        expect(overflowing).toEqual([]);
    });
});
