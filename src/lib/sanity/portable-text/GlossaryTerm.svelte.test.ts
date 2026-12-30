import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { PortableText } from '@portabletext/svelte';
import GlossaryTerm from './GlossaryTerm.svelte';

const fieldExpert = {
    _type: 'term',
    slug: { current: 'field-expert' },
    term: 'field expert',
    definition: 'Someone who does the work every day.',
};

const renderSentence = (reference: typeof fieldExpert | null) =>
    render(PortableText, {
        components: { marks: { glossaryTerm: GlossaryTerm } },
        value: [
            {
                _type: 'block',
                _key: 'b',
                style: 'normal',
                markDefs: [{ _type: 'glossaryTerm', _key: 't', reference }],
                children: [
                    { _type: 'span', _key: '1', text: 'Ask the ', marks: [] },
                    {
                        _type: 'span',
                        _key: '2',
                        text: 'field experts',
                        marks: ['t'],
                    },
                    { _type: 'span', _key: '3', text: ' first.', marks: [] },
                ],
            },
        ],
    });

describe('GlossaryTerm', () => {
    test('shows the definition on click and links to the glossary', async () => {
        const screen = await renderSentence(fieldExpert);
        const definition = screen.getByText(fieldExpert.definition);
        await expect.element(definition).not.toBeVisible();

        const term = screen.getByRole('link', { name: 'field experts' });
        await expect.element(term).toHaveAttribute('aria-expanded', 'false');
        await term.click();

        await expect.element(definition).toBeVisible();
        await expect
            .element(screen.getByRole('dialog', { name: 'field expert' }))
            .toBeVisible();
        await expect
            .element(screen.getByRole('link', { name: 'More in the glossary' }))
            .toHaveAttribute('href', '/glossary#field-expert');
        await expect.element(term).toHaveAttribute('aria-expanded', 'true');

        await term.click();
        await expect.element(definition).not.toBeVisible();
        await term.click();
        await expect.element(definition).toBeVisible();
    });

    test('leaves the text plain while the term is unpublished', async () => {
        const screen = await renderSentence(null);

        await expect
            .element(screen.getByText('Ask the field experts first.'))
            .toBeVisible();
        expect(screen.getByRole('link').elements()).toHaveLength(0);
    });
});
