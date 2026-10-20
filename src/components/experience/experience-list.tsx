import { ExperienceMark } from '@/components/experience/experience-mark'
import { CardPill } from '@/components/projects/card-pill'
import { formatRoleDuration, formatRolePeriod } from '@/lib/experience/dates'
import type { FlatExperienceRole } from '@/lib/experience/roles'
import type { Locale } from '@/i18n/locales'

/**
 * The `<ol>` reading path — the section's accessible content and its reduced-motion / below-`md`
 * fallback (D-08).
 *
 * ── It is a real list in flow, never hidden content ─────────────────────────────────────────────
 * The seven roles render here in the same order as the track: oldest first, one `<li>` per role,
 * with the same mark, company, title, period, duration, description and tags as the card. This is
 * what a keyboard visitor reaches, what a screen reader reads, and what every visitor sees below
 * `md` and under `prefers-reduced-motion` — the pinned layer is hidden there and this list is
 * visible, never the other way round.
 *
 * ── The list and the track share one order source ───────────────────────────────────────────────
 * Both receive `flattenExperienceRoles`' own array; neither sorts, and no date, duration or
 * location literal is typed here — every time line is derived from the role's ISO dates (D-04).
 *
 * ── One item template, six facts, no seventh line ───────────────────────────────────────────────
 * Each `<li>` states the mark, the company, the role's title, the role's period, the role's
 * duration when it has one, the role's description and the role's tags — the same six facts the
 * card shows, from the same two date helpers. It adds no company total, no location, no spine and
 * no connector (proposal rows 21 and 32), and it carries no state attribute and no dim opacity,
 * so the fallback reads at full contrast in flow and is never a second copy of the track's
 * decoration (D-08).
 */
export function ExperienceList({
  roles,
  label,
  locale,
}: {
  roles: readonly FlatExperienceRole[]
  label: string
  locale: Locale
}) {
  return (
    <ol
      data-experience-list=""
      aria-label={label}
      className="flex flex-col gap-[var(--experience-list-gap)]"
    >
      {roles.map((entry) => {
        const duration = formatRoleDuration(entry.role, locale)

        return (
          <li
            key={entry.role.id}
            data-experience-item=""
            className="flex flex-col gap-[var(--experience-list-line-gap)]"
          >
            <ExperienceMark
              companyName={entry.company.companyName}
              companyLogoUrl={entry.company.companyLogoUrl}
              size="card"
            />
            <p className="text-eyebrow text-green-deep">{entry.company.companyName}</p>
            <p className="text-card-title-md text-primary-foreground">{entry.role.title}</p>
            <p className="text-mono-tiny text-muted-on-cream">
              {formatRolePeriod(entry.role, locale)}
            </p>
            {duration !== null ? (
              <p className="text-mono-tiny text-muted-on-cream">{duration}</p>
            ) : null}
            <p className="text-body-compact text-muted-on-cream">
              {entry.role.description[locale]}
            </p>
            <div className="flex flex-wrap gap-[var(--pill-row-gap)] [&_[data-card-pill]]:text-muted-on-cream">
              {entry.role.tags.map((tag) => (
                <CardPill key={tag} label={tag} />
              ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
