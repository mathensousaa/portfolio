/**
 * The cream timeline's committed evidence — EXP-02, EXP-03, plus the rail geometry, the `scaleY`
 * fill, the closed node-key set, the two node-state facts and the tertiary accounting
 * (D-02, D-11, D-14, D-15; C4, C10, C12).
 *
 * Ten clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. `src/components/experience/experience-constants.ts` — required **in process** through the
 *       alias hook — exports the §3b values with the §3b values' own types, and the six DOM-contract
 *       attribute names with their exact values.
 *    2. The rail's geometry, the node's size and ring, and the entry's inset and gap, read out of
 *       `src/globals.css` and compared to `docs/mockup-spec.json` **at run time**; plus the three
 *       focus variables whose only consumer is a GSAP tween, asserted equal to their TS twins.
 *    3. The fill's mechanism (`scaleY` + `origin-top`) and the **absence** of any `height` write or
 *       `height` / `width` tween-config key anywhere in the experience tree.
 *    4. The node's closed 2-key set, compared by **set equality** to the contract union read from
 *       `src/types/entities.ts`'s `Experience.node` — never to a hand-typed list.
 *    5. The two node-state facts stay distinct: the static `data-state` (the payload's `node` field)
 *       and the runtime `dataset.state` (the timeline's own progress) are different sites, and the
 *       payload's 4 / 2 split is asserted against the two fallback constants.
 *    6. The entry reveal is **re-exported, never retyped**: the constants module names the token
 *       module in an `export {` line and carries none of the four reveal numbers as literals.
 *    7. The trigger budget: exactly one scrubbed `ScrollTrigger` across the experience tree and the
 *       section, with zero `pin:` and zero `ScrollTrigger.refresh(`.
 *    8. The tertiary accounting: exactly 3 `bg-tertiary` / `border-tertiary` occurrences across
 *       `timeline.tsx` + `timeline-node.tsx`, exactly 1 bare `text-tertiary` in the section, and
 *       zero everywhere else this plan owns — matched with a trailing boundary.
 *    9. The list shape: the section maps `experiences` into `<TimelineEntry>`, the entry renders one
 *       `<li data-timeline-entry>`, and the company's earlier roles are conditionally rendered under
 *       that same `<li>`, never flattened.
 *   10. The colour rule: zero `text-muted-foreground` in the cream tree, `text-muted-on-cream` and
 *       `text-green-deep` present, and zero hex or oklch literals in the five files.
 *
 * Every expectation about geometry is read out of `docs/mockup-spec.json` at run time. The spec's
 * `animations` collection is an **array of rows keyed by `id`**, so a dotted lookup
 * (`spec.animations['experience.timelineFill']`) is `undefined` and would make this probe RED on
 * correct code; `find(row => row.id === '…')` is the only correct read. **`components` is not an
 * array** — it is an object addressed by key, so `components.timelineNode` is read directly and a
 * `find(...)` over `components` would throw a `TypeError` on correct code.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The one module it *does* require — `@/components/experience/experience-constants` —
 * is directive-free and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include`
 * gains it (C9). It runs under `--conditions=react-server` for consistency with the majority of the
 * suite; the condition is inert here because no module it resolves differs between the two
 * resolution modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The section-local constants module — required in process (C9). */
const CONSTANTS_FILE = 'src/components/experience/experience-constants.ts'
/** The node's `cva` leaf. */
const NODE_FILE = 'src/components/experience/timeline-node.tsx'
/** The entry leaf. */
const ENTRY_FILE = 'src/components/experience/timeline-entry.tsx'
/** The section's one client leaf. */
const TIMELINE_FILE = 'src/components/experience/timeline.tsx'
/** The Server Component section. */
const SECTION_FILE = 'src/components/sections/experience.tsx'
/** The token surface the §3a variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The contract union the node's key set is compared to. */
const ENTITIES_FILE = 'src/types/entities.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The experience section's own directory. */
const EXPERIENCE_DIR = 'src/components/experience'
/** The source tree the `RAIL_FILL_SAMPLE_PERCENT` no-reader clause is scoped to. */
const SRC_DIR = 'src'

/** The four files this plan creates under `src/components/experience/`. */
const EXPERIENCE_FILES: readonly string[] = [
  CONSTANTS_FILE,
  NODE_FILE,
  ENTRY_FILE,
  TIMELINE_FILE,
]

/** The five files the colour rule is scoped to. */
const OWNED_FILES: readonly string[] = [...EXPERIENCE_FILES, SECTION_FILE]

/** The spec's animation row id whose `params.rail` is the geometry's source. */
const FILL_ROW_ID = 'experience.timelineFill'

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

function skipString(text: string, start: number): number {
  const quote = text[start]
  let i = start + 1
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2
      continue
    }
    if (text[i] === quote) return i + 1
    i++
  }
  return i
}

/** The index of the delimiter matching the one at `openIndex`, or -1. */
function matchingDelimiter(text: string, openIndex: number, open: string, close: string): number {
  let depth = 0
  let i = openIndex
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i)
      continue
    }
    if (ch === open) depth++
    else if (ch === close) {
      depth--
      if (depth === 0) return i
    }
    i++
  }
  return -1
}

/** The identifier keys at depth 0 of an object body, in source order. */
function topLevelKeys(body: string): string[] {
  const keys: string[] = []
  const push = (segment: string) => {
    const trimmed = segment.trim()
    const colon = trimmed.indexOf(':')
    if (colon <= 0) return
    const key = trimmed.slice(0, colon).trim()
    if (/^[A-Za-z_$][\w$]*$/.test(key)) keys.push(key)
  }

  let depth = 0
  let start = 0
  let i = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(body, i)
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') depth++
    else if (ch === '}' || ch === ']' || ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      push(body.slice(start, i))
      start = i + 1
    }
    i++
  }
  push(body.slice(start))
  return keys
}

/**
 * The variant key set of a `cva(` leaf's first variant axis.
 *
 * The `cva(` head is located and its balanced argument object walked — never a regex over the whole
 * file, so a comment or a class string can never be mistaken for a variant key.
 */
function cvaVariantKeys(source: string): string[] {
  const head = source.indexOf('cva(')
  if (head < 0) fail(`${NODE_FILE} does not call cva(`)
  const open = source.indexOf('(', head)
  const close = matchingDelimiter(source, open, '(', ')')
  if (close < 0) fail(`${NODE_FILE}'s cva( call has no matching parenthesis`)
  const args = source.slice(open + 1, close)

  const variantsAt = args.indexOf('variants:')
  if (variantsAt < 0) fail(`${NODE_FILE}'s cva( call declares no variants block`)
  const variantsOpen = args.indexOf('{', variantsAt)
  const variantsClose = matchingDelimiter(args, variantsOpen, '{', '}')
  if (variantsClose < 0) fail(`${NODE_FILE}'s variants block has no matching brace`)
  const variantsBody = args.slice(variantsOpen + 1, variantsClose)

  const axisOpen = variantsBody.indexOf('{')
  const axisClose = matchingDelimiter(variantsBody, axisOpen, '{', '}')
  if (axisOpen < 0 || axisClose < 0) fail(`${NODE_FILE}'s variant axis carries no key object`)
  return topLevelKeys(variantsBody.slice(axisOpen + 1, axisClose))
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

function assertSetEquals(label: string, actual: readonly string[], expected: readonly string[]): void {
  const got = [...new Set(actual)].sort()
  const want = [...new Set(expected)].sort()
  const missing = want.filter((name) => !got.includes(name))
  const extra = got.filter((name) => !want.includes(name))
  if (missing.length > 0 || extra.length > 0) {
    fail(
      `${label}: expected exactly {${want.join(', ')}}, measured {${got.join(', ')}}` +
        (missing.length > 0 ? ` — missing ${missing.join(', ')}` : '') +
        (extra.length > 0 ? ` — unexpected ${extra.join(', ')}` : ''),
    )
  }
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** Every occurrence count of a regex in a text. */
function matches(text: string, pattern: RegExp): number {
  return (text.match(pattern) || []).length
}

/** The argument text of every `gsap.*(` tween call in a source text. */
function gsapCallArgs(source: string): string[] {
  const heads: number[] = []
  const call = /\bgsap\s*\.\s*(?:to|from|fromTo|set|timeline)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = call.exec(source)) !== null) heads.push(match.index + match[0].length - 1)

  const args: string[] = []
  for (const open of heads) {
    const close = matchingDelimiter(source, open, '(', ')')
    if (close > open) args.push(source.slice(open + 1, close))
  }
  return args
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    animations?: readonly { id?: string; params?: Record<string, unknown> }[]
    components?: {
      timelineNode?: {
        size?: string
        border?: string
        rail?: string
      }
    }
    data?: { experiences?: { items?: readonly { node?: string }[] } }
  }

  // ── 1. The constants module, required in process (C9) ─────────────────────────────────────
  const constants =
    require('@/components/experience/experience-constants') as typeof import('@/components/experience/experience-constants')

  const scalarExpectations: readonly [string, unknown, unknown][] = [
    ['TIMELINE_NODE_COUNT', constants.TIMELINE_NODE_COUNT, 6],
    ['TIMELINE_ACTIVE_FALLBACK_COUNT', constants.TIMELINE_ACTIVE_FALLBACK_COUNT, 4],
    ['TIMELINE_PAST_FALLBACK_COUNT', constants.TIMELINE_PAST_FALLBACK_COUNT, 2],
    ['RAIL_FILL_SAMPLE_PERCENT', constants.RAIL_FILL_SAMPLE_PERCENT, 62],
    ['NODE_FOCUS_COMPANY_SHIFT_PX', constants.NODE_FOCUS_COMPANY_SHIFT_PX, 4],
    ['MS_PER_SECOND', constants.MS_PER_SECOND, 1000],
  ]
  for (const [name, actual, want] of scalarExpectations) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }

  assertDeepEqual(`${CONSTANTS_FILE}'s RAIL_FILL`, constants.RAIL_FILL, {
    scrub: 0.6,
    start: 'top top',
    end: 'bottom bottom',
  })
  assertDeepEqual(`${CONSTANTS_FILE}'s NODE_FOCUS`, constants.NODE_FOCUS, {
    scale: 1.35,
    duration: 0.4,
    ease: 'ui',
  })

  const attributeExpectations: readonly [string, unknown, unknown][] = [
    ['TIMELINE_ATTR', constants.TIMELINE_ATTR, 'data-timeline'],
    ['TIMELINE_RAIL_ATTR', constants.TIMELINE_RAIL_ATTR, 'data-timeline-rail'],
    ['TIMELINE_FILL_ATTR', constants.TIMELINE_FILL_ATTR, 'data-timeline-fill'],
    ['TIMELINE_NODE_ATTR', constants.TIMELINE_NODE_ATTR, 'data-timeline-node'],
    ['TIMELINE_ENTRY_ATTR', constants.TIMELINE_ENTRY_ATTR, 'data-timeline-entry'],
    ['TIMELINE_STATE_ATTR', constants.TIMELINE_STATE_ATTR, 'data-state'],
  ]
  for (const [name, actual, want] of attributeExpectations) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }

  // ── 2. The geometry, against the spec read at run time ───────────────────────────────────
  const fillRow = spec.animations?.find((row) => row.id === FILL_ROW_ID)
  if (!fillRow || !fillRow.params) {
    fail(`${SPEC_JSON} carries no animations row with id "${FILL_ROW_ID}"`)
  }
  const fillParams = fillRow.params
  const railParam = fillParams.rail as string
  const mockupSample = fillParams.mockupSample as string
  const fillColour = fillParams.fill as string

  const nodeRow = spec.components?.timelineNode
  if (!nodeRow) fail(`${SPEC_JSON} carries no components.timelineNode block`)

  const css = stripComments(read(GLOBALS_FILE))

  // The three §3a variables whose only consumer is a GSAP tween (a TS constant) rather than a CSS
  // rule are declared as the CSS mirror of `NODE_FOCUS` and `NODE_FOCUS_COMPANY_SHIFT_PX`; each is
  // asserted equal to its TS twin so the two homes cannot drift (IN-02, the `--ease-ui` precedent in
  // `phase-06-contact.ts`).
  assertDeepEqual(
    `${CONSTANTS_FILE}'s NODE_FOCUS.scale vs --timeline-node-focus-scale`,
    `${constants.NODE_FOCUS.scale}`,
    cssValue(css, '--timeline-node-focus-scale'),
  )
  assertDeepEqual(
    `${CONSTANTS_FILE}'s NODE_FOCUS.duration vs --timeline-node-focus-duration`,
    `${constants.NODE_FOCUS.duration * constants.MS_PER_SECOND}ms`,
    cssValue(css, '--timeline-node-focus-duration'),
  )
  assertDeepEqual(
    `${CONSTANTS_FILE}'s NODE_FOCUS_COMPANY_SHIFT_PX vs --timeline-company-shift`,
    `${constants.NODE_FOCUS_COMPANY_SHIFT_PX}px`,
    cssValue(css, '--timeline-company-shift'),
  )

  const railNumbers = railParam.match(/-?[0-9.]+px/g) ?? []
  const [specRailWidth, specRailLeft, specRailTop] = railNumbers
  if (railNumbers.length < 3) {
    fail(`${SPEC_JSON}'s ${FILL_ROW_ID}.params.rail ("${railParam}") does not state three pixel values`)
  }
  const declaredRail = [
    ['--timeline-rail-width', specRailWidth],
    ['--timeline-rail-left', specRailLeft],
    ['--timeline-rail-top', specRailTop],
  ] as const
  for (const [name, want] of declaredRail) {
    const declared = cssValue(css, name)
    if (declared !== want) {
      fail(`${GLOBALS_FILE}'s ${name} is "${declared}", not the spec's ${FILL_ROW_ID}.params.rail value "${want}"`)
    }
  }

  // `components` is an object addressed by key — a `find(...)` over it would throw on correct code.
  const nodeRailNumbers = (nodeRow.rail ?? '').match(/-?[0-9.]+px/g) ?? []
  if (nodeRailNumbers.length < 2) {
    fail(`${SPEC_JSON}'s components.timelineNode.rail ("${nodeRow.rail}") does not state two pixel values`)
  }
  for (const [name, want] of [
    ['--timeline-rail-width', nodeRailNumbers[0]],
    ['--timeline-rail-left', nodeRailNumbers[1]],
  ] as const) {
    const declared = cssValue(css, name)
    if (declared !== want) {
      fail(`${GLOBALS_FILE}'s ${name} is "${declared}", not components.timelineNode.rail's "${want}"`)
    }
  }

  const declaredNodeSize = cssValue(css, '--timeline-node-size')
  if (declaredNodeSize !== nodeRow.size) {
    fail(`${GLOBALS_FILE}'s --timeline-node-size is "${declaredNodeSize}", not the spec's "${nodeRow.size}"`)
  }
  const nodeBorderNumbers = (nodeRow.border ?? '').match(/-?[0-9.]+px/g) ?? []
  const declaredNodeBorder = cssValue(css, '--timeline-node-border')
  if (nodeBorderNumbers.length < 1 || declaredNodeBorder !== nodeBorderNumbers[0]) {
    fail(
      `${GLOBALS_FILE}'s --timeline-node-border is "${declaredNodeBorder}", not components.timelineNode.border's "${nodeBorderNumbers[0]}"`,
    )
  }
  for (const name of ['--timeline-entry-inset', '--timeline-entry-gap']) {
    cssValue(css, name)
  }

  const timelineSource = stripComments(read(TIMELINE_FILE))
  if (!fillColour.startsWith('tertiary')) {
    fail(`${SPEC_JSON}'s ${FILL_ROW_ID}.params.fill ("${fillColour}") is not a tertiary fill`)
  }
  if (count(timelineSource, 'bg-tertiary') !== 1) {
    fail(`${TIMELINE_FILE} does not carry the fill's bg-tertiary surface`)
  }

  const declaredSample = Number.parseFloat(mockupSample)
  if (constants.RAIL_FILL_SAMPLE_PERCENT !== declaredSample) {
    fail(
      `${CONSTANTS_FILE}'s RAIL_FILL_SAMPLE_PERCENT is ${constants.RAIL_FILL_SAMPLE_PERCENT}, not the spec's mockupSample ${declaredSample}`,
    )
  }
  for (const file of sourceFiles(SRC_DIR)) {
    if (file === CONSTANTS_FILE) continue
    if (count(stripComments(read(file)), 'RAIL_FILL_SAMPLE_PERCENT') > 0) {
      fail(
        `${file} reads RAIL_FILL_SAMPLE_PERCENT — it is the mockup's captured sample, declared for the probe and read by no component (D-14)`,
      )
    }
  }

  // ── 3. The fill's mechanism, and the absence of any height write ─────────────────────────
  if (timelineSource.indexOf('scaleY') === -1) {
    fail(`${TIMELINE_FILE} does not use scaleY for the fill`)
  }
  if (timelineSource.indexOf('origin-top') === -1) {
    fail(`${TIMELINE_FILE} does not set the fill's transform origin to top`)
  }
  for (const file of EXPERIENCE_FILES) {
    const stripped = stripComments(read(file))
    for (const needle of ['height:', 'width:']) {
      if (count(stripped, needle) !== 0) {
        fail(`${file} writes ${needle} — the fill is scaleY on a fixed-height rail (D-02, C4)`)
      }
    }
  }
  for (const args of gsapCallArgs(timelineSource)) {
    if (/\b(?:height|width)\s*:/.test(args)) {
      fail(`${TIMELINE_FILE} names height or width inside a gsap.*( call's arguments (C4)`)
    }
  }
  if (count(timelineSource, 'scaleY(0)') !== 0) {
    fail(`${TIMELINE_FILE} ships the from state on the fill — the server output must be the visible state`)
  }

  // ── 4. The node's closed 2-key set, against the contract union ───────────────────────────
  const nodeKeys = cvaVariantKeys(stripComments(read(NODE_FILE)))
  const entities = read(ENTITIES_FILE)
  const unionMatch = /node:\s*'([A-Za-z]+)'\s*\|\s*'([A-Za-z]+)'/.exec(entities)
  if (!unionMatch) fail(`${ENTITIES_FILE} carries no Experience.node union declaration`)
  assertSetEquals(
    `${NODE_FILE}'s cva variant key set vs ${ENTITIES_FILE}'s Experience.node union`,
    nodeKeys,
    [unionMatch[1], unionMatch[2]],
  )

  // ── 5. The two node-state facts stay distinct ────────────────────────────────────────────
  const nodeSource = stripComments(read(NODE_FILE))
  if (nodeSource.indexOf('data-state={node}') === -1) {
    fail(`${NODE_FILE} does not render the payload's node field into data-state (the static path)`)
  }
  if (timelineSource.indexOf('dataset.state') === -1) {
    fail(`${TIMELINE_FILE} never writes the runtime node state to dataset.state`)
  }
  if (nodeSource.indexOf('dataset.state') !== -1) {
    fail(`${NODE_FILE} carries the runtime write — the static and runtime paths must be different sites`)
  }
  if (timelineSource.indexOf('data-state=') !== -1) {
    fail(`${TIMELINE_FILE} carries the static data-state write — the two node-state facts must stay distinct`)
  }

  const items = spec.data?.experiences?.items ?? []
  const activeCount = items.filter((item) => item.node === 'active').length
  const pastCount = items.filter((item) => item.node === 'past').length
  if (activeCount !== constants.TIMELINE_ACTIVE_FALLBACK_COUNT) {
    fail(
      `the payload carries ${activeCount} active company rows, not TIMELINE_ACTIVE_FALLBACK_COUNT (${constants.TIMELINE_ACTIVE_FALLBACK_COUNT})`,
    )
  }
  if (pastCount !== constants.TIMELINE_PAST_FALLBACK_COUNT) {
    fail(
      `the payload carries ${pastCount} past company rows, not TIMELINE_PAST_FALLBACK_COUNT (${constants.TIMELINE_PAST_FALLBACK_COUNT})`,
    )
  }
  if (items.length !== constants.TIMELINE_NODE_COUNT) {
    fail(`the payload carries ${items.length} company rows, not TIMELINE_NODE_COUNT (${constants.TIMELINE_NODE_COUNT})`)
  }

  // ── 6. The reveal is re-exported, never retyped ──────────────────────────────────────────
  const constantsSource = stripComments(read(CONSTANTS_FILE))
  if (constantsSource.indexOf('@/lib/motion/tokens') === -1) {
    fail(`${CONSTANTS_FILE} does not name the token module`)
  }
  if (constantsSource.indexOf('export {') === -1) {
    fail(`${CONSTANTS_FILE} does not carry an export { … } re-export line`)
  }
  for (const literal of ['0.7', '0.08', 'y: 24']) {
    if (constantsSource.indexOf(literal) !== -1) {
      fail(`${CONSTANTS_FILE} retypes the token value ${literal} — the reveal must be re-exported (D-01, §3b)`)
    }
  }
  for (const name of ['ENTRY_REVEAL', 'ENTRY_REVEAL_FROM']) {
    if (timelineSource.indexOf(name) === -1) {
      fail(`${TIMELINE_FILE} does not read ${name} from the constants module`)
    }
  }

  // ── 7. The trigger budget ────────────────────────────────────────────────────────────────
  let triggers = count(timelineSource, 'ScrollTrigger.create(') + count(timelineSource, 'scrollTrigger:')
  triggers += count(stripComments(read(SECTION_FILE)), 'ScrollTrigger.create(')
  for (const file of sourceFiles(EXPERIENCE_DIR)) {
    if (file === TIMELINE_FILE) continue
    triggers += count(stripComments(read(file)), 'ScrollTrigger.create(')
  }
  if (triggers !== 1) {
    fail(
      `the timeline's new-ScrollTrigger budget is exactly one, measured ${triggers} across ${EXPERIENCE_DIR}/ + ${SECTION_FILE}`,
    )
  }
  if (timelineSource.indexOf('RAIL_FILL.scrub') === -1) {
    fail(`${TIMELINE_FILE}'s trigger config does not read RAIL_FILL.scrub`)
  }
  for (const needle of ['pin:', 'ScrollTrigger.refresh(', 'requestAnimationFrame(', 'IntersectionObserver']) {
    if (count(timelineSource, needle) !== 0) {
      fail(`${TIMELINE_FILE} carries ${needle}`)
    }
  }

  // ── 8. The tertiary accounting ───────────────────────────────────────────────────────────
  const bareTertiary = /\b(?:bg|border)-tertiary(?!-)/g
  const tertiaryAcrossLeaves =
    matches(stripComments(read(TIMELINE_FILE)), bareTertiary) +
    matches(stripComments(read(NODE_FILE)), bareTertiary)
  if (tertiaryAcrossLeaves !== 3) {
    fail(
      `the tertiary surfaces across ${TIMELINE_FILE} + ${NODE_FILE} number ${tertiaryAcrossLeaves}, expected exactly 3 (the rail fill, the node ring, the active node fill)`,
    )
  }
  const sectionBareTertiary = matches(stripComments(read(SECTION_FILE)), /\btext-tertiary(?!-)/g)
  if (sectionBareTertiary !== 1) {
    fail(`${SECTION_FILE} carries ${sectionBareTertiary} bare text-tertiary use(s), expected exactly 1 (the accent span)`)
  }
  for (const file of [...sourceFiles(EXPERIENCE_DIR), SECTION_FILE]) {
    if (file === TIMELINE_FILE || file === NODE_FILE || file === SECTION_FILE) continue
    const hits = matches(stripComments(read(file)), bareTertiary)
    if (hits !== 0) {
      fail(`${file} carries ${hits} bare bg-tertiary / border-tertiary use(s) — permit #3 allows none there`)
    }
  }

  // ── 9. The list shape ────────────────────────────────────────────────────────────────────
  const sectionSource = stripComments(read(SECTION_FILE))
  if (sectionSource.indexOf('<TimelineEntry') === -1 || sectionSource.indexOf('experiences.map(') === -1) {
    fail(`${SECTION_FILE} does not map experiences into <TimelineEntry>`)
  }
  const entrySource = stripComments(read(ENTRY_FILE))
  if (count(entrySource, 'data-timeline-entry') !== 1) {
    fail(`${ENTRY_FILE} does not render exactly one <li data-timeline-entry>`)
  }
  if (entrySource.indexOf('previousRoles.length > 0 ?') === -1) {
    fail(`${ENTRY_FILE} does not conditionally render the company's earlier roles`)
  }
  if (entrySource.indexOf('previousRole.title') === -1) {
    fail(`${ENTRY_FILE} does not read the earlier role's title`)
  }
  if (entrySource.indexOf('bg-[var(--timeline-track)]') === -1) {
    fail(`${ENTRY_FILE}'s decorative earlier-role node is not sized from the existing variables`)
  }
  if (count(entrySource, 'data-timeline-node') !== 0 || count(entrySource, 'data-state') !== 0) {
    fail(`${ENTRY_FILE} carries a data-timeline-node or data-state — the earlier-role node must stay decorative`)
  }

  // ── 10. The colour rule ──────────────────────────────────────────────────────────────────
  for (const file of OWNED_FILES) {
    const stripped = stripComments(read(file))
    if (stripped.indexOf('text-muted-foreground') !== -1) {
      fail(`${file} uses text-muted-foreground on the cream panel — CONVENTIONS (b) prohibits it (A14)`)
    }
    if (/(?:oklch\(|#[0-9a-fA-F]{3,8})/.test(stripped)) {
      fail(`${file} carries a hex or oklch colour literal (CONVENTIONS (b))`)
    }
  }
  if (entrySource.indexOf('text-muted-on-cream') === -1) {
    fail(`${ENTRY_FILE} does not carry the cream panel's secondary token`)
  }
  if (entrySource.indexOf('text-green-deep') === -1) {
    fail(`${ENTRY_FILE} does not use the blessed company token text-green-deep (D-15)`)
  }
  if (sectionSource.indexOf('text-muted-on-cream') === -1) {
    fail(`${SECTION_FILE} does not carry the cream panel's secondary token`)
  }

  // ── 11. The runner carries exactly one timeline entry ────────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-06-timeline.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-06-timeline.ts entry (append, never replace)`)
  }

  console.log(
    `phase-06-timeline nodes ${constants.TIMELINE_NODE_COUNT} split ${constants.TIMELINE_ACTIVE_FALLBACK_COUNT}/${constants.TIMELINE_PAST_FALLBACK_COUNT} rail ${specRailWidth} left ${specRailLeft} top ${specRailTop} node ${declaredNodeSize} border ${declaredNodeBorder} scrub ${constants.RAIL_FILL.scrub} sample ${constants.RAIL_FILL_SAMPLE_PERCENT} triggers ${triggers} tertiary ${tertiaryAcrossLeaves} nodeKeys ${JSON.stringify(nodeKeys)}`,
  )
}
