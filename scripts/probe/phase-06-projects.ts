/**
 * The projects stack's committed evidence — PROJ-02, PROJ-03, PROJ-04, plus the stack geometry,
 * the closed variant map, the `next/image` guard order and the scoped token rules (D-01, D-03,
 * D-08, D-13, D-16; C4, C7, C11, C12).
 *
 * Twelve clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. `src/components/projects/projects-constants.ts` — required **in process** through the alias
 *       hook — exports the §3b values with the §3b values' own types.
 *    2. The four offset variables and the two height variables in `src/globals.css` against the
 *       spec's `projects.cardStack.params.offsets` / `.containerHeight` / `.cardHeight`, read at run
 *       time — plus the assembled-footprint arithmetic (`390 + 560 = 950 <= 960`) and the flow
 *       height the container actually reads (`4 * 560 = 2240`).
 *    3. `PROJECT_CARD_Z`'s set equality with the spec's `params.zIndex`, and the class mirror's
 *       correspondence with it.
 *    4. The closed 4-key variant map: four keys, non-empty members, four distinguishable
 *       `(surface, title)` pairs, no colour literal.
 *    5. The tint tokens introduce no palette colour.
 *    6. The `next/image` double guard's order in `project-image-slot.tsx`.
 *    7. No clipping and no fixed `min-width`.
 *    8. The trigger budget: exactly one `ScrollTrigger.create(` across the section and the leaf,
 *       inside a `useGSAP` callback.
 *    9. The scoped `--tertiary` negatives.
 *   10. The pill composes `badgeVariants` and is not interactive.
 *   11. The arrow's element rule.
 *   12. The scoped `variant="tertiary"` zero.
 *
 * Every expectation about geometry is read out of `docs/mockup-spec.json` at run time. The spec's
 * `sections` and `animations` collections are **arrays of rows keyed by `id`**, so a dotted lookup
 * (`spec.animations['projects.cardStack']`) is `undefined` and would make this probe RED on correct
 * code; `find(row => row.id === '…')` is the only correct read.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The one module it *does* require — `@/components/projects/projects-constants` — is
 * directive-free and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include`
 * gains it (C9). It runs under `--conditions=react-server` for consistency with the majority of the
 * suite; the condition is inert here because no module it resolves differs between the two
 * resolution modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The section-local constants module — required in process (C9). */
const CONSTANTS_FILE = 'src/components/projects/projects-constants.ts'
/** The card's `cva` leaf. */
const CARD_FILE = 'src/components/projects/project-card.tsx'
/** The section's one client leaf. */
const STACK_FILE = 'src/components/projects/project-stack.tsx'
/** The arrow leaf. */
const ARROW_FILE = 'src/components/projects/card-arrow.tsx'
/** The tech pill leaf. */
const PILL_FILE = 'src/components/projects/card-pill.tsx'
/** The image slot leaf. */
const IMAGE_FILE = 'src/components/projects/project-image-slot.tsx'
/** The URL scheme guard. */
const LINKS_FILE = 'src/lib/presentation/project-links.ts'
/** The Server Component section. */
const SECTION_FILE = 'src/components/sections/projects.tsx'
/** The token surface the §3a variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The projects section's own directory. */
const PROJECTS_DIR = 'src/components/projects'
/** The experience section's directory (a phase-owned path, even though it lands in 06-03). */
const EXPERIENCE_DIR = 'src/components/experience'

/** The four Task-1 files the fixed-`min-width` clause is scoped to. */
const NO_FIXED_WIDTH_FILES: readonly string[] = [
  CONSTANTS_FILE,
  CARD_FILE,
  STACK_FILE,
  SECTION_FILE,
]

/** The three tint tokens plus the rail track — every one a `color-mix` over an existing colour. */
const TINT_NAMES: readonly string[] = [
  '--project-image-tint-dark-10',
  '--project-image-tint-dark-18',
  '--project-image-tint-white-8',
  '--timeline-track',
]

/**
 * The six files under `src/components/sections/` this phase creates or owns. Only `projects.tsx`
 * exists at this plan's boundary; the rest land in 06-03/06-04 and are filtered by existence.
 */
const PHASE_SECTION_FILES: readonly string[] = [
  'src/components/sections/projects.tsx',
  'src/components/sections/experience.tsx',
  'src/components/sections/contact.tsx',
  'src/components/sections/footer.tsx',
  'src/components/sections/contact-cv-action.tsx',
  'src/components/sections/back-to-top.tsx',
]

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

/**
 * Drops **whole** comment lines — a trimmed prefix of the two slash characters, of the block-comment
 * opener, of a leading asterisk, or of the block-comment closer.
 *
 * Re-implemented rather than imported (the `phase-03-budget.ts` precedent). Whole-line only, so a
 * JSDoc line explaining why a form is banned cannot turn a negative clause red.
 */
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

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** A pixel value's numeric part. */
function px(value: string): number {
  const match = /^(-?[0-9.]+)px$/.exec(value.trim())
  if (!match) fail(`expected a pixel value, measured "${value}"`)
  return Number(match[1])
}

/** Every occurrence count of a regex in a text. */
function matches(text: string, pattern: RegExp): number {
  return (text.match(pattern) || []).length
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    components?: { projectCard?: { height?: string; variants?: readonly unknown[] } }
    animations?: readonly { id?: string; params?: Record<string, unknown> }[]
  }

  const cardStack = spec.animations?.find((row) => row.id === 'projects.cardStack')
  if (!cardStack || !cardStack.params) {
    fail(`${SPEC_JSON} carries no animations row with id "projects.cardStack"`)
  }
  const params = cardStack.params
  const offsets = params.offsets as readonly string[]
  const zIndex = params.zIndex as readonly number[]
  const containerHeight = params.containerHeight as string
  const cardHeight = params.cardHeight as string

  const projectCard = spec.components?.projectCard
  if (!projectCard) fail(`${SPEC_JSON} carries no components.projectCard block`)

  // ── 1. The constants module, required in process (C9) ─────────────────────────────────────
  const constants =
    require('@/components/projects/projects-constants') as typeof import('@/components/projects/projects-constants')

  const scalarExpectations: readonly [string, unknown, unknown][] = [
    ['PROJECT_CARD_COUNT', constants.PROJECT_CARD_COUNT, 4],
    ['PROJECT_NUMBER_PAD', constants.PROJECT_NUMBER_PAD, 2],
    ['PROJECT_NUMBER_STRIDE', constants.PROJECT_NUMBER_STRIDE, 1],
    ['PROJECT_TECH_PILL_COUNT', constants.PROJECT_TECH_PILL_COUNT, 3],
    ['PROJECT_CARD_GROUP_STAGGER_S', constants.PROJECT_CARD_GROUP_STAGGER_S, 0.5],
    ['MS_PER_SECOND', constants.MS_PER_SECOND, 1000],
  ]
  for (const [name, actual, want] of scalarExpectations) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }

  assertDeepEqual(`${CONSTANTS_FILE}'s STACK_REVEAL_TRIGGER`, constants.STACK_REVEAL_TRIGGER, {
    start: 'top 82%',
    end: 'bottom bottom',
    once: true,
  })
  assertDeepEqual(`${CONSTANTS_FILE}'s PILL_STAGGER`, constants.PILL_STAGGER, {
    duration: 0.5,
    stagger: 0.05,
    y: 10,
    ease: 'ui',
  })

  // ── 2. The geometry, against the spec read at run time ───────────────────────────────────
  const css = stripComments(read(GLOBALS_FILE))

  for (let index = 0; index < offsets.length; index++) {
    const declared = cssValue(css, `--project-card-offset-${index}`)
    if (declared !== offsets[index]) {
      fail(
        `${GLOBALS_FILE}'s --project-card-offset-${index} is "${declared}", not the spec's offsets[${index}] "${offsets[index]}"`,
      )
    }
  }

  const declaredContainer = cssValue(css, '--projects-stack-height')
  if (declaredContainer !== containerHeight) {
    fail(
      `${GLOBALS_FILE}'s --projects-stack-height is "${declaredContainer}", not the spec's containerHeight "${containerHeight}"`,
    )
  }
  const declaredCardHeight = cssValue(css, '--project-card-height')
  if (declaredCardHeight !== cardHeight) {
    fail(
      `${GLOBALS_FILE}'s --project-card-height is "${declaredCardHeight}", not the spec's cardHeight "${cardHeight}"`,
    )
  }
  if (projectCard.height !== cardHeight) {
    fail(
      `${SPEC_JSON}'s components.projectCard.height ("${projectCard.height}") disagrees with projects.cardStack.params.cardHeight ("${cardHeight}")`,
    )
  }

  const declaredCount = Number(cssValue(css, '--project-card-count'))
  if (declaredCount !== constants.PROJECT_CARD_COUNT) {
    fail(
      `${GLOBALS_FILE}'s --project-card-count is ${declaredCount}, not PROJECT_CARD_COUNT (${constants.PROJECT_CARD_COUNT})`,
    )
  }

  const lastOffset = px(offsets[offsets.length - 1])
  const cardHeightPx = px(cardHeight)
  const containerHeightPx = px(containerHeight)
  const assembled = lastOffset + cardHeightPx
  if (assembled > containerHeightPx) {
    fail(
      `the assembled footprint (lastOffset + cardHeight = ${assembled}px) does not fit the declared containerHeight (${containerHeightPx}px)`,
    )
  }
  const flowHeight = declaredCount * cardHeightPx
  const stackSource = stripComments(read(STACK_FILE))
  if (stackSource.indexOf('calc(var(--project-card-height)*var(--project-card-count))') === -1) {
    fail(
      `${STACK_FILE} does not read the flow-height calc calc(var(--project-card-height)*var(--project-card-count)) — the two heights are conflated`,
    )
  }
  if (count(stackSource, 'var(--projects-stack-height)') !== 0) {
    fail(`${STACK_FILE} reads --projects-stack-height as a height — it is the assembled footprint only`)
  }

  // ── 3. The z-index ladder and its class mirror ───────────────────────────────────────────
  assertDeepEqual(
    `${CONSTANTS_FILE}'s PROJECT_CARD_Z vs the spec's params.zIndex`,
    Object.values(constants.PROJECT_CARD_Z),
    zIndex,
  )
  const zKeys = Object.keys(constants.PROJECT_CARD_Z).sort()
  const zClassKeys = Object.keys(constants.PROJECT_CARD_Z_CLASS).sort()
  assertDeepEqual(`${CONSTANTS_FILE}'s PROJECT_CARD_Z_CLASS keys`, zClassKeys, zKeys)
  for (const key of zKeys) {
    const value = (constants.PROJECT_CARD_Z_CLASS as Record<string, string>)[key]
    const want = `z-${(constants.PROJECT_CARD_Z as Record<string, number>)[key]}`
    if (!value.endsWith(want)) {
      fail(
        `${CONSTANTS_FILE}'s PROJECT_CARD_Z_CLASS[${key}] is "${value}", which does not end in the mirrored "${want}"`,
      )
    }
  }

  // ── 4. The closed 4-key variant map ──────────────────────────────────────────────────────
  const variantKeys = Object.keys(constants.PROJECT_CARD_VARIANTS).sort()
  assertDeepEqual(`${CONSTANTS_FILE}'s PROJECT_CARD_VARIANTS key set`, variantKeys, [
    '0',
    '1',
    '2',
    '3',
  ])
  const pairs: string[] = []
  for (const key of variantKeys) {
    const entry = (constants.PROJECT_CARD_VARIANTS as Record<string, Record<string, string>>)[key]
    for (const member of ['surface', 'title', 'body', 'tint']) {
      if (!entry[member] || entry[member].length === 0) {
        fail(`${CONSTANTS_FILE}'s PROJECT_CARD_VARIANTS[${key}].${member} is empty`)
      }
    }
    for (const member of ['surface', 'title', 'body', 'tint']) {
      if (/(?:oklch\(|#[0-9a-fA-F]{3,8})/.test(entry[member])) {
        fail(
          `${CONSTANTS_FILE}'s PROJECT_CARD_VARIANTS[${key}].${member} carries a colour literal: "${entry[member]}"`,
        )
      }
    }
    pairs.push(`${entry.surface}|${entry.title}`)
  }
  if (new Set(pairs).size !== pairs.length) {
    fail(
      `${CONSTANTS_FILE}'s four variants are not distinguishable — two resolve to the same (surface, title) pair: ${pairs.join(', ')}`,
    )
  }

  // ── 5. The tint tokens introduce no palette colour ───────────────────────────────────────
  for (const name of TINT_NAMES) {
    const value = cssValue(css, name)
    if (!/^color-mix\(in oklab, var\(--(?:primary-foreground|primary)\)/.test(value)) {
      fail(
        `${GLOBALS_FILE}'s ${name} is "${value}" — a tint token must be a color-mix over --primary-foreground or --primary, so the derived-colour set stays at four`,
      )
    }
  }

  // ── 6. The next/image double guard's order ───────────────────────────────────────────────
  const imageSource = stripComments(read(IMAGE_FILE))
  const guard = "!imageUrl || imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')"
  if (imageSource.indexOf(guard) === -1) {
    fail(
      `${IMAGE_FILE}'s guard is not the verbatim null-then-protocol-relative-then-same-origin form: "${guard}"`,
    )
  }
  const nullAt = imageSource.indexOf('!imageUrl')
  const servableAt = imageSource.indexOf("startsWith('/')")
  if (nullAt < 0 || servableAt < 0 || nullAt > servableAt) {
    fail(`${IMAGE_FILE}'s guard does not test the null case before the same-origin case`)
  }
  if (imageSource.indexOf('innerHTML') !== -1) {
    fail(`${IMAGE_FILE} writes the placeholder label through innerHTML — it must be a text node`)
  }
  if (matches(imageSource, /\.length/) !== 0) {
    fail(`${IMAGE_FILE} carries a length conditional — the placeholder must be unconditional`)
  }

  // ── 7. No clipping, no fixed min-width ───────────────────────────────────────────────────
  for (const file of [SECTION_FILE, STACK_FILE]) {
    if (count(stripComments(read(file)), 'overflow-hidden') !== 0) {
      fail(`${file} carries overflow-hidden — it destroys the sticky containing block`)
    }
  }
  for (const file of NO_FIXED_WIDTH_FILES) {
    if (count(stripComments(read(file)), 'min-w-[') !== 0) {
      fail(`${file} carries a fixed min-width (min-w-[) — the shells are fluid`)
    }
  }

  // ── 8. The trigger budget ────────────────────────────────────────────────────────────────
  const sectionSource = stripComments(read(SECTION_FILE))
  let triggers = count(stackSource, 'ScrollTrigger.create(') + count(sectionSource, 'ScrollTrigger.create(')
  for (const file of sourceFiles(PROJECTS_DIR)) {
    if (file === STACK_FILE) continue
    triggers += count(stripComments(read(file)), 'ScrollTrigger.create(')
  }
  if (triggers !== 1) {
    fail(
      `the projects section's new-ScrollTrigger budget is exactly one, measured ${triggers} across ${PROJECTS_DIR}/ + ${SECTION_FILE}`,
    )
  }
  const useGsapAt = stackSource.indexOf('useGSAP(')
  const createAt = stackSource.indexOf('ScrollTrigger.create(')
  if (useGsapAt < 0 || createAt < 0 || createAt < useGsapAt) {
    fail(`${STACK_FILE}'s one trigger does not sit inside a useGSAP callback`)
  }
  if (count(stackSource, 'revertOnUpdate: true') !== 1) {
    fail(`${STACK_FILE} does not use revertOnUpdate — a double-invoke could leave a second trigger`)
  }

  // ── 9. The scoped --tertiary negatives ───────────────────────────────────────────────────
  const bareTertiary = /\b(?:text|bg)-tertiary(?!-)/g
  const projectFiles = sourceFiles(PROJECTS_DIR)
  for (const file of [...projectFiles, LINKS_FILE]) {
    if (!existsSync(file)) continue
    const hits = matches(stripComments(read(file)), bareTertiary)
    if (hits !== 0) {
      fail(
        `${file} carries ${hits} bare text-tertiary / bg-tertiary use(s) — the closed permit list allows none inside the projects tree`,
      )
    }
  }
  const sectionBareTertiary = matches(sectionSource, /\btext-tertiary(?!-)/g)
  if (sectionBareTertiary !== 1) {
    fail(
      `${SECTION_FILE} carries ${sectionBareTertiary} bare text-tertiary use(s), expected exactly 1 (the serif accent span)`,
    )
  }

  // ── 10. The pill composes badgeVariants and is not interactive ───────────────────────────
  const pillSource = stripComments(read(PILL_FILE))
  if (pillSource.indexOf('badgeVariants(') === -1) {
    fail(`${PILL_FILE} does not compose the exported badgeVariants — the primitive must not be forked`)
  }
  for (const needle of ['<button', 'onClick', 'tabIndex']) {
    if (count(pillSource, needle) !== 0) {
      fail(`${PILL_FILE} carries ${needle} — the tech pill is not interactive (A10)`)
    }
  }

  // ── 11. The arrow's element rule ─────────────────────────────────────────────────────────
  const arrowSource = stripComments(read(ARROW_FILE))
  if (arrowSource.indexOf('servableProjectUrl(') === -1) {
    fail(`${ARROW_FILE} does not call the scheme guard servableProjectUrl(`)
  }
  if (arrowSource.indexOf('<a') === -1 || arrowSource.indexOf('<span') === -1) {
    fail(`${ARROW_FILE} does not render both element branches (<a> and <span>)`)
  }
  if (arrowSource.indexOf('href={href}') === -1) {
    fail(`${ARROW_FILE}'s link does not use the guarded href`)
  }
  if (arrowSource.indexOf('href={url}') !== -1) {
    fail(`${ARROW_FILE} puts the raw url prop on the href — the guard would be bypassed (T-6-01)`)
  }
  for (const needle of ['target="_blank"', 'rel="noreferrer"', 'aria-label']) {
    if (arrowSource.indexOf(needle) === -1) {
      fail(`${ARROW_FILE}'s link branch is missing ${needle}`)
    }
  }
  if (arrowSource.indexOf('href=""') !== -1) {
    fail(`${ARROW_FILE} carries an empty href — the non-link card must render a <span>`)
  }

  // ── 12. The scoped variant="tertiary" zero ───────────────────────────────────────────────
  // The tree-wide form is impossible by construction: `src/components/download-cv-button.tsx:14`
  // ships one `variant="tertiary"` as Phase 7's nav affordance, which this phase does not touch.
  const ownedFiles = [
    ...sourceFiles(PROJECTS_DIR),
    ...sourceFiles(EXPERIENCE_DIR),
    ...PHASE_SECTION_FILES.filter((file) => existsSync(file)),
  ]
  const tertiaryVariantHits = ownedFiles.filter((file) =>
    stripComments(read(file)).includes('variant="tertiary"'),
  )
  if (tertiaryVariantHits.length > 0) {
    fail(
      `variant="tertiary" appears in a phase-owned file: ${tertiaryVariantHits.join(', ')} — the closed permit list allows none`,
    )
  }

  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-06-projects.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-06-projects.ts entry`)
  }

  console.log(
    `phase-06-projects cards ${constants.PROJECT_CARD_COUNT} offsets ${JSON.stringify(offsets)} z ${JSON.stringify(Object.values(constants.PROJECT_CARD_Z))} variants ${JSON.stringify(variantKeys)} assembled ${assembled}<=${containerHeightPx} flow ${flowHeight} triggers ${triggers} pillCount ${constants.PROJECT_TECH_PILL_COUNT} bareTertiary(section) ${sectionBareTertiary} tertiaryVariant ${tertiaryVariantHits.length}`,
  )
}
