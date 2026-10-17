'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'

import { HERO_FLASHLIGHT } from '@/components/sections/hero-constants'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The hero's flashlight leaf — one shared title box whose mid and core layers carry a real,
 * box-relative mask written from the phase's single shared ticker (HERO-01).
 *
 * ── Why the masks are raw `style` writes, never a tween-config key ────────────────────────────
 * `phase-03-props` walks every tween-config object literal in the tree and asserts the set of files
 * carrying a non-allowlisted key is exactly equal to its two declared exceptions. `maskImage`,
 * `webkitMaskImage` and `backgroundImage` are not in the animated-property allowlist, so
 * `gsap.to(el, { maskImage })` — and any proxy-object tween carrying one — turns that probe RED.
 * The mask is therefore written straight to the element's `style`, exactly as the spec's
 * `hero.flashlight.pointer.params.implementation` ("style updates … no transition on mask") reads.
 *
 * ── Why the shared ticker, and never a hand-rolled frame source ───────────────────────────────
 * The spec's "via rAF" is satisfied by the loop the phase already owns: `requestAnimationFrame(`
 * is asserted absent across all of `src/`, and the provider's `gsap.ticker` *is* that loop. This
 * leaf subscribes with one `gsap.ticker.add(tick)` and tears the subscription down symmetrically
 * in the same cleanup, so a Strict Mode double-invoke leaves no entry behind (the
 * `debug-overlay.tsx` pair).
 *
 * ── Why the mask geometry is the box's own rect ───────────────────────────────────────────────
 * The origin is `data-hero-title-box`'s own `getBoundingClientRect()`, never the viewport, so the
 * light stays on the title at any scroll offset and any viewport width (C1). The origin is
 * recomputed on `resize` and on ScrollTrigger's `refresh` event; this file never *calls*
 * `ScrollTrigger.refresh()`, because the provider owns refresh policy.
 *
 * ── The composition contract ──────────────────────────────────────────────────────────────────
 * `children` render verbatim: `hero.tsx` (a Server Component) already renders the base `<h1>` and
 * the two `aria-hidden` copies, so the server output is the *visible* state and only the script
 * applies the mask. With JavaScript disabled the three layers stack with no mask and the topmost
 * cream core is what the visitor reads — legible, and exactly one `<h1>`.
 *
 * This task's boundary establishes the idle mask only. The pointer listener, the radius handoff,
 * the stillness gate, the breath and the touch drift are the next plan's expansion, and the
 * `writeMasks(at?)` signature is shaped so they append without restructuring this callback.
 */
export function HeroFlashlight({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no tween and no
      // mask — the mid and core layers are never painted (D-10's belt does the same in CSS).
      if (reducedMotion) return

      const box = boxRef.current
      if (!box) return

      const mid = box.querySelector<HTMLElement>('[data-hero-layer="mid"]')
      const core = box.querySelector<HTMLElement>('[data-hero-layer="core"]')
      if (!mid || !core) return

      const writeMasks = (at?: { x: number; y: number }) => {
        const rect = box.getBoundingClientRect()
        const x = at ? at.x - rect.left : rect.width / 2
        const y = at ? at.y - rect.top : rect.height / 2

        const midMask = `radial-gradient(circle ${HERO_FLASHLIGHT.idleMidRadiusPx}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.midMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`
        const coreMask = `radial-gradient(circle ${HERO_FLASHLIGHT.idleCoreRadiusPx}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.coreMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`

        mid.style.maskImage = midMask
        mid.style.webkitMaskImage = midMask
        core.style.maskImage = coreMask
        core.style.webkitMaskImage = coreMask
      }

      // The idle mask is centred on the box's own half-extents, never on the viewport.
      writeMasks()

      const tick = () => writeMasks()
      gsap.ticker.add(tick)

      const onResize = () => writeMasks()
      window.addEventListener('resize', onResize)

      const onRefresh = () => writeMasks()
      ScrollTrigger.addEventListener('refresh', onRefresh)

      return () => {
        gsap.ticker.remove(tick)
        window.removeEventListener('resize', onResize)
        ScrollTrigger.removeEventListener('refresh', onRefresh)
      }
    },
    { scope: boxRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div
      ref={boxRef}
      data-hero-title-box
      className="relative w-full md:mb-[var(--hero-title-offset)]"
    >
      {children}
    </div>
  )
}
