'use client'

import gsap from 'gsap'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'

import { EASES } from '@/lib/motion/eases'
import { LENIS_ANCHOR_DURATION, LENIS_ANCHOR_OFFSET } from '@/lib/motion/tokens'
import { useLenis } from '@/providers/motion-provider'

/**
 * The `Ver experiência` CTA — a client leaf that scrolls through the phase's one engine (D-16).
 *
 * ── Why the `href` is always present, and `preventDefault()` is not ─────────────────────────
 * `fallbackMatrix.scrollEngine.reducedMotion` destroys Lenis, so under reduced motion — and with
 * JavaScript disabled, and before the engine has mounted — `useLenis()` returns `null` and the
 * browser performs its own anchor jump. `preventDefault()` therefore runs **only** inside the
 * branch where the engine actually handled the scroll; calling it unconditionally would leave the
 * control dead on every one of those paths (ABOUT-04, T-4-15).
 *
 * ── Why the offset and the ease are tokens ─────────────────────────────────────────────────
 * `tokens.ts` defers the `anchors: true` reconciliation to Phase 7, so the offset has to be the
 * shared `LENIS_ANCHOR_OFFSET` (−56, the shell overlap) rather than an implicit zero — offset 0
 * would land past the seam. The ease is the registry's `handoff` name, parsed into the function
 * Lenis expects; no raw ease string is written here.
 */

export function AboutCta() {
  const t = useTranslations('about')
  const lenis = useLenis()

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo('#experiencia', {
      offset: LENIS_ANCHOR_OFFSET,
      duration: LENIS_ANCHOR_DURATION,
      easing: gsap.parseEase(EASES.handoff.gsap),
    })
  }

  return (
    <a
      href="#experiencia"
      onClick={onClick}
      className="inline-flex min-h-[var(--touch-target)] w-fit items-center justify-center gap-2 rounded-[var(--radius-pill)] border-[length:var(--border-width-strong)] border-current px-[var(--pad-btn-x)] text-body-compact text-foreground"
    >
      {t('cta')}
      <ArrowRight aria-hidden="true" className="h-4 w-4" />
    </a>
  )
}
