/**
 * The phase's scaffolding claims that have no other automated home — MOTION-01 and ROADMAP
 * criterion 4.
 *
 * What it proves:
 *
 *   1. The one-loop rule is a property of the source, not of a convention. On comment-stripped
 *      text, exactly one engine construction, one ticker subscription, one lag-smoothing disable
 *      call, one frame-step handoff, one scroll-event subscription to the scroll-trigger update,
 *      one fonts-resolved subscription and one trigger-recompute refresh call are asserted. The
 *      disable clause counts the disable form only: the provider's cleanup restores the ticker's
 *      documented defaults with a second, differently-shaped call, so a bare count of the property
 *      name is red on the correct implementation. The refresh clause is likewise phrased on the
 *      invocation form, because the provider uses ScrollTrigger's deferred refresh — the shape that
 *      cannot run while triggers are being created (CR-01).
 *   2. Reduced motion leaves no engine running, asserted on the path that really runs. The branch
 *      on the reduced-motion variable must return before constructing an engine or adding a ticker
 *      entry, and the effect's returned cleanup must carry all four teardown calls — the ticker
 *      unsubscription, the lag-smoothing restore, the scroll-event unsubscription and the engine
 *      destroy, which appears exactly once in the file. React runs the previous cleanup before the
 *      new effect body on a `false -> true` transition, so the cleanup *is* criterion 2's destroy;
 *      locating a destroy inside the branch would pin a call that can never execute (WR-03).
 *   3. The reduced-motion subscription has both halves: one added change listener and its removal,
 *      both in the provider, because criterion 2's live toggle is a property of the subscription.
 *      The three subscriptions the one-loop rule actually turns on are paired at file scope the same
 *      way — the ticker entry, the scroll-event subscription and the lag-smoothing disable each have
 *      exactly one teardown call, so deleting one cannot leave the probe green (IN-04).
 *   4. The ease registry is closed. Its key set is compared by set equality to the names read at
 *      run time from the approved spec's ease table (the spec's own `$`-prefixed comment key
 *      excluded), and the entries carrying a CSS form are exactly the spec's CSS-bearing entries —
 *      so a sixth ease, or an invented bezier, fails by name rather than regressing silently
 *      (ROADMAP criterion 4, the phase's only purely structural criterion).
 *   5. The plugin registration is the declared two-name allowlist, extracted from the single
 *      registration call and compared as a set; and the global trigger-defaults application happens
 *      exactly once, against the named constant from `tokens.ts` rather than an inline literal.
 *   6. Across `src/`: no hand-rolled frame source, no enabled auto-frame-stepping option value, no
 *      scroll-trigger scroller proxy and no negative trigger-invalidation property form.
 *   7. The image-load half of the refresh policy: one added load listener paired with its removal.
 *   8. The reduced-motion belt in `src/globals.css` is asserted rather than assumed — exactly one
 *      media block, whose query and whose marker selector are both read from `tokens.ts` instead of
 *      transcribed, carrying the important flag on the three declarations that restore the visible
 *      state. This clause is the belt's only committed assertion: Plan 01 verified it with an inline
 *      task-level count that never survived into the harness, so deleting the block left the whole
 *      suite green (MOTION-01, criterion 2's "nothing left hidden").
 *   9. The engine is actually mounted: the locale layout mounts the provider exactly once, which is
 *      criterion 1's "loading any locale route runs exactly one smoothed scroll engine" clause —
 *      without it every provider assertion above holds on a provider nothing renders.
 *
 * Where the expectations come from: the ease table is read from `docs/mockup-spec.json` at run time
 * (never transcribed), the reduced-motion query and the reveal marker are read from
 * `src/lib/motion/tokens.ts` at run time, and the two-name plugin allowlist is the set the phase's
 * own tweens use. The spec is read as data with `node:fs` rather than imported as a module, so this
 * probe's import surface is exactly `node:fs` and `node:path`.
 *
 * The file name is historical: the one-loop wiring and the closed ease registry belong together
 * because both are properties of the phase's scaffold and both are read from the same two modules
 * Plan 01 writes — `src/providers/motion-provider.tsx` and `src/lib/motion/eases.ts`.
 *
 * It reads files as text and NEVER loads the motion layer: the provider imports client modules,
 * React and a stylesheet, so requiring it fails under the CommonJS probe program (Pitfall 10). No
 * evaluation, no dynamic import, and no import of anything under `src/`.
 *
 * It runs under `--conditions=react-server` for consistency with the majority of the suite; the
 * condition is inert here because the probe reads files and never resolves a module whose resolution
 * differs between the two modes.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The provider this probe asserts on — read as text, never loaded. */
const PROVIDER = 'src/providers/motion-provider.tsx'
/** The closed ease registry (ROADMAP criterion 4). */
const EASES_MODULE = 'src/lib/motion/eases.ts'
/** The single home for the reduced-motion query and the reveal marker this probe reads at run time. */
const TOKENS_MODULE = 'src/lib/motion/tokens.ts'
/** The stylesheet that carries the reduced-motion belt (criterion 2's backstop). */
const GLOBALS_CSS = 'src/globals.css'
/** The Server Component the engine must be mounted from — read as text, never loaded. */
const LAYOUT = 'src/app/[locale]/layout.tsx'
/** The provider's JSX mount in the layout; counted as the open tag, not the import or the close tag. */
const PROVIDER_MOUNT = '<MotionProvider'
/** The source tree the negative checks are scoped to. */
const SRC_DIR = 'src'
/** The approved spec, read as data at run time. */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The reduced-motion branch head, on the hook's reduced-motion variable. */
const REDUCED_MOTION_BRANCH = 'if (prefersReducedMotion)'
/** The single plugin-registration call. */
const REGISTER_PLUGINS = 'gsap.registerPlugin('
/** The single global trigger-defaults application. */
const TRIGGER_DEFAULTS = 'ScrollTrigger.defaults('
/** The defaults application, asserted whole so an inline literal cannot satisfy it. */
const TRIGGER_DEFAULTS_NAMED = 'ScrollTrigger.defaults(SCROLLTRIGGER_DEFAULTS)'

/** The two plugin names the phase tweens with (D-04) — a third name must fail. */
const PLUGIN_ALLOWLIST = ['ScrollTrigger', 'SplitText'] as const

/** The one-loop counts, each an exact value of one on comment-stripped text. */
const ONE_LOOP_COUNTS: readonly { label: string; needle: string }[] = [
  { label: 'the engine construction', needle: 'new Lenis(' },
  { label: 'the ticker subscription', needle: 'gsap.ticker.add(' },
  { label: 'the lag-smoothing disable call', needle: 'lagSmoothing(0)' },
  { label: 'the frame-step handoff', needle: 'lenis.raf(' },
  { label: 'the scroll-event subscription', needle: "lenis.on('scroll', ScrollTrigger.update)" },
  { label: 'the fonts-resolved subscription', needle: 'document.fonts.ready' },
  // Phrased on the invocation form, not on the zero-argument call: the provider's refresh policy
  // uses ScrollTrigger's deferred form (`refresh(true)`), which coalesces a burst of font and image
  // events into one delayed call and can never run while triggers are being created (CR-01).
  { label: 'the trigger-recompute refresh call', needle: 'ScrollTrigger.refresh(' },
]

/** The code forms that must appear nowhere under `src/`, each phrased on the invocation form. */
const ABSENT_ACROSS_SRC: readonly { label: string; needle: string }[] = [
  { label: 'a hand-rolled frame source', needle: 'requestAnimationFrame(' },
  { label: 'an enabled auto-frame-stepping option value', needle: 'autoRaf: true' },
  { label: 'a scroll-trigger scroller proxy', needle: 'scrollerProxy' },
  { label: 'the negative trigger-invalidation property form', needle: 'invalidateOnRefresh: false' },
]

/** The ease table's shape in the approved spec, as much of it as this probe reads. */
type SpecEaseTable = Record<string, Record<string, unknown> | string>

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

/** The approved spec, read as data (never imported as a module, never transcribed). */
function readSpec(): { eases: SpecEaseTable } {
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { eases: SpecEaseTable }
  }
  return { eases: parsed.interactionArchitecture.eases }
}

function countOccurrences(text: string, needle: string): number {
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

/**
 * Removes block and line comments while respecting string literals, so a doc comment that names a
 * call site cannot inflate a count and a `//` inside a string is not mistaken for a comment.
 */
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

/** The keys of a value that is itself an object literal, or an empty list. */
function objectValueKeys(value: string): string[] {
  const trimmed = value.trim()
  if (!trimmed.startsWith('{')) return []
  const close = matchingDelimiter(trimmed, 0, '{', '}')
  if (close < 0) return []
  return objectEntries(trimmed.slice(1, close)).map((entry) => entry.key)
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

function assertExactly(label: string, text: string, needle: string, expected: number): number {
  const got = countOccurrences(text, needle)
  if (got !== expected) {
    fail(
      `${label}: expected ${expected} occurrence of "${needle}" on comment-stripped text, measured ${got}`,
    )
  }
  return got
}

function assertIncludes(label: string, text: string, needle: string): void {
  if (!text.includes(needle)) {
    fail(`${label}: expected the source to contain "${needle}"`)
  }
}

/**
 * The single-quoted string assigned to a named export, read with one documented pattern.
 *
 * Used so the belt's media query and marker selector are compared against the values `tokens.ts`
 * actually exports rather than against a transcription of them: renaming the attribute in
 * `tokens.ts` without renaming it in the stylesheet is exactly the drift this clause must catch.
 */
function assignedString(source: string, name: string): string {
  const match = new RegExp(`export const ${name} = '([^']*)'`).exec(source)
  if (!match) fail(`${name} is not declared as a single-quoted string literal in its module`)
  return match[1]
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

/** The teardown the reduced-motion transition actually runs — every call inside the effect's cleanup. */
const TEARDOWN_NEEDLES: readonly { label: string; needle: string }[] = [
  { label: 'the ticker unsubscription', needle: 'gsap.ticker.remove(' },
  {
    label: 'the lag-smoothing restore',
    needle: 'lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)',
  },
  { label: 'the scroll-event unsubscription', needle: "lenis.off('scroll', ScrollTrigger.update)" },
  { label: 'the engine destroy', needle: 'lenis.destroy()' },
]

/**
 * Criterion 2's teardown, asserted on the path that really runs.
 *
 * The reduced-motion branch creates nothing and returns early; the engine is torn down by the
 * effect's **cleanup**, because React runs the previous cleanup before the new effect body on a
 * `false -> true` transition. Asserting a destroy inside the branch would pin a call that can never
 * execute (WR-03): a null ref there is a no-op in every reachable sequence, including Strict Mode's
 * double-invoke. So the branch is asserted to return before creating an engine or adding a ticker
 * entry, and the cleanup is asserted to carry all four teardown calls — the destroy among them,
 * exactly once in the file.
 */
function assertReducedMotionTeardown(provider: string): string[] {
  const branchAt = provider.indexOf(REDUCED_MOTION_BRANCH)
  if (branchAt < 0) {
    fail(`the reduced-motion branch "${REDUCED_MOTION_BRANCH}" is absent from ${PROVIDER}`)
  }

  const open = provider.indexOf('{', branchAt)
  if (open < 0) fail('the reduced-motion branch has no block')

  const close = matchingDelimiter(provider, open, '{', '}')
  if (close < 0) fail('the reduced-motion branch block is unbalanced')

  const body = provider.slice(open + 1, close)

  if (!/\breturn\b/.test(body)) {
    fail(`the reduced-motion branch must return early, leaving no engine running: ${body.trim()}`)
  }

  for (const claim of [
    { label: 'an engine construction', needle: 'new Lenis(' },
    { label: 'a ticker entry', needle: 'gsap.ticker.add' },
  ]) {
    if (countOccurrences(body, claim.needle) > 0) {
      fail(`the reduced-motion branch must not create ${claim.label}: ${body.trim()}`)
    }
  }

  const cleanupHead = 'return () => {'
  const cleanupAt = provider.indexOf(cleanupHead, close)
  if (cleanupAt < 0) {
    fail(
      `the effect returns no cleanup after the reduced-motion branch — the engine's only teardown would be gone`,
    )
  }
  const cleanupOpen = provider.indexOf('{', cleanupAt)
  const cleanupClose = matchingDelimiter(provider, cleanupOpen, '{', '}')
  if (cleanupClose < 0) fail("the effect's returned cleanup is unbalanced")
  const cleanup = provider.slice(cleanupOpen + 1, cleanupClose)

  const found: string[] = []
  for (const claim of TEARDOWN_NEEDLES) {
    const got = countOccurrences(cleanup, claim.needle)
    if (got !== 1) {
      fail(
        `${claim.label}: expected exactly one "${claim.needle}" inside the effect's returned cleanup, measured ${got}`,
      )
    }
    found.push(claim.needle)
  }

  assertExactly('the engine destroy', provider, 'lenis.destroy()', 1)
  return found
}

/**
 * The reduced-motion belt in the stylesheet — criterion 2's backstop for "nothing left hidden".
 *
 * The belt has no other committed assertion: Plan 01 checked it with an inline task-level count, so
 * before this clause existed a deletion of the block (or a rename of the marker attribute) left all
 * thirteen probes green. The media query and the marker selector are read out of `tokens.ts` at run
 * time, so the assertion is against the module that owns the values, not against a copy of them.
 */
function assertReducedMotionBelt(tokensSource: string): { query: string; selector: string } {
  const query = assignedString(tokensSource, 'REDUCED_MOTION_QUERY')
  const revealAttribute = assignedString(tokensSource, 'REVEAL_ATTRIBUTE')
  const revealValue = assignedString(tokensSource, 'REVEAL_ATTRIBUTE_VALUE')

  const css = stripComments(read(GLOBALS_CSS))
  const head = `@media ${query}`
  assertExactly('the reduced-motion belt media query', css, head, 1)

  const at = css.indexOf(head)
  const open = css.indexOf('{', at)
  if (open < 0) fail('the reduced-motion belt has no block')
  const close = matchingDelimiter(css, open, '{', '}')
  if (close < 0) fail('the reduced-motion belt block is unbalanced')
  const belt = css.slice(open + 1, close)

  const selector = `[${revealAttribute}='${revealValue}']`
  assertIncludes('the reduced-motion belt scoped to the reveal marker', belt, selector)

  for (const declaration of [
    'transform: none !important',
    'opacity: 1 !important',
    'filter: none !important',
  ]) {
    assertIncludes(`the reduced-motion belt's declaration "${declaration}"`, belt, declaration)
  }

  return { query, selector }
}

/** ROADMAP criterion 4: the registry's key set and its CSS-bearing set, against the spec. */
function assertClosedEaseRegistry(eases: SpecEaseTable): {
  registry: string[]
  spec: string[]
  withCss: string[]
} {
  const source = stripComments(read(EASES_MODULE))
  const anchor = source.indexOf('EASES =')
  if (anchor < 0) fail(`${EASES_MODULE}: the EASES registry is absent`)

  const open = source.indexOf('{', anchor)
  if (open < 0) fail(`${EASES_MODULE}: the EASES registry has no object literal`)

  const close = matchingDelimiter(source, open, '{', '}')
  if (close < 0) fail(`${EASES_MODULE}: the EASES registry object literal is unbalanced`)

  const entries = objectEntries(source.slice(open + 1, close))
  const registry = entries.map((entry) => entry.key)
  const specNames = Object.keys(eases).filter((key) => !key.startsWith('$'))

  assertSetEquals('the ease registry key set vs the spec ease table', registry, specNames)

  const registryWithCss = entries
    .filter((entry) => objectValueKeys(entry.value).includes('css'))
    .map((entry) => entry.key)
  const specWithCss = specNames.filter((name) => {
    const entry = eases[name]
    return typeof entry === 'object' && entry !== null && Object.hasOwn(entry, 'css')
  })

  assertSetEquals(
    'the ease registry CSS-bearing entries vs the spec CSS-bearing entries',
    registryWithCss,
    specWithCss,
  )

  return { registry, spec: specNames, withCss: registryWithCss }
}

/** D-04: exactly one registration call, whose argument set is the two-name allowlist. */
function assertPluginRegistration(provider: string): string[] {
  assertExactly('the plugin registration', provider, REGISTER_PLUGINS, 1)

  const at = provider.indexOf(REGISTER_PLUGINS)
  const open = at + REGISTER_PLUGINS.length - 1
  const close = matchingDelimiter(provider, open, '(', ')')
  if (close < 0) fail('the plugin registration call has no closing parenthesis')

  const names = splitTopLevel(provider.slice(open + 1, close))
    .map((arg) => arg.trim())
    .filter((arg) => arg.length > 0)

  assertSetEquals('the registered plugin set vs the two-name allowlist', names, PLUGIN_ALLOWLIST)
  return names
}

function assertAbsentAcrossSrc(label: string, needle: string): void {
  const offenders = sourceFiles()
    .map((file) => ({ file, count: countOccurrences(stripComments(read(file)), needle) }))
    .filter((hit) => hit.count > 0)

  if (offenders.length > 0) {
    fail(
      `${label}: expected zero occurrences of "${needle}" across ${SRC_DIR}/, found ${offenders
        .map((hit) => `${hit.file}:${hit.count}`)
        .join(', ')}`,
    )
  }
}

export async function run(): Promise<void> {
  const provider = stripComments(read(PROVIDER))

  const counts: Record<string, number> = {}
  for (const claim of ONE_LOOP_COUNTS) {
    counts[claim.needle] = assertExactly(claim.label, provider, claim.needle, 1)
  }

  const teardown = assertReducedMotionTeardown(provider)
  counts["addEventListener('change'"] = assertExactly(
    'the added change listener',
    provider,
    "addEventListener('change'",
    1,
  )
  counts["removeEventListener('change'"] = assertExactly(
    'the removed change listener',
    provider,
    "removeEventListener('change'",
    1,
  )

  // Every subscription the one-loop rule turns on is asserted as an add/remove pair, at file scope
  // as well as inside the cleanup: deleting any of the three teardowns below would otherwise leave
  // this probe green (IN-04).
  counts['gsap.ticker.remove('] = assertExactly(
    'the ticker unsubscription',
    provider,
    'gsap.ticker.remove(',
    1,
  )
  counts["lenis.off('scroll', ScrollTrigger.update)"] = assertExactly(
    'the scroll-event unsubscription',
    provider,
    "lenis.off('scroll', ScrollTrigger.update)",
    1,
  )
  counts['lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)'] = assertExactly(
    'the lag-smoothing restore',
    provider,
    'lagSmoothing(LAG_SMOOTHING_MS, LAG_SMOOTHING_FRAMES)',
    1,
  )

  const eases = assertClosedEaseRegistry(readSpec().eases)

  const plugins = assertPluginRegistration(provider)
  assertExactly('the trigger-defaults application', provider, TRIGGER_DEFAULTS, 1)
  assertIncludes(
    'the trigger-defaults application takes the named constant',
    provider,
    TRIGGER_DEFAULTS_NAMED,
  )

  for (const claim of ABSENT_ACROSS_SRC) {
    assertAbsentAcrossSrc(claim.label, claim.needle)
  }

  counts["addEventListener('load'"] = assertExactly(
    'the added load listener',
    provider,
    "addEventListener('load'",
    1,
  )
  counts["removeEventListener('load'"] = assertExactly(
    'the removed load listener',
    provider,
    "removeEventListener('load'",
    1,
  )

  // 8-9. The belt and the mount: criterion 2's backstop, and criterion 1's "the engine is actually
  // rendered". Both are read out of files no other clause above touches.
  const belt = assertReducedMotionBelt(stripComments(read(TOKENS_MODULE)))
  const providerMounts = assertExactly(
    "the locale layout's provider mount",
    stripComments(read(LAYOUT)),
    PROVIDER_MOUNT,
    1,
  )

  console.log('phase-03-raf counts', JSON.stringify(counts))
  console.log('phase-03-raf plugins', JSON.stringify(plugins))
  console.log('phase-03-raf eases', JSON.stringify(eases))
  console.log('phase-03-raf reduced-motion teardown', JSON.stringify(teardown))
  console.log('phase-03-raf reduced-motion belt', JSON.stringify(belt))
  console.log('phase-03-raf layout provider mounts', providerMounts)
}
