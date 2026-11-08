'use client'

import { useState } from 'react'

import {
  EXPERIENCE_RAIL_ITEM_ATTR,
  RAIL_ITEM_NAME_SEPARATOR,
} from '@/components/experience/experience-constants'
import { ExperienceMark } from '@/components/experience/experience-mark'
import { formatRolePeriod } from '@/lib/experience/dates'
import type { FlatExperienceRole } from '@/lib/experience/roles'
import type { Locale } from '@/i18n/locales'

/**
 * The rail — a **control map** of the seven roles that stays put while the cards move (D-05).
 *
 * ── Every position is derived, never typed ──────────────────────────────────────────────────────
 * Each item's horizontal position is `index / (count − 1)` of the rail, expressed as a percentage,
 * and the item also translates **by that same percentage of its own width**. That pair is what
 * anchors the first item's left edge at the rail's start and the last item's right edge at its end,
 * so a wide label can never widen the page — the compacted position and the compacted anchor move
 * together.
 *
 * ── One grammar for every label ─────────────────────────────────────────────────────────────────
 * Each label is `formatRolePeriod(role, locale)` over the role's own ISO dates (D-04): three
 * letters, a space, four digits, the en dash, then the same shape or the locale's present label.
 * There is no year-only and no month-only label anywhere, and no format is mixed. The label is
 * uppercased by CSS (the `text-eyebrow` role carries `text-transform`), **never** by a string call.
 *
 * ── The rail is a control, the list is the content ──────────────────────────────────────────────
 * The seven nodes are real `<button type="button">` elements inside a labelled `<nav>`: their job is
 * "jump to this experience", and the stage owns the click through one delegated listener. The
 * accessible name is the company plus the period, so a screen reader announces a destination rather
 * than reading the role twice. The `<ol>` in `experience-list.tsx` remains the section's one
 * reading of the seven roles (title, description, duration, tags); the cards stay `aria-hidden` and
 * the rail never repeats their prose. The dot, the chip and the label inside each button stay
 * `aria-hidden`, because the button's own name already states both facts.
 *
 * ── The hover is a preview, and it never touches the scrubbed fill ──────────────────────────────
 * Hovering or focusing a node sets the rail's `previewAt` to that node's fraction; a **separate**
 * ghost layer (`data-experience-rail-preview`) scales to it, so the pointer sees where a click would
 * travel. The scrubbed fill keeps the scroll as its only writer: the ghost is its own element, and
 * this file never writes `x` or the fill's `scaleX`. On leave the ghost fades back to invisible and
 * the real fill shows through, which is the "snap back to the real progress" state.
 *
 * ── This file carries no heading, and exactly one rail root ─────────────────────────────────────
 * The rail is mounted as a slot *below* the section's `<h2 id="experiencia-heading">`, so a heading
 * can never share an ancestor with it — the surviving substance of A15. One `data-timeline-rail`
 * root is the whole surface the stage's `rail` prop fills.
 */
export function ExperienceRail({
  roles,
  locale,
  label,
}: {
  roles: readonly FlatExperienceRole[]
  locale: Locale
  label: string
}) {
  const steps = Math.max(roles.length - 1, 1)
  const [previewAt, setPreviewAt] = useState<number | null>(null)

  return (
    <nav data-timeline-rail="" aria-label={label} className="experience-rail relative w-full">
      <div
        aria-hidden="true"
        className="absolute inset-x-[var(--timeline-rail-inset)] top-[calc(var(--timeline-node-size)/2)] h-[var(--timeline-rail-width)] bg-[var(--timeline-track)]"
      >
        <div
          data-timeline-fill=""
          aria-hidden="true"
          className="h-full w-full origin-left bg-tertiary"
        />
        <div
          data-experience-rail-preview=""
          aria-hidden="true"
          data-visible={previewAt === null ? 'false' : 'true'}
          className="experience-rail-preview absolute inset-0 origin-left"
          style={previewAt === null ? undefined : { transform: `scaleX(${previewAt})` }}
        />
      </div>

      <ol>
        {roles.map((entry, index) => {
          const position = (index / steps) * 100

          return (
            <li
              key={entry.role.id}
              className="absolute top-0"
              style={{ left: `${position}%`, transform: `translateX(-${position}%)` }}
            >
              <button
                type="button"
                {...{ [EXPERIENCE_RAIL_ITEM_ATTR]: index }}
                aria-label={`${entry.company.companyName}${RAIL_ITEM_NAME_SEPARATOR}${formatRolePeriod(entry.role, locale)}`}
                onMouseEnter={() => setPreviewAt(index / steps)}
                onMouseLeave={() => setPreviewAt(null)}
                onFocus={() => setPreviewAt(index / steps)}
                onBlur={() => setPreviewAt(null)}
                className="flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] flex-col items-center gap-[var(--experience-rail-gap)]"
              >
                <span
                  data-experience-dot=""
                  aria-hidden="true"
                  className="block h-[var(--timeline-node-size)] w-[var(--timeline-node-size)] rounded-[var(--radius-pill)] border-[length:var(--timeline-node-border)] border-tertiary bg-primary data-[state=active]:bg-tertiary"
                />
                <span
                  data-experience-chip=""
                  aria-hidden="true"
                  className="flex h-[var(--experience-chip-size)] w-[var(--experience-chip-size)] items-center justify-center"
                >
                  <ExperienceMark
                    companyName={entry.company.companyName}
                    companyLogoUrl={entry.company.companyLogoUrl}
                    size="chip"
                  />
                </span>
                <span
                  data-experience-rail-label=""
                  aria-hidden="true"
                  className="text-mono-tiny whitespace-nowrap text-muted-on-cream uppercase"
                >
                  {formatRolePeriod(entry.role, locale)}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
