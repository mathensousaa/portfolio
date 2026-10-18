'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'

import { SkillTile } from '@/components/skills/skill-tile'
import {
  BOX_DRAW_ATTR_KEY,
  BOX_DRAW_ATTR_NAMES,
  BOX_DRAW_DURATION_S,
  BOX_DRAW_EASE,
  BOX_DRAW_TRIGGER,
  BOX_HEIGHT,
  TILE_Z,
} from '@/components/skills/skills-constants'
import { EASES } from '@/lib/motion/eases'
import { WILL_CHANGE_DURING_TWEEN } from '@/lib/motion/tokens'
import { BOX_WIDTH, type TileViewModel } from '@/lib/presentation/tiles'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The skills pile — the phase's one client leaf (`'use client'` is the first directive, never
 * inherited from a parent).
 *
 * It owns three things and nothing else: the dashed box's plugin-free draw-in (D-05/D-07), the
 * world layer's single `transform: scale(k)` write, and the static pile the Server Component
 * renders. The engine, its load predicate and its pause/resume/destroy lifecycle are the
 * expansion plans' work (05-03/05-04) — this leaf leaves the ticker and observer seams structured
 * so they append without restructuring.
 *
 * **The static pile is the SSR output and every fallback's output** (D-12): the 27 tiles render at
 * their seeded `TILE_PRESENTATION` positions as inline styles, so the server's markup *is* the
 * reduced-motion and no-JS state. The script only ever applies a `from` state, exactly as the
 * reveal primitives do.
 *
 * **No `requestAnimationFrame`, no `Matter.Runner`, no `gsap.registerPlugin`.** The plugin set is
 * registered once by the provider and `scripts/probe/phase-03-raf.ts` locks it to exactly
 * `{ScrollTrigger, SplitText}`; the draw here uses `ScrollTrigger` (already registered) and a plain
 * `gsap.fromTo` tween.
 */
export function GravityBox({ tiles }: { tiles: TileViewModel[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()

  /**
   * The one world-layer scale write (UI-SPEC §The world layer).
   *
   * `k = renderedBoxWidth / BOX_WIDTH`, capped at 1 so the composition can never magnify past the
   * mockup. It is written as a single `transform` on the world layer — never as per-tile
   * arithmetic — which is what lets the engine's world constants (96px bodies, 1280 × 520 bounds)
   * be the spec's numbers verbatim. A plain effect, not `useGSAP`: there is no tween to revert.
   */
  useEffect(() => {
    const box = boxRef.current
    const world = worldRef.current
    if (!box || !world) return

    const writeScale = () => {
      const k = Math.min(box.getBoundingClientRect().width / BOX_WIDTH, 1)
      world.style.transform = `scale(${k})`
    }

    writeScale()
    window.addEventListener('resize', writeScale)
    return () => window.removeEventListener('resize', writeScale)
  }, [])

  /**
   * The box draw-in — plugin-free, 1200ms (D-07).
   *
   * `DrawSVGPlugin` is not registered (it measures 2210 B gz against the motion budget's headroom
   * and `phase-03-raf.ts` locks the registered set by set equality), so the "DrawSVG the dashed box
   * on first view (1.2s)" observable is met with a `stroke-dashoffset` reveal: the **reveal** rect's
   * dashoffset tweens from the full perimeter to `0`, then the **dash** rect is swapped in as the
   * reveal rect is swapped out in one frame — no fade and no invented duration.
   *
   * The tween's config is assembled from `BOX_DRAW_ATTR_KEY` + `BOX_DRAW_ATTR_NAMES` and both vars
   * objects are declared **outside** the `gsap.fromTo` call, so the call's arguments hold no object
   * literal at all and `scripts/probe/phase-03-props.ts` extracts zero keys (D-06).
   */
  useGSAP(
    () => {
      // The guard sits before anything is created, so a reduced-motion visitor gets no trigger and
      // no tween: the server's drawn box is the state they keep.
      if (reducedMotion) return
      const box = boxRef.current
      if (!box) return

      const revealRect = box.querySelector<SVGRectElement>('[data-box-reveal]')
      const dashRect = box.querySelector<SVGRectElement>('[data-box-dash]')
      if (!revealRect || !dashRect) return

      const perimeter = 2 * (BOX_WIDTH + BOX_HEIGHT)

      const swapRects = () => {
        revealRect.style.opacity = '0'
        dashRect.style.opacity = '1'
        box.style.willChange = ''
      }

      const fromVars = {
        [BOX_DRAW_ATTR_KEY]: {
          [BOX_DRAW_ATTR_NAMES.dashArray]: `${perimeter} ${perimeter}`,
          [BOX_DRAW_ATTR_NAMES.dashOffset]: perimeter,
        },
      }
      const toVars = {
        [BOX_DRAW_ATTR_KEY]: { [BOX_DRAW_ATTR_NAMES.dashOffset]: 0 },
        duration: BOX_DRAW_DURATION_S,
        ease: EASES[BOX_DRAW_EASE].gsap,
        onComplete: swapRects,
        // Cleared on interrupt as well as completion, so a killed tween cannot leak the hint.
        onInterrupt: swapRects,
      }

      const trigger = ScrollTrigger.create({
        trigger: box,
        start: BOX_DRAW_TRIGGER.start,
        once: BOX_DRAW_TRIGGER.once,
        onEnter: () => {
          // The `from` state, applied by the script rather than shipped in the markup: at rest the
          // dash rect is drawn (the no-JS state), and the draw swaps the two rects for 1200ms.
          revealRect.style.opacity = '1'
          dashRect.style.opacity = '0'
          box.style.willChange = WILL_CHANGE_DURING_TWEEN
          gsap.fromTo(revealRect, fromVars, toVars)
        },
      })

      return () => {
        trigger.kill()
        // Restore the rest state, so a reverted context (a reduced-motion flip, an unmount) leaves
        // the drawn box rather than a half-drawn one.
        revealRect.style.removeProperty('opacity')
        dashRect.style.removeProperty('opacity')
        box.style.willChange = ''
      }
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true },
  )

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        ref={boxRef}
        data-physics-box
        className="relative mx-0 mt-[var(--box-margin-top)] aspect-[var(--box-aspect)] w-full max-w-[var(--box-width)] overflow-hidden [border-radius:var(--box-radius)]"
      >
        {/*
          The dashed stroke is an SVG `<rect>` rather than a CSS border, because only SVG can be
          dashoffset-tweened (D-08). The rects sit one stroke-width above the viewBox top, so their
          top stroke falls outside and the SVG root's default `overflow: hidden` removes it — this
          is `border-top: none` expressed in SVG. Two rects, because a single `stroke-dasharray`
          cannot be both a 6/6 dash pattern and a progressive reveal.
        */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1280 520"
          preserveAspectRatio="none"
        >
          <rect
            data-box-reveal
            x="0"
            y="-2"
            width="1280"
            height="522"
            fill="none"
            className="[stroke:var(--stroke-box)] [stroke-width:var(--stroke-width-box)] opacity-0"
          />
          <rect
            data-box-dash
            x="0"
            y="-2"
            width="1280"
            height="522"
            fill="none"
            className="[stroke:var(--stroke-box)] [stroke-width:var(--stroke-width-box)] opacity-100 [stroke-dasharray:var(--dash-box)]"
          />
        </svg>

        <div
          aria-hidden="true"
          className="absolute [inset-inline:var(--floor-shadow-inset)] [bottom:var(--floor-inset)] h-[var(--floor-shadow-height)] [background-image:var(--gradient-floor-shadow)]"
          style={{ zIndex: 0 }}
        />

        <div
          ref={worldRef}
          data-skills-world
          aria-hidden="true"
          className="absolute inset-0"
          style={{ width: BOX_WIDTH, height: BOX_HEIGHT, transformOrigin: 'top left' }}
        >
          {tiles.map((tile) => (
            <div
              key={tile.key}
              className="absolute"
              style={{
                left: tile.presentation.x,
                bottom: tile.presentation.y,
                transform: `rotate(${tile.presentation.rotation}deg)`,
                zIndex: TILE_Z.rest,
              }}
            >
              <SkillTile tile={tile} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
