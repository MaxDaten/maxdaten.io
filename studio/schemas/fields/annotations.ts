import { defineArrayMember } from 'sanity';

/** Link marks for Portable Text blocks. Used by: post, term schemas */
export const externalLinkAnnotation = defineArrayMember({
    name: 'link',
    type: 'object',
    title: 'External Link',
    fields: [
        {
            name: 'href',
            type: 'url',
            title: 'URL',
            validation: (rule) =>
                rule.uri({ scheme: ['http', 'https', 'mailto'] }),
        },
    ],
});

export const internalLinkAnnotation = defineArrayMember({
    name: 'internalLink',
    type: 'object',
    title: 'Internal Link',
    fields: [
        {
            name: 'reference',
            type: 'reference',
            to: [{ type: 'post' }, { type: 'gem' }],
        },
    ],
});
