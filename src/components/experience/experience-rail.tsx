import { ExperienceMark } from '@/components/experience/experience-mark'
import { formatRolePeriod } from '@/lib/experience/dates'
import type { FlatExperienceRole } from '@/lib/experience/roles'
import type { Locale } from '@/i18n/locales'

/**
 * The rail — a **static map** of the seven roles that stays put while the cards move (D-05).
 *
 * ── Every position is derived, never typed ──────────────────────────────────────────────────────
 * Each group's horizontal position is `index / (count − 1)` of the rail, expressed as a
 * percentage, and the group also translates **by that same percentage of its own width**. That
 * pair is what anchors the first group's left edge at the rail's start and the last group's right
 * edge at its end, so a wide label can never widen the page — the compacted position and the
 * compacted anchor move together.
 *
 * ── One grammar for every label ─────────────────────────────────────────────────────────────────
 * Each label is `formatRolePeriod(role, locale)` over the role's own ISO dates (D-04): three
 * letters, a space, four digits, the en dash, then the same shape or the locale's present label.
 * There is no year-only and no month-only label anywhere, and no format is mixed. The label is
 * uppercased by CSS (the `text-eyebrow` role carries `text-transform`), **never** by a string call.
 *
 * ── All of it is decorative ─────────────────────────────────────────────────────────────────────
 * The rail, its fill, the dots, the chips and the labels carry `aria-hidden`; the `<ol>` is the
 * accessible content and carries the same seven roles in the same order (A12, D-09).
 */
export function ExperienceRail({
  roles,
  locale,
}: {
  roles: readonly FlatExperienceRole[]
  locale: Locale
}) {
  const steps = Math.max(roles.length - 1, 1)

  return (
    <div data-timeline-rail="" aria-hidden="true" className="relative w-full">
      <div className="absolute inset-x-[var(--timeline-rail-inset)] top-[calc(var(--timeline-node-size)/2)] h-[var(--timeline-rail-width)] bg-[var(--timeline-track)]">
        <div
          data-timeline-fill=""
          aria-hidden="true"
          className="bg-tertiary h-full w-full origin-left"
        />
      </div>

      {roles.map((entry, index) => {
        const position = (index / steps) * 100

        return (
          <div
            key={entry.role.id}
            className="absolute top-0 flex flex-col items-center gap-[var(--experience-rail-gap)]"
            style={{ left: `${position}%`, transform: `translateX(-${position}%)` }}
          >
            <span
              data-experience-dot=""
              aria-hidden="true"
              className="border-tertiary bg-primary data-[state=active]:bg-tertiary block h-[var(--timeline-node-size)] w-[var(--timeline-node-size)] rounded-[var(--radius-pill)] border-[length:var(--timeline-node-border)]"
            />
            <span
              data-experience-chip=""
              aria-hidden="true"
              className="flex h-[var(--experience-chip-size)] w-[var(--experience-chip-size)] items-center justify-center data-[state=past]:opacity-[var(--experience-chip-dim-opacity)]"
            >
              <ExperienceMark
                companyName={entry.company.companyName}
                companyLogoUrl={entry.company.companyLogoUrl}
              />
            </span>
            <span
              aria-hidden="true"
              className="text-mono-tiny text-muted-on-cream whitespace-nowrap uppercase"
            >
              {formatRolePeriod(entry.role, locale)}
            </span>
          </div>
        )
      })}
    </div>
  )
}
