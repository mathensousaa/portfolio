'use client'

import gsap from 'gsap'
import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { MouseEvent } from 'react'

import { MagneticButton } from '@/components/magnetic-button'
import { BACK_TO_TOP } from '@/components/sections/footer-constants'
import { EASES } from '@/lib/motion/eases'
import { useLenis } from '@/providers/motion-provider'

/**
 * The footer's back-to-top — a client leaf that scrolls through the phase's one engine (D-16,
 * CONTACT-03).
 *
 * ── Why the `href` is always present, and `preventDefault()` is not ────────────────────────────
 * `fallbackMatrix.scrollEngine.reducedMotion` destroys Lenis, so under reduced motion — and with
 * JavaScript disabled, and before the engine has mounted — `useLenis()` returns `null` and the
 * browser performs its own `#top` jump. `preventDefault()` therefore runs **only** inside the branch
 * where the engine actually handled the scroll; calling it unconditionally would leave the control
 * dead on every one of those paths (T-6-26, A8).
 *
 * ── Why `#top` needs no landing correction ─────────────────────────────────────────────────────
 * `LENIS_CONFIG.anchors: true` installs Lenis's own document-level anchor interception at zero, which
 * is exactly the right landing for `#top` — so the pre-existing interception is harmless here and
 * `BACK_TO_TOP` carries no correction member. Recorded rather than left silent, so no reader mistakes
 * this for a second instance of `WINDOWS.md` entry 16 (the `#experiencia` CTA, whose −56px correction
 * is inert and belongs to Phase 7).
 *
 * ── Why the ease is a registry key ─────────────────────────────────────────────────────────────
 * `BACK_TO_TOP.ease` names a member of `eases.ts` and is parsed into the function Lenis expects, so no
 * raw ease string is written here. The scroll-plugin path is never used and never registered.
 */

export function BackToTop() {
  const t = useTranslations('footer')
  const lenis = useLenis()

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) return
    event.preventDefault()
    lenis.scrollTo(BACK_TO_TOP.target, {
      duration: BACK_TO_TOP.durationS,
      easing: gsap.parseEase(EASES[BACK_TO_TOP.ease].gsap),
    })
  }

  return (
    // One of the four enumerated `link.underline.reveal` carriers (Phase 8, row 4): the row's
    // `::after` rule **is** the underline, so no `hover:underline` utility sits here and the element
    // never carries two underlines.
    //
    // The anchor is also the magnet's back-to-top target (Phase 8, row 3 / MOTION-05). This site does
    // not opt into `cvTop`, so the wrapper carries no `data-cv-top` and the docked-hide rule cannot
    // reach it (conflict #25). The anchor adds no competing transition utility of its own: the
    // wrapper's own transform transition is the only one on a magnet target, and a second one would
    // fight it.
    <MagneticButton>
      <a
        href="#top"
        onClick={onClick}
        data-back-to-top
        data-link-underline
        data-magnet-target="back-to-top"
        className="inline-flex min-h-[var(--touch-target)] items-center justify-center gap-2 text-mono-tiny text-muted-foreground"
      >
        {/* The label carries its own arrow (the message string ends in "↑"), so the icon is the
            mobile-only form: below `md` the control is a bigger arrow on its own, which is what a
            footer's back-to-top looks like on a phone. */}
        <span className="hidden md:inline">{t('backToTop')}</span>
        <ArrowUp aria-hidden="true" className="size-6 md:hidden" />
      </a>
    </MagneticButton>
  )
}
