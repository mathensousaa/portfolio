/**
 * The copy surface's committed evidence — I18N-01/02/03 (D-13, D-14, D-16, A4, A8).
 *
 * Six clause groups, each an assertion the phase's copy obligation depends on:
 *
 *   1. **The recursive parity walk.** Both trees are flattened to dotted key paths: the **key sets
 *      are equal**, each key's **value type matches** across locales, and **no key resolves to an
 *      empty string**. The parity walk alone is vacuous over two trees missing the same key, so it
 *      is not the clause that carries the requirement — clause 2 is.
 *   2. **The positive coverage list, asserted EXHAUSTIVE.** The keys Phases 4–8's chrome carries
 *      resolve to a non-empty value in **both** locales, **and** every key present in either tree is
 *      named on the list. The excluded list names keys that must be *absent*, so a present key has
 *      no other way to be accounted for: a key on neither list is a failure, never a silent
 *      omission. This is the clause that carries I18N-01.
 *   3. **The excluded keys are absent** — the three v2 keys and
 *      the four content-shaped trees that correctly live in the data layer.
 *   4. **The metadata copy** carries the AI Full-Stack positioning in both locales, and the two
 *      locales agree on the title.
 *   5. **The toggle** is a labelled group of two real buttons iterating `routing.locales`, with one
 *      `aria-pressed` map site, the in-flight guard, `aria-busy`, a conditional divider and the
 *      no-reload `router.push` — and none of the pre-contract utilities.
 *   6. **The error boundary's residual** is exactly three English literals with zero imports, and
 *      `phase-02-boundary.ts` is unamended.
 *
 * Every expectation about the spec is read out of `docs/mockup-spec.json` at run time. It reads
 * every file as **text** with `node:fs` and requires no module in process (the message trees are
 * plain JSON read with `JSON.parse`).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The two message trees the parity walk compares. */
const MESSAGE_FILES: readonly string[] = ['messages/en.json', 'messages/pt-BR.json']
/** The toggle — the labelled group of two real buttons. */
const TOGGLE_FILE = 'src/components/language-switcher.tsx'
/** The locale segment's error boundary — the counted residual. */
const ERROR_FILE = 'src/app/[locale]/error.tsx'
/** The committed boundary pin this phase must NOT amend. */
const BOUNDARY_FILE = 'scripts/probe/phase-02-boundary.ts'
/** The routing default's one home. */
const LOCALES_FILE = 'src/i18n/locales.ts'
/** The stylesheet the toggle's belt override is read out of. */
const GLOBALS_FILE = 'src/globals.css'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/**
 * The positive coverage list — the chrome keys Phases 4–7 carry. It is asserted **exhaustive**: a
 * key present in either tree but named on neither this list nor `EXCLUDED` fails.
 */
const COVER: readonly string[] = [
  'metadata.title',
  'metadata.description',
  'metadata.keywords',
  'a11y.switchToLocale',
  'a11y.languageGroup',
  'hero.role',
  'navbar.ariaLabel',
  'navbar.downloadCV',
  'navbar.home',
  'navbar.links',
  'common.loading',
  'common.error',
  'common.retry',
  'header.logo',
  'hero.title',
  'hero.description',
  'hero.github',
  'hero.linkedin',
  'about.heading',
  'about.headingAccent',
  'about.cta',
  'about.portraitPlaceholder',
  'about.paragraphs',
  'skills.heading',
  'skills.headingAccent',
  'skills.categoriesLabel',
  'projects.heading',
  'projects.headingAccent',
  'projects.range',
  'projects.imagePlaceholder',
  'projects.openProject',
  'experience.heading',
  'experience.headingAccent',
  'experience.timelineLabel',
  'experience.railLabel',
  'experience.presentLabel',
  'contact.heading',
  'contact.headingAccent',
  'contact.downloadCv',
  'contact.actionsLabel',
  'navigation.home',
  'navigation.about',
  'navigation.projects',
  'navigation.contact',
  'footer.copyright',
  'footer.domain',
  'footer.backToTop',
  'cursor.drag',
  'cursor.view',
  'cursor.open',
]

/**
 * The keys that must be ABSENT from both trees.
 *
 * `dock.progress` joined this list in Phase 4: the dock's progress bar was the only reader of that
 * accessible name, and the bar is retired (D-04), so the copy is deleted from both trees in the same
 * change and asserted **absent** here. `experience.hint` joins it with the deleted "scroll to
 * navigate" line: `experience.tsx` no longer renders it, so the key is asserted absent rather than
 * covered — a re-introduced key reds the suite in both trees.
 *
 * The five `*.eyebrow` paths joined this list in v1.2 Phase 2 (D-04): the section eyebrows are
 * retired, so the copy is deleted from both trees in the same change and asserted **absent** here.
 * Moving them from `COVER` to `EXCLUDED` is what keeps the exhaustive walk meaningful — a key parked
 * on neither list fails, and a key parked here fails the moment it returns.
 */
const EXCLUDED: readonly string[] = [
  'dock.progress',
  'experience.hint',
  'misc.marquee',
  'contact.copied',
  'footer.motionToggle',
  'skills.categories',
  'skills.tiles',
  'experience.items',
  'contact.actions',
  'about.eyebrow',
  'skills.eyebrow',
  'projects.eyebrow',
  'experience.eyebrow',
  'contact.eyebrow',
]

/** The three residual English literals the boundary keeps, asserted as an exact count. */
const BOUNDARY_LITERALS: readonly string[] = ['the content could not load', 'Try again', 'home']

/** Removes block and line comments while respecting string literals (the phase-03-budget shape). */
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
  return text.length
}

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
      const end = text.indexOf('*/', i + 2)
      i = end < 0 ? text.length : end + 2
      out += ' '
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      const end = text.indexOf('\n', i)
      i = end < 0 ? text.length : end
      continue
    }
    out += ch
    i++
  }
  return out
}

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

/** Reads a repository file as text, through `process.cwd()` (the runner sets it to the root). */
function read(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

/** Counts non-overlapping occurrences. */
function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

/** Flattens a message tree to `[dottedPath, value]` pairs. */
function flatten(tree: Record<string, unknown>, prefix = ''): Array<[string, unknown]> {
  const out: Array<[string, unknown]> = []
  for (const key of Object.keys(tree)) {
    const value = tree[key]
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      out.push(...flatten(value as Record<string, unknown>, path))
    } else {
      out.push([path, value])
    }
  }
  return out
}

/** @throws when a key resolves to an empty string (or an array with an empty element). */
function assertNonEmpty(label: string, pairs: Array<[string, unknown]>): void {
  const empty: string[] = []
  for (const [key, value] of pairs) {
    const values = Array.isArray(value) ? value : [value]
    for (const item of values) {
      if (typeof item !== 'string' || item.trim() === '') empty.push(key)
    }
  }
  if (empty.length > 0) {
    fail(`${label}: keys resolving to an empty value: ${[...new Set(empty)].join(', ')}`)
  }
}

export async function run(): Promise<void> {
  const en = JSON.parse(read(MESSAGE_FILES[0])) as Record<string, unknown>
  const pt = JSON.parse(read(MESSAGE_FILES[1])) as Record<string, unknown>
  const spec = JSON.parse(read(SPEC_JSON)) as { meta: { defaultLocale: string } }

  // ── Group 1: the recursive parity walk ───────────────────────────────────────────────────
  const enPairs = flatten(en)
  const ptPairs = flatten(pt)
  const enKeys = enPairs.map(([k]) => k).sort()
  const ptKeys = ptPairs.map(([k]) => k).sort()
  if (enKeys.join('|') !== ptKeys.join('|')) {
    const onlyEn = enKeys.filter((k) => !ptKeys.includes(k))
    const onlyPt = ptKeys.filter((k) => !enKeys.includes(k))
    fail(
      `the two message trees' key sets differ: en-only [${onlyEn.join(', ')}] pt-only [${onlyPt.join(', ')}]`,
    )
  }
  const enMap = Object.fromEntries(enPairs)
  const ptMap = Object.fromEntries(ptPairs)
  for (const key of enKeys) {
    if (typeof enMap[key] !== typeof ptMap[key]) {
      fail(`${key} has type ${typeof enMap[key]} in en and ${typeof ptMap[key]} in pt-BR`)
    }
  }
  assertNonEmpty(MESSAGE_FILES[0], enPairs)
  assertNonEmpty(MESSAGE_FILES[1], ptPairs)

  // ── Group 2: the positive coverage list, asserted exhaustive ─────────────────────────────
  const coverSet = new Set(COVER)
  const excludedSet = new Set(EXCLUDED)
  for (const key of enKeys) {
    if (!coverSet.has(key) && !excludedSet.has(key)) {
      fail(`the key ${key} is present in a tree but named on neither COVER nor EXCLUDED`)
    }
  }
  for (const key of COVER) {
    if (!(key in enMap)) fail(`${MESSAGE_FILES[0]} is missing the coverage key ${key}`)
    if (!(key in ptMap)) fail(`${MESSAGE_FILES[1]} is missing the coverage key ${key}`)
    const enValue = enMap[key]
    const values = Array.isArray(enValue) ? enValue : [enValue]
    for (const item of values) {
      if (typeof item !== 'string' || item.trim() === '') {
        fail(`${key} resolves to an empty value in ${MESSAGE_FILES[0]}`)
      }
    }
  }

  // ── Group 3: the excluded keys are absent ────────────────────────────────────────────────
  for (const key of EXCLUDED) {
    for (const [path, tree] of [
      [MESSAGE_FILES[0], enMap],
      [MESSAGE_FILES[1], ptMap],
    ] as const) {
      for (const present of Object.keys(tree)) {
        if (present === key || present.startsWith(`${key}.`)) {
          fail(`${path} carries the excluded key ${key} (or a child of it)`)
        }
      }
    }
  }

  // ── Group 4: the metadata copy ───────────────────────────────────────────────────────────
  const enMeta = en.metadata as { title: string; description: string; keywords: string }
  const ptMeta = pt.metadata as { title: string; description: string; keywords: string }
  for (const [label, meta] of [
    ['en', enMeta],
    ['pt-BR', ptMeta],
  ] as const) {
    if (!meta.title.includes('AI Full-Stack Engineer')) {
      fail(`${label} metadata.title does not carry the AI Full-Stack positioning: ${meta.title}`)
    }
    if (
      meta.description.includes('Frontend Developer specialized') ||
      meta.description.includes('Desenvolvedor Frontend especializado')
    ) {
      fail(`${label} metadata.description still carries the shipped Frontend Developer positioning`)
    }
    for (const keyword of ['ai', 'full-stack', 'llm']) {
      if (!meta.keywords.includes(keyword)) {
        fail(`${label} metadata.keywords does not carry ${keyword}`)
      }
    }
  }
  if (enMeta.title !== ptMeta.title) {
    fail('the two locales disagree on metadata.title')
  }
  const switchToLocale = (en.a11y as { switchToLocale: string }).switchToLocale
  if (!switchToLocale.includes('{language}')) {
    fail('a11y.switchToLocale is not a {language} template')
  }

  // ── Group 5: the toggle ──────────────────────────────────────────────────────────────────
  const toggle = stripComments(read(TOGGLE_FILE))
  for (const needle of [
    'routing.locales.map(',
    'role="group"',
    'aria-label',
    'aria-busy',
    'disabled={isPending || isChanging}',
    'index < routing.locales.length - 1',
    'router.push(pathname, { locale:',
  ]) {
    if (!toggle.includes(needle)) fail(`${TOGGLE_FILE} is missing ${needle}`)
  }
  if (count(toggle, 'aria-pressed') !== 1) {
    fail(`${TOGGLE_FILE} carries ${count(toggle, 'aria-pressed')} aria-pressed sites, expected exactly 1`)
  }
  for (const banned of [
    'Skeleton',
    'Spinner',
    'font-semibold',
    'text-sm',
    'font-medium',
    'duration-200',
    '`Switch to ',
  ]) {
    if (toggle.includes(banned)) fail(`${TOGGLE_FILE} still carries ${banned}`)
  }

  // ── Group 6: the error boundary's counted residual ───────────────────────────────────────
  const error = stripComments(read(ERROR_FILE))
  if (count(error, '\nimport ') + (error.startsWith('import ') ? 1 : 0) !== 0) {
    fail(`${ERROR_FILE} gained an import — the boundary must stay zero-dependency (T-7-18)`)
  }
  for (const literal of BOUNDARY_LITERALS) {
    if (count(error, literal) !== 1) {
      fail(`${ERROR_FILE} does not carry exactly one ${JSON.stringify(literal)} (found ${count(error, literal)})`)
    }
  }
  const boundary = stripComments(read(BOUNDARY_FILE))
  if (boundary.includes('NextIntlClientProvider')) {
    fail(`${BOUNDARY_FILE} was amended with a provider — the boundary pin is unamended`)
  }
  if (count(boundary, 'renderToStaticMarkup(') !== 2) {
    fail(`${BOUNDARY_FILE} no longer renders the module twice with no provider`)
  }

  // ── The routing default ──────────────────────────────────────────────────────────────────
  const locales = stripComments(read(LOCALES_FILE))
  if (!locales.includes(`DEFAULT_LOCALE: Locale = '${spec.meta.defaultLocale}'`)) {
    fail(`${LOCALES_FILE}'s DEFAULT_LOCALE does not equal the spec's meta.defaultLocale`)
  }
  if (!locales.includes("LOCALES = ['pt-BR', 'en'] as const")) {
    fail(`${LOCALES_FILE}'s LOCALES order changed`)
  }

  // ── The belt still has exactly one bare head ─────────────────────────────────────────────
  const css = stripComments(read(GLOBALS_FILE))
  if (count(css, '@media (prefers-reduced-motion: reduce)') !== 1) {
    fail(`${GLOBALS_FILE} carries ${count(css, '@media (prefers-reduced-motion: reduce)')} bare reduced-motion heads, expected exactly 1`)
  }

  // ── The runner carries exactly one i18n entry, appended ──────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-i18n.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-i18n.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-i18n keys ${enKeys.length} cover ${COVER.length} excluded ${EXCLUDED.length} parity true empty 0 metadataAi true toggleGroup true pressedSites 1 dividerConditional true boundaryLiterals ${BOUNDARY_LITERALS.length} boundaryImports 0 defaultLocale ${spec.meta.defaultLocale}`,
  )
}
