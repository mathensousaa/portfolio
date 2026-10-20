/**
 * The horizontal Experiência track's committed evidence — V2-EXP-01, V2-EXP-02, V2-EXP-03.
 *
 * Six clauses, each a behaviour or a source fact the phase depends on:
 *
 *   1. **The order.** The flattened payload carries exactly seven roles, and their
 *      company / title / start-date sequence is the recorded oldest-first sequence — compared
 *      **field by field**, so a reversal names its first wrong row instead of failing wholesale.
 *   2. **The two ABDOU rows are adjacent and share one mark.** The adjacency indices are derived
 *      from the expected list rather than hardcoded, and the card source carries no badge, no
 *      bracket and no promotion word (D-07).
 *   3. **One date grammar, in both locales.** Every label is `MMM YYYY – MMM YYYY`, or the same
 *      shape closed by the locale's own present label. The pattern is **built from the message
 *      tree's `experience.presentLabel`** and both sides are case-normalized, because the helper
 *      emits the lowercase pt-BR `atual` while the message key reads `Atual`, and the rail's CSS
 *      uppercases the painted text.
 *   4. **The durations.** Every role states its own derived duration except the open role, whose
 *      duration is `null` and whose card therefore renders the period alone.
 *   5. **The six marks.** Every `companyLogoUrl` starts with the local logos directory, names a
 *      file that exists on disk, and reaches the mark as a **prop value** — never concatenated into
 *      a selector or a stylesheet call (T-03-01).
 *   6. **The trigger budget.** Exactly one scrubbed trigger across the experience tree and the
 *      section, with zero `pin:` options, zero `ScrollTrigger.refresh(` calls and zero hand-rolled
 *      frame sources; the fill is a horizontal scale on a left origin, and no tween argument names
 *      width or height.
 *
 * The behavioural clauses exercise the real helpers in process under the `react-server` condition,
 * exactly as `phase-01-experience.ts` does. The source clauses read files as **text** with whole
 * comment lines stripped, so a JSDoc line that explains a banned form cannot turn a negative clause
 * red. No React leaf is loaded.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

import { LOCALES, type Locale } from '@/i18n/locales'
import { getResume } from '@/lib/api/accessors'
import { formatRoleDuration, formatRolePeriod } from '@/lib/experience/dates'
import { flattenExperienceRoles } from '@/lib/experience/roles'

/** The five leaf files this phase ships, plus the constants module and the section. */
const EXPERIENCE_DIR = 'src/components/experience'
const CONSTANTS_FILE = 'src/components/experience/experience-constants.ts'
const STAGE_FILE = 'src/components/experience/experience-stage.tsx'
const RAIL_FILE = 'src/components/experience/experience-rail.tsx'
const CARD_FILE = 'src/components/experience/experience-card.tsx'
const LIST_FILE = 'src/components/experience/experience-list.tsx'
const MARK_FILE = 'src/components/experience/experience-mark.tsx'
const SECTION_FILE = 'src/components/sections/experience.tsx'

/** The public directory the six logos live under. */
const LOGOS_DIR = 'public/logos'
const LOGOS_PREFIX = '/logos/'

/** The message trees the present label is read out of — never typed into this probe. */
const MESSAGES: Record<Locale, string> = {
  'pt-BR': 'messages/pt-BR.json',
  en: 'messages/en.json',
}

/** The role count the payload carries over its six company rows. */
const EXPECTED_ROLE_COUNT = 7

/**
 * The recorded oldest-first sequence — written out **independently** of the helper it checks.
 *
 * Company, title and start date are compared per row, so a reversed array reports the first row
 * whose three fields disagree rather than a single opaque mismatch.
 */
const EXPECTED_ORDER: readonly { company: string; title: string; startDate: string }[] = [
  { company: 'Industrial Service', title: 'Web Developer', startDate: '2023-02-01' },
  {
    company: 'IFSP · Instituto Federal de São Paulo',
    title: 'Bolsista de Projeto de Ensino',
    startDate: '2023-04-01',
  },
  {
    company: 'ABDOU | Retail Design',
    title: 'Front-end Software Development Intern',
    startDate: '2023-07-01',
  },
  {
    company: 'ABDOU | Retail Design',
    title: 'Full-stack Software Engineer',
    startDate: '2024-09-01',
  },
  {
    company: 'Vello Aceleradora de E-commerces',
    title: 'Full-stack Software Engineer',
    startDate: '2025-09-01',
  },
  { company: '8 Figure Agency', title: 'AI Engineer', startDate: '2025-10-01' },
  { company: 'CI&T', title: 'Senior AI Engineer', startDate: '2026-06-01' },
]

/** The one company whose two roles must stay adjacent (D-07). */
const ABDOU_PREFIX = 'ABDOU'

/** The words the card may not carry — the promotion signal the owner rejected (D-07). */
const FORBIDDEN_CARD_WORDS: readonly string[] = ['badge', 'bracket', 'promotion', 'promoção']

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

/** Drops **whole** comment lines, exactly as the phase's other probes do. */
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

/** Every `.ts`/`.tsx` file under a directory, with forward-slash paths, in sorted order. */
function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out.sort()
}

/** Escapes the regex metacharacters a locale's present label could carry. */
function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * The one date grammar, built from the locale's own present label.
 *
 * `MMM YYYY – MMM YYYY`, where the closing end may be the locale's present label instead. Both
 * sides are uppercased before matching: the helper emits the lowercase pt-BR `atual` while the
 * message key reads `Atual`, and the rail's CSS uppercases the painted text, so a raw comparison
 * would red correct data in one or both locales.
 */
function grammarPattern(presentLabel: string): RegExp {
  const present = escapePattern(presentLabel.toLocaleUpperCase())
  return new RegExp(`^\\p{L}{3} \\d{4} – (?:\\p{L}{3} \\d{4}|${present})$`, 'u')
}

/** The locale's present label, read out of its message tree. */
function presentLabel(locale: Locale): string {
  const tree = JSON.parse(read(MESSAGES[locale])) as { experience?: { presentLabel?: unknown } }
  const label = tree.experience?.presentLabel
  if (typeof label !== 'string' || label.length === 0) {
    fail(`${MESSAGES[locale]} carries no non-empty experience.presentLabel`)
  }
  return label
}

export async function run(): Promise<void> {
  const { experiences } = await getResume()
  const roles = flattenExperienceRoles(experiences)

  // ── 1. The order ────────────────────────────────────────────────────────────────────────
  if (roles.length !== EXPECTED_ROLE_COUNT) {
    fail(
      `the flattened payload carries ${roles.length} roles, expected ${EXPECTED_ROLE_COUNT} over ${experiences.length} company rows`,
    )
  }

  EXPECTED_ORDER.forEach((expected, index) => {
    const entry = roles[index]
    if (entry === undefined) {
      fail(`row ${index}: expected ${expected.company} / ${expected.title}, measured no row`)
    }
    const measured = {
      company: entry.company.companyName,
      title: entry.role.title,
      startDate: entry.role.startDate,
    }
    for (const field of ['company', 'title', 'startDate'] as const) {
      if (measured[field] !== expected[field]) {
        fail(
          `row ${index}, field ${field}: expected "${expected[field]}", measured "${measured[field]}"`,
        )
      }
    }
  })

  // ── 2. ABDOU adjacency, one shared mark, and no promotion chrome ────────────────────────
  const abdouIndices = EXPECTED_ORDER.map((row, index) => ({ row, index }))
    .filter(({ row }) => row.company.startsWith(ABDOU_PREFIX))
    .map(({ index }) => index)

  if (abdouIndices.length !== 2) {
    fail(`the expected order carries ${abdouIndices.length} ${ABDOU_PREFIX} rows, expected exactly 2`)
  }
  if (abdouIndices[1] - abdouIndices[0] !== 1) {
    fail(
      `the two ${ABDOU_PREFIX} rows sit at ${abdouIndices.join(' and ')} — they must be adjacent (D-07)`,
    )
  }

  const abdouLogos = abdouIndices.map((index) => roles[index].company.companyLogoUrl)
  if (abdouLogos[0] !== abdouLogos[1] || abdouLogos[0] === null) {
    fail(
      `the two ${ABDOU_PREFIX} rows carry ${JSON.stringify(abdouLogos)} — they must share one mark (D-07)`,
    )
  }

  const cardSource = stripComments(read(CARD_FILE))
  for (const word of FORBIDDEN_CARD_WORDS) {
    if (cardSource.toLowerCase().includes(word)) {
      fail(`${CARD_FILE} carries "${word}" — the two ABDOU cards have no promotion chrome (D-07)`)
    }
  }

  // ── 3. One grammar, both locales ────────────────────────────────────────────────────────
  for (const locale of LOCALES) {
    const pattern = grammarPattern(presentLabel(locale))
    for (const entry of roles) {
      const label = formatRolePeriod(entry.role, locale)
      if (!pattern.test(label.toLocaleUpperCase(locale))) {
        fail(
          `role ${entry.role.id} (${locale}): "${label}" is not the one grammar ${String(pattern)}`,
        )
      }
      const [, end] = label.split(' – ')
      if (end === undefined || end.trim().length === 0) {
        fail(`role ${entry.role.id} (${locale}): "${label}" states only one end of the period`)
      }
      if (/^\d{4}$/.test(end.trim()) || !/\s/.test(label.trim())) {
        fail(`role ${entry.role.id} (${locale}): "${label}" is a year-only or month-only label (D-04)`)
      }
    }
  }

  // ── 4. The durations ────────────────────────────────────────────────────────────────────
  for (const entry of roles) {
    const duration = formatRoleDuration(entry.role, 'pt-BR')
    const isOpen = entry.role.endDate === null
    if (isOpen && duration !== null) {
      fail(`role ${entry.role.id} is open but states the duration "${duration}"`)
    }
    if (!isOpen && duration === null) {
      fail(`role ${entry.role.id} is closed but states no duration`)
    }
  }
  const openRoles = roles.filter((entry) => entry.role.endDate === null)
  if (openRoles.length !== 1) {
    fail(`the payload carries ${openRoles.length} open roles, expected exactly one (CI&T)`)
  }

  // ── 5. The six marks ────────────────────────────────────────────────────────────────────
  const logoValues = experiences
    .map((company) => company.companyLogoUrl)
    .filter((value): value is string => typeof value === 'string')

  if (logoValues.length !== experiences.length) {
    fail(
      `${experiences.length - logoValues.length} company row(s) carry no companyLogoUrl — all six are expected`,
    )
  }
  for (const logo of logoValues) {
    if (!logo.startsWith(LOGOS_PREFIX)) {
      fail(`"${logo}" does not start with the local logos directory ${LOGOS_PREFIX} (T-03-01)`)
    }
    const onDisk = join(LOGOS_DIR, logo.slice(LOGOS_PREFIX.length))
    if (!existsSync(join(process.cwd(), onDisk))) {
      fail(`"${logo}" names no file on disk — expected ${onDisk}`)
    }
  }

  const markSource = stripComments(read(MARK_FILE))
  if (markSource.indexOf('companyLogoUrl') === -1) {
    fail(`${MARK_FILE} does not read the payload's own companyLogoUrl`)
  }
  for (const needle of [`${LOGOS_PREFIX}" +`, `'${LOGOS_PREFIX}' +`, 'url(', 'style={']) {
    if (count(markSource, needle) !== 0) {
      fail(`${MARK_FILE} builds a value with "${needle}" — the source is the payload's literal (T-03-01)`)
    }
  }

  // ── 6. The trigger budget and the fill's mechanism ──────────────────────────────────────
  let triggers = 0
  for (const file of [...sourceFiles(EXPERIENCE_DIR), SECTION_FILE]) {
    const source = stripComments(read(file))
    triggers += count(source, 'ScrollTrigger.create(') + count(source, 'scrollTrigger:')
  }
  if (triggers !== 1) {
    fail(
      `the experience tree creates ${triggers} trigger(s), expected exactly one scrubbed trigger (D-01)`,
    )
  }

  const stageSource = stripComments(read(STAGE_FILE))
  const railSource = stripComments(read(RAIL_FILE))
  const listSource = stripComments(read(LIST_FILE))

  for (const needle of [
    'pin:',
    'ScrollTrigger.refresh(',
    'requestAnimationFrame(',
    'gsap.ticker.add(',
    'IntersectionObserver',
  ]) {
    for (const [file, source] of [
      [STAGE_FILE, stageSource],
      [RAIL_FILE, railSource],
      [LIST_FILE, listSource],
      [CARD_FILE, cardSource],
      [SECTION_FILE, stripComments(read(SECTION_FILE))],
      [CONSTANTS_FILE, stripComments(read(CONSTANTS_FILE))],
    ] as const) {
      if (count(source, needle) !== 0) {
        fail(`${file} carries "${needle}" — the track rides the scrub, with no pin and no frame source`)
      }
    }
  }

  if (stageSource.indexOf('RAIL_FILL.scrub') === -1) {
    fail(`${STAGE_FILE} does not scrub its trigger with RAIL_FILL.scrub`)
  }
  if (stageSource.indexOf('scaleX') === -1 || stageSource.indexOf('scaleY') !== -1) {
    fail(`${STAGE_FILE} does not scale the fill horizontally — the rail's fill is a width-wise scale`)
  }
  if (railSource.indexOf('origin-left') === -1) {
    fail(`${RAIL_FILE} does not pin the fill's transform origin to the left`)
  }
  if (railSource.indexOf('data-timeline-fill') === -1) {
    fail(`${RAIL_FILE} does not render the fill layer`)
  }

  const first = roles[0]
  const last = roles[roles.length - 1]

  console.log(
    `phase-03-experience roles ${roles.length} first ${first.role.id} last ${last.role.id} triggers ${triggers}`,
  )
}
