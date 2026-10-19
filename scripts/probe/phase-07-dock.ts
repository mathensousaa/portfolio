/**
 * The dock's committed evidence — HEADER-02/03's source clauses (D-01, D-06, D-07, D-08).
 *
 * Eight clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The morph is a transition on one node.** `src/globals.css` declares a `transition` on
 *       `[data-dock-nav]` over `width`, `border-radius` and `transform`, the docked-state selector
 *       exists, and `dock.tsx` renders all four dock contents **always mounted** — no mount/unmount
 *       pair and no `display: none` (D-01, RESEARCH §Pattern 1).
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
import { readFileSync } from 'node:fs'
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
  for (const attribute of ['data-dock-badge', 'data-dock-label', 'data-dock-progress', 'data-dock-icon']) {
    if (dock.indexOf(attribute) === -1) {
      fail(`${DOCK_FILE} does not render ${attribute} — all four dock contents are always mounted`)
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
    for (const derived of [
      '[--dock-badge-background:var(--dock-pill-color)]',
      '[--dock-badge-color:var(--dock-pill-background)]',
    ]) {
      if (classString.indexOf(derived) === -1) {
        fail(
          `${DOCK_CONSTANTS_FILE}'s ${surface} variant does not declare the derived badge property ${derived} — the badge must be the pill pair's inversion`,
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

  // ── The runner carries exactly one dock entry, appended ──────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-dock.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-dock.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-dock sections ${dockSections.length} nullIndex 1 themes ${JSON.stringify(variantMatches.map((entry) => entry.key).sort())} morphEase ${declaredEase} morphDuration ${declaredDuration} themeProps ${JSON.stringify([...dockConstants.DOCK_THEME_PROPERTIES])} rootMargin ${JSON.stringify(dockConstants.ACTIVE_SECTION_ROOT_MARGIN)} progressWidth ${dockConstants.DOCK_PROGRESS_WIDTH_PX} separatorOwn true zUtils 0 triggers 0`,
  )
}
