'use client'

import gsap from 'gsap'
import { useEffect, useRef, useState, type ComponentProps } from 'react'

import {
  HERO_GLOW,
  HERO_RING,
  MS_PER_SECOND,
  POINTER_QUERY,
  RING_FPS_FLOOR,
  RING_FPS_SAMPLE_MS,
} from '@/components/sections/hero-constants'
import { PERCENT_BASE } from '@/lib/motion/tokens'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The hero's cursor glow and cursor ring — one decorative full-viewport overlay mounted once from
 * the app root, outside every section shell (HERO-03, D-15).
 *
 * ── Why it is mounted at the app root and not inside the hero ─────────────────────────────────
 * The root is `fixed inset-0`. Mounted inside the hero section it would resolve against the hero
 * shell, and the hero→Sobre seam scales that shell — a `fixed` descendant of a transformed element
 * is positioned against the transformed ancestor, not the viewport. Mounting it beside
 * `<GrainOverlay />` in the locale layout keeps the viewport as its containing block, and the
 * overlay tests the pointer's ancestry against the hero section to decide when to be visible.
 *
 * ── Why `pointer-events-none` and `aria-hidden`, and why `overflow-hidden` is allowed here ─────
 * `docs/CONVENTIONS.md` (e) makes "a full-viewport overlay must keep pointer events disabled" a
 * security property: without it, a fixed layer above all content would swallow every click
 * (T-4-10). The overlay is decorative, so it is `aria-hidden="true"` and contributes nothing to the
 * accessibility tree. `overflow-hidden` is permitted on this root because (e)'s prohibition is
 * scoped to the shell root — this is a decorative overlay, not a shell, and the 520px glow offset
 * by −260px must clip at the viewport edge (the UI-SPEC's 320px contract row).
 *
 * ── Why the ring is superseded (D-15) ─────────────────────────────────────────────────────────
 * Phase 8's `src/components/sections/custom-cursor.tsx` supersedes this ring — `cursorSystem.
 * $comment` reads "One global cursor replacing the hero-only ring". Phase 8 therefore **removes**
 * this element rather than duplicating it; this file is the interim home, not a second cursor
 * system. Phase 4's own seam and cursor work does not depend on the ring's survival.
 *
 * ── Why the shared ticker, and why the frame sample rides it ──────────────────────────────────
 * `requestAnimationFrame(` is asserted absent across all of `src/`; the provider's `gsap.ticker`
 * *is* that loop, so the per-frame `transform` writes and the ring's frames-per-second sample both
 * ride it. The overlay starts no frame source of its own. Both the ticker subscription and the
 * `matchMedia` and `pointermove` listeners are torn down symmetrically in the same cleanup, so a
 * Strict Mode double-invoke leaves nothing behind (T-4-09).
 *
 * ── The three mount gates ─────────────────────────────────────────────────────────────────────
 * Nothing renders when `prefers-reduced-motion: reduce` is on (`fallbackMatrix.cursorSystem.
 * reducedMotion` — "native cursor"), when `POINTER_QUERY` does not match (a coarse pointer or a
 * touch device never gets a cursor-bound glow — `fallbackMatrix.cursorSystem.mobile`), or — for the
 * ring alone — before the shared ticker has sampled at least `RING_FPS_FLOOR` fps across
 * `RING_FPS_SAMPLE_MS` ms (the low-end gate; a failing sample means the ring never mounts).
 */

/** The glow's alpha as the percentage `color-mix` needs: `HERO_GLOW.alpha` 0.22 -> `22`. */
const GLOW_ALPHA_PERCENT = Math.round(HERO_GLOW.alpha * PERCENT_BASE)

/** The glow's background: the tertiary token at the spec's alpha, fading out at the spec's stop. */
const GLOW_BACKGROUND = `radial-gradient(circle, color-mix(in oklab, var(--tertiary) ${GLOW_ALPHA_PERCENT}%, transparent) 0%, transparent ${HERO_GLOW.stopPercent}%)`

/** The ring's border: the spec's width on the cream `--primary` token. */
const RING_BORDER = `${HERO_RING.borderPx}px solid var(--primary)`

/**
 * Places a square element's centre on the pointer. `offsetPx` is `-size / 2`, so the element is
 * written as a raw `transform` — never a tween-config key, and never a layout property.
 */
function writeTransform(
  element: HTMLElement | null,
  at: { x: number; y: number } | null,
  offsetPx: number,
): void {
  if (!element || !at) return
  element.style.transform = `translate3d(${at.x + offsetPx}px, ${at.y + offsetPx}px, 0)`
}

export type HeroPointerOverlayProps = ComponentProps<'div'>

export function HeroPointerOverlay({ className, ...props }: HeroPointerOverlayProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [pointerCapable, setPointerCapable] = useState(false)
  const [overHero, setOverHero] = useState(false)
  const [ringReady, setRingReady] = useState(false)

  const glowRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)

  // The whole overlay is off when the device has no fine hover pointer, or when the visitor asked
  // for reduced motion.
  const enabled = pointerCapable && !reducedMotion

  // The one pointer-capability read, paired with its `change` listener (the `use-mobile.ts` shape).
  useEffect(() => {
    const query = window.matchMedia(POINTER_QUERY)
    const onChange = () => setPointerCapable(query.matches)
    query.addEventListener('change', onChange)
    setPointerCapable(query.matches)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // The pointer listener lives on `window`, because the overlay itself sits outside the hero. The
  // hero section is resolved through the flashlight's own box hook and re-resolved lazily if the
  // hero had not mounted when this effect first ran.
  useEffect(() => {
    if (!enabled) return

    let hero: Element | null =
      document.querySelector('[data-hero-title-box]')?.closest('section') ?? null

    const onPointerMove = (event: PointerEvent) => {
      hero ??= document.querySelector('[data-hero-title-box]')?.closest('section') ?? null
      const inside = hero !== null && hero.contains(event.target as Node)
      setOverHero(inside)
      if (inside) pointerRef.current = { x: event.clientX, y: event.clientY }
    }

    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [enabled])

  // The per-frame writes and the ring's frame sample, on the phase's one shared ticker.
  useEffect(() => {
    if (!enabled) return

    let sampledMs = 0
    let sampledFrames = 0
    let decided = false

    const tick = (_time: number, deltaTime: number) => {
      if (!decided) {
        sampledMs += deltaTime
        sampledFrames += 1
        if (sampledMs >= RING_FPS_SAMPLE_MS) {
          decided = true
          setRingReady(sampledFrames / (sampledMs / MS_PER_SECOND) >= RING_FPS_FLOOR)
        }
      }
      writeTransform(glowRef.current, pointerRef.current, HERO_GLOW.offsetPx)
      writeTransform(ringRef.current, pointerRef.current, HERO_RING.offsetPx)
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      data-slot="hero-pointer-overlay"
      {...props}
      className={cn('pointer-events-none fixed inset-0 z-80 overflow-hidden', className)}
    >
      <div
        ref={glowRef}
        data-slot="hero-glow"
        className="absolute top-0 left-0"
        style={{
          width: HERO_GLOW.sizePx,
          height: HERO_GLOW.sizePx,
          background: GLOW_BACKGROUND,
          opacity: overHero ? 1 : 0,
        }}
      />
      {ringReady && (
        <div
          ref={ringRef}
          data-slot="hero-ring"
          className="absolute top-0 left-0 rounded-full"
          style={{
            width: HERO_RING.sizePx,
            height: HERO_RING.sizePx,
            border: RING_BORDER,
            opacity: overHero ? 1 : 0,
          }}
        />
      )}
    </div>
  )
}
