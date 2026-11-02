'use client'

import { type ComponentProps, type RefObject } from 'react'

import { HERO_GLOW } from '@/components/cursor/cursor-constants'
import { PERCENT_BASE } from '@/lib/motion/tokens'
import { cn } from '@/lib/utils'

/**
 * The re-parented hero glow — the 520px radial wash that used to live in the deleted
 * `hero-pointer-overlay.tsx`, now a child of the cursor root (permit #6, D-08b).
 *
 * ── Why the glow keeps its own `overflow: hidden` wrapper ────────────────────────────────────
 * The glow is a 520px square offset by −260px, so it must clip at the viewport edge. Putting
 * `overflow: hidden` on the cursor root instead would clip the state label whenever the pointer
 * approaches an edge, and the label is a real read-out. The wrapper is therefore a decorative
 * inner element, not a shell root, so `docs/CONVENTIONS.md` (e)'s "the shell root must not clip
 * its overflow" does not reach it — this is permit #6 consumed unchanged.
 *
 * ── Why it carries no stacking utility and no ticker of its own ──────────────────────────────
 * It is a child of the cursor root, so it inherits the root's stacking context; a second layer
 * value here would be a second owner of the layer the phase resolves to exactly one element.
 * Its `translate3d` is written by the cursor's own tick callback through the forwarded ref, so
 * the phase's one `gsap.ticker` subscription covers the dot, the ring and the glow together.
 *
 * ── Why `visible` is a prop rather than a hit-test ───────────────────────────────────────────
 * The flag is resolved by the cursor's delegated pointer listeners against `LIGHT_FIELD_QUERY`'s
 * ancestry, never by a per-frame hit-test, so the glow's visibility costs nothing per frame. The
 * query names the one container `page.tsx` declares around the hero and Sobre, so this wash is
 * v1.2's one light field (V12-LIGHT-01): one node, one pointer stream, no boundary between the two
 * dark shells to dip at.
 */

/** The glow's alpha as the percentage `color-mix` needs: `HERO_GLOW.alpha` 0.22 -> `22`. */
const GLOW_ALPHA_PERCENT = Math.round(HERO_GLOW.alpha * PERCENT_BASE)

/** The glow's background: the tertiary token at the spec's alpha, fading out at the spec's stop. */
const GLOW_BACKGROUND = `radial-gradient(circle, color-mix(in oklab, var(--tertiary) ${GLOW_ALPHA_PERCENT}%, transparent) 0%, transparent ${HERO_GLOW.stopPercent}%)`

export type CursorGlowProps = ComponentProps<'div'> & {
  /** Whether the pointer is inside the declared light pair — resolved by the cursor, never hit-tested here. */
  visible: boolean
  /** The node the cursor's tick callback writes the glow's `translate3d` to. */
  glowRef: RefObject<HTMLDivElement | null>
}

export function CursorGlow({ className, visible, glowRef, ...props }: CursorGlowProps) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div
        ref={glowRef}
        data-slot="cursor-glow"
        className="absolute top-0 left-0"
        style={{
          width: HERO_GLOW.sizePx,
          height: HERO_GLOW.sizePx,
          background: GLOW_BACKGROUND,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  )
}
