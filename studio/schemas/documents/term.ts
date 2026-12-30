import { defineType, defineField, defineArrayMember } from 'sanity';
import { BookAIcon } from 'lucide-react';
import {
    externalLinkAnnotation,
    internalLinkAnnotation,
} from '../fields/annotations';
import { isUniqueAcrossAllDocuments } from '../fields/slug';

// Weak, so two new terms that name each other can be published one after the other.
const otherTerms = (name: string, title: string) =>
    defineField({
        name,
        title,
        type: 'array',
        of: [
            defineArrayMember({
                type: 'reference',
                to: [{ type: 'term' }],
                weak: true,
            }),
        ],
        validation: (rule) => rule.unique(),
    });

/**
 * Glossary term. All terms are listed on /glossary; posts mark a term with the "Glossary Term"
 * annotation, which shows the definition in place.
 */
export const termType = defineType({
    name: 'term',
    title: 'Glossary Term',
    type: 'document',
    icon: BookAIcon,
    fields: [
        defineField({
            name: 'term',
            title: 'Term',
            type: 'string',
            description: 'Singular, as in a sentence (e.g., "field expert")',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            description:
                'Anchor on the glossary page (/glossary#field-expert). Changing it breaks links.',
            options: {
                source: 'term',
                isUnique: isUniqueAcrossAllDocuments,
            },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'definition',
            title: 'Definition',
            type: 'text',
            rows: 3,
            description:
                'One or two sentences that stand on their own; shown inside posts (max 300 chars)',
            validation: (rule) => rule.required().max(300),
        }),
        defineField({
            name: 'explanation',
            title: 'Explanation',
            type: 'array',
            description: 'Optional, shown on the glossary page only',
            of: [
                defineArrayMember({
                    type: 'block',
                    styles: [{ title: 'Normal', value: 'normal' }],
                    marks: {
                        decorators: [
                            { title: 'Bold', value: 'strong' },
                            { title: 'Italic', value: 'em' },
                        ],
                        annotations: [
                            externalLinkAnnotation,
                            internalLinkAnnotation,
                        ],
                    },
                }),
            ],
        }),
        otherTerms('notToConfuseWith', 'Not to be confused with'),
        otherTerms('related', 'Related Terms'),
        defineField({
            name: 'source',
            title: 'Source',
            type: 'object',
            description: 'Where the term comes from, if it is not your own',
            fields: [
                defineField({
                    name: 'title',
                    title: 'Title',
                    type: 'string',
                    validation: (rule) => rule.required(),
                }),
                defineField({
                    name: 'url',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                        rule.uri({ scheme: ['http', 'https'] }),
                }),
            ],
        }),
    ],
    preview: {
        select: { title: 'term', subtitle: 'definition' },
    },
    orderings: [
        {
            title: 'Term, A–Z',
            name: 'termAsc',
            by: [{ field: 'term', direction: 'asc' }],
        },
    ],
});
