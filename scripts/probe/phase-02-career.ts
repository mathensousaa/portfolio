/**
 * The career half of the mock dataset, asserted through the accessor layer.
 *
 * It imports `@/lib/api/accessors` and never a `@/lib/mock/*` module, so it proves the assembled
 * payload a section will render rather than the literals alone. Every mismatch throws an `Error`
 * that names the failing row and field, so a wrong company is distinguishable from a missing
 * sub-role or a short `bullets` array.
 *
 * The project half compares against `docs/mockup-spec.json` itself rather than against a
 * transcription, so the assertion survives the author replacing card 04's declared placeholder.
 *
 * It runs in process through the retained probe harness (`tsconfig.probe.json` + the `@/` shim).
 */
import { LOCALES } from '@/i18n/locales'
import { getResume } from '@/lib/api/accessors'
import type { EmploymentType, Experience, SideProject } from '@/types/entities'
import type { Localized } from '@/types/localized'

import spec from '../../docs/mockup-spec.json'

const EXPECTED_COMPANIES = [
  'CI&T',
  '8 Figure Agency',
  'Vello Aceleradora de E-commerces',
  'ABDOU | Retail Design',
  'IFSP · Instituto Federal de São Paulo',
  'Industrial Service',
]

const EXPERIENCE_COUNT = 6
const SUB_ROLE_INDEX = 3
const EXPECTED_SUB_ROLE = 'Front-end Software Development Intern'

// The runtime mirror of the `EmploymentType` union. Typing it as the union is what keeps the two
// from drifting: a value dropped from the union stops compiling here.
const EMPLOYMENT_TYPES: readonly EmploymentType[] = [
  'full-time',
  'contract',
  'intern',
  'apprenticeship',
  'freelance',
]
const EMPLOYMENT_TYPE_SET: ReadonlySet<string> = new Set<string>(EMPLOYMENT_TYPES)

const EXPECTED_PROJECT_NAMES = ['Taskion', 'orcaAi', 'Wedhub']
const PROJECT_COUNT = 4
const STUB_CARD_INDEX = 3
const BRACKET = '['

function assertBilingual(field: string, value: Localized<string>): void {
  for (const locale of LOCALES) {
    const text = value[locale]

    if (typeof text !== 'string' || text.length === 0) {
      throw new Error(
        `${field}.${locale}: expected a non-empty string, received ${JSON.stringify(text)}`,
      )
    }
  }
}

function assertExperiences(experiences: Experience[]): void {
  if (experiences.length !== EXPERIENCE_COUNT) {
    throw new Error(
      `experiences.length: expected ${EXPERIENCE_COUNT}, received ${experiences.length}`,
    )
  }

  experiences.forEach((experience, index) => {
    const expectedCompany = EXPECTED_COMPANIES[index]

    if (experience.companyName !== expectedCompany) {
      throw new Error(
        `experiences[${index}].companyName: expected "${expectedCompany}", received "${experience.companyName}"`,
      )
    }

    assertBilingual(`experiences[${index}].period`, experience.period)

    if (experience.bullets.length !== experience.tags.length) {
      throw new Error(
        `experiences[${index}].bullets: expected one bullet per tag (${experience.tags.length}), received ${experience.bullets.length}`,
      )
    }

    if (!EMPLOYMENT_TYPE_SET.has(experience.employmentType)) {
      throw new Error(
        `experiences[${index}].employmentType: "${experience.employmentType}" is outside the EmploymentType union`,
      )
    }
  })

  const sub = experiences[SUB_ROLE_INDEX].sub

  if (sub === null) {
    throw new Error(
      `experiences[${SUB_ROLE_INDEX}].sub: expected the nested sub-role, received null`,
    )
  }

  if (sub.role !== EXPECTED_SUB_ROLE) {
    throw new Error(
      `experiences[${SUB_ROLE_INDEX}].sub.role: expected "${EXPECTED_SUB_ROLE}", received "${sub.role}"`,
    )
  }

  assertBilingual(`experiences[${SUB_ROLE_INDEX}].sub.period`, sub.period)
  assertBilingual(`experiences[${SUB_ROLE_INDEX}].sub.text`, sub.text)
}

/** Every text member of a card the D-09/D-10 placeholder scoping applies to. */
function cardTextMembers(project: SideProject): string[] {
  return [project.name, project.tagline ?? '', project.description ?? '', ...project.techStack]
}

function assertProjects(projects: SideProject[]): void {
  if (projects.length !== PROJECT_COUNT) {
    throw new Error(`projects.length: expected ${PROJECT_COUNT}, received ${projects.length}`)
  }

  const specCards = spec.data.projectCards
  const stubCard = projects[STUB_CARD_INDEX]
  const stubSpec = specCards[STUB_CARD_INDEX]

  EXPECTED_PROJECT_NAMES.forEach((name, index) => {
    if (projects[index].name !== name) {
      throw new Error(
        `projects[${index}].name: expected "${name}", received "${projects[index].name}"`,
      )
    }
  })

  if (stubCard.name !== stubSpec.name) {
    throw new Error(
      `projects[${STUB_CARD_INDEX}].name: expected the spec's card-04 placeholder "${stubSpec.name}", received "${stubCard.name}"`,
    )
  }

  if (stubCard.description !== stubSpec.description) {
    throw new Error(
      `projects[${STUB_CARD_INDEX}].description: expected the spec's card-04 placeholder, received ${JSON.stringify(stubCard.description)}`,
    )
  }

  if (JSON.stringify(stubCard.techStack) !== JSON.stringify(stubSpec.tags)) {
    throw new Error(
      `projects[${STUB_CARD_INDEX}].techStack: expected the spec's card-04 placeholder tags ${JSON.stringify(stubSpec.tags)}, received ${JSON.stringify(stubCard.techStack)}`,
    )
  }

  if (stubCard.metadata?.stub !== true) {
    throw new Error(
      `projects[${STUB_CARD_INDEX}].metadata.stub: expected true, received ${JSON.stringify(stubCard.metadata?.stub)}`,
    )
  }

  projects.forEach((project, index) => {
    const expectedVariant = specCards[index].variant

    if (project.metadata?.variant !== expectedVariant) {
      throw new Error(
        `projects[${index}].metadata.variant: expected ${expectedVariant}, received ${JSON.stringify(project.metadata?.variant)}`,
      )
    }
  })

  if (!projects[0].techStack.includes('Supabase')) {
    throw new Error(
      `projects[0].techStack: expected to contain "Supabase", received ${JSON.stringify(projects[0].techStack)}`,
    )
  }

  if (!projects[2].techStack.includes('Nest.js')) {
    throw new Error(
      `projects[2].techStack: expected to contain "Nest.js", received ${JSON.stringify(projects[2].techStack)}`,
    )
  }

  if (projects[1].techStack.length !== 0) {
    throw new Error(
      `projects[1].techStack: expected [] (the CV states no technology for orcaAi), received ${JSON.stringify(projects[1].techStack)}`,
    )
  }

  const bracketed = projects
    .map((project, index) => ({ index, members: cardTextMembers(project) }))
    .filter((card) => card.members.some((member) => member.includes(BRACKET)))

  if (bracketed.length !== 1 || bracketed[0].index !== STUB_CARD_INDEX) {
    throw new Error(
      `bracketed placeholders: expected only projects[${STUB_CARD_INDEX}] (the declared stub), received ${JSON.stringify(bracketed.map((card) => card.index))}`,
    )
  }
}

export async function run(): Promise<void> {
  const { experiences, projects } = await getResume()

  assertExperiences(experiences)
  assertProjects(projects)
}
