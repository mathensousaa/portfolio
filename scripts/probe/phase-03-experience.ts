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
 *
 * ── The rail's jump (group 15) ──
 * The rail stopped being decoration. The group asserts that a click resolves its scroll target from
 * the trigger's own `start`/`end` (`progress = index / (cards − 1)`), that the engine call and the
 * native fallback are the only two scroll paths, that the delegated listener is added and removed
 * once, that the rail node is a `<button type="button">` with an accessible name and not an anchor,
 * and that the click adds no `{ x: … }` destination and no `gsap.set(` — so the scrub stays the one
 * writer of the track and the fill.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

import { LOCALES, type Locale } from '@/i18n/locales'
import * as EXPERIENCE_CONSTANTS from '@/components/experience/experience-constants'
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

/** The shell primitive — the probe's positive control for the chrome clause. */
const SECTION_SHELL_FILE = 'src/components/sections/section.tsx'

/** The public directory the six logos live under. */
const LOGOS_DIR = 'public/logos'
const LOGOS_PREFIX = '/logos/'

/** The token surface the mark's geometry is mirrored into. */
const GLOBALS_FILE = 'src/globals.css'

/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/**
 * The approved proposal, read as text at run time.
 *
 * Rows 6, 7, 14, 22, 31, 34 and 36 are the authority for the geometry this plan ships, and row 36 is
 * parsed for its four numbers rather than transcribed into this probe.
 */
const PROPOSAL_DOC = 'docs/v2-proposal-hero-experience.md'

/** The message trees the present label is read out of — never typed into this probe. */
const MESSAGES: Record<Locale, string> = {
  'pt-BR': 'messages/pt-BR.json',
  en: 'messages/en.json',
}

/** The role count the payload carries over its six company rows. */
const EXPECTED_ROLE_COUNT = 8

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

/**
 * Drops **every** comment, including a JSX `{/* … *\/}` block that sits inside markup.
 *
 * The chrome clause needs this rather than `stripComments`: a doc comment that names a removed
 * utility must not be able to turn the clause red, so the block is removed before the match.
 */
function stripAllComments(text: string): string {
  return text
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n')
}

/**
 * The four utilities that draw a box, matched as **tokens** at a boundary.
 *
 * A raw substring search would red `text-card-title-md` on the `card` fragment and every `border`
 * inside a word; the boundary pair (`(?:^|[\s"'])` before, `[\s"']|$` after) is what makes this a
 * class-name read rather than a text search, and `stripAllComments` is what keeps a mandated doc
 * comment out of it.
 */
const DRAWING_UTILITY = /(?:^|[\s"'])(?:border|shadow|rounded|bg)(?:-[^\s"'<>{}()\]]*)?(?=[\s"']|$)/g

/** Every drawing utility token in a source text, deduplicated. */
function drawingUtilities(text: string): string[] {
  return Array.from(
    new Set(
      Array.from(text.matchAll(DRAWING_UTILITY)).map((match) =>
        match[0].replace(/^[\s"']/, '').trim(),
      ),
    ),
  )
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

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (match === null) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** The opening tag carrying `anchor`, so a marker's own element is asserted rather than assumed. */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

/**
 * `--gutter` resolved at a reference viewport width — the one gutter the width formula multiplies.
 *
 * The token is `clamp(20px, 5vw, 80px)`, so its value at the reference is a *derivation*, not a
 * second literal: the probe evaluates the same clamp the browser would. A non-clamp value parses as
 * a plain number, and a non-`vw` middle term falls back to the clamp's floor.
 */
function resolveGutterPx(css: string, viewportPx: number): number {
  const declaration = cssValue(css, '--gutter')
  const clamp = /clamp\(([^)]*)\)/.exec(declaration)
  if (clamp === null) return Number.parseFloat(declaration)

  const [floor, preferred, ceiling] = clamp[1].split(',').map((part) => part.trim())
  const viewportTerm = /^(-?[\d.]+)vw$/.exec(preferred)
  if (viewportTerm === null) return Number.parseFloat(floor)

  const preferredPx = (Number.parseFloat(viewportTerm[1]) / 100) * viewportPx
  return Math.min(Number.parseFloat(ceiling), Math.max(Number.parseFloat(floor), preferredPx))
}

/**
 * Every declaration block that follows an occurrence of a selector fragment, in source order.
 *
 * A flat read, not a cascade simulation: the probe asserts the presence and the declared values of
 * the rules it names, which is what "the stylesheet carries both branches" means.
 */
function cssBlocks(css: string, selector: string): string[] {  const blocks: string[] = []
  let from = 0

  for (;;) {
    const at = css.indexOf(selector, from)
    if (at === -1) return blocks

    const open = css.indexOf('{', at)
    const close = open === -1 ? -1 : css.indexOf('}', open)
    if (open === -1 || close === -1) return blocks

    blocks.push(css.slice(open + 1, close))
    from = close + 1
  }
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
  for (const needle of ['innerHTML', 'dangerouslySetInnerHTML']) {
    if (count(markSource, needle) !== 0) {
      fail(`${MARK_FILE} reaches ${needle} — the payload value is a prop, never markup (T-03-01)`)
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
  // The track and the fill must share one **linear** map of scroll to progress. A default-eased track
  // (GSAP's `power1.out`) reaches 43.75% / 75% / 93.75% of its travel at 25% / 50% / 75% of the
  // scroll while the fill and `deriveStates` are at 25% / 50% / 75%, so the card painted under the
  // rail's midpoint is not the one the counter names. The rendered read measured exactly that.
  for (const destination of ['trackTo', 'fillTo']) {
    if (!new RegExp(`${destination} = \\{[^}]*ease: 'none'`).test(stageSource)) {
      fail(
        `${STAGE_FILE}'s ${destination} does not declare the linear ease — the track, the fill and the state derivation would disagree at every partial scroll`,
      )
    }
  }
  if (railSource.indexOf('origin-left') === -1) {
    fail(`${RAIL_FILE} does not pin the fill's transform origin to the left`)
  }
  if (railSource.indexOf('data-timeline-fill') === -1) {
    fail(`${RAIL_FILE} does not render the fill layer`)
  }

  // ── 7. The mark's two branches, at the spec's own geometry ──────────────────────────────
  const globalsSource = stripComments(read(GLOBALS_FILE))

  if (count(markSource, 'data-kind') !== 1) {
    fail(`${MARK_FILE} does not carry exactly one data-kind attribute on the mark root`)
  }
  if (markSource.indexOf("'avatar' : 'logo'") === -1) {
    fail(`${MARK_FILE} does not derive its kind from the payload value — the branch must be chosen by the value, not by a class`)
  }
  if (count(markSource, '<Image') !== 1) {
    fail(
      `${MARK_FILE} renders ${count(markSource, '<Image')} image element(s) — exactly one, on the logo branch only, so a null value cannot 404`,
    )
  }
  if (markSource.indexOf('initialsOf') === -1) {
    fail(`${MARK_FILE} carries no monogram — the avatar branch is the null-value fallback`)
  }
  if (/\b46\b/.test(stripAllComments(markSource))) {
    fail(
      `${MARK_FILE} retypes the 46px tile — the image's intrinsic box comes from MARK_SIZE_CARD_PX / MARK_SIZE_CHIP_PX (IN-04)`,
    )
  }
  if (markSource.indexOf('MARK_SIZE_CARD_PX') === -1 || markSource.indexOf('MARK_SIZE_CHIP_PX') === -1) {
    fail(`${MARK_FILE} does not read the mark's geometry from ${CONSTANTS_FILE} (IN-04)`)
  }

  for (const kind of EXPERIENCE_CONSTANTS.MARK_KINDS) {
    if (cssBlocks(globalsSource, `[data-kind='${kind}']`).length === 0) {
      fail(
        `${GLOBALS_FILE} carries no [data-kind='${kind}'] rule — the two branches are attribute-scoped, so a new company needs no edit`,
      )
    }
  }

  const logoRules = cssBlocks(globalsSource, "[data-kind='logo']").join('\n')
  const avatarRules = cssBlocks(globalsSource, "[data-kind='avatar']").join('\n')
  if (!/object-fit:\s*cover/.test(logoRules)) {
    fail(`${GLOBALS_FILE}'s logo branch declares no cover fit — the mark fills its tile edge to edge (D-06)`)
  }
  if (/(?:^|[;\s])border(?:-width)?\s*:/.test(logoRules)) {
    fail(`${GLOBALS_FILE}'s logo branch declares a border — the card and the chip marks are borderless (D-06)`)
  }
  if (/(?:^|[;\s])padding\s*:/.test(logoRules)) {
    fail(`${GLOBALS_FILE}'s logo branch declares an inset — the logo is flush with the tile (D-06)`)
  }
  if (!/border:\s*var\(--experience-avatar-border\)/.test(avatarRules)) {
    fail(`${GLOBALS_FILE}'s avatar branch declares no one-pixel hairline (spec row 36)`)
  }
  if (!/padding:\s*var\(--experience-avatar-inset\)/.test(avatarRules)) {
    fail(`${GLOBALS_FILE}'s avatar branch declares no six-pixel inset (spec row 36)`)
  }
  if (!/background-color:\s*var\(--experience-avatar-surface\)/.test(avatarRules)) {
    fail(`${GLOBALS_FILE}'s avatar branch declares no light surface (spec row 36)`)
  }

  const proposal = read(PROPOSAL_DOC)
  const row36 = proposal.split('\n').find((line) => /^\|\s*36\s*\|/.test(line))
  if (row36 === undefined) {
    fail(`${PROPOSAL_DOC} carries no row 36 — the mark's geometry has no stated source`)
  }

  // The row is `| # | path | superseded value | approved value |`, so the geometry is the **last**
  // non-empty cell. Reading the whole row would match the superseded 40 px tile and red correct code.
  const row36Cells = row36
    .split('|')
    .map((cell) => cell.trim())
    .filter((cell) => cell.length > 0)
  const row36Approved = row36Cells[row36Cells.length - 1] ?? ''
  if (row36Approved.length === 0) {
    fail(`row 36 of ${PROPOSAL_DOC} carries no approved value cell`)
  }

  const row36Reads: readonly { label: string; pattern: RegExp; values: readonly number[] }[] = [
    {
      label: 'card tile',
      pattern: /(\d+) px tile, (\d+) px radius/,
      values: [
        EXPERIENCE_CONSTANTS.MARK_SIZE_CARD_PX,
        EXPERIENCE_CONSTANTS.MARK_RADIUS_CARD_PX,
      ],
    },
    {
      label: 'rail chip',
      pattern: /(\d+) px \/ (\d+) px radius/,
      values: [
        EXPERIENCE_CONSTANTS.MARK_SIZE_CHIP_PX,
        EXPERIENCE_CONSTANTS.MARK_RADIUS_CHIP_PX,
      ],
    },
    {
      label: 'avatar hairline',
      pattern: /`(\d+) px` hairline/,
      values: [EXPERIENCE_CONSTANTS.MARK_AVATAR_BORDER_PX],
    },
    {
      label: 'avatar inset',
      pattern: /`(\d+) px` inset/,
      values: [EXPERIENCE_CONSTANTS.MARK_AVATAR_INSET_PX],
    },
  ]

  for (const { label, pattern, values } of row36Reads) {
    const measured = pattern.exec(row36Approved)
    if (measured === null) {
      fail(`row 36 of ${PROPOSAL_DOC} states no ${label}`)
    }
    values.forEach((value, index) => {
      const stated = Number(measured[index + 1])
      if (stated !== value) {
        fail(
          `row 36's ${label} reads ${stated} px, ${CONSTANTS_FILE} declares ${value} px — the mark's geometry has one source`,
        )
      }
    })
  }

  const markMirror: readonly [string, number][] = [
    ['--experience-mark-size', EXPERIENCE_CONSTANTS.MARK_SIZE_CARD_PX],
    ['--experience-mark-radius', EXPERIENCE_CONSTANTS.MARK_RADIUS_CARD_PX],
    ['--experience-chip-size', EXPERIENCE_CONSTANTS.MARK_SIZE_CHIP_PX],
    ['--experience-chip-radius', EXPERIENCE_CONSTANTS.MARK_RADIUS_CHIP_PX],
    ['--experience-avatar-border', EXPERIENCE_CONSTANTS.MARK_AVATAR_BORDER_PX],
    ['--experience-avatar-inset', EXPERIENCE_CONSTANTS.MARK_AVATAR_INSET_PX],
  ]
  for (const [name, value] of markMirror) {
    const declared = cssValue(globalsSource, name)
    if (declared !== `${value}px`) {
      fail(
        `${GLOBALS_FILE}'s ${name} is "${declared}", ${CONSTANTS_FILE} declares ${value}px — the mirror cannot drift`,
      )
    }
  }

  // The rail's groups are all absolutely positioned, so the root itself would contribute
  // `height: 0` and the `--experience-rail-offset` slot under it would reserve 32px for a ~62px
  // object (IN-03). The reserved block height is a derived token, not a typed number.
  if (!railSource.includes('experience-rail')) {
    fail(
      `${RAIL_FILE} does not carry the rail's own block class — its absolutely positioned groups leave it zero-height`,
    )
  }
  const railHeight = cssValue(globalsSource, '--experience-rail-height')
  if (!railHeight.startsWith('calc(')) {
    fail(
      `${GLOBALS_FILE}'s --experience-rail-height is "${railHeight}" — the rail's height is derived from the dot, chip, gap and label tokens, not typed`,
    )
  }
  if (!/min-height:\s*var\(--experience-rail-height\)/.test(cssBlocks(globalsSource, '.experience-rail').join('\n'))) {
    fail(`${GLOBALS_FILE}'s .experience-rail does not apply --experience-rail-height`)
  }

  if (count(railSource, '<ExperienceMark') !== 1) {    fail(
      `${RAIL_FILE} mounts ${count(railSource, '<ExperienceMark')} mark(s) — the chip renders the shared component exactly once`,
    )
  }
  if (railSource.indexOf('size="chip"') === -1) {
    fail(`${RAIL_FILE} does not render the mark at the chip size`)
  }
  if (count(railSource, 'companyLogoUrl={entry.company.companyLogoUrl}') !== 1) {
    fail(`${RAIL_FILE} does not pass the payload's own logo value to the chip — the two ABDOU chips share one mark (D-07)`)
  }
  if (count(listSource, '<ExperienceMark') !== 1 || listSource.indexOf('size="card"') === -1) {
    fail(`${LIST_FILE} does not render the same component at the card size`)
  }
  if (count(cardSource, '<ExperienceMark') !== 1) {
    fail(`${CARD_FILE} does not render the shared mark component exactly once`)
  }

  // ── 8. One time line, composed from three named parts (spec row 31) ─────────────────────
  const constantsSource = stripComments(read(CONSTANTS_FILE))
  if (EXPERIENCE_CONSTANTS.CARD_TIME_SEPARATOR !== ' · ') {
    fail(
      `${CONSTANTS_FILE}'s CARD_TIME_SEPARATOR is ${JSON.stringify(EXPERIENCE_CONSTANTS.CARD_TIME_SEPARATOR)}, not the spec row 31 separator " · "`,
    )
  }
  if (count(constantsSource, 'CARD_TIME_SEPARATOR') !== 1) {
    fail(`${CONSTANTS_FILE} does not declare the card's time-line separator exactly once`)
  }
  if (cardSource.indexOf('CARD_TIME_SEPARATOR') === -1) {
    fail(`${CARD_FILE} does not compose its time line from the declared separator`)
  }
  if (cardSource.indexOf('formatRolePeriod(') === -1) {
    fail(`${CARD_FILE} does not derive its period from the role's own ISO dates`)
  }
  if (count(cardSource, 'formatRoleDuration(') !== 1) {
    fail(`${CARD_FILE} states the role's duration ${count(cardSource, 'formatRoleDuration(')} time(s), expected one`)
  }
  if (!/duration\s*===\s*null\s*\?/.test(cardSource)) {
    fail(`${CARD_FILE} does not drop the duration half when the role is open (spec row 31)`)
  }
  if (count(cardSource, '{timeLine}') !== 1) {
    fail(`${CARD_FILE} renders ${count(cardSource, '{timeLine}')} time-line element(s) — the period and the duration share one line`)
  }
  if (/(?:19|20)\d{2}/.test(cardSource) || /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(cardSource)) {
    fail(`${CARD_FILE} types a year or a month — every time value comes from the date helpers (D-04)`)
  }

  for (const locale of LOCALES) {
    for (const entry of roles) {
      const period = formatRolePeriod(entry.role, locale)
      const duration = formatRoleDuration(entry.role, locale)
      const line =
        duration === null ? period : `${period}${EXPERIENCE_CONSTANTS.CARD_TIME_SEPARATOR}${duration}`

      if (duration === null) {
        if (line.includes(EXPERIENCE_CONSTANTS.CARD_TIME_SEPARATOR.trim())) {
          fail(`role ${entry.role.id} (${locale}): the open role's line "${line}" trails a separator`)
        }
        if (line !== period) {
          fail(`role ${entry.role.id} (${locale}): the open role states more than its period — "${line}"`)
        }
        continue
      }
      if (!line.startsWith(period) || !line.endsWith(duration)) {
        fail(
          `role ${entry.role.id} (${locale}): "${line}" is not the period "${period}", the separator and the duration "${duration}"`,
        )
      }
    }
  }

  // ── 9. The card draws no box (D-03) ──────────────────────────────────────────────────────
  const cardStripped = stripAllComments(read(CARD_FILE))
  const cardDrawingUtilities = drawingUtilities(cardStripped)
  if (cardDrawingUtilities.length > 0) {
    fail(
      `${CARD_FILE} draws a box: ${cardDrawingUtilities.join(', ')} — the card is a typographic block on cream (D-03)`,
    )
  }
  if (/\btransition/.test(cardStripped)) {
    fail(`${CARD_FILE} declares a transition — the state is written by the scroll and would trail it`)
  }
  const controlUtilities = drawingUtilities(stripAllComments(read(SECTION_SHELL_FILE)))
  if (controlUtilities.length === 0) {
    fail(
      `the chrome clause reads no drawing utility from ${SECTION_SHELL_FILE} — the negative clause would be vacuous`,
    )
  }

  // ── 10. The dim contract: one owner for opacity (D-05, spec rows 22 and 34) ──────────────
  // `0.76`, not the proposal's `0.65`: at `0.65` a dimmed card's body copy composites to 3.50:1 and
  // its company name to 3.85:1 — above the 3:1 non-text floor, below the 4.5:1 AA that the cream
  // panel's muted token exists to keep (CONVENTIONS (b)), and six of seven cards are dimmed at rest.
  // Pinning the AA-clearing value is what stops a later edit from dimming the text back under it.
  const cardDim = cssValue(globalsSource, '--experience-dim-opacity')
  if (cardDim !== '0.76') {
    fail(`${GLOBALS_FILE}'s --experience-dim-opacity is "${cardDim}", not the AA-clearing 0.76`)
  }
  if (cssValue(globalsSource, '--experience-chip-dim-opacity') !== '0.5') {
    fail(`${GLOBALS_FILE}'s --experience-chip-dim-opacity is not D-06's 0.5`)
  }

  const stateRules: readonly { label: string; selector: string; expected: RegExp }[] = [
    {
      label: 'the card in view',
      selector: "[data-experience-card][data-state='active']",
      expected: /opacity:\s*1(?:[;\s]|$)/,
    },
    {
      label: 'a past card',
      selector: "[data-experience-card][data-state='past']",
      expected: /opacity:\s*var\(--experience-dim-opacity\)/,
    },
    {
      label: 'the chip in view',
      selector: "[data-experience-chip][data-state='active']",
      expected: /opacity:\s*1(?:[;\s]|$)/,
    },
    {
      label: 'a past chip',
      selector: "[data-experience-chip][data-state='past']",
      expected: /opacity:\s*var\(--experience-chip-dim-opacity\)/,
    },
  ]
  for (const { label, selector, expected } of stateRules) {
    const rules = cssBlocks(globalsSource, selector).join('\n')
    if (rules.length === 0) {
      fail(`${GLOBALS_FILE} carries no ${selector} rule — ${label} has no state-driven opacity`)
    }
    if (!expected.test(rules)) {
      fail(`${GLOBALS_FILE}'s ${selector} rule does not declare the state's opacity — ${label} would not dim`)
    }
  }
  if (/\bopacity\b/.test(cardStripped)) {
    fail(`${CARD_FILE} writes an opacity — the state attribute is the only writer (D-05)`)
  }
  if (count(stageSource, 'opacity') !== 0) {
    fail(`${STAGE_FILE} writes an opacity — the entrance owns the translate and the state owns opacity`)
  }

  // ── 11. No badge, bracket or promotion word, in either locale (D-07) ─────────────────────
  for (const [file, source] of [
    [CARD_FILE, cardStripped],
    [RAIL_FILE, stripAllComments(read(RAIL_FILE))],
    [LIST_FILE, stripAllComments(read(LIST_FILE))],
  ] as const) {
    for (const word of FORBIDDEN_CARD_WORDS) {
      if (source.toLowerCase().includes(word)) {
        fail(`${file} carries "${word}" — the two ABDOU roles have no promotion chrome (D-07)`)
      }
    }
  }
  for (const locale of LOCALES) {
    const tree = JSON.parse(read(MESSAGES[locale])) as { experience?: unknown }
    const copy = JSON.stringify(tree.experience ?? {}).toLowerCase()
    for (const word of FORBIDDEN_CARD_WORDS) {
      if (copy.includes(word)) {
        fail(`${MESSAGES[locale]} carries "${word}" in the experience copy (D-07)`)
      }
    }
  }
  if (count(cardStripped, 'role.tags.map(') !== 1 || count(cardStripped, '<CardPill') !== 1) {
    fail(`${CARD_FILE} does not render the role's own tags through the shared pill component`)
  }
  for (const entry of roles) {
    if (new Set(entry.role.tags).size !== entry.role.tags.length) {
      fail(`role ${entry.role.id} repeats a tag — the card would render one of them twice`)
    }
  }

  // ── 12. The entrance: one translate, one owner, no second trigger ───────────────────────
  if (count(stageSource, 'gsap.from(') !== 1) {
    fail(`${STAGE_FILE} creates ${count(stageSource, 'gsap.from(')} entrance tween(s), expected exactly one`)
  }
  // The entrance must resolve on the **resting** state, not only on the downward crossing:
  // `onEnter` alone leaves an up-scroller (`onEnterBack`) and a mid-section load (neither) with the
  // `gsap.from` start value applied and never animated, which is a permanent sixteen-pixel drop.
  for (const callback of ['onEnter: playEntrance', 'onEnterBack: playEntrance']) {
    if (count(stageSource, callback) !== 1) {
      fail(
        `${STAGE_FILE} does not start the entrance from the existing trigger's ${callback.split(':')[0]} callback`,
      )
    }
  }
  if (!/onRefresh:\s*\(self\)\s*=>\s*\{\s*if \(self\.progress > 0\) playEntrance\(\)/.test(stageSource)) {
    fail(
      `${STAGE_FILE} does not resolve the entrance on the trigger's settled state — a page loaded inside or past the window would leave the cards at the start value`,
    )
  }
  if (count(stageSource, 'entrancePlayed') < 2) {
    fail(`${STAGE_FILE} carries no played flag — the entrance could replay on a scroll back up`)
  }
  if (count(stageSource, 'tl.from(cards') !== 0) {
    fail(`${STAGE_FILE} scrubs the card entrance — the entrance is a one-shot, not a scrubbed tween`)
  }
  if (stageSource.indexOf('CARD_ENTRANCE.yPx') === -1) {
    fail(`${STAGE_FILE} retypes the entrance's sixteen pixels instead of reading CARD_ENTRANCE`)
  }
  if (stageSource.indexOf('EASES[CARD_ENTRANCE.ease].gsap') === -1) {
    fail(`${STAGE_FILE} does not read the entrance's ease from the registry by key`)
  }
  if (count(stageSource, 'if (reducedMotion) return') !== 1) {
    fail(`${STAGE_FILE} creates the entrance under reduced motion — the effect must return first`)
  }
  if (count(stageSource, 'scrollTrigger:') !== 1) {
    fail(`${STAGE_FILE} carries ${count(stageSource, 'scrollTrigger:')} trigger configs, expected exactly one`)
  }

  // ── 13. The two-per-viewport geometry, from the declared tokens (D-02, spec row 7) ──────
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: readonly { id?: string; entriesPerView?: unknown }[]
  }
  const experienceRow = spec.sections?.find((row) => row.id === 'experiencia')
  const entriesPerView = experienceRow?.entriesPerView
  if (typeof entriesPerView !== 'number') {
    fail(`${SPEC_JSON}'s sections[experiencia] states no entriesPerView`)
  }
  if (EXPERIENCE_CONSTANTS.EXPERIENCE_ENTRIES_PER_VIEW !== entriesPerView) {
    fail(
      `${CONSTANTS_FILE}'s EXPERIENCE_ENTRIES_PER_VIEW is ${EXPERIENCE_CONSTANTS.EXPERIENCE_ENTRIES_PER_VIEW}, not the spec's ${entriesPerView}`,
    )
  }
  if (cssValue(globalsSource, '--experience-entries-per-view') !== String(entriesPerView)) {
    fail(
      `${GLOBALS_FILE}'s --experience-entries-per-view is not the spec's entriesPerView (${entriesPerView})`,
    )
  }

  const widthExpression = cssValue(globalsSource, '--experience-card-width')
  for (const needle of ['100cqw', 'var(--gutter)', 'var(--experience-entries-per-view)']) {
    if (!widthExpression.includes(needle)) {
      fail(`${GLOBALS_FILE}'s --experience-card-width ("${widthExpression}") does not read ${needle}`)
    }
  }
  const gapExpression = cssValue(globalsSource, '--experience-card-gap')
  if (gapExpression !== 'var(--gutter)') {
    fail(`${GLOBALS_FILE}'s --experience-card-gap is "${gapExpression}" — the track's gap is one gutter`)
  }

  // The formula's arithmetic, evaluated on the spec's own 1440 × 900 reference. The width divides
  // `100cqw` — the **container**, which is the clipping viewport's padded box (`1440 − 2 × 72 =
  // 1296px`), not the viewport — so the identity closes at 1296 and the card is the 540px the
  // rendered read measured. Evaluating it against the viewport instead would be unfalsifiable: the
  // expression checked would be its own definition, and it is the arithmetic that once printed a
  // 612px card the DOM contradicted.
  const referenceViewportPx = 1440
  const referenceGutterPx = resolveGutterPx(globalsSource, referenceViewportPx)
  const referenceContainerPx = referenceViewportPx - 2 * referenceGutterPx
  const measuredCardWidthPx = 540
  const cardWidthPx =
    (referenceContainerPx - (entriesPerView + 1) * referenceGutterPx) / entriesPerView
  if (cardWidthPx !== measuredCardWidthPx) {
    fail(
      `the width formula yields ${cardWidthPx}px at ${referenceViewportPx}×900, expected the rendered read's ${measuredCardWidthPx}px — the formula divides the padded container, not the viewport`,
    )
  }
  const filledPx = entriesPerView * cardWidthPx + (entriesPerView + 1) * referenceGutterPx
  if (filledPx !== referenceContainerPx) {
    fail(
      `the width formula fills ${filledPx}px of the ${referenceContainerPx}px container — the two-per-view geometry does not close`,
    )
  }
  const twoCardsPx = entriesPerView * cardWidthPx + (entriesPerView - 1) * referenceGutterPx
  if (twoCardsPx > referenceContainerPx) {
    fail(
      `two ${cardWidthPx}px cards and their gap measure ${twoCardsPx}px — wider than the ${referenceContainerPx}px container`,
    )
  }

  // ── 14. The fallback is a complete reading path (D-08, D-09, V2-EXP-05) ──────────────────
  const listStripped = stripAllComments(read(LIST_FILE))
  const listShape = {
    orderedLists: count(listStripped, '<ol'),
    itemTemplate: count(listStripped, '<li'),
    itemAttribute: count(listStripped, 'data-experience-item'),
    label: count(listStripped, 'aria-label={label}'),
    nested: count(listStripped, '<ul') + count(listStripped, 'role="list"'),
    hidden: count(listStripped, 'aria-hidden'),
    state: count(listStripped, 'data-state'),
    dim: count(listStripped, 'opacity'),
    rowGap: count(listStripped, 'gap-[var(--experience-list-gap)]'),
  }

  if (listShape.orderedLists !== 1 || listShape.itemTemplate !== 1) {
    fail(
      `${LIST_FILE} renders ${listShape.orderedLists} <ol> and ${listShape.itemTemplate} <li> template(s) — one ordered list of seven sibling rows (D-08)`,
    )
  }
  if (listShape.itemAttribute !== 1) {
    fail(`${LIST_FILE} does not carry exactly one per-role item attribute`)
  }
  if (listShape.label !== 1) {
    fail(`${LIST_FILE} does not label the list from the section's own copy — the accessible name is a prop (D-09)`)
  }
  if (listShape.nested !== 0) {
    fail(`${LIST_FILE} nests a list — the seven roles are siblings in one <ol> (D-08)`)
  }
  if (listShape.hidden !== 0 || listShape.state !== 0 || listShape.dim !== 0) {
    fail(
      `${LIST_FILE} carries a hidden marker, a state attribute or a dim opacity — the fallback reads at full contrast in flow (D-08)`,
    )
  }
  if (listShape.rowGap !== 1) {
    fail(`${LIST_FILE} does not take the declared row gap — the list is laid out in flow from the token (D-08)`)
  }

  const listFacts: readonly (readonly [string, number])[] = [
    ['the shared mark', count(listStripped, '<ExperienceMark')],
    ['the company name', count(listStripped, '>{entry.company.companyName}<')],
    ['the role title', count(listStripped, '>{entry.role.title}<')],
    ['the period', count(listStripped, 'formatRolePeriod(entry.role, locale)')],
    ['the duration', count(listStripped, 'formatRoleDuration(entry.role, locale)')],
    ['the description', count(listStripped, 'entry.role.description[locale]')],
    ['the tags', count(listStripped, 'entry.role.tags.map(')],
  ]
  for (const [label, observed] of listFacts) {
    if (observed !== 1) {
      fail(
        `${LIST_FILE} states ${label} ${observed} time(s), expected exactly one — each item carries the card's six facts and no seventh line (proposal rows 21 and 32)`,
      )
    }
  }

  for (const needle of [
    'companySpan',
    'company.startDate',
    'company.endDate',
    'companyDescription',
    'location',
    'spine',
    'connector',
  ]) {
    if (count(listStripped, needle) !== 0) {
      fail(
        `${LIST_FILE} carries "${needle}" — the fallback adds no company total, no location and no connector (proposal rows 21 and 32)`,
      )
    }
  }

  // Both paths derive their dates from the same two helpers and the same role object, so the
  // fallback's period and duration cannot drift from the card's.
  for (const [file, source, roleExpression] of [
    [CARD_FILE, cardStripped, 'role'],
    [LIST_FILE, listStripped, 'entry.role'],
  ] as const) {
    if (!source.includes(`formatRolePeriod(${roleExpression}, locale)`)) {
      fail(`${file} does not derive its period from ${roleExpression}'s own ISO dates`)
    }
    if (!source.includes(`formatRoleDuration(${roleExpression}, locale)`)) {
      fail(`${file} does not derive its duration from ${roleExpression}'s own ISO dates`)
    }
  }

  for (const locale of LOCALES) {
    const pattern = grammarPattern(presentLabel(locale))
    for (const entry of roles) {
      const period = formatRolePeriod(entry.role, locale)
      const duration = formatRoleDuration(entry.role, locale)
      if (!pattern.test(period.toLocaleUpperCase(locale))) {
        fail(
          `${LIST_FILE}'s period for ${entry.role.id} (${locale}) is "${period}" — not the one grammar the card renders`,
        )
      }
      const isOpen = entry.role.endDate === null
      if (isOpen !== (duration === null)) {
        fail(
          `${LIST_FILE}'s duration for ${entry.role.id} (${locale}) is ${JSON.stringify(duration)} — an open role states its period alone and a closed one states its duration`,
        )
      }
    }
  }

  // The two early returns are the fallback's whole guarantee: under reduced motion the effect
  // leaves before any DOM read, and below `md` it leaves before any creation, so neither path can
  // write the mode attribute or build a trigger (T-03-10).
  // The two early returns are the fallback's whole guarantee: under reduced motion the effect
  // leaves before any DOM read, and below `md` it leaves before any creation, so neither path can
  // write the mode attribute or build a trigger (T-03-10). Both are reactive state, so crossing
  // either boundary tears the effect down and re-runs it — a mount-only read would leave a
  // narrowed desktop viewport pinned (D-08).
  const reducedGuardAt = stageSource.indexOf('if (reducedMotion) return')
  const listGuardAt = stageSource.indexOf('if (listOnly) return')
  const modeWriteAt = stageSource.indexOf('setAttribute(EXPERIENCE_MODE_ATTR')
  if (reducedGuardAt < 0 || listGuardAt < 0 || modeWriteAt < 0) {
    fail(
      `${STAGE_FILE} is missing one of the reduce guard, the below-md guard or the mode write — the fallback has no path to prove (T-03-10)`,
    )
  }
  if (!(reducedGuardAt < listGuardAt && listGuardAt < modeWriteAt)) {
    fail(
      `${STAGE_FILE} writes the pinned mode before both early returns — reduced motion or a narrow viewport could still get a trigger (T-03-10)`,
    )
  }
  for (const needle of [
    "addEventListener('change'",
    "removeEventListener('change'",
    'dependencies: [reducedMotion, listOnly]',
  ]) {
    if (stageSource.indexOf(needle) === -1) {
      fail(
        `${STAGE_FILE} does not carry "${needle}" — a mount-only breakpoint read keeps the track pinned when the window narrows past md (D-08)`,
      )
    }
  }

  // The `list` mode is a real second value with a real writer (IN-02): the two paths that have
  // nothing to travel write it, so `[data-experience-mode='list']` is never a rule for a state no
  // code path produces.
  if (EXPERIENCE_CONSTANTS.EXPERIENCE_MODE_LIST !== 'list') {
    fail(`${CONSTANTS_FILE}'s EXPERIENCE_MODE_LIST is not "list"`)
  }
  if (count(stageSource, 'setAttribute(EXPERIENCE_MODE_ATTR, EXPERIENCE_MODE_LIST)') < 2) {
    fail(
      `${STAGE_FILE} does not write the list mode on the zero-overflow and cleanup paths — the stylesheet's list rule would have no writer (IN-02)`,
    )
  }

  // The stylesheet must carry the *same* breakpoint, so the list is the layout in the frame before
  // the subscription reaches React. The number is read from the stage's own query rather than
  // retyped here, and the block's four rules are asserted individually: a counterpart that left
  // the wrapper height or the sticky stage in place would be worse than none.
  const listQuery = /LIST_ONLY_QUERY\s*=\s*'\(max-width:\s*(\d+)px\)'/.exec(stageSource)
  if (listQuery === null) {
    fail(`${STAGE_FILE} states no readable LIST_ONLY_QUERY — the stylesheet's breakpoint has no source`)
  }
  const listQueryPx = Number(listQuery[1])
  const mediaBlock = new RegExp(
    `@media \\(max-width: ${listQueryPx}px\\)[\\s\\S]*?\\n\\}`,
  ).exec(globalsSource)
  if (mediaBlock === null) {
    fail(
      `${GLOBALS_FILE} carries no @media (max-width: ${listQueryPx}px) counterpart — CSS cannot win without JS when the viewport crosses md (D-08)`,
    )
  }
  const compact = (text: string) => text.replace(/\s+/g, ' ').trim()
  for (const needle of [
    "[data-experience-mode='pinned'].experience-travel { height: auto; }",
    "[data-experience-mode='pinned'] .experience-stage { position: static; height: auto; }",
    "[data-experience-mode='pinned'] [data-experience-pinned] { display: none; }",
    "[data-experience-mode='pinned'] .experience-list-slot {",
  ]) {
    if (!compact(mediaBlock[0]).includes(compact(needle))) {
      fail(
        `${GLOBALS_FILE}'s below-md block is missing "${needle}" — the pinned layout would survive the breakpoint (D-08)`,
      )
    }
  }

  // ── 15. The rail's jump: a scroll resolved from the trigger, never a track write ─────────────
  // The rail's seven nodes are a control. A click must move the page to the scroll position the
  // card is drawn at, computed from the trigger's **own** bounds (`progress = index / (cards − 1)`),
  // and must not write the track's `x` or the fill's `scaleX` — the scrubbed tween would overwrite
  // either on the next frame. The engine is the one Lenis from the provider, with the native jump as
  // the no-engine fallback, and the listener is delegated once on the stage root.
  const railJump = {
    triggerBounds: count(stageSource, 'trigger.start + (trigger.end - trigger.start)'),
    fraction: count(stageSource, 'index / steps'),
    engineScroll: count(stageSource, 'engine.scrollTo(target)'),
    nativeScroll: count(stageSource, 'window.scrollTo({ top: target'),
    clickListener: count(stageSource, "addEventListener('click'"),
    clickCleanup: count(stageSource, "removeEventListener('click'"),
    itemReader: count(stageSource, 'EXPERIENCE_RAIL_ITEM_ATTR'),
    clickXWrites: count(stageSource, '{ x:'),
    gsapSet: count(stageSource, 'gsap.set('),
    railButtons: count(railSource, '<button'),
    railButtonType: count(railSource, 'type="button"'),
    railAnchors: count(railSource, '<a ') + count(railSource, 'href'),
    railName: count(openingTagAround(railSource, '<button'), 'aria-label='),
  }

  for (const [label, observed] of [
    ['the click resolves the progress from the trigger bounds', railJump.triggerBounds],
    ['the click divides the index by the card steps', railJump.fraction],
    ['the engine scroll is the one call', railJump.engineScroll],
    ['the native jump is the no-engine fallback', railJump.nativeScroll],
    ['the delegated click listener is added once', railJump.clickListener],
    ['the delegated click listener is removed once', railJump.clickCleanup],
    ['the stage reads the rail item attribute', railJump.itemReader > 0 ? 1 : 0],
    ['the rail renders one button template', railJump.railButtons],
    ['the button declares type="button"', railJump.railButtonType],
    ['the rail button carries an accessible name', railJump.railName],
  ] as const) {
    if (observed !== 1) {
      fail(
        `${STAGE_FILE} / ${RAIL_FILE}: ${label} — measured ${observed}, expected exactly 1. The rail's click must be a resolved scroll, not a track write`,
      )
    }
  }
  if (railJump.clickXWrites !== 2) {
    fail(
      `${STAGE_FILE} carries ${railJump.clickXWrites} { x: … } destination(s) — the track's from and to are the only two, so a click cannot write the track (D-01)`,
    )
  }
  if (railJump.gsapSet !== 0) {
    fail(`${STAGE_FILE} calls gsap.set( — a click-time set would be overwritten by the scrub on the next frame`)
  }
  if (railJump.railAnchors !== 0) {
    fail(
      `${RAIL_FILE} carries ${railJump.railAnchors} anchor form(s) — the node is a <button type="button">, because it triggers a scroll and navigates to no URL`,
    )
  }

  const first = roles[0]
  const last = roles[roles.length - 1]

  console.log(
    `phase-03-experience roles ${roles.length} first ${first.role.id} last ${last.role.id} triggers ${triggers}`,
  )
  console.log(
    `phase-03-experience-fallback list ${JSON.stringify(listShape)} facts ${listFacts.length} guards {reduce:${reducedGuardAt},list:${listGuardAt},modeWrite:${modeWriteAt}}`,
  )
}
