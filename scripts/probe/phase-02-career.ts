/**
 * The career half of the mock dataset, asserted through the accessor layer.
 *
 * It imports `@/lib/api/accessors` and never a `@/lib/mock/*` module, so it proves the assembled
 * payload a section will render rather than the literals alone. Every mismatch throws an `Error`
 * that names the failing row and field, so a wrong company is distinguishable from a wrong role
 * count or a short `bullets` array.
 *
 * The project half compares the card order and variants against `docs/mockup-spec.json` itself, and
 * asserts the retired placeholder sentinels are gone now that card 04 carries a real project.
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
/** Each company's role count, in `EXPECTED_COMPANIES` order. */
const EXPECTED_ROLE_COUNTS = [2, 1, 1, 2, 1, 1]
const EXPECTED_ROLE_TOTAL = 8
const ABDOU_INDEX = 3
/** ABDOU's two roles, per the owner's LinkedIn export, earliest first. */
const EXPECTED_ABDOU_ROLES = [
  {
    title: 'Software Engineer Intern',
    employmentType: 'intern',
    startDate: '2023-07-01',
    endDate: '2024-09-01',
  },
  {
    title: 'Software Engineer',
    employmentType: 'full-time',
    startDate: '2024-09-01',
    endDate: '2025-09-01',
  },
]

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

const EXPECTED_PROJECT_NAMES = ['Taskion', 'orcaAi', 'Wedhub', 'Ads Reports']
const PROJECT_COUNT = 4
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

    const expectedRoleCount = EXPECTED_ROLE_COUNTS[index]

    if (experience.roles.length !== expectedRoleCount) {
      throw new Error(
        `experiences[${index}].roles: expected ${expectedRoleCount}, received ${experience.roles.length}`,
      )
    }

    experience.roles.forEach((role, roleIndex) => {
      const label = `experiences[${index}].roles[${roleIndex}]`

      assertBilingual(`${label}.description`, role.description)

      if (!EMPLOYMENT_TYPE_SET.has(role.employmentType)) {
        throw new Error(
          `${label}.employmentType: "${role.employmentType}" is outside the EmploymentType union`,
        )
      }
    })

    const roleTags = experience.roles.flatMap((role) => role.tags)

    if (experience.bullets.length !== roleTags.length) {
      throw new Error(
        `experiences[${index}].bullets: expected one bullet per role tag (${roleTags.length}), received ${experience.bullets.length}`,
      )
    }
  })

  const roleTotal = experiences.reduce((total, experience) => total + experience.roles.length, 0)

  if (roleTotal !== EXPECTED_ROLE_TOTAL) {
    throw new Error(
      `experiences[].roles: expected ${EXPECTED_ROLE_TOTAL} roles in total, received ${roleTotal}`,
    )
  }

  const abdouRoles = experiences[ABDOU_INDEX].roles

  if (abdouRoles.length !== EXPECTED_ABDOU_ROLES.length) {
    throw new Error(
      `experiences[${ABDOU_INDEX}].roles: expected ABDOU's ${EXPECTED_ABDOU_ROLES.length} roles, received ${abdouRoles.length}`,
    )
  }

  EXPECTED_ABDOU_ROLES.forEach((expected, index) => {
    const role = abdouRoles[index]

    if (role.title !== expected.title) {
      throw new Error(
        `experiences[${ABDOU_INDEX}].roles[${index}].title: expected "${expected.title}", received "${role.title}"`,
      )
    }

    if (role.employmentType !== expected.employmentType) {
      throw new Error(
        `experiences[${ABDOU_INDEX}].roles[${index}].employmentType: expected "${expected.employmentType}", received "${role.employmentType}"`,
      )
    }

    if (role.startDate !== expected.startDate || role.endDate !== expected.endDate) {
      throw new Error(
        `experiences[${ABDOU_INDEX}].roles[${index}] dates: expected ${expected.startDate}..${expected.endDate}, received ${role.startDate}..${role.endDate}`,
      )
    }
  })
}

/** Every text member of a card the D-09/D-10 placeholder scoping applies to. */
function localizedText(value: SideProject['tagline']): string[] {
  return value === null ? [] : [value['pt-BR'], value.en]
}

function cardTextMembers(project: SideProject): string[] {
  return [
    project.name,
    ...localizedText(project.tagline),
    ...localizedText(project.description),
    ...project.techStack,
  ]
}

function assertProjects(projects: SideProject[]): void {
  if (projects.length !== PROJECT_COUNT) {
    throw new Error(`projects.length: expected ${PROJECT_COUNT}, received ${projects.length}`)
  }

  const specCards = spec.data.projectCards

  EXPECTED_PROJECT_NAMES.forEach((name, index) => {
    if (projects[index].name !== name) {
      throw new Error(
        `projects[${index}].name: expected "${name}", received "${projects[index].name}"`,
      )
    }
  })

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

  // orcaAi's stack is stated by `career-ops/cv-ptbr.md` (React + TypeScript + Supabase); the card
  // must carry it rather than the empty array the English CV used to leave behind.
  for (const tech of ['React', 'TypeScript', 'Supabase']) {
    if (!projects[1].techStack.includes(tech)) {
      throw new Error(
        `projects[1].techStack: expected to contain "${tech}", received ${JSON.stringify(projects[1].techStack)}`,
      )
    }
  }

  // Card 04 is a real project now (Ads Reports), so no card may carry a bracketed sentinel and no
  // row may claim the retired `metadata.stub` flag.
  const bracketed = projects
    .map((project, index) => ({ index, members: cardTextMembers(project) }))
    .filter((card) => card.members.some((member) => member.includes(BRACKET)))

  if (bracketed.length !== 0) {
    throw new Error(
      `bracketed placeholders: expected none once card 04 carries real content, received ${JSON.stringify(bracketed.map((card) => card.index))}`,
    )
  }

  projects.forEach((project, index) => {
    if (project.metadata?.stub === true) {
      throw new Error(`projects[${index}].metadata.stub: expected no stub flag on a real card`)
    }
  })
}

export async function run(): Promise<void> {
  const { experiences, projects } = await getResume()

  assertExperiences(experiences)
  assertProjects(projects)
}
