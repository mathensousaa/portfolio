import { ArrowUpRight } from 'lucide-react'

import { MagneticButton } from '@/components/magnetic-button'
import { servableProjectUrl } from '@/lib/presentation/project-links'
import { cn } from '@/lib/utils'

/**
 * The card's arrow — a directive-free leaf (no hooks, so no `'use client'`).
 *
 * **The element type is chosen by the presence of a servable `url`.** A card with a non-null,
 * servable `url` renders a real `<a>` with `target="_blank"`, `rel="noreferrer"` and the resolved
 * `aria-label`; a card with `url: null` renders the **same 48px ring** as a `<span>` with **no**
 * `href` — never `href=""`. In the shipped payload card 04 is `url: null`, so the arrow set is
 * **3 `<a>` + 1 `<span>`** (A9).
 *
 * The `href` is the **guarded** value (`servableProjectUrl`), never the raw prop, so a stored
 * `javascript:` URL can never reach an `href` (T-6-01).
 */

/** The shared 48px ring — both branches carry it, so the non-link card reads identically. */
const RING_CLASS =
  'inline-flex flex-none items-center justify-center w-[var(--project-card-arrow-size)] h-[var(--project-card-arrow-size)] min-w-[var(--touch-target)] min-h-[var(--touch-target)] rounded-[var(--radius-pill)] border-[length:var(--project-card-arrow-border)] border-current'

export function CardArrow({ url, label }: { url: string | null; label: string }) {
  const href = servableProjectUrl(url)

  // One of the four enumerated `link.underline.reveal` carriers (Phase 8, row 4) — the **anchor**
  // branch only: a card with `url: null` renders the same 48px ring as a `<span>`, which is not a
  // text link and is deliberately excluded, so the element never carries two underlines.
  //
  // The anchor branch is also the magnet's project-arrow target (Phase 8, row 3 / MOTION-05). Only
  // the anchor is wrapped: the `<span>` branch is not an interactive target. This site does not opt
  // into `cvTop`, so the wrapper carries no `data-cv-top` and the docked-hide rule cannot reach it
  // (conflict #25). The anchor adds no competing transition utility of its own: the wrapper's own
  // transform transition is the only one on a magnet target, and a second one would fight it.
  return href === null ? (
    <span data-card-arrow className={cn(RING_CLASS)}>
      <ArrowUpRight aria-hidden="true" data-card-arrow-icon className="h-5 w-5" />
    </span>
  ) : (
    <MagneticButton>
      <a
        data-card-arrow
        data-link-underline
        data-magnet-target="project-arrow"
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={label}
        className={cn(RING_CLASS)}
      >
        <ArrowUpRight aria-hidden="true" data-card-arrow-icon className="h-5 w-5" />
      </a>
    </MagneticButton>
  )
}
