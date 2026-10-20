import { ExperienceMark } from '@/components/experience/experience-mark'
import { CARD_TIME_SEPARATOR } from '@/components/experience/experience-constants'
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
 * The mark, the company name, the role's own title, one time line, the role's description and the
 * role's own tags. It reads `role.description[locale]` and never the retired company fields
 * (proposal rows 14 and 32 delete the location line).
 *
 * **The two ABDOU cards are adjacent and share one mark** — that repetition is the only signal
 * that they are one company (D-07). There is no other chrome on the card at all (D-03): the block
 * is typographic, on the cream surface, separated by space and the rail. It draws no box, so it
 * carries no zero-value reset either — there is no border to strip and no panel to clear.
 *
 * ── One time line, composed from three named parts ──────────────────────────────────────────────
 * `SET 2024 – SET 2025 · 1 ano 1 mês` (proposal row 31): the period helper, the separator the
 * constants module declares once, then the duration helper. The duration half is conditional, so
 * the open role states its period alone rather than a guessed count. No date, month, year or
 * separator is typed here — a date edit moves the line, the duration and the rail's label together.
 *
 * ── Why this line is not a duplicate of proposal row 14 ─────────────────────────────────────────
 * Row 14 moved the period **onto the rail**, and D-04 is later and explicit: "each card
 * additionally shows its own period and derived duration". Both exist on purpose and neither is
 * redundant — the rail's copy is a decorative label under a dot, while this one is the visible line
 * inside the card a visitor actually reads, and it is the only place the derived duration appears.
 *
 * ── It is not focusable and carries no state ────────────────────────────────────────────────────
 * The card is an `<article>` with no `tabIndex`; the stage writes its `data-state` attribute from
 * the track's own progress, and CSS is what dims the inactive cards (A11, D-05).
 */
export function ExperienceCard({ entry, locale }: { entry: FlatExperienceRole; locale: Locale }) {
  const { company, role } = entry
  const period = formatRolePeriod(role, locale)
  const duration = formatRoleDuration(role, locale)
  const timeLine = duration === null ? period : `${period}${CARD_TIME_SEPARATOR}${duration}`

  return (
    <article
      data-experience-card=""
      className="flex w-[var(--experience-card-width)] shrink-0 flex-col gap-[var(--experience-card-line-gap)]"
    >
      <ExperienceMark
        companyName={company.companyName}
        companyLogoUrl={company.companyLogoUrl}
        size="card"
      />
      <p className="text-eyebrow text-green-deep">{company.companyName}</p>
      <p className="text-card-title-md text-primary-foreground">{role.title}</p>
      <p className="text-mono-tiny text-muted-on-cream">{timeLine}</p>
      <p className="text-body-compact text-muted-on-cream">{role.description[locale]}</p>

      {/* The chips take the section's own secondary token at the row, not the pill's dark-theme
          `text-foreground`: the shared `CardPill` is composed verbatim (never forked), and its
          near-white text measures 1.01:1 on the cream panel. The override is scoped to this row. */}
      <div className="flex flex-wrap gap-[var(--pill-row-gap)] [&_[data-card-pill]]:text-muted-on-cream">
        {role.tags.map((tag) => (
          <CardPill key={tag} label={tag} />
        ))}
      </div>
    </article>
  )
}
