import { useLocale, useTranslations } from 'next-intl'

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
 * Plan 06-03 replaces the minimal-but-real timeline below with the rail, the fill, the node states,
 * the scrubbed trigger and the ABDOU sub-role; the `data-timeline` hook is the seam it fills.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

/**
 * The entry's internal line rhythm, in pixels.
 *
 * A named constant rather than a bare literal (CONVENTIONS (c)). It is a **resolved default owned by
 * this section until plan 06-03 moves the entry into its own component** — the UI-SPEC fixes the
 * timeline's row gap (`--timeline-entry-gap`) but gives an entry's internal rhythm no token.
 */
const ENTRY_LINE_GAP_PX = 8

export function Experience({ experiences }: { experiences: ExperienceEntity[] }) {
  const t = useTranslations('experience')
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // rather than asserted: a locale outside the closed set falls back to the default instead of
  // indexing `Localized<T>` with an unknown key (the `skills.tsx` precedent).
  const rawLocale = useLocale()
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE

  return (
    <>
      {/* The spec's `sections[4].index` literal, the locked separator, then the localized word. The
          eyebrow is a `<p>`, never a heading, so Experiência carries exactly one heading (A2). */}
      <p className="text-eyebrow text-muted-on-cream">{`04${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="experiencia-heading" className="text-section-display-md text-primary-foreground">
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/* The hint line — `text-serif-lead` on the cream panel, the spec's own copy. */}
      <p className="text-serif-lead text-muted-on-cream">{t('hint')}</p>

      {/*
        The timeline container. The `<ol>` is the accessible content: a screen-reader visitor reads the
        six roles in reverse-chronological order from it, and the rail, the fill and the nodes 06-03
        adds are `aria-hidden` decorative layers over it.
      */}
      <div data-timeline className="mt-[var(--timeline-entry-gap)]">
        <ol
          aria-label={t('timelineLabel')}
          className="flex flex-col gap-[var(--timeline-entry-gap)] pl-[var(--timeline-entry-inset)]"
        >
          {experiences.map((experience) => (
            <li
              key={experience.id}
              data-timeline-entry
              className="flex flex-col"
              style={{ gap: ENTRY_LINE_GAP_PX }}
            >
              <p className="text-eyebrow text-green-deep">{experience.companyName}</p>
              <p className="text-card-title-md text-primary-foreground">{experience.role}</p>
              <p className="text-mono-tiny text-muted-on-cream">{experience.period[locale]}</p>
              <p className="text-mono-tiny text-muted-on-cream">{experience.meta[locale]}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
