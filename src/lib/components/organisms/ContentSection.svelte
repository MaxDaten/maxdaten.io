<script lang="ts">
    interface Props {
        id?: string | undefined;
        title?: string | undefined;
        /** h1 when the section title is the page title. */
        headingLevel?: 'h1' | 'h2';
        description?: string | undefined;
        /** top: centred above the content; start: a left-aligned heading row, the button at its end. */
        align?: 'top' | 'start';
        button?: import('svelte').Snippet;
        children?: import('svelte').Snippet;
    }

    let {
        id = undefined,
        title = undefined,
        headingLevel = 'h2',
        description = undefined,
        align = 'top',
        button,
        children,
    }: Props = $props();
</script>

<section {id} class="content-section {align}">
    <div class="title-area">
        {#if title || description}
            <div class="text">
                {#if title}
                    <svelte:element this={headingLevel}>
                        {title}
                    </svelte:element>
                {/if}
                {#if description}
                    <p>
                        {description}
                    </p>
                {/if}
            </div>
        {/if}
        {#if button}
            <div class="button">
                {@render button?.()}
            </div>
        {/if}
    </div>
    <div class="content-area">
        {@render children?.()}
    </div>
</section>

<style>
    .content-section {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-group);
        padding: var(--space-section) 0;

        .title-area {
            flex: 2;

            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            gap: var(--space-stack);

            .text {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                gap: var(--space-hairline);
            }
        }
        .content-area {
            width: 100%;
            flex: 5;

            display: grid;
            place-items: center;
        }

        &.top {
            flex-direction: column;

            .title-area {
                @media (min-width: 901px) {
                    max-width: 600px;
                }
            }
        }

        &.start {
            flex-direction: column;
            align-items: stretch;
            padding: var(--space-major) 0;

            .title-area {
                flex-direction: row;
                align-items: baseline;
                justify-content: space-between;
                text-align: start;
            }

            h2 {
                margin: 0;
                font-size: var(--text-section);
                font-weight: 700;

                @media (max-width: 767px) {
                    font-size: var(--text-section-compact);
                }
            }
        }
    }
</style>
