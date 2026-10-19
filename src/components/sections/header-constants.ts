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
 * The spec's per-item pill measurements, derived from `NAV_ITEMS[].width` — never a second literal.
 *
 * `nav.ts:10-12` records that `width` is layout, not API data; the `md+` item widths and the
 * sliding indicator's `translateX`/`width` targets both read it through this derivation.
 */
export const NAV_ITEM_WIDTHS = NAV_ITEMS.map((item) => item.width)

/**
 * The dock-state contract, as attribute names and the two closed state values (D-01).
 *
 * The `<header>` root carries `data-dock-state`; the `<nav>` child carries `data-dock-nav`; the
 * items' wrapper carries `data-dock-items` and the dock's own contents wrapper carries
 * `data-dock-contents`. The morph is a CSS `transition` keyed off these attributes, so the names
 * are a contract between the two components and `src/globals.css`.
 */
export const DOCK_STATE_ATTR = 'data-dock-state'
export const DOCK_STATE_TOP = 'top'
export const DOCK_STATE_DOCKED = 'docked'
export const DOCK_NAV_ATTR = 'data-dock-nav'
export const DOCK_ITEMS_ATTR = 'data-dock-items'
export const DOCK_CONTENTS_ATTR = 'data-dock-contents'

/** The spec's `scrollY > 80` morph threshold, in CSS pixels (CSS twin: `--dock-trigger-px`). */
export const DOCK_TRIGGER_PX = 80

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

/** The hero's anchor, which is its own focus target because shell 1 has no `-heading` id. */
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
