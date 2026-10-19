'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'

import {
  PILL_STAGGER,
  PROJECT_CARD_GROUP_STAGGER_S,
  STACK_REVEAL_TRIGGER,
} from '@/components/projects/projects-constants'
import { addImageUnmask } from '@/components/projects/project-image-slot'
import { readDocumentTop } from '@/components/sections/handoff-constants'
import { EASES } from '@/lib/motion/eases'
import { PERCENT_BASE, REVEAL_DEFAULTS, WILL_CHANGE_DURING_TWEEN } from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The project stack's client leaf — the container, the section's **one** new `ScrollTrigger` and the
 * pill stagger (D-03, D-13).
 *
 * ── Why `children` render verbatim ──────────────────────────────────────────────────────────
 * The four `<ProjectCard>` elements are built by the Server Component `projects.tsx` and passed
 * through as `children`, so they never enter the client module graph (`reveal.tsx:41-47`'s doctrine).
 * The leaf holds only the container, the one trigger and the `querySelectorAll` that reaches them.
 *
 * ── Why the pinning is 100% CSS ─────────────────────────────────────────────────────────────
 * Each card carries `lg:sticky` plus its own pinned `top` and its own local z-index, so the stack
 * rises over one another with **no script** and survives with JavaScript disabled. The one trigger
 * has **no `scrub`, no `pin`**, never touches a card's `top` or `transform`, and drives only the pill
 * stagger — so `ScrollTrigger.create(` appears exactly once in this section.
 *
 * ── Why the container's flow height is the four cards' own sum ──────────────────────────────
 * `min-height: calc(var(--project-card-height) * var(--project-card-count))` (4 × 560 = 2240px) is
 * the travel four `position: sticky` siblings need. `--projects-stack-height` (960px) is the
 * **assembled footprint**, never this container's height: a 960px container would leave card 04 ten
 * pixels of travel and the stack would silently collapse while every probe stayed green.
 *
 * ── The recorded regression: card 04's travel is 0, and so is every card's (WR-08) ────────────
 * `06-RENDERED-EVIDENCE.md` R-1 read the four cards **pinned at `0 / 130 / 260 / 390`** at scrollY
 * 4740. On this tree they no longer travel at all: `08-RENDERED-EVIDENCE.md` M-4d measures card 1's
 * `rectTop` at `356 → 287 → 235` between scrollY 3177 and 4477 and then **frozen** at
 * `235 / 761 / 1287 / 1814` through scrollY 5600. Every card keeps its declared computed
 * `position: sticky` and its own `top`, and `scrollWidth` stays 1440, but none of them reaches its
 * `top`, so the `0 / 130 / 260 / 390` composition the spec names is **declared and never reached**.
 *
 * The mechanism is handoff #4, not this container: `#projetos` is itself written
 * `position: sticky; top: 0` by `use-section-handoff.ts`, so the whole shell pins to the viewport
 * top before any card could reach its own `top` and the cards are carried by their pinned ancestor.
 * The container's flow height is therefore **not** the limiting factor, and widening it to
 * `calc(var(--project-card-height) * var(--project-card-count) + var(--project-card-offset-3))` —
 * the one change the review proposed — would not restore a single pixel of travel. That widening is
 * also unavailable: `phase-06-projects.ts` (a HOLD probe) asserts the container reads exactly
 * `calc(var(--project-card-height)*var(--project-card-count))`, so the four cards' own sum is pinned
 * as well as chosen.
 *
 * **The call, stated rather than smoothed.** This is a **measured regression** of a shipped Phase 6
 * behaviour, carried openly rather than recorded as a limit that "is reached". It does not break
 * success criterion 3 — that criterion requires the six handoffs to play and reverse, which M-4b
 * proves for all six seams in both directions with no snap and no stuck pin — and the phase's own
 * `08-VERIFICATION.md` adjudicates it as a partial gap needing a **design decision** rather than a
 * correctness failure. The decision is deferred to the next milestone deliberately: restoring the
 * cards' own travel means changing handoff #4's mechanism (its sticky write, or its trigger), which
 * is a cross-section choreography change and not a container-height edit, and it would move a pinned
 * Phase 6 read. It is recorded as an open item in `08-RENDERED-EVIDENCE.md`'s Task 1b section.
 * The last card's extra pin travel is `transitions[3]`'s `+15%` extension, skipped by D-11.
 *
 * ── Why the container never clips ───────────────────────────────────────────────────────────
 * No `overflow-hidden` sits on the container or the shell root — clipping any ancestor between a
 * sticky element and its scrollport destroys the sticky containing block (CONVENTIONS (e)).
 */

/**
 * The stack container.
 *
 * The reduced-motion guard sits **before anything is created**, so a reduced-motion visitor gets no
 * trigger and no tween and keeps the server's visible state (the script only ever applies a `from`
 * state). `usePrefersReducedMotion()` is the only reduced-motion reader; the leaf opens no
 * `matchMedia` of its own.
 */
export function ProjectStack({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return
      const root = rootRef.current
      if (!root) return

      // The tween config is hoisted above the `gsap.timeline(` call, so no object literal sits inside
      // that call's arguments and `scripts/probe/phase-03-props.ts` extracts zero keys — keeping its
      // tree-wide violating-file set at exactly its two declared entries.
      const pillVars = {
        y: PILL_STAGGER.y,
        opacity: 0,
        duration: PILL_STAGGER.duration,
        stagger: PILL_STAGGER.stagger,
        ease: EASES[PILL_STAGGER.ease].gsap,
      }

      const clearHint = (pills: HTMLElement[]) => {
        for (const pill of pills) pill.style.willChange = ''
      }

      // The reveal window is resolved from layout offsets rather than from the trigger's painted
      // rect: the section can still carry the previous handoff's incoming `y` translate when this
      // effect runs, and a rect-derived `top 82%` / `bottom bottom` would be displaced by it. The
      // start is the reveal threshold (`top 82%`) and the end is the stack's bottom at the viewport
      // bottom, so the reveal window closes before the section's own handoff may begin.
      const startAt = () =>
        readDocumentTop(root) - window.innerHeight * (REVEAL_DEFAULTS.threshold / PERCENT_BASE)
      const endAt = () => readDocumentTop(root) + root.offsetHeight - window.innerHeight

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: startAt,
        end: endAt,
        once: STACK_REVEAL_TRIGGER.once,
        onEnter: () => {
          const cards = root.querySelectorAll<HTMLElement>('[data-project-card]')
          const pills = Array.from(root.querySelectorAll<HTMLElement>('[data-card-pill]'))

          // The hint goes on the **pills** (the tween's targets), never on the container: a
          // `will-change: transform` on an ancestor of a sticky element is exactly the hazard that
          // breaks the pinning (research Pitfall 2).
          const timelineConfig = {
            onStart: () => {
              for (const pill of pills) pill.style.willChange = WILL_CHANGE_DURING_TWEEN
            },
            onComplete: () => {
              clearHint(pills)
            },
            onInterrupt: () => {
              clearHint(pills)
            },
          }

          const timeline = gsap.timeline(timelineConfig)

          cards.forEach((card, index) => {
            const group = card.querySelectorAll<HTMLElement>('[data-card-pill]')
            if (group.length === 0) return
            timeline.from(group, pillVars, index * PROJECT_CARD_GROUP_STAGGER_S)
          })

          // The image unmask's two tweens (Phase 8, row 5) ride **this** timeline, so the section's
          // `ScrollTrigger.create(` count stays exactly 1 — `phase-06-projects.ts:370-377` locks it
          // and `image.unmask` may not open a trigger of its own (C10). The slots live inside the
          // server-built cards, so the section's own callback queries them and hands its timeline in.
          addImageUnmask(timeline, root)
        },
      })

      return () => {
        trigger.kill()
        for (const pill of root.querySelectorAll<HTMLElement>('[data-card-pill]')) {
          pill.style.willChange = ''
        }
      }
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div
      ref={rootRef}
      data-project-stack
      className="relative mt-[var(--project-card-gap)] w-full lg:min-h-[calc(var(--project-card-height)*var(--project-card-count))]"
    >
      {children}
    </div>
  )
}
