'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'

import { EASES } from '@/lib/motion/eases'
import {
  REVEAL_ATTRIBUTE,
  REVEAL_ATTRIBUTE_VALUE,
  REVEAL_DEFAULTS,
  WILL_CHANGE_DURING_TWEEN,
} from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'
import { cn } from '@/lib/utils'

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
  /** The viewport percentage at which the trigger fires (the spec's `top 82%`). */
  threshold?: number
  className?: string
  children: ReactNode
}

export function Reveal({ once = true, y, delay, threshold, className, children }: RevealProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion) return
      const target = rootRef.current
      if (!target) return

      gsap.from(target, {
        y: y ?? REVEAL_DEFAULTS.y,
        opacity: 0,
        duration: REVEAL_DEFAULTS.duration,
        delay: delay ?? REVEAL_DEFAULTS.delay,
        ease: EASES[REVEAL_DEFAULTS.ease].gsap,
        onStart: () => {
          target.style.willChange = WILL_CHANGE_DURING_TWEEN
        },
        onComplete: () => {
          target.style.willChange = ''
        },
        scrollTrigger: {
          trigger: target,
          start: `top ${threshold ?? REVEAL_DEFAULTS.threshold}%`,
          once,
        },
      })
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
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
