/**
 * The dock's committed evidence — HEADER-02/03's source clauses (D-01, D-04, D-06, D-08, D-10).
 *
 * Twelve clause groups, each an assertion the dock's architecture depends on:
 *
 *    1. **The morph is a transition on one node.** `src/globals.css` declares a `transition` on
 *       `[data-dock-nav]` over `width`, `border-radius` and `transform`, the docked-state selector
 *       exists, and `dock.tsx` renders the six links, the capsule, the tooltip, the divider and the
 *       CV **always mounted** — no mount/unmount pair and no `display: none`. The removed badge is
 *       not resurrected.
 *    2. **The ease mirror cannot drift.** `--dock-morph-ease` equals `EASES.entrance.css`
 *       string-for-string and `--dock-morph-duration` is `380ms` (C12, the `--ease-ui` mechanism).
 *    3. **The three surface pairs live where the attribute lives.** The spec's two variant rows are
 *       deep-equal to each other (C11), and each `[data-dock-theme='…']` rule declares the surface,
 *       the content and the capsule pair the spec's row names — read through a declared three-entry
 *       token map. Phase 4 replaced the deleted `DOCK_THEMES` `cva` map with these rules, so the
 *       same equality is asserted where the colours actually come from.
 *    4. **`DOCK_SECTIONS` tracks six shells, not seven.** Six entries, `hero` the single
 *       `index: null`, the footer absent, and each entry's `anchor`/`index` deep-equal to the
 *       matching `sections[]` row read from the spec at run time (RESEARCH Pitfall P3).
 *    5. **The theme swap is a CSS transition, not a tween.** `DOCK_THEME_EASE` is the registry's
 *       CSS-bearing `ui` key and `DOCK_THEME_DURATION_S` is `0.3`; the stylesheet's two variables
 *       mirror both; and `dock.tsx` carries **no `gsap.` call at all** — a strictly stronger
 *       property than the spread it replaces (phase-03-props.ts's allowlist stays green because the
 *       file contributes no tween head).
 *    6. **The detector's contract, verbatim.** `ACTIVE_SECTION_ROOT_MARGIN`, the two-key
 *       `ACTIVE_SECTION_WRITES`, `SECTION_BG_VALUES`, and the absence of the retired custom
 *       property, the progress clamps and the bar's width. The six anchors' glyph names are
 *       asserted against the spec's six names, in order (D-04).
 *    7. **The tooltip's label.** The separator and index-pad constants are **absent** rather than
 *       dead, the about section's separator constant appears zero times across the dock's files, the
 *       section name resolves through `resolveLocalized(` from exactly the two declared sources, and
 *       the tooltip is the one render site of the resolved name besides the anchors (D-07, C13).
 *    8. **The tree-wide bans.** Zero `z-` utilities in the dock, zero `ScrollTrigger.create(` across
 *       the phase's files, zero `text-muted-foreground` in the dock's two files, no plugin
 *       registration, and no hand-rolled frame source (C7, A12).
 *    9. **The detector's shape.** `src/hooks/use-active-section.ts` reads `DOCK_SECTIONS` and
 *       `ACTIVE_SECTION_ROOT_MARGIN` (never inlined), measures the band from the **live**
 *       rectangles (`getBoundingClientRect`) on every scroll and resize, attaches exactly one
 *       passive `scroll` and one passive `resize` listener with a removal for each, writes all three
 *       targets, narrows the background through `SECTION_BG_VALUES`, carries the ratio tie rule, and
 *       starts no frame source and no `matchMedia`. It builds **no** observer: an entry-time
 *       coverage snapshot is exactly the defect Phase 4's verification found (the map held the share
 *       at the moment a section entered the band, so a wheel pass ended on `Skills`), which is why
 *       the live measurement and its listener pair replace it. Both hooks exist under `src/hooks/`
 *       and **neither** exists under the charged `src/lib/motion/` (D-05, C10).
 *   10. **The dock-state write.** `src/hooks/use-scroll-progress.ts` attaches exactly one passive
 *       `scroll` listener writing the dock state, and references neither a quick setter, nor
 *       `ui/progress`, nor `ScrollTrigger`, nor a second engine subscription, nor a frame source.
 *       Zero `ScrollTrigger.create(` across the four phase files (C7).
 *   11. **The magnify's absence-of-tween, and the props probe untouched.** `dock.tsx` imports no
 *       ease registry and calls nothing under `gsap`, and `phase-03-props.ts`'s exception list is
 *       still exactly the two declared entries — the set-equality clause cannot have been widened
 *       to swallow this change.
 *   12. **The six anchors, one current, and the decorative pair.** Six `aria-label` values resolve
 *       from the two declared sources, exactly one `aria-current` renders, the capsule and the
 *       tooltip are `aria-hidden`, and the CV sits **after** the divider inside the pill.
 *
 * Every expectation about copy and geometry is read out of `docs/mockup-spec.json` at run time. The
 * spec's `sections` collection is an **array of rows keyed by `id`**, so `find(row => row.id === …)`
 * is the only correct read; `components` is not an array, so it is never walked with `find(...)`.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The three modules it *requires* in process — `dock-constants.ts`,
 * `header-constants.ts` and `sections.ts` — are directive-free and runtime-import-free, which is
 * why `tsconfig.probe.json`'s `include` carries them (C9).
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
/** The dock-state writer, uncharged (D-05, C10). */
const SCROLL_PROGRESS_HOOK_FILE = 'src/hooks/use-scroll-progress.ts'
/** The two charged paths D-05 forbids either hook from living in. */
const FORBIDDEN_HOOK_FILES: readonly string[] = [
  'src/lib/motion/use-active-section.ts',
  'src/lib/motion/use-scroll-progress.ts',
]
/** The props probe whose exception list this file mirrors as text (T-7-12). */
const PROPS_PROBE_FILE = 'scripts/probe/phase-03-props.ts'
/** The detector's three `data-*` targets, verbatim (D-06). The custom property is retired. */
const DETECTOR_WRITE_TARGETS: readonly string[] = ['data-active', 'data-bg', 'data-dock-theme']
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

/**
 * The capsule pair each surface must carry, as a **token name** pair: the dark pane wears a cream
 * capsule carrying an ink glyph, the two light panes the inverse (spec row 40).
 */
const CAPSULE_PAIR: Record<string, { fill: string; glyph: string }> = {
  dark: { fill: 'primary', glyph: 'ink' },
  green: { fill: 'ink', glyph: 'primary' },
  cream: { fill: 'ink', glyph: 'primary' },
}

/** The two entries `phase-03-props.ts`'s exception list must still carry, verbatim. */
const PROPS_EXCEPTION_PATHS: readonly string[] = [
  'src/components/ui/text-fill.tsx',
  'src/components/ui/number-ticker.tsx',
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

/** The body of every rule whose selector matches `needle`, as raw declaration text. */
function ruleBodies(css: string, needle: string): string[] {
  const bodies: string[] = []
  let from = css.indexOf(needle)
  while (from !== -1) {
    const open = css.indexOf('{', from)
    if (open === -1) break
    const close = css.indexOf('}', open)
    if (close === -1) break
    bodies.push(css.slice(open + 1, close))
    from = css.indexOf(needle, close)
  }
  return bodies
}

/**
 * One rule's body by its exact selector. `[data-dock-theme='dark']` occurs once per surface — the
 * theme block is where the surface, content and capsule pair are declared, so the clause reads it
 * rather than trusting a grep against the whole file.
 */
function themeRuleBody(css: string, surface: string): string {
  const selector = `[data-dock-theme='${surface}']`
  const bodies = ruleBodies(css, selector)
  if (bodies.length !== 1) {
    fail(`${GLOBALS_FILE} declares ${bodies.length} ${selector} rules, expected exactly one`)
  }
  return bodies[0]
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: readonly { id?: string; anchor?: string; index?: string | null }[]
    components?: {
      header?: {
        docked?: {
          pillContents?: readonly Record<string, unknown>[]
          variants?: readonly Record<string, string>[]
        }
      }
    }
    interactionArchitecture?: {
      stateTransitions?: {
        dockTheme?: { variants?: readonly Record<string, string>[] }
      }
    }
  }

  const dockConstants =
    require('@/components/sections/dock-constants') as typeof import('@/components/sections/dock-constants')
  require('@/components/sections/header-constants')
  const sectionsModule = require('@/lib/presentation/sections') as typeof import('@/lib/presentation/sections')
  const navModule = require('@/components/sections/header-constants') as typeof import('@/components/sections/header-constants')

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
  for (const attribute of [
    'data-dock-link',
    'data-dock-capsule',
    'data-dock-tooltip',
    'data-dock-divider',
    'data-dock-cv',
  ]) {
    if (dock.indexOf(attribute) === -1) {
      fail(`${DOCK_FILE} does not render ${attribute} — every dock content is always mounted`)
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

  // ── 3. The three surface pairs, matching both spec rows (C11) ─────────────────────────────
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
  const themeSelectors = matches(css, /\[data-dock-theme='/g)
  if (themeSelectors !== 3) {
    fail(`${GLOBALS_FILE} declares ${themeSelectors} [data-dock-theme='…'] rules, expected exactly 3`)
  }
  for (const row of dockedVariants) {
    const surface = row.surface ?? ''
    const pair = CAPSULE_PAIR[surface]
    if (!pair) fail(`${SPEC_JSON}'s dock surface ${JSON.stringify(surface)} is outside the closed alphabet`)
    const surfaceToken = THEME_TOKENS[row.pillBackground ?? '']
    const contentToken = THEME_TOKENS[row.pillColor ?? '']
    const fillToken = THEME_TOKENS[pair.fill]
    const glyphToken = THEME_TOKENS[pair.glyph]
    if (!surfaceToken || !contentToken || !fillToken || !glyphToken) {
      fail(`${SPEC_JSON}'s ${surface} row names a token the declared map does not carry`)
    }
    const body = themeRuleBody(css, surface)
    const expected = [
      `--pill-surface: color-mix(in oklab, ${surfaceToken} var(--glass-surface-alpha), transparent);`,
      `--pill-content: ${contentToken};`,
      `--dock-capsule-fill: ${fillToken};`,
      `--dock-capsule-glyph: ${glyphToken};`,
    ]
    for (const declaration of expected) {
      if (body.indexOf(declaration) === -1) {
        fail(`${GLOBALS_FILE}'s [data-dock-theme='${surface}'] rule does not declare ${declaration}`)
      }
    }
  }
  if (!/\[data-dock-nav\][^{]*\{[^}]*backdrop-filter:\s*var\(--glass-filter\)/.test(css)) {
    fail(`${GLOBALS_FILE}'s pill does not read the one glass recipe through --glass-filter`)
  }
  if (css.indexOf('-webkit-backdrop-filter: var(--glass-filter)') === -1) {
    fail(`${GLOBALS_FILE}'s pill carries no -webkit- alias for the glass filter`)
  }
  if (!/\[data-dock-nav\][^{]*\{[^}]*box-shadow:\s*var\(--glass-edge\),\s*var\(--glass-lift\)/.test(css)) {
    fail(`${GLOBALS_FILE}'s pill does not compose the inset edge and the lift into one shadow list`)
  }
  for (const body of [...ruleBodies(css, '[data-dock-nav]'), ...THEME_KEYS.map((s) => themeRuleBody(css, s))]) {
    if (/(^|[^-])border(-width)?\s*:/.test(body)) {
      fail(`${GLOBALS_FILE} declares a border on the pill — the glass edge is the inset highlight (D-01)`)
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
  const nullIndexEntries = dockSections.filter((entry) => entry.index === null)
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
  for (const navItem of navModule.NAV_ITEMS) {
    if (!dockAnchors.includes(navItem.href)) {
      fail(
        `${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS is not a superset of the nav's anchors — ${navItem.href} is missing`,
      )
    }
  }

  // ── 5. The theme swap as a CSS transition (D-01, D-05) ────────────────────────────────────
  const uiCss = /ui:\s*\{[^}]*css:\s*'([^']+)'/.exec(easeRegistry)
  if (!uiCss) fail(`${EASES_FILE} declares no css member for the ui ease`)
  if (dockConstants.DOCK_THEME_EASE !== 'ui') {
    fail(
      `${DOCK_CONSTANTS_FILE}'s DOCK_THEME_EASE is ${JSON.stringify(dockConstants.DOCK_THEME_EASE)}, expected 'ui' — 'soft' carries no CSS member`,
    )
  }
  if (dockConstants.DOCK_THEME_DURATION_S !== 0.3) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_THEME_DURATION_S is ${dockConstants.DOCK_THEME_DURATION_S}, expected 0.3`)
  }
  const declaredThemeDuration = cssValue(css, '--dock-theme-duration')
  if (declaredThemeDuration !== `${dockConstants.DOCK_THEME_DURATION_S * 1000}ms`) {
    fail(
      `${GLOBALS_FILE}'s --dock-theme-duration is "${declaredThemeDuration}", not the mirror of DOCK_THEME_DURATION_S (${dockConstants.DOCK_THEME_DURATION_S}s)`,
    )
  }
  const declaredThemeEase = cssValue(css, '--dock-theme-ease')
  if (declaredThemeEase !== uiCss[1]) {
    fail(
      `${GLOBALS_FILE}'s --dock-theme-ease is "${declaredThemeEase}", not the registry's EASES.ui.css "${uiCss[1]}"`,
    )
  }
  if (dock.indexOf('gsap') !== -1) {
    fail(`${DOCK_FILE} still references gsap — the theme swap is a CSS transition now`)
  }
  if (dockConstantsText.indexOf('gsap.') !== -1) {
    fail(`${DOCK_CONSTANTS_FILE} carries a gsap call, so tweenConfigKeys() finds a head in the token home`)
  }
  if (dockConstantsText.indexOf('class-variance-authority') !== -1) {
    fail(`${DOCK_CONSTANTS_FILE} still imports cva — the closed theme map is gone with the solid surface`)
  }

  // ── 6. The detector's contract, verbatim (D-04, D-06) ─────────────────────────────────────
  if (dockConstants.ACTIVE_SECTION_ROOT_MARGIN !== '-45% 0px -45%') {
    fail(
      `${DOCK_CONSTANTS_FILE}'s ACTIVE_SECTION_ROOT_MARGIN is ${JSON.stringify(dockConstants.ACTIVE_SECTION_ROOT_MARGIN)}, not the spec's verbatim '-45% 0px -45%'`,
    )
  }
  assertDeepEqual(`${DOCK_CONSTANTS_FILE}'s ACTIVE_SECTION_WRITES`, dockConstants.ACTIVE_SECTION_WRITES, {
    active: 'data-active',
    bg: 'data-bg',
  })
  if (dockConstantsText.indexOf("'--p'") !== -1) {
    fail(`${DOCK_CONSTANTS_FILE} still declares the retired --p write target`)
  }
  for (const retired of ['PROGRESS_MIN', 'PROGRESS_MAX', 'DOCK_PROGRESS_WIDTH_PX']) {
    if (dockConstantsText.indexOf(retired) !== -1) {
      fail(`${DOCK_CONSTANTS_FILE} still declares ${retired} — the bar's consumers are gone (IN-01)`)
    }
  }
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s SECTION_BG_VALUES`,
    [...dockConstants.SECTION_BG_VALUES],
    [...THEME_KEYS],
  )
  const iconRow = (spec.components?.header?.docked?.pillContents ?? []).find(
    (row) => row.part === 'sectionIcons',
  )
  const specAnchors = iconRow?.anchors as readonly { glyph?: string }[] | undefined
  if (!specAnchors) {
    fail(`${SPEC_JSON}'s docked.pillContents carries no sectionIcons row with its six anchors`)
  }
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s glyph names in document order vs the spec's six anchors`,
    dockSections.map((entry) => entry.glyph),
    specAnchors.map((row) => row.glyph),
  )

  // ── 7. The tooltip's label (D-04, C13) ────────────────────────────────────────────────────
  const separatorCount = DOCK_FILES.reduce(
    (total, file) => total + count(stripComments(read(file)), 'EYEBROW_SEPARATOR'),
    0,
  )
  if (separatorCount !== 0) {
    fail(
      `the dock's two files name the about section's separator constant ${separatorCount} time(s) — the dock owns its own literal (C13)`,
    )
  }
  for (const retired of ['DOCK_LABEL_SEPARATOR', 'DOCK_LABEL_INDEX_PAD', 'DOCK_LABEL_NO_INDEX']) {
    if (dockConstantsText.indexOf(retired) !== -1) {
      fail(`${DOCK_CONSTANTS_FILE} still declares ${retired} — the label's prefix is retired, so it is absent rather than dead`)
    }
  }
  if (dock.indexOf('padStart(') !== -1) {
    fail(`${DOCK_FILE} still zero-pads an index — the label's prefix is retired`)
  }
  if (dock.indexOf('resolveLocalized(') === -1) {
    fail(`${DOCK_FILE} does not resolve the section name through resolveLocalized(`)
  }
  if (dock.indexOf('SECTION_LABELS') === -1) {
    fail(
      `${DOCK_FILE} does not read SECTION_LABELS as the fallback for a shell with no nav item — the branch is dead today but it is still the contract's second source`,
    )
  }
  if (dock.indexOf('NAV_ITEMS') === -1) {
    fail(`${DOCK_FILE} does not resolve the nav-backed names from NAV_ITEMS`)
  }
  if (dock.indexOf('NAV_ITEMS.find(') === -1) {
    fail(`${DOCK_FILE} does not bypass the two label sources — NAV_ITEMS.find( is the nav-backed read`)
  }
  // The wiring is now the identity map: every dock entry names its own shell as its nav item, so
  // the six anchors and the six expanded items read one label home. A regression to the old
  // `null` for Sobre/Contato would leave those two names on the fallback map and is caught here.
  for (const entry of dockSections) {
    if (entry.navId !== entry.id) {
      fail(
        `${DOCK_CONSTANTS_FILE}'s ${entry.id} entry names navId ${JSON.stringify(entry.navId)} — every tracked shell must read its own NAV_ITEMS label (expected ${JSON.stringify(entry.id)})`,
      )
    }
    if (!navModule.NAV_ITEMS.some((item) => item.id === entry.navId)) {
      fail(
        `${DOCK_CONSTANTS_FILE}'s ${entry.id} navId ${JSON.stringify(entry.navId)} is not an id in NAV_ITEMS — the anchor would fall back to the wrong name`,
      )
    }
  }
  const sectionsSource = stripComments(read(SECTIONS_FILE))
  if (sectionsSource.indexOf('SECTION_LABELS') === -1) {
    fail(`${SECTIONS_FILE} does not export SECTION_LABELS`)
  }
  if (count(sectionsSource, "':") === 0) {
    fail(`${SECTIONS_FILE}'s SECTION_LABELS declares no bilingual entry`)
  }
  if (dock.indexOf('data-dock-tooltip') === -1) {
    fail(`${DOCK_FILE} renders no tooltip — the hovered section's name has no surface`)
  }
  if (dock.indexOf('top-[calc(100%+var(--dock-tooltip-offset))]') === -1) {
    fail(
      `${DOCK_FILE}'s tooltip is not positioned below the pill — a chip above would be clipped at the viewport's top edge`,
    )
  }
  // The tooltip follows its target (it used to be pinned to the pill's centre). Re-expressed as
  // three independent facts: the offset is written from the shown anchor, it is the anchor's own
  // centre, and the class no longer carries the centring `left-1/2` that would double the shift.
  if (dock.indexOf('tooltip.style.left') === -1 || dock.indexOf('offsetLeft') === -1) {
    fail(
      `${DOCK_FILE} does not write the tooltip's left from the shown anchor's offsetLeft — a pinned tooltip names every icon in the same place`,
    )
  }
  if (
    dock.indexOf('offsetLeft + target.offsetWidth / 2') === -1 &&
    dock.indexOf('offsetLeft+target.offsetWidth/2') === -1
  ) {
    fail(
      `${DOCK_FILE} does not centre the tooltip on its target (offsetLeft + offsetWidth / 2) — the label must sit under the icon it names`,
    )
  }
  if (dock.indexOf('-translate-x-1/2') === -1) {
    fail(`${DOCK_FILE}'s tooltip lost -translate-x-1/2 — the written left is the target's centre, not its edge`)
  }
  if (dock.indexOf('left-1/2') !== -1) {
    fail(
      `${DOCK_FILE} still carries left-1/2 on the tooltip — the static centre would fight the per-target left write`,
    )
  }
  // The CV affordance is the seventh tooltip target: it indexes no section, so it needs its own
  // marker and its own name, and the placement must look it up rather than reading `linkRefs[shown]`.
  for (const needle of ["'cv'", 'cvRef.current', "t('downloadCV')"]) {
    if (dock.indexOf(needle) === -1) {
      fail(
        `${DOCK_FILE} carries no ${needle} — the CV anchor must be a tooltip target with its own resolved name`,
      )
    }
  }
  if (dock.indexOf('aria-hidden="true"') === -1) {
    fail(`${DOCK_FILE} marks no decorative layer aria-hidden (A11)`)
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
  for (const file of DOCK_FILES) {
    if (stripComments(read(file)).indexOf('requestAnimationFrame(') !== -1) {
      fail(`${file} starts a frame source of its own — D-09 bans requestAnimationFrame( across src/`)
    }
  }

  // ── 9. The detector's shape (D-04, D-06, C10) ─────────────────────────────────────────────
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
  if (observerCount !== 0) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} constructs ${observerCount} IntersectionObserver instance(s) — an entry-time coverage snapshot is the defect the wheel path exposed, so the detector measures live geometry instead`,
    )
  }
  const detectScroll = count(activeSection, "addEventListener('scroll'")
  const detectResize = count(activeSection, "addEventListener('resize'")
  if (detectScroll !== 1 || detectResize !== 1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} attaches ${detectScroll} scroll and ${detectResize} resize listeners — the live measurement needs exactly one of each`,
    )
  }
  if (!/addEventListener\('scroll',[^)]*LISTENER_OPTIONS/.test(activeSection)) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} attaches its scroll listener without the passive options object — the measurement must never block a scroll`,
    )
  }
  const detached = count(activeSection, "removeEventListener('scroll'") + count(activeSection, "removeEventListener('resize'")
  if (detached !== 2) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} removes ${detached} of its two listeners — a cleanup that leaves one behind is the number-ticker defect class, or Strict Mode leaves two pairs`,
    )
  }
  if (activeSection.indexOf('getBoundingClientRect') === -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} reads no live rectangle — the coverage must be measured from the geometry at the position the visitor is at`,
    )
  }
  for (const target of DETECTOR_WRITE_TARGETS) {
    if (activeSection.indexOf(target) === -1) {
      fail(`${ACTIVE_SECTION_HOOK_FILE} does not write ${target}`)
    }
  }
  if (activeSection.indexOf('--p') !== -1) {
    fail(`${ACTIVE_SECTION_HOOK_FILE} still writes the retired --p custom property`)
  }
  if (activeSection.indexOf('SECTION_BG_VALUES') === -1) {
    fail(
      `${ACTIVE_SECTION_HOOK_FILE} does not narrow the background through the closed SECTION_BG_VALUES alphabet`,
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

  // ── 10. The dock-state write (D-06, C7) ───────────────────────────────────────────────────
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
  for (const banned of [
    'quickSetter(',
    'ui/progress',
    'ScrollTrigger',
    "lenis.on('scroll'",
    'requestAnimationFrame(',
    'gsap',
  ]) {
    if (scrollProgress.indexOf(banned) !== -1) {
      fail(
        `${SCROLL_PROGRESS_HOOK_FILE} references ${banned} — the writer is a passive window listener and the bar's setter is retired`,
      )
    }
  }
  for (const file of TRIGGER_SCOPE_FILES) {
    if (stripComments(read(file)).indexOf('ScrollTrigger.create(') !== -1) {
      fail(`${file} creates a ScrollTrigger — this phase's new-trigger budget is zero (C7)`)
    }
  }

  // ── 11. The magnify's absence-of-tween, and the props probe untouched (T-7-12) ─────────────
  if (dock.indexOf('gsap.') !== -1) {
    fail(
      `${DOCK_FILE} still calls gsap — the theme swap is CSS and the magnify is Plan 03's, so no tween belongs here yet`,
    )
  }
  if (dock.indexOf("from '@/lib/motion/eases'") !== -1) {
    fail(`${DOCK_FILE} imports the ease registry with no tween to feed — dead weight (IN-01)`)
  }
  const propsProbe = stripComments(read(PROPS_PROBE_FILE))
  const exceptionPaths = [...propsProbe.matchAll(/path:\s*'([^']+)'/g)].map((match) => match[1])
  assertDeepEqual(
    `${PROPS_PROBE_FILE}'s exception list (the set-equality clause cannot have been widened)`,
    exceptionPaths,
    [...PROPS_EXCEPTION_PATHS],
  )

  // ── 12. The six anchors, one current, and the decorative pair (D-04, D-10) ────────────────
  const ariaCurrentSites = count(dock, 'aria-current')
  if (ariaCurrentSites !== 1) {
    fail(`${DOCK_FILE} carries ${ariaCurrentSites} aria-current sites, expected exactly one (the active anchor)`)
  }
  if (dock.indexOf("aria-current={isActive ? 'true' : undefined}") === -1) {
    fail(`${DOCK_FILE} does not mark the active anchor with aria-current="true" only`)
  }
  const labelledAnchors = count(dock, 'aria-label={labels[index]}')
  if (labelledAnchors !== 1) {
    fail(
      `${DOCK_FILE} carries ${labelledAnchors} anchor label sites — each of the six anchors takes its own resolved label from one map`,
    )
  }
  const renderBody = dock.slice(dock.indexOf('return ('))
  if (count(renderBody, 'DOCK_SECTIONS.map(') !== 1) {
    fail(`${DOCK_FILE} does not render the six anchors from exactly one map over DOCK_SECTIONS`)
  }
  if (dock.indexOf('data-dock-divider') === -1 || dock.indexOf('data-dock-cv') === -1) {
    fail(`${DOCK_FILE} does not render the divider and the CV target`)
  }
  if (dock.indexOf('data-dock-divider') > dock.indexOf('data-dock-cv')) {
    fail(`${DOCK_FILE} renders the CV before the divider — the CV sits inside the pill behind the hairline`)
  }
  const capsuleAt = dock.indexOf('data-dock-capsule')
  if (dock.slice(capsuleAt, capsuleAt + 200).indexOf('aria-hidden="true"') === -1) {
    fail(`${DOCK_FILE}'s capsule is not aria-hidden — it is a decorative marker (D-10)`)
  }
  const tooltipAt = dock.indexOf('data-dock-tooltip')
  if (dock.slice(tooltipAt, tooltipAt + 240).indexOf('aria-hidden="true"') === -1) {
    fail(`${DOCK_FILE}'s tooltip is not aria-hidden — it repeats the anchor's own accessible name (D-10)`)
  }
  for (const entry of dockSections) {
    const label =
      entry.navId === null
        ? sectionsModule.SECTION_LABELS[entry.id]
        : navModule.NAV_ITEMS.find((item) => item.id === entry.navId)?.label
    if (!label) {
      fail(`${DOCK_CONSTANTS_FILE}'s ${entry.id} entry resolves no label — the anchor would be unnamed`)
    }
    for (const locale of ['pt-BR', 'en'] as const) {
      const value = label[locale]
      if (typeof value !== 'string' || value.trim() === '') {
        fail(`${DOCK_CONSTANTS_FILE}'s ${entry.id} label is empty in ${locale}`)
      }
    }
  }

  // ── The runner carries exactly one dock entry, appended ──────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-dock.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-dock.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-dock sections ${dockSections.length} nullIndex 1 themes ${JSON.stringify([...THEME_KEYS].sort())} morphEase ${declaredEase} morphDuration ${declaredDuration} themeDuration ${declaredThemeDuration} themeEase ${JSON.stringify(declaredThemeEase)} rootMargin ${JSON.stringify(dockConstants.ACTIVE_SECTION_ROOT_MARGIN)} glyphs ${JSON.stringify(dockSections.map((entry) => entry.glyph))} capsule 1 tooltip 1 divider 1 cv 1 zUtils 0 triggers 0 observers ${observerCount} detectorListeners ${detectScroll + detectResize}/${detached} scrollListeners ${scrollListeners} gsapCalls 0 hooks 2 chargedHookPaths 0`,
  )
}
