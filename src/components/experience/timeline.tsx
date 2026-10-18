'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'

import {
  ENTRY_REVEAL,
  ENTRY_REVEAL_FROM,
  NODE_FOCUS,
  NODE_FOCUS_COMPANY_SHIFT_PX,
  RAIL_FILL,
} from '@/components/experience/experience-constants'
import { EASES } from '@/lib/motion/eases'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The timeline leaf — the rail, its `scaleY` fill, and the section's one scrubbed `ScrollTrigger`.
 *
 * ── The rail's parent is this root, never the section ─────────────────────────────────────────
 * The rail is `position: absolute` at `left: var(--timeline-rail-left)` inside this `relative`
 * root; the section's `<h2>` and eyebrow are **siblings** of this root, so no heading can ever meet
 * the rail — ROADMAP criterion 7's named risk is closed **structurally**, not by a media query
 * (Pitfall 12, A15).
 *
 * ── The fill is `scaleY` on a fixed-height rail ───────────────────────────────────────────────
 * The spec says "animate height", but `height` is absent from `ANIMATED_PROPERTY_ALLOWLIST`
 * (`phase-03-props.ts:65-103`) while `scaleY` is present at `:86`, and `performanceBudget.rules`
 * forbids width/height. The fill is `position: absolute; inset: 0; transform-origin: top;
 * transform: scaleY(p)` — `origin-top` is what makes it grow **downward** from the rail's top edge.
 * Because `scaleY` **is** allowlisted, the ordinary `fromTo(fill, { scaleY: 0 }, …)` form is
 * correct: **no raw `style.*` write and no section-local key constant is needed** (D-02, C4).
 *
 * ── The runtime node state reads the timeline's own smoothed progress ────────────────────────
 * The one trigger's `onUpdate` reads `tl.progress()` — the smoothed playhead the fill is actually
 * showing — never ScrollTrigger's raw `self.progress`, which leads the smoothed fill by up to the
 * `scrub` lag and would flip a node before the fill reached it (D-14, C10; Pitfall 14). The
 * payload's static 4 / 2 split is consumed only on the static path (the server's `data-state`).
 *
 * ── Reduced motion ────────────────────────────────────────────────────────────────────────────
 * The guard returns **before anything is created**: no trigger, no tween, no scroll-derived state
 * and no in-view scale. The fill renders at its natural state (no inline transform, i.e.
 * `scaleY(1)` — the spec's "rail fully filled" fallback) and the nodes render the payload's static
 * split. With JavaScript disabled the server output is the visible state (Pattern 4, A13).
 */
export function Timeline({ label, children }: { label: string; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return

      const root = rootRef.current
      const rail = railRef.current
      const fill = fillRef.current
      if (!root || !rail || !fill) return

      // One rect read per node at creation, never per frame (T-6-19).
      const railRect = rail.getBoundingClientRect()
      const railTop = railRect.top
      const railHeight = railRect.height
      const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-timeline-node]'))
      const entries = Array.from(root.querySelectorAll<HTMLElement>('[data-timeline-entry]'))
      const offsets = nodes.map((node) => node.getBoundingClientRect().top - railTop)

      // The entry rects are read once here so the in-view focus is pure arithmetic in `onUpdate`.
      const entryRects = entries.map((entry) => entry.getBoundingClientRect())
      const entryTops = entryRects.map((rect) => rect.top + window.scrollY)
      const entryHeights = entryRects.map((rect) => rect.height)
      const centred = entries.map(() => false)

      // Every tween vars object is hoisted above its call, so no object literal sits inside a
      // `gsap.*(` call's arguments and `phase-03-props.ts` extracts zero keys (T-6-20).
      const fillFrom = { scaleY: 0 }
      const fillTo = { scaleY: 1, ease: 'none', duration: 1 }
      const entryFrom = {
        ...ENTRY_REVEAL_FROM,
        duration: ENTRY_REVEAL.duration,
        stagger: ENTRY_REVEAL.stagger,
        ease: EASES.entrance.gsap,
      }
      const focusTo = {
        scale: NODE_FOCUS.scale,
        duration: NODE_FOCUS.duration,
        ease: EASES[NODE_FOCUS.ease].gsap,
        overwrite: 'auto' as const,
      }
      const focusRest = {
        scale: 1,
        duration: NODE_FOCUS.duration,
        ease: EASES[NODE_FOCUS.ease].gsap,
        overwrite: 'auto' as const,
      }
      const companyTo = {
        x: NODE_FOCUS_COMPANY_SHIFT_PX,
        duration: NODE_FOCUS.duration,
        ease: EASES[NODE_FOCUS.ease].gsap,
        overwrite: 'auto' as const,
      }
      const companyRest = {
        x: 0,
        duration: NODE_FOCUS.duration,
        ease: EASES[NODE_FOCUS.ease].gsap,
        overwrite: 'auto' as const,
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: RAIL_FILL.start,
          end: RAIL_FILL.end,
          scrub: RAIL_FILL.scrub,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          // Read the timeline's own smoothed progress, not the trigger's raw scroll fraction.
          const p = tl.progress()
          nodes.forEach((node, index) => {
            // Strict comparison: node 01's rail offset is 0, so `>=` would mark the newest role
            // permanently `past` at p = 0 and it could never read `active` on the runtime path
            // (WR-02). The fill grows downward from the rail's top edge, so a node is `past` only
            // once the fill has grown *strictly* past it — which is what "nodes fill when passed"
            // means, and what keeps the runtime path's start state agreeing with the payload's
            // newest-role-active intent.
            node.dataset.state = p * railHeight > offsets[index] ? 'past' : 'active'
          })

          const scrollY = window.scrollY
          const viewportCentre = window.innerHeight / 2
          entries.forEach((entry, index) => {
            const top = entryTops[index] - scrollY
            const height = entryHeights[index]
            const isCentred = Math.abs(top + height / 2 - viewportCentre) < height / 2
            if (isCentred === centred[index]) return
            centred[index] = isCentred
            const node = nodes[index]
            if (node) gsap.to(node, isCentred ? focusTo : focusRest)
            const company = entry.querySelector<HTMLElement>('p')
            if (company) gsap.to(company, isCentred ? companyTo : companyRest)
          })
        },
      })

      // The fill is the timeline's first child at position 0; the six entries reveal in parallel.
      tl.fromTo(fill, fillFrom, fillTo, 0)
      tl.from(entries, entryFrom, 0)

      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef} data-timeline className="relative w-full">
      <div
        ref={railRef}
        data-timeline-rail={''}
        aria-hidden="true"
        className="absolute top-[var(--timeline-rail-top)] left-[var(--timeline-rail-left)] h-full w-[var(--timeline-rail-width)] bg-[var(--timeline-track)]"
      >
        <div
          ref={fillRef}
          data-timeline-fill={''}
          aria-hidden="true"
          className="absolute inset-0 origin-top bg-tertiary"
        />
      </div>
      <ol
        aria-label={label}
        className="flex flex-col gap-[var(--timeline-entry-gap)] pl-[var(--timeline-entry-inset)]"
      >
        {children}
      </ol>
    </div>
  )
}
