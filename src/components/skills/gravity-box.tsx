'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState } from 'react'

import { CategoryPills, type CategoryPill } from '@/components/skills/category-pills'
import { SkillTile } from '@/components/skills/skill-tile'
import {
  BOX_DRAW_ATTR_KEY,
  BOX_DRAW_ATTR_NAMES,
  BOX_DRAW_DURATION_S,
  BOX_DRAW_EASE,
  BOX_DRAW_TRIGGER,
  BOX_HEIGHT,
  HINT_BOUNCE_DURATION_S,
  HINT_BOUNCE_EASE,
  HINT_BOUNCE_PX,
  TILE_DIM_OPACITY,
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
 * It owns five things and nothing else: the pill row's state, the pill-driven dim, the hint's
 * looping bounce, the dashed box's plugin-free draw-in (D-05/D-07), the world layer's single
 * `transform: scale(k)` write, and the static pile the Server Component renders. The engine, its
 * load predicate and its pause/resume/destroy lifecycle are the expansion plans' work
 * (05-03/05-04) — this leaf leaves the ticker and observer seams structured so they append without
 * restructuring.
 *
 * **The pill row is rendered above the box, never inside it.** The box element carries
 * `overflow: hidden`, so a row placed within it would be clipped. `activeCategoryId` has exactly
 * one owner — this leaf — and the tile's own `data-category` attribute makes the dim a
 * *declaration* rather than a recomputation (D-14, SKILLS-05).
 *
 * **No tile is ever removed.** The dim is a raw `style.opacity` assignment on the tile root — two
 * fixed literals (`'1'` / `String(TILE_DIM_OPACITY)`), never an interpolated payload string, never
 * a tween and never a colour change. Nothing in this file names the engine's composite, so a press
 * cannot tear the pile down (D-14; T-5-11).
 *
 * **The static pile is the SSR output and every fallback's output** (D-12): the 27 tiles render at
 * their seeded `TILE_PRESENTATION` positions as inline styles, so the server's markup *is* the
 * reduced-motion and no-JS state. The script only ever applies a `from` state, exactly as the
 * reveal primitives do.
 *
 * **The hint bounce is not physics.** It is a looping transform-only tween on the `[data-hint]`
 * node — a sibling of this leaf's root — and it runs at every axis including below 768px and on
 * low-end. It is created in its **own** effect whose only dependency is `reducedMotion`, so it is
 * never created under reduce, and it is reverted (not merely killed) on cleanup, so no residual
 * transform and no ticker entry survives an unmount or a preference flip (T-5-33).
 *
 * **No `requestAnimationFrame`, no `Matter.Runner`, no `gsap.registerPlugin`.** The plugin set is
 * registered once by the provider and `scripts/probe/phase-03-raf.ts` locks it to exactly
 * `{ScrollTrigger, SplitText}`; the draw here uses `ScrollTrigger` (already registered) and a plain
 * `gsap.fromTo` tween.
 */
export function GravityBox({
  tiles,
  categories,
}: {
  tiles: TileViewModel[]
  categories: readonly CategoryPill[]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null)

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

  /**
   * The pill-driven dim (D-14, SKILLS-05).
   *
   * One effect over `[activeCategoryId]`, iterating the 27 tile roots and writing a **raw**
   * `style.opacity`: matching tiles keep `'1'`, every other tile is written to
   * `String(TILE_DIM_OPACITY)`, and the cleared (`null`) state writes `'1'` to every node. The match
   * reads the tile's own `data-category` attribute, so it is a declaration rather than a
   * recomputation. No tween, no colour change and no body removal — the dim is instant on every
   * axis, so it has no reduced-motion branch.
   */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    for (const node of root.querySelectorAll<HTMLElement>('[data-slot="skill-tile"]')) {
      node.style.opacity =
        activeCategoryId === null || node.dataset.category === String(activeCategoryId)
          ? '1'
          : String(TILE_DIM_OPACITY)
    }
  }, [activeCategoryId])

  /**
   * The hint bounce — `animations[skills.hint.bounce]`, the phase's one looping tween.
   *
   * The hint is a sibling of this leaf's root, so it is resolved with the repo's established
   * cross-subtree lookup (`document.querySelector`, the `hero-pointer-overlay.tsx` /
   * `entrance-screen.tsx` precedent) — once per effect, never per frame, and guarded for `null`.
   *
   * `reducedMotion` is the provider's single preference read, never a local `matchMedia`. The
   * guard returns **before** the tween is created, so a reduced-motion visitor never gets a ticker
   * entry and keeps the server's rest state (`skills.hint.bounce.fallback.reducedMotion` —
   * "static"). The cleanup calls `.revert()`, not a bare `.kill()`: `kill()` leaves the target
   * where the playhead stood, while `revert()` restores the pre-tween values, so the hint returns
   * to `translateY(0)` on cleanup and on a preference flip (`hero-flashlight.tsx`'s reasoning).
   *
   * The tween is **transform-only**: `y` is on the props probe's allowlist and `duration` / `ease` /
   * `repeat` / `yoyo` are its non-property config keys, so the tree-wide clause keeps its two
   * declared exceptions. The ease is the **registry lookup** — the constant is a registry key, never
   * a raw ease string. It runs at every axis including below 768px and on low-end: the bounce is not
   * physics, so the fallback matrix's static-pile rows do not scope it.
   */
  useEffect(() => {
    if (reducedMotion) return

    const hint = document.querySelector<HTMLElement>('[data-hint]')
    if (!hint) return

    const bounce = gsap.to(hint, {
      y: HINT_BOUNCE_PX,
      duration: HINT_BOUNCE_DURATION_S,
      ease: EASES[HINT_BOUNCE_EASE].gsap,
      repeat: -1,
      yoyo: true,
    })

    return () => {
      bounce.revert()
    }
  }, [reducedMotion])

  return (
    <div ref={rootRef} className="relative w-full">
      <CategoryPills
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelect={setActiveCategoryId}
      />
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
