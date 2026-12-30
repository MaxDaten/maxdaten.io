/** The target of an internalLink or glossaryTerm mark, as the post query dereferences it. */
export type InternalLinkReference = {
    _type: string;
    slug?: { current?: string };
};

/**
 * Site path of an internal link: a post's own page, or the entry of a gem on /gems or a term on
 * /glossary (neither has a page of its own). Undefined when the reference is missing or unpublished.
 */
export function internalLinkPath(
    reference: InternalLinkReference | undefined
): string | undefined {
    const slug = reference?.slug?.current;
    if (!slug) return undefined;
    if (reference._type === 'gem') return `/gems#${slug}`;
    if (reference._type === 'term') return `/glossary#${slug}`;
    return `/${slug}`;
}
