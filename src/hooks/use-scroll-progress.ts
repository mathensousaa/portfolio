'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import {
  DOCK_STATE_DOCKED,
  DOCK_STATE_TOP,
  DOCK_TRIGGER_PX,
} from '@/components/sections/header-constants'

/**
 * The dock-state writer (D-06, HEADER-03).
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
 * ── The progress bar is gone ────────────────────────────────────────────────────────────────
 * Phase 7's second effect created a `gsap.quickSetter(fill, 'scaleX')` and wrote the retired 96 × 3
 * track. Phase 4 deletes the bar (D-04) and the fill had no other consumer, so the setter, its
 * element ref, the reduced-motion reader it needed and the `progress` input all leave with it: this
 * hook is now exactly one guarded passive listener and nothing else. The `--p` custom property the
 * setter's band depended on has neither a writer nor a reader anywhere in the tree.
 */

/** The docked crossing's listener options — `passive`, so the handler can never block a scroll. */
const SCROLL_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true }

export type ScrollProgressOptions = {
  rootRef: RefObject<HTMLElement | null>
}

export function useScrollProgress({ rootRef }: ScrollProgressOptions): void {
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
}
