'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'

import { EASES } from '@/lib/motion/eases'
import {
  PERCENT_BASE,
  REVEAL_ATTRIBUTE,
  REVEAL_ATTRIBUTE_VALUE,
  REVEAL_DEFAULTS,
  WILL_CHANGE_DURING_TWEEN,
} from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'
import { cn } from '@/lib/utils'

/**
 * True when the element's top has already crossed its trigger line, so its reveal has fired.
 *
 * A `once: true` trigger created past its own start self-completes during its own initialisation,
 * and a reduced-motion flip reverts and rebuilds every primitive's context in a single commit — the
 * re-creation path that crashes ScrollTrigger's refresh at a scrolled position (CR-01). Past its
 * start the element is already in its `to` state, so no trigger is created and nothing is left
 * hidden.
 */
function hasPassedStart(target: HTMLElement, threshold: number): boolean {
  return target.getBoundingClientRect().top < window.innerHeight * (threshold / PERCENT_BASE)
}

/**
 * The generic transform/opacity reveal — a client leaf a Server Component composes directly.
 *
 * ── Why the animation-context hook, and not a raw effect ────────────────────────────────────
 * `src/components/sections/entrance-screen.tsx` is the repo's existing GSAP precedent and it
 * uses a raw `useEffect` with no autorevert. That is the shape this phase replaces, not one to
 * copy forward: `useGSAP` reverts every tween and scroll trigger this component creates on
 * unmount and on a dependency change, so a Strict Mode double-invoke cannot leave a second
 * tween behind. Do not reintroduce the raw-effect form here.
 *
 * ── Why nothing is ever left hidden ────────────────────────────────────────────────────────
 * `children` render verbatim, so a Server Component's already-rendered heading passes through
 * without entering the client module graph. The server output is the *visible* state; only the
 * script applies the `from` state, so with JavaScript disabled every wrapped element is legible
 * (`fallbackMatrix.textSystem.noJs` — "plain text"). Under reduced motion this effect returns
 * before creating anything, so no tween and no `from` state is ever applied — "nothing left
 * hidden" is a property of this file rather than of each future call site.
 */

export type RevealProps = {
  /** Fire the reveal once and leave it in its `to` state. */
  once?: boolean
  /** The `from` vertical offset, in CSS pixels. */
  y?: number
  /** The `from` delay, in seconds. */
  delay?: number
  /**
   * The tween's duration, in seconds. Optional and additive: a caller that omits it gets
   * `REVEAL_DEFAULTS.duration` exactly as before, so no existing call site changes. Sobre passes
   * `SOBRE_REVEAL.durationS` (0.6) — the spec's own `600ms` — without re-deciding the primitive.
   */
  duration?: number
  /** The viewport percentage at which the trigger fires (the spec's `top 82%`). */
  threshold?: number
  className?: string
  children: ReactNode
}

export function Reveal({
  once = true,
  y,
  delay,
  duration,
  threshold,
  className,
  children,
}: RevealProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return
      const target = rootRef.current
      if (!target) return
      if (hasPassedStart(target, threshold ?? REVEAL_DEFAULTS.threshold)) return

      gsap.from(target, {
        y: y ?? REVEAL_DEFAULTS.y,
        opacity: 0,
        duration: duration ?? REVEAL_DEFAULTS.duration,
        delay: delay ?? REVEAL_DEFAULTS.delay,
        ease: EASES[REVEAL_DEFAULTS.ease].gsap,
        onStart: () => {
          target.style.willChange = WILL_CHANGE_DURING_TWEEN
        },
        onComplete: () => {
          target.style.willChange = ''
        },
        // `onComplete` alone leaks the hint: a killed tween (the reduced-motion toggle reverting
        // this context, or a route change unmounting the leaf) never completes, and GSAP's
        // context revert cannot undo a property written straight to `style`. Clearing on interrupt
        // is what keeps the hint inside the active tween (spec `performanceBudget.rules`).
        onInterrupt: () => {
          target.style.willChange = ''
        },
        scrollTrigger: {
          trigger: target,
          start: `top ${threshold ?? REVEAL_DEFAULTS.threshold}%`,
          once,
        },
      })
    },
    {
      scope: rootRef,
      // Every prop the callback reads is a dependency, so a parent that changes one gets the old
      // tween reverted and a new one built from the new values. `exhaustive-deps` cannot see
      // through `useGSAP`, so lint will not catch a prop left out of this list.
      dependencies: [reducedMotion, y, delay, duration, threshold, once],
      revertOnUpdate: true,
    },
  )

  return (
    <div
      ref={rootRef}
      data-slot="reveal"
      {...{ [REVEAL_ATTRIBUTE]: REVEAL_ATTRIBUTE_VALUE }}
      className={cn(className)}
    >
      {children}
    </div>
  )
}
