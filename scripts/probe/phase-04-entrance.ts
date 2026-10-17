/**
 * The entrance curtain's committed evidence — MOTION-03, the timeline and gate half.
 *
 * Six clauses, each a property the phase's own architecture depends on:
 *
 *   1. **one timeline, one context.** `entrance-screen.tsx` carries exactly one `useGSAP(` and
 *      exactly one `gsap.timeline(`, and starts no frame source of its own — zero `gsap.ticker.add(`
 *      and zero `requestAnimationFrame(`. The timeline rides the phase's single ticker; it does not
 *      begin a second loop (Pitfall P1).
 *   2. **one session-flag write, inside the timeline callback.** Exactly one `setItem(` occurrence,
 *      and the function that owns that write is invoked from inside the `useGSAP(` callback that
 *      constructs the timeline — so the flag cannot be written from a separate effect that races the
 *      timeline (Pitfall P4).
 *   3. **the six timeline positions, read from the spec at run time.** The `at` values are parsed
 *      out of `docs/mockup-spec.json`'s `interactionArchitecture.entranceSequence.steps` and compared
 *      to `hero-constants.ts`'s `ENTRANCE.*AtS` declarations — nothing is transcribed, so the
 *      assertion cannot drift from the approved spec.
 *   4. **the nav-stagger target is a declaration, not a literal.** `entrance-screen.tsx` reads
 *      `NAV_STAGGER_SELECTOR` rather than an inline `'[data-nav-item]'`, and `tokens.ts` exports it as
 *      the single-quoted string `'[data-nav-item]'` (D-11).
 *   5. **the curtain layer and the five removed violations.** The curtain root carries `z-85` exactly
 *      once, `bg-background` and `data-curtain`, and none of the five pre-contract strings survives:
 *      `z-[999]`, `bg-black`, `backdrop-blur-sm`, `z-50` and the `text-3xl` / `font-semibold` /
 *      `tracking-tight` type utilities.
 *   6. **the `data-entrance` gate, as a source + built-output pair (CONVENTIONS (f)).** The source
 *      half is the `[data-curtain]` rule and the `html[data-entrance='play'] [data-curtain]` rule in
 *      `globals.css`, paired with the inline `dataset.entrance` write in `layout.tsx`. The built-output
 *      half asserts at least one emitted `.css` file under `.next/static/css` carries `data-entrance`,
 *      and prints its skip state — never passing silently — when no build is present.
 *
 * It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10):
 * the curtain carries `'use client'` and imports React and GSAP, so requiring it fails under the
 * CommonJS probe program. It runs under `--conditions=react-server` for consistency with the majority
 * of the suite; the condition is inert here because no module it resolves differs between the two
 * resolution modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ENTRANCE_FILE = 'src/components/sections/entrance-screen.tsx'
const CONSTANTS_FILE = 'src/components/sections/hero-constants.ts'
const TOKENS_FILE = 'src/lib/motion/tokens.ts'
const GLOBALS_FILE = 'src/globals.css'
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
const SPEC_JSON = 'docs/mockup-spec.json'
const BUILT_CSS_DIR = '.next/static/css'

/** The six header files that carry the additive `data-nav-item` attribute (D-11). */
const CARRIER_FILES: readonly string[] = [
  'src/components/ui/logo.tsx',
  'src/components/sections/navbar.tsx',
  'src/components/sections/navbar-link.tsx',
  'src/components/language-switcher.tsx',
  'src/components/download-cv-button.tsx',
  'src/components/sections/header.tsx',
]

/** The nav selector's literal — the one string the constant must equal, and the component must not inline. */
const NAV_SELECTOR_LITERAL = "'[data-nav-item]'"

/** The frame source a timeline must never start — phrased on the invocation form, not the bare name. */
const FRAME_SOURCE = 'requestAnimationFrame('

/** The five pre-contract strings the curtain rework removes (P3 checklist). */
const REMOVED_VIOLATIONS: readonly string[] = [
  'z-[999]',
  'bg-black',
  'backdrop-blur-sm',
  'z-50',
  'text-3xl',
  'font-semibold',
  'tracking-tight',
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

function skipBlockComment(text: string, start: number): number {
  const end = text.indexOf('*/', start + 2)
  return end < 0 ? text.length : end + 2
}

function skipLineComment(text: string, start: number): number {
  const end = text.indexOf('\n', start)
  return end < 0 ? text.length : end
}

/** Removes block and line comments while respecting string literals. */
function stripComments(text: string): string {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = skipString(text, i)
      out += text.slice(i, end)
      i = end
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      i = skipBlockComment(text, i)
      out += ' '
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      i = skipLineComment(text, i)
      continue
    }
    out += ch
    i++
  }
  return out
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
    if (ch === '/' && text[i + 1] === '*') {
      i = skipBlockComment(text, i)
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      i = skipLineComment(text, i)
      continue
    }
    if (ch === open) {
      depth++
      i++
      continue
    }
    if (ch === close) {
      depth--
      if (depth === 0) return i
      i++
      continue
    }
    i++
  }
  return -1
}

/** Every balanced argument body of every `<head>` call in a source text. */
function callArgs(source: string, head: string): string[] {
  const out: string[] = []
  let from = 0
  for (;;) {
    const at = source.indexOf(head, from)
    if (at < 0) break
    const open = at + head.length - 1
    const close = matchingDelimiter(source, open, '(', ')')
    if (close < 0) fail(`a ${head} call is unbalanced`)
    out.push(source.slice(open + 1, close))
    from = close
  }
  return out
}

/** Every `.css` file under `dir`, recursively, in a stable sorted order. */
function walkCss(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkCss(full))
    else if (entry.name.endsWith('.css')) out.push(full)
  }
  return out.sort()
}

/** The name of the nearest `function NAME(` declared before `at`, or null. */
function enclosingFunctionName(source: string, at: number): string | null {
  const matches = [...source.slice(0, at).matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)]
  return matches.length > 0 ? matches[matches.length - 1][1] : null
}

/** The spec's entrance-sequence steps, read as data at run time. */
function readEntranceSteps(): { at: string; what: string }[] {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { entranceSequence: { steps: { at: string; what: string }[] } }
  }
  const steps = parsed.interactionArchitecture?.entranceSequence?.steps
  if (!Array.isArray(steps) || steps.length < 6) {
    fail(`the spec's entranceSequence.steps is not the expected six-row array`)
  }
  return steps.map((step) => ({ at: step.at, what: step.what }))
}

/** The single capture of a pattern against a spec string, or a named failure. */
function capture(source: string, pattern: RegExp, label: string): string {
  const match = pattern.exec(source)
  if (!match) fail(`could not read ${label} out of the spec's own string "${source}"`)
  return match[1]
}

export async function run(): Promise<void> {
  const entranceRaw = read(ENTRANCE_FILE)
  const entrance = stripComments(entranceRaw)

  // 1. One timeline, one context, no frame source of its own.
  if (count(entrance, 'useGSAP(') !== 1) {
    fail(
      `${ENTRANCE_FILE} must build its timeline inside exactly one useGSAP( context, measured ${count(entrance, 'useGSAP(')}`,
    )
  }
  if (count(entrance, 'gsap.timeline(') !== 1) {
    fail(
      `${ENTRANCE_FILE} must construct exactly one timeline, measured ${count(entrance, 'gsap.timeline(')}`,
    )
  }
  if (count(entrance, 'gsap.ticker.add(') !== 0) {
    fail(
      `${ENTRANCE_FILE} starts its own ticker subscription — the timeline rides the phase's single ticker, measured ${count(entrance, 'gsap.ticker.add(')}`,
    )
  }
  if (count(entrance, FRAME_SOURCE) !== 0) {
    fail(
      `${ENTRANCE_FILE} starts a hand-rolled frame source (found "${FRAME_SOURCE}") — the phase's single gsap.ticker is the loop`,
    )
  }

  // 2. Exactly one session-flag write, invoked from inside the timeline callback.
  if (count(entrance, 'setItem(') !== 1) {
    fail(
      `${ENTRANCE_FILE} must write the session flag from exactly one call site, measured ${count(entrance, 'setItem(')}`,
    )
  }
  const setItemAt = entrance.indexOf('setItem(')
  const writerName = enclosingFunctionName(entrance, setItemAt)
  if (!writerName) {
    fail('the session-flag write does not sit inside a named function — it cannot be located for the callback clause')
  }
  const gsapContexts = callArgs(entrance, 'useGSAP(')
  if (!gsapContexts.some((body) => body.includes('gsap.timeline(') && body.includes(`${writerName}(`))) {
    fail(
      `the session-flag write ("${writerName}") is not invoked from the callback that constructs the timeline — the flag must be written in the same effect that builds it (Pitfall P4)`,
    )
  }

  // 3. The six timeline positions, read out of the spec at run time.
  const steps = readEntranceSteps()
  const atValues = steps.map((step) => Number.parseFloat(step.at))
  if (atValues.some((value) => Number.isNaN(value))) {
    fail(`the spec's entranceSequence.steps carry a non-numeric "at": ${JSON.stringify(steps)}`)
  }
  const curtainMs = capture(
    steps[0].what,
    /(\d+)ms/,
    'entranceSequence.steps[0] curtain duration',
  )
  const constants = read(CONSTANTS_FILE)
  const positions: { label: string; needle: string }[] = [
    { label: 'igniteAtS', needle: `igniteAtS: ${atValues[1]}` },
    { label: 'unmaskAtS', needle: `unmaskAtS: ${atValues[2]}` },
    { label: 'navStaggerAtS', needle: `navStaggerAtS: ${atValues[3]}` },
    { label: 'leadStaggerAtS', needle: `leadStaggerAtS: ${atValues[4]}` },
    { label: 'cueAtS', needle: `cueAtS: ${atValues[5]}` },
    { label: 'curtainMs', needle: `curtainMs: ${curtainMs}` },
  ]
  const missingPositions = positions.filter((entry) => !constants.includes(entry.needle))
  if (missingPositions.length > 0) {
    fail(
      `${CONSTANTS_FILE} does not declare the spec's entrance positions: ${missingPositions
        .map((entry) => `${entry.label} (expected "${entry.needle}")`)
        .join(', ')}`,
    )
  }

  // 4. The nav-stagger target is read through the constant, never inlined.
  const tokens = stripComments(read(TOKENS_FILE))
  if (!entrance.includes('NAV_STAGGER_SELECTOR')) {
    fail(`${ENTRANCE_FILE} does not read NAV_STAGGER_SELECTOR for its nav-stagger step`)
  }
  if (entrance.includes(NAV_SELECTOR_LITERAL)) {
    fail(
      `${ENTRANCE_FILE} inlines the nav selector literal ${NAV_SELECTOR_LITERAL} — the target must come through NAV_STAGGER_SELECTOR`,
    )
  }
  if (!tokens.includes(`export const NAV_STAGGER_SELECTOR = ${NAV_SELECTOR_LITERAL}`)) {
    fail(`${TOKENS_FILE} must export NAV_STAGGER_SELECTOR as the single-quoted string ${NAV_SELECTOR_LITERAL}`)
  }

  // 5. The curtain layer and the five removed violations.
  if (count(entrance, 'z-85') !== 1) {
    fail(
      `${ENTRANCE_FILE} must carry the declared curtain layer z-85 exactly once, measured ${count(entrance, 'z-85')}`,
    )
  }
  if (!entrance.includes('bg-background')) {
    fail(`${ENTRANCE_FILE}'s curtain must use the semantic bg-background surface token`)
  }
  if (!entrance.includes('data-curtain')) {
    fail(`${ENTRANCE_FILE}'s curtain root must carry the data-curtain marker the CSS gate targets`)
  }
  const survivingViolations = REMOVED_VIOLATIONS.filter((needle) => entrance.includes(needle))
  if (survivingViolations.length > 0) {
    fail(
      `${ENTRANCE_FILE} still carries pre-contract strings the rework removes: ${survivingViolations.join(', ')}`,
    )
  }

  // 6. The data-entrance gate: a source assertion paired with a built-output assertion (CONVENTIONS (f)).
  const globals = read(GLOBALS_FILE)
  if (!globals.includes('[data-curtain]')) {
    fail(`${GLOBALS_FILE} carries no [data-curtain] rule — the gate's CSS half is missing`)
  }
  if (!globals.includes("html[data-entrance='play'] [data-curtain]")) {
    fail(`${GLOBALS_FILE} carries no html[data-entrance='play'] [data-curtain] rule — the gate never turns the curtain on`)
  }
  if (!read(LAYOUT_FILE).includes('dataset.entrance')) {
    fail(`${LAYOUT_FILE} carries no inline dataset.entrance write — the gate's pre-paint script is missing`)
  }

  let builtCssState = 'skipped (no build)'
  const cssFiles = walkCss(join(process.cwd(), BUILT_CSS_DIR))
  if (cssFiles.length > 0) {
    const carriesGate = cssFiles.some((file) => readFileSync(file, 'utf8').includes('data-entrance'))
    if (!carriesGate) {
      fail(
        `the emitted stylesheet under ${BUILT_CSS_DIR} carries no data-entrance rule — the gate's built-output half is missing (CONVENTIONS (f))`,
      )
    }
    builtCssState = `${cssFiles.length} file(s) carry the gate`
  }

  const carrierCount = CARRIER_FILES.reduce(
    (total, file) => total + count(read(file), 'data-nav-item'),
    0,
  )
  console.log(
    `phase-04-entrance positions ${JSON.stringify(atValues)} carriers ${carrierCount} layer z-85 built-css ${builtCssState}`,
  )
}
