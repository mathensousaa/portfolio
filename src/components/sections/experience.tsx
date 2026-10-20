import { useLocale, useTranslations } from 'next-intl'

import { EXPERIENCE_INDEX_PAD } from '@/components/experience/experience-constants'
import { ExperienceCard } from '@/components/experience/experience-card'
import { ExperienceList } from '@/components/experience/experience-list'
import { ExperienceRail } from '@/components/experience/experience-rail'
import { ExperienceStage } from '@/components/experience/experience-stage'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { SplitReveal } from '@/components/motion/split-reveal'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { formatPeriod } from '@/lib/experience/dates'
import { flattenExperienceRoles } from '@/lib/experience/roles'
import type { Experience as ExperienceEntity } from '@/types/entities'

/**
 * The Experiência section's content — a directive-free Server Component that owns the eyebrow, the
 * one heading, the span line, the counter and the hint, and mounts the horizontal stage (D-01).
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={5}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * **It never fetches.** The six company rows arrive as props from the route's existing single
 * `await getResume()` (D-05), so the phase adds no sixth accessor and no second call.
 *
 * ── One order source, read once ────────────────────────────────────────────────────────────────
 * `flattenExperienceRoles(experiences)` is called exactly once and its array feeds the cards, the
 * rail **and** the list. Nothing here sorts: a second order would be the defect D-02 exists to
 * prevent, and `phase-01-experience.ts` asserts this file carries zero `.sort(`.
 *
 * ── The heading is the nav's anchor target ─────────────────────────────────────────────────────
 * The `<h2 id="experiencia-heading">` is the one Phase 1 shipped, and it stays visible and
 * focusable in **both** modes: the stage hides only its pinned layer, never an ancestor of this
 * heading (D-08, D-09). With the old column constraint gone it renders on one line at `md` and up,
 * and its accent span stays inline rather than breaking, so the word reads unbroken at every width
 * the track runs at (proposal row 10).
 *
 * ── Every secondary line is `text-muted-on-cream` ──────────────────────────────────────────────
 * CONVENTIONS (b) prohibits `text-muted-foreground` on the cream panel (2.03:1); the company names
 * on the cards and in the list take the declared `--green-deep` (10.13:1), and the accent span is
 * the section's one bare `text-tertiary` use.
 */

/**
 * The spec's `sections[4].index` literal, declared once.
 *
 * Every other number in this file comes from a constant — the counter padding from
 * `EXPERIENCE_INDEX_PAD`, the index from the role's position. The eyebrow's section number is the
 * spec's own property, so it is named here rather than transcribed into the template, which is what
 * makes a re-indexed section a one-line change (IN-05).
 */
export const SECTION_INDEX = '04'

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

/** A counter field: a one-based index padded to the section's two-digit width. */
function padIndex(value: number): string {
  return String(value).padStart(EXPERIENCE_INDEX_PAD, '0')
}

export function Experience({ experiences }: { experiences: ExperienceEntity[] }) {
  const t = useTranslations('experience')
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // rather than asserted: a locale outside the closed set falls back to the default instead of
  // indexing `Localized<T>` with an unknown key (the `skills.tsx` precedent).
  const rawLocale = useLocale()
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const roles = flattenExperienceRoles(experiences)

  // An empty payload renders nothing rather than throwing: this is a Server Component, so an
  // unguarded `roles[0]` would fail the whole route, not degrade one section. The stage already
  // returns on the same condition, and inventing placeholder copy would be a second fact.
  if (roles.length === 0) return null

  // The whole span, derived from the first role's start and the last role's end through the same
  // period helper that paints every label — no date is typed here (D-04).
  const first = roles[0]
  const last = roles[roles.length - 1]
  const span = formatPeriod(first.role.startDate, last.role.endDate, locale)

  return (
    <ExperienceStage
      heading={
        <div className="flex flex-col gap-[var(--experience-heading-gap)]">
          {/* The spec's `sections[4].index`, the locked separator, then the localized word. The
              eyebrow is a `<p>`, never a heading, so Experiência carries exactly one heading (A2). */}
          <p className="text-eyebrow text-muted-on-cream">{`${SECTION_INDEX}${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>

          <div className="flex flex-wrap items-baseline justify-between gap-[var(--experience-heading-row-gap)]">
            <SplitReveal variant="heading">
              <h2
                id="experiencia-heading"
                tabIndex={ANCHOR_FOCUS_TABINDEX}
                className="text-section-display-md md:whitespace-nowrap"
              >
                {t('heading')}
                {/* The accent is an inline span with no forced break, so the word reads unbroken at
                    `md` and up and wraps on its own only where the line genuinely cannot fit it. */}
                <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
              </h2>
            </SplitReveal>

            {/* The span and the decorative counter, right-aligned in the heading row (proposal row
                11). The counter is `aria-hidden`: the same information reaches a screen reader
                through the ordered list, so it is not a second reading (D-10). The "scroll to
                navigate" hint that used to sit beside them is gone — the owner read it as an
                instruction nobody had planned, and the rail above the cards already shows that the
                section travels. */}
            <div className="flex flex-wrap items-baseline justify-end gap-[var(--experience-heading-row-gap)]">
              <p className="text-mono-tiny text-muted-on-cream">{span}</p>
              <p
                data-experience-counter=""
                aria-hidden="true"
                className="text-mono-tiny text-muted-on-cream tabular-nums"
              >
                {`${padIndex(1)} / ${padIndex(roles.length)}`}
              </p>
            </div>
          </div>
        </div>
      }
      rail={<ExperienceRail roles={roles} locale={locale} />}
      list={<ExperienceList roles={roles} label={t('timelineLabel')} locale={locale} />}
    >
      {roles.map((entry) => (
        <ExperienceCard key={entry.role.id} entry={entry} locale={locale} />
      ))}
    </ExperienceStage>
  )
}
