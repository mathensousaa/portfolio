/**
 * The fallback declaration — every motion system the site ships, on every fallback axis (MOTION-06).
 *
 * The spec's `interactionArchitecture.fallbackMatrix` has **eight** systems across **four** fallback
 * axes. This phase implements exactly one of them (`scrollEngine`) plus the text system's
 * reduced-motion path; the other six belong to the pile, entrance, cursor, handoff, micro-interaction
 * and header phases. Declaring all eight now — while this phase implements one — is what lets the
 * accessibility-and-hardening phase audit its fallbacks against a typed declaration rather than
 * inventing one. This module is that declaration surface: the consumer is the Phase 8 audit, and
 * `scripts/probe/phase-03-fallback.ts` compares every cell below against the approved spec at run
 * time, so a paraphrase fails rather than shipping as a silently different promise.
 *
 * Directive-free and import-free on purpose. It holds typed data, not prose — a `Record<string,
 * string>` would satisfy TypeScript while letting a row drop an axis, which is the exact failure
 * this module exists to make impossible. It is also inside the motion byte budget's own-module
 * clause, so it carries no dependency at all.
 */

/** The four fallback axes the spec's matrix declares, in the spec's own key order. */
export const FALLBACK_AXES = ['reducedMotion', 'mobile', 'lowEnd', 'noJs'] as const

/** One fallback axis — derived from {@link FALLBACK_AXES} so the two can never drift apart. */
export type FallbackAxis = (typeof FALLBACK_AXES)[number]

/** The eight motion systems the spec's matrix covers, in the spec's own row order. */
export const FALLBACK_SYSTEMS = [
  'scrollEngine',
  'sectionHandoff',
  'entranceSequence',
  'textSystem',
  'cursorSystem',
  'dragSystem',
  'microInteractions',
  'dockMorph',
] as const

/** One motion system — derived from {@link FALLBACK_SYSTEMS}. */
export type FallbackSystem = (typeof FALLBACK_SYSTEMS)[number]

/**
 * One system's declared fallback.
 *
 * The `Record<FallbackAxis, string>` shape requires **every** axis to be present and non-empty, so a
 * row that leaves a fallback path undeclared does not compile.
 */
export type FallbackRow = Record<FallbackAxis, string>

/**
 * The declaration: one entry per system, every cell the approved spec's own wording verbatim.
 *
 * Keyed by `FallbackSystem` rather than held in an array, so a **missing or duplicated** system is a
 * compile error and not only a probe failure — which is the guarantee this module's header claims,
 * and the half a `readonly FallbackRow[]` annotation left to `scripts/probe/phase-03-fallback.ts`
 * alone.
 *
 * A cell is a promise about what a visitor on that fallback path sees, so none is summarised and
 * none is left empty.
 */
export const FALLBACK_MATRIX: Record<FallbackSystem, FallbackRow> = {
  scrollEngine: {
    reducedMotion: 'destroy Lenis, native scroll',
    mobile: 'Lenis active but syncTouch false',
    lowEnd: 'same as mobile',
    noJs: 'native scroll, fully readable',
  },
  sectionHandoff: {
    reducedMotion: 'plain stacked document (keep the -56px overlap, drop scale/blur/darken)',
    mobile: 'keep it, but drop blur (darken overlay only)',
    lowEnd: 'translate + darken only',
    noJs: 'static stack',
  },
  entranceSequence: {
    reducedMotion: '200ms page fade',
    mobile: 'same steps, curtain shortened to 400ms',
    lowEnd: 'skip curtain',
    noJs: 'content visible immediately',
  },
  textSystem: {
    reducedMotion: 'no split, instant visibility',
    mobile: 'lines only (no per-char)',
    lowEnd: 'opacity fade',
    noJs: 'plain text',
  },
  cursorSystem: {
    reducedMotion: 'native cursor',
    mobile: 'never mounts',
    lowEnd: 'never mounts if frames < 50fps for 1s',
    noJs: 'native cursor',
  },
  dragSystem: {
    reducedMotion: 'static pile',
    mobile: 'static pile + tap-to-highlight',
    lowEnd: 'static pile',
    noJs: 'static pile via inline styles',
  },
  microInteractions: {
    reducedMotion: 'hover color/underline changes only, 120ms',
    mobile: 'no hover states (tap = active)',
    lowEnd: 'same',
    noJs: 'CSS :hover only',
  },
  dockMorph: {
    reducedMotion: 'appear/disappear instantly',
    mobile: 'dock shown, morph simplified',
    lowEnd: 'same',
    noJs: 'static header',
  },
}

/**
 * The `hero.display` row's non-split marker — the leading token of the spec's own `split` field.
 *
 * Carried as a declared value rather than left as an omission, so criterion 3's "the hero title is
 * deliberately never split" is greppable as a statement. It is the leading token, not the full
 * phrase: the spec's field reads `NONE — do not SplitText the hero title`, whose remainder is an
 * instruction rather than part of the marker.
 */
export const HERO_DISPLAY_SPLIT = 'NONE'

/**
 * The `hero.display` row's reason, the spec's wording **verbatim**.
 *
 * A paraphrase here would ship a promise that differs from the approved one, so
 * `scripts/probe/phase-03-fallback.ts` compares this string by exact equality against the spec.
 */
export const HERO_DISPLAY_SPLIT_REASON =
  'the title renders as 3 pixel-aligned masked layers (base / mid / core). Splitting one layer desynchronizes the others.'

// Note, deliberately not data: a balanced text-wrap declaration interferes with clean splitting, so a
// later phase must not add `text-wrap: balance` to a heading a reveal targets. Nothing else in the
// milestone will catch it — this line is the only record of the interaction.
