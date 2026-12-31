---
version: 1
slug: 'src-routes-glossary-page-svelte'
primary_target: 'src/routes/glossary/+page.svelte'
related_targets: []
---

# Glossary page

Mode: Read. Readers arrive from a term in a post or look up one word; they want the meaning in
seconds and may follow a link to a neighbouring term. Content comes from Sanity (`allTermsQuery`);
anchors `/glossary#slug` must keep working. No invented copy.

## Direction contract

THESIS: a ledger. One row per term, one column per question: which word, what it means, what it
belongs with. Refuses the centred article stack.

OWN-WORLD: Midnight Console ground, Forge Border rules between letters, white hairlines between
rows, large Forge Orange Space Grotesk letters in the margin. No cards, no panels.

STORY: the reader finds the letter, then the word, reads one or two sentences, and sees what it is
not and what it is related to.

FIRST VIEWPORT: left-aligned H1 "Glossary" and its sentence, a row of letters to jump by, then the
first rows. Letter, term, definition and links in four columns; the primary action is reading or
jumping.

FORM: ledger / dictionary columns, second on the ordered list, chosen by the user from three
rendered prototypes. Seed 8fb9a5cc.

Signature: the letter stays in view while its rows pass. The row a link lands on lights up, then
rests with an orange rule and name.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the
verdict, DESIGN.md, and every shipping raster carrying its provenance
