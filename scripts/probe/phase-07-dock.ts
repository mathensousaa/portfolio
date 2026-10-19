/**
 * The dock's committed evidence — HEADER-02/03's source clauses (D-01, D-06, D-07, D-08).
 *
 * Twelve clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The morph is a transition on one node.** `src/globals.css` declares a `transition` on
 *       `[data-dock-nav]` over `width`, `border-radius` and `transform`, the docked-state selector
 *       exists, and `dock.tsx` renders all three dock contents **always mounted** — no mount/unmount
 *       pair and no `display: none` (D-01, RESEARCH §Pattern 1). The `msBadge` was removed by the
 *       site owner's override, so the contents are the label, the progress bar and the CV icon.
 *    2. **The ease mirror cannot drift.** `--dock-morph-ease` equals `EASES.entrance.css`
 *       string-for-string and `--dock-morph-duration` is `380ms` (C12, the `--ease-ui` mechanism).
 *    3. **`DOCK_THEMES` is the closed three-key union, matching BOTH spec rows.** The two rows are
 *       deep-equal to each other (C11), and each surface's class string carries the token the spec
 *       names, resolved through a declared three-entry token map.
 *    4. **`DOCK_SECTIONS` tracks six shells, not seven.** Six entries, `hero` the single
 *       `index: null`, the footer absent, and each entry's `anchor`/`index` deep-equal to the
 *       matching `sections[]` row read from the spec at run time (RESEARCH Pitfall P3).
 *    5. **The theme tween's key safety.** `DOCK_THEME_PROPERTIES` is exactly the spec's two
 *       properties, `dock.tsx` **spreads** `DOCK_THEME_TWEEN` and carries no literal colour key
 *       inside the call, and `dock-constants.ts` carries no `gsap.` call at all — which is what
 *       keeps `phase-03-props.ts`'s positive allowlist green on correct code (Pitfall P2, C6).
 *    6. **The detector's contract, verbatim.** `ACTIVE_SECTION_ROOT_MARGIN`, `ACTIVE_SECTION_WRITES`,
 *       `SECTION_BG_VALUES`, the progress clamps and the fixed bar width (D-06).
 *    7. **The label.** `DOCK_LABEL_SEPARATOR` is its own literal with the about section's separator
 *       constant appearing **zero** times across the dock's two files, the index is zero-padded
 *       through `padStart(`, the label's flex/`min-width: 0`/ellipsis declarations exist with no
 *       `max-width` literal, and the section name resolves through `resolveLocalized(` (D-07, C13).
 *    8. **The tree-wide bans.** Zero `z-` utilities in the dock, zero `ScrollTrigger.create(` across
 *       the phase's files, zero `text-muted-foreground` in the dock's two files, and the three
 *       closed descriptor values (C7, A12).
 *    9. **The detector's shape.** `src/hooks/use-active-section.ts` reads `DOCK_SECTIONS` and
 *       `ACTIVE_SECTION_ROOT_MARGIN` (never inlined), builds exactly one `IntersectionObserver`
 *       inside the loop, calls `.disconnect()` at least twice, writes all four targets, narrows the
 *       background through `SECTION_BG_VALUES`, carries the ratio-map tie rule, and starts no frame
 *       source and no `matchMedia`. Both hooks exist under `src/hooks/` and **neither** exists under
 *       the charged `src/lib/motion/` (D-05, C10).
 *   10. **The progress write.** `src/hooks/use-scroll-progress.ts` attaches exactly one passive
 *       `scroll` listener writing the dock state, creates `gsap.quickSetter(` with `scaleX` and never
 *       `width`, and references neither `ui/progress`, `ScrollTrigger`, a second engine subscription
 *       nor a hand-rolled frame source. Zero `ScrollTrigger.create(` across the four phase files (C7).
 *   11. **The theme swap's key safety and its change guard.** The tween's own extracted key set is a
 *       subset of the two allowlists read **as text** out of `phase-03-props.ts`, and the change
 *       guard precedes the call (T-7-12, Pitfall P2).
 *   12. **The label, the progressbar and the colour prohibitions.** The index prefix and the
 *       separator are gated on one conditional, the wrapper carries `aria-valuenow`, the fill ref is
 *       attached, the fill indicator is `aria-hidden`, and the bar's fixed width is 96
 *       (D-07, A3, A11, A12, C13).
 *
 * Every expectation about copy and geometry is read out of `docs/mockup-spec.json` at run time. The
 * spec's `sections` collection is an **array of rows keyed by `id`**, so `find(row => row.id === …)`
 * is the only correct read; `components` is not an array, so it is never walked with `find(...)`.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The two modules it *requires* in process — `dock-constants.ts` and
 * `header-constants.ts` — are directive-free and runtime-import-free, which is why
 * `tsconfig.probe.json`'s `include` gains them (C9).
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The dock's section-local constants module — required in process (C9). */
const DOCK_CONSTANTS_FILE = 'src/components/sections/dock-constants.ts'
/** The header's section-local constants module — required in process (C9). */
const HEADER_CONSTANTS_FILE = 'src/components/sections/header-constants.ts'
/** The dock itself. */
const DOCK_FILE = 'src/components/sections/dock.tsx'
/** The data-layer module the two nav-less shells' names live in. */
const SECTIONS_FILE = 'src/lib/presentation/sections.ts'
/** The one shared node. */
const HEADER_FILE = 'src/components/sections/header.tsx'
/** The morphing child. */
const NAVBAR_FILE = 'src/components/sections/navbar.tsx'
/** The item leaf. */
const NAVBAR_LINK_FILE = 'src/components/sections/navbar-link.tsx'
/** The token surface the §3a variables and the morph blocks are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The ease registry the CSS mirror must equal. */
const EASES_FILE = 'src/lib/motion/eases.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

/** The dock's own files — the scope of the separator, colour and z-index bans. */
const DOCK_FILES: readonly string[] = [DOCK_FILE, DOCK_CONSTANTS_FILE]

/** The active-section detector — the six-observer hook, uncharged (D-05, C10). */
const ACTIVE_SECTION_HOOK_FILE = 'src/hooks/use-active-section.ts'
/** The dock-state writer and the bar's one write path, uncharged (D-05, C10). */
const SCROLL_PROGRESS_HOOK_FILE = 'src/hooks/use-scroll-progress.ts'
/** The two charged paths D-05 forbids either hook from living in. */
const FORBIDDEN_HOOK_FILES: readonly string[] = [
  'src/lib/motion/use-active-section.ts',
  'src/lib/motion/use-scroll-progress.ts',
]
/** The props probe whose own two allowlists this file mirrors as text (T-7-12). */
const PROPS_PROBE_FILE = 'scripts/probe/phase-03-props.ts'
/** The detector's three `data-*` targets plus the one custom property, verbatim (D-06). */
const DETECTOR_WRITE_TARGETS: readonly string[] = [
  'data-active',
  'data-bg',
  'data-dock-theme',
  '--p',
]
/** The four files the zero-new-`ScrollTrigger` clause is scoped to (C7). */
const TRIGGER_SCOPE_FILES: readonly string[] = [
  DOCK_FILE,
  HEADER_FILE,
  ACTIVE_SECTION_HOOK_FILE,
  SCROLL_PROGRESS_HOOK_FILE,
]

/** The whole phase's source surface — the scope of the `ScrollTrigger.create(` ban (C7). */
const PHASE_FILES: readonly string[] = [
  DOCK_FILE,
  DOCK_CONSTANTS_FILE,
  HEADER_CONSTANTS_FILE,
  SECTIONS_FILE,
  HEADER_FILE,
  NAVBAR_FILE,
  NAVBAR_LINK_FILE,
  'src/components/sections/about.tsx',
  'src/components/sections/skills.tsx',
  'src/components/sections/projects.tsx',
  'src/components/sections/experience.tsx',
  'src/components/sections/contact.tsx',
]

/** The three closed variant keys the spec's two rows are keyed by. */
const THEME_KEYS: readonly string[] = ['dark', 'green', 'cream']

/**
 * The declared three-entry token map: the spec's own token *names* to the CSS custom properties
 * this phase declares them as. Reading the spec's names through a declared map is what stops the
 * clause passing on an interpolated or hard-coded colour.
 */
const THEME_TOKENS: Record<string, string> = {
  navPillSurface: 'var(--nav-pill-surface)',
  ink: 'var(--primary-foreground)',
  primary: 'var(--primary)',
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

/** Drops **whole** comment lines — the `phase-06-contact.ts` precedent, re-implemented. */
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

/** Every occurrence count of a regex in a text. */
function matches(text: string, pattern: RegExp): number {
  return (text.match(pattern) || []).length
}

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** The balanced span from an opening delimiter, or -1. String and comment bodies are skipped. */
function matchingDelimiter(
  text: string,
  open: number,
  opening: string,
  closing: string,
): number {
  let depth = 0
  let i = open
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch
      i += 1
      while (i < text.length && text[i] !== quote) {
        if (text[i] === '\\') i += 1
        i += 1
      }
      i += 1
      continue
    }
    if (ch === '/' && text[i + 1] === '*') {
      const close = text.indexOf('*/', i + 2)
      i = close < 0 ? text.length : close + 2
      continue
    }
    if (ch === '/' && text[i + 1] === '/') {
      const close = text.indexOf('\n', i)
      i = close < 0 ? text.length : close + 1
      continue
    }
    if (ch === opening) depth += 1
    else if (ch === closing) {
      depth -= 1
      if (depth === 0) return i
    }
    i += 1
  }
  return -1
}

/** The brace-depth-zero object literals inside a call's argument text. */
function objectBodies(args: string): string[] {
  const bodies: string[] = []
  let i = 0
  let depth = 0
  while (i < args.length) {
    const ch = args[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch
      i += 1
      while (i < args.length && args[i] !== quote) {
        if (args[i] === '\\') i += 1
        i += 1
      }
      i += 1
      continue
    }
    if (ch === '{') {
      const close = matchingDelimiter(args, i, '{', '}')
      if (close < 0) break
      if (depth === 0) bodies.push(args.slice(i + 1, close))
      i = close + 1
      continue
    }
    if (ch === '(' || ch === '[') depth += 1
    else if (ch === ')' || ch === ']') depth -= 1
    i += 1
  }
  return bodies
}

/**
 * The top-level keys of an object body, mirroring `phase-03-props.ts`'s own key regex
 * (`/^([A-Za-z_$][\w$]*)\s*:/`, tested at brace depth zero).
 *
 * The regex cannot match a `...` spread, which is exactly why the spread shape keeps a
 * non-allowlisted property key out of the call.
 */
function objectKeys(body: string): string[] {
  const keys: string[] = []
  let i = 0
  let depth = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch
      i += 1
      while (i < body.length && body[i] !== quote) {
        if (body[i] === '\\') i += 1
        i += 1
      }
      i += 1
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') {
      depth += 1
      i += 1
      continue
    }
    if (ch === '}' || ch === ']' || ch === ')') {
      depth -= 1
      i += 1
      continue
    }
    if (depth === 0) {
      const match = /^([A-Za-z_$][\w$]*)\s*:/.exec(body.slice(i))
      if (match) {
        keys.push(match[1])
        i += match[0].length
        continue
      }
    }
    i += 1
  }
  return keys
}

/** Every key contributed by the tween calls whose head matches the needle, across one source text. */
function tweenCallKeys(source: string, needle: string): string[] {
  const keys: string[] = []
  let from = source.indexOf(needle)
  while (from !== -1) {
    const open = source.indexOf('(', from)
    if (open === -1) break
    const close = matchingDelimiter(source, open, '(', ')')
    if (close === -1) break
    for (const body of objectBodies(source.slice(open + 1, close))) {
      keys.push(...objectKeys(body))
    }
    from = source.indexOf(needle, close)
  }
  return keys
}

/**
 * A `readonly string[]` allowlist declared in `phase-03-props.ts`, read **as text**.
 *
 * Read rather than re-declared, so this clause cannot drift from the probe it protects: if the
 * props probe's allowlist changes, this one moves with it in the same commit (T-7-12).
 */
function allowlistFromPropsProbe(name: string): string[] {
  const source = read(PROPS_PROBE_FILE)
  const block = new RegExp(
    `${name}\\s*:\\s*readonly\\s+string\\[\\]\\s*=\\s*\\[([\\s\\S]*?)\\]`,
  ).exec(source)
  if (!block) fail(`${PROPS_PROBE_FILE} does not declare ${name} as a readonly string list`)
  const entries = [...block[1].matchAll(/'([^']+)'/g)].map((match) => match[1])
  if (entries.length === 0) {
    fail(`${PROPS_PROBE_FILE}'s ${name} could not be read — the mirrored clause would be vacuous`)
  }
  return entries
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: readonly { id?: string; anchor?: string; index?: string | null }[]
    components?: { header?: { docked?: { variants?: readonly Record<string, string>[] } } }
    interactionArchitecture?: {
      stateTransitions?: {
        dockTheme?: { variants?: readonly Record<string, string>[] }
      }
    }
  }

  const dockConstants =
    require('@/components/sections/dock-constants') as typeof import('@/components/sections/dock-constants')
  require('@/components/sections/header-constants')

  const css = stripComments(read(GLOBALS_FILE))
  const dock = stripComments(read(DOCK_FILE))
  const dockConstantsText = stripComments(read(DOCK_CONSTANTS_FILE))

  // ── 1. The morph is a transition on one node (D-01) ───────────────────────────────────────
  if (css.indexOf('[data-dock-nav]') === -1) {
    fail(`${GLOBALS_FILE} carries no [data-dock-nav] rule`)
  }
  if (!/\[data-dock-nav\][^{]*\{[^}]*transition/.test(css)) {
    fail(`${GLOBALS_FILE} declares no transition on [data-dock-nav] — the morph must be CSS`)
  }
  for (const property of ['width', 'border-radius', 'transform']) {
    if (!new RegExp(`transition:[^;]*${property}\\s+var\\(--dock-morph-duration\\)`).test(css)) {
      fail(`${GLOBALS_FILE}'s [data-dock-nav] transition does not cover ${property}`)
    }
  }
  if (!/\[data-dock-state=['"]?docked['"]?\]/.test(css)) {
    fail(`${GLOBALS_FILE} declares no docked-state selector`)
  }
  for (const attribute of ['data-dock-label', 'data-dock-progress', 'data-dock-icon']) {
    if (dock.indexOf(attribute) === -1) {
      fail(`${DOCK_FILE} does not render ${attribute} — all three dock contents are always mounted`)
    }
  }
  if (dock.indexOf('display: none') !== -1 || dock.indexOf('display:none') !== -1) {
    fail(`${DOCK_FILE} hides a dock content with display: none — the morph must not unmount anything`)
  }
  if (count(dock, 'data-dock-contents') !== 1) {
    fail(`${DOCK_FILE} carries ${count(dock, 'data-dock-contents')} contents roots, expected exactly one`)
  }

  // ── 2. The ease mirror and the morph duration (C12) ───────────────────────────────────────
  const easeRegistry = stripComments(read(EASES_FILE))
  const entranceCss = /entrance:\s*\{[^}]*css:\s*'([^']+)'/.exec(easeRegistry)
  if (!entranceCss) fail(`${EASES_FILE} declares no css member for the entrance ease`)
  const declaredEase = cssValue(css, '--dock-morph-ease')
  if (declaredEase !== entranceCss[1]) {
    fail(
      `${GLOBALS_FILE}'s --dock-morph-ease is "${declaredEase}", not the registry's EASES.entrance.css "${entranceCss[1]}" — the mirror has drifted`,
    )
  }
  const declaredDuration = cssValue(css, '--dock-morph-duration')
  if (declaredDuration !== '380ms') {
    fail(`${GLOBALS_FILE}'s --dock-morph-duration is "${declaredDuration}", expected 380ms (dockMorph.duration 0.38)`)
  }

  // ── 3. The closed three-key `DOCK_THEMES`, matching both spec rows (C11) ──────────────────
  const dockedVariants = spec.components?.header?.docked?.variants ?? []
  const themeVariants = spec.interactionArchitecture?.stateTransitions?.dockTheme?.variants ?? []
  if (dockedVariants.length !== 3 || themeVariants.length !== 3) {
    fail(
      `${SPEC_JSON}'s dock variant rows do not both carry three entries (docked ${dockedVariants.length}, dockTheme ${themeVariants.length})`,
    )
  }
  assertDeepEqual(
    `${SPEC_JSON}'s docked.variants vs dockTheme.variants (the two rows are identical)`,
    dockedVariants,
    themeVariants,
  )
  // The variant map is read from the module **as text**: `class-variance-authority@0.7.1`'s CommonJS
  // build returns the class-name function without attaching its `variants` map, so the runtime object
  // cannot be walked. The key-anchored regex below is what keeps the read specific — a `dark:` key
  // can only come from the variant map.
  const variantMatches = [
    ...dockConstantsText.matchAll(/\b(dark|green|cream):\s*'([^']*)'/g),
  ].map((match) => ({ key: match[1], classString: match[2] }))
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s DOCK_THEMES key set`,
    variantMatches.map((entry) => entry.key).sort(),
    [...THEME_KEYS].sort(),
  )
  for (const row of dockedVariants) {
    const surface = row.surface ?? ''
    const entry = variantMatches.find((candidate) => candidate.key === surface)
    if (!entry) {
      fail(`${DOCK_CONSTANTS_FILE}'s DOCK_THEMES carries no variant for the surface ${surface}`)
    }
    const classString = entry.classString
    for (const [name, tokenName] of [
      ['pillBackground', row.pillBackground],
      ['pillColor', row.pillColor],
    ] as const) {
      const token = String(tokenName ?? '').split(' ')[0]
      const expected = THEME_TOKENS[token]
      if (!expected) {
        fail(`${SPEC_JSON}'s ${surface}.${name} names the unknown token ${JSON.stringify(token)}`)
      }
      if (classString.indexOf(expected) === -1) {
        fail(
          `${DOCK_CONSTANTS_FILE}'s ${surface} variant does not carry ${expected} for the spec's ${name} (${token})`,
        )
      }
    }
    for (const derived of ['--dock-badge-background', '--dock-badge-color']) {
      if (classString.indexOf(derived) !== -1) {
        fail(
          `${DOCK_CONSTANTS_FILE}'s ${surface} variant still declares the removed badge property ${derived} — the msBadge was deleted, so the derived pair has no consumer`,
        )
      }
    }
  }
  for (const literal of ['#000', '#fff', 'oklch']) {
    if (dockConstantsText.indexOf(literal) !== -1) {
      fail(`${DOCK_CONSTANTS_FILE} writes the raw colour literal ${literal} — CONVENTIONS (b)`)
    }
  }

  // ── 4. `DOCK_SECTIONS` tracks six shells, not seven (Pitfall P3) ──────────────────────────
  const dockSections = dockConstants.DOCK_SECTIONS
  if (dockSections.length !== 6) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS carries ${dockSections.length} entries, expected 6`)
  }
  const nullIndexEntries = dockSections.filter((entry) => entry.index === dockConstants.DOCK_LABEL_NO_INDEX)
  if (nullIndexEntries.length !== 1) {
    fail(
      `${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS carries ${nullIndexEntries.length} null-index entries, expected exactly one (the hero)`,
    )
  }
  if (nullIndexEntries[0].id !== 'hero') {
    fail(`${DOCK_CONSTANTS_FILE}'s null-index entry is ${nullIndexEntries[0].id}, expected hero`)
  }
  if (dockConstantsText.indexOf('footer') !== -1) {
    fail(`${DOCK_CONSTANTS_FILE} names the footer, which carries no anchor and no id`)
  }
  for (const entry of dockSections) {
    const row = (spec.sections ?? []).find((candidate) => candidate.id === entry.id)
    if (!row) {
      fail(`${SPEC_JSON} carries no sections row with id ${JSON.stringify(entry.id)}`)
    }
    assertDeepEqual(
      `${DOCK_CONSTANTS_FILE}'s ${entry.id} anchor vs the spec's sections row`,
      entry.anchor,
      row.anchor,
    )
    assertDeepEqual(
      `${DOCK_CONSTANTS_FILE}'s ${entry.id} index vs the spec's sections row`,
      entry.index,
      row.index,
    )
  }
  const dockAnchors = dockSections.map((entry) => entry.anchor)
  for (const navItem of require('@/components/sections/header-constants').NAV_ITEMS as readonly {
    href: string
  }[]) {
    if (!dockAnchors.includes(navItem.href)) {
      fail(
        `${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS is not a superset of the nav's anchors — ${navItem.href} is missing`,
      )
    }
  }

  // ── 5. The theme tween's key safety (Pitfall P2, C6) ─────────────────────────────────────
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s DOCK_THEME_PROPERTIES`,
    [...dockConstants.DOCK_THEME_PROPERTIES],
    ['backgroundColor', 'color'],
  )
  if (dock.indexOf('...DOCK_THEME_TWEEN') === -1) {
    fail(
      `${DOCK_FILE} does not spread DOCK_THEME_TWEEN — a literal backgroundColor/color object makes this file a third violating entry in phase-03-props.ts`,
    )
  }
  if (dock.indexOf('backgroundColor:') !== -1 || dock.indexOf('color:') !== -1) {
    fail(`${DOCK_FILE} carries a literal colour key inside its tween call`)
  }
  if (dock.indexOf('gsap.to(') === -1) {
    fail(`${DOCK_FILE} does not call gsap.to( — the theme swap is a tween`)
  }
  if (dockConstantsText.indexOf('gsap.') !== -1) {
    fail(
      `${DOCK_CONSTANTS_FILE} carries a gsap call, so tweenConfigKeys() finds a head in the tween-key home`,
    )
  }
  if (dock.indexOf('EASES[DOCK_THEME_EASE]') === -1) {
    fail(`${DOCK_FILE} does not read the theme ease through the registry key`)
  }
  if (dock.indexOf('DOCK_THEME_DURATION_S') === -1) {
    fail(`${DOCK_FILE} does not read DOCK_THEME_DURATION_S`)
  }
  if (dockConstants.DOCK_THEME_EASE !== 'soft') {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_THEME_EASE is ${JSON.stringify(dockConstants.DOCK_THEME_EASE)}, expected 'soft'`)
  }
  if (dockConstants.DOCK_THEME_DURATION_S !== 0.3) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_THEME_DURATION_S is ${dockConstants.DOCK_THEME_DURATION_S}, expected 0.3`)
  }
  if (dockConstants.DOCK_ICON_GLYPH !== 'download') {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_ICON_GLYPH is ${JSON.stringify(dockConstants.DOCK_ICON_GLYPH)}, expected 'download'`)
  }

  // ── 6. The detector's contract, verbatim (D-06) ───────────────────────────────────────────
  if (dockConstants.ACTIVE_SECTION_ROOT_MARGIN !== '-45% 0px -45%') {
    fail(
      `${DOCK_CONSTANTS_FILE}'s ACTIVE_SECTION_ROOT_MARGIN is ${JSON.stringify(dockConstants.ACTIVE_SECTION_ROOT_MARGIN)}, not the spec's verbatim '-45% 0px -45%'`,
    )
  }
  assertDeepEqual(`${DOCK_CONSTANTS_FILE}'s ACTIVE_SECTION_WRITES`, dockConstants.ACTIVE_SECTION_WRITES, {
    active: 'data-active',
    bg: 'data-bg',
    progress: '--p',
  })
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s SECTION_BG_VALUES`,
    [...dockConstants.SECTION_BG_VALUES],
    [...THEME_KEYS],
  )
  if (dockConstants.PROGRESS_MIN !== 0 || dockConstants.PROGRESS_MAX !== 1) {
    fail(
      `${DOCK_CONSTANTS_FILE}'s progress clamps are ${dockConstants.PROGRESS_MIN}/${dockConstants.PROGRESS_MAX}, expected 0/1`,
    )
  }
  if (dockConstants.DOCK_PROGRESS_WIDTH_PX !== 96) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_PROGRESS_WIDTH_PX is ${dockConstants.DOCK_PROGRESS_WIDTH_PX}, expected 96`)
  }

  // ── 7. The label (D-07, C13) ──────────────────────────────────────────────────────────────
  const separatorCount = DOCK_FILES.reduce(
    (total, file) => total + count(stripComments(read(file)), 'EYEBROW_SEPARATOR'),
    0,
  )
  if (separatorCount !== 0) {
    fail(
      `the dock's two files name the about section's separator constant ${separatorCount} time(s) — the dock owns its own literal (C13)`,
    )
  }
  if (count(dockConstantsText, "DOCK_LABEL_SEPARATOR = ' · '") !== 1) {
    fail(
      `${DOCK_CONSTANTS_FILE} does not declare DOCK_LABEL_SEPARATOR as its own ' · ' literal exactly once`,
    )
  }
  if (dockConstants.DOCK_LABEL_INDEX_PAD !== 2) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_LABEL_INDEX_PAD is ${dockConstants.DOCK_LABEL_INDEX_PAD}, expected 2`)
  }
  if (dock.indexOf('padStart(') === -1) {
    fail(`${DOCK_FILE} does not zero-pad the label index through padStart(`)
  }
  for (const declaration of ['min-w-0', 'grow', 'truncate']) {
    if (dock.indexOf(declaration) === -1) {
      fail(`${DOCK_FILE}'s label does not carry the ${declaration} declaration (rows 34, 39)`)
    }
  }
  if (/max-w-\[/.test(dock)) {
    fail(`${DOCK_FILE} carries a max-width literal on the label — min-width: 0 and ellipsis are the mechanism`)
  }
  if (dock.indexOf('resolveLocalized(') === -1) {
    fail(`${DOCK_FILE} does not resolve the label through resolveLocalized(`)
  }
  if (dock.indexOf('SECTION_LABELS') === -1) {
    fail(`${DOCK_FILE} does not read SECTION_LABELS for the two shells with no nav item`)
  }
  if (dock.indexOf('NAV_ITEMS') === -1) {
    fail(`${DOCK_FILE} does not resolve the four nav-backed labels from NAV_ITEMS`)
  }
  const sectionsModule = stripComments(read(SECTIONS_FILE))
  if (sectionsModule.indexOf('SECTION_LABELS') === -1) {
    fail(`${SECTIONS_FILE} does not export SECTION_LABELS`)
  }
  if (count(sectionsModule, "':") === 0) {
    fail(`${SECTIONS_FILE}'s SECTION_LABELS declares no bilingual entry`)
  }

  // ── 8. The tree-wide bans and the closed descriptor values (C7, A12) ──────────────────────
  if (matches(dock, /(^|[^a-zA-Z-])z-\d/) !== 0) {
    fail(`${DOCK_FILE} carries a z- utility — the dock is a child of the chrome, not a layer`)
  }
  for (const file of DOCK_FILES) {
    if (stripComments(read(file)).indexOf('text-muted-foreground') !== -1) {
      fail(`${file} writes text-muted-foreground, which measures 1.70:1 on the pill (A12)`)
    }
  }
  for (const file of PHASE_FILES) {
    const stripped = stripComments(read(file))
    if (stripped.indexOf('ScrollTrigger.create(') !== -1) {
      fail(`${file} creates a ScrollTrigger — this phase's trigger budget is zero new triggers (C7)`)
    }
    if (stripped.indexOf('gsap.registerPlugin') !== -1) {
      fail(`${file} registers a plugin — the registered set stays exactly {ScrollTrigger, SplitText}`)
    }
  }

  // ── 9. The detector's shape (D-06, C10) ───────────────────────────────────────────────────
  for (const hookFile of [ACTIVE_SECTION_HOOK_FILE, SCROLL_PROGRESS_HOOK_FILE]) {
    if (!existsSync(join(process.cwd(), hookFile))) {
      fail(
        `${hookFile} does not exist — D-05 routes both hooks to src/hooks/, outside the charged path`,
      )
    }
  }
  for (const forbidden of FORBIDDEN_HOOK_FILES) {
    if (existsSync(join(process.cwd(), forbidden))) {
      fail(
        `${forbidden} exists — the spec's charged path is overridden by the 85-byte routing rule (D-05, C10)`,
      )
    }
  }
  const activeSection = stripComments(read(ACTIVE_SECTION_HOOK_FILE))
  if (activeSection.indexOf('DOCK_SECTIONS') === -1) {
    fail(`${ACTIVE_SECTION_HOOK_FILE} does not read DOCK_SECTIONS — the section list is the observer source`)
  }
  if (activeSection.indexOf('ACTIVE_SECTION_ROOT_MARGIN') === -1) {
    fail(`${ACTIVE_SECTION_HOOK_FILE} does not read ACTIVE_SECTION_ROOT_MARGIN`)
  }
  if (activeSection.indexOf('-45% 0px -45%') !== -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} inlines the root margin instead of reading the spec's constant`,
    )
  }
  const observerCount = count(activeSection, 'new IntersectionObserver(')
  if (observerCount !== 1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} constructs ${observerCount} IntersectionObserver instances — exactly one is built inside the loop over DOCK_SECTIONS`,
    )
  }
  const disconnectCount = count(activeSection, '.disconnect()')
  if (disconnectCount < 2) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} calls disconnect() ${disconnectCount} time(s) — the rule is disconnect() in BOTH the callback and the cleanup, or Strict Mode leaves twelve observers`,
    )
  }
  for (const target of DETECTOR_WRITE_TARGETS) {
    if (activeSection.indexOf(target) === -1) {
      fail(`${ACTIVE_SECTION_HOOK_FILE} does not write ${target}`)
    }
  }
  if (activeSection.indexOf('SECTION_BG_VALUES') === -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} does not narrow the background through the closed SECTION_BG_VALUES alphabet`,
    )
  }
  if (activeSection.indexOf('ratios.current') === -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} keeps no per-index ratio map — a single callback's isIntersecting cannot resolve the tie`,
    )
  }
  if (
    activeSection.indexOf('ratio > 0') === -1 ||
    activeSection.indexOf('ratio >= best') === -1
  ) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} does not carry the deterministic tie rule — the greatest non-zero ratio, and on a tie the later section`,
    )
  }
  if (activeSection.indexOf('requestAnimationFrame(') !== -1) {
    fail(`${ACTIVE_SECTION_HOOK_FILE} starts a frame source of its own`)
  }
  if (activeSection.indexOf('matchMedia') !== -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} opens a matchMedia — usePrefersReducedMotion() is the one reader, and this hook has no reason to consult it`,
    )
  }

  // ── 10. The progress write (D-06, C7) ─────────────────────────────────────────────────────
  const scrollProgress = stripComments(read(SCROLL_PROGRESS_HOOK_FILE))
  const scrollListeners = count(scrollProgress, "addEventListener('scroll'")
  if (scrollListeners !== 1) {
    fail(
      `${SCROLL_PROGRESS_HOOK_FILE} attaches ${scrollListeners} scroll listeners — the dock state has one writer`,
    )
  }
  if (!/addEventListener\('scroll',[^)]*(SCROLL_LISTENER_OPTIONS|passive: true)/.test(scrollProgress)) {
    fail(
      `${SCROLL_PROGRESS_HOOK_FILE} attaches the scroll listener without a passive options object — the listener must be registered passive, not merely declared so`,
    )
  }
  if (scrollProgress.indexOf('dockState') === -1) {
    fail(`${SCROLL_PROGRESS_HOOK_FILE} does not write the dock state attribute`)
  }
  if (scrollProgress.indexOf('DOCK_TRIGGER_PX') === -1) {
    fail(`${SCROLL_PROGRESS_HOOK_FILE} does not read DOCK_TRIGGER_PX — the crossing is the spec's 80px`)
  }
  if (scrollProgress.indexOf('gsap.quickSetter(') === -1) {
    fail(`${SCROLL_PROGRESS_HOOK_FILE} does not call gsap.quickSetter(`)
  }
  if (scrollProgress.indexOf("'scaleX'") === -1 && scrollProgress.indexOf('"scaleX"') === -1) {
    fail(`${SCROLL_PROGRESS_HOOK_FILE} does not pass scaleX to the quickSetter`)
  }
  if (/quickSetter\([^)]*'width'/.test(scrollProgress)) {
    fail(
      `${SCROLL_PROGRESS_HOOK_FILE} passes width to the quickSetter — the bar is fixed-width and only scaleX may be written`,
    )
  }
  for (const banned of [
    'ui/progress',
    'ScrollTrigger',
    "lenis.on('scroll'",
    'requestAnimationFrame(',
  ]) {
    if (scrollProgress.indexOf(banned) !== -1) {
      fail(
        `${SCROLL_PROGRESS_HOOK_FILE} references ${banned} — the writer is a passive window listener, not a second engine subscription and not a trigger`,
      )
    }
  }
  for (const file of TRIGGER_SCOPE_FILES) {
    if (stripComments(read(file)).indexOf('ScrollTrigger.create(') !== -1) {
      fail(`${file} creates a ScrollTrigger — this phase's new-trigger budget is zero (C7)`)
    }
  }

  // ── 11. The theme swap's key safety and its change guard (T-7-12, Pitfall P2) ─────────────
  const animatedProperties = allowlistFromPropsProbe('ANIMATED_PROPERTY_ALLOWLIST')
  const nonPropertyKeys = allowlistFromPropsProbe('NON_PROPERTY_CONFIG_KEYS')
  const allowedTweenKeys = new Set([...animatedProperties, ...nonPropertyKeys])
  const tweenKeys = tweenCallKeys(dock, 'gsap.to(')
  if (tweenKeys.length === 0) {
    fail(
      `${DOCK_FILE}'s gsap.to( call contributes no readable key — the mirrored allowlist clause would be vacuous`,
    )
  }
  const offendingKeys = tweenKeys.filter((key) => !allowedTweenKeys.has(key))
  if (offendingKeys.length > 0) {
    fail(
      `${DOCK_FILE}'s tween keys ${JSON.stringify(offendingKeys)} are outside ${PROPS_PROBE_FILE}'s own two allowlists (${animatedProperties.length} animated + ${nonPropertyKeys.length} config) — the vars object did not spread`,
    )
  }
  const guardAt = dock.indexOf('appliedTheme.current === bg')
  const tweenAt = dock.indexOf('gsap.to(')
  if (dock.indexOf('appliedTheme') === -1 || dock.indexOf('useRef<') === -1) {
    fail(
      `${DOCK_FILE} holds no useRef tracking the previously applied theme — the tween would fire on every render`,
    )
  }
  if (guardAt === -1 || tweenAt === -1 || guardAt > tweenAt) {
    fail(
      `${DOCK_FILE}'s change guard does not precede the tween — the theme tween must fire at most once per section change`,
    )
  }

  // ── 12. The label, the progressbar and the colour prohibitions (D-07, A3, A11, A12, C13) ──
  const indexBranchStart = dock.indexOf('entry.index === null')
  const labelAt = dock.indexOf('{label}')
  if (indexBranchStart === -1 || labelAt === -1 || labelAt < indexBranchStart) {
    fail(
      `${DOCK_FILE} does not gate the index prefix on entry.index === null — the hero's label must render the name alone`,
    )
  }
  const indexBranch = dock.slice(indexBranchStart, labelAt)
  if (indexBranch.indexOf('padStart(') === -1) {
    fail(`${DOCK_FILE} does not zero-pad the label index inside the index branch`)
  }
  if (indexBranch.indexOf('DOCK_LABEL_SEPARATOR') === -1) {
    fail(
      `${DOCK_FILE} renders the separator outside the index branch — the prefix and the separator must be omitted together`,
    )
  }
  if (count(dock.slice(dock.indexOf('return (')), 'DOCK_LABEL_SEPARATOR') !== 1) {
    fail(
      `${DOCK_FILE} names DOCK_LABEL_SEPARATOR ${count(dock.slice(dock.indexOf('return (')), 'DOCK_LABEL_SEPARATOR')} times in its markup — the separator has one render site`,
    )
  }
  if (dock.indexOf('NAV_ITEMS.find(') === -1) {
    fail(`${DOCK_FILE} does not resolve the nav-backed labels from NAV_ITEMS.find(`)
  }
  if (dock.indexOf('fillRef') === -1) {
    fail(`${DOCK_FILE} does not attach the fill ref — the quickSetter has no element without it`)
  }
  const progressbarAt = dock.indexOf('role="progressbar"')
  if (progressbarAt === -1) {
    fail(`${DOCK_FILE} carries no role="progressbar" wrapper`)
  }
  if (dock.slice(progressbarAt, progressbarAt + 400).indexOf('aria-valuenow') === -1) {
    fail(
      `${DOCK_FILE}'s progressbar wrapper carries no aria-valuenow — the accessible value lives on the wrapper, not the 3px track (A3)`,
    )
  }
  for (const [label, marker, window] of [
    ['indicator', 'ref={fillRef}', 200],
  ] as const) {
    const at = dock.indexOf(marker)
    if (at === -1) {
      fail(`${DOCK_FILE} renders no ${marker}`)
    }
    if (dock.slice(at, at + window).indexOf('aria-hidden="true"') === -1) {
      fail(`${DOCK_FILE}'s ${label} is not aria-hidden (A11)`)
    }
  }
  const progressWidth = dockConstants.DOCK_PROGRESS_WIDTH_PX
  if (progressWidth !== 96) {
    fail(
      `${DOCK_CONSTANTS_FILE}'s DOCK_PROGRESS_WIDTH_PX is ${progressWidth}, expected 96 — the bar is fixed-width (rows 34, 39)`,
    )
  }
  for (const declaration of ['min-w-0', 'truncate']) {
    if (dock.indexOf(declaration) === -1) {
      fail(`${DOCK_FILE}'s label does not carry the ${declaration} declaration`)
    }
  }

  // ── The runner carries exactly one dock entry, appended ──────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-dock.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-dock.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-dock sections ${dockSections.length} nullIndex 1 themes ${JSON.stringify(variantMatches.map((entry) => entry.key).sort())} morphEase ${declaredEase} morphDuration ${declaredDuration} themeProps ${JSON.stringify([...dockConstants.DOCK_THEME_PROPERTIES])} rootMargin ${JSON.stringify(dockConstants.ACTIVE_SECTION_ROOT_MARGIN)} progressWidth ${dockConstants.DOCK_PROGRESS_WIDTH_PX} separatorOwn true zUtils 0 triggers 0 observers ${observerCount} disconnects ${disconnectCount} scrollListeners ${scrollListeners} tweenKeys ${JSON.stringify(tweenKeys.sort())} hooks 2 chargedHookPaths 0`,
  )
}
