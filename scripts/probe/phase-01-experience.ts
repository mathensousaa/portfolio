/**
 * Phase 1's committed evidence: the role-based experience contract (D-01, V2-DATA-01), the derived
 * span and inclusive duration (D-02, D-03, V2-DATA-02), the local logo assets (D-06, V2-DATA-03),
 * the spec parity that keeps `docs/mockup-spec.json` honest (D-08) and the seven-role order with its
 * tiebreak and input purity (D-07).
 *
 * It reaches the payload through `@/lib/api/accessors` and the helpers through
 * `@/lib/experience/dates`, never through a `@/lib/mock/*` module, so it proves what a section
 * receives rather than the literals alone. Every failure names the company and field, so a
 * reclassified employment type, a missing logo, a drifting spec sentence or a wrong duration is
 * distinguishable from the rest.
 *
 * Two clauses cannot be asserted from output alone and are therefore source gates, read as text with
 * whole-line comment stripping:
 *
 *   1. `src/lib/experience/dates.ts` must build its month instant **UTC-anchored** (`Date.UTC`) and
 *      must carry no multi-argument local-time date constructor. The `jul 2023` / `Jul 2023` pins
 *      cannot catch a local construct on a UTC−3 host; the source gate fails on any host. Its
 *      controls: it rejects the local constructor with identifier or numeric arguments, and it
 *      allows `Date.UTC(...)`, a bare `Date.UTC(...)` handed to `format`, and a date-only ISO parse.
 *   2. Neither current consumer of `data.experiences` re-sorts the role order (D-07): plan 02's
 *      flattening helper is the one order source.
 *
 * The type gate below is the compile-time half of V2-DATA-01: `ExperienceRoles` is a non-empty
 * tuple, so a zero-role assignment must fail, and the `@ts-expect-error` directive fails the
 * compile (`TS2578`) if that tuple is ever widened to a plain array.
 *
 * It runs in process through the retained probe harness (`tsconfig.probe.json` + the `@/` shim).
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { LOCALES } from '@/i18n/locales'
import { getResume } from '@/lib/api/accessors'
import {
  companyDurationMonths,
  companySpan,
  formatCompanyDuration,
  formatDuration,
  formatMonthYear,
  formatPeriod,
  formatRoleDuration,
  inclusiveMonthCount,
  roleDurationMonths,
} from '@/lib/experience/dates'
import { flattenExperienceRoles, type FlatExperienceRole } from '@/lib/experience/roles'
import type { Experience, ExperienceRoles } from '@/types/entities'
import type { Localized } from '@/types/localized'

import spec from '../../docs/mockup-spec.json'

/** The six companies, newest first — the mock's own order and the spec's. */
const EXPECTED_COMPANIES = [
  'CI&T',
  '8 Figure Agency',
  'Vello Aceleradora de E-commerces',
  'ABDOU | Retail Design',
  'IFSP · Instituto Federal de São Paulo',
  'Industrial Service',
]

const COMPANY_COUNT = 6
const ROLE_COUNT = 8
const ABDOU_ROLE_COUNT = 2

/** The two ABDOU facts the phase exists to make representable (D-05). */
const ABDOU_COMPANY = 'ABDOU | Retail Design'
const ABDOU_INTERN_TITLE = 'Software Engineer Intern'
const ABDOU_FULLSTACK_TITLE = 'Software Engineer'
const ABDOU_INTERN_DATES: readonly [string, string | null] = ['2023-07-01', '2024-09-01']
const ABDOU_FULLSTACK_DATES: readonly [string, string | null] = ['2024-09-01', '2025-09-01']
const ABDOU_SPAN_START = '2023-07-01'
const ABDOU_SPAN_END = '2025-09-01'
const ABDOU_DURATION_MONTHS = 27
const ABDOU_INTERN_MONTHS = 15
const ABDOU_FULLSTACK_MONTHS = 13

/**
 * The seven roles in the one order the horizontal timeline renders them — oldest first (D-07).
 *
 * This list is the probe's independent statement of the order: it is written here, not read back
 * from `flattenExperienceRoles`, so a helper that returned newest first, or sorted by company name,
 * would disagree with it by index, field and value.
 */
const EXPECTED_FLAT_ORDER = [
  { company: 'Industrial Service', title: 'Web Developer', startDate: '2023-02-01' },
  {
    company: 'IFSP · Instituto Federal de São Paulo',
    title: 'Teaching Project Scholarship Holder',
    startDate: '2023-04-01',
  },
  {
    company: 'ABDOU | Retail Design',
    title: 'Software Engineer Intern',
    startDate: '2023-07-01',
  },
  {
    company: 'ABDOU | Retail Design',
    title: 'Software Engineer',
    startDate: '2024-09-01',
  },
  {
    company: 'Vello Aceleradora de E-commerces',
    title: 'Software Engineer',
    startDate: '2025-09-01',
  },
  { company: '8 Figure Agency', title: 'Forward Deployed Engineer', startDate: '2025-10-01' },
  { company: 'CI&T', title: 'AI Advocate', startDate: '2026-06-01' },
  { company: 'CI&T', title: 'Senior Software Engineer', startDate: '2026-10-01' },
] as const

/** The index of the open, newest role — the last row of `EXPECTED_FLAT_ORDER`. */
const OPEN_ROLE_INDEX = EXPECTED_FLAT_ORDER.length - 1

/** Two adjacent rows differ by one position; the ABDOU pair must sit at that distance. */
const ADJACENT_DISTANCE = 1

/**
 * The tiebreak fixture's offsets. The synthetic company's id leaves the aggregate's id range, and
 * the higher role id is pushed above every recorded role id, so the pair can only be ordered by
 * the helper's own comparison and never by an accidental collision with the real rows.
 */
const SYNTHETIC_COMPANY_ID_OFFSET = 1000
const SYNTHETIC_ROLE_ID_STEP = 100

/** The local asset every company carries, by company name (D-06). */
const EXPECTED_LOGOS: Record<string, string> = {
  'CI&T': '/logos/ciandt.jpg',
  '8 Figure Agency': '/logos/8figure.jpg',
  'Vello Aceleradora de E-commerces': '/logos/vello.jpg',
  'ABDOU | Retail Design': '/logos/abdou.jpg',
  'IFSP · Instituto Federal de São Paulo': '/logos/ifsp.jpg',
  'Industrial Service': '/logos/industrial-service.jpg',
}

/**
 * Each role's recorded employment type, keyed by role id.
 *
 * This is the clause that keeps the data as recorded: Vello stays `contract` (the spec's `Contrato`
 * line) and Industrial Service stays `freelance` (its `Freelance` line). Reclassifying either to
 * `full-time` fails here by company and role name.
 */
const EXPECTED_EMPLOYMENT_TYPES: Record<number, string> = {
  1: 'freelance',
  2: 'apprenticeship',
  3: 'intern',
  4: 'full-time',
  5: 'contract',
  6: 'full-time',
  7: 'full-time',
  8: 'full-time',
}

/** Each company's inclusive-month duration; `null` while a role is open (D-03). */
const EXPECTED_COMPANY_DURATIONS: Record<string, number | null> = {
  'CI&T': null,
  '8 Figure Agency': 9,
  'Vello Aceleradora de E-commerces': 2,
  'ABDOU | Retail Design': 27,
  'IFSP · Instituto Federal de São Paulo': 9,
  'Industrial Service': 2,
}

/** The fields the role-based contract retires from the company row (D-01, D-04). */
const RETIRED_KEYS = [
  'role',
  'sub',
  'period',
  'meta',
  'startDate',
  'endDate',
  'employmentType',
  'tags',
] as const

/** The closed local-logo shape: `/logos/<slug>.jpg`, lowercase and hyphenated. */
const LOGO_PATTERN = /^\/logos\/[a-z0-9-]+\.jpg$/

/** The directory every logo path resolves under. */
const LOGO_ROOT = 'public/logos'

/** The closed set of duration strings this phase pins, both locales. */
const DURATION_PINS: readonly (readonly [number, 'pt-BR' | 'en', string])[] = [
  [2, 'pt-BR', '2 meses'],
  [9, 'pt-BR', '9 meses'],
  [15, 'pt-BR', '1 ano 3 meses'],
  [13, 'pt-BR', '1 ano 1 mês'],
  [27, 'pt-BR', '2 anos 3 meses'],
  [2, 'en', '2 mos'],
  [9, 'en', '9 mos'],
  [15, 'en', '1 yr 3 mos'],
  [13, 'en', '1 yr 1 mo'],
  [27, 'en', '2 yrs 3 mos'],
]

/** The inclusive-month counts the phase table states, as date pairs. */
const MONTH_COUNT_PINS: readonly (readonly [string, string, number])[] = [
  ['2023-07-01', '2025-09-01', 27],
  ['2023-07-01', '2024-09-01', 15],
  ['2024-09-01', '2025-09-01', 13],
  ['2023-02-01', '2023-03-01', 2],
  ['2023-04-01', '2023-12-01', 9],
]

const DATES_FILE = 'src/lib/experience/dates.ts'
const NEXT_CONFIG_FILE = 'next.config.ts'
const PAGE_FILE = 'src/app/[locale]/page.tsx'
const SECTION_FILE = 'src/components/sections/experience.tsx'
const TIMELINE_FILE = 'src/components/experience/experience-stage.tsx'
const SPEC_FILE = 'docs/mockup-spec.json'

/** A multi-argument local-time date construct: the form that renders the previous month on a UTC+X host. */
const LOCAL_DATE_CONSTRUCTOR =
  /\bnew Date\(\s*(?:[A-Za-z_$][\w$]*\s*,\s*[A-Za-z0-9_$]|[0-9])/

/** The UTC-anchored form the module must carry at least once. */
const UTC_CONSTRUCTION = 'Date.UTC('

/** The spec's own shape, as this probe reads it. */
interface SpecRole {
  id: number
  title: string
  employmentType: string
  startDate: string
  endDate: string | null
  description: Localized<string>
  tags: string[]
}

interface SpecCompany {
  company: string
  companyLogoUrl: string
  location: Localized<string>
  text: Localized<string>
  node: string
  roles: SpecRole[]
}

function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

/** Drops **whole** comment lines, exactly as the other probes do. */
function stripComments(text: string): string {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim()
      return (
        trimmed.slice(0, 2) !== '//' &&
        trimmed.slice(0, 2) !== '/*' &&
        trimmed.charAt(0) !== '*' &&
        trimmed.slice(0, 2) !== '*/'
      )
    })
    .join('\n')
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

function hasOwn(record: object, key: string | number): boolean {
  return Object.prototype.hasOwnProperty.call(record, key)
}

function assertEqual(label: string, actual: unknown, expected: unknown): void {
  const measured = JSON.stringify(actual)
  const wanted = JSON.stringify(expected)

  if (measured !== wanted) {
    fail(`${label}: expected ${wanted}, measured ${measured}`)
  }
}

function assertRangeError(label: string, action: () => unknown): void {
  try {
    action()
  } catch (error: unknown) {
    if (error instanceof RangeError) return
    fail(`${label}: expected a RangeError, received ${String(error)}`)
  }

  fail(`${label}: expected a RangeError, received no throw`)
}

function companyRole(experiences: Experience[], companyName: string): Experience {
  const company = experiences.find((row) => row.companyName === companyName)

  if (company === undefined) {
    fail(`experiences: no company named "${companyName}"`)
  }

  return company
}

function roleTitles(experience: Experience): string[] {
  return experience.roles.map((role) => role.title)
}

function assertCompanies(experiences: Experience[]): void {
  assertEqual('experiences.length', experiences.length, COMPANY_COUNT)
  assertEqual(
    'experiences[].companyName',
    experiences.map((row) => row.companyName),
    EXPECTED_COMPANIES,
  )

  let roleTotal = 0

  for (const company of experiences) {
    const companyName = company.companyName

    if (company.roles.length < 1) {
      fail(`${companyName}.roles: a company must carry at least one role`)
    }

    roleTotal += company.roles.length

    for (const key of RETIRED_KEYS) {
      if (hasOwn(company, key)) {
        fail(`${companyName}.${key}: the retired company field is still present`)
      }
    }

    if (company.location === null) {
      fail(`${companyName}.location: expected a bilingual location, received null`)
    }

    for (const locale of LOCALES) {
      const located = company.location[locale]

      if (typeof located !== 'string' || located.length === 0) {
        fail(
          `${companyName}.location.${locale}: expected a non-empty string, received ${JSON.stringify(located)}`,
        )
      }
    }

    if (!hasOwn(EXPECTED_LOGOS, companyName)) {
      fail(`${companyName}: no expected logo path is declared for this company`)
    }

    const expectedLogo = EXPECTED_LOGOS[companyName]

    if (company.companyLogoUrl !== expectedLogo) {
      fail(
        `${companyName}.companyLogoUrl: expected "${expectedLogo}", received ${JSON.stringify(company.companyLogoUrl)}`,
      )
    }

    if (typeof company.companyLogoUrl !== 'string' || !LOGO_PATTERN.test(company.companyLogoUrl)) {
      fail(
        `${companyName}.companyLogoUrl: ${JSON.stringify(company.companyLogoUrl)} is outside the closed /logos/<slug>.jpg shape`,
      )
    }

    const segments = company.companyLogoUrl.split('/')
    const fileName = segments[segments.length - 1]

    if (!existsSync(join(process.cwd(), LOGO_ROOT, fileName))) {
      fail(`${companyName}.companyLogoUrl: ${LOGO_ROOT}/${fileName} does not exist on disk`)
    }

    for (const role of company.roles) {
      if (!hasOwn(EXPECTED_EMPLOYMENT_TYPES, role.id)) {
        fail(`${companyName} "${role.title}": role id ${role.id} has no recorded employment type`)
      }

      const expectedType = EXPECTED_EMPLOYMENT_TYPES[role.id]

      if (role.employmentType !== expectedType) {
        fail(
          `${companyName} "${role.title}" (role ${role.id}).employmentType: expected "${expectedType}", received "${role.employmentType}"`,
        )
      }
    }

    if (!hasOwn(EXPECTED_COMPANY_DURATIONS, companyName)) {
      fail(`${companyName}: no expected duration is declared for this company`)
    }

    const expectedDuration = EXPECTED_COMPANY_DURATIONS[companyName]
    const measuredDuration = companyDurationMonths(company)

    if (measuredDuration !== expectedDuration) {
      fail(
        `${companyName} duration: expected ${JSON.stringify(expectedDuration)} months, measured ${JSON.stringify(measuredDuration)}`,
      )
    }
  }

  if (roleTotal !== ROLE_COUNT) {
    fail(`experiences[].roles: expected ${ROLE_COUNT} roles in total, received ${roleTotal}`)
  }
}

function assertAbdou(experiences: Experience[]): void {
  const abdou = companyRole(experiences, ABDOU_COMPANY)

  assertEqual(`${ABDOU_COMPANY}.roles.length`, abdou.roles.length, ABDOU_ROLE_COUNT)
  assertEqual(`${ABDOU_COMPANY}.role titles`, roleTitles(abdou), [
    ABDOU_INTERN_TITLE,
    ABDOU_FULLSTACK_TITLE,
  ])
  assertEqual(
    `${ABDOU_COMPANY}.role dates`,
    abdou.roles.map((role) => [role.startDate, role.endDate]),
    [ABDOU_INTERN_DATES, ABDOU_FULLSTACK_DATES],
  )
  assertEqual(
    `${ABDOU_COMPANY}.role employment types`,
    abdou.roles.map((role) => role.employmentType),
    ['intern', 'full-time'],
  )

  assertEqual(`${ABDOU_COMPANY} span`, companySpan(abdou), {
    startDate: ABDOU_SPAN_START,
    endDate: ABDOU_SPAN_END,
  })
  assertEqual(`${ABDOU_COMPANY} duration months`, companyDurationMonths(abdou), ABDOU_DURATION_MONTHS)
  assertEqual(`${ABDOU_COMPANY} duration pt-BR`, formatCompanyDuration(abdou, 'pt-BR'), '2 anos 3 meses')
  assertEqual(`${ABDOU_COMPANY} duration en`, formatCompanyDuration(abdou, 'en'), '2 yrs 3 mos')

  const [intern, fullstack] = abdou.roles

  assertEqual(`${ABDOU_COMPANY} intern months`, roleDurationMonths(intern), ABDOU_INTERN_MONTHS)
  assertEqual(
    `${ABDOU_COMPANY} full-stack months`,
    roleDurationMonths(fullstack),
    ABDOU_FULLSTACK_MONTHS,
  )
  assertEqual(`${ABDOU_COMPANY} intern duration pt-BR`, formatRoleDuration(intern, 'pt-BR'), '1 ano 3 meses')
  assertEqual(
    `${ABDOU_COMPANY} full-stack duration pt-BR`,
    formatRoleDuration(fullstack, 'pt-BR'),
    '1 ano 1 mês',
  )

  // IN-06: a role whose end precedes its start must fail in `companySpan`, not be silently ignored.
  assertRangeError(`${ABDOU_COMPANY} reversed role span`, () =>
    companySpan({ ...abdou, roles: [{ ...fullstack, endDate: intern.startDate }] }),
  )
}

function assertFlatOrder(experiences: Experience[]): void {
  const before = JSON.stringify(experiences)
  const flat = flattenExperienceRoles(experiences)
  const after = JSON.stringify(experiences)

  if (before !== after) {
    fail(
      'flattenExperienceRoles mutates its input: the serialised payload changed across the call (D-07)',
    )
  }

  assertEqual('flattenExperienceRoles(...).length', flat.length, ROLE_COUNT)
  assertEqual('flattenExperienceRoles(...).length', flat.length, EXPECTED_FLAT_ORDER.length)

  for (const [index, expected] of EXPECTED_FLAT_ORDER.entries()) {
    const measured: FlatExperienceRole | undefined = flat[index]

    if (measured === undefined) {
      fail(`flatten order[${index}]: expected company "${expected.company}", measured no row`)
    }

    const fields = [
      ['company', measured.company.companyName, expected.company],
      ['title', measured.role.title, expected.title],
      ['startDate', measured.role.startDate, expected.startDate],
    ] as const

    for (const [field, actual, wanted] of fields) {
      if (actual !== wanted) {
        fail(
          `flatten order[${index}].${field}: expected ${JSON.stringify(wanted)}, measured ${JSON.stringify(actual)}`,
        )
      }
    }
  }

  const openRole = flat[OPEN_ROLE_INDEX]

  if (openRole === undefined) {
    fail(`flatten order[${OPEN_ROLE_INDEX}]: expected the open CI&T role, measured no row`)
  }

  assertEqual(`flatten order[${OPEN_ROLE_INDEX}].role.endDate`, openRole.role.endDate, null)

  const abdouFirstIndex = EXPECTED_FLAT_ORDER.findIndex((row) => row.company === ABDOU_COMPANY)

  if (abdouFirstIndex < 0) {
    fail(`flatten order: expected two rows for "${ABDOU_COMPANY}", measured none`)
  }

  assertEqual(
    `${ABDOU_COMPANY} flattened rows`,
    flat.filter((row) => row.company.companyName === ABDOU_COMPANY).length,
    ABDOU_ROLE_COUNT,
  )

  const abdouIndexes = [abdouFirstIndex, abdouFirstIndex + ADJACENT_DISTANCE]

  for (const index of abdouIndexes) {
    const row: FlatExperienceRole | undefined = flat[index]

    if (row === undefined) {
      fail(`flatten order[${index}]: expected "${ABDOU_COMPANY}", measured no row`)
    }

    if (row.company.companyName !== ABDOU_COMPANY) {
      fail(
        `flatten order[${index}].company: expected ${JSON.stringify(ABDOU_COMPANY)}, measured ${JSON.stringify(row.company.companyName)} — the two ABDOU roles must be adjacent`,
      )
    }
  }

  assertEqual(
    `flatten order[${abdouFirstIndex}].role.title`,
    flat[abdouFirstIndex].role.title,
    ABDOU_INTERN_TITLE,
  )
  assertEqual(
    `flatten order[${abdouFirstIndex + ADJACENT_DISTANCE}].role.title`,
    flat[abdouFirstIndex + ADJACENT_DISTANCE].role.title,
    ABDOU_FULLSTACK_TITLE,
  )
}

function assertFlatTiebreak(experiences: Experience[]): void {
  const abdou = companyRole(experiences, ABDOU_COMPANY)
  const [intern, fullstack] = abdou.roles
  // Both clones share the start date AND the end date, and the higher id is presented first, so
  // `role.id` is the only field that can produce the expected order: an `endDate`-keyed mutant
  // sees two equal ends and falls back to the input order, which is [higher, lower] — the
  // opposite of what this clause asserts (IN-02).
  const tieStartDate = intern.startDate
  const tieEndDate = intern.endDate
  const higherRoleId = fullstack.id + SYNTHETIC_ROLE_ID_STEP
  const lowerRoleId = intern.id

  const synthetic: Experience = {
    ...abdou,
    id: abdou.id + SYNTHETIC_COMPANY_ID_OFFSET,
    roles: [
      { ...fullstack, id: higherRoleId, startDate: tieStartDate, endDate: tieEndDate },
      { ...intern, id: lowerRoleId, startDate: tieStartDate, endDate: tieEndDate },
    ],
  }

  const flat = flattenExperienceRoles([synthetic])

  assertEqual('tiebreak fixture rows', flat.length, ABDOU_ROLE_COUNT)
  assertEqual(`tiebreak order[0].role.startDate`, flat[0].role.startDate, tieStartDate)
  assertEqual(`tiebreak order[1].role.startDate`, flat[1].role.startDate, tieStartDate)
  assertEqual(
    'tiebreak fixture endDate: both clones end together, so an endDate comparator cannot order them',
    [flat[0].role.endDate, flat[1].role.endDate],
    [tieEndDate, tieEndDate],
  )
  assertEqual(
    'tiebreak order[0].role.id: the lower id wins on an equal start date, whatever the input order',
    flat[0].role.id,
    lowerRoleId,
  )
  assertEqual('tiebreak order[1].role.id', flat[1].role.id, higherRoleId)
}

function assertHelpers(): void {
  for (const [startDate, endDate, expected] of MONTH_COUNT_PINS) {
    assertEqual(
      `inclusiveMonthCount(${startDate}, ${endDate})`,
      inclusiveMonthCount(startDate, endDate),
      expected,
    )
  }

  for (const [months, locale, expected] of DURATION_PINS) {
    assertEqual(`formatDuration(${months}, ${locale})`, formatDuration(months, locale), expected)
  }

  assertEqual(
    'formatMonthYear(2023-07-01, pt-BR)',
    formatMonthYear('2023-07-01', 'pt-BR'),
    'jul 2023',
  )
  assertEqual('formatMonthYear(2023-07-01, en)', formatMonthYear('2023-07-01', 'en'), 'Jul 2023')
  assertEqual(
    'formatPeriod(2023-07-01, 2025-09-01, pt-BR)',
    formatPeriod('2023-07-01', '2025-09-01', 'pt-BR'),
    'jul 2023 – set 2025',
  )
  assertEqual(
    'formatPeriod(2026-06-01, null, en)',
    formatPeriod('2026-06-01', null, 'en'),
    'Jun 2026 – Present',
  )
  assertEqual(
    'formatPeriod(2026-06-01, null, pt-BR)',
    formatPeriod('2026-06-01', null, 'pt-BR'),
    'jun 2026 – atual',
  )

  assertRangeError('inclusiveMonthCount(2023-13-01, 2024-01-01)', () =>
    inclusiveMonthCount('2023-13-01', '2024-01-01'),
  )
  assertRangeError('inclusiveMonthCount(2025-09-01, 2023-07-01)', () =>
    inclusiveMonthCount('2025-09-01', '2023-07-01'),
  )

  // WR-03: a day the month does not carry fails in `parseIsoMonth` rather than rolling into the
  // next month inside `Date.UTC` (`2023-04-31` used to render `mai 2023`), and a two-digit year
  // cannot be mapped onto 19xx by `Date.UTC`.
  assertRangeError('formatMonthYear(2023-04-31, pt-BR)', () =>
    formatMonthYear('2023-04-31', 'pt-BR'),
  )
  assertRangeError('formatMonthYear(2023-02-30, en)', () => formatMonthYear('2023-02-30', 'en'))
  assertRangeError('formatMonthYear(0099-01-01, en)', () => formatMonthYear('0099-01-01', 'en'))

  // The positive control: a day the month does carry in a leap year still formats.
  assertEqual('formatMonthYear(2024-02-29, en)', formatMonthYear('2024-02-29', 'en'), 'Feb 2024')
}

function assertSpecParity(experiences: Experience[]): void {
  const specItems = spec.data.experiences.items as unknown as SpecCompany[]

  assertEqual(`${SPEC_FILE} data.experiences.items.length`, specItems.length, COMPANY_COUNT)

  for (const company of experiences) {
    const companyName = company.companyName
    const specItem = specItems.find((item) => item.company === companyName)

    if (specItem === undefined) {
      fail(`${SPEC_FILE}: data.experiences.items carries no row for "${companyName}"`)
    }

    assertEqual(
      `${SPEC_FILE} ${companyName}.companyLogoUrl`,
      company.companyLogoUrl,
      specItem.companyLogoUrl,
    )
    for (const locale of LOCALES) {
      assertEqual(
        `${SPEC_FILE} ${companyName}.location.${locale}`,
        company.location === null ? null : company.location[locale],
        specItem.location[locale],
      )
    }
    assertEqual(`${SPEC_FILE} ${companyName}.node`, company.node, specItem.node)
    assertEqual(
      `${SPEC_FILE} ${companyName}.roles.length`,
      company.roles.length,
      specItem.roles.length,
    )

    for (const locale of LOCALES) {
      assertEqual(
        `${SPEC_FILE} ${companyName}.text.${locale}`,
        company.text[locale],
        specItem.text[locale],
      )
    }

    company.roles.forEach((role, index) => {
      const specRole = specItem.roles[index]

      if (specRole === undefined) {
        fail(`${SPEC_FILE} ${companyName}: no role at index ${index}`)
      }

      const label = `${SPEC_FILE} ${companyName}.roles[${index}]`

      assertEqual(`${label}.id`, role.id, specRole.id)
      assertEqual(`${label}.title`, role.title, specRole.title)
      assertEqual(`${label}.employmentType`, role.employmentType, specRole.employmentType)
      assertEqual(`${label}.startDate`, role.startDate, specRole.startDate)
      assertEqual(`${label}.endDate`, role.endDate, specRole.endDate)
      assertEqual(`${label}.tags`, role.tags, specRole.tags)

      for (const locale of LOCALES) {
        assertEqual(
          `${label}.description.${locale}`,
          role.description[locale],
          specRole.description[locale],
        )
      }
    })
  }
}

function assertSourceContracts(): void {
  const datesSource = stripComments(read(DATES_FILE))

  if (count(datesSource, UTC_CONSTRUCTION) < 1) {
    fail(`${DATES_FILE} builds no UTC-anchored instant — expected at least one ${UTC_CONSTRUCTION}`)
  }

  if (LOCAL_DATE_CONSTRUCTOR.test(datesSource)) {
    fail(
      `${DATES_FILE} carries a multi-argument local-time date construct — the month instant must be UTC-anchored`,
    )
  }

  const nextConfig = stripComments(read(NEXT_CONFIG_FILE))

  if (/\bremotePatterns\b/.test(nextConfig)) {
    fail(`${NEXT_CONFIG_FILE} declares remotePatterns — the logos are local assets (D-06)`)
  }

  const page = stripComments(read(PAGE_FILE))
  const resumeCalls = count(page, 'await getResume(')

  if (resumeCalls !== 1) {
    fail(`${PAGE_FILE} awaits getResume() ${resumeCalls} time(s), expected exactly one (D-08)`)
  }

  for (const file of [SECTION_FILE, TIMELINE_FILE]) {
    const source = stripComments(read(file))
    const sorts = count(source, '.sort(')

    if (sorts !== 0) {
      fail(`${file} re-sorts the roles ${sorts} time(s) — the flattening helper owns the order (D-07)`)
    }
  }
}

// The compile-time half of V2-DATA-01: on the non-empty tuple this directive suppresses the
// expected assignment error; on a plain array type TypeScript prints TS2578 and the probe compile
// fails.
// @ts-expect-error — a zero-role company must not typecheck (D-01); compiling fails with TS2578 if `ExperienceRoles` is ever widened to `ExperienceRole[]`
const zeroRoles: ExperienceRoles = []
void zeroRoles

export async function run(): Promise<void> {
  const { experiences } = await getResume()

  assertCompanies(experiences)
  assertAbdou(experiences)
  assertFlatOrder(experiences)
  assertFlatTiebreak(experiences)
  assertHelpers()
  assertSpecParity(experiences)
  assertSourceContracts()

  const abdou = companyRole(experiences, ABDOU_COMPANY)
  const span = companySpan(abdou)
  const roles = experiences.reduce((total, company) => total + company.roles.length, 0)
  const logos = experiences.filter((company) => typeof company.companyLogoUrl === 'string').length

  console.log(
    `phase-01-experience companies ${experiences.length} roles ${roles} abdou ${span.startDate}..${String(span.endDate)} months ${String(companyDurationMonths(abdou))} logos ${logos} order ${EXPECTED_FLAT_ORDER.length} oldest-first`,
  )
}
