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
 * One `IntersectionObserver` per `DOCK_SECTIONS` entry — **six**, not seven: the footer row in
 * `section.tsx` carries `anchor: undefined`, so the shell primitive emits no `id` for it and there
 * is nothing to observe. Each observer writes its own section's share of the reading band into a
 * per-index map; the map is then resolved to a single active index, and one write task lands
 * `data-active` on the sections plus `data-bg` and `data-dock-theme` on the header root.
 *
 * ── Why a coverage map rather than `isIntersecting` ────────────────────────────────────────
 * The six observers fire independently, so a single callback cannot see the whole picture. The
 * 45%/45% margins leave a 10% band at the viewport's centre, and several sections can sit in it at
 * once — the pinned ones in particular stack, so a short pinned stage stays in the band while the
 * tall stages after it scroll up over it. The tie rule is therefore explicit: the greatest
 * **non-zero** coverage wins, and on a tie the **later** section wins, because the later one is the
 * stage painted on top of the earlier ones — it is the one being read.
 *
 * ── Why the coverage is normalised by the BAND and not by the section ───────────────────────
 * `intersectionRatio` divides by the section's own height, which made a 2869px pinned stage score
 * 0.031 against a 846px stage's 0.106 even when both covered the whole band. Two of the six
 * sections (`projetos` and `experiencia`) could therefore never be marked: the capsule and the pill
 * stayed on `Skills` until `contato` arrived. Dividing the intersection by `rootBounds.height` —
 * the band the margins define — makes "covers the band" the unit, so the tie rule picks the stage
 * on top, which is the section the visitor is reading.
 *
 * ── `disconnect()` in both places ───────────────────────────────────────────────────────────
 * A root that has left the document can never report again, so its observer is disconnected inside
 * its own callback; the live set is disconnected in the effect's cleanup. A cleanup-only shape is
 * the `number-ticker.tsx` defect class — the `disconnect()`-in-both-places rule is what leaves six
 * observers rather than twelve across a React 19 Strict Mode double-invoke.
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

/** A closed-alphabet member, so `bg` can never leave `SECTION_BG_VALUES`. */
export type ActiveSectionBg = (typeof SECTION_BG_VALUES)[number]

export type ActiveSection = {
  activeIndex: number
  bg: ActiveSectionBg
}

export function useActiveSection(): ActiveSection {
  const [activeIndex, setActiveIndex] = useState<number>(INITIAL_ACTIVE_INDEX)
  const [bg, setBg] = useState<ActiveSectionBg>(SECTION_BG_VALUES[0])
  const ratios = useRef<number[]>([])
  const activeIndexRef = useRef<number>(INITIAL_ACTIVE_INDEX)

  // One effect, an empty dependency list: `DOCK_SECTIONS` is a module constant, so the six
  // observers are built once and never re-created per render — and the linter's own rule rejects an
  // outer-scope value as a dependency, which is the same fact stated from the other side.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(HEADER_ROOT_SELECTOR)
    const roots = DOCK_SECTIONS.map((entry) => document.getElementById(entry.anchor.slice(1)))
    const observers: IntersectionObserver[] = []
    ratios.current = DOCK_SECTIONS.map(() => 0)

    const resolveBg = (index: number): ActiveSectionBg => {
      const raw = roots[index]?.getAttribute(BG_ATTR)
      const narrowed = SECTION_BG_VALUES.find((value) => value === raw)
      return narrowed ?? SECTION_BG_VALUES[0]
    }

    const apply = (index: number): void => {
      const nextBg = resolveBg(index)
      for (let i = 0; i < roots.length; i += 1) {
        roots[i]?.setAttribute(ACTIVE_ATTR, i === index ? 'true' : 'false')
      }
      if (header) {
        header.setAttribute(BG_ATTR, nextBg)
        header.setAttribute(THEME_ATTR, nextBg)
      }
      activeIndexRef.current = index
      setActiveIndex((previous) => (previous === index ? previous : index))
      setBg((previous) => (previous === nextBg ? previous : nextBg))
    }

    const resolveActive = (): void => {
      let next = activeIndexRef.current
      let best = 0
      for (let i = 0; i < roots.length; i += 1) {
        const ratio = ratios.current[i]
        if (ratio > 0 && ratio >= best) {
          best = ratio
          next = i
        }
      }
      apply(next)
    }

    for (let index = 0; index < DOCK_SECTIONS.length; index += 1) {
      const root = roots[index]
      if (!root) continue
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            // The section's share of the reading band. `rootBounds` is the band the margins define,
            // and `intersectionRect` is already clipped to it, so a fully covered band reads 1 for
            // every stage in it and the tie rule picks the later (topmost) one.
            const band = entry.rootBounds?.height ?? 0
            ratios.current[index] =
              band > 0 ? entry.intersectionRect.height / band : entry.intersectionRatio
          }
          if (!root.isConnected) {
            observer.disconnect()
            return
          }
          resolveActive()
        },
        { rootMargin: ACTIVE_SECTION_ROOT_MARGIN },
      )
      observer.observe(root)
      observers.push(observer)
    }

    resolveActive()

    return () => {
      observers.forEach((observer) => observer.disconnect())
    }
  }, [])

  return { activeIndex, bg }
}
