/**
 * The header's section-local constants — the uncharged half of the Phase 7 token split (D-03).
 *
 * A value that exactly one section's client leaf reads is a section-local named constant, even when
 * a GSAP tween config or a `lenis.scrollTo` option reads it; `src/lib/motion/tokens.ts` holds only
 * values shared across sections or phases. The budget probe sums exactly three motion-layer paths,
 * so `src/components/sections/` is outside the charged set — which is why the nav geometry, the
 * dock-state contract and the anchor-call descriptor live here rather than in the motion layer.
 *
 * Directive-free and runtime-import-free, exactly like `tokens.ts` and `eases.ts`: it holds plain
 * numbers and strings only, so a Server Component and a CommonJS probe can both read it. The two
 * imports below are a value re-export from an import-light module and a type-only import, which is
 * the shape `skills-constants.ts` already uses — no `gsap`, no `react`, no `next/*`.
 */

import { LENIS_ANCHOR_DURATION, LENIS_ANCHOR_OFFSET } from '@/lib/motion/tokens'
import { NAV_ITEMS } from '@/lib/presentation/nav'

export { NAV_ITEMS }

/** Milliseconds in one second — the one ms→s conversion this phase's leaves share (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The nav's item count, derived from the shipped list rather than restated (ROADMAP criterion 1). */
export const NAV_ITEM_COUNT = NAV_ITEMS.length

/**
 * The dock-state contract, as the one attribute name and the two closed state values (D-01).
 *
 * The `<header>` root carries `data-dock-state`; its `<nav>` child carries `data-dock-nav`, the
 * items' wrapper `data-dock-items` and the dock's contents `data-dock-contents`, but those three are
 * CSS-and-markup strings with no reader in `src/` — a constant nobody reads is not a contract, so
 * they were deleted rather than left naming themselves (IN-01). The morph is a CSS `transition`
 * keyed off the state attribute this file does declare.
 */
export const DOCK_STATE_ATTR = 'data-dock-state'
export const DOCK_STATE_TOP = 'top'
export const DOCK_STATE_DOCKED = 'docked'

/** The spec's `scrollY > 80` morph threshold, in CSS pixels — the one home; no CSS twin is declared. */
export const DOCK_TRIGGER_PX = 80

/**
 * The two children of the dock's contents that take no room in the row's own width.
 *
 * The capsule and the tooltip are absolutely positioned, so they contribute nothing to the pill's
 * width — but they still report an `offsetWidth`, so a width summed over "the children" would grow
 * every time the capsule was placed. The two selectors are declared here rather than re-typed in
 * `dock.tsx` because `phase-07-dock` pins each `data-dock-*` attribute name to exactly one site in
 * that component, and a second literal would read as a second rendered node.
 */
export const DOCK_ABSOLUTE_SELECTORS: readonly string[] = [
  '[data-dock-capsule]',
  '[data-dock-tooltip]',
]

/**
 * The anchor-call descriptor — the one shape every nav anchor click reads (`anchorNavigation`).
 *
 * `offset` and `durationS` are **re-exported** from `tokens.ts`, never retyped: this file contains
 * neither the `-56` literal nor the `1.2` literal, exactly as `about-cta.tsx` does not. `ease` is a
 * **registry key** into `eases.ts`, never a raw ease string (D-05).
 */
export const ANCHOR_NAV = {
  offset: LENIS_ANCHOR_OFFSET,
  durationS: LENIS_ANCHOR_DURATION,
  ease: 'handoff',
} as const

/** The focus target's `tabindex`, the spec's `tabindex -1` verbatim (D-11). */
export const ANCHOR_FOCUS_TABINDEX = -1

/** The five headed shells' id suffix — `#top` is the hero's own id and carries no suffix. */
export const ANCHOR_HEADING_SUFFIX = '-heading'

/**
 * The hero's anchor, which is its own focus target because shell 1 has no `-heading` id.
 *
 * The hero shell therefore carries `ANCHOR_FOCUS_TABINDEX` itself (`section.tsx`, gated on the first
 * shell): a `<section>` is not focusable without it, so the `Home` item's mandated focus move would
 * otherwise be a silent no-op (WR-02).
 */
export const ANCHOR_TOP_TARGET = '#top'

/**
 * The `focus()` options — `preventScroll` is **load-bearing** (conflict #8).
 *
 * Without it the browser scrolls the heading into view, which destroys the −56px landing the same
 * click just produced.
 */
export const ANCHOR_FOCUS_OPTIONS = { preventScroll: true } as const

/**
 * The focus timer's belt, in milliseconds — `LENIS_ANCHOR_DURATION` (1.2s) plus a 100ms margin.
 *
 * The focus move cannot depend on the React call's `onComplete` firing: Lenis's own document-level
 * handler runs second, does not honour `defaultPrevented`, and replaces the in-flight closure.
 */
export const ANCHOR_SETTLE_FALLBACK_MS = 1300

/**
 * The expanded capsule's one input: the six tracked section ids, mapped to a nav item index.
 *
 * ── One table, one meaning (D-03) ──────────────────────────────────────────────────────────
 * The capsule marks the section being read, never the item being pointed at, so the detector's
 * section index is resolved to a nav index through this table and through nothing else. The key set
 * is `DOCK_SECTIONS`' six ids in full, and since the nav now carries all six shells the mapping is
 * the identity — the table stays a table rather than an arithmetic shortcut, because it is what
 * makes "one declared resolver" true and what a probe reads.
 */
export const NAV_CAPSULE_SECTION_INDEX: Readonly<Record<string, number>> = {
  hero: 0,
  sobre: 1,
  skills: 2,
  projetos: 3,
  experiencia: 4,
  contato: 5,
}

/**
 * The indicator's motion values, unchanged by this phase.
 *
 * `NAV_INDICATOR_EASE_CSS` is the spec's **own** bezier, carried verbatim from **both** rows that
 * give it — `components.header.top.navPill.indicator.transition` and
 * `microInteractions[nav.indicator.slide].timing.css`. Its CSS twin is `--nav-indicator-ease`, and
 * the two strings must stay equal; that mirror is **not** `--ease-ui`, because the two strings
 * differ and the spec gives this one (C12's sibling mechanism).
 */
export const NAV_INDICATOR_DURATION_S = 0.35

/** The indicator's bezier, verbatim from both spec rows. CSS twin: `--nav-indicator-ease`. */
export const NAV_INDICATOR_EASE_CSS = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

/**
 * The label tint — `components.header.top.navPill.hover` read at run time (D-03).
 *
 * Idle labels sit at the theme's muted content token and the hovered one rises to full cream over
 * the spec's `150ms`, and **nothing else moves**. The superseded `microInteractions[nav.item.hover]`
 * row carried a `1px` underline and a `y 0 -> -1px` lift over `220ms`; both values are retired with
 * it, so a descriptor here cannot be read back as an underline height or a lift. The duration's CSS
 * twin is `--nav-label-tint-duration`.
 */
export const NAV_LABEL_TINT = {
  durationMs: 150,
  from: 'mutedForeground',
  to: 'primary',
} as const

/**
 * The pointer-capability gate the item hover and the magnet both read.
 *
 * The spec's `fallbackMatrix[microInteractions].mobile` is "no hover states (tap = active)", so the
 * hover utilities are attached only when this query matches. It is the same string
 * `hero-constants.ts` names as `POINTER_QUERY`, restated here because the header owns its own
 * contract rather than reaching across sections.
 */
export const NAV_HOVER_QUERY = '(hover: hover) and (pointer: fine)'

/**
 * The one proximity-magnify model, applied to both header states (D-05).
 *
 * ── One model, two containers ──────────────────────────────────────────────────────────────
 * `s = 1 + amplitude · exp(-(d / radiusPx)²)` from the pointer to each item's **centre**, smoothed
 * toward that target at `smoothing` per frame. `liftPx` is the rise at the peak. The compact dock
 * and the expanded nav both read these four numbers through `useProximityMagnify`; neither keeps a
 * copy, so the two states cannot drift into two models. The spec row this is asserted against is
 * `components.header.hover.magnify` — the same four values, deep-equal.
 *
 * ── Why the radius is 100px and not the retired 72px ───────────────────────────────────────
 * `microInteractions[nav.item.hover]`'s `1 + 0.35 · exp(-(d/72)²)` scaled only a 20px glyph inside
 * a fixed 44px anchor, so the row never widened. The v11 model widens the influence to 100px
 * precisely because it now displaces real boxes: 44px items reach ~59.4px at the peak.
 */
export const MAGNIFY = {
  amplitude: 0.35,
  radiusPx: 100,
  liftPx: 3,
  smoothing: 0.18,
} as const

/**
 * The attribute the hook sets on the row while the pointer is inside it.
 *
 * It is the **only** thing the stylesheet needs to know: `src/globals.css` keys one override on it
 * so the per-frame width writes are not smoothed a second time by the morph's own transition. The
 * hook owns the single write and the single removal; no component writes it.
 */
export const MAGNIFY_ATTR = 'data-magnify'

/** The width at which the pill and its fixed item widths begin — the magnify's third gate (D-11). */
export const MAGNIFY_MIN_WIDTH_QUERY = '(min-width: 768px)'

/**
 * Which boxes participate, per state (D-05).
 *
 * The item is the element whose real width and height are written, and the glyph is the mark inside
 * it that scales with the box. Both are declared here rather than typed at the two call sites so the
 * "which boxes take part" contract has one home, exactly like the model's four numbers.
 */
export const MAGNIFY_NAV_ITEM_SELECTOR = '[data-nav-item]'

/**
 * The mark inside each expanded item, and the attribute it is found by.
 *
 * `data-nav-label` is a real DOM contract — `globals.css`'s reduced-motion belt already keys on it —
 * so the one name is declared here and the selector is **derived** from it. `navbar-link.tsx` reads
 * the constant for the attribute it writes, which is what makes "the mark that scales with the box"
 * one declaration rather than a string typed in three files.
 */
export const MAGNIFY_NAV_GLYPH_ATTR = 'data-nav-label'
export const MAGNIFY_NAV_GLYPH_SELECTOR = `[${MAGNIFY_NAV_GLYPH_ATTR}]`

export const MAGNIFY_DOCK_ITEM_SELECTOR = '[data-dock-link]'
export const MAGNIFY_DOCK_GLYPH_SELECTOR = 'svg'

/**
 * The `ms` logo's own three typographic values (conflict #1).
 *
 * No role provides 36px, and `01-UI-SPEC.md` forbids composing a size/weight/tracking utility with
 * a role class. `logo.tsx` is classified "Project-local, not registry", so it declares its own
 * three values — the `number-ticker` / `text-fill` precedent — and takes no `text-*` role class.
 * They are written inline as a style, so no CSS variable is added for them.
 */
export const LOGO_SIZE_PX = 36
export const LOGO_WEIGHT = 800
export const LOGO_TRACKING = '-0.06em'

/**
 * The two DOM contract names the top state's markup and the stylesheet agree on.
 *
 * `data-nav-indicator` is the decorative sliding layer and `data-nav-link` is one item's real
 * anchor. A JSX attribute name has to be written literally, so these names are declared here for the
 * contract's sake and the markup spells them out — the same shape the dock's four attribute names
 * already use.
 *
 * `data-cv-top` used to be declared here too, as `CV_TOP_ATTR`. Phase 8 makes that attribute an
 * **opt-in prop** on the magnet wrapper (conflict #25), so the attribute name now lives at the two
 * places that actually carry it — the wrapper's conditional spread and the CV instance's call site.
 * Nothing consumed the constant, and no probe asserts it; keeping it would have left a third file in
 * the tree naming an attribute that must appear in exactly two.
 */
export const NAV_INDICATOR_ATTR = 'data-nav-indicator'
export const NAV_LINK_ATTR = 'data-nav-link'

/**
 * Set on the indicator by its first placement, so the marker is not painted before it has a box.
 *
 * The spec's per-item widths are gone (`nav.ts` records why), so the marker's geometry is a
 * measurement taken in an effect rather than a value the render can compute. Until that
 * measurement lands the marker is `opacity: 0`; without this attribute the transition would animate
 * a 350ms sweep out of a zero-width box on every page load.
 */
export const NAV_INDICATOR_PLACED_ATTR = 'data-nav-indicator-placed'

/**
 * The magnetic CV affordance (HEADER-01, conflict #6, #7).
 *
 * `MAGNET.ease` is a **registry key** into `eases.ts`, never a raw ease string: D-07 gives `magnetic`
 * no `css` member, so the release is a GSAP tween reading `EASES[MAGNET_RELEASE_EASE].gsap`
 * (`power3.out`) while the wrapper's CSS `transition` carries the pointer-out reset through
 * `var(--magnet-ease)`. Two mechanisms, one registry, no coined bezier.
 *
 * `MAGNET_TARGETS` names the spec's four `microInteractions[magnetic.button].targets` entries as the
 * four carriers' `data-magnet-target` values. Phase 7 recorded the CV-only narrowing as *this*
 * phase's work (conflict #7 there); Phase 8 performs the widening, so the set is now the spec's own
 * closed four-name set rather than a strict subset of it — a recorded deferral being paid, not a
 * reversal. `MAGNET_TARGET_ATTR` is the attribute name those carriers use, so the closed set and the
 * DOM have one home each and the probe reads both rather than retyping either.
 */
export const MAGNET = {
  strength: 0.35,
  durationS: 0.2,
  ease: 'magnetic',
  scale: 1.03,
} as const

/** The magnet's strength, the spec's `(cursor - center) * 0.35`. CSS twin: `--magnet-strength`. */
export const MAGNET_STRENGTH = 0.35

/** The magnet's hover scale target. CSS twin: `--magnet-scale`. */
export const MAGNET_SCALE = 1.03

/**
 * The magnet's displacement ceiling, in CSS pixels.
 *
 * ── Why a ceiling, and why ten ────────────────────────────────────────────────────────────────
 * The spec's formula is `(cursor − center) × 0.35` with no cap, which is correct for the three
 * targets it was designed against: a 44px CV pill, a project's arrow, a back-to-top button. The
 * fourth target is `contact-actions`, which is not a button but the whole labelled row — 1296px
 * wide at 1440 — so its centre sits 600px from either end and a pointer on the first button pulls
 * the wrapper 210px sideways. That is not a magnet, it is a shove: the row leaves the section, the
 * GitHub anchor goes off-screen and none of the three controls can be clicked, which is exactly
 * what the owner reported.
 *
 * The displacement is therefore clamped to a distance small enough to read as a pull and small
 * enough that the target never leaves the pointer's reach. Ten pixels is about one glyph height:
 * visible on a small button, and harmless on a full-width row.
 */
export const MAGNET_MAX_SHIFT_PX = 10

/** The release ease, as a **registry key** — never the raw `power3.out` string. */
export const MAGNET_RELEASE_EASE = 'magnetic'

/** The release's duration in seconds, the spec's `0.2`. CSS twin: `--magnet-duration`. */
export const MAGNET_RELEASE_DURATION_S = 0.2

/** The magnet's scope: the spec's closed four-name target set (MOTION-05, conflict #10). */
export const MAGNET_TARGETS = [
  'cv-button',
  'contact-actions',
  'project-arrow',
  'back-to-top',
] as const

/** The carriers' attribute name — the closed set and the DOM read this one home (MOTION-05). */
export const MAGNET_TARGET_ATTR = 'data-magnet-target'

/**
 * The language toggle's post-navigation reset delay, in milliseconds (IN-05).
 *
 * `router.push` resolves before the new locale's document has swapped, so the control stays
 * `disabled` / `aria-busy` for one short beat and the reset is scheduled rather than immediate.
 * Named here rather than left as a bare literal in a computation (CONVENTIONS (c)); the toggle
 * clears the handle on unmount, so the timer cannot fire into a re-rendered tree.
 */
export const LANG_TOGGLE_RESET_MS = 100
