import { expect, test, type Page } from '@playwright/test';

// Structure that answer engines and crawlers rely on to extract and attribute content.

for (const [path, title] of [
    ['/blog', 'All Blog Posts'],
    ['/gems', 'Gems of Precious Friends'],
    ['/glossary', 'Glossary'],
]) {
    test(`${path} has one H1 naming the page`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('h1')).toHaveText([title]);
    });
}

for (const path of ['/', '/en', '/blog']) {
    test(`${path} advertises the RSS feed`, async ({ page }) => {
        await page.goto(path);
        await expect(
            page.locator('link[rel="alternate"][type="application/rss+xml"]')
        ).toHaveAttribute('href', 'https://www.maxdaten.io/rss.xml');
    });
}

test('post headings contain only their own text', async ({ page }) => {
    await page.goto('/2026-01-31-ship-your-toolchain-not-just-infrastructure');
    const headings = await page
        .locator('article h2, article h3')
        .allTextContents();

    expect(headings.length).toBeGreaterThan(0);
    for (const text of headings) {
        expect(text.trim()).not.toMatch(/^#/);
    }
});

const aboutUrl = 'https://www.maxdaten.io/about/jloos';

test('/about/jloos is an indexable author page', async ({ page }) => {
    await page.goto('/about/jloos');

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveCount(1);
    await expect(robots).toHaveAttribute(
        'content',
        'index,follow,max-image-preview:large'
    );
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        aboutUrl
    );
    await expect(page).toHaveTitle('About Jan-Philip Loos | maxdaten.io');
});

test('posts credit the author with a link to the author page', async ({
    page,
}) => {
    await page.goto('/2026-01-31-ship-your-toolchain-not-just-infrastructure');

    await expect(
        page.locator('.meta-line a', { hasText: 'Jan-Philip Loos' })
    ).toHaveAttribute('href', '/about/jloos');
});

test('the author page is in the sitemap and is the ProfilePage', async ({
    page,
    request,
}) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain(`<loc>${aboutUrl}</loc>`);

    const profile = byType(await jsonLd(page, '/about/jloos'), 'ProfilePage');
    expect(profile?.url).toBe(aboutUrl);

    // Other pages are not profile pages.
    expect(byType(await jsonLd(page, '/en'), 'ProfilePage')).toBeUndefined();
});

type Schema = Record<string, unknown> & { '@type'?: string; '@id'?: string };

async function jsonLd(page: Page, path: string): Promise<Schema[]> {
    await page.goto(path);
    const scripts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();
    return scripts.flatMap((s) => {
        const parsed = JSON.parse(s);
        return parsed['@graph'] ?? [parsed];
    });
}

const byType = (graph: Schema[], type: string) =>
    graph.find((s) => s['@type'] === type);

test('JSON-LD names each entity the same in both languages', async ({
    page,
}) => {
    const de = await jsonLd(page, '/');
    const en = await jsonLd(page, '/en');

    for (const type of ['WebSite', 'Organization', 'ProfessionalService']) {
        const [deEntity, enEntity] = [byType(de, type), byType(en, type)];
        expect(deEntity?.name, type).toBe('maxdaten.io');
        expect(deEntity?.name, type).toBe(enEntity?.name);
        expect(deEntity?.url, type).toBe(enEntity?.url);
    }
});

test('JSON-LD Person carries an image, expertise and real profiles', async ({
    page,
}) => {
    const person = byType(await jsonLd(page, '/en'), 'Person');

    expect(person?.image).toMatch(/^https:\/\/www\.maxdaten\.io\//);
    expect(person?.knowsAbout).toEqual(expect.arrayContaining(['Kubernetes']));
    expect(person?.sameAs).toContain('https://github.com/MaxDaten');
    expect(JSON.stringify(person?.sameAs)).not.toContain('signal.me');
});

test('a post has breadcrumbs and a modified date', async ({ page }) => {
    const slug = '2026-01-31-ship-your-toolchain-not-just-infrastructure';
    const graph = await jsonLd(page, `/${slug}`);

    const breadcrumbs = byType(graph, 'BreadcrumbList');
    expect(breadcrumbs?.itemListElement).toEqual([
        expect.objectContaining({
            position: 1,
            item: 'https://www.maxdaten.io/en',
        }),
        expect.objectContaining({
            position: 2,
            item: 'https://www.maxdaten.io/blog',
        }),
        expect.objectContaining({
            position: 3,
            item: `https://www.maxdaten.io/${slug}`,
        }),
    ]);
    const posting = byType(graph, 'BlogPosting');
    expect(posting?.dateModified).toBeTruthy();
    expect(posting?.dateModified).not.toBe(posting?.datePublished);
});

test('/llms.txt summarises the site for answer engines', async ({
    request,
}) => {
    const response = await request.get('/llms.txt');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^text\/plain/);
    const text = await response.text();
    expect(text).toMatch(/^# Jan-Philip Loos\n/);
    expect(text).toContain(
        '(https://www.maxdaten.io/2026-01-31-ship-your-toolchain-not-just-infrastructure)'
    );
});

test('/llms-full.txt carries the full post text', async ({ request }) => {
    const response = await request.get('/llms-full.txt');

    expect(response.status()).toBe(200);
    const text = await response.text();
    expect(text).toContain('# Ship Your Toolchain, Not Just Infrastructure');
    expect(text).toContain('## OpenSSL: Version Drift in the Fields');
});

test('a post shows "Updated" only when an editor set lastModified', async ({
    page,
}) => {
    await page.goto('/2026-01-31-ship-your-toolchain-not-just-infrastructure');

    await expect(page.locator('.updated-label')).toHaveCount(0);
});

const jobTitle = 'Platform & Product Engineer';

test('the hero card and JSON-LD carry the one job title', async ({ page }) => {
    const person = byType(await jsonLd(page, '/en'), 'Person');
    expect(person?.jobTitle).toBe(jobTitle);
    await expect(page.locator('.card-role')).toHaveText(jobTitle);
});

test('JSON-LD Person lists the agreed expertise and bio', async ({ page }) => {
    const en = byType(await jsonLd(page, '/en'), 'Person');
    expect(en?.knowsAbout).toEqual([
        'Platform Engineering',
        'Continuous Delivery',
        'Nix & devenv',
        'Kubernetes',
        'Product Engineering',
        'Developer Experience',
    ]);
    expect(en?.description).toMatch(
        /^Jan-Philip Loos is a platform and product engineer in Hamburg\./
    );

    const de = byType(await jsonLd(page, '/'), 'Person');
    expect(de?.description).toMatch(
        /^Jan-Philip Loos ist Platform & Product Engineer in Hamburg\./
    );
});

test('/about/jloos shows the front-page card next to the bio', async ({
    page,
}) => {
    await page.goto('/about/jloos');

    await expect(page.locator('h1')).toHaveText('Jan-Philip Loos');
    await expect(page.locator('.card-role')).toHaveText(jobTitle);
    await expect(page.getByText('company behind Papego')).toBeVisible();
    await expect(page.getByText('Nix & devenv')).toBeVisible();
    await expect(page.getByText('Bug resistance')).toHaveCount(0);
});

test('the author card and footer use the one contact address', async ({
    page,
}) => {
    await page.goto('/2026-01-31-ship-your-toolchain-not-just-infrastructure');

    for (const scope of ['.author-card', 'footer']) {
        await expect(
            page.locator(`${scope} a[href^="mailto:"]`).first()
        ).toHaveAttribute('href', 'mailto:jloos@maxdaten.com');
    }
});

test('hidden posts stay reachable but out of search', async ({
    page,
    request,
}) => {
    await page.goto('/2025-07-31-continuous-care-no-to-maintenance-processes');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /^noindex,follow/
    );

    await page.goto('/2026-01-31-ship-your-toolchain-not-just-infrastructure');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /^index,follow/
    );

    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).not.toContain('continuous-care-no-to-maintenance');
});

test('/gems has its own title, description and item list', async ({ page }) => {
    await page.goto('/gems');
    await expect(page).toHaveTitle('Gems of Precious Friends | maxdaten.io');
    const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');
    expect(description).toMatch(/friends/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        'Gems of Precious Friends'
    );

    const list = byType(await jsonLd(page, '/gems'), 'ItemList');
    expect(list?.numberOfItems).toBeGreaterThan(0);
});

test('/glossary has its own title, description and term set', async ({
    page,
}) => {
    await page.goto('/glossary');
    await expect(page).toHaveTitle('Glossary | maxdaten.io');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        'Glossary'
    );

    // One DefinedTerm per entry on the page; the entries themselves come from Sanity.
    const set = byType(await jsonLd(page, '/glossary'), 'DefinedTermSet');
    expect(set?.hasDefinedTerm).toHaveLength(
        await page.locator('article.entry').count()
    );
});

test('/glossary links between terms go both ways', async ({ page }) => {
    await page.goto('/glossary');
    const links = await page.locator('article.entry').evaluateAll((entries) =>
        entries.flatMap((entry) =>
            [...entry.querySelectorAll('.reference')].flatMap((line) =>
                [...line.querySelectorAll('a[href^="#"]')].map((a) => ({
                    label: line.textContent!.split(':')[0]!.trim(),
                    from: entry.id,
                    to: a.getAttribute('href')!.slice(1),
                }))
            )
        )
    );
    expect(links.length).toBeGreaterThan(0);

    const key = (label: string, from: string, to: string) =>
        `${label}: ${from} → ${to}`;
    const all = links.map(({ label, from, to }) => key(label, from, to));
    const missing = links
        .map(({ label, from, to }) => key(label, to, from))
        .filter((back) => !all.includes(back));
    expect(missing).toEqual([]);
});

test('a post carries article tags, word count and its author', async ({
    page,
}) => {
    const slug = '2026-01-31-ship-your-toolchain-not-just-infrastructure';
    const graph = await jsonLd(page, `/${slug}`);

    for (const property of [
        'article:published_time',
        'article:modified_time',
    ]) {
        await expect(
            page.locator(`meta[property="${property}"]`)
        ).toHaveAttribute('content', /^\d{4}-\d{2}-\d{2}T/);
    }
    await expect(
        page.locator('meta[property="article:author"]')
    ).toHaveAttribute('content', aboutUrl);

    const posting = byType(graph, 'BlogPosting');
    expect(posting?.wordCount).toBeGreaterThan(500);
    expect(posting?.timeRequired).toMatch(/^PT\d+M$/);
    expect(posting?.author).toEqual({ '@id': 'https://maxdaten.io/#jloos' });
    expect(posting?.image).toMatch(/[?&]w=1200/);
});
