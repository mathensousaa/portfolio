/**
 * The career half of the mock dataset, asserted through the accessor layer.
 *
 * It imports `@/lib/api/accessors` and never a `@/lib/mock/*` module, so it proves the assembled
 * payload a section will render rather than the literals alone. Every mismatch throws an `Error`
 * that names the failing row and field, so a wrong company is distinguishable from a missing
 * sub-role or a short `bullets` array.
 *
 * It runs in process through the retained probe harness (`tsconfig.probe.json` + the `@/` shim).
 */
import { LOCALES } from '@/i18n/locales'
import { getResume } from '@/lib/api/accessors'
import type { EmploymentType, Experience } from '@/types/entities'
import type { Localized } from '@/types/localized'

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

export async function run(): Promise<void> {
  const { experiences } = await getResume()

  assertExperiences(experiences)
}
