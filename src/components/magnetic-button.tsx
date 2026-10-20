'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'

import {
  MAGNET_MAX_SHIFT_PX,
  MAGNET_RELEASE_DURATION_S,
  MAGNET_RELEASE_EASE,
  MAGNET_SCALE,
  MAGNET_STRENGTH,
  NAV_HOVER_QUERY,
} from '@/components/sections/header-constants'
import { EASES } from '@/lib/motion/eases'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The magnetic wrapper — a section-local client leaf in an **uncharged** directory (D-04).
 *
 * ── Why this file is here and not in `src/components/motion/` ───────────────────────────────
 * The spec's own `implementationFiles` path for the magnet sits in a **charged** directory, against
 * the phase's measured headroom. The same routing rule that moved Phase 4's and Phase 6's leaves
 * applies: a value only this section reads lives in `src/components/sections/`, so the charged
 * motion layer stays byte-untouched.
 *
 * ── The wrapper ALWAYS mounts; only the magnet's BEHAVIOUR is gated ─────────────────────────
 * On the CV instance the wrapper is the `data-cv-top` carrier, and the stylesheet's docked rule plus
 * both built-output clauses read that attribute out of the **prerendered** documents. An SSR pass has
 * no viewport and no media state, so a wrapper that unmounted below `md` or under reduce would leave
 * `data-cv-top` absent from both documents and the docked-hide rule with nothing to hide. Below `md`
 * or under `prefers-reduced-motion: reduce` **no pointer listener is attached and no transform is
 * ever written** — the spec's `microInteractions[magnetic.button].fallback.reducedMotion` is "no
 * magnet", read verbatim as a statement about behaviour rather than about the DOM node — and the
 * affordance then renders bare, still a real anchor at `min-height: var(--touch-target)`.
 *
 * ── `data-cv-top` is an OPT-IN PROP, never a hardcoded attribute (conflict #25) ──────────────
 * This component is now reused at the spec's four `magnetic.button` targets, and three of them are
 * unrelated controls. A hardcoded `data-cv-top` would put the attribute on the contact actions row,
 * the project arrow and the back-to-top as well — so `globals.css`'s
 * `[data-dock-state='docked'] [data-cv-top] { opacity: 0; visibility: hidden }` rule would **hide**
 * all three whenever the dock is docked, and its `[data-cv-top] [data-nav-item]::before` rule would
 * apply where it has no business. The attribute is therefore rendered only when a caller passes the
 * `cvTop` prop, which exactly one site does, so each prerendered document still carries exactly one
 * `data-cv-top`. Nothing else about the wrapper changed: the `data-slot`, the single
 * `[transition:transform_var(--magnet-duration)_var(--magnet-ease)]` utility, the always-mounted
 * `<span>` and the absence of any field visual are all held.
 *
 * ── Two mechanisms, one registry, no coined bezier (conflict #6) ─────────────────────────────
 * `pointermove` writes the transform as a **raw style write** — never a tween key, the
 * `hero-pointer-overlay.tsx` `writeTransform` precedent — while the wrapper's CSS `transition`
 * carries the spec's own `cvButton.magnet.transition` ("transform 200ms ease-out") through
 * `var(--magnet-duration)` and `var(--magnet-ease)`. The **release** is a GSAP tween reading the
 * registry key `MAGNET_RELEASE_EASE` (`power3.out`), because D-07 gives `magnetic` no `css` member
 * and a CSS transition cannot read the registry. No bezier is invented for `magnetic`.
 *
 * ── One `matchMedia`, and no second reduced-motion reader ───────────────────────────────────
 * The reduced-motion preference comes from the provider's `usePrefersReducedMotion()`, which is the
 * one reader in the repo; this leaf opens exactly **one** `matchMedia` — the pointer-capability gate,
 * paired with its `change` listener (the `hero-pointer-overlay.tsx` shape). Both pointer listeners
 * are removed in the effect's cleanup, so no listener can outlive the gate or the component.
 *
 * ── The field visual is not rendered ────────────────────────────────────────────────────────
 * `cvButton.magnet.fieldVisual` ("dashed 220px circle + 14px cream dot") is marked "(spec board
 * only)" — a mockup annotation, not a shipped layer. No dashed circle, no dot and no SVG exists here.
 */

export type MagneticButtonProps = ComponentProps<'span'> & {
  /** Opt in to the `data-cv-top` carrier attribute (conflict #25). */
  cvTop?: boolean
}

export function MagneticButton({ className, children, cvTop, ...props }: MagneticButtonProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [pointerCapable, setPointerCapable] = useState(false)
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const releaseRef = useRef<gsap.core.Tween | null>(null)

  // The one pointer-capability read, paired with its `change` listener (the `use-mobile.ts` shape).
  useEffect(() => {
    const query = window.matchMedia(NAV_HOVER_QUERY)
    const onChange = () => setPointerCapable(query.matches)
    query.addEventListener('change', onChange)
    setPointerCapable(query.matches)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const enabled = pointerCapable && !reducedMotion

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!enabled || !wrapper) return

    const onPointerMove = (event: PointerEvent) => {
      // A move during the release tween takes the transform back over, so the tween is killed
      // rather than left to fight the raw write for the same property.
      releaseRef.current?.kill()
      const rect = wrapper.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      // The displacement is clamped per axis: the spec's formula has no ceiling because it was
      // written for 44px controls, and `contact-actions` is a full-width row whose centre is
      // hundreds of pixels from either end (MAGNET_MAX_SHIFT_PX records the measurement).
      const shiftX = Math.max(
        -MAGNET_MAX_SHIFT_PX,
        Math.min(MAGNET_MAX_SHIFT_PX, dx * MAGNET_STRENGTH),
      )
      const shiftY = Math.max(
        -MAGNET_MAX_SHIFT_PX,
        Math.min(MAGNET_MAX_SHIFT_PX, dy * MAGNET_STRENGTH),
      )
      wrapper.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(${MAGNET_SCALE})`
    }

    const onPointerLeave = () => {
      releaseRef.current = gsap.to(wrapper, {
        x: 0,
        y: 0,
        scale: 1,
        duration: MAGNET_RELEASE_DURATION_S,
        ease: EASES[MAGNET_RELEASE_EASE].gsap,
      })
    }

    wrapper.addEventListener('pointermove', onPointerMove)
    wrapper.addEventListener('pointerleave', onPointerLeave)
    return () => {
      wrapper.removeEventListener('pointermove', onPointerMove)
      wrapper.removeEventListener('pointerleave', onPointerLeave)
      releaseRef.current?.kill()
    }
  }, [enabled])

  return (
    <span
      ref={wrapperRef}
      data-slot="magnetic-button"
      {...(cvTop ? { 'data-cv-top': '' } : {})}
      className={cn(
        'inline-flex [transition:transform_var(--magnet-duration)_var(--magnet-ease)]',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
