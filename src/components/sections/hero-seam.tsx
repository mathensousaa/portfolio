'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'

import { HERO_COLLAPSE_VAR } from '@/components/sections/hero-constants'
import { EASES } from '@/lib/motion/eases'
import { BLUR_MIN_VIEWPORT_PX, SEAM } from '@/lib/motion/tokens'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The hero→Sobre seam — the phase's one scrubbed `ScrollTrigger`, hero-local and uncharged (D-13).
 *
 * ── What this file is, and what it deliberately is not ──────────────────────────────────────
 * Section-handoff transition #1 only. `src/lib/motion/use-section-handoff.ts` stays Phase 8's
 * (MOTION-02) — it is not built here. The trigger is created once, is inherently reversible
 * because it is scrubbed (no `toggleActions` play/reverse pair), and animates **`transform`,
 * `opacity` and `filter` only** — never `top`/`left`/`width`/`height`.
 *
 * ── Three prohibitions this file obeys, each with a probe behind it ─────────────────────────
 *   • No `ScrollTrigger.refresh()` here. The provider owns the refresh policy, and a refresh that
 *     runs while triggers are still being created is the CR-01 crash class; `phase-03-raf.ts`
 *     asserts the call appears exactly once, in the provider.
 *   • No `pin`. The CSS overlap (`margin-top: -56px` + z-index) and a pin fight each other over
 *     spacing (`mechanics.implementationChoice`).
 *   • No `overflow: hidden` on either shell root — it would break the sticky containing block
 *     Phase 8 depends on.
 *
 * ── The collapse factor is a raw style write, never a tween key ─────────────────────────────
 * `HERO_COLLAPSE_VAR` is written with `style.setProperty` so the flashlight leaf can read it off
 * the title box's own inline style and multiply both radii by it. A `--custom-property` key in a
 * tween config would not be on `phase-03-props.ts`'s allowlist, and its tree-wide violation set
 * is locked by set equality.
 */

/** The four hero carriers the seam drives, plus the flashlight's shared title box. */
const HERO_CUE = '[data-hero-cue]'
const HERO_LEAD = '[data-hero-lead]'
const HERO_SOCIALS = '[data-hero-socials]'
const HERO_DARKEN = '[data-hero-darken]'
const HERO_TITLE_BOX = '[data-hero-title-box]'

/** The viewport gate above which the spec permits blur (D-14). Below it the seam drops blur only. */
const BLUR_QUERY = `(min-width: ${BLUR_MIN_VIEWPORT_PX}px)`

export function HeroSeam() {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [blurPermitted, setBlurPermitted] = useState(false)

  // Read once and keep it live: a resize across the gate must re-create the trigger, not leave a
  // stale filter behind. Read at creation only would miss the resize; per-frame would be waste.
  useEffect(() => {
    const query = window.matchMedia(BLUR_QUERY)
    const update = () => setBlurPermitted(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useGSAP(
    () => {
      // Under reduced motion no trigger is created at all: the document stays a plain stack with
      // the -56px overlap intact and no scale, blur or darken.
      if (reducedMotion) return

      const root = rootRef.current
      if (!root) return

      // The hero *shell* — the section `page.tsx` wraps `<Hero>` in. The leaf mounts inside the
      // hero component's own inner container, which carries no `id`, so the nearest `section[id]`
      // ancestor is the shell the UI-SPEC requires the transform on ("transform-only on the
      // shells"; the darken child's `absolute inset-0` resolves against it too).
      const hero = root.closest('section[id]')
      const sobre = document.getElementById('sobre')
      if (!hero || !sobre) return

      const cue = hero.querySelector<HTMLElement>(HERO_CUE)
      const lead = hero.querySelector<HTMLElement>(HERO_LEAD)
      const socials = hero.querySelector<HTMLElement>(HERO_SOCIALS)
      const darken = hero.querySelector<HTMLElement>(HERO_DARKEN)
      const titleBox = hero.querySelector<HTMLElement>(HERO_TITLE_BOX)

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: `+=${SEAM.scrollSpanVh}%`,
          scrub: SEAM.scrubS,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!titleBox) return
            // 1 -> SEAM.flashlightCollapseTo as the hero yields. A raw write: the flashlight leaf
            // reads it back off this element's inline style on every ticker frame.
            titleBox.style.setProperty(
              HERO_COLLAPSE_VAR,
              String(1 - self.progress * (1 - SEAM.flashlightCollapseTo)),
            )
          },
        },
      })

      // Layers first: the scroll cue fades, then the lead and socials, before the scale begins.
      //
      // The start values of these `autoAlpha: 0` tweens are read from the DOM at init, and the
      // entrance's own `from` tweens (`entrance-screen.tsx`'s cue and lead + socials steps) carry
      // GSAP's default `immediateRender: true`, so at timeline creation they write inline
      // `opacity: 0; visibility: hidden` onto the same three nodes. The correct start value
      // (`inherit` / `1`) is therefore only read *after* the entrance settles — via
      // `ScrollTrigger.defaults({ invalidateOnRefresh })` plus the provider's deferred
      // `fonts.ready` / image-load refreshes. A refresh that landed inside the entrance window
      // (before ~1.64s) would record a start of `0` and flatten this fade group to a no-op.
      if (cue) {
        timeline.to(cue, { autoAlpha: 0, duration: SEAM.layersStaggerS })
      }
      const layers = [lead, socials].filter((element): element is HTMLElement => element !== null)
      if (layers.length > 0) {
        timeline.to(layers, { autoAlpha: 0, stagger: SEAM.layersStaggerS }, '<')
      }

      // The blur is desktop-only and capped at the token (D-14). Hoisted out of the config on
      // purpose: `phase-03-props.ts` reads a backtick string followed by `:` as an object key, and
      // a ternary whose true-branch is a template literal is exactly that shape — it would report
      // `blur(${SEAM.blurToPx}px)` as a non-allowlisted animated property.
      const blurFilter = blurPermitted ? `blur(${SEAM.blurToPx}px)` : 'none'

      timeline.to(hero, {
        scale: SEAM.containerScaleTo,
        y: SEAM.yPx,
        transformOrigin: SEAM.transformOrigin,
        filter: blurFilter,
      })

      // The darken overlay is a full-strength ink child with no alpha class — this tween owns the
      // number, so `SEAM.darkenTo` is its single home (F4(2)).
      if (darken) {
        timeline.fromTo(darken, { opacity: 0 }, { opacity: SEAM.darkenTo }, '<')
      }

      timeline.fromTo(
        sobre,
        { y: `${SEAM.incomingFromVh}vh` },
        { y: 0, ease: EASES.handoff.gsap },
        '<',
      )
    },
    { scope: rootRef, dependencies: [reducedMotion, blurPermitted], revertOnUpdate: true },
  )

  return <div ref={rootRef} data-slot="hero-seam" aria-hidden="true" />
}
