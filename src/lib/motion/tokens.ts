/**
 * The motion number registry — the single home for every motion value (D-08).
 *
 * Directive-free and import-free: it holds plain numbers and strings only, so a
 * Server Component and a CommonJS probe can both read it without dragging a runtime
 * in. Deliberately NOT CSS custom properties — a GSAP tween config cannot read a CSS
 * variable, so the numbers have to live in TypeScript.
 *
 * Phases 4-8 import from here; nothing retypes a value this module exports.
 * Kept prose-lean on purpose: the budget probe charges this file's comment-stripped
 * bytes against a budget with roughly 5 KB of headroom.
 */

/**
 * The spec's `scrollEngine.notes.anchors` offset, in CSS pixels.
 *
 * Declared **above** {@link LENIS_CONFIG} because that object is a top-level literal evaluated at
 * module load, so this constant has to exist before the object is constructed. Phase 7 (HEADER-04)
 * reconciled the two in one recorded amendment: the config's `anchors` member is now the object
 * form carrying this offset, so Lenis's own document-level handler applies the −56 landing instead
 * of 0. The reconciliation and its measurement are cited in `.planning/WINDOWS.md` entry 16, which
 * recorded the deferral.
 */
export const LENIS_ANCHOR_OFFSET = -56

/**
 * The spec's `scrollEngine.notes.anchors` duration, in seconds. Same anchor-call concern as the
 * offset, and declared above {@link LENIS_CONFIG} for the same reason.
 */
export const LENIS_ANCHOR_DURATION = 1.2

/**
 * The seven scroll-engine config values, the spec's `scrollEngine.config` verbatim (D-02).
 *
 * `anchors` is the **object form**, never the bare `true`: the bare flag installs Lenis's own
 * document-level anchor interception with offset 0, and that handler runs after React's and does
 * not honour `event.defaultPrevented`, so it would replace every call site's landing with a zero
 * one. The object carries **both** keys — `duration` is not optional, because without it the
 * winning call falls through both of Lenis's `typeof` branches to `lerp` and the landing degrades
 * from the spec's ~1.2s to an asymptotic approach.
 */
export const LENIS_CONFIG = {
  lerp: 0.09,
  wheelMultiplier: 1,
  touchMultiplier: 1.5,
  smoothWheel: true,
  syncTouch: false,
  anchors: { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION },
  autoRaf: false,
} as const

/**
 * The GSAP ticker's documented lag-smoothing defaults, restored by the provider's
 * cleanup so the Strict Mode double-invoke leaves the global ticker as it found it.
 */
export const LAG_SMOOTHING_MS = 500

/** The second half of the ticker's documented lag-smoothing defaults. */
export const LAG_SMOOTHING_FRAMES = 33

/** `heading.reveal` — the only variant with a two-level stagger, because it splits lines and chars. */
export const HEADING_REVEAL = {
  duration: 1,
  charStagger: 0.02,
  lineStagger: 0.08,
  trigger: 'top 82%, once',
} as const

/** `heading.serifAccent` — the italic accent word's own tween. `delay` is the spec's numeric 0.15s. */
export const SERIF_ACCENT_REVEAL = {
  duration: 1.1,
  stagger: 0.035,
  delay: 0.15,
} as const

/** `paragraph.reveal` — splits lines only, so its stagger applies to lines. */
export const PARAGRAPH_REVEAL = {
  duration: 0.9,
  stagger: 0.06,
} as const

/** `eyebrow.reveal` — splits chars, and is the one variant that tweens with the `ui` ease. */
export const EYEBROW_REVEAL = {
  duration: 0.5,
  stagger: 0.02,
} as const

/** `timeline.entry.reveal` — no split declared; the rail fill owns its trigger. */
export const TIMELINE_ENTRY_REVEAL = {
  duration: 0.7,
  stagger: 0.08,
} as const

/**
 * The spec's per-variant `from` geometry, keyed by the `SplitReveal` variant union (D-10).
 *
 * Every value is the spec row's own `from` block, and none is the generic wrapper's 24px offset: a
 * masked line only reads as a mask when it travels at least its own height, which is why the
 * heading slides a full line-height (`yPercent: 100`) with the spec's 5° rotation. The serif accent
 * keeps the spec's 4° skew and `paragraph.reveal` its 120 %, and the two rows the spec gives a fixed
 * pixel offset (`eyebrow.reveal` 6px, `timeline.entry.reveal` 24px) keep those.
 *
 * Phases 4-8 read this map too; `SplitReveal` is its only consumer today, and
 * `scripts/probe/phase-03-primitives.ts` compares every entry against the spec at run time.
 */
export const REVEAL_FROM = {
  heading: { yPercent: 100, rotation: 5 },
  serifAccent: { yPercent: 100, skewY: 4, opacity: 0 },
  paragraph: { yPercent: 120, opacity: 0 },
  eyebrow: { y: 6, opacity: 0 },
  timelineEntry: { y: 24, opacity: 0 },
} as const

/** `hero.display`'s unmask duration in milliseconds. The hero title is never split (see `SplitReveal`). */
export const HERO_DISPLAY_UNMASK_MS = 900

/** The spec's blur cap in CSS pixels. Blur is desktop-only and never exceeds this. */
export const BLUR_CAP_PX = 6

/** The viewport width at which the spec's blur becomes permitted, in CSS pixels. */
export const BLUR_MIN_VIEWPORT_PX = 1024

/** The only value ever written to `will-change`, and only for the duration of an active tween. */
export const WILL_CHANGE_DURING_TWEEN = 'transform'

/** The reveal roots' marker attribute. Paired with {@link REVEAL_ATTRIBUTE_VALUE}. */
export const REVEAL_ATTRIBUTE = 'data-reveal'

/** The marker attribute's value — a static literal, never interpolated into a selector. */
export const REVEAL_ATTRIBUTE_VALUE = 'true'

/** The reduced-motion media query, resolved once in the provider and reused by the CSS belt. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Applied once through `ScrollTrigger.defaults` so every trigger, now and in Phases 4-8,
 * rereads its recorded start values when the trigger positions are recomputed.
 */
export const SCROLLTRIGGER_DEFAULTS = {
  invalidateOnRefresh: true,
} as const

/** The spec's `performanceBudget.jsBudget` — the motion layer's ceiling, in bytes. */
export const MOTION_BUDGET_BYTES = 60 * 1024

/**
 * The base of every viewport-percentage value in this module, in percent.
 *
 * Named rather than written inline because the reveal primitives convert a threshold percentage
 * into the pixel line their trigger fires on, and CONVENTIONS (c) bans a bare number in a
 * computation.
 */
export const PERCENT_BASE = 100

/**
 * The generic reveal wrapper's defaults — `Reveal`'s optional props fall back to these.
 *
 * Phases 4-8 read these too; `Reveal` is the one consumer today. `ease` is a registry KEY
 * from `eases.ts`, never a raw ease string, and this module stays import-free, so the key is
 * a literal here and the registry lookup happens at the call site. `threshold` is the
 * viewport percentage at which the trigger fires — the spec's own `top 82%`.
 */
export const REVEAL_DEFAULTS = {
  y: 24,
  delay: 0,
  threshold: 82,
  duration: 0.9,
  ease: 'entrance',
} as const

/** The hero→Sobre section handoff, transition #1 only (D-13) — Phase 8 generalizes this block. */
export const SEAM = {
  containerScaleTo: 0.96,
  yPx: -40,
  incomingFromVh: 60,
  layersStaggerS: 0.04,
  scrubS: 0.6,
  scrollSpanVh: 100,
  darkenTo: 0.35,
  blurToPx: BLUR_CAP_PX,
  transformOrigin: 'center top',
  flashlightCollapseTo: 0,
} as const

/** The entrance's nav-stagger target — Phase 7's header rework keeps the same hook (D-11). */
export const NAV_STAGGER_SELECTOR = '[data-nav-item]'
