import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { routing } from '@/i18n/routing'
import { getExperiences, getProfile, getProjects, getResume, getSkills } from '@/lib/api/accessors'
import { resolveLocalized } from '@/lib/i18n/localized'
import { NAV_ITEMS } from '@/lib/presentation/nav'
import { mergeSkillsWithPresentation } from '@/lib/presentation/tiles'
import type { Skill } from '@/types/entities'

/**
 * The temporary verification surface for Phase 2 (D-18): a Server Component that awaits every
 * typed accessor and renders each payload, so the phase is provable with no section existing.
 *
 * It reaches its data the way a section will — through the accessor layer and the presentation
 * helper, never through the transport module and never through the data modules directly. The
 * counts below are rendered from the payload (`categories.length`, `allSkills.length`,
 * `experiences.length`, `projects.length`) rather than written as literals, so each attribute
 * proves the data instead of restating an expectation.
 *
 * Deleted in task 3 of plan 02-05, once the evidence is captured in the plan SUMMARY. The probes
 * outlive it.
 */
export default async function ScratchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)

  const [profile, resume, experiences, categories, projects] = await Promise.all([
    getProfile(),
    getResume(),
    getExperiences(),
    getSkills(),
    getProjects(),
  ])

  const allSkills: Skill[] = categories.flatMap((category) => category.skills)
  const tiles = mergeSkillsWithPresentation(allSkills)

  return (
    <main className="min-h-svh bg-background px-6 py-24 text-foreground">
      <h1 className="text-foreground">Phase 2 data surface</h1>

      <section data-accessor="getProfile" className="text-muted-foreground">
        <h2 className="text-foreground">{profile.name}</h2>
        <p>{profile.title}</p>
        <p>{profile.location}</p>
        <p>{profile.email}</p>
      </section>

      <section data-accessor="getResume" className="text-muted-foreground">
        <h2 className="text-foreground">aggregate</h2>
        <ul>
          {Object.keys(resume).map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      </section>

      <section
        data-accessor="getExperiences"
        data-experience-count={experiences.length}
        className="text-muted-foreground"
      >
        <h2 className="text-foreground">experiences</h2>
        <ul>
          {experiences.map((experience) => (
            <li key={experience.id}>
              <p>{experience.companyName}</p>
              <p>{experience.role}</p>
              <p>{resolveLocalized(experience.period, locale)}</p>
              <p>{resolveLocalized(experience.text, locale)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        data-accessor="getSkills"
        data-category-count={categories.length}
        data-skill-count={allSkills.length}
        className="text-muted-foreground"
      >
        <h2 className="text-foreground">skills</h2>
        <ul>
          {categories.map((category) => (
            <li key={category.id}>{resolveLocalized(category.label, locale)}</li>
          ))}
        </ul>
      </section>

      <section
        data-accessor="getProjects"
        data-project-count={projects.length}
        className="text-muted-foreground"
      >
        <h2 className="text-foreground">projects</h2>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>{project.name}</li>
          ))}
        </ul>
      </section>

      <section data-tile-view-model-count={tiles.length} className="text-muted-foreground">
        <h2 className="text-foreground">tile view models</h2>
        <ul>
          {tiles.map((tile) => (
            <li key={tile.key} data-tile-key={tile.key}>
              <span>{tile.skill.name}</span>
              <span>{tile.presentation.fill}</span>
              <span>{tile.presentation.x}</span>
              <span>{tile.presentation.y}</span>
              <span>{tile.presentation.rotation}</span>
            </li>
          ))}
        </ul>
      </section>

      <nav data-nav-count={NAV_ITEMS.length} className="text-muted-foreground">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>{resolveLocalized(item.label, locale)}</li>
          ))}
        </ul>
      </nav>
    </main>
  )
}
