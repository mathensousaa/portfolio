/**
 * The projects section's section-local constants — the uncharged half of the Phase 6 token split
 * (D-01).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config or a DOM-contract attribute reads it; `src/lib/motion/tokens.ts` holds only
 * values shared across sections or phases, and its own header warns that it is charged against the
 * motion budget's headroom. `scripts/probe/phase-03-budget.ts` sums exactly three motion-layer paths
 * (`src/lib/motion`, `src/components/motion`, `src/providers/motion-provider.tsx`), so
 * `src/components/projects/` is outside the charged set — which is why every number this section
 * introduces lives here rather than in the motion layer. This is the `skills-constants.ts` and
 * `hero-constants.ts` precedent.
 *
 * Runtime-import-free, exactly like `tokens.ts` and `eases.ts`: it must not import `gsap`, React,
 * `next/*` or `matter-js`. `tsconfig.probe.json`'s `include` gains this file (C9), so its transitive
 * imports enter the probe program — and this module has no import edges at all, which is what keeps
 * the in-process `require` in `scripts/probe/phase-06-projects.ts` loadable. A runtime dependency
 * here would break every probe.
 */

/**
 * Milliseconds in one second.
 *
 * Declared locally rather than reused from another section's constants: importing a hero or skills
 * section's module into the projects section would couple two unrelated sections.
 */
export const MS_PER_SECOND = 1000

/** The spec's card count (`data.projectCards`, 4 entries) — the stack's iteration and the registry assertion. */
export const PROJECT_CARD_COUNT = 4

/** The spec's `projects.cardStack.params.zIndex` (`[1, 2, 3, 4]`) — the numeric map, verbatim. */
export const PROJECT_CARD_Z = {
  0: 1,
  1: 2,
  2: 3,
  3: 4,
} as const

/**
 * The class mirror of {@link PROJECT_CARD_Z}.
 *
 * The local z-index is a **class**, not an inline `zIndex`, because an inline value cannot be
 * overridden by the reduced-motion fallback (`PROJECT_CARD_RESET_CLASS` carries `z-auto`). The keys
 * and values correspond to `PROJECT_CARD_Z`, so the mirror cannot drift from the spec.
 */
export const PROJECT_CARD_Z_CLASS = {
  0: 'lg:z-1',
  1: 'lg:z-2',
  2: 'lg:z-3',
  3: 'lg:z-4',
} as const

/** Each card's pinned `top`, from the spec's four `projects.cardStack.params.offsets`. */
export const PROJECT_CARD_TOP_CLASS = {
  0: 'lg:top-[var(--project-card-offset-0)]',
  1: 'lg:top-[var(--project-card-offset-1)]',
  2: 'lg:top-[var(--project-card-offset-2)]',
  3: 'lg:top-[var(--project-card-offset-3)]',
} as const

/** The pinning itself — pure CSS, so it survives with JavaScript disabled (D-03, D-13). */
export const PROJECT_CARD_STICKY_CLASS = 'lg:sticky'

/** The rising cards' shadow (`projects.cardStack.params.shadow`), only at `lg+`. */
export const PROJECT_CARD_SHADOW_CLASS = 'lg:shadow-[var(--shadow-project-card)]'

/**
 * The reduced-motion reset — the spec's fallback verbatim, "cards in a simple vertical stack".
 *
 * It removes the sticky positioning, the pinned offsets, the local z-index and the shadow, so the
 * four cards render in flow at `--radius-project-card`.
 */
export const PROJECT_CARD_RESET_CLASS =
  'motion-reduce:lg:static motion-reduce:lg:top-auto motion-reduce:lg:z-auto motion-reduce:lg:shadow-none'

/**
 * The card's height behaviour: a `min-height` floor below `lg`, a fixed height at `lg+`.
 *
 * The fixed 560px height is `lg+`-only because a stacked body below `lg` would overflow a fixed box.
 */
export const PROJECT_CARD_HEIGHT_CLASS =
  'min-h-[var(--project-card-height)] lg:h-[var(--project-card-height)]'

/**
 * The closed 4-key variant map (`components.projectCard.variants`, verbatim) resolved to semantic
 * tokens (CONVENTIONS (b)).
 *
 * Variants 1 and 3 substitute `--green-deep` for the spec's `tertiary` — the closed `--tertiary`
 * permit list wins (UI-SPEC conflicts #2 and #3) — which is what keeps the four `(surface, title)`
 * pairs distinguishable and adds no palette colour.
 */
export const PROJECT_CARD_VARIANTS = {
  0: {
    surface: 'bg-primary',
    title: 'text-primary-foreground',
    body: 'text-primary-foreground',
    tint: 'var(--project-image-tint-dark-10)',
  },
  1: {
    surface: 'bg-green-deep',
    title: 'text-primary',
    body: 'text-primary',
    tint: 'var(--project-image-tint-dark-18)',
  },
  2: {
    surface: 'bg-card',
    title: 'text-primary',
    body: 'text-foreground',
    tint: 'var(--project-image-tint-white-8)',
  },
  3: {
    surface: 'bg-primary',
    title: 'text-green-deep',
    body: 'text-primary-foreground',
    tint: 'var(--project-image-tint-dark-10)',
  },
} as const

/** The card number's zero padding (`data.projectCards[].n` is `"01"`…`"04"`). */
export const PROJECT_NUMBER_PAD = 2

/** The card number's stride — `n` is `displayOrder + 1`, zero-padded. */
export const PROJECT_NUMBER_STRIDE = 1

/**
 * The spec's `components.projectCard.body` mockup count ("3 tech pills").
 *
 * It is the **spec row's mockup count, never a per-card payload assertion**: the shipped payload's
 * rows are 4 / 0 / 2 / 3 = 9, because `techStack` is data and the pill map carries no length
 * conditional.
 */
export const PROJECT_TECH_PILL_COUNT = 3

/**
 * The pill stagger (`microInteractions[pills.stagger]`, verbatim).
 *
 * `ease` is a **registry key** into `eases.ts`, never a raw ease string (D-05).
 */
export const PILL_STAGGER = {
  duration: 0.5,
  stagger: 0.05,
  y: 10,
  ease: 'ui',
} as const

/** The one timeline's per-card grouping — the resolved default the spec leaves open. */
export const PROJECT_CARD_GROUP_STAGGER_S = 0.5

/**
 * The section's one new `ScrollTrigger` — the locked reveal threshold
 * (`REVEAL_DEFAULTS.threshold` = 82), not the spec's prose.
 */
export const STACK_REVEAL_TRIGGER = {
  start: 'top 82%',
  once: true,
} as const

/** The stack container's DOM-contract attribute. */
export const PROJECT_STACK_ATTR = 'data-project-stack'

/** Each card root's DOM-contract attribute. */
export const PROJECT_CARD_ATTR = 'data-project-card'

/** Each tech pill's DOM-contract attribute — the leaf's `querySelectorAll` target. */
export const PROJECT_PILL_ATTR = 'data-card-pill'

/** The image slot's DOM-contract attribute. */
export const PROJECT_IMAGE_ATTR = 'data-card-image'
