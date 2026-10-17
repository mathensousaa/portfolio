/**
 * The flashlight leaf's committed evidence — MOTION-03 / HERO-01, HERO-02, HERO-03.
 *
 * Ten clauses, each an assertion the phase's own architecture depends on:
 *
 *   1. the section-local constants module declares exactly the geometry the approved spec's
 *      `animations` rows state — the idle mid/core radii, the pointer mid/core radii and the two
 *      mask opaque stops — with every expectation read out of `docs/mockup-spec.json` at run time
 *      and resolved through `find(a => a.id === '<row id>')`. The spec's `animations` collection is
 *      an **array of rows keyed by `id`**, so a dotted lookup (`spec.animations['hero.flashlight.idle']`)
 *      is `undefined` and would make this probe RED on correct code; `find` is the only correct read.
 *   2. the mask writer reads the shared box's own `getBoundingClientRect()` and subtracts that
 *      origin, so the light is positioned from the box rather than from the viewport (C1).
 *   3. **no tween config anywhere carries a mask key.** `maskImage`, `webkitMaskImage` and
 *      `backgroundImage` are absent from every `gsap.to` / `from` / `fromTo` / `set` / `timeline`
 *      config object literal in the tree, which is what keeps `phase-03-props`'s allowlist closed.
 *   4. the leaf subscribes to the phase's single shared ticker exactly once and tears the
 *      subscription down exactly once — an unpaired entry survives a Strict Mode double-invoke.
 *   5. `requestAnimationFrame(` appears zero times across all of `src/`, re-asserted here so this
 *      file cannot regress the tree-wide clause the spec's "via rAF" wording tempts an implementer
 *      to break.
 *
 * The five clauses this plan appends pin the pointer/breath/drift surface and the cursor overlay:
 *
 *   6. the glow, ring and flashlight timing tokens are the spec's own values, and the two 4s facts
 *      are **two distinct tokens** — `idleStillnessGateMs` is the ROADMAP's "after 4s of stillness"
 *      and `breathDurationMs` is the spec's `hero.flashlight.idle.params.breathDuration` (A1). The
 *      two are read from two different sources at run time, so neither can silently move the other.
 *      The ring's low-end `RING_FPS_*` tokens are read from the spec's
 *      `fallbackMatrix[cursorSystem].lowEnd` cell at run time, like every other spec-derived number,
 *      so a spec change to that cell cannot leave the probe green.
 *   7. the pointer listener is a symmetric pair — one `addEventListener('pointermove'` with one
 *      `removeEventListener('pointermove'` — and the leaf opens exactly one `matchMedia`, with the
 *      reduced-motion value coming from `usePrefersReducedMotion(` (T-4-09, D-15).
 *   8. the coarse-pointer drift is a looping two-axis tween with `repeat`/`yoyo` (or `keyframes`),
 *      and `MotionPathPlugin` — D-08's superseded plugin — is registered **nowhere** under `src/`.
 *   9. the overlay leaf carries `pointer-events-none` and `aria-hidden`, reads `POINTER_QUERY` and
 *      both `RING_FPS_*` tokens, and subscribes to the shared ticker with a paired removal.
 *  10. the app-root layout mounts the overlay exactly once and stays a Server Component.
 *  11. the breath's teardown restores the layers' rest state (`breath.revert()`, never a bare
 *      `kill()`, which leaves a residual `scale`/`opacity` — read H measured `0.9718`), and the
 *      stillness gate can fire from the `idle` state too, so the setup-time arm is live rather than
 *      dead code (HERO-02, read H).
 *  12. the three-layer stack itself exists: `hero.tsx` carries exactly one node per `data-hero-layer`
 *      name (`base` / `mid` / `core`) and exactly one `<h1>`, so the accessible heading is the base
 *      layer and the two decorative copies are `aria-hidden` spans (HERO-01, QUALITY-04). Every
 *      other clause here asserts a *value* the stack reads; this one asserts the stack.
 *
 * It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10):
 * the motion layer carries `'use client'` and imports React and GSAP, so requiring it fails under
 * the CommonJS probe program. It runs under `--conditions=react-server` for consistency with the
 * majority of the suite; the condition is inert here because no module it resolves differs between
 * the two resolution modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The section-local constants module — read as text, never loaded. */
const CONSTANTS_FILE = 'src/components/sections/hero-constants.ts'
/** The client leaf this probe asserts on. */
const LEAF_FILE = 'src/components/sections/hero-flashlight.tsx'
/** The cursor overlay leaf this plan adds (HERO-03). */
const OVERLAY_FILE = 'src/components/sections/hero-pointer-overlay.tsx'
/** The app-root layout the overlay is mounted from. */
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
/** The hero Server Component that renders the three-layer stack this file's values feed (HERO-01). */
const HERO_FILE = 'src/components/sections/hero.tsx'
/** The roadmap, read as data for the stillness gate's own 4s fact (A1) — never transcribed. */
const ROADMAP_FILE = '.planning/ROADMAP.md'
/** The source tree the negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The frame source banned repo-wide. */
const FRAME_SOURCE = 'requestAnimationFrame('

/** The mask keys a tween config must never carry. */
const MASK_KEYS: readonly string[] = ['maskImage', 'webkitMaskImage', 'backgroundImage']

/**
 * The plugin D-08 superseded. It is registered nowhere and imported nowhere under `src/`: its
 * minified artifact is 9690 B gzipped against the motion budget's headroom, and `phase-03-raf.ts`
 * asserts the provider's registered plugin set is exactly `{ScrollTrigger, SplitText}` by set
 * equality. This clause is the second, independent guard, so registering it turns two probes RED.
 */
const SUPERSEDED_PLUGIN = 'MotionPathPlugin'

/** The plugin module specifiers the provider already registers (phase-03-raf's two-name set). */
const REGISTERED_PLUGIN_MODULES: readonly string[] = ['gsap/ScrollTrigger', 'gsap/SplitText']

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

/** Every `{ ... }` body at brace depth zero of a text, with the offset it starts at. */
function topLevelObjectBodies(text: string): string[] {
  const bodies: string[] = []
  let depth = 0
  let i = 0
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
    if (ch === '{') {
      const close = matchingDelimiter(text, i, '{', '}')
      if (close < 0) break
      if (depth === 0) bodies.push(text.slice(i + 1, close))
      i = close + 1
      continue
    }
    if (ch === '[' || ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === ']' || ch === ')') {
      depth--
      i++
      continue
    }
    i++
  }
  return bodies
}

/** Every top-level key name declared by an object-literal body, at any nesting depth. */
function objectKeys(body: string): string[] {
  const keys: string[] = []
  const mark = /(?:^|[,{])\s*([A-Za-z_$][\w$]*)\s*:/g
  let match: RegExpExecArray | null
  while ((match = mark.exec(body)) !== null) keys.push(match[1])
  for (const nested of topLevelObjectBodies(body)) keys.push(...objectKeys(nested))
  return keys
}

/** Every key declared by any tween-config object literal in a source text. */
function tweenConfigKeys(source: string): string[] {
  const keys: string[] = []
  const heads: number[] = []

  const gsapCall = /\bgsap\s*\.\s*(?:to|from|fromTo|set|timeline)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = gsapCall.exec(source)) !== null) heads.push(match.index + match[0].length - 1)

  const timelineVars: string[] = []
  const binding = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*gsap\s*\.\s*timeline\s*\(/g
  while ((match = binding.exec(source)) !== null) timelineVars.push(match[1])
  for (const name of timelineVars) {
    const methodCall = new RegExp(`\\b${name}\\s*\\.\\s*(?:to|from|fromTo)\\s*\\(`, 'g')
    while ((match = methodCall.exec(source)) !== null) heads.push(match.index + match[0].length - 1)
  }

  for (const openParen of heads) {
    const close = matchingDelimiter(source, openParen, '(', ')')
    if (close < 0) continue
    const args = source.slice(openParen + 1, close)
    for (const body of topLevelObjectBodies(args)) keys.push(...objectKeys(body))
  }

  return keys
}

/** Every `gsap/…` module specifier a source text imports — the leaf's own plugin imports. */
function gsapPluginModules(source: string): string[] {
  const out: string[] = []
  const pattern = /\bfrom\s+'([^']+)'|\bimport\s+'([^']+)'/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) {
    const specifier = match[1] ?? match[2]
    if (specifier.startsWith('gsap/')) out.push(specifier)
  }
  return out
}

/**
 * The coarse-pointer drift tween: the first `gsap.to` / `from` / `fromTo` call whose argument text
 * carries `xPercent` or `keyframes`, with its config keys and its raw argument text. Returns null
 * when no such call exists — which is the failure the drift clause reports.
 */
function driftTween(source: string): { keys: string[]; args: string } | null {
  const head = /\bgsap\s*\.\s*(?:to|from|fromTo)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = head.exec(source)) !== null) {
    const openParen = match.index + match[0].length - 1
    const close = matchingDelimiter(source, openParen, '(', ')')
    if (close < 0) continue
    const args = source.slice(openParen + 1, close)
    if (!args.includes('xPercent') && !args.includes('keyframes')) continue
    const keys: string[] = []
    for (const body of topLevelObjectBodies(args)) keys.push(...objectKeys(body))
    return { keys, args }
  }
  return null
}

/** Every `.ts`/`.tsx` file under `src/`, with forward-slash paths, in a stable sorted order. */
function sourceFiles(): string[] {
  const walk = (dir: string): string[] => {
    if (!existsSync(dir)) return []
    const out: string[] = []
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) out.push(...walk(full))
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
    }
    return out
  }
  return walk(SRC_DIR).sort()
}

/** The spec's `animations` rows, read as data. */
function readAnimations(): { id: string; description?: string; params?: Record<string, string> }[] {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    animations: { id: string; description?: string; params?: Record<string, string> }[]
  }
  if (!Array.isArray(parsed.animations)) {
    fail(`the spec's animations collection is not an array of rows — the probe resolves rows by id`)
  }
  return parsed.animations
}

/** One animation row by its `id`, never a dotted lookup. */
function animationById(
  animations: { id: string; description?: string; params?: Record<string, string> }[],
  id: string,
): Record<string, string> {
  const row = animations.find((animation) => animation.id === id)
  if (!row) fail(`the spec carries no animations row with id "${id}"`)
  if (!row.params) fail(`the spec's "${id}" row carries no params block`)
  return row.params
}

/**
 * One row's own `description` — the field the spec keeps prose figures in. The glow's `offset` is
 * stated there ("tracking the cursor, offset -260px") and not in `params`, so a params-only read
 * would make this clause RED on the correct implementation.
 */
function animationDescription(
  animations: { id: string; description?: string; params?: Record<string, string> }[],
  id: string,
): string {
  const row = animations.find((animation) => animation.id === id)
  if (!row) fail(`the spec carries no animations row with id "${id}"`)
  if (typeof row.description !== 'string') fail(`the spec's "${id}" row carries no description`)
  return row.description
}

/**
 * One row of the spec's `fallbackMatrix`, resolved by its `system` key (the collection is an array
 * of rows keyed by `system`, never an object). Read as data at run time so a change to a low-end
 * cell cannot leave the probe green.
 */
function fallbackRow(system: string): Record<string, string> {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { fallbackMatrix: { system: string }[] }
  }
  const rows = parsed.interactionArchitecture?.fallbackMatrix
  if (!Array.isArray(rows)) {
    fail(`the spec's fallbackMatrix is not an array of rows keyed by "system"`)
  }
  const row = rows.find((candidate) => candidate.system === system)
  if (!row) fail(`the spec's fallbackMatrix carries no row for "${system}"`)
  return row as Record<string, string>
}

/** The single capture of a pattern against a spec string, or a named failure. */
function capture(source: string | undefined, pattern: RegExp, label: string): string {
  if (typeof source !== 'string') fail(`the spec's ${label} is not a string`)
  const match = pattern.exec(source)
  if (!match) fail(`could not read ${label} out of the spec's own string "${source}"`)
  return match[1]
}

export async function run(): Promise<void> {
  const animations = readAnimations()
  const idle = animationById(animations, 'hero.flashlight.idle')
  const pointer = animationById(animations, 'hero.flashlight.pointer')

  const idleMid = capture(idle.midRadius, /(\d+)px/, 'hero.flashlight.idle.params.midRadius')
  const idleCore = capture(idle.coreRadius, /(\d+)px/, 'hero.flashlight.idle.params.coreRadius')
  const pointerMid = capture(pointer.midMask, /circle\s+(\d+)px/, 'hero.flashlight.pointer.params.midMask')
  const pointerCore = capture(
    pointer.coreMask,
    /circle\s+(\d+)px/,
    'hero.flashlight.pointer.params.coreMask',
  )
  const midStop = capture(
    pointer.midMask,
    /#000\s+0%,\s*#000\s+(\d+)%/,
    'hero.flashlight.pointer.params.midMask opaque stop',
  )
  const coreStop = capture(
    pointer.coreMask,
    /#000\s+(\d+)%/,
    'hero.flashlight.pointer.params.coreMask opaque stop',
  )

  // 1. The constants module declares exactly the spec's geometry.
  const constants = read(CONSTANTS_FILE)
  const declared: { label: string; needle: string }[] = [
    { label: 'the idle mid radius', needle: `idleMidRadiusPx: ${idleMid}` },
    { label: 'the idle core radius', needle: `idleCoreRadiusPx: ${idleCore}` },
    { label: 'the pointer mid radius', needle: `pointerMidRadiusPx: ${pointerMid}` },
    { label: 'the pointer core radius', needle: `pointerCoreRadiusPx: ${pointerCore}` },
    { label: 'the mid mask opaque stop', needle: `midMaskOpaqueStopPercent: ${midStop}` },
    { label: 'the core mask opaque stop', needle: `coreMaskOpaqueStopPercent: ${coreStop}` },
  ]
  const missing = declared.filter((entry) => !constants.includes(entry.needle))
  if (missing.length > 0) {
    fail(
      `${CONSTANTS_FILE} does not declare the spec's flashlight geometry: ${missing
        .map((entry) => `${entry.label} (expected "${entry.needle}")`)
        .join(', ')}`,
    )
  }

  // 2. The mask writer reads the shared box's own rect and subtracts that origin.
  const leaf = stripComments(read(LEAF_FILE))
  if (count(leaf, 'getBoundingClientRect()') < 1) {
    fail(`${LEAF_FILE} never reads getBoundingClientRect() — the mask origin must come from the box`)
  }
  for (const needle of ['- rect.left', '- rect.top']) {
    if (!leaf.includes(needle)) {
      fail(
        `${LEAF_FILE} does not subtract the box's origin ("${needle}" absent) — the mask would be viewport-relative`,
      )
    }
  }
  for (const needle of ['.style.maskImage', '.style.webkitMaskImage']) {
    if (!leaf.includes(needle)) {
      fail(`${LEAF_FILE} does not write the mask as a raw style write ("${needle}" absent)`)
    }
  }

  // 3. No tween config anywhere carries a mask key.
  const offenders: string[] = []
  for (const file of sourceFiles()) {
    const keys = tweenConfigKeys(stripComments(read(file)))
    const bad = [...new Set(keys.filter((key) => MASK_KEYS.includes(key)))]
    if (bad.length > 0) offenders.push(`${file} (${bad.join(', ')})`)
  }
  if (offenders.length > 0) {
    fail(
      `a tween config carries a mask key — write the mask straight to the element's style instead: ${offenders.join('; ')}`,
    )
  }

  // 4. The ticker subscription is a paired add/remove.
  if (count(leaf, 'gsap.ticker.add(') !== 1) {
    fail(
      `${LEAF_FILE} must subscribe to the shared ticker exactly once, measured ${count(leaf, 'gsap.ticker.add(')}`,
    )
  }
  if (count(leaf, 'gsap.ticker.remove(') !== 1) {
    fail(
      `${LEAF_FILE} must tear the ticker subscription down exactly once, measured ${count(leaf, 'gsap.ticker.remove(')}`,
    )
  }

  // 5. The tree-wide frame-source clause, re-asserted so this file cannot regress it.
  const frameOffenders = sourceFiles()
    .map((file) => ({ file, count: count(stripComments(read(file)), FRAME_SOURCE) }))
    .filter((hit) => hit.count > 0)
  if (frameOffenders.length > 0) {
    fail(
      `a hand-rolled frame source appears under src/ — the phase's single gsap.ticker is the loop: ${frameOffenders
        .map((hit) => `${hit.file}:${hit.count}`)
        .join(', ')}`,
    )
  }

  // 6. The glow, ring and flashlight timing tokens are the spec's own values, and the two 4s facts
  // are two distinct tokens read from two distinct sources (A1).
  const glow = animationById(animations, 'hero.glowCursor')
  const ring = animationById(animations, 'hero.cursorRing')

  const glowSize = capture(glow.size, /(\d+)px/, 'hero.glowCursor.params.size')
  const glowAlpha = capture(glow.background, /tertiary\/([\d.]+)/, 'hero.glowCursor.params.background alpha')
  const glowStop = capture(glow.background, /transparent\s+(\d+)%/, 'hero.glowCursor.params.background stop')
  const glowOffset = capture(
    animationDescription(animations, 'hero.glowCursor'),
    /offset\s+(-?\d+)px/,
    'hero.glowCursor.description offset',
  )
  const ringSize = capture(ring.size, /(\d+)px/, 'hero.cursorRing.params.size')
  const ringBorder = capture(ring.border, /([\d.]+)px/, 'hero.cursorRing.params.border')
  const ringOffset = capture(ring.offset, /(-?\d+)px/, 'hero.cursorRing.params.offset')
  // The breath's own 4s fact: the spec's `hero.flashlight.idle.params.breathDuration`.
  const breathSeconds = capture(idle.breathDuration, /([\d.]+)s/, 'hero.flashlight.idle.params.breathDuration')
  // The stillness gate's own 4s fact: the ROADMAP's "after 4s of stillness" — a different source.
  const gateSeconds = capture(read(ROADMAP_FILE), /after (\d+)s of stillness/, 'the ROADMAP stillness gate')

  const surfaceTokens: { label: string; needle: string }[] = [
    { label: 'the glow size', needle: `sizePx: ${glowSize}` },
    { label: 'the glow alpha', needle: `alpha: ${glowAlpha}` },
    { label: 'the glow offset', needle: `offsetPx: ${glowOffset}` },
    { label: 'the glow stop', needle: `stopPercent: ${glowStop}` },
    { label: 'the ring size', needle: `sizePx: ${ringSize}` },
    { label: 'the ring border', needle: `borderPx: ${ringBorder}` },
    { label: 'the ring offset', needle: `offsetPx: ${ringOffset}` },
    { label: 'the breath duration', needle: `breathDurationMs: ${Number(breathSeconds) * 1000}` },
    { label: 'the stillness gate', needle: `idleStillnessGateMs: ${Number(gateSeconds) * 1000}` },
  ]
  const surfaceMissing = surfaceTokens.filter((entry) => !constants.includes(entry.needle))
  if (surfaceMissing.length > 0) {
    fail(
      `${CONSTANTS_FILE} does not declare the spec's cursor and stillness tokens: ${surfaceMissing
        .map((entry) => `${entry.label} (expected "${entry.needle}")`)
        .join(', ')}`,
    )
  }
  // The two 4s facts must be two *distinct* tokens, each declared exactly once. The earlier
  // `&&`-guarded form could never fail — the `surfaceTokens` block above already guarantees
  // `breathDurationMs:` is present, so the conjunction short-circuited on every passing run. This
  // asserts a property that can actually go RED: a token removed, renamed or duplicated.
  for (const token of ['idleStillnessGateMs:', 'breathDurationMs:']) {
    if (count(constants, token) !== 1) {
      fail(
        `${CONSTANTS_FILE} must declare ${token} exactly once — the stillness gate and the breath cycle are two distinct tokens (A1)`,
      )
    }
  }

  // The ring's low-end gate tokens are read from the spec's own low-end cell rather than
  // transcribed: `fallbackMatrix[cursorSystem].lowEnd` reads "never mounts if frames < 50fps for 1s".
  // Every other spec-derived number in this phase is parsed at run time; this closes the last one, so
  // a change to the spec cell can no longer leave the probe green.
  const cursorLowEnd = fallbackRow('cursorSystem').lowEnd
  const fpsFloor = capture(cursorLowEnd, /(\d+)fps/, 'fallbackMatrix.cursorSystem.lowEnd fps floor')
  const fpsSampleSeconds = capture(
    cursorLowEnd,
    /for (\d+)s/,
    'fallbackMatrix.cursorSystem.lowEnd sample window',
  )
  const ringGateTokens: { label: string; needle: string }[] = [
    { label: 'the ring fps floor', needle: `RING_FPS_FLOOR = ${fpsFloor}` },
    {
      label: 'the ring fps sample window',
      needle: `RING_FPS_SAMPLE_MS = ${Number(fpsSampleSeconds) * 1000}`,
    },
  ]
  const ringGateMissing = ringGateTokens.filter((entry) => !constants.includes(entry.needle))
  if (ringGateMissing.length > 0) {
    fail(
      `${CONSTANTS_FILE} does not declare the spec's low-end ring gate: ${ringGateMissing
        .map((entry) => `${entry.label} (expected "${entry.needle}")`)
        .join(', ')}`,
    )
  }

  // 7. The pointer listener is a symmetric pair, and the reduced-motion value comes from the one
  // provider-owned reader rather than from a second `matchMedia`.
  for (const [needle, expected] of [
    ["addEventListener('pointermove'", 1],
    ["removeEventListener('pointermove'", 1],
    ['usePrefersReducedMotion(', 1],
    ['matchMedia(', 1],
    [SUPERSEDED_PLUGIN, 0],
  ] as const) {
    const measured = count(leaf, needle)
    if (measured !== expected) {
      fail(
        `${LEAF_FILE} must carry "${needle}" exactly ${expected} time(s) — measured ${measured} (T-4-09: every subscription is paired with its removal; D-15: the pointer gate is the leaf's only matchMedia)`,
      )
    }
  }

  // 8. The coarse-pointer drift loops without a plugin, and D-08's plugin is registered nowhere.
  const drift = driftTween(leaf)
  if (!drift) {
    fail(
      `${LEAF_FILE} carries no two-axis drift tween — the coarse-pointer branch must loop over "xPercent"/"keyframes" (hero.flashlight.touch)`,
    )
  }
  const driftLoops = drift.keys.includes('repeat') && drift.keys.includes('yoyo')
  const driftKeyframes = drift.keys.includes('keyframes') || drift.args.includes('keyframes')
  if (!driftLoops && !driftKeyframes) {
    fail(
      `the drift tween must loop with "repeat" + "yoyo" or a "keyframes" array — measured keys ${JSON.stringify(drift.keys)}`,
    )
  }
  const pluginOffenders = gsapPluginModules(leaf).filter(
    (specifier) => !REGISTERED_PLUGIN_MODULES.includes(specifier),
  )
  if (pluginOffenders.length > 0 || leaf.includes('gsap.registerPlugin(')) {
    fail(
      `${LEAF_FILE} imports a plugin of its own — the phase registers exactly {ScrollTrigger, SplitText} in the provider: ${pluginOffenders.join(', ') || 'gsap.registerPlugin('}`,
    )
  }
  const pluginRegistered = sourceFiles()
    .map((file) => ({ file, count: count(stripComments(read(file)), SUPERSEDED_PLUGIN) }))
    .filter((hit) => hit.count > 0)
  if (pluginRegistered.length > 0) {
    fail(
      `D-08 is superseded — ${SUPERSEDED_PLUGIN} must be registered nowhere and imported nowhere under src/: ${pluginRegistered
        .map((hit) => `${hit.file}:${hit.count}`)
        .join(', ')}`,
    )
  }

  // 9. The overlay leaf: a decorative root, the pointer gate, the frame gate, and a paired ticker
  // subscription that starts no frame source of its own.
  const overlay = stripComments(read(OVERLAY_FILE))
  for (const needle of [
    'pointer-events-none',
    'aria-hidden',
    'POINTER_QUERY',
    'RING_FPS_FLOOR',
    'RING_FPS_SAMPLE_MS',
    'usePrefersReducedMotion(',
    'HERO_GLOW',
    'HERO_RING',
  ]) {
    if (!overlay.includes(needle)) {
      fail(`${OVERLAY_FILE} does not carry "${needle}" — the overlay's gate or its geometry is missing`)
    }
  }
  if (count(overlay, 'gsap.ticker.add(') !== 1 || count(overlay, 'gsap.ticker.remove(') !== 1) {
    fail(
      `${OVERLAY_FILE} must subscribe to the shared ticker exactly once with one paired removal — measured ${count(overlay, 'gsap.ticker.add(')} add / ${count(overlay, 'gsap.ticker.remove(')} remove`,
    )
  }
  if (count(overlay, FRAME_SOURCE) !== 0) {
    fail(`${OVERLAY_FILE} starts a frame source of its own — the sample and the writes ride the shared ticker`)
  }

  // 10. The overlay is mounted once from the app root, which stays a Server Component.
  const layout = stripComments(read(LAYOUT_FILE))
  if (count(layout, '<HeroPointerOverlay') !== 1) {
    fail(
      `${LAYOUT_FILE} must mount <HeroPointerOverlay exactly once, measured ${count(layout, '<HeroPointerOverlay')}`,
    )
  }
  if (count(layout, '<MotionProvider') !== 1) {
    fail(
      `${LAYOUT_FILE} must still mount <MotionProvider exactly once, measured ${count(layout, '<MotionProvider')}`,
    )
  }
  if (layout.includes('use client')) {
    fail(`${LAYOUT_FILE} gained a client directive — the app root must stay a Server Component`)
  }

  // 11. The breath's teardown restores the layers' rest state. A bare `breath.kill()` removes the
  //     tween from the ticker but leaves every target wherever the playhead stood —
  //     04-RENDERED-EVIDENCE.md's read H measured the residue verbatim (`opacity 0.9718` after a
  //     pointer move during a breath), neither the breath's 0.85 start nor its 1 rest. The teardown
  //     must revert the tween instead (CR-01).
  if (!leaf.includes('breath.revert()')) {
    fail(
      `${LEAF_FILE}'s breath teardown must call breath.revert() — a bare kill() leaves the mid/core layers at a residual scale/opacity forever (read H measured opacity 0.9718)`,
    )
  }
  if (leaf.includes('breath.kill()')) {
    fail(
      `${LEAF_FILE}'s breath teardown is a bare kill() — it leaves the mid/core layers at a residual scale/opacity forever (read H measured opacity 0.9718)`,
    )
  }
  // The stillness gate must be able to fire from `idle` too: the timer is armed at setup
  // (`applyPointerQuery`'s fine-pointer branch), where the state is still `idle`, so a gate that
  // refuses to act from `idle` would be dead code — and a visitor who never moves the pointer would
  // never see the breath after the 4s gate (HERO-02, criterion 2; read H exercised only the
  // post-move path, so the gap is invisible to it).
  if (leaf.includes("state !== 'tracking'")) {
    fail(
      `${LEAF_FILE}'s stillness gate refuses to act from the idle state — the setup-time arm would be dead code and a motionless visitor would never see the breath after the 4s gate (HERO-02)`,
    )
  }

  // 12. The three-layer stack itself (HERO-01). Every other clause in this file asserts a *value* the
  //     stack reads — the radii, the mask origin, the ticker pair. Nothing asserted that the stack
  //     exists: the base `<h1>` carrying the accessible text and the two absolutely-stacked
  //     decorative copies. HERO-01's own wording counts three layers, and QUALITY-04 requires one
  //     real heading, so exactly one node per layer name and exactly one `<h1>` is the property.
  //     (The rendered read M2 observes the three nodes; this is the structural half it cannot fail.)
  const hero = stripComments(read(HERO_FILE))
  const heroLayerNames: readonly string[] = ['base', 'mid', 'core']
  const heroLayerCounts = heroLayerNames.map((layer) => count(hero, `data-hero-layer="${layer}"`))
  const heroLayerTotal = heroLayerCounts.reduce((total, n) => total + n, 0)
  heroLayerNames.forEach((layer, index) => {
    if (heroLayerCounts[index] !== 1) {
      fail(
        `${HERO_FILE} must carry exactly one data-hero-layer="${layer}" node, measured ${heroLayerCounts[index]} — the three-layer stack is HERO-01's surface`,
      )
    }
  })
  if (count(hero, '<h1') !== 1) {
    fail(
      `${HERO_FILE} must carry exactly one <h1> — the accessible heading is the base layer and the two decorative copies are aria-hidden spans, measured ${count(hero, '<h1')}`,
    )
  }

  console.log(
    `phase-04-hero constants ${JSON.stringify({
      idleMid: Number(idleMid),
      idleCore: Number(idleCore),
      pointerMid: Number(pointerMid),
      pointerCore: Number(pointerCore),
      midStop: Number(midStop),
      coreStop: Number(coreStop),
    })} tickerPairs 1/1 maskKeyOffenders ${offenders.length} frameSources ${frameOffenders.length} heroLayers ${heroLayerTotal}`,
  )
  console.log(
    `phase-04-hero surface glow ${JSON.stringify({
      sizePx: Number(glowSize),
      alpha: Number(glowAlpha),
      stopPercent: Number(glowStop),
      offsetPx: Number(glowOffset),
    })} ring ${JSON.stringify({
      sizePx: Number(ringSize),
      borderPx: Number(ringBorder),
      offsetPx: Number(ringOffset),
    })} stillnessGateMs ${Number(gateSeconds) * 1000} breathMs ${Number(breathSeconds) * 1000} driftLoop ${JSON.stringify(
      drift?.keys.filter((key) => ['repeat', 'yoyo', 'keyframes'].includes(key)) ?? [],
    )} pointerPair ${count(leaf, "addEventListener('pointermove'")}/${count(
      leaf,
      "removeEventListener('pointermove'",
    )} supersededPlugin ${pluginRegistered.length} overlay ${JSON.stringify({
      pointerEvents: count(overlay, 'pointer-events-none'),
      tickerPairs: count(overlay, 'gsap.ticker.add('),
    })} layoutMounts ${count(layout, '<HeroPointerOverlay')}`,
  )
}
