import { useLocale, useTranslations } from 'next-intl'

import { Timeline } from '@/components/experience/timeline'
import { TimelineEntry } from '@/components/experience/timeline-entry'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { SplitReveal } from '@/components/motion/split-reveal'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import type { Experience as ExperienceEntity } from '@/types/entities'

/**
 * The Experiência section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={5}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * **It never fetches.** The six roles arrive as props from the route's existing single
 * `await getResume()` (D-05), so the phase adds no sixth accessor and no second call.
 *
 * The `<h2 id="experiencia-heading">` element is the one Phase 1 shipped, **moved out of `page.tsx`
 * with its class changed alongside it, never deleted** (D-09).
 *
 * **Every secondary line here is `text-muted-on-cream`**: CONVENTIONS (b) prohibits
 * `text-muted-foreground` on the cream panel (2.03:1), and the company name takes the declared
 * `--green-deep` (10.13:1), the pair `01-UI-SPEC.md:347` blesses as Phase 6's company-name colour
 * (D-15).
 *
 * Plan 06-03 mounts `<Timeline>` here: the six `<TimelineEntry>` elements are its `children`, so the
 * server renders the content and the leaf holds only the rail, the fill, the one scrubbed trigger
 * and the DOM queries (D-05, D-11). The `<h2>` and the eyebrow live in the left column of a
 * `lg:grid-cols-2` grid and the `<Timeline>` in the right, so the two are **sibling columns** and no
 * heading can ever meet the rail (A15).
 *
 * `transitions[4]`'s handoff choreography — the rail's `62% → 100%` continuation and the last
 * node's `1 → 1.3 → 1` pulse — is **Phase 8's** (§Spec conflicts #1). Phase 6 ships the fill over
 * the section's **own** scroll (0 → 1) and the node states, which is what ROADMAP criterion 4 names.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

export function Experience({ experiences }: { experiences: ExperienceEntity[] }) {
  const t = useTranslations('experience')
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // rather than asserted: a locale outside the closed set falls back to the default instead of
  // indexing `Localized<T>` with an unknown key (the `skills.tsx` precedent).
  const rawLocale = useLocale()
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE

  return (
    /*
      The two-column shell (post-milestone polish, defect 3): at `lg` and up the eyebrow and the
      `<h2>` occupy the left column and the `<Timeline>` the right, so the heading sits beside the
      rail rather than above it. Below `lg` the grid collapses to one column and the section keeps
      its previous stacked order. The `<h2>` still precedes `<Timeline>` in source order, so the
      rail's ancestor chain can never reach a heading (A15) — the columns are siblings, not nested.
    */
    <div className="grid gap-[var(--experience-columns-gap)] lg:grid-cols-2 lg:items-start">
      <div className="flex flex-col">
        {/* The spec's `sections[4].index` literal, the locked separator, then the localized word. The
            eyebrow is a `<p>`, never a heading, so Experiência carries exactly one heading (A2). */}
        <p className="text-eyebrow text-muted-on-cream">{`04${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
        <SplitReveal variant="heading">
          <h2
            id="experiencia-heading"
            tabIndex={ANCHOR_FOCUS_TABINDEX}
            className="text-section-display-md"
          >
            {t('heading')}
            {/* `lg:block` breaks the accent onto its own line at `lg+` only: `experi` on the first
                line and `ência` on the second, with no JSX space literal, so the one-word clause
                still holds and below `lg` the heading stays the single word `experiência`. */}
            <span className="font-serif text-tertiary italic lg:block">{t('headingAccent')}</span>
          </h2>
        </SplitReveal>
      </div>

      {/*
        The timeline container. The `<ol>` is the accessible content: a screen-reader visitor reads
        the six roles in reverse-chronological order from it, and the rail, the fill and the nodes
        are `aria-hidden` decorative layers over it (A4).
      */}
      <Timeline label={t('timelineLabel')}>
        {experiences.map((experience) => (
          <TimelineEntry key={experience.id} experience={experience} locale={locale} />
        ))}
      </Timeline>
    </div>
  )
}
