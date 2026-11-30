'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'

import {
  HERO_COLLAPSE_VAR,
  HERO_FLASHLIGHT,
  MS_PER_SECOND,
} from '@/components/sections/hero-constants'
import { POINTER_QUERY } from '@/components/cursor/cursor-constants'
import { EASES } from '@/lib/motion/eases'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The hero's flashlight leaf — one shared title box whose mid and core layers carry a real,
 * box-relative mask written from the phase's single shared ticker, and whose three-state machine
 * moves between an idle centre, pointer tracking and the post-stillness breath (HERO-01, HERO-02).
 *
 * ── The three states, and why the handoff is instantaneous ────────────────────────────────────
 * `idle` centres the gradient on the box's own half-extents at the spec's 180/80 radii; `tracking`
 * puts it at the pointer's box-relative coordinates at the spec's 300/130 radii; `breathing` returns
 * to the idle centre and radii and starts the `repeat: -1, yoyo: true` scale/opacity oscillation.
 * The radius handoff between idle and tracking is a **raw write inside one frame** — never a tween —
 * because `maskImage` may not be a tween-config key (see below), and the spec's own wording is
 * "style updates via rAF; no transition on mask (raw tracking)".
 *
 * ── Why the masks are raw `style` writes, never a tween-config key ────────────────────────────
 * `phase-03-props` walks every tween-config object literal in the tree and asserts the set of files
 * carrying a non-allowlisted key is exactly equal to its two declared exceptions. `maskImage`,
 * `webkitMaskImage` and `backgroundImage` are not in the animated-property allowlist, so
 * `gsap.to(el, { maskImage })` — and any proxy-object tween carrying one — turns that probe RED.
 * The mask is therefore written straight to the element's `style`.
 *
 * ── Why the shared ticker, and never a hand-rolled frame source ───────────────────────────────
 * The spec's "via rAF" is satisfied by the loop the phase already owns: `requestAnimationFrame(`
 * is asserted absent across all of `src/`, and the provider's `gsap.ticker` *is* that loop. This
 * leaf subscribes with one `gsap.ticker.add(tick)` and tears the subscription down symmetrically
 * in the same cleanup, so a Strict Mode double-invoke leaves no entry behind (the
 * `debug-overlay.tsx` pair). The `pointermove` listener and the `matchMedia` listener are torn down
 * in that same cleanup, for the same reason (T-4-09).
 *
 * ── Why the mask geometry is the box's own rect ───────────────────────────────────────────────
 * The origin is `data-hero-title-box`'s own `getBoundingClientRect()`, never the viewport, so the
 * light stays on the title at any scroll offset and any viewport width (C1). The origin is
 * recomputed on `resize` and on ScrollTrigger's `refresh` event; this file never *calls*
 * `ScrollTrigger.refresh()`, because the provider owns refresh policy.
 *
 * ── The two 4s facts, which are two facts and not one (A1) ────────────────────────────────────
 * `idleStillnessGateMs` is the ROADMAP's "after 4s of stillness" — the gate that starts the breath.
 * `breathDurationMs` is the spec's `hero.flashlight.idle.params.breathDuration` — the breath's own
 * cycle. They happen to share a value today; they are read from two different sources and are two
 * distinct tokens, so a later change to either cannot silently move the other.
 *
 * ── The coarse-pointer branch ─────────────────────────────────────────────────────────────────
 * With `(hover: hover) and (pointer: fine)` not matching, the same mask follows the finger:
 * `pointermove` tracks a drag and `pointerup`/`pointercancel` return it to the idle centre. The
 * superseded looping drift is gone: it moved the two masked layers relative to their own mask, so a
 * browser without `mask-image` painted a second, offset title (the mobile ghost). The CSS belt also
 * hides the `mid` layer on `(hover: none)`, so the dim copy can never surface either way.
 *
 * ── The composition contract ──────────────────────────────────────────────────────────────────
 * `children` render verbatim: `hero.tsx` (a Server Component) already renders the base `<h1>` and
 * the two `aria-hidden` copies, so the server output is the *visible* state and only the script
 * applies the mask. With JavaScript disabled the three layers stack with no mask and the topmost
 * cream core is what the visitor reads — legible, and exactly one `<h1>`.
 */
export function HeroFlashlight({ children }: { children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no tween, no
      // listener, no timer and no mask — the mid and core layers are never painted (D-10's belt
      // does the same in CSS).
      if (reducedMotion) return

      const box = boxRef.current
      if (!box) return

      const mid = box.querySelector<HTMLElement>('[data-hero-layer="mid"]')
      const core = box.querySelector<HTMLElement>('[data-hero-layer="core"]')
      if (!mid || !core) return

      const layers: HTMLElement[] = [mid, core]
      // The hero section is the spec's `mousemove on hero` target; the title box is always inside it.
      const hero = box.closest('section') ?? box

      let state: 'idle' | 'tracking' | 'breathing' = 'idle'
      let pointerAt: { x: number; y: number } | null = null
      let stillnessTimer: number | null = null
      let breath: ReturnType<typeof gsap.to> | null = null
      let lastCollapse = Number.NaN

      /**
       * The seam's collapse multiplier (04-04 writes `--hero-flashlight-scale` onto this box as a
       * raw custom property, so the radii shrink toward the centre as the hero yields). Read from
       * the box's own inline style — never a tween-config key.
       */
      const collapseScale = () => {
        const value = Number.parseFloat(box.style.getPropertyValue(HERO_COLLAPSE_VAR))
        return Number.isFinite(value) ? value : 1
      }

      const writeMasks = () => {
        const rect = box.getBoundingClientRect()
        const multiplier = collapseScale()
        // `tracking` is the only state that uses the pointer; `idle` and `breathing` both centre.
        const at = state === 'tracking' ? pointerAt : null
        const x = at ? at.x - rect.left : rect.width / 2
        const y = at ? at.y - rect.top : rect.height / 2
        const midRadius =
          (at ? HERO_FLASHLIGHT.pointerMidRadiusPx : HERO_FLASHLIGHT.idleMidRadiusPx) * multiplier
        const coreRadius =
          (at ? HERO_FLASHLIGHT.pointerCoreRadiusPx : HERO_FLASHLIGHT.idleCoreRadiusPx) * multiplier

        const midMask = `radial-gradient(circle ${midRadius}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.midMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`
        const coreMask = `radial-gradient(circle ${coreRadius}px at ${x}px ${y}px, #000 0%, #000 ${HERO_FLASHLIGHT.coreMaskOpaqueStopPercent}%, transparent ${HERO_FLASHLIGHT.maskTransparentStopPercent}%)`

        mid.style.maskImage = midMask
        mid.style.webkitMaskImage = midMask
        core.style.maskImage = coreMask
        core.style.webkitMaskImage = coreMask
      }

      const stopBreath = () => {
        if (breath) {
          // `kill()` removes the tween from the ticker and leaves every target exactly where the
          // playhead stood — it does not restore the pre-tween values. The mid and core layers would
          // therefore keep a residual `scale`/`opacity` until a *fresh* 4s stillness restarted the
          // breath: 04-RENDERED-EVIDENCE.md's read H measured `opacity 0.9718` after a pointer move
          // during a breath — neither the breath's 0.85 start nor its 1 rest. `revert()` restores the
          // pre-tween values and then kills the tween, so the layers always return to their rest
          // state (opacity 1, no residual transform) when the breath stops.
          breath.revert()
          breath = null
        }
      }

      // The breath: every key below is on the props probe's allowlist (`scale`, `opacity` are
      // animated properties; `duration`, `ease`, `repeat`, `yoyo` are configuration).
      const startBreath = () => {
        stopBreath()
        breath = gsap.fromTo(
          layers,
          { scale: HERO_FLASHLIGHT.breathScaleFrom, opacity: HERO_FLASHLIGHT.breathOpacityFrom },
          {
            scale: HERO_FLASHLIGHT.breathScaleTo,
            opacity: HERO_FLASHLIGHT.breathOpacityTo,
            duration: HERO_FLASHLIGHT.breathDurationMs / MS_PER_SECOND,
            ease: EASES.soft.gsap,
            repeat: -1,
            yoyo: true,
          },
        )
      }

      const clearStillness = () => {
        if (stillnessTimer !== null) {
          window.clearTimeout(stillnessTimer)
          stillnessTimer = null
        }
      }

      // The stillness gate — a *second* 4s fact with its own token, distinct from the breath cycle.
      // It fires from `idle` or `tracking`: the timer is armed at setup (`applyPointerQuery`'s
      // fine-pointer branch), where the state is still `idle`, so a gate that refused to act from
      // `idle` would be provably dead code — and a visitor who never moves the pointer would never
      // see the breath, against criterion 2's "after 4s of stillness it breathes".
      const restartStillness = () => {
        clearStillness()
        stillnessTimer = window.setTimeout(() => {
          stillnessTimer = null
          if (state === 'tracking' || state === 'idle') {
            state = 'breathing'
            startBreath()
          }
        }, HERO_FLASHLIGHT.idleStillnessGateMs)
      }

      // A move tracks the pointer, kills any breath and restarts the stillness timer.
      const onPointerMove = (event: PointerEvent) => {
        pointerAt = { x: event.clientX, y: event.clientY }
        stopBreath()
        state = 'tracking'
        restartStillness()
      }

      // The one pointer listener pair: declared once, so the attach and its symmetric detach are
      // two literals with two call sites each — never a second, unmatched subscription (T-4-09).
      const attachPointer = () => hero.addEventListener('pointermove', onPointerMove)
      const detachPointer = () => hero.removeEventListener('pointermove', onPointerMove)

      // A touch ends the light: the finger leaves, the mask returns to its idle centre. Without
      // this the last written position would stay lit for the rest of the session.
      const onPointerEnd = () => {
        if (!pointerAt) return
        pointerAt = null
        state = 'idle'
        writeMasks()
      }

      const attachEnd = () => {
        hero.addEventListener('pointerup', onPointerEnd)
        hero.addEventListener('pointercancel', onPointerEnd)
      }
      const detachEnd = () => {
        hero.removeEventListener('pointerup', onPointerEnd)
        hero.removeEventListener('pointercancel', onPointerEnd)
      }

      // The one pointer-capability read. Reduced motion comes from `usePrefersReducedMotion(`, so
      // this file opens exactly one `matchMedia` — the `POINTER_QUERY` gate (D-15).
      const pointerQuery = window.matchMedia(POINTER_QUERY)
      let pointerArmed: boolean | null = null

      /**
       * Both capabilities track the pointer. The touch branch differs only in what it does around
       * the move: it ends the light on `pointerup`/`pointercancel` and never starts the stillness
       * breath (there is no resting cursor to breathe around), and it never drifts — the old
       * looping drift moved the two masked layers off their own mask, which on a browser without
       * `mask-image` support painted a second, offset title: the ghost the owner reported on mobile.
       */
      const applyPointerQuery = () => {
        const matches = pointerQuery.matches
        if (matches === pointerArmed) return
        pointerArmed = matches

        attachPointer()

        if (matches) {
          detachEnd()
          restartStillness()
          return
        }

        attachEnd()
        clearStillness()
        stopBreath()
        pointerAt = null
        state = 'idle'
        writeMasks()
      }

      // The idle mask is centred on the box's own half-extents, never on the viewport.
      writeMasks()
      applyPointerQuery()
      pointerQuery.addEventListener('change', applyPointerQuery)

      // One frame of work only when a frame can actually change the paint: while a pointer is
      // tracking, and while the handoff's collapse variable moves during the scrub. Idle and
      // breathing states write nothing — on a low-end phone that is the difference between a
      // paid-for tick and a free one.
      const tick = () => {
        const collapse = collapseScale()
        const tracking = pointerAt !== null
        if (!tracking && collapse === lastCollapse) return
        lastCollapse = collapse
        writeMasks()
      }
      gsap.ticker.add(tick)

      const onResize = () => writeMasks()
      window.addEventListener('resize', onResize)

      const onRefresh = () => writeMasks()
      ScrollTrigger.addEventListener('refresh', onRefresh)

      return () => {
        gsap.ticker.remove(tick)
        window.removeEventListener('resize', onResize)
        ScrollTrigger.removeEventListener('refresh', onRefresh)
        detachPointer()
        detachEnd()
        pointerQuery.removeEventListener('change', applyPointerQuery)
        clearStillness()
        stopBreath()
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
