'use client'

import { useEffect, useRef, useState } from 'react'

import {
  ACTIVE_SECTION_ROOT_MARGIN,
  ACTIVE_SECTION_WRITES,
  DOCK_SECTIONS,
  DOCK_THEME_OUTPUT,
  PROGRESS_MAX,
  PROGRESS_MIN,
  SECTION_BG_VALUES,
} from '@/components/sections/dock-constants'

/**
 * The active-section detector (D-06, HEADER-03).
 *
 * ── What this hook owns ─────────────────────────────────────────────────────────────────────
 * One `IntersectionObserver` per `DOCK_SECTIONS` entry — **six**, not seven: the footer row in
 * `section.tsx` carries `anchor: undefined`, so the shell primitive emits no `id` for it and there
 * is nothing to observe. Each observer writes its own section's ratio into a per-index map; the
 * map is then resolved to a single active index, and one write task lands `data-active` on the
 * sections plus `data-bg`, `data-dock-theme` and `--p` on the header root.
 *
 * ── Why a ratio map rather than `isIntersecting` ────────────────────────────────────────────
 * The six observers fire independently, so a single callback cannot see the whole picture. The
 * 45%/45% margins leave a 10% band at the viewport's centre, and two sections can sit in it at
 * once. The tie rule is therefore explicit: the greatest **non-zero** ratio wins, and on a tie the
 * **later** section wins, because that is the one being scrolled into.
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
 * ── Reduced motion ─────────────────────────────────────────────────────────────────────────
 * The detector still runs and still writes all four values: it animates nothing. No second
 * reduced-motion reader is opened here — `usePrefersReducedMotion()` in the provider is the one
 * reader, and this hook has no reason to consult it.
 *
 * ── The progress write ─────────────────────────────────────────────────────────────────────
 * `--p` is the **active section's own** progress, `(viewportCentre − sectionTop) / sectionHeight`
 * clamped to `[PROGRESS_MIN, PROGRESS_MAX]` and rounded, written as a **unitless number** so
 * `scaleX()` can read it. The observer fires when a section crosses the band rather than while it
 * travels through it, so the same measurement rides a passive `scroll` listener — one read and one
 * write per scroll event, with the React state updated only when the rounded value actually moves.
 */

/**
 * The four write targets, pinned to the DOM's own spellings at the type level.
 *
 * `dock-constants.ts` declares the contract (`ACTIVE_SECTION_WRITES` plus `DOCK_THEME_OUTPUT`) and
 * `scripts/probe/phase-07-dock.ts` asserts both the constants and the literals below, so a rename
 * on either side fails `tsc` or a committed clause rather than silently writing an attribute no
 * stylesheet keys off.
 */
const ACTIVE_ATTR: 'data-active' = ACTIVE_SECTION_WRITES.active
const BG_ATTR: 'data-bg' = ACTIVE_SECTION_WRITES.bg
const PROGRESS_VAR: '--p' = ACTIVE_SECTION_WRITES.progress
const THEME_ATTR: 'data-dock-theme' = DOCK_THEME_OUTPUT

/** The one shared node every write lands on — the header root, found by its own state attribute. */
const HEADER_ROOT_SELECTOR = '[data-dock-state]'

/** The progress value's precision, so a sub-pixel scroll delta does not re-render the dock. */
const PROGRESS_STEP = 1000

/** The hero is the initial active entry, and the only one whose label omits the index prefix. */
const INITIAL_ACTIVE_INDEX = 0

/** A closed-alphabet member, so `bg` can never leave `SECTION_BG_VALUES`. */
export type ActiveSectionBg = (typeof SECTION_BG_VALUES)[number]

export type ActiveSection = {
  activeIndex: number
  progress: number
  bg: ActiveSectionBg
}

export function useActiveSection(): ActiveSection {
  const [activeIndex, setActiveIndex] = useState<number>(INITIAL_ACTIVE_INDEX)
  const [progress, setProgress] = useState<number>(PROGRESS_MIN)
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

    const clampProgress = (value: number): number =>
      Math.min(PROGRESS_MAX, Math.max(PROGRESS_MIN, value))

    const roundProgress = (value: number): number =>
      Math.round(value * PROGRESS_STEP) / PROGRESS_STEP

    const measureProgress = (index: number): number => {
      const root = roots[index]
      if (!root) return PROGRESS_MIN
      const rect = root.getBoundingClientRect()
      // A zero-height section is a real state — an un-laid-out or `display: none` root — and dividing
      // by it yields `Infinity`, or `NaN` when `rect.top` also equals the viewport centre. The clamp
      // does not sanitise either (`Math.min(1, Math.max(0, NaN))` is `NaN`), so an unguarded divide
      // would write `--p: NaN` and `aria-valuenow={NaN}` — an invalid ARIA value and an invalid
      // `scaleX()` argument (WR-04). The section's own progress is therefore undefined at zero
      // height and resolves to the clamp's lower bound.
      if (!rect.height) return PROGRESS_MIN
      const viewportCentre = window.innerHeight / 2
      return roundProgress(clampProgress((viewportCentre - rect.top) / rect.height))
    }

    const resolveBg = (index: number): ActiveSectionBg => {
      const raw = roots[index]?.getAttribute(BG_ATTR)
      const narrowed = SECTION_BG_VALUES.find((value) => value === raw)
      return narrowed ?? SECTION_BG_VALUES[0]
    }

    const apply = (index: number): void => {
      const nextBg = resolveBg(index)
      const nextProgress = measureProgress(index)
      for (let i = 0; i < roots.length; i += 1) {
        roots[i]?.setAttribute(ACTIVE_ATTR, i === index ? 'true' : 'false')
      }
      if (header) {
        header.setAttribute(BG_ATTR, nextBg)
        header.setAttribute(THEME_ATTR, nextBg)
        header.style.setProperty(PROGRESS_VAR, String(nextProgress))
      }
      activeIndexRef.current = index
      setActiveIndex((previous) => (previous === index ? previous : index))
      setBg((previous) => (previous === nextBg ? previous : nextBg))
      setProgress((previous) => (previous === nextProgress ? previous : nextProgress))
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
            ratios.current[index] = entry.intersectionRatio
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

    const onScroll = (): void => {
      if (!header) return
      const nextProgress = measureProgress(activeIndexRef.current)
      header.style.setProperty(PROGRESS_VAR, String(nextProgress))
      setProgress((previous) => (previous === nextProgress ? previous : nextProgress))
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    resolveActive()

    return () => {
      // Only `capture` affects a removal, and the listener is registered with it defaulted to false,
      // so the teardown takes no options object — the DOM's own removal signature accepts only that.
      window.removeEventListener('scroll', onScroll)
      observers.forEach((observer) => observer.disconnect())
    }
  }, [])

  return { activeIndex, progress, bg }
}
