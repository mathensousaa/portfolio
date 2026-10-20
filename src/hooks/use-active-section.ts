'use client'

import { useEffect, useRef, useState } from 'react'

import {
  ACTIVE_SECTION_ROOT_MARGIN,
  ACTIVE_SECTION_WRITES,
  DOCK_SECTIONS,
  DOCK_THEME_OUTPUT,
  SECTION_BG_VALUES,
} from '@/components/sections/dock-constants'

/**
 * The active-section detector (D-06, HEADER-03).
 *
 * ── What this hook owns ─────────────────────────────────────────────────────────────────────
 * One measurement over `DOCK_SECTIONS` — **six**, not seven: the footer row in `section.tsx` carries
 * `anchor: undefined`, so the shell primitive emits no `id` for it and there is nothing to measure.
 * Each pass computes every section's share of the reading band from its **live** rectangle, resolves
 * that map to a single active index, and lands one write task: `data-active` on the sections plus
 * `data-bg` and `data-dock-theme` on the header root.
 *
 * ── Why a live measurement and not an entry snapshot ────────────────────────────────────────
 * The first version of this hook read `entry.intersectionRect.height / entry.rootBounds.height`
 * inside an `IntersectionObserver` callback. That value is only ever delivered when a threshold is
 * crossed, so the map held the coverage **at the instant a section entered the band** — with the
 * default `threshold: [0]`, never again. Jumping to a section produced an entry at full coverage and
 * read correctly, which is why the phase's jump-based table looked right; wheeling through the page
 * produced `sobre 16/90`, `skills 76/90`, `projetos 16/90`, `experiencia 90/90`, `contato 61/90`,
 * because a later section could not overtake a share frozen when it entered. Three of three wheel
 * passes ended on the wrong section (`Skills` or `Experiência` at `contato`), and `projetos` was
 * skipped entirely.
 *
 * The measurement is therefore taken from the current geometry on every scroll and resize: the
 * answer is a property of where the viewport is, not of when something last crossed a line. Six
 * `getBoundingClientRect` reads per scroll event are cheap — the browser already coalesces scroll
 * events to one per frame, and nothing is written before them.
 *
 * ── Why the coverage is normalised by the BAND and not by the section ───────────────────────
 * `intersectionRatio` divides by the section's own height, which made a 2869px pinned stage score
 * 0.031 against a 846px stage's 0.106 even when both covered the whole band. Two of the six sections
 * (`projetos` and `experiencia`) could therefore never be marked. Dividing the overlap by the band's
 * own height makes "covers the band" the unit, so the tie rule picks the stage on top, which is the
 * section the visitor is reading.
 *
 * ── The tie rule, and the fallback ──────────────────────────────────────────────────────────
 * Several sections can sit in the band at once — the pinned ones in particular stack, so a short
 * pinned stage stays in the band while the tall stages after it scroll up over it. The rule is
 * explicit: the greatest **non-zero** coverage wins, and on a tie the **later** section wins, because
 * the later one is the stage painted on top of the earlier ones — it is the one being read.
 *
 * When nothing covers the band the visitor is inside a shell the dock does not track (the footer, at
 * the very bottom). The fallback is **measured too** — the last section that has begun, i.e. the one
 * whose top is above the band's bottom edge — rather than the previous index, which is what kept a
 * stale `Skills` on screen at the end of the page.
 *
 * ── One attach, one mirrored teardown ──────────────────────────────────────────────────────
 * A passive `scroll` and a passive `resize` listener, and a cleanup that removes exactly those two.
 * The passive flag is what keeps a measurement off the scroll's critical path; the mirrored removal
 * is what keeps a React 19 Strict Mode double-invoke from leaving a second pair behind — the
 * `number-ticker.tsx` defect class, restated for listeners now that no observer is built.
 *
 * ── Where the hook lives, and why ───────────────────────────────────────────────────────────
 * `src/hooks/`, never `src/lib/motion/`: the budget probe sums exactly three motion-layer paths, and
 * the spec's own `implementationFiles` paths for these two hooks are overridden by the 85-byte
 * routing rule (D-05, C10). Nothing here is charged.
 *
 * ── The progress measurement is retired (D-04) ──────────────────────────────────────────────
 * Phase 7 also measured the active section's own scroll fraction and wrote it as `--p` for the
 * dock's 96 × 3 fill. Phase 4 deletes the bar, so that measurement, its precision constant, its
 * passive `scroll` listener and the `progress` state all leave in the same change — a write path
 * whose only reader is gone is dead weight, not a spare (IN-01). What remains is the index and the
 * background, which are what the anchors' `aria-current`, the capsule and the theme rules read.
 *
 * ── Reduced motion ─────────────────────────────────────────────────────────────────────────
 * The detector still runs and still writes all three values: it animates nothing. No second
 * reduced-motion reader is opened here — `usePrefersReducedMotion()` in the provider is the one
 * reader, and this hook has no reason to consult it.
 */

/**
 * The three write targets, pinned to the DOM's own spellings at the type level.
 *
 * `dock-constants.ts` declares the contract (`ACTIVE_SECTION_WRITES` plus `DOCK_THEME_OUTPUT`) and
 * `scripts/probe/phase-07-dock.ts` asserts both the constants and the literals below, so a rename
 * on either side fails `tsc` or a committed clause rather than silently writing an attribute no
 * stylesheet keys off.
 */
const ACTIVE_ATTR: 'data-active' = ACTIVE_SECTION_WRITES.active
const BG_ATTR: 'data-bg' = ACTIVE_SECTION_WRITES.bg
const THEME_ATTR: 'data-dock-theme' = DOCK_THEME_OUTPUT

/** The one shared node every write lands on — the header root, found by its own state attribute. */
const HEADER_ROOT_SELECTOR = '[data-dock-state]'

/** The hero is the initial active entry. */
const INITIAL_ACTIVE_INDEX = 0

/** The percentage scale the spec's root margin is written in — the band's one denominator. */
const PERCENT = 100

/**
 * The reading band, derived from the spec's one root-margin string.
 *
 * `ACTIVE_SECTION_ROOT_MARGIN` is the spec's `'-45% 0px -45%'` verbatim: the band is the strip left
 * between 45% from the top and 45% from the bottom, so it begins at the first percentage and its
 * height is what the two insets leave. Parsing the declared string keeps the spec's own spelling the
 * single home — the 45 is never retyped here.
 */
const BAND = (() => {
  const [topInset] = ACTIVE_SECTION_ROOT_MARGIN.split(' ')
  const start = Math.abs(Number.parseFloat(topInset)) / PERCENT
  return { start, size: 1 - 2 * start }
})()

/** The listeners' options — `passive`, so a measurement can never block a scroll. */
const LISTENER_OPTIONS: AddEventListenerOptions = { passive: true }

/** A closed-alphabet member, so `bg` can never leave `SECTION_BG_VALUES`. */
export type ActiveSectionBg = (typeof SECTION_BG_VALUES)[number]

export type ActiveSection = {
  activeIndex: number
  bg: ActiveSectionBg
}

export function useActiveSection(): ActiveSection {
  const [activeIndex, setActiveIndex] = useState<number>(INITIAL_ACTIVE_INDEX)
  const [bg, setBg] = useState<ActiveSectionBg>(SECTION_BG_VALUES[0])
  const appliedIndex = useRef<number | null>(null)

  // One effect, an empty dependency list: `DOCK_SECTIONS` is a module constant, so the measurement
  // is wired once and never re-created per render — and the linter's own rule rejects an
  // outer-scope value as a dependency, which is the same fact stated from the other side.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(HEADER_ROOT_SELECTOR)
    const roots = DOCK_SECTIONS.map((entry) => document.getElementById(entry.anchor.slice(1)))

    const resolveBg = (index: number): ActiveSectionBg => {
      const raw = roots[index]?.getAttribute(BG_ATTR)
      const narrowed = SECTION_BG_VALUES.find((value) => value === raw)
      return narrowed ?? SECTION_BG_VALUES[0]
    }

    const apply = (index: number): void => {
      // Guarded, because the measurement runs once per scroll event: an unchanged index produces no
      // attribute write, no state update and no re-render of the header tree (T-7-10).
      if (appliedIndex.current === index) return
      appliedIndex.current = index
      const nextBg = resolveBg(index)
      for (let i = 0; i < roots.length; i += 1) {
        roots[i]?.setAttribute(ACTIVE_ATTR, i === index ? 'true' : 'false')
      }
      if (header) {
        header.setAttribute(BG_ATTR, nextBg)
        header.setAttribute(THEME_ATTR, nextBg)
      }
      setActiveIndex(index)
      setBg(nextBg)
    }

    const measure = (): void => {
      const viewport = window.innerHeight
      const bandTop = viewport * BAND.start
      const bandBottom = bandTop + viewport * BAND.size
      const bandHeight = bandBottom - bandTop
      let next = INITIAL_ACTIVE_INDEX
      let best = 0
      // The fallback's own measurement: the last section whose top has passed the band's bottom
      // edge is the one the viewport has already begun, which is where a footer-only band belongs.
      let begun = INITIAL_ACTIVE_INDEX
      for (let i = 0; i < roots.length; i += 1) {
        const root = roots[i]
        if (!root) continue
        const rect = root.getBoundingClientRect()
        if (rect.top <= bandBottom) begun = i
        const overlap = Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop)
        const ratio = overlap > 0 && bandHeight > 0 ? overlap / bandHeight : 0
        if (ratio > 0 && ratio >= best) {
          best = ratio
          next = i
        }
      }
      apply(best > 0 ? next : begun)
    }

    measure()
    window.addEventListener('scroll', measure, LISTENER_OPTIONS)
    window.addEventListener('resize', measure, LISTENER_OPTIONS)

    // Only `capture` affects a removal, and both listeners are registered with it defaulted to false,
    // so the teardown takes no options object — the DOM's own removal signature accepts only that.
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return { activeIndex, bg }
}
