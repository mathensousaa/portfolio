/**
 * The entrance curtain's committed evidence — MOTION-03, the timeline and gate half.
 *
 * Seven clauses, each a property the phase's own architecture depends on:
 *
 *   1. **one timeline, one context.** `entrance-screen.tsx` carries exactly one `useGSAP(` and
 *      exactly one `gsap.timeline(`, and starts no frame source of its own — zero `gsap.ticker.add(`
 *      and zero `requestAnimationFrame(`. The timeline rides the phase's single ticker; it does not
 *      begin a second loop (Pitfall P1).
 *   2. **no storage decides the boot (re-expressed in v1.2, D-01).** Until v1.2 this clause pinned the
 *      *opposite* observable — "exactly one `setItem(`, invoked from inside the timeline callback" —
 *      because the entrance owned the session flag. The owner's contract (V12-BOOT-01) is that nothing
 *      is read from or written to storage to decide the boot, so the clause now fails on any
 *      `setItem(`, `getItem(`, `sessionStorage` or `localStorage` occurrence in the leaf or in the
 *      pre-paint gate. It is not a weaker clause: the old one proved the write happened exactly once,
 *      this one proves there is no write at all.
 *   3. **the five timeline positions, read from the spec at run time.** The `at` values are parsed
 *      out of `docs/mockup-spec.json`'s `interactionArchitecture.entranceSequence.steps` and compared
 *      to `hero-constants.ts`'s `ENTRANCE.*AtS` declarations — nothing is transcribed, so the
 *      assertion cannot drift from the approved spec. The spec's sixth step (the scroll cue at
 *      1.6s) is deliberately **not** pinned: the cue element and its step were removed, so
 *      `ENTRANCE.cueAtS` no longer exists and the pin was dropped with it (the other five pins are
 *      unchanged, in the same order).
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
 *      and prints its skip state — never passing silently — when no build is present. The source half
 *      also asserts the gate's self-heal timer (`setTimeout` reading `ENTRANCE_GATE_SAFETY_MS`), so a
 *      stalled client cannot leave the opaque curtain covering the page permanently (WR-02).
 *   7. **the nav-stagger step cannot leave a carrier hidden (G1).** The step is an explicit-end
 *      `fromTo` targeting `navTargets` whose third argument declares the literal `autoAlpha: 1`
 *      alongside a `clearProps:` entry; the `clearProps` value is read from the section-local
 *      `NAV_CLEAR_PROPS` constant rather than transcribed, and that constant's literal is
 *      `'opacity,visibility,transform'`. The non-ancestor leaf filter is asserted present. A bare
 *      `from` over a mixed target set (the one carrier whose base class carries `transition-all`)
 *      can capture its end value at the hidden start state and leave the carrier invisible — the
 *      construct this clause exists to forbid.
 *   8. **the gate is released by the entrance, not by a visit (re-expressed in v1.2, D-02).** Until
 *      v1.2 this clause pinned the runtime play/skip decision against `hasVisited()` — a repeat inside
 *      the same session wrote `dataset.entrance` back to `skip`. The session gate is gone, so the
 *      clause now has two halves that can each fail: the leaf carries **no** visit test, and
 *      `dataset.entrance = ENTRANCE_SKIP` is written from the one function wired as `onComplete` of the
 *      timeline (the entrance releases its own gate). `dataset.entrance` is still written once per
 *      document by the pre-paint script and is never reset, so this half is what keeps a client-side
 *      remount of the home route (the language switcher's `router.push(pathname, { locale })`) from
 *      repainting the curtain.
 *  10. **the hero's role line is in the entrance order (v1.3).** `hero.tsx` carries exactly one
 *      `data-hero-role` node, `entrance-screen.tsx` reads it through `HERO_ROLE_SELECTOR`, and the
 *      1.3s step's target group carries the role selector **before** the lead's — `querySelectorAll`
 *      returns document order, so that ordering is what makes the role reveal between the title's
 *      unmask and the lead. A scroll-triggered `Reveal` could not do this: the hero is above the fold,
 *      so its `top 82%` start has already passed at mount.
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
/** The docked state's contents — its six icon anchors are real anchors and must stay outside the stagger set. */
const DOCK_FILE = 'src/components/sections/dock.tsx'
/** The hero — the role carrier's home, read as text so its single marker is asserted. */
const HERO_FILE = 'src/components/sections/hero.tsx'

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

/** The nav-stagger completion list's literal — the section-local `NAV_CLEAR_PROPS` must equal it. */
const NAV_CLEAR_PROPS_LITERAL = "'opacity,visibility,transform'"

/** The non-ancestor leaf filter the step must keep, so the group boundary cannot compound a translate. */
const NAV_LEAF_FILTER = 'element.querySelectorAll(NAV_STAGGER_SELECTOR).length === 0'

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

/**
 * One call's argument body split on its **top-level** commas, reusing the same delimiter walker as
 * `callArgs` so nested objects/calls/strings never split. Returns the raw argument expressions in
 * order, so a positional argument (the third, say) can be inspected by index.
 */
function splitArgs(body: string): string[] {
  const out: string[] = []
  let start = 0
  let i = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(body, i)
      continue
    }
    if (ch === '/' && body[i + 1] === '*') {
      i = skipBlockComment(body, i)
      continue
    }
    if (ch === '/' && body[i + 1] === '/') {
      i = skipLineComment(body, i)
      continue
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      const close = matchingDelimiter(body, i, ch, ch === '(' ? ')' : ch === '[' ? ']' : '}')
      i = close < 0 ? body.length : close + 1
      continue
    }
    if (ch === ',') {
      out.push(body.slice(start, i))
      start = i + 1
    }
    i++
  }
  out.push(body.slice(start))
  return out
}

/** The body of the object literal assigned by `const NAME = {` in a source text, or null. */
function constObjectBody(source: string, name: string): string | null {
  const head = `const ${name} = `
  const at = source.indexOf(head)
  if (at < 0) return null
  const brace = source.indexOf('{', at + head.length)
  if (brace < 0) return null
  const close = matchingDelimiter(source, brace, '{', '}')
  return close < 0 ? null : source.slice(brace + 1, close)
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

  // 2. No storage decides the boot (re-expressed in v1.2, D-01). The leaf and the pre-paint gate are
  //    the two places the boot could remember a visit; both must be storage-free, and the key the old
  //    gate used must be absent from the leaf as well.
  const BOOT_FILES: readonly string[] = [ENTRANCE_FILE, LAYOUT_FILE]
  const STORAGE_NEEDLES: readonly string[] = [
    'setItem(',
    'getItem(',
    'sessionStorage',
    'localStorage',
    'portfolio_visited',
  ]
  for (const file of BOOT_FILES) {
    const body = file === ENTRANCE_FILE ? entrance : stripComments(read(file))
    const surviving = STORAGE_NEEDLES.filter((needle) => body.includes(needle))
    if (surviving.length > 0) {
      fail(
        `${file} still touches storage (${surviving.join(', ')}) — nothing is read from or written to storage to decide the boot (V12-BOOT-01)`,
      )
    }
  }

  // 3. The six timeline positions, read out of the spec at run time.
  const steps = readEntranceSteps()
  const atValues = steps.map((step) => Number.parseFloat(step.at))
  if (atValues.some((value) => Number.isNaN(value))) {
    fail(`the spec's entranceSequence.steps carry a non-numeric "at": ${JSON.stringify(steps)}`)
  }
  const curtainMs = capture(steps[0].what, /(\d+)ms/, 'entranceSequence.steps[0] curtain duration')
  const constants = read(CONSTANTS_FILE)
  const positions: { label: string; needle: string }[] = [
    { label: 'igniteAtS', needle: `igniteAtS: ${atValues[1]}` },
    { label: 'unmaskAtS', needle: `unmaskAtS: ${atValues[2]}` },
    { label: 'navStaggerAtS', needle: `navStaggerAtS: ${atValues[3]}` },
    { label: 'leadStaggerAtS', needle: `leadStaggerAtS: ${atValues[4]}` },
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
    fail(
      `${TOKENS_FILE} must export NAV_STAGGER_SELECTOR as the single-quoted string ${NAV_SELECTOR_LITERAL}`,
    )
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
    fail(
      `${GLOBALS_FILE} carries no html[data-entrance='play'] [data-curtain] rule — the gate never turns the curtain on`,
    )
  }
  const layoutSource = read(LAYOUT_FILE)
  if (!layoutSource.includes('dataset.entrance')) {
    fail(
      `${LAYOUT_FILE} carries no inline dataset.entrance write — the gate's pre-paint script is missing`,
    )
  }
  // The self-heal (WR-02): the gate must be released by a timer independent of the animation, so a
  // stalled client — a hydration error, a failed chunk, a throw inside `useGSAP` — cannot leave the
  // opaque z-85 curtain covering the page permanently. The bound is read from the section-local
  // constant rather than transcribed.
  if (!layoutSource.includes('setTimeout')) {
    fail(
      `${LAYOUT_FILE}'s entrance gate carries no self-heal timer — a stalled client would leave the opaque curtain covering the page permanently (WR-02)`,
    )
  }
  if (!layoutSource.includes('ENTRANCE_GATE_SAFETY_MS})')) {
    fail(
      `${LAYOUT_FILE}'s self-heal timer does not interpolate the section-local ENTRANCE_GATE_SAFETY_MS bound`,
    )
  }

  let builtCssState = 'skipped (no build)'
  const cssFiles = walkCss(join(process.cwd(), BUILT_CSS_DIR))
  if (cssFiles.length > 0) {
    const carriesGate = cssFiles.some((file) =>
      readFileSync(file, 'utf8').includes('data-entrance'),
    )
    if (!carriesGate) {
      fail(
        `the emitted stylesheet under ${BUILT_CSS_DIR} carries no data-entrance rule — the gate's built-output half is missing (CONVENTIONS (f))`,
      )
    }
    builtCssState = `${cssFiles.length} file(s) carry the gate`
  }

  // 7. The nav-stagger step is an explicit-end `fromTo` with a completion `clearProps` (G1). The
  //    destination must be a literal, and the completion guarantee must come from the shipped
  //    constant — never a transcription of it.
  const navFromTo = callArgs(entrance, 'timeline.fromTo(').find((body) =>
    body.includes('navTargets'),
  )
  if (!navFromTo) {
    fail(
      `${ENTRANCE_FILE} carries no timeline.fromTo( call targeting navTargets — the nav-stagger step must declare an explicit numeric end rather than infer it from a target's computed value`,
    )
  }
  const navToArg = (splitArgs(navFromTo)[2] ?? '').trim()
  if (!navToArg.includes('NAV_STAGGER_TO')) {
    fail(
      `${ENTRANCE_FILE}'s nav-stagger step must take its \`to\` vars from the section-local NAV_STAGGER_TO constant, measured "${navToArg}"`,
    )
  }
  const navToBody = constObjectBody(entrance, 'NAV_STAGGER_TO')
  if (navToBody === null) {
    fail(
      `${ENTRANCE_FILE} declares no NAV_STAGGER_TO object — the nav-stagger step's explicit end and completion guarantee must be shipped, not transcribed`,
    )
  }
  if (!navToBody.includes('autoAlpha: 1') || !navToBody.includes('clearProps:')) {
    fail(
      `${ENTRANCE_FILE}'s nav-stagger step must declare an explicit numeric end (autoAlpha: 1) and a clearProps completion guarantee — a bare from over a mixed target set can leave a carrier hidden`,
    )
  }
  if (!navToBody.includes('clearProps: NAV_CLEAR_PROPS')) {
    fail(
      `${ENTRANCE_FILE}'s nav-stagger clearProps must be read from the section-local NAV_CLEAR_PROPS constant, not transcribed`,
    )
  }
  if (!entrance.includes(`const NAV_CLEAR_PROPS = ${NAV_CLEAR_PROPS_LITERAL}`)) {
    fail(`${ENTRANCE_FILE}'s NAV_CLEAR_PROPS must be the literal ${NAV_CLEAR_PROPS_LITERAL}`)
  }
  if (!entrance.includes(NAV_LEAF_FILTER)) {
    fail(
      `${ENTRANCE_FILE}'s nav-stagger step must keep the non-ancestor leaf filter (${NAV_LEAF_FILTER}) so the group boundary cannot compound its translate`,
    )
  }

  // 8. The gate is released by the entrance, not by a visit (re-expressed in v1.2, D-02). Half one:
  //    the leaf carries no visit test at all. Half two: `dataset.entrance` is written `skip` from the
  //    function wired as the timeline's `onComplete` — so the release is a consequence of the entrance
  //    having played, never of a remembered visit.
  for (const needle of ['hasVisited', 'portfolio_visited', 'VISITED_KEY']) {
    if (entrance.includes(needle)) {
      fail(
        `${ENTRANCE_FILE} still carries ${needle} — no visit test may decide the boot (V12-BOOT-01)`,
      )
    }
  }
  const skipWrite = 'dataset.entrance = ENTRANCE_SKIP'
  if (!entrance.includes(skipWrite)) {
    fail(
      `${ENTRANCE_FILE} never writes ${skipWrite} — the entrance must release its own gate when it completes`,
    )
  }
  const releaserName = enclosingFunctionName(entrance, entrance.indexOf(skipWrite))
  if (!releaserName) {
    fail(
      `the gate release does not sit inside a named function — it cannot be located for the onComplete clause`,
    )
  }
  if (!entrance.includes(`onComplete: ${releaserName}`)) {
    fail(
      `${ENTRANCE_FILE}'s gate release ("${releaserName}") is not wired as an onComplete — the curtain would stay ` +
        `paintable after the entrance played`,
    )
  }

  const carrierCount = CARRIER_FILES.reduce(
    (total, file) => total + count(read(file), 'data-nav-item'),
    0,
  )

  // 9. The entrance's target set stays at six even though the header now holds ten anchors (D-13).
  //    Before this clause the carrier total was only logged, so a dock anchor joining the stagger set
  //    would have shipped silently. The dock's six icons are real anchors with their own attribute and
  //    must carry **none** of the stagger marker, and the carrier list must still name six files.
  if (CARRIER_FILES.length !== 6) {
    fail(
      `phase-04-entrance's CARRIER_FILES names ${CARRIER_FILES.length} files, expected exactly 6 — the stagger target set must stay at six (D-13)`,
    )
  }
  for (const file of CARRIER_FILES) {
    if (count(read(file), 'data-nav-item') === 0) {
      fail(
        `${file} is listed as a carrier but names no data-nav-item — the carrier list must describe six shipped carriers (D-13)`,
      )
    }
  }
  const dockSource = stripComments(read(DOCK_FILE))
  const dockLinks = count(dockSource, 'data-dock-link')
  if (dockLinks !== 1) {
    fail(
      `${DOCK_FILE} carries ${dockLinks} data-dock-link site(s), expected exactly one mapped site for the six icons`,
    )
  }
  const dockCarriers = count(dockSource, 'data-nav-item')
  if (dockCarriers !== 0) {
    fail(
      `${DOCK_FILE} carries ${dockCarriers} data-nav-item occurrence(s) — the dock's six anchors must stay outside the entrance's stagger set (D-13)`,
    )
  }

  // 10. The hero's role line rides the 1.3s step, first in document order (v1.3). A scroll-triggered
  //     reveal cannot serve an above-the-fold line (its `top 82%` start has already passed at mount,
  //     so `Reveal` returns before creating a tween), which is why the entrance choreography owns it.
  const hero = stripComments(read(HERO_FILE))
  if (count(hero, 'data-hero-role') !== 1) {
    fail(
      `${HERO_FILE} carries ${count(hero, 'data-hero-role')} data-hero-role marker(s), expected exactly 1 — the role line needs an entrance target`,
    )
  }
  if (!entrance.includes(`const HERO_ROLE_SELECTOR = '[data-hero-role]'`)) {
    fail(
      `${ENTRANCE_FILE} does not declare HERO_ROLE_SELECTOR as '[data-hero-role]' — the role line would have no target in the entrance`,
    )
  }
  const roleGroup = callArgs(entrance, 'document.querySelectorAll(').find((body) =>
    body.includes('HERO_LEAD_SELECTOR'),
  )
  if (!roleGroup || !roleGroup.includes('HERO_ROLE_SELECTOR')) {
    fail(
      `${ENTRANCE_FILE}'s 1.3s target group does not carry HERO_ROLE_SELECTOR — the role line would keep no entrance`,
    )
  }
  if (roleGroup.indexOf('HERO_ROLE_SELECTOR') > roleGroup.indexOf('HERO_LEAD_SELECTOR')) {
    fail(
      `${ENTRANCE_FILE}'s 1.3s target group reads the lead before the role — document order is the stagger order, so the role must enter between the title and the lead`,
    )
  }

  console.log(
    `phase-04-entrance positions ${JSON.stringify(atValues)} carriers ${carrierCount} dockCarriers ${dockCarriers} layer z-85 built-css ${builtCssState} roleGroup ${roleGroup.includes('HERO_ROLE_SELECTOR') ? 'role-first' : 'MISSING'}`,
  )
}
