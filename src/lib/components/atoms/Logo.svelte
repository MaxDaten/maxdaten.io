<script lang="ts">
    interface Props {
        animated?: boolean;
    }

    let { animated = true }: Props = $props();

    // Outlines of Space Grotesk 600 with its kerning, 1000 units per em, so the cube keeps its
    // place whatever font is loaded. The letters stand on y = 0.
    const NAME =
        'M0 0V-494H113V-439H130Q143 -464 174 -484Q204 -503 255 -503Q309 -503 342 -481Q375 -459 392 -425H408Q425 -459 457 -481Q489 -503 548 -503Q594 -503 632 -483Q669 -463 692 -424Q714 -385 714 -327V0H599V-319Q599 -362 576 -384Q553 -407 512 -407Q467 -407 440 -378Q414 -348 414 -293V0H300V-319Q300 -362 277 -384Q254 -407 213 -407Q167 -407 141 -378Q115 -348 115 -293V0ZM1008 14Q956 14 914 -4Q872 -23 848 -58Q823 -93 823 -144Q823 -194 848 -228Q872 -262 915 -280Q958 -297 1013 -297H1156V-327Q1156 -366 1132 -390Q1108 -415 1057 -415Q1007 -415 982 -392Q956 -368 948 -331L842 -366Q854 -405 880 -437Q907 -469 951 -488Q995 -508 1059 -508Q1156 -508 1212 -460Q1267 -411 1267 -319V-125Q1267 -95 1295 -95H1337V0H1256Q1220 0 1197 -18Q1174 -36 1174 -67V-69H1157Q1151 -55 1136 -35Q1121 -15 1090 0Q1060 14 1008 14ZM1027 -80Q1084 -80 1120 -112Q1156 -145 1156 -200V-210H1020Q983 -210 960 -194Q937 -178 937 -147Q937 -117 961 -98Q985 -80 1027 -80ZM1389 0 1573 -249 1392 -494H1526L1647 -323H1664L1785 -494H1918L1737 -249L1921 0H1786L1664 -174H1647L1525 0ZM2194 14Q2134 14 2082 -16Q2030 -45 1999 -102Q1968 -159 1968 -239V-255Q1968 -335 1999 -392Q2030 -449 2082 -478Q2133 -508 2194 -508Q2240 -508 2272 -497Q2304 -486 2324 -469Q2343 -452 2354 -432H2371V-700H2485V0H2373V-65H2356Q2338 -35 2301 -10Q2264 14 2194 14ZM2228 -86Q2290 -86 2331 -126Q2372 -167 2372 -242V-252Q2372 -328 2332 -368Q2291 -408 2228 -408Q2166 -408 2124 -368Q2083 -328 2083 -252V-242Q2083 -167 2124 -126Q2166 -86 2228 -86ZM2784 14Q2732 14 2690 -4Q2648 -23 2624 -58Q2599 -93 2599 -144Q2599 -194 2624 -228Q2648 -262 2691 -280Q2734 -297 2789 -297H2932V-327Q2932 -366 2908 -390Q2884 -415 2833 -415Q2783 -415 2758 -392Q2732 -368 2724 -331L2618 -366Q2630 -405 2656 -437Q2683 -469 2727 -488Q2771 -508 2835 -508Q2932 -508 2988 -460Q3043 -411 3043 -319V-125Q3043 -95 3071 -95H3113V0H3032Q2996 0 2973 -18Q2950 -36 2950 -67V-69H2933Q2927 -55 2912 -35Q2897 -15 2866 0Q2836 14 2784 14ZM2803 -80Q2860 -80 2896 -112Q2932 -145 2932 -200V-210H2796Q2759 -210 2736 -194Q2713 -178 2713 -147Q2713 -117 2737 -98Q2761 -80 2803 -80ZM3361 0Q3313 0 3284 -28Q3256 -57 3256 -106V-399H3127V-494H3256V-653H3371V-494H3513V-399H3371V-125Q3371 -95 3399 -95H3498V0ZM3838 14Q3764 14 3708 -18Q3651 -49 3620 -106Q3588 -164 3588 -241V-253Q3588 -331 3619 -388Q3650 -445 3706 -476Q3762 -508 3835 -508Q3907 -508 3961 -476Q4015 -445 4045 -388Q4075 -331 4075 -255V-214H3704Q3706 -156 3745 -121Q3784 -86 3841 -86Q3897 -86 3924 -110Q3951 -135 3965 -166L4060 -117Q4046 -90 4020 -60Q3993 -29 3949 -8Q3905 14 3838 14ZM3705 -301H3958Q3954 -350 3920 -379Q3887 -408 3834 -408Q3779 -408 3746 -379Q3713 -350 3705 -301ZM4193 0V-494H4306V-425H4323Q4336 -453 4370 -478Q4404 -503 4473 -503Q4530 -503 4574 -477Q4618 -451 4642 -405Q4667 -359 4667 -296V0H4552V-287Q4552 -347 4522 -376Q4493 -406 4439 -406Q4378 -406 4343 -366Q4308 -325 4308 -250V0Z';
    const ENDING =
        'M5157 0V-494H5272V0ZM5214 -557Q5183 -557 5161 -578Q5138 -598 5138 -632Q5138 -666 5161 -686Q5183 -707 5214 -707Q5247 -707 5269 -686Q5290 -666 5290 -632Q5290 -598 5269 -578Q5247 -557 5214 -557ZM5652 14Q5578 14 5520 -16Q5461 -47 5428 -104Q5394 -160 5394 -239V-255Q5394 -334 5428 -391Q5461 -448 5520 -478Q5578 -508 5652 -508Q5726 -508 5784 -478Q5842 -448 5876 -391Q5909 -334 5909 -255V-239Q5909 -160 5876 -104Q5842 -47 5784 -16Q5726 14 5652 14ZM5652 -88Q5715 -88 5755 -128Q5795 -169 5795 -242V-252Q5795 -325 5755 -366Q5715 -406 5652 -406Q5589 -406 5549 -366Q5509 -325 5509 -252V-242Q5509 -169 5549 -128Q5589 -88 5652 -88Z';
</script>

<!-- 36 units are a pixel at full size, which puts the baseline on a whole one: 21 of 24. -->
<svg class="logo" class:animated viewBox="0 -756 5909 864" aria-hidden="true">
    <clipPath id="logo-letters">
        <path d={NAME} />
        <path d={ENDING} />
    </clipPath>
    <linearGradient id="logo-light">
        <stop />
        <stop class="bright" offset="0.5" />
        <stop offset="1" />
    </linearGradient>

    <path class="name" d={NAME} />
    <path class="ending" d={ENDING} />

    <!-- The lit cube of the platform layer. Resting on its tip it would seem to float: it stands
         where it is half as wide, just as the font's own round dot does. -->
    <g class="cube">
        <polygon class="top" points="4902,-282 5042,-201 4902,-120 4762,-201" />
        <polygon class="left" points="4762,-201 4902,-120 4902,42 4762,-39" />
        <polygon class="right" points="5042,-201 4902,-120 4902,42 5042,-39" />
    </g>

    <g clip-path="url(#logo-letters)">
        <rect
            class="light"
            x="-1800"
            y="-756"
            width="1800"
            height="864"
            fill="url(#logo-light)"
        />
    </g>
</svg>

<style>
    .logo {
        display: inline-block;
        height: calc(24rem / 18);
        /* Lets the line it stands in share the baseline of the letters. */
        vertical-align: calc(-3rem / 18);
        overflow: visible;
        transition: filter 0.2s ease-in-out;

        &:hover {
            filter: drop-shadow(0px 0px 3px var(--color-accent));
        }
    }

    .name {
        fill: var(--color-text);
    }
    .ending {
        fill: var(--color-accent);
    }

    .top {
        fill: var(--color-accent-text);
    }
    .left {
        fill: color-mix(
            in srgb,
            var(--color-surface-dark) 30%,
            var(--color-accent)
        );
    }
    .right {
        fill: var(--color-accent);
    }

    stop {
        stop-color: color-mix(
            in srgb,
            var(--color-sparkle) 35%,
            var(--color-accent-text)
        );
        stop-opacity: 0;
    }
    .bright {
        stop-opacity: 0.75;
    }

    /* A light runs over the name, and the cube drops into place as it passes. */
    @media (prefers-reduced-motion: no-preference) {
        .animated .light {
            animation: pass 1.1s 0.2s ease-in-out both;
        }
        .animated .cube {
            animation: drop 0.45s 0.7s cubic-bezier(0.3, 1.4, 0.6, 1) both;
        }
    }

    @keyframes pass {
        to {
            transform: translateX(7709px);
        }
    }
    @keyframes drop {
        from {
            transform: translateY(-600px);
            opacity: 0;
        }
    }

    @media (max-width: 767px) {
        .logo {
            height: calc(18rem / 18);
            vertical-align: calc(-2.25rem / 18);
        }
    }
    @media (max-width: 359px) {
        .logo {
            height: calc(16rem / 18);
            vertical-align: calc(-2rem / 18);
        }
    }
</style>
