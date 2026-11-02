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
  0: 'z-1 lg:z-1',
  1: 'z-2 lg:z-2',
  2: 'z-3 lg:z-3',
  3: 'z-4 lg:z-4',
} as const

/** Each card's pinned `top`, from the spec's four `projects.cardStack.params.offsets`. */
export const PROJECT_CARD_TOP_CLASS = {
  0: 'top-[var(--project-card-mobile-offset-0)] lg:top-[var(--project-card-offset-0)]',
  1: 'top-[var(--project-card-mobile-offset-1)] lg:top-[var(--project-card-offset-1)]',
  2: 'top-[var(--project-card-mobile-offset-2)] lg:top-[var(--project-card-offset-2)]',
  3: 'top-[var(--project-card-mobile-offset-3)] lg:top-[var(--project-card-offset-3)]',
} as const

/** The pinning itself — pure CSS, so it survives with JavaScript disabled (D-03, D-13). */
export const PROJECT_CARD_STICKY_CLASS = 'sticky'

/**
 * The first mobile offset's value, in px — `--project-card-mobile-offset-0: 88px`.
 *
 * Declared here because it is the one mobile offset that did **not** move with the tab: 88px is just
 * below the fixed header (78px on a phone), so the first tab clears the wordmark. `phase-folder.ts`
 * asserts the stylesheet against this number and the three steps against the tab's height, so a later
 * edit cannot quietly re-space the mobile pile over the tabs it is supposed to keep visible.
 */
export const PROJECT_MOBILE_OFFSET_BASE = 88

/** The rising cards' shadow (`projects.cardStack.params.shadow`), only at `lg+`. */
export const PROJECT_CARD_SHADOW_CLASS = 'shadow-[var(--shadow-project-card)]'

/**
 * The reduced-motion reset — the spec's fallback verbatim, "cards in a simple vertical stack".
 *
 * It removes the sticky positioning, the pinned offsets, the local z-index and the shadow, so the
 * four cards render in flow at `--radius-project-card`.
 */
export const PROJECT_CARD_RESET_CLASS =
  'motion-reduce:static motion-reduce:top-auto motion-reduce:z-auto motion-reduce:shadow-none'

/**
 * The card's height behaviour: a `min-height` floor below `lg`, a fixed height at `lg+`.
 *
 * The fixed 560px height is `lg+`-only because a stacked body below `lg` would overflow a fixed box.
 * It stays on the card's **root**, and it is the whole folder's height: the tab and the body share
 * it, so `--project-card-height` keeps meaning "one card" and neither the container's flow height
 * nor the assembled-footprint arithmetic has to move.
 */
export const PROJECT_CARD_HEIGHT_CLASS =
  'min-h-[var(--project-card-height)] lg:h-[var(--project-card-height)]'

/**
 * The tab's DOM-contract attribute — the raised shoulder on the folder's top edge.
 *
 * It is the selector `phase-folder.ts` and the rendered reader address, and it is what makes "the
 * tab carries this card's label" assertable without reading JSX structure.
 */
export const PROJECT_CARD_TAB_ATTR = 'data-project-tab'

/** The body's DOM-contract attribute — the shape the tab sits on. */
export const PROJECT_CARD_BODY_ATTR = 'data-project-card-body'

/**
 * The raised shoulder — the tab that makes the card a folder.
 *
 * Flush with the card's left edge and as wide as `--project-card-tab-width`, so the silhouette is: a
 * rounded top-left corner, a flat top edge, a rounded shoulder at the top-right, then straight down
 * into the body's top edge. Its bottom corners are square on purpose — the body continues below it.
 * The label sits inside, so the tab carries the card's identity rather than decorating it.
 */
export const PROJECT_CARD_TAB_CLASS =
  'relative flex h-[var(--project-card-tab-height)] w-[var(--project-card-tab-width)] shrink-0 items-center gap-[var(--pill-row-gap)] rounded-tl-[var(--radius-project-card)] rounded-tr-[var(--project-card-tab-shoulder)] px-[var(--pill-padding-x)]'

/**
 * The body's own box — the shape under the tab.
 *
 * Its **top-left** corner is square: the tab is flush with the card's left edge, so the folder's
 * left silhouette has to run straight from the shoulder into the body with no notch. The other three
 * corners keep the card's `--radius-project-card`, which is what makes the bottom of the folder read
 * as one rounded shape. Its horizontal padding and bottom rhythm are the card's; its **top** padding
 * is the folder's own 12px (`--project-card-body-padding-top`), not the shipped 36px: the tab
 * provides the top rhythm, and the body's first row (the 48px arrow) has to stay inside the 66px of
 * body the next folder leaves uncovered at rest — 12 + 48 = 60 ≤ 66. With 36 the arrow's bottom would
 * sit 18px under the folder in front, which is the regression the rendered read measures against.
 */
export const PROJECT_CARD_BODY_CLASS =
  'flex flex-1 flex-col gap-[var(--project-card-gap)] rounded-tr-[var(--radius-project-card)] rounded-br-[var(--radius-project-card)] rounded-bl-[var(--radius-project-card)] px-[var(--project-card-padding-x)] pt-[var(--project-card-body-padding-top)] pb-[var(--project-card-padding-y)]'

/**
 * The tab label's type role — the **small** card title, the step below `md`.
 *
 * The label sits in the folder's 60px shoulder. `text-card-title-md` resolves to
 * `clamp(26px, 3vw, 40px)` — 40px at 1440 with a 42px line box — which reads as a headline rather
 * than a folder label inside a 60px band. `text-card-title-sm` is `clamp(20px, 1.75vw, 26px)`: 26px
 * at 1440, so the shoulder's rhythm comes from its padding, not from the type. This is the type-scale
 * step the row was missing, declared once in `globals.css` alongside `lg` and `md`.
 */
export const PROJECT_CARD_TITLE_CLASS = 'text-card-title-sm'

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
 *
 * `end` is declared rather than left to ScrollTrigger's default, so this section's own scroll
 * window is **bounded**: it must close before Experiência takes over, so that the two sections'
 * scrolls are strictly serial (post-milestone polish, defect 1). `'bottom bottom'` closes the
 * window once the whole stack has entered the viewport — before Experiência's shell arrives and
 * before its rail opens. `once` still makes the reveal itself fire exactly once.
 */
export const STACK_REVEAL_TRIGGER = {
  start: 'top 82%',
  end: 'bottom bottom',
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

/**
 * The link underline's reveal (row 4) — `microInteractions[link.underline.reveal]`, verbatim.
 *
 * `ease` is a **registry key** into `eases.ts`, never a raw ease string (D-05), and it resolves to
 * the same value `--link-underline-ease` mirrors in the stylesheet. The spec's `backgroundSize`
 * field is deliberately **not** carried: the underline is a `scaleX` rule, because `backgroundSize`
 * is on neither of `scripts/probe/phase-03-props.ts`'s lists and a `background-size` CSS transition
 * is paint-only (conflict #1). The `offset` and the `0.3` / `entrance` are honoured verbatim.
 */
export const LINK_UNDERLINE = {
  thicknessPx: 1.5,
  offsetPx: 4,
  durationMs: 300,
  ease: 'entrance',
} as const

/**
 * The image unmask's descriptor (row 5) — `microInteractions[image.unmask]`, verbatim, with the
 * two-duration split (`0.9 / 1.2`) as the resolved default.
 *
 * The descriptor's own `clipFrom` / `clipTo` / `innerScaleFrom` / `innerScaleTo` keys are **never
 * spread into a tween**: they are on neither of `scripts/probe/phase-03-props.ts`'s lists, so the
 * four spread sources below carry the only keys that reach GSAP — `clipPath` (allowlisted at
 * `:101`) and `scale` (allowlisted) — and no literal key is written inside a `gsap.*(` or
 * timeline-method argument list (D-04, T-08-18).
 */
export const IMAGE_UNMASK = {
  clipFrom: 'inset(0 0 100% 0)',
  clipTo: 'inset(0)',
  innerScaleFrom: 1.15,
  innerScaleTo: 1,
  wrapperS: 0.9,
  innerS: 1.2,
} as const

/** The unmask's wrapper `from` state — the one object the wrapper `fromTo` call receives (D-04). */
export const IMAGE_UNMASK_WRAPPER_FROM = { clipPath: IMAGE_UNMASK.clipFrom } as const

/** The unmask's wrapper `to` state — spread into a hoisted vars object, so no literal key is written. */
export const IMAGE_UNMASK_WRAPPER_TO = { clipPath: IMAGE_UNMASK.clipTo } as const

/** The unmask's inner `from` state — the scale the slot's content settles out of. */
export const IMAGE_UNMASK_INNER_FROM = { scale: IMAGE_UNMASK.innerScaleFrom } as const

/** The unmask's inner `to` state — spread into a hoisted vars object. */
export const IMAGE_UNMASK_INNER_TO = { scale: IMAGE_UNMASK.innerScaleTo } as const

/**
 * The project image's hover row (row 6) — `microInteractions[image.hover]`, verbatim.
 *
 * `scaleTo` is the spec's declared value and is **not** a second transform source:
 * `--project-card-hover-image-scale` (1.04) remains the shared target and only the duration splits
 * (conflict #8). `ease` is a registry key (D-05).
 */
export const IMAGE_HOVER = {
  scaleTo: 1.04,
  durationS: 0.6,
  ease: 'ui',
} as const

/**
 * The persistent inner node's DOM-contract attribute — the selector the unmask's `clipPath` and
 * `image.hover`'s `scale` both address, so the two rows cannot drift.
 */
export const IMAGE_UNMASK_TARGET_ATTR = 'data-card-image-inner'

/**
 * The unmask's inner scale target — the persistent child the wrapper's `clip-path` reveals.
 *
 * It is a separate node from {@link IMAGE_UNMASK_TARGET_ATTR} because the spec gives the wrapper
 * and the inner two distinct properties (`clip-path` and `scale`), and both must survive a loaded
 * image (conflict #24).
 */
export const IMAGE_UNMASK_INNER_ATTR = 'data-card-image-content'
