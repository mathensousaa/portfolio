import { useTranslations } from 'next-intl'

import { SplitReveal } from '@/components/motion/split-reveal'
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
 * split-wrap count to zero, so both committed probe pins are amended in this same commit.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

/** The card number's zero padding (`data.projectCards[].n` is `"01"`…`"04"`). */
const NUMBER_PAD = 2

/** The card number's stride — `n` is `displayOrder + 1`, zero-padded. */
const NUMBER_STRIDE = 1

export function Projects({ projects }: { projects: SideProject[] }) {
  const t = useTranslations('projects')

  return (
    <>
      {/* The spec's `sections[3].index` literal, the locked separator, then the localized word. The
          eyebrow is a `<p>`, never a heading, so Projetos carries exactly one heading (A2). */}
      <p className="text-eyebrow text-muted-foreground">{`03${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="projetos-heading" className="text-section-display-lg text-foreground">
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/* The year range is the spec's own bracketed sentinel: `SideProject` has no date column, so no
          year is invented and none is rendered as a number. */}
      <p className="text-mono-tiny text-muted-foreground">{t('range')}</p>

      {/*
        The stack container. Plan 06-02 replaces this minimal-but-real slice with the sticky stack —
        the four offsets, the card component, the arrow, the pills and the tinted image slot — and
        keeps this `data-project-stack` hook, so filling it out needs no architectural change. At this
        boundary each card renders its number, title and serif description from the payload, which is
        what proves the data path end to end.
      */}
      <div
        data-project-stack
        className="mt-[var(--project-card-gap)] flex flex-col gap-[var(--project-card-gap)]"
      >
        {projects.map((project) => (
          <article
            key={project.id}
            data-project-card
            className="rounded-[var(--radius-project-card)] bg-primary p-[var(--project-card-padding-y)_var(--project-card-padding-x)] text-primary-foreground"
          >
            <p className="text-eyebrow">
              {String(project.displayOrder * NUMBER_STRIDE + 1).padStart(NUMBER_PAD, '0')}
            </p>
            <p className="text-card-title-lg">{project.name}</p>
            <p className="text-serif-lead">{project.description}</p>
          </article>
        ))}
      </div>
    </>
  )
}
