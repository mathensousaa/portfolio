'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { PROGRESS_MIN } from '@/components/sections/dock-constants'
import {
  DOCK_STATE_DOCKED,
  DOCK_STATE_TOP,
  DOCK_TRIGGER_PX,
} from '@/components/sections/header-constants'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The dock-state writer and the progress bar's one write path (D-06, HEADER-03).
 *
 * ── The state attribute's writer ────────────────────────────────────────────────────────────
 * A **passive** `window` scroll listener flips `data-dock-state` at the spec's 80px crossing. It is
 * deliberately not a second engine subscription: `phase-03-raf.ts` counts the exact
 * `lenis.on('scroll', ScrollTrigger.update)` needle once, and a second subscription to the one
 * Lenis engine is the defect that count exists to catch. It is not a `ScrollTrigger` either — the
 * phase's new-trigger budget is zero (C7).
 *
 * ── Why the write is guarded ────────────────────────────────────────────────────────────────
 * The handler compares the crossing boolean against the last value it wrote and returns early when
 * they agree, so a full page pass produces a bounded number of attribute writes rather than one per
 * frame (T-7-10). The listener is `{ passive: true }` so it can never block a scroll.
 *
 * ── The bar ─────────────────────────────────────────────────────────────────────────────────
 * The track is a fixed 96×3 element and the fill is an absolutely-positioned child; the fill is
 * written **only** through `gsap.quickSetter(fill, 'scaleX')` — never `width`, never `height`.
 * `@/components/ui/progress` animates width and is disqualified twice, so it is not imported here.
 * No frame source is started: `requestAnimationFrame(` is banned across `src/`, so the GSAP setter
 * is the only permitted driver.
 *
 * ── Reduced motion ──────────────────────────────────────────────────────────────────────────
 * The state attribute still flips — the dock is a state, not a motion — but the setter is never
 * created and never called, so the bar renders at its measured value with no interpolation.
 */

/** The docked crossing's listener options — `passive`, so the handler can never block a scroll. */
const SCROLL_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true }

export type ScrollProgressOptions = {
  rootRef: RefObject<HTMLElement | null>
  fillRef: RefObject<HTMLElement | null>
  progress: number
}

export function useScrollProgress({ rootRef, fillRef, progress }: ScrollProgressOptions): void {
  const reducedMotion = usePrefersReducedMotion()
  const docked = useRef<boolean | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const write = (): void => {
      const next = window.scrollY > DOCK_TRIGGER_PX
      if (next === docked.current) return
      docked.current = next
      root.dataset.dockState = next ? DOCK_STATE_DOCKED : DOCK_STATE_TOP
    }

    write()
    window.addEventListener('scroll', write, SCROLL_LISTENER_OPTIONS)
    // Only `capture` affects a removal, and the listener is registered with it defaulted to false,
    // so the teardown takes no options object — the DOM's own removal signature accepts only that.
    return () => window.removeEventListener('scroll', write)
  }, [rootRef])

  useEffect(() => {
    const fill = fillRef.current
    if (!fill || reducedMotion) return
    const setScaleX = gsap.quickSetter(fill, 'scaleX')
    setScaleX(Math.max(PROGRESS_MIN, progress))
  }, [fillRef, progress, reducedMotion])
}
