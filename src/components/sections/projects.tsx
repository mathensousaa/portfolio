import { useLocale, useTranslations } from 'next-intl'

import { SplitReveal } from '@/components/motion/split-reveal'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { ProjectCard, type ProjectCardVariant } from '@/components/projects/project-card'
import { ProjectStack } from '@/components/projects/project-stack'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import type { SideProject } from '@/types/entities'

/**
 * The Projetos section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={4}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * **It never fetches.** The four cards arrive as props from the route's existing single
 * `await getResume()` (D-05), so the phase adds no sixth accessor and no second call. Card 04's
 * bracketed sentinels render verbatim because its payload row carries `metadata.stub` true — no
 * content is fabricated here.
 *
 * The `<h2 id="projetos-heading">` element is the one Phase 1 shipped, **moved out of `page.tsx`
 * with its class changed alongside it, never deleted** (D-09). That move is what takes the page's own
 * split-wrap count to zero, so both committed probe pins are amended in the same commit.
 *
 * The four `<ProjectCard>` elements are rendered as `children` of `<ProjectStack>`, whose leaf holds
 * only the container, the section's one `ScrollTrigger` and the `querySelectorAll` that reaches them
 * — so the cards never enter the client module graph (D-05). **The stack is never wrapped in
 * `Reveal`**: a transformed ancestor breaks `position: sticky`.
 */

/**
 * Narrows the payload's `metadata.variant` to the closed 4-key card variant set.
 *
 * A **runtime narrowing**, never an unchecked cast: the entity types `metadata` as
 * `Record<string, unknown>`, so the value is validated against the four known keys and falls back to
 * variant 0 for anything else.
 */
function toProjectVariant(value: unknown): ProjectCardVariant {
  return value === 1 || value === 2 || value === 3 ? value : 0
}

export function Projects({ projects }: { projects: SideProject[] }) {
  const t = useTranslations('projects')
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // rather than asserted: a locale outside the closed set falls back to the default instead of
  // indexing `Localized<T>` with an unknown key (the `experience.tsx` precedent).
  const rawLocale = useLocale()
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE

  return (
    <>
      <SplitReveal variant="heading">
        <h2
          id="projetos-heading"
          tabIndex={ANCHOR_FOCUS_TABINDEX}
          className="text-section-display-lg"
        >
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/* The year range is the spec's own bracketed sentinel: `SideProject` has no date column, so no
          year is invented and none is rendered as a number. */}
      <p className="text-mono-tiny text-muted-foreground">{t('range')}</p>

      {/* The stack: four bespoke cards pinned by CSS `position: sticky` inside a container whose flow
          height gives them travel. The leaf holds the one trigger; the cards are `children`, so they
          stay out of the client module graph. */}
      <ProjectStack>
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            variant={toProjectVariant(project.metadata?.variant)}
            locale={locale}
            openProjectLabel={t('openProject', { name: project.name })}
            imagePlaceholderLabel={t('imagePlaceholder')}
          />
        ))}
      </ProjectStack>
    </>
  )
}
