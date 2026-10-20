import { ExperienceMark } from '@/components/experience/experience-mark'
import { CardPill } from '@/components/projects/card-pill'
import { formatRoleDuration, formatRolePeriod } from '@/lib/experience/dates'
import type { FlatExperienceRole } from '@/lib/experience/roles'
import type { Locale } from '@/i18n/locales'

/**
 * One track card — a directive-free leaf rendering a single **role** (D-02).
 *
 * ── One card per role, not per company ──────────────────────────────────────────────────────────
 * Six companies become seven cards because ABDOU alone carries two roles. The order is the
 * flattened order this component receives; it never sorts and never reads `company.roles`.
 *
 * ── The field set is deliberate ─────────────────────────────────────────────────────────────────
 * The mark, the company name, the role's own title, the role's own period and duration, its
 * description and its tags. It reads `role.description[locale]` and never `companyDescription`,
 * `scopeLine` or `location` (proposal rows 14 and 32 delete the location line).
 *
 * **The two ABDOU cards are adjacent and share one mark** — that repetition is the only signal
 * that they are one company (D-07). There is no other chrome on the card at all (D-03): the block
 * is typographic, on the cream surface, separated by space and the rail.
 *
 * ── No date, duration or location literal is typed here ─────────────────────────────────────────
 * Every time line comes from `src/lib/experience/dates.ts` over the role's ISO `startDate` /
 * `endDate` (D-04), so a date edit moves the card with it. The company name takes the declared
 * `--green-deep` (10.13:1) and every secondary line `text-muted-on-cream` (8.91:1); the dark-surface
 * muted token appears nowhere here (CONVENTIONS (b)).
 *
 * ── It is not focusable and carries no state ────────────────────────────────────────────────────
 * The card is a `<article>` with no `tabIndex`; the stage writes its `data-state` attribute from
 * the track's own progress, and CSS is what dims the inactive cards (A11, D-05).
 */
export function ExperienceCard({ entry, locale }: { entry: FlatExperienceRole; locale: Locale }) {
  const { company, role } = entry
  const duration = formatRoleDuration(role, locale)

  return (
    <article
      data-experience-card=""
      className="flex w-[var(--experience-card-width)] shrink-0 flex-col gap-[var(--experience-card-line-gap)]"
    >
      <ExperienceMark companyName={company.companyName} companyLogoUrl={company.companyLogoUrl} />
      <p className="text-eyebrow text-green-deep">{company.companyName}</p>
      <p className="text-card-title-md text-primary-foreground">{role.title}</p>
      <p className="text-mono-tiny text-muted-on-cream">{formatRolePeriod(role, locale)}</p>
      {duration !== null ? <p className="text-mono-tiny text-muted-on-cream">{duration}</p> : null}
      <p className="text-body-compact text-muted-on-cream">{role.description[locale]}</p>

      {/* The chips take the section's own secondary token at the row, not the pill's dark-theme
          `text-foreground`: the shared `CardPill` is composed verbatim (never forked), and its
          near-white text measures 1.01:1 on the cream panel. The override is scoped to this row. */}
      <div className="[&_[data-card-pill]]:text-muted-on-cream flex flex-wrap gap-[var(--pill-row-gap)]">
        {role.tags.map((tag) => (
          <CardPill key={tag} label={tag} />
        ))}
      </div>
    </article>
  )
}
