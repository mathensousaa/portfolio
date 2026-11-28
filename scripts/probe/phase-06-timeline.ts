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
 * ── The rail's control read (added with the interactive rail) ──
 * A second run-time read compares `--experience-rail-hover-duration`, `--experience-rail-hover-dot-scale`,
 * `--experience-rail-hover-lift` and `--experience-rail-ring-width` to the `experience.railHover` row,
 * so the hover's four numbers have one approved home. The fill-mechanism group gains the preview's
 * separation: the fill's opening tag carries no inline transform, the preview's does, and the rail's
 * one `scaleX(` is the preview's — the scrub keeps the fill.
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
/** The stage: the travel wrapper, the sticky stage, the track, the pinned layer and the trigger. */
const STAGE_FILE = 'src/components/experience/experience-stage.tsx'
/** The rail: the hairline, its fill, the eight dots, chips and labels. */
const RAIL_FILE = 'src/components/experience/experience-rail.tsx'
/** One card: the mark, the company, the role, its derived time line and its tags. */
const CARD_FILE = 'src/components/experience/experience-card.tsx'
/** The `<ol>` reading path: the reduced-motion and below-`md` fallback. */
const LIST_FILE = 'src/components/experience/experience-list.tsx'
/** The company mark: the borderless logo and the bordered monogram avatar. */
const MARK_FILE = 'src/components/experience/experience-mark.tsx'
/** The Server Component section. */
const SECTION_FILE = 'src/components/sections/experience.tsx'
/** The token surface the §3a variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The contract union the node-state tuple is compared to. */
const ENTITIES_FILE = 'src/types/entities.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The experience section's own directory. */
const EXPERIENCE_DIR = 'src/components/experience'
/** The source tree the `RAIL_FILL_SAMPLE_PERCENT` no-reader clause is scoped to. */
const SRC_DIR = 'src'

/** The six files this phase ships under `src/components/experience/`. */
const EXPERIENCE_FILES: readonly string[] = [
  CONSTANTS_FILE,
  STAGE_FILE,
  RAIL_FILE,
  CARD_FILE,
  LIST_FILE,
  MARK_FILE,
]

/** The seven files the colour rule is scoped to. */
const OWNED_FILES: readonly string[] = [...EXPERIENCE_FILES, SECTION_FILE]

/** The spec's animation row id whose `params.rail` is the geometry's source. */
const FILL_ROW_ID = 'experience.timelineFill'

/**
 * A box-dimension write: `height:` or `width:` as a CSS property, **not** the `max-width:` of a
 * media query.
 *
 * The character before the property name may not be a hyphen or a word character, so the stage's
 * own `'(max-width: 767px)'` query string is not mistaken for a layout write (C4).
 */
const BOX_PROPERTY_WRITE = /(?:^|[^-\w])(?:height|width)\s*:/m

/**
 * The four reveal numbers the constants module may not retype.
 *
 * Whole-value patterns rather than substrings: `0.7` is a prefix of the travel ratio `0.72`, so a
 * plain `indexOf` would red correct code (the `phase-01-experience.ts` anchoring rule).
 */
const RETYPED_TOKEN_PATTERNS: readonly RegExp[] = [/\b0\.7\b/, /\b0\.08\b/, /\by: 24\b/]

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

/** The opening tag carrying `anchor`, so a marker's own element is asserted rather than assumed. */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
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
    data?: { experiences?: { items?: readonly { node?: string; roles?: readonly unknown[] }[] } }
  }

  // ── 1. The constants module, required in process (C9) ─────────────────────────────────────
  const constants =
    require('@/components/experience/experience-constants') as typeof import('@/components/experience/experience-constants')

  const scalarExpectations: readonly [string, unknown, unknown][] = [
    ['TIMELINE_NODE_COUNT', constants.TIMELINE_NODE_COUNT, 6],
    ['TIMELINE_ACTIVE_FALLBACK_COUNT', constants.TIMELINE_ACTIVE_FALLBACK_COUNT, 4],
    ['TIMELINE_PAST_FALLBACK_COUNT', constants.TIMELINE_PAST_FALLBACK_COUNT, 2],
    ['RAIL_FILL_SAMPLE_PERCENT', constants.RAIL_FILL_SAMPLE_PERCENT, 62],
    ['EXPERIENCE_TRAVEL_MIN_VIEWPORTS', constants.EXPERIENCE_TRAVEL_MIN_VIEWPORTS, 2.4],
    ['EXPERIENCE_TRAVEL_OVERFLOW_RATIO', constants.EXPERIENCE_TRAVEL_OVERFLOW_RATIO, 0.72],
    ['EXPERIENCE_INDEX_PAD', constants.EXPERIENCE_INDEX_PAD, 2],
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
  assertDeepEqual(`${CONSTANTS_FILE}'s CARD_ENTRANCE`, constants.CARD_ENTRANCE, {
    yPx: 16,
    duration: 0.5,
    ease: 'ui',
    stagger: constants.ENTRY_REVEAL.stagger,
  })

  const attributeExpectations: readonly [string, unknown, unknown][] = [
    ['TIMELINE_ATTR', constants.TIMELINE_ATTR, 'data-timeline'],
    ['TIMELINE_RAIL_ATTR', constants.TIMELINE_RAIL_ATTR, 'data-timeline-rail'],
    ['TIMELINE_FILL_ATTR', constants.TIMELINE_FILL_ATTR, 'data-timeline-fill'],
    ['TIMELINE_NODE_ATTR', constants.TIMELINE_NODE_ATTR, 'data-timeline-node'],
    ['TIMELINE_ENTRY_ATTR', constants.TIMELINE_ENTRY_ATTR, 'data-timeline-entry'],
    ['TIMELINE_STATE_ATTR', constants.TIMELINE_STATE_ATTR, 'data-state'],
    ['EXPERIENCE_MODE_ATTR', constants.EXPERIENCE_MODE_ATTR, 'data-experience-mode'],
    ['EXPERIENCE_MODE_PINNED', constants.EXPERIENCE_MODE_PINNED, 'pinned'],
    ['EXPERIENCE_RAIL_ITEM_ATTR', constants.EXPERIENCE_RAIL_ITEM_ATTR, 'data-experience-rail-item'],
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

  // The rail's thickness is the one value the fill row still states as a pixel number after the
  // horizontal rewrite; the retired `left` / `top` placement of the vertical rail is gone with the
  // rail that consumed it (Phase 3 retired the variables and their comparisons together).
  const railNumbers = railParam.match(/-?[0-9.]+px/g) ?? []
  const [specRailWidth, specRailInset] = railNumbers
  if (railNumbers.length < 2) {
    fail(`${SPEC_JSON}'s ${FILL_ROW_ID}.params.rail ("${railParam}") states no thickness or inset`)
  }
  for (const [name, want] of [
    ['--timeline-rail-width', specRailWidth],
    ['--timeline-rail-inset', specRailInset],
  ] as const) {
    const declared = cssValue(css, name)
    if (declared !== want) {
      fail(`${GLOBALS_FILE}'s ${name} is "${declared}", not the spec's ${FILL_ROW_ID}.params.rail value "${want}"`)
    }
  }

  // `components` is an object addressed by key — a `find(...)` over it would throw on correct code.
  const nodeRailNumbers = (nodeRow.rail ?? '').match(/-?[0-9.]+px/g) ?? []
  if (nodeRailNumbers.length < 2) {
    fail(`${SPEC_JSON}'s components.timelineNode.rail ("${nodeRow.rail}") states no thickness or inset`)
  }
  for (const [name, want] of [
    ['--timeline-rail-width', nodeRailNumbers[0]],
    ['--timeline-rail-inset', nodeRailNumbers[1]],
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

  const railSource = stripComments(read(RAIL_FILE))
  const stageSource = stripComments(read(STAGE_FILE))
  if (!fillColour.startsWith('tertiary')) {
    fail(`${SPEC_JSON}'s ${FILL_ROW_ID}.params.fill ("${fillColour}") is not a tertiary fill`)
  }
  if (count(railSource, 'bg-tertiary') < 1) {
    fail(`${RAIL_FILE} does not carry the fill's bg-tertiary surface`)
  }

  const declaredSample = Number.parseFloat(mockupSample)
  if (constants.RAIL_FILL_SAMPLE_PERCENT !== declaredSample) {
    fail(
      `${CONSTANTS_FILE}'s RAIL_FILL_SAMPLE_PERCENT is ${constants.RAIL_FILL_SAMPLE_PERCENT}, not the spec's mockupSample ${declaredSample}`,
    )
  }

  // ── 2b. The rail control's hover read, against its own spec row ─────────────────────────
  // The rail stopped being decoration: its nodes now answer hover and focus, and the numbers those
  // states move are approved in one row rather than typed into the stylesheet. Reading them at run
  // time is what keeps the dot's scale, the chip's lift, the ring's thickness and the duration from
  // drifting from the documented interaction.
  const hoverRow = spec.animations?.find((row) => row.id === 'experience.railHover')
  if (!hoverRow || !hoverRow.params) {
    fail(`${SPEC_JSON} carries no animations row with id "experience.railHover"`)
  }
  const hoverParams = hoverRow.params
  const hoverExpectations: readonly (readonly [string, unknown])[] = [
    ['--experience-rail-hover-duration', hoverParams.duration],
    ['--experience-rail-hover-dot-scale', hoverParams.dotScale],
    ['--experience-rail-hover-lift', hoverParams.chipLift],
  ]
  for (const [name, expected] of hoverExpectations) {
    const declared = cssValue(css, name)
    if (declared !== String(expected)) {
      fail(
        `${GLOBALS_FILE}'s ${name} is "${declared}", not the spec's experience.railHover value "${String(expected)}"`,
      )
    }
  }
  const ringNumbers = String(hoverParams.dotRing ?? '').match(/\d+px/)
  if (!ringNumbers) {
    fail(`${SPEC_JSON}'s experience.railHover.params.dotRing states no ring thickness`)
  }
  const declaredRing = cssValue(css, '--experience-rail-ring-width')
  if (declaredRing !== ringNumbers[0]) {
    fail(
      `${GLOBALS_FILE}'s --experience-rail-ring-width is "${declaredRing}", not the spec's ${ringNumbers[0]}`,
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
  if (stageSource.indexOf('scaleX') === -1) {
    fail(`${STAGE_FILE} does not use scaleX for the fill`)
  }
  if (railSource.indexOf('origin-left') === -1) {
    fail(`${RAIL_FILE} does not set the fill's transform origin to the left`)
  }
  for (const file of EXPERIENCE_FILES) {
    const stripped = stripComments(read(file))
    const boxWrite = BOX_PROPERTY_WRITE.exec(stripped)
    if (boxWrite !== null) {
      fail(`${file} writes "${boxWrite[0].trim()}" — the fill is a horizontal scale on a fixed-thickness rail (D-01, C4)`)
    }
  }
  for (const args of gsapCallArgs(stageSource)) {
    if (BOX_PROPERTY_WRITE.test(args)) {
      fail(`${STAGE_FILE} names height or width inside a gsap.*( call's arguments (C4)`)
    }
  }
  if (count(stageSource, 'scaleX(0)') !== 0) {
    fail(`${STAGE_FILE} ships the from state as a transform — the server output must be the visible state`)
  }

  // ── 3b. The hover preview is its own layer, so the scrub keeps the fill ───────────────────
  // The rail's ghost fill cannot share the scrubbed fill's element: a hover write to `scaleX` there
  // would be overwritten by the next scrub tick and the preview would flicker against the real
  // progress. The preview is therefore a separate element with its own inline transform, and the
  // fill's opening tag carries no inline style at all — one writer per element.
  const fillOpening = openingTagAround(railSource, 'data-timeline-fill')
  const previewOpening = openingTagAround(railSource, 'data-experience-rail-preview')
  if (count(railSource, 'data-experience-rail-preview') !== 1) {
    fail(`${RAIL_FILE} renders ${count(railSource, 'data-experience-rail-preview')} preview layer(s), expected exactly one (the hover destination)`)
  }
  if (fillOpening === previewOpening) {
    fail(`${RAIL_FILE}'s preview shares the scrubbed fill's element — the hover write and the scrub would fight for one scaleX`)
  }
  if (count(fillOpening, 'style=') !== 0 || count(fillOpening, 'scaleX') !== 0) {
    fail(`${RAIL_FILE}'s fill opening tag carries an inline transform — the scrub must be the fill's only scaleX writer (D-01)`)
  }
  if (count(railSource, 'scaleX(') !== 1) {
    fail(`${RAIL_FILE} carries ${count(railSource, 'scaleX(')} scaleX write(s) — the preview's own transform is the rail's one browser-side write, and it is not the fill (D-01)`)
  }
  if (count(previewOpening, 'style=') !== 1 || count(previewOpening, 'data-visible') !== 1) {
    fail(`${RAIL_FILE}'s preview does not carry its inline transform and its visibility flag — the hover state has no rendered surface`)
  }

  // ── 4. The node-state tuple, against the contract union ─────────────────────────────────
  const entities = read(ENTITIES_FILE)
  const unionMatch = /node:\s*'([A-Za-z]+)'\s*\|\s*'([A-Za-z]+)'/.exec(entities)
  if (!unionMatch) fail(`${ENTITIES_FILE} carries no Experience.node union declaration`)
  assertSetEquals(
    `${CONSTANTS_FILE}'s EXPERIENCE_NODE_STATES vs ${ENTITIES_FILE}'s Experience.node union`,
    [...constants.EXPERIENCE_NODE_STATES],
    [unionMatch[1], unionMatch[2]],
  )

  // ── 5. One write site for the state attribute ───────────────────────────────────────────
  if (stageSource.indexOf('TIMELINE_STATE_ATTR') === -1) {
    fail(`${STAGE_FILE} never writes the runtime node state`)
  }
  for (const file of [CARD_FILE, RAIL_FILE, LIST_FILE]) {
    const stripped = stripComments(read(file))
    if (count(stripped, 'TIMELINE_STATE_ATTR') !== 0 || count(stripped, 'data-state=') !== 0) {
      fail(`${file} carries a state write — the stage is the one write site (D-05)`)
    }
  }
  if (stageSource.indexOf('data-state=') !== -1) {
    fail(`${STAGE_FILE} carries a static data-state write — the server never renders a scroll-derived state`)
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
  const roleCount = items.reduce((total, item) => total + (item.roles?.length ?? 0), 0)
  if (roleCount !== 8) {
    fail(
      `the payload carries ${roleCount} roles over ${items.length} company rows — the track is eight cards over six rows (D-02)`,
    )
  }

  // ── 6. The reveal is re-exported, never retyped ──────────────────────────────────────────
  const constantsSource = stripComments(read(CONSTANTS_FILE))
  if (constantsSource.indexOf('@/lib/motion/tokens') === -1) {
    fail(`${CONSTANTS_FILE} does not name the token module`)
  }
  if (constantsSource.indexOf('export {') === -1) {
    fail(`${CONSTANTS_FILE} does not carry an export { … } re-export line`)
  }
  for (const pattern of RETYPED_TOKEN_PATTERNS) {
    const hit = pattern.exec(constantsSource)
    if (hit !== null) {
      fail(`${CONSTANTS_FILE} retypes the token value ${hit[0]} — the reveal must be re-exported (D-01, §3b)`)
    }
  }
  if (constantsSource.indexOf('ENTRY_REVEAL') === -1) {
    fail(`${CONSTANTS_FILE} does not declare or re-export ENTRY_REVEAL`)
  }
  if (stageSource.indexOf('CARD_ENTRANCE') === -1) {
    fail(`${STAGE_FILE} does not read CARD_ENTRANCE from the constants module`)
  }
  if (count(constantsSource, 'yPx: 16') !== 1) {
    fail(`${CONSTANTS_FILE} does not declare CARD_ENTRANCE's spec-row-22 geometry`)
  }

  // ── 7. The trigger budget ────────────────────────────────────────────────────────────────
  let triggers = count(stageSource, 'ScrollTrigger.create(') + count(stageSource, 'scrollTrigger:')
  triggers += count(stripComments(read(SECTION_FILE)), 'ScrollTrigger.create(')
  for (const file of sourceFiles(EXPERIENCE_DIR)) {
    if (file === STAGE_FILE) continue
    triggers += count(stripComments(read(file)), 'ScrollTrigger.create(')
  }
  if (triggers !== 1) {
    fail(
      `the track's new-ScrollTrigger budget is exactly one, measured ${triggers} across ${EXPERIENCE_DIR}/ + ${SECTION_FILE}`,
    )
  }
  if (stageSource.indexOf('RAIL_FILL.scrub') === -1) {
    fail(`${STAGE_FILE}'s trigger config does not read RAIL_FILL.scrub`)
  }
  for (const needle of ['pin:', 'ScrollTrigger.refresh(', 'requestAnimationFrame(', 'IntersectionObserver']) {
    if (count(stageSource, needle) !== 0) {
      fail(`${STAGE_FILE} carries ${needle}`)
    }
  }

  // ── 8. The tertiary accounting ───────────────────────────────────────────────────────────
  const bareTertiary = /\b(?:bg|border)-tertiary(?!-)/g
  const tertiaryAcrossLeaves =
    matches(stripComments(read(RAIL_FILE)), bareTertiary) +
    matches(stripComments(read(STAGE_FILE)), bareTertiary)
  if (tertiaryAcrossLeaves !== 3) {
    fail(
      `the tertiary surfaces across ${RAIL_FILE} + ${STAGE_FILE} number ${tertiaryAcrossLeaves}, expected exactly 3 (the rail fill, the dot ring, the filled dot)`,
    )
  }
  const sectionBareTertiary = matches(stripComments(read(SECTION_FILE)), /\btext-tertiary(?!-)/g)
  if (sectionBareTertiary !== 1) {
    fail(`${SECTION_FILE} carries ${sectionBareTertiary} bare text-tertiary use(s), expected exactly 1 (the accent span)`)
  }
  for (const file of [...sourceFiles(EXPERIENCE_DIR), SECTION_FILE]) {
    if (file === RAIL_FILE || file === SECTION_FILE) continue
    const hits = matches(stripComments(read(file)), bareTertiary)
    if (hits !== 0) {
      fail(`${file} carries ${hits} bare bg-tertiary / border-tertiary use(s) — permit #3 allows none there`)
    }
  }

  // ── 9. The track and the list read one order source ─────────────────────────────────────
  const sectionSource = stripComments(read(SECTION_FILE))
  const listSource = stripComments(read(LIST_FILE))
  const cardSource = stripComments(read(CARD_FILE))
  if (count(sectionSource, '<ExperienceCard') !== 1 || sectionSource.indexOf('roles.map(') === -1) {
    fail(`${SECTION_FILE} does not map the flattened roles into <ExperienceCard>`)
  }
  if (count(sectionSource, 'flattenExperienceRoles(') !== 1) {
    fail(`${SECTION_FILE} does not call flattenExperienceRoles( exactly once`)
  }
  if (count(sectionSource, 'experiences.map(') !== 0) {
    fail(`${SECTION_FILE} maps companies into cards — one card per role comes from the flattened array`)
  }
  if (count(sectionSource, '.sort(') !== 0) {
    fail(`${SECTION_FILE} sorts — the flattening helper owns the order`)
  }
  if (count(listSource, '<ol') !== 1 || count(listSource, '<li') !== 1) {
    fail(`${LIST_FILE} does not render exactly one <ol> with one <li> template`)
  }
  if (count(listSource, 'data-experience-list') !== 1) {
    fail(`${LIST_FILE} does not carry exactly one data-experience-list marker`)
  }
  if (cardSource.indexOf('formatRolePeriod(') === -1) {
    fail(`${CARD_FILE} does not derive its time line from the role's own dates`)
  }
  if (cardSource.indexOf('role.description[locale]') === -1) {
    fail(`${CARD_FILE} does not read the role's own description`)
  }
  if (cardSource.indexOf('companyDescription') !== -1 || cardSource.indexOf('scopeLine') !== -1 || cardSource.indexOf('location') !== -1) {
    fail(`${CARD_FILE} reads a retired company field — the card reads the role only (proposal rows 14 and 32)`)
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
  if (cardSource.indexOf('text-muted-on-cream') === -1) {
    fail(`${CARD_FILE} does not carry the cream panel's secondary token`)
  }
  if (cardSource.indexOf('text-green-deep') === -1) {
    fail(`${CARD_FILE} does not use the blessed company token text-green-deep (D-15)`)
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
    `phase-06-timeline nodes ${constants.TIMELINE_NODE_COUNT} roles ${roleCount} split ${constants.TIMELINE_ACTIVE_FALLBACK_COUNT}/${constants.TIMELINE_PAST_FALLBACK_COUNT} rail ${specRailWidth} inset ${specRailInset} node ${declaredNodeSize} border ${declaredNodeBorder} scrub ${constants.RAIL_FILL.scrub} sample ${constants.RAIL_FILL_SAMPLE_PERCENT} triggers ${triggers} tertiary ${tertiaryAcrossLeaves} nodeKeys ${JSON.stringify([...constants.EXPERIENCE_NODE_STATES])}`,
  )
}
