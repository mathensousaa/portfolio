/**
 * The reveal primitives, bound to the approved spec — MOTION-04, criterion 3.
 *
 * This probe is the durable half of "the primitives implement the spec's text system". It reads
 * `docs/mockup-spec.json` at run time and compares the shipped union, the shipped id map and the
 * shipped split config against it; nothing about the spec is transcribed into this file. It reads
 * both primitives (and the demo surface) as **text** and never loads the motion layer (Pitfall 10):
 * `split-reveal.tsx` carries `'use client'`, imports React and GSAP, and could not be required.
 * Every occurrence count below is taken on **comment-stripped** text, because both primitives
 * carry doc comments by mandate (the hero rule's reason among them) and a comment that names a
 * call site must not turn a correct count red.
 *
 * ── The declared bound: two row predicates and two normalisations ───────────────────────────
 *
 * The expected id set is derived from `textSystem.primitives` by dropping exactly two rows:
 *
 *   1. the row whose `split` field is the **non-split marker** — its leading token is not a split
 *      type (the `hero.display` row, whose split reads "NONE — do not SplitText the hero title");
 *   2. the row that names an alternative implementation `tool` — a declaration owned by another
 *      phase rather than a Phase 3 split primitive (the `counter.scramble` row, deferred to
 *      Phase 8).
 *
 * A row added to the spec later changes the expectation automatically, because both predicates
 * read the row's own fields. Deriving the expectation from a `split` field merely being present
 * would be red on the correct implementation: only four spec rows carry that field at all.
 *
 * The split-config comparison normalises two spec phrasings, because neither is the plugin's own
 * form:
 *
 *   - the **type**: the spec's spaced phrase is split on the plus sign, each part trimmed and the
 *     parts rejoined with a comma, so `lines + chars` compares equal to the plugin's `lines,chars`
 *     and the two single-word rows pass through unchanged;
 *   - the **mask**: the spec's mask phrase is reduced to its **leading token** — the text before
 *     the first space — because the spec's only mask-bearing row is
 *     `lines (overflow hidden wrapper per line)`, whose parenthetical describes the wrapper rather
 *     than naming a mask value the plugin accepts. A full-phrase comparison is red on the correct
 *     implementation, and no other spec row supplies a mask at all.
 *
 * The comparison is per-variant and applies only where the spec row supplies the field: the two
 * variants whose spec row declares no `split` must declare **no** split type rather than an
 * invented one, which is the failure this clause exists to catch.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose
 * resolution differs between the two modes.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

const SPEC_FILE = 'docs/mockup-spec.json'
const TOKENS_FILE = 'src/lib/motion/tokens.ts'
const SPLIT_REVEAL_FILE = 'src/components/motion/split-reveal.tsx'
const REVEAL_FILE = 'src/components/motion/reveal.tsx'
const PAGE_FILE = 'src/app/[locale]/page.tsx'
const HERO_FILE = 'src/components/sections/hero.tsx'
const SRC_DIR = 'src'

/** The locked `variant` union's five runtime names (D-10) — the union's declared key set. */
const RUNTIME_VARIANTS: readonly string[] = [
  'heading',
  'serifAccent',
  'paragraph',
  'eyebrow',
  'timelineEntry',
]

/** The split types the plugin accepts — a spec `split` phrase's leading token must be one. */
const SPLIT_TYPES: readonly string[] = ['lines', 'words', 'chars']

/** One row of `interactionArchitecture.textSystem.primitives`, in the fields this probe reads. */
type SpecRow = {
  id: string
  split?: string
  mask?: string
  tool?: string
  from?: Record<string, number>
  timing?: { duration?: number; stagger?: number | { chars: number; lines: number } }
}

type Spec = {
  interactionArchitecture: {
    textSystem: { primitives: SpecRow[] }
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

function countMatches(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0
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

/** The body of a value that is itself an object literal, or an empty string. */
function objectBodyOf(value: string): string {
  const open = value.indexOf('{')
  if (open < 0) return ''
  const close = matchingDelimiter(value, open, '{', '}')
  return close < 0 ? '' : value.slice(open + 1, close)
}

/** A quoted literal's contents, or the raw text when it is not quoted. */
function unquote(raw: string): string {
  const cleaned = raw.trim().replace(/,$/, '').trim()
  const match = /^['"]([^'"]*)['"]$/.exec(cleaned)
  return match ? match[1] : cleaned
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

/** The phrase's leading token — the text before its first whitespace. */
function leadingToken(phrase: string): string {
  return phrase.trim().split(/\s+/)[0]
}

/** The token module's naming rule for a variant's timing token: SCREAMING_SNAKE plus `_REVEAL`. */
function tokenNameFor(variant: string): string {
  return `${variant.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()}_REVEAL`
}

/** True when a spec `split` phrase names a split type the plugin accepts. */
function isSplitType(phrase: string): boolean {
  return SPLIT_TYPES.includes(leadingToken(phrase))
}

/** The spec's spaced type phrase in the plugin's comma form: `lines + chars` -> `lines,chars`. */
function normaliseType(phrase: string): string {
  return phrase
    .split('+')
    .map((part) => part.trim())
    .join(',')
}

function isSourceFile(name: string): boolean {
  return /\.(ts|tsx)$/.test(name)
}

function walkDir(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkDir(full))
    else if (isSourceFile(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out
}

/** The cva variant map's key set, extracted from the call rather than counted by a search. */
function cvaVariantKeys(splitSource: string): string[] {
  const options = objectEntries(objectBodyAfter(splitSource, 'splitRevealVariants = cva('))
  const variants = options.find((entry) => entry.key === 'variants')
  if (!variants) fail('the cva call carries no `variants` block')
  const variant = objectEntries(objectBodyOf(variants.value)).find((entry) => entry.key === 'variant')
  if (!variant) fail('the cva `variants` block carries no `variant` axis')
  return objectEntries(objectBodyOf(variant.value)).map((entry) => entry.key)
}

/** The two maps, parsed as declared literals — never computed by the probe. */
function parseMaps(splitSource: string): {
  specIdByVariant: Record<string, string>
  configByVariant: Record<string, { type?: string; mask?: string }>
} {
  const specIdByVariant: Record<string, string> = {}
  for (const entry of objectEntries(objectBodyAfter(splitSource, 'SPEC_ID_BY_VARIANT ='))) {
    specIdByVariant[entry.key] = unquote(entry.value)
  }

  const configByVariant: Record<string, { type?: string; mask?: string }> = {}
  for (const entry of objectEntries(objectBodyAfter(splitSource, 'SPLIT_CONFIG_BY_VARIANT ='))) {
    const fields: Record<string, string> = {}
    for (const field of objectEntries(objectBodyOf(entry.value))) {
      fields[field.key] = unquote(field.value)
    }
    configByVariant[entry.key] = { type: fields.type, mask: fields.mask }
  }

  return { specIdByVariant, configByVariant }
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_FILE)) as Spec
  const rows = spec.interactionArchitecture.textSystem.primitives

  // The two predicates that bound the expected id set (stated in full in this file's header).
  const nonSplitRow = rows.find((row) => typeof row.split === 'string' && !isSplitType(row.split))
  const toolRow = rows.find((row) => typeof row.tool === 'string')
  if (!nonSplitRow) fail('the spec carries no row whose `split` is the non-split marker')
  if (!toolRow) fail('the spec carries no row declaring an alternative implementation `tool`')
  const expectedIds = rows
    .filter((row) => row !== nonSplitRow && row !== toolRow)
    .map((row) => row.id)

  const splitSource = read(SPLIT_REVEAL_FILE)

  // 1. The variant map's key set, extracted from the cva call.
  const cvaKeys = cvaVariantKeys(splitSource)
  assertSetEquals('the cva variant key set', cvaKeys, RUNTIME_VARIANTS)

  // 2. The spec-id map's key set and value set.
  const { specIdByVariant, configByVariant } = parseMaps(splitSource)
  assertSetEquals('SPEC_ID_BY_VARIANT key set', Object.keys(specIdByVariant), RUNTIME_VARIANTS)
  assertSetEquals(
    'SPEC_ID_BY_VARIANT value set vs the spec rows this phase implements',
    Object.values(specIdByVariant),
    expectedIds,
  )

  // 3. Neither dropped row's id appears in either map.
  for (const dropped of [nonSplitRow.id, toolRow.id]) {
    if (Object.values(specIdByVariant).includes(dropped)) {
      fail(`the dropped row ${dropped} appears in SPEC_ID_BY_VARIANT's value set`)
    }
    if (Object.keys(specIdByVariant).includes(dropped)) {
      fail(`the dropped row ${dropped} appears in SPEC_ID_BY_VARIANT's key set`)
    }
    if (Object.keys(configByVariant).includes(dropped)) {
      fail(`the dropped row ${dropped} appears in SPLIT_CONFIG_BY_VARIANT`)
    }
  }

  // 4. Per-variant split config, compared against each row's own values.
  const variantBySpecId = new Map(Object.entries(specIdByVariant).map(([key, id]) => [id, key]))
  for (const row of rows) {
    const variant = variantBySpecId.get(row.id)
    if (!variant) continue
    const config = configByVariant[variant]
    if (!config) fail(`SPLIT_CONFIG_BY_VARIANT declares no entry for ${variant}`)

    if (typeof row.split === 'string' && isSplitType(row.split)) {
      const expectedType = normaliseType(row.split)
      if (config.type !== expectedType) {
        fail(
          `${variant}: expected split type ${expectedType} (from the spec's "${row.split}"), measured ${config.type ?? 'none'}`,
        )
      }
      if (typeof row.mask === 'string') {
        const expectedMask = leadingToken(row.mask)
        if (config.mask !== expectedMask) {
          fail(
            `${variant}: expected mask ${expectedMask} (the leading token of the spec's "${row.mask}"), measured ${config.mask ?? 'none'}`,
          )
        }
      } else if (config.mask !== undefined) {
        fail(`${variant}: the spec row supplies no mask, but the config map declares ${config.mask}`)
      }
    } else if (config.type !== undefined) {
      fail(
        `${variant}: the spec row declares no split, but the config map declares the type ${config.type}`,
      )
    }
  }

  // 5. Each variant's `from` geometry and `timing` block, against its spec row's own values.
  //
  // The `from` half is the clause WR-01 adds: D-10 claims each spec row's `from`/`timing` block has
  // exactly one home, and until this assertion existed nothing compared the shipped geometry to the
  // spec — every variant animated the generic 24px offset and the probe could not tell. The
  // `timing` half compares `duration` for every row and `stagger` in whichever of the spec's two
  // shapes the row declares (an object for `heading.reveal`, a number for the other four), each read
  // from the variant's own token object in `tokens.ts` — named by the module's own rule, so a
  // renamed token fails here rather than silently detaching the assertion.
  const tokensSource = stripComments(read(TOKENS_FILE))
  const fromByVariant: Record<string, Record<string, number>> = {}
  for (const entry of objectEntries(objectBodyAfter(tokensSource, 'REVEAL_FROM ='))) {
    const fields: Record<string, number> = {}
    for (const field of objectEntries(objectBodyOf(entry.value))) {
      fields[field.key] = Number(unquote(field.value))
    }
    fromByVariant[entry.key] = fields
  }

  for (const row of rows) {
    const variant = variantBySpecId.get(row.id)
    if (!variant) continue

    if (!row.from) fail(`the spec row ${row.id} declares no \`from\` block to compare`)
    const shippedFrom = fromByVariant[variant]
    if (!shippedFrom) fail(`REVEAL_FROM declares no entry for ${variant}`)
    assertSetEquals(
      `${variant}: the from key set vs the spec row's`,
      Object.keys(shippedFrom),
      Object.keys(row.from),
    )
    for (const [key, value] of Object.entries(row.from)) {
      if (shippedFrom[key] !== value) {
        fail(`${variant}.from.${key}: expected the spec's ${value}, measured ${shippedFrom[key]}`)
      }
    }

    if (!row.timing) continue
    const tokenFields: Record<string, string> = {}
    for (const entry of objectEntries(
      objectBodyAfter(tokensSource, `${tokenNameFor(variant)} =`),
    )) {
      tokenFields[entry.key] = unquote(entry.value)
    }
    const expect = (key: string, expected: number) => {
      if (Number(tokenFields[key]) !== expected) {
        fail(`${variant}.${key}: expected the spec's ${expected}, measured ${tokenFields[key] ?? 'none'}`)
      }
    }
    if (row.timing.duration !== undefined) expect('duration', row.timing.duration)
    const stagger = row.timing.stagger
    if (typeof stagger === 'number') expect('stagger', stagger)
    else if (stagger) {
      expect('charStagger', stagger.chars)
      expect('lineStagger', stagger.lines)
    }
  }

  // 6. Exactly one text-splitting call site across src/, with the full font-swap belt.
  const splitHits = walkDir(SRC_DIR)
    .filter(isSourceFile)
    .map((file) => ({ file, count: count(stripComments(read(file)), 'SplitText.create') }))
    .filter((hit) => hit.count > 0)
  const splitTotal = splitHits.reduce((sum, hit) => sum + hit.count, 0)
  if (splitTotal !== 1) {
    fail(
      `expected exactly 1 text-splitting call site under src/, measured ${splitTotal}` +
        (splitHits.length > 0
          ? ` (${splitHits.map((hit) => `${hit.file}:${hit.count}`).join(', ')})`
          : ''),
    )
  }

  const splitCode = stripComments(splitSource)
  if (!splitCode.includes('autoSplit')) {
    fail('the split call site does not enable automatic re-splitting')
  }
  if (!splitCode.includes('onSplit')) {
    fail('the split call site defines no split callback')
  }
  if (!/return\s+(?:gsap\b|tween\b|tl\b|animation\b)/.test(splitCode)) {
    fail('the split callback does not return its animation — a re-split would leave the reveal detached')
  }

  // 7. The fonts-resolved gate.
  if (!splitSource.includes('document.fonts.ready')) {
    fail('the split primitive carries no document.fonts.ready gate')
  }

  // 8. Both primitives read the reduced-motion value and guard on it before creating anything.
  for (const file of [REVEAL_FILE, SPLIT_REVEAL_FILE]) {
    const code = stripComments(read(file))
    if (!code.includes('usePrefersReducedMotion')) {
      fail(`${file} does not read the reduced-motion value from the provider's hook`)
    }
    if (!/if\s*\(\s*reducedMotion\s*\)\s*return/.test(code)) {
      fail(`${file} does not return before creating anything when reduced motion is on`)
    }
  }

  // 9. The hero title is never split — the enforceable half, phrased on the file.
  const heroCode = stripComments(read(HERO_FILE))
  const heroRefs = count(heroCode, 'SplitReveal') + count(heroCode, 'SplitText')
  if (heroRefs !== 0) {
    fail(`the hero component references the split path ${heroRefs} time(s) — the hero title is never split`)
  }

  // 10. Both primitives' roots carry the reveal marker the stylesheet's reduced-motion belt targets.
  for (const file of [REVEAL_FILE, SPLIT_REVEAL_FILE]) {
    const source = read(file)
    if (!source.includes('REVEAL_ATTRIBUTE') || !source.includes('REVEAL_ATTRIBUTE_VALUE')) {
      fail(`${file}'s root does not carry the reveal marker attribute from tokens.ts`)
    }
  }

  // 11. The demo surface: zero split wraps and zero generic wraps.
  //
  // Sobre's content lives in `src/components/sections/about.tsx`, which owns its own reveals, so the
  // page carries one fewer `SplitReveal` than it used to while the "one ScrollTrigger per section"
  // property is unchanged. Phase 5's skills section moved the `[ skills ]` placeholder's
  // `SplitReveal variant="heading"` out of `page.tsx` into `src/components/sections/skills.tsx`,
  // which keeps the `<h2 id="skills-heading">` element and its heading reveal. Phase 6 then moved
  // the remaining three headings and the footer out into the four new section components
  // (`projects.tsx`, `experience.tsx`, `contact.tsx` and `footer.tsx`), each of which owns its own
  // reveals — so the demo surface now carries none, and `page.tsx` holds no reveal wrapper at all.
  //
  // Both committed probe pins are amended in one commit with that move: this clause, and
  // `scripts/probe/phase-04-about.ts` clause 6, which asserts this file's own literals by regex.
  // **The assertion is kept, not loosened**: the four counts are compared for equality against zero
  // rather than against a range, the `headingWraps` and `eyebrowWraps` captures are retained rather
  // than deleted, and a fifth wrap still fails.
  //
  // Every section that needs a reveal owns exactly one, so the spec's `performanceBudget.rules`
  // ("one ScrollTrigger per section") is unchanged. `Reveal` keeps its own consumer contract for
  // later phases; the demo surface deliberately no longer exercises it.
  const pageSource = read(PAGE_FILE)
  const splitWraps = count(pageSource, '<SplitReveal')
  const headingWraps = countMatches(pageSource, /variant=["']heading["']/g)
  const eyebrowWraps = countMatches(pageSource, /variant=["']eyebrow["']/g)
  const revealWraps = count(pageSource, '<Reveal')
  if (splitWraps !== 0 || headingWraps !== 0 || eyebrowWraps !== 0 || revealWraps !== 0) {
    fail(
      `the demo surface must carry zero split wraps and zero generic wraps — one ScrollTrigger per section, measured ${splitWraps} split / ${headingWraps} heading / ${eyebrowWraps} eyebrow / ${revealWraps} generic`,
    )
  }

  // 12. The spec's `trigger` token has a consumer (WR-02).
  if (!splitCode.includes('HEADING_REVEAL.trigger')) {
    fail(
      'the split primitive never reads HEADING_REVEAL.trigger — a declared spec value that no code reads is the failure D-08 exists to prevent',
    )
  }

  console.log(
    `phase-03-primitives variants ${JSON.stringify(cvaKeys)} ids ${JSON.stringify(Object.values(specIdByVariant))}`,
  )
  console.log(
    `phase-03-primitives dropped rows ${JSON.stringify([nonSplitRow.id, toolRow.id])} config ${JSON.stringify(configByVariant)}`,
  )
  console.log(
    `phase-03-primitives split call sites ${JSON.stringify(splitHits)} demo surface ${JSON.stringify({ splitWraps, headingWraps, eyebrowWraps, revealWraps })}`,
  )
}
