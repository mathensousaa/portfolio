/**
 * The fallback declaration and the physics-count registry, bound to the approved spec — MOTION-01,
 * MOTION-04 and ROADMAP criterion 3's declaration half.
 *
 * This probe is the durable half of "every fallback path a visitor can be on is a declared case
 * rather than an accident". It reads `docs/mockup-spec.json` at run time and compares the shipped
 * declaration against it; nothing about the spec is transcribed into this file.
 *
 * What it proves, in the order it asserts it:
 *
 *   1. the declared axis set equals the spec's four axes, and the declared system set equals the
 *      spec's eight systems — set equality, so a missing or extra axis or system fails by name;
 *   2. every matrix row is present, carries exactly the four axes, and each cell is **full-text
 *      equal** to the spec's own value for that system and axis — a paraphrase fails rather than
 *      shipping as a silently different promise;
 *   3. the hero non-split fact is a declared marker plus the spec's reason string: the shipped
 *      marker equals the leading token of the spec's hero-row `split` field, and the shipped reason
 *      equals the spec's reason string exactly;
 *   4. no split-primitive variant map carries a hero entry (re-asserted here as well as in the
 *      primitives probe, because this is the declaration surface criterion 3 names);
 *   5. the physics registry, **exercised by execution**: the getter answers the phase's declared
 *      zero before anything registers, the setter accepts a number and the getter reads it back, and
 *      the module-scope count is seeded from the named constant. The count is process-global, so the
 *      probe restores the declared zero after the round trip and leaves no state behind for a later
 *      assertion's subject.
 *
 * The physics registry is the one motion-layer module this probe may require: it is directive-free
 * and imports nothing, so requiring it loads no tween engine, no scroll engine, no React and no
 * stylesheet. Everything else — the fallback declaration included — is read as **text**, never
 * loaded. Every occurrence count below is taken on comment-stripped text, because the declaration
 * module carries doc comments by mandate.
 *
 * ── The declared coupling (IN-03) ──────────────────────────────────────────────────────────
 * That one `require` is a real dependency of this probe's compile: `tsconfig.probe.json`'s
 * `include` names `src/lib/motion/physics-registry.ts` explicitly, so the emitted program covers
 * that file *intentionally* rather than incidentally, and the probe's "never loads the motion
 * layer" property is visible in the compile configuration instead of inferred from the import list.
 * The other six new probes stay text/artifact-only. If a later phase adds an import to that module,
 * the include line is where the probe's scope changes — and this header is where the reason is.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose resolution
 * differs between the two modes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  PHASE_3_PHYSICS_BODY_COUNT,
  getPhysicsBodyCount,
  setPhysicsBodyCount,
} from '@/lib/motion/physics-registry'

const SPEC_FILE = 'docs/mockup-spec.json'
const FALLBACK_FILE = 'src/lib/motion/fallback-matrix.ts'
const PHYSICS_FILE = 'src/lib/motion/physics-registry.ts'
const SPLIT_REVEAL_FILE = 'src/components/motion/split-reveal.tsx'

/** The split types the plugin accepts — a spec `split` phrase's leading token must be one. */
const SPLIT_TYPES: readonly string[] = ['lines', 'words', 'chars']

/**
 * The round-trip value the probe writes and reads back. The spec's own physics rule is "27 bodies
 * max", so the probe registers the pile's eventual size rather than an arbitrary sentinel.
 */
const ROUND_TRIP_COUNT = 27

/** One row of the spec's `fallbackMatrix` — every value is a declared fallback string. */
type SpecFallbackRow = { system: string; [axis: string]: string }

/** One row of the spec's `textSystem.primitives`, in the fields this probe reads. */
type SpecTextRow = { id: string; split?: string; reason?: string }

type Spec = {
  interactionArchitecture: {
    fallbackMatrix: SpecFallbackRow[]
    textSystem: { primitives: SpecTextRow[] }
  }
}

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

/** One key of an object literal, with the raw source of its value. */
type ObjectEntry = { key: string; value: string }

/** The top-level keys of an object literal body, with each key's value span. */
function objectEntries(body: string): ObjectEntry[] {
  const marks: { key: string; keyEnd: number; start: number }[] = []
  let i = 0
  let depth = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch === '/' && body[i + 1] === '*') {
      i = skipBlockComment(body, i)
      continue
    }
    if (ch === '/' && body[i + 1] === '/') {
      i = skipLineComment(body, i)
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === '}' || ch === ']' || ch === ')') {
      depth--
      i++
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      if (depth === 0) {
        const end = skipString(body, i)
        const after = /^\s*:/.exec(body.slice(end))
        if (after) {
          marks.push({ key: body.slice(i + 1, end - 1), keyEnd: end + after[0].length, start: i })
          i = end + after[0].length
          continue
        }
      }
      i = skipString(body, i)
      continue
    }
    if (depth === 0) {
      const match = /^([A-Za-z_$][\w$]*)\s*:/.exec(body.slice(i))
      if (match) {
        marks.push({ key: match[1], keyEnd: i + match[0].length, start: i })
        i += match[0].length
        continue
      }
    }
    i++
  }
  return marks.map((mark, index) => ({
    key: mark.key,
    value: body.slice(mark.keyEnd, index + 1 < marks.length ? marks[index + 1].start : body.length),
  }))
}

/** The body of the object literal that follows `marker` in `text`. */
function objectBodyAfter(text: string, marker: string): string {
  const at = text.indexOf(marker)
  if (at < 0) fail(`the source does not declare ${marker}`)
  const open = text.indexOf('{', at + marker.length)
  if (open < 0) fail(`${marker} is not followed by an object literal`)
  const close = matchingDelimiter(text, open, '{', '}')
  if (close < 0) fail(`${marker}'s object literal is unbalanced`)
  return text.slice(open + 1, close)
}

/** A quoted literal's contents, or the raw text when it is not quoted. */
function unquote(raw: string): string {
  const cleaned = raw.trim().replace(/,$/, '').trim()
  const match = /^['"]([^'"]*)['"]$/.exec(cleaned)
  return match ? match[1] : cleaned
}

/** Splits on commas that sit at the top level of the text. */
function splitTopLevel(text: string): string[] {
  const parts: string[] = []
  let start = 0
  let depth = 0
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i)
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === '}' || ch === ']' || ch === ')') {
      depth--
      i++
      continue
    }
    if (ch === ',' && depth === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
    i++
  }
  parts.push(text.slice(start))
  return parts
}

/** The top-level object-literal bodies inside a text (the matrix's rows). */
function objectBodies(text: string): string[] {
  const bodies: string[] = []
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
      if (close < 0) fail('an object literal in the declaration is unbalanced')
      bodies.push(text.slice(i + 1, close))
      i = close + 1
      continue
    }
    i++
  }
  return bodies
}

/** The array literal assigned to `marker`, as a list of quoted strings. */
function arrayStrings(source: string, marker: string): string[] {
  const at = source.indexOf(marker)
  if (at < 0) fail(`the source does not declare ${marker}`)
  const eq = source.indexOf('=', at)
  if (eq < 0) fail(`${marker} is not assigned`)
  const open = source.indexOf('[', eq)
  if (open < 0) fail(`${marker} is not assigned an array literal`)
  const close = matchingDelimiter(source, open, '[', ']')
  if (close < 0) fail(`${marker}'s array literal is unbalanced`)
  return splitTopLevel(source.slice(open + 1, close))
    .map((part) => unquote(part))
    .filter((value) => value.length > 0)
}

/** The quoted string assigned to `marker`, verbatim. */
function assignedString(source: string, marker: string): string {
  const at = source.indexOf(marker)
  if (at < 0) fail(`the source does not declare ${marker}`)
  const start = source.indexOf("'", at + marker.length)
  if (start < 0) fail(`${marker} is not assigned a quoted string`)
  const end = skipString(source, start)
  return source.slice(start + 1, end - 1)
}

/** The declared matrix, parsed from source text as eight system -> axis -> value rows. */
function matrixRows(source: string): Record<string, string>[] {
  const at = source.indexOf('FALLBACK_MATRIX')
  if (at < 0) fail('the source does not declare FALLBACK_MATRIX')
  const eq = source.indexOf('=', at)
  if (eq < 0) fail('FALLBACK_MATRIX is not assigned')
  const open = source.indexOf('[', eq)
  if (open < 0) fail('FALLBACK_MATRIX is not assigned an array literal')
  const close = matchingDelimiter(source, open, '[', ']')
  if (close < 0) fail("FALLBACK_MATRIX's array literal is unbalanced")

  return objectBodies(source.slice(open + 1, close)).map((body) => {
    const row: Record<string, string> = {}
    for (const entry of objectEntries(body)) row[entry.key] = unquote(entry.value)
    return row
  })
}

/** The phrase's leading token — the text before its first whitespace. */
function leadingToken(phrase: string): string {
  return phrase.trim().split(/\s+/)[0]
}

/** True when a spec `split` phrase names a split type the plugin accepts. */
function isSplitType(phrase: string): boolean {
  return SPLIT_TYPES.includes(leadingToken(phrase))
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

/** Neither split-primitive map may carry a hero entry — criterion 3's declared half. */
function assertNoHeroEntryInSplitMaps(splitSource: string, heroId: string): void {
  const code = stripComments(splitSource)

  for (const entry of objectEntries(objectBodyAfter(code, 'SPEC_ID_BY_VARIANT ='))) {
    const value = unquote(entry.value)
    if (entry.key.includes('hero') || value.includes('hero') || value === heroId) {
      fail(`SPEC_ID_BY_VARIANT carries a hero entry: ${entry.key} -> ${value}`)
    }
  }

  for (const entry of objectEntries(objectBodyAfter(code, 'SPLIT_CONFIG_BY_VARIANT ='))) {
    if (entry.key.includes('hero')) {
      fail(`SPLIT_CONFIG_BY_VARIANT carries a hero entry: ${entry.key}`)
    }
  }
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_FILE)) as Spec
  const specRows = spec.interactionArchitecture.fallbackMatrix
  const textRows = spec.interactionArchitecture.textSystem.primitives

  const source = stripComments(read(FALLBACK_FILE))

  // 1. The declared axis set and system set, against the spec's own rows.
  const specAxes = [
    ...new Set(specRows.flatMap((row) => Object.keys(row).filter((key) => key !== 'system'))),
  ]
  const specSystems = specRows.map((row) => row.system)

  const shippedAxes = arrayStrings(source, 'FALLBACK_AXES')
  assertSetEquals('the declared fallback axis set vs the spec matrix axes', shippedAxes, specAxes)

  const shippedSystems = arrayStrings(source, 'FALLBACK_SYSTEMS')
  assertSetEquals(
    'the declared fallback system set vs the spec matrix systems',
    shippedSystems,
    specSystems,
  )

  // 2. The matrix rows, cell by cell, full text.
  const rows = matrixRows(source)
  assertSetEquals(
    'the declared matrix system set vs the spec matrix systems',
    rows.map((row) => row.system),
    specSystems,
  )

  for (const specRow of specRows) {
    const shipped = rows.find((row) => row.system === specRow.system)
    if (!shipped) fail(`the matrix declares no row for the spec system "${specRow.system}"`)

    const keys = Object.keys(shipped).filter((key) => key !== 'system')
    assertSetEquals(`${specRow.system}: the row's axis key set`, keys, specAxes)

    for (const axis of specAxes) {
      const expected = specRow[axis]
      if (typeof expected !== 'string' || expected.trim().length === 0) {
        fail(`the spec declares no value for ${specRow.system}.${axis}`)
      }
      if (shipped[axis] !== expected) {
        fail(
          `${specRow.system}.${axis}: expected the spec's "${expected}", measured ${JSON.stringify(shipped[axis] ?? null)}`,
        )
      }
    }
  }

  // 3. The hero non-split declaration — a marker plus the spec's reason string.
  const heroRow = textRows.find((row) => typeof row.split === 'string' && !isSplitType(row.split))
  if (!heroRow || typeof heroRow.split !== 'string' || typeof heroRow.reason !== 'string') {
    fail('the spec carries no row whose `split` is the non-split marker with a reason string')
  }

  const marker = assignedString(source, 'HERO_DISPLAY_SPLIT =')
  const reason = assignedString(source, 'HERO_DISPLAY_SPLIT_REASON =')

  if (marker !== leadingToken(heroRow.split)) {
    fail(
      `HERO_DISPLAY_SPLIT: expected the leading token of the spec's "${heroRow.split}" ("${leadingToken(heroRow.split)}"), measured ${JSON.stringify(marker)}`,
    )
  }
  if (reason !== heroRow.reason) {
    fail(
      `HERO_DISPLAY_SPLIT_REASON: expected the spec's reason string verbatim, measured ${JSON.stringify(reason)}`,
    )
  }

  // 4. No hero entry in either split-primitive map.
  assertNoHeroEntryInSplitMaps(read(SPLIT_REVEAL_FILE), heroRow.id)

  // 5. The physics registry, exercised by execution (see the header for why this is safe).
  const registrySource = stripComments(read(PHYSICS_FILE))
  if (!registrySource.includes('= PHASE_3_PHYSICS_BODY_COUNT')) {
    fail('the module-scope physics count is not seeded from the declared constant')
  }
  if (PHASE_3_PHYSICS_BODY_COUNT !== 0) {
    fail(`the phase's declared physics body count must be 0, measured ${PHASE_3_PHYSICS_BODY_COUNT}`)
  }
  const before = getPhysicsBodyCount()
  if (before !== PHASE_3_PHYSICS_BODY_COUNT) {
    fail(`the getter must answer the declared zero before anything registers, measured ${before}`)
  }
  setPhysicsBodyCount(ROUND_TRIP_COUNT)
  const roundTrip = getPhysicsBodyCount()
  if (roundTrip !== ROUND_TRIP_COUNT) {
    fail(`the setter must round-trip a number: set ${ROUND_TRIP_COUNT}, measured ${roundTrip}`)
  }
  setPhysicsBodyCount(PHASE_3_PHYSICS_BODY_COUNT)
  const restored = getPhysicsBodyCount()
  if (restored !== PHASE_3_PHYSICS_BODY_COUNT) {
    fail(`the probe must restore the declared zero after the round trip, measured ${restored}`)
  }

  console.log(
    `phase-03-fallback axes ${JSON.stringify(shippedAxes)} systems ${JSON.stringify(shippedSystems)} rows ${rows.length}`,
  )
  console.log(
    `phase-03-fallback hero marker ${JSON.stringify(marker)} reason ${JSON.stringify(reason)}`,
  )
  console.log(
    `phase-03-fallback physics ${JSON.stringify({ declared: PHASE_3_PHYSICS_BODY_COUNT, before, roundTrip, restored })}`,
  )
}
