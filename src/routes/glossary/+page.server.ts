import type { MetaTagsProps } from 'svelte-meta-tags';
import type { DefinedTermSet, WithContext } from 'schema-dts';
import type { PortableTextBlock } from '@portabletext/types';
import { client } from '#lib/sanity/client.js';
import { allTermsQuery } from '#lib/sanity/queries.js';
import { canonicalUrl } from '#lib/i18n/index.js';
import { createBreadcrumbSchema } from '#lib/data/meta.js';

const title = 'Glossary';
const description =
    'Short definitions of the terms Jan-Philip Loos uses in posts on product engineering, platforms and delivery.';

type TermLink = { term: string; slug: string };

export type GlossaryEntry = TermLink & {
    _id: string;
    definition: string;
    explanation: PortableTextBlock[] | null;
    notToConfuseWith: TermLink[];
    related: TermLink[];
    usedIn: { title: string; slug: string }[];
    source: { title: string; url?: string | null } | null;
};

export async function load() {
    const terms: GlossaryEntry[] = await client.fetch(allTermsQuery);

    const pageMetaTags = Object.freeze({
        title,
        description,
        openGraph: { title, description },
        twitter: { title, description },
    }) satisfies MetaTagsProps;

    return {
        terms,
        pageMetaTags,
        pageSchema: [
            termSetSchema(terms),
            createBreadcrumbSchema([
                ['Home', canonicalUrl('/en')],
                ['Glossary', canonicalUrl('/glossary')],
            ]),
        ],
    };
}

function termSetSchema(terms: GlossaryEntry[]): WithContext<DefinedTermSet> {
    const url = canonicalUrl('/glossary');
    return {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        '@id': url,
        name: title,
        description,
        url,
        hasDefinedTerm: terms.map((term) => ({
            '@type': 'DefinedTerm',
            name: term.term,
            description: term.definition,
            url: `${url}#${term.slug}`,
            inDefinedTermSet: { '@id': url },
        })),
    };
}
