/**
 * The flashlight leaf's committed evidence — MOTION-03 / HERO-01, the mask-writer half.
 *
 * Five clauses, each an assertion the phase's own architecture depends on:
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
/** The source tree the negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The frame source banned repo-wide. */
const FRAME_SOURCE = 'requestAnimationFrame('

/** The mask keys a tween config must never carry. */
const MASK_KEYS: readonly string[] = ['maskImage', 'webkitMaskImage', 'backgroundImage']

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
function readAnimations(): { id: string; params?: Record<string, string> }[] {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    animations: { id: string; params?: Record<string, string> }[]
  }
  if (!Array.isArray(parsed.animations)) {
    fail(`the spec's animations collection is not an array of rows — the probe resolves rows by id`)
  }
  return parsed.animations
}

/** One animation row by its `id`, never a dotted lookup. */
function animationById(
  animations: { id: string; params?: Record<string, string> }[],
  id: string,
): Record<string, string> {
  const row = animations.find((animation) => animation.id === id)
  if (!row) fail(`the spec carries no animations row with id "${id}"`)
  if (!row.params) fail(`the spec's "${id}" row carries no params block`)
  return row.params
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

  console.log(
    `phase-04-hero constants ${JSON.stringify({
      idleMid: Number(idleMid),
      idleCore: Number(idleCore),
      pointerMid: Number(pointerMid),
      pointerCore: Number(pointerCore),
      midStop: Number(midStop),
      coreStop: Number(coreStop),
    })} tickerPairs 1/1 maskKeyOffenders ${offenders.length} frameSources ${frameOffenders.length}`,
  )
}
