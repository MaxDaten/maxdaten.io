<script lang="ts">
    import { setContext, type Snippet } from 'svelte';
    import { Spring, prefersReducedMotion } from 'svelte/motion';
    import { MediaQuery } from 'svelte/reactivity';
    import Facets from '#lib/components/atoms/Facets.svelte';
    import { facing, FOIL_ANGLE, reflection } from '#lib/utils/foil-light.js';
    import scratches from '#lib/assets/images/card/scratches.svg';
    import wornEdges from '#lib/assets/images/card/worn-edges.webp';

    interface Props {
        children: Snippet;
        /** Handled for years: rubbed edges, and hairline scratches that show in the light. */
        worn?: boolean;
    }

    let { children, worn = false }: Props = $props();

    const MAX_TILT = 14;
    // Scrolling tilts the card by up to 10deg, but most of that while it is half off-screen. It also
    // moves the card past the light, so there the same tilt counts for more.
    const MAX_SCROLL_TILT = 5.5;

    // Physics configuration
    const springInteract = { stiffness: 0.066, damping: 0.25 };
    const springSnap = { stiffness: 0.01, damping: 0.06 };
    // Scroll tilt settles within a few frames of the scroll stopping instead of drifting on.
    const springScroll = { stiffness: 0.1, damping: 0.5 };

    // 1. ROTATION: Physical tilt of the card
    const springRotate = Spring.of(() => ({ x: 0, y: 0 }), springInteract);

    // 2. GLARE: The white spotlight (follows mouse directly)
    const springGlare = Spring.of(
        () => ({ x: 50, y: 50, o: 0 }),
        springInteract
    );

    // 3. HOLO BACKGROUND: Moves OPPOSITE to mouse to simulate depth/refraction
    const springBackground = Spring.of(
        () => ({ x: 50, y: 50 }),
        springInteract
    );

    // 4. PATTERN: Moves slowly for parallax depth effect
    const springPattern = Spring.of(() => ({ x: 50, y: 50 }), springInteract);

    // 5. BORDER ANGLE: Points from center toward cursor for sheen border
    const springAngle = Spring.of(() => 0, springInteract);

    // 6. TRANSLATE: Compensates for perspective skew, animates to 0 at max tilt
    const springTranslate = Spring.of(() => -1.5, springInteract);

    let isHovering = $state(false);
    let animationFrame = $state<number | null>(null);
    // The input decides the mode, not the width: a touch tablet has no hover to tilt with, and a
    // narrow desktop window still has a mouse. Server render assumes a mouse.
    const finePointerQuery = new MediaQuery(
        '(hover: hover) and (pointer: fine)',
        true
    );

    // Separate concerns for clearer logic
    let hasFinePointer = $derived(finePointerQuery.current);
    let isReducedMotion = $derived(prefersReducedMotion.current);

    // Static mode: only when user prefers reduced motion
    let isStaticMode = $derived(isReducedMotion);

    // Scroll mode: touch (no hover) without reduced motion preference
    let isScrollMode = $derived(!hasFinePointer && !isReducedMotion);

    // 7. REFLECTION: the light is fixed, so the tilt alone decides when the foil throws it back
    let light = $derived(
        reflection(
            facing(
                springRotate.current,
                isScrollMode ? MAX_SCROLL_TILT : MAX_TILT
            )
        )
    );
    // The springs overshoot on the way back to rest; light has no negative.
    let lit = $derived(Math.min(Math.max(springGlare.current.o, 0), 1));

    // For content that catches the light itself, like Facets and Glitter. Reading it there restyles only that
    // element, where a custom property on the card would restyle all of its text.
    setContext('holo-light', () => ({
        x: springGlare.current.x,
        y: springGlare.current.y,
        lit,
    }));

    // Reference to the card element for scroll calculations
    let sceneElement = $state<HTMLElement | null>(null);

    // Off-screen, the card stops listening to scroll.
    let isOnScreen = $state(true);
    $effect(() => {
        if (!sceneElement) return;
        const observer = new IntersectionObserver(([entry]) => {
            isOnScreen = entry.isIntersecting;
        });
        observer.observe(sceneElement);
        return () => observer.disconnect();
    });

    // Scroll-based tilt for touch input (when motion allowed)
    $effect(() => {
        if (!isScrollMode || !isOnScreen) return;

        function handleScroll() {
            if (!sceneElement) return;

            // The card's way through the viewport: 0 as it enters at the bottom, 1 as it leaves
            // at the top, wherever on the page it sits.
            const { top, height } = sceneElement.getBoundingClientRect();
            const scrollProgress = Math.min(
                Math.max((innerHeight - top) / (innerHeight + height), 0),
                1
            );

            // Map progress to tilt: -10deg (entering) to +10deg (leaving)
            const tiltY = -10 + scrollProgress * 20;

            // Border angle follows tilt direction (roughly 10x tiltY)
            const borderAngle = tiltY * 10;

            // Animate holo background based on scroll (subtle movement)
            const bgX = 50 + (scrollProgress - 0.5) * 20;
            const bgY = 50 + (scrollProgress - 0.5) * 15;

            // Pattern parallax (slower movement for depth)
            const ptX = 50 + (scrollProgress - 0.5) * 5;
            const ptY = 50 + (scrollProgress - 0.5) * 4;

            // Glare follows scroll position (subtle)
            const glareX = 40 + scrollProgress * 20;
            const glareY = 35 + scrollProgress * 15;

            // Translate: -1.5% entering, 0% leaving
            const translateX = -1.5 + scrollProgress * 1.5;

            setSpringConfig(springScroll);
            springRotate.set({ x: 0, y: tiltY });
            springAngle.set(borderAngle);
            springBackground.set({ x: bgX, y: bgY });
            springPattern.set({ x: ptX, y: ptY });
            springGlare.set({ x: glareX, y: glareY, o: 0.75 });
            springTranslate.set(translateX);
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Initial position

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    });

    function handleMouseMove(event: MouseEvent) {
        if (isStaticMode || isScrollMode) return;
        // A pointer already over the card when the page hydrated never fires mouseenter
        if (!isHovering) handleMouseEnter();
        if (animationFrame) return;

        const card = event.currentTarget as HTMLElement;
        const rect = card.getBoundingClientRect();
        const clientX = event.clientX;
        const clientY = event.clientY;

        animationFrame = requestAnimationFrame(() => {
            // 0 to 1 relative to card
            const xPct = (clientX - rect.left) / rect.width;
            const yPct = (clientY - rect.top) / rect.height;

            // -0.5 to 0.5 for rotation math
            const centerX = xPct - 0.5;
            const centerY = yPct - 0.5;

            // Apply "Active" spring tension
            setSpringConfig(springInteract);

            // 1. Tilt
            springRotate.set({
                x: -(centerY * 2 * MAX_TILT),
                y: centerX * 2 * MAX_TILT,
            });

            // 2. Glare (Follows mouse)
            springGlare.set({
                x: xPct * 100,
                y: yPct * 100,
                o: 1, // Visibility
            });

            // 3. Holo Spectrum (Moves FAST for rainbow shimmer)
            springBackground.set({
                x: 50 + centerX * 80,
                y: 50 + centerY * 80,
            });

            // 4. Lambda Pattern (Moves SLOW for parallax depth)
            springPattern.set({
                x: 50 + centerX * 10,
                y: 50 + centerY * 10,
            });

            // 5. Border angle (points from center toward cursor)
            const angleRad = Math.atan2(centerX, -centerY);
            const angleDeg = angleRad * (180 / Math.PI);
            springAngle.set(angleDeg);

            animationFrame = null;
        });
    }

    function handleMouseEnter() {
        if (isStaticMode || isScrollMode) return;
        isHovering = true;
        setSpringConfig(springInteract);
    }

    function handleMouseLeave() {
        if (isStaticMode || isScrollMode) return;
        isHovering = false;

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        // Snap back gently
        setSpringConfig(springSnap);
        springRotate.set({ x: 0, y: 0 });
        springGlare.set({ x: 50, y: 50, o: 0 });
        springBackground.set({ x: 50, y: 50 });
        springPattern.set({ x: 50, y: 50 });
        springAngle.set(0);
    }

    function setSpringConfig(config: typeof springInteract) {
        springRotate.stiffness = config.stiffness;
        springRotate.damping = config.damping;
        springGlare.stiffness = config.stiffness;
        springGlare.damping = config.damping;
        springBackground.stiffness = config.stiffness;
        springBackground.damping = config.damping;
        springPattern.stiffness = config.stiffness;
        springPattern.damping = config.damping;
        springAngle.stiffness = config.stiffness;
        springAngle.damping = config.damping;
        springTranslate.stiffness = config.stiffness;
        springTranslate.damping = config.damping;
    }
</script>

<div
    class="holo-scene"
    bind:this={sceneElement}
    onmousemove={handleMouseMove}
    onmouseenter={handleMouseEnter}
    onmouseleave={handleMouseLeave}
    role="presentation"
>
    <div
        class="holo-card"
        class:hovering={isHovering}
        class:static-mode={isStaticMode}
        class:scroll-mode={isScrollMode}
        style:transform={isStaticMode
            ? undefined
            : `rotateX(${springRotate.current.x}deg) rotateY(${springRotate.current.y}deg)`}
        style:translate={isScrollMode
            ? `${springTranslate.current}%`
            : undefined}
    >
        <!-- The cut of the foil, on the card base and under everything -->
        <Facets />

        <!-- 1. The Content (Base Layer) -->
        <div class="card-content">
            {@render children()}
        </div>

        <!-- 2. The Holographic Foil (Texture + Spectrum) -->
        <!-- This sits ABOVE content but uses blend modes to interact -->
        <!-- Each layer gets only the values it reads, so a frame restyles that layer and not the
             card's text. -->
        <div
            class="holo-layer"
            style:--bg-x="{springBackground.current.x}%"
            style:--bg-y="{springBackground.current.y}%"
            style:--pt-x="{springPattern.current.x}%"
            style:--pt-y="{springPattern.current.y}%"
            style:--foil-angle="{FOIL_ANGLE}deg"
            style:--lit={lit}
            style:--flash={lit * light.flash}
        ></div>

        <!-- 3. The Reflection (a streak that sweeps over the foil at the right angles) -->
        <div
            class="flash-layer"
            style:--foil-angle="{FOIL_ANGLE}deg"
            style:--streak="{light.at}%"
            style:--flash={lit * light.flash}
        ></div>

        {#if worn}
            <!-- Wear: scratches in the foil, and edges rubbed down to the cardboard -->
            <div
                class="scratches"
                style:background-image={`url("${scratches}")`}
                style:--glare-x="{springGlare.current.x}%"
                style:--glare-y="{springGlare.current.y}%"
                style:--lit={lit}
                style:--flash={lit * light.flash}
            ></div>
            <div
                class="worn-edges"
                style:border-image-source={`url("${wornEdges}")`}
            ></div>
        {/if}

        <!-- 4. The Glare (soft light that follows the pointer) -->
        <div
            class="glare-layer"
            style:--glare-x="{springGlare.current.x}%"
            style:--glare-y="{springGlare.current.y}%"
            style:--glare-o={lit}
        ></div>

        <!-- 5. The Edge Highlight -->
        <div class="border-glow"></div>

        <!-- 6. The Sheen Border (follows the cursor angle) -->
        <div
            class="sheen-layer"
            style:--border-angle={isStaticMode
                ? undefined
                : `${springAngle.current}deg`}
        ></div>
    </div>
</div>

<style>
    /* --- Layout --- */
    .holo-scene {
        perspective: 1000px;
        /* Ensure the scene fits the card content */
        display: inline-block;
        /* Static wrapper receives all mouse events - prevents Z-fighting flicker */
        position: relative;
        border-radius: var(--radius-card, 24px);
    }

    .holo-card {
        position: relative;
        /* Fill the static scene wrapper */
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        border-radius: var(--radius-card, 24px);
        background-color: #23252b; /* Dark Slate Base */
        /* The base at 72%: shielded content paints it under itself so the foil glows through
           only faintly (see data-holo-shield) */
        --holo-shield-base: rgba(35, 37, 43, 0.72);
        /* The same, denser: for small text in a muted or accent colour */
        --holo-plate: rgba(35, 37, 43, 0.95);
        /* How much a shielded copy of content (e.g. an image laid over itself) hides the foil */
        --holo-shield-strength: 0.5;
        /* Shielded text without a box of its own: a dark halo in the base colour, unseen at rest,
           that keeps it readable when the foil flashes behind it */
        --holo-text-halo:
            0 0 2px #23252b, 0 0 3px #23252b, 0 0 5px #23252b,
            0 0 10px rgba(35, 37, 43, 0.8);
        /* Foil colours: the two theme hues, brightened to glow, and the steps between them. The
           cool ones lean warm, because color-dodge over the slate base pulls them toward blue and
           green. */
        --foil-ember: oklch(from var(--color-accent) 0.65 0.21 calc(h - 16));
        --foil-orchid: oklch(
            from var(--color-ambient-violet) 0.58 0.23 calc(h + 28)
        );
        --foil-violet: oklch(
            from var(--color-ambient-violet) 0.57 0.27 calc(h + 8)
        );
        --foil-indigo: oklch(
            from var(--color-ambient-violet) 0.57 0.25 calc(h - 6)
        );
        --foil-ice: oklch(from var(--color-text-subtle) 0.76 0.1 calc(h + 50));
        /* Printed border ~0.3cm (11px) - inset */
        box-shadow: inset 0 0 0 11px rgba(255, 128, 0, 0.1);

        /* Important: Holo effects need overflow hidden to stay inside borders */
        /* But if you want 3D popping elements, move them outside this container */
        overflow: hidden;

        /* Fix 3D clipping bleed at corners */
        isolation: isolate;
        -webkit-mask-image: -webkit-radial-gradient(white, black);
        mask-image: radial-gradient(white, black);
    }

    /* --- Content Layer --- */
    .card-content {
        /* No z-index: the content must not form its own stacking context, so a shielded child
           can rise above the foil while the rest of the face stays below it. */
        position: relative;
        background: transparent;
        padding: var(--space-block);
    }

    /* Content marked data-holo-shield sits above the foil but below the glare. Under a
       --holo-shield-base background the foil only glows through faintly; the light still catches
       it. */
    .card-content :global([data-holo-shield]) {
        position: relative;
        z-index: 3;
    }

    /* --- The Amazing Rare Holo Layer --- */
    .holo-layer {
        position: absolute;
        inset: 0;
        z-index: 2; /* Over the content, under shielded content (3) */
        border-radius: inherit;
        pointer-events: none;

        /* A faint trace at rest, vivid while the card moves, at its strongest in the flash */
        opacity: calc(0.1 + 0.34 * var(--lit, 0) + 0.22 * var(--flash, 0));

        /* BLENDING IS KEY: Color-dodge makes it shine on highlights, hidden on blacks */
        mix-blend-mode: color-dodge;

        /*
           LAYER 1 (Top): The Lambda Texture
           The same λ as on the platform's cube in ServiceStack, bright to catch color-dodge strongly.
        */
        --pattern-lambda: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath transform='translate(4.9 4.2) scale(1.3)' d='M2 0L5 0L10.9 12L7.9 12L5.5 7.1L3 12L0 12L4 4.3L3.1 2.4L2 2.4z' fill='rgba(255,255,255,0.36)'/%3E%3C/svg%3E");

        /*
           LAYER 2 (Bottom): The Iridescent Spectrum
           The site's own light: forge orange turning into the ambient violet, with a glint of ice
           between. Saturated, because color-dodge lifts only the channels a colour is strong in:
           pure hues glow where pale ones turn to grey.
        */
        --gradient-spectrum: linear-gradient(
            var(--foil-angle),
            transparent 10%,
            var(--color-accent-text) 18%,
            var(--color-accent) 29%,
            var(--foil-ember) 38%,
            var(--foil-orchid) 45%,
            var(--foil-violet) 52%,
            var(--foil-indigo) 58%,
            var(--foil-ice) 64%,
            var(--foil-violet) 71%,
            var(--foil-orchid) 77%,
            var(--color-accent) 84%,
            transparent 92%
        );

        background-image: var(--pattern-lambda), var(--gradient-spectrum);

        /*
           SIZE:
           - Pattern: 20px (tiny texture)
           - Spectrum: 250% (tighter wash for more visible bands)
        */
        background-size:
            17px 17px,
            350% 350%;

        /*
           POSITION:
           - Pattern: Slow parallax (--pt-x/y)
           - Spectrum: Fast movement (--bg-x/y)
        */
        background-position:
            var(--pt-x, 50%) var(--pt-y, 50%),
            var(--bg-x) var(--bg-y);

        background-blend-mode: overlay;
    }

    /* --- The Reflection --- */
    /* Like the foil, it lies under shielded content (3). */
    .flash-layer {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;

        /* A white core that splits into colour at its edges */
        background: linear-gradient(
            var(--foil-angle),
            transparent calc(var(--streak) - 30%),
            rgb(from var(--foil-violet) r g b / 0.5) calc(var(--streak) - 17%),
            rgb(from var(--foil-ice) r g b / 0.7) calc(var(--streak) - 7%),
            var(--color-text) calc(var(--streak) - 1.5%),
            var(--color-text) calc(var(--streak) + 1.5%),
            rgb(from var(--color-sparkle) r g b / 0.6) calc(var(--streak) + 7%),
            rgb(from var(--color-accent) r g b / 0.5) calc(var(--streak) + 17%),
            transparent calc(var(--streak) + 30%)
        );
        /* Light only ever adds: no edge of the streak may darken the foil */
        mix-blend-mode: screen;
        opacity: calc(0.8 * var(--flash));
    }

    /* --- Wear --- */
    /* Under shielded content (3) like the foil it is in, so no scratch crosses the text. It catches
       the light only close to the glare. */
    .scratches {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        background-size: 100% 100%;
        mix-blend-mode: screen;
        mask-image: radial-gradient(
            circle at var(--glare-x) var(--glare-y),
            #000 10%,
            rgba(0, 0, 0, 0.25) 60%
        );
        opacity: calc(0.04 + 0.3 * var(--lit) + 0.16 * var(--flash));
    }

    /* The picture is twice the size of the card. Only the straight stretches follow its width, the
       corners keep their shape. */
    .worn-edges {
        position: absolute;
        inset: 0;
        z-index: 3;
        pointer-events: none;
        border: 48px solid transparent;
        border-image-slice: 96;
        border-image-repeat: stretch;
        opacity: 0.5;
    }

    /* --- The Glare Layer (White washout) --- */
    .glare-layer {
        position: absolute;
        inset: 0;
        z-index: 4; /* On top of everything for surface reflection */
        pointer-events: none;

        /* A radial beam of light */
        background: radial-gradient(
            farthest-corner circle at var(--glare-x) var(--glare-y),
            rgba(255, 255, 255, 0.55) 0%,
            rgba(255, 255, 255, 0.18) 20%,
            transparent 55%
        );

        mix-blend-mode: overlay;
        opacity: var(--glare-o);
    }

    /* --- Border Glow --- */
    .border-glow {
        position: absolute;
        inset: 0;
        z-index: 5;
        border-radius: inherit;
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: inset 0 0 15px rgba(255, 128, 0, 0.1); /* Subtle internal ambient */
        pointer-events: none;
    }

    /* --- Sheen Border (follows cursor angle) --- */
    .sheen-layer {
        position: absolute;
        inset: 0;
        z-index: 6;
        border-radius: inherit;
        padding: 1px;
        background: linear-gradient(
            var(--border-angle, 0deg),
            rgba(255, 128, 0, 0.25) 0%,
            transparent 50%
        );
        /* Mask technique to show only the border */
        -webkit-mask:
            conic-gradient(#000 0 0) content-box,
            conic-gradient(#000 0 0);
        mask:
            conic-gradient(#000 0 0) content-box,
            conic-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        opacity: 0;
        transition: opacity 0.3s ease-out;
        pointer-events: none;
    }

    /* Promote the card only while it tilts under the pointer. */
    .holo-card.hovering {
        will-change: transform;
    }

    .holo-card.hovering .sheen-layer {
        opacity: 1;
    }

    .holo-card.static-mode .sheen-layer {
        opacity: 1;
        --border-angle: -70deg; /* Light from right when tilted left */
    }

    /* --- Static Mode (reduced motion) --- */
    .holo-card.static-mode {
        transform: rotateX(0deg) rotateY(-7deg);
        translate: -1.5%; /* Moves card center to compensate for perspective skew */
    }

    .holo-card.static-mode .holo-layer {
        background-position:
            center center,
            30% 30%;
    }

    .holo-card.static-mode .flash-layer,
    .holo-card.static-mode .glare-layer {
        display: none;
    }

    /* --- Scroll Mode (touch input with motion) --- */
    .holo-card.scroll-mode .sheen-layer {
        opacity: 1;
        /* Border angle follows tilt via spring */
    }
</style>
