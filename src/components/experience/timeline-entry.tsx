import { TimelineNode } from '@/components/experience/timeline-node'
import { CardPill } from '@/components/projects/card-pill'
import type { Locale } from '@/i18n/locales'
import type { Experience } from '@/types/entities'

/**
 * One timeline entry — a directive-free leaf rendering a single role.
 *
 * **It carries no hooks, so it needs no `'use client'`**: the entry renders identically on the
 * server and in the browser, and the section composes it as `children` of the timeline leaf.
 *
 * ── The field set is deliberate ───────────────────────────────────────────────────────────────
 * It renders `companyName` → `role` → `period[locale]` → `meta[locale]` → `text[locale]` → the
 * tag row. It **never reads `companyDescription`, `location` or `scopeLine`** — all three are
 * `null` on every shipped row and the free-text `meta` line is the field this section renders
 * (UI-Consideration row 19, T-6-22).
 *
 * ── The company line is the node-adjacent label ───────────────────────────────────────────────
 * It takes `text-eyebrow text-green-deep` (10.13:1 on cream) — the pair `01-UI-SPEC.md:347`
 * blesses as Phase 6's company-name colour (D-15, conflict #6). Every other secondary line is
 * `text-muted-on-cream` (8.91:1); **`text-muted-foreground` appears nowhere here** (CONVENTIONS (b)).
 *
 * ── The ABDOU sub-role is nested, never flattened ─────────────────────────────────────────────
 * When `sub` is non-null the second, smaller node is a plain decorative `<span aria-hidden="true">`
 * sized from the existing variables — **never** the `timeline-node.tsx` component, and carrying
 * **no** `data-timeline-node`, **no** `data-state` and no `border-tertiary` / `bg-tertiary` — plus a
 * nested `<ul>` whose single `<li>` carries **no** `data-timeline-entry`. The document's node count
 * therefore stays exactly 6 at the payload's 4 / 2 split, and the sub-role is never a 7th top-level
 * entry (Phase 2 D-08, A4).
 *
 * ── The node's `data-state` is the static path ────────────────────────────────────────────────
 * `<TimelineNode>` renders the payload's own `node` field into `data-state`; the leaf's scrubbed
 * `onUpdate` rewrites the same attribute from its own progress. The two are distinct sites (C10).
 */

/**
 * The entry's internal line rhythm, in pixels.
 *
 * A named constant rather than a bare literal (CONVENTIONS (c)); the UI-SPEC fixes the timeline's
 * row gap (`--timeline-entry-gap`) but gives an entry's internal rhythm no token. Moved here from
 * the section by plan 06-03.
 */
const ENTRY_LINE_GAP_PX = 8

/**
 * The node's `left`, expressed entirely from §3a variables.
 *
 * The `<ol>` insets every entry by `--timeline-entry-inset`, so an absolutely-positioned node
 * inside an entry must travel back by that inset and forward to the rail's centre before it can sit
 * over the rail's column: `rail-left + rail-width / 2 − node-size / 2 − entry-inset` = 19 + 1 − 8 −
 * 56. No literal enters the class — every term is a declared variable (CONVENTIONS (c)).
 */
const NODE_LEFT_CLASS =
  'left-[calc(var(--timeline-rail-left)+var(--timeline-rail-width)/2-var(--timeline-node-size)/2-var(--timeline-entry-inset))]'

export function TimelineEntry({ experience, locale }: { experience: Experience; locale: Locale }) {
  const sub = experience.sub

  return (
    <li
      data-timeline-entry={''}
      className="relative flex flex-col"
      style={{ gap: ENTRY_LINE_GAP_PX }}
    >
      {/* The node sits over the rail's column at the entry's own top. It is out of flow, so the
          entry's content column is unaffected. */}
      <span className={`absolute top-0 ${NODE_LEFT_CLASS}`}>
        <TimelineNode node={experience.node} />
      </span>

      <p className="text-eyebrow text-green-deep">{experience.companyName}</p>
      <p className="text-card-title-md text-primary-foreground">{experience.role}</p>
      <p className="text-mono-tiny text-muted-on-cream">{experience.period[locale]}</p>
      <p className="text-mono-tiny text-muted-on-cream">{experience.meta[locale]}</p>
      <p className="text-body-compact text-muted-on-cream">{experience.text[locale]}</p>

      {/* The chips take the section's own secondary token at the row, not the badge's dark-theme
          `text-foreground`: the shared `CardPill` is composed verbatim (never forked), and its
          near-white text measures 1.01:1 on the cream panel. The descendant override is scoped to
          this row, so the same primitive keeps its own colour on the dark project cards. */}
      <div className="flex flex-wrap gap-[var(--pill-row-gap)] [&_[data-card-pill]]:text-muted-on-cream">
        {experience.tags.map((tag) => (
          <CardPill key={tag} label={tag} />
        ))}
      </div>

      {sub ? (
        <>
          <span
            aria-hidden="true"
            className="block h-[calc(var(--timeline-node-size)*0.75)] w-[calc(var(--timeline-node-size)*0.75)] rounded-[var(--radius-pill)] bg-[var(--timeline-track)]"
          />
          <ul className="flex flex-col" style={{ gap: ENTRY_LINE_GAP_PX }}>
            <li className="flex flex-col" style={{ gap: ENTRY_LINE_GAP_PX }}>
              <p className="text-body-compact text-primary-foreground">{sub.role}</p>
              <p className="text-mono-tiny text-muted-on-cream">{sub.period[locale]}</p>
              <p className="text-body-compact text-muted-on-cream">{sub.text[locale]}</p>
            </li>
          </ul>
        </>
      ) : null}
    </li>
  )
}
