'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useState, type ComponentProps } from 'react'

import { getPhysicsBodyCount } from '@/lib/motion/physics-registry'
import { cn } from '@/lib/utils'

/**
 * The `?debug=1` instrumentation overlay — the phase's live readouts behind a query flag (D-14).
 *
 * ── Why the flag is read from the window location, and never from the search-params hook ───────
 * The App Router's `useSearchParams` hook forces a `Suspense` boundary in a statically generated
 * route and otherwise opts the whole page into client rendering, which would cost the milestone's
 * largest contentful-paint and layout-shift targets for an affordance no visitor sees. The overlay is
 * instrumentation, not rendering: nothing about the page's markup depends on the flag. So the flag is
 * read from the window location inside an effect, and the comparison is against the literal digit —
 * only the boolean result is used, and no part of the query string is ever rendered, logged or
 * interpolated. That is what keeps this from being a reflection surface.
 *
 * ── Why the effect, and why the shared ticker ──────────────────────────────────────────────────
 * Reading the flag in an effect means the overlay is structurally absent from the server-rendered
 * document, so "never ships to a normal visitor" is a property of the code shape rather than of a
 * conditional. And the overlay subscribes to the single frame source the phase already owns rather
 * than starting one of its own: a hand-rolled frame source here would break the one-loop rule, so
 * there is deliberately none — the frames-per-second figure comes from the shared ticker's own frame
 * delta.
 *
 * Three readouts, and no more: the smoothed frames-per-second figure, the live scroll-trigger count
 * and the physics body count. The overlay is mounted once from the locale layout and sits on the
 * documented instrumentation layer (docs/CONVENTIONS.md (e)), below no page content.
 *
 * ── The component shape (CONVENTIONS (a)) ─────────────────────────────────────────────────────
 * It takes component props, spreads them onto the root and merges `className` last through `cn`,
 * exactly as `Reveal` and `SplitReveal` do. Mounted with no props today, but the file is a
 * component and the convention is binding on every primitive in the repo.
 */

/** The number of frame deltas the frames-per-second figure is averaged over. */
const FPS_SAMPLE_SIZE = 30

/** The three live readouts the overlay renders, and nothing else. */
type DebugReadouts = {
  fps: number
  triggers: number
  bodies: number
}

/** The pre-measurement state: no frame has been sampled yet. */
const INITIAL_READOUTS: DebugReadouts = { fps: 0, triggers: 0, bodies: 0 }

export type DebugOverlayProps = ComponentProps<'div'>

export function DebugOverlay({ className, ...props }: DebugOverlayProps) {
  const [enabled, setEnabled] = useState(false)
  const [readouts, setReadouts] = useState<DebugReadouts>(INITIAL_READOUTS)

  // The flag is read once, from the window location, inside an effect — never from the App Router's
  // search-params hook. Only the boolean outcome of the comparison is used.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('debug') === '1') {
      setEnabled(true)
    }
  }, [])

  // Subscribe to the ticker the provider already owns; never start a frame source of your own. The
  // subscription is torn down on the effect's cleanup so a Strict Mode double-invoke leaves no entry.
  useEffect(() => {
    if (!enabled) return

    const deltas: number[] = []
    const tick = (_time: number, deltaTime: number) => {
      deltas.push(deltaTime)
      if (deltas.length > FPS_SAMPLE_SIZE) deltas.shift()
      const mean = deltas.reduce((total, delta) => total + delta, 0) / deltas.length
      setReadouts({
        fps: mean > 0 ? 1000 / mean : 0,
        triggers: ScrollTrigger.getAll().length,
        bodies: getPhysicsBodyCount(),
      })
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
      data-slot="debug-overlay"
      {...props}
      className={cn(
        'pointer-events-none fixed inset-0 z-90 flex flex-col items-start gap-1 p-4 text-mono-tiny text-foreground',
        className,
      )}
    >
      <span data-slot="debug-fps">fps {readouts.fps.toFixed(1)}</span>
      <span data-slot="debug-triggers">triggers {readouts.triggers}</span>
      <span data-slot="debug-bodies">bodies {readouts.bodies}</span>
    </div>
  )
}
