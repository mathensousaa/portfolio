/**
 * The glass dock's own committed evidence — V2-NAV-01/03's source clauses (D-01, D-02, D-04, D-06,
 * D-10, D-12).
 *
 * Ten clause groups, each an assertion this phase's architecture depends on:
 *
 *   1. **One glass recipe, declared once and read by the pill.** `src/globals.css` declares the
 *      filter, the inset edge and the lift as named values with the spec's literal numbers, and the
 *      pill (`[data-dock-nav]`) reads them through `--glass-filter`, `--glass-edge` and
 *      `--glass-lift` — including the `-webkit-` alias — composing the edge and the lift into one
 *      `box-shadow` list. There is **no `border` property** anywhere on the pill: the edge *is* the
 *      inset highlight (D-01).
 *   2. **The three surface pairs, matched to the spec.** The spec's two variant rows are deep-equal
 *      to each other, and each `[data-dock-theme='…']` rule declares the surface, the content and
 *      the capsule pair the row names, read through a declared three-entry token map. The rules live
 *      on the header root — the node that carries the attribute — so there is exactly one writer and
 *      one reader (D-02).
 *   3. **The six icons, in order, named, and one of them current.** `DOCK_SECTIONS` carries the
 *      spec's six glyph names in document order, each row resolves a non-empty label in both
 *      locales from the two declared sources, the markup renders exactly one map site, and
 *      `aria-current` has exactly one site — the active anchor's (D-04, D-10).
 *   4. **One capsule, one tooltip, one divider, one CV.** Each decorative or interactive content
 *      appears exactly once in `dock.tsx`, the capsule's four edges are written from the active
 *      anchor's measured box (never from `index × n`), and the tooltip sits **below** the pill.
 *   5. **No progress surface survives.** No `data-dock-progress`, no `progressbar` role, no
 *      progress fill, no `PROGRESS_MIN`/`PROGRESS_MAX`/`DOCK_PROGRESS_WIDTH_PX` and no
 *      `--dock-progress-*` variable anywhere in the dock's files, the header, the two hooks or the
 *      stylesheet — the bar is deleted, not hidden (D-04).
 *   6. **`--p` has neither a writer nor a reader.** The custom property appears in none of those
 *      files, so the retired bar's write path cannot come back with no consumer to notice.
 *   7. **The pill's one surface rule, worn by the state and not the breakpoint.** Exactly one
 *      `[data-dock-nav]` rule paints `--pill-surface` with the content token, the recipe through
 *      `--glass-filter` (with its `-webkit-` alias) and the composed `--glass-edge`/`--glass-lift`
 *      shadow; exactly one rule removes it, and that rule is the below-md top state — the spec's
 *      unfilled wrapping link row. Both header states read the surface, which is what makes the 80px
 *      crossing a size change rather than a recolour (D-01, D-02), and an `@media (min-width: 768px)`
 *      wrapper around the surface fails the clause, because the docked state exists at every width.
 *   8. **No border, and no colour on a docked rule.** No `[data-dock-nav]` span declares a `border`,
 *      and no `[data-dock-state='docked']` rule declares a colour or re-declares a pill token — the
 *      morph must not re-composite a second surface over the first (D-01, D-02, T-04-08).
 *   9. **The capsule's table covers all six sections.** `NAV_CAPSULE_SECTION_INDEX`'s key set is
 *      exactly `DOCK_SECTIONS`' ids, every value is a valid `NAV_ITEMS` index, and the six mappings
 *      are the spec's v12 ones (D-03).
 *  10. **Both current-marking sites write the same string.** The dock and the expanded nav each
 *      carry exactly one `aria-current={isActive ? 'true' : undefined}` — the section anchor is not
 *      a page, and the two states must announce the same thing the same way (V2-NAV-01).
 *  11. **One proximity model, one ticker entry, one override.** `MAGNIFY`'s four numbers are
 *      deep-equal to the v11 model in `docs/v2-proposal-hero-experience.md` — the authority the
 *      spec row transcribes, and a document older than this phase, so the comparison can fail —
 *      and the spec's `components.header.hover.magnify` row is in turn checked against that model;
 *      the hook carries exactly one `gsap.ticker.add(` and one `gsap.ticker.remove(`, the model's
 *      `Math.exp(` and no hand-rolled frame source or promotion hint; it lives under `src/hooks/` —
 *      outside the three charged motion-layer paths; both callers read `MAGNIFY` and re-read a live
 *      rectangle; and the stylesheet's `[data-magnify]` override sits after the morph rule it must
 *      win against, with no important flag and without transitioning the width it drops
 *      (D-05, D-06, D-08, D-09).
 *  12. **The accessible contract.** Both item files ship a two-pixel `currentColor` ring inset by the
 *      same two pixels, both anchored to `--dock-focus-ring-width`; the dock's tooltip is driven by
 *      hover **and** focus; the capsule and the tooltip are asserted `aria-hidden` by their opening
 *      tag; every icon anchor points at the section the detector observes; and the reduced-motion
 *      belt is still exactly one bare head covering both decorative nodes and the icons (D-10, D-13).
 *
 * It reads files as **text** with `node:fs` and requires only `dock-constants.ts` in process —
 * directive-free and runtime-import-free — never a React leaf (Pitfall 10).
 *
 * ── Where each expectation comes from, stated rather than implied ──────────────────────────
 * Copy and geometry are read out of `docs/mockup-spec.json` at run time **where the spec carries
 * the row**: the theme pairs, the six anchors and glyphs, the capsule pair, the nav items' hrefs,
 * the section order and the magnify row. Two clauses read a different authority, and both are named
 * in place instead of being re-typed:
 *
 *   - The **glass recipe** has no spec row at all. Its source is
 *     `docs/v2-proposal-hero-experience.md` — the owner's design record, written **before** this
 *     phase — whose D-01 paragraph gives the filter, the inset edge and the lift verbatim; the
 *     clause parses them from it and normalises `180%`/`.28` to the CSS spelling.
 *   - The **magnify constants** *do* have a spec row, but that row was authored in this phase, so
 *     asserting the constants against it alone would prove only that two files written in the same
 *     change agree (a deep-equal that cannot fail). The proposal's v11 model — amplitude, influence
 *     radius, lift, lerp — is the authority the constants are checked against; the spec row is then
 *     checked **against the proposal**, so a later transcription cannot drift unnoticed.
 *
 * The capsule's section→nav mapping was a literal repeated in this file while the docblock claimed
 * the spec was its source. It is now **derived** from the spec's own rows — the nav items' hrefs and
 * the sections' document order — by the rule the table encodes: a tracked section maps to the last
 * nav item at or before it. No mapping is retyped here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The glass recipe's one home, and the dock/theme rules' file. */
const GLOBALS_FILE = 'src/globals.css'
/** The dock itself. */
const DOCK_FILE = 'src/components/sections/dock.tsx'
/** The one nav item — the expanded state's current-marking site. */
const NAV_LINK_FILE = 'src/components/sections/navbar-link.tsx'
/** The header's section-local constants — the capsule table's home. */
const HEADER_CONSTANTS_FILE = 'src/components/sections/header-constants.ts'
/** The dock's section-local constants module — required in process. */
const DOCK_CONSTANTS_FILE = 'src/components/sections/dock-constants.ts'
/** The one shared node — the retired `--p` declaration lived here. */
const HEADER_FILE = 'src/components/sections/header.tsx'
/** The six-observer detector — the retired progress measurement lived here. */
const ACTIVE_SECTION_HOOK_FILE = 'src/hooks/use-active-section.ts'
/** The dock-state writer — the retired fill setter lived here. */
const SCROLL_PROGRESS_HOOK_FILE = 'src/hooks/use-scroll-progress.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The one model, one frame loop, one teardown — the phase's only new module. */
const MAGNIFY_HOOK_FILE = 'src/hooks/use-proximity-magnify.ts'
/** The expanded state's container — its item boxes are the model's second caller. */
const NAVBAR_FILE = 'src/components/sections/navbar.tsx'
/** The three charged motion-layer paths the budget probe sums (D-08). */
const CHARGED_PATHS: readonly string[] = [
  'src/lib/motion',
  'src/components/motion',
  'src/providers/motion-provider.tsx',
]

/** The three closed surface keys. */
const THEME_KEYS: readonly string[] = ['dark', 'green', 'cream']

/** The declared token map: the spec's token names to the CSS custom properties they resolve to. */
const THEME_TOKENS: Record<string, string> = {
  navPillSurface: 'var(--nav-pill-surface)',
  ink: 'var(--primary-foreground)',
  primary: 'var(--primary)',
}

/** The capsule pair each surface must carry, as token names (spec row 40). */
const CAPSULE_PAIR: Record<string, { fill: string; glyph: string }> = {
  dark: { fill: 'primary', glyph: 'ink' },
  green: { fill: 'ink', glyph: 'primary' },
  cream: { fill: 'ink', glyph: 'primary' },
}

/** The owner's design record — the glass recipe's only written authority (the spec carries no row). */
const PROPOSAL_FILE = 'docs/v2-proposal-hero-experience.md'

/** The recipe's three shapes, as the proposal writes them (backticked, verbatim). */
const GLASS_RECIPE = {
  filter: /`(blur\(\d+px\) saturate\(\d+%\) brightness\([\d.]+\))`/,
  edge: /`(inset 0 1px 0 rgb\([^`]+\))`/,
  lift: /`(0 10px 40px rgb\([^`]+\))`/,
} as const

/** The magnify model's four declared values, as the proposal's v11 revision writes them. */
const MAGNIFY_RECIPE = {
  amplitude: /amplitude `([\d.]+)`/,
  radiusPx: /influence radius `(\d+)px`/,
  liftPx: /lift `(\d+)px`/,
  smoothing: /approach the target at `([\d.]+)` per frame/,
} as const

/** The percentage scale a spec/proposal percentage is divided by. */
const PERCENT = 100

/** Files the retired progress surface and the retired `--p` property must not appear in. */
const RETIREMENT_SCOPE: readonly string[] = [
  DOCK_FILE,
  DOCK_CONSTANTS_FILE,
  HEADER_FILE,
  ACTIVE_SECTION_HOOK_FILE,
  SCROLL_PROGRESS_HOOK_FILE,
  GLOBALS_FILE,
]

/** `--p` as a whole custom-property name — never `--pad-btn-x` or `--project-*`. */
const PROGRESS_VAR = /--p\b/

/** One declared value from the proposal, normalised to the CSS spelling the stylesheet uses. */
function declaredValue(text: string, pattern: RegExp, label: string): string {
  const match = pattern.exec(text)
  if (!match) {
    fail(
      `${PROPOSAL_FILE} does not declare the ${label} in the shape this clause reads — the recipe's authority moved, and the clause has to follow it rather than fall back to a literal`,
    )
  }
  return match[1]
    .replace(/saturate\((\d+)%\)/, (_whole, percent: string) => {
      return `saturate(${Number(percent) / PERCENT})`
    })
    .replace(/\/\s*\.(\d+)/g, (_whole, digits: string) => `/ 0.${digits}`)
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

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

/** The declared value of a CSS custom property, from comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** The bodies of every rule whose selector matches `needle`. */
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

/** One rule's body by exact selector, asserted unique. */
function ruleBody(css: string, selector: string): string {
  const bodies = ruleBodies(css, selector)
  if (bodies.length !== 1) {
    fail(`${GLOBALS_FILE} declares ${bodies.length} ${selector} rules, expected exactly one`)
  }
  return bodies[0]
}

/**
 * Every declaration block whose selector occurrence is followed by a brace, brace-matched.
 *
 * `ruleBodies` above takes the first `}` it finds, which is enough for the flat rules it serves; this
 * helper walks the braces instead, so a selector nested inside `@media` still yields its own body and
 * a negative check can be scoped to the rule it is about rather than to the whole file.
 */
function declarationBlocks(css: string, selector: string): string[] {
  const bodies: string[] = []
  let from = css.indexOf(selector)
  while (from !== -1) {
    const open = css.indexOf('{', from + selector.length)
    if (open === -1) break
    let depth = 0
    let end = -1
    for (let index = open; index < css.length; index += 1) {
      if (css[index] === '{') depth += 1
      else if (css[index] === '}') {
        depth -= 1
        if (depth === 0) {
          end = index
          break
        }
      }
    }
    if (end === -1) break
    bodies.push(css.slice(open + 1, end))
    from = css.indexOf(selector, end)
  }
  return bodies
}

/**
 * The opening tag that encloses `anchor`, so a decorative node's own element is what carries the
 * attribute — the `phase-08-a11y.ts` helper, re-implemented here.
 */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`${DOCK_FILE} carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: readonly { id?: string; anchor?: string }[]
    components?: {
      header?: {
        top?: { navPill?: { items?: readonly { href?: string; label?: string }[] } }
        hover?: { magnify?: Record<string, unknown> }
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
  const sectionsModule = require('@/lib/presentation/sections') as typeof import('@/lib/presentation/sections')
  const navModule = require('@/components/sections/header-constants') as typeof import('@/components/sections/header-constants')

  const css = stripComments(read(GLOBALS_FILE))
  const dock = stripComments(read(DOCK_FILE))
  const proposal = read(PROPOSAL_FILE)
  const glassFilter = declaredValue(proposal, GLASS_RECIPE.filter, 'glass filter')
  const glassEdge = declaredValue(proposal, GLASS_RECIPE.edge, 'inset edge')
  const glassLift = declaredValue(proposal, GLASS_RECIPE.lift, 'lift')

  // ── 1. One glass recipe, declared once and read by the pill (D-01) ─────────────────────────
  if (cssValue(css, '--glass-filter') !== glassFilter) {
    fail(
      `${GLOBALS_FILE}'s --glass-filter is "${cssValue(css, '--glass-filter')}", not the spec's "${glassFilter}"`,
    )
  }
  if (cssValue(css, '--glass-edge') !== glassEdge) {
    fail(`${GLOBALS_FILE}'s --glass-edge is "${cssValue(css, '--glass-edge')}", not "${glassEdge}"`)
  }
  if (cssValue(css, '--glass-lift') !== glassLift) {
    fail(`${GLOBALS_FILE}'s --glass-lift is "${cssValue(css, '--glass-lift')}", not "${glassLift}"`)
  }
  if (count(css, glassFilter) !== 1) {
    fail(`${GLOBALS_FILE} writes the glass filter more than once — the recipe has one home`)
  }
  if (css.indexOf('backdrop-filter: var(--glass-filter)') === -1) {
    fail(`${GLOBALS_FILE}'s pill does not read the recipe through --glass-filter`)
  }
  if (css.indexOf('-webkit-backdrop-filter: var(--glass-filter)') === -1) {
    fail(`${GLOBALS_FILE}'s pill carries no -webkit- alias for the glass filter`)
  }
  if (!/\[data-dock-nav\][^{]*\{[^}]*box-shadow:\s*var\(--glass-edge\),\s*var\(--glass-lift\)/.test(css)) {
    fail(
      `${GLOBALS_FILE}'s pill does not compose the inset edge and the lift into one box-shadow list`,
    )
  }
  for (const body of ruleBodies(css, '[data-dock-nav]')) {
    if (/(^|[^-])border(-width)?\s*:/.test(body)) {
      fail(
        `${GLOBALS_FILE} declares a border on the pill — the glass edge is the inset highlight, and there is no border property (D-01)`,
      )
    }
  }
  if (ruleBodies(css, '[data-dock-nav]').length === 0) {
    fail(`${GLOBALS_FILE} carries no [data-dock-nav] rule at all`)
  }

  // ── 2. The three surface pairs, matched to the spec (D-01, D-02) ──────────────────────────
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
  const surfaceRules = (css.match(/\[data-dock-theme='/g) || []).length
  if (surfaceRules !== 3) {
    fail(`${GLOBALS_FILE} declares ${surfaceRules} [data-dock-theme='…'] rules, expected exactly 3`)
  }
  const declaredSurfaces = [...new Set(dockedVariants.map((row) => row.surface))].sort()
  assertDeepEqual(`${SPEC_JSON}'s dock surfaces`, declaredSurfaces, [...THEME_KEYS].sort())
  for (const row of dockedVariants) {
    const surface = row.surface ?? ''
    const pair = CAPSULE_PAIR[surface]
    const surfaceToken = THEME_TOKENS[row.pillBackground ?? '']
    const contentToken = THEME_TOKENS[row.pillColor ?? '']
    if (!pair || !surfaceToken || !contentToken) {
      fail(`${SPEC_JSON}'s ${surface} row names a token the declared map does not carry`)
    }
    const body = ruleBody(css, `[data-dock-theme='${surface}']`)
    const expected = [
      `--pill-surface: color-mix(in oklab, ${surfaceToken} var(--glass-surface-alpha), transparent);`,
      `--pill-content: ${contentToken};`,
      `--dock-capsule-fill: ${THEME_TOKENS[pair.fill]};`,
      `--dock-capsule-glyph: ${THEME_TOKENS[pair.glyph]};`,
    ]
    for (const declaration of expected) {
      if (body.indexOf(declaration) === -1) {
        fail(`${GLOBALS_FILE}'s [data-dock-theme='${surface}'] rule does not declare ${declaration}`)
      }
    }
  }

  // ── 3. The six icons, in order, named, one current (D-04, D-10) ───────────────────────────
  const dockSections = dockConstants.DOCK_SECTIONS
  if (dockSections.length !== 6) {
    fail(`${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS carries ${dockSections.length} entries, expected 6`)
  }
  const iconRow = (spec.components?.header?.docked?.pillContents ?? []).find(
    (row) => row.part === 'sectionIcons',
  )
  const specAnchors = iconRow?.anchors as readonly { glyph?: string; anchor?: string }[] | undefined
  if (!specAnchors) {
    fail(`${SPEC_JSON}'s docked.pillContents carries no sectionIcons row with its six anchors`)
  }
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s glyph names vs the spec's six anchors, in document order`,
    dockSections.map((entry) => entry.glyph),
    specAnchors.map((row) => row.glyph),
  )
  assertDeepEqual(
    `${DOCK_CONSTANTS_FILE}'s anchors vs the spec's six anchors, in document order`,
    dockSections.map((entry) => entry.anchor),
    specAnchors.map((row) => row.anchor),
  )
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
  const renderBody = dock.slice(dock.indexOf('return ('))
  const renderMaps = count(renderBody, 'DOCK_SECTIONS.map(')
  if (renderMaps !== 1) {
    fail(`${DOCK_FILE} renders the anchors from ${renderMaps} map sites, expected exactly one`)
  }
  if (count(dock, 'data-dock-link') !== 1) {
    fail(
      `${DOCK_FILE} carries ${count(dock, 'data-dock-link')} link sites, expected exactly one mapped site for the six icons`,
    )
  }
  if (count(dock, 'aria-current') !== 1) {
    fail(`${DOCK_FILE} carries ${count(dock, 'aria-current')} aria-current sites, expected exactly one`)
  }

  // ── 4. One capsule, one tooltip, one divider, one CV (D-04, D-06, D-10) ───────────────────
  const contents: Record<string, number> = {
    capsule: count(dock, 'data-dock-capsule'),
    tooltip: count(dock, 'data-dock-tooltip'),
    divider: count(dock, 'data-dock-divider'),
    cv: count(dock, 'data-dock-cv'),
  }
  for (const [name, sites] of Object.entries(contents)) {
    if (sites !== 1) fail(`${DOCK_FILE} renders ${sites} ${name} nodes, expected exactly one`)
  }
  for (const measured of ['offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight']) {
    if (dock.indexOf(measured) === -1) {
      fail(
        `${DOCK_FILE} does not write the capsule from ${measured} — its position must be a measurement, not index arithmetic (D-06)`,
      )
    }
  }
  if (/48 \* index/.test(dock)) {
    fail(`${DOCK_FILE} computes the capsule from an index — it must read the active anchor's own box`)
  }
  if (dock.indexOf('top-[calc(100%+var(--dock-tooltip-offset))]') === -1) {
    fail(`${DOCK_FILE}'s tooltip is not positioned below the pill`)
  }
  // The tooltip's horizontal position is derived from the target it names, never from the pill's
  // centre: the shown anchor's own centre is written to `left`, and the class keeps only the
  // translate that makes the written value a centre. Both halves are asserted because either one
  // alone would leave the label misaligned.
  if (dock.indexOf('tooltip.style.left') === -1) {
    fail(`${DOCK_FILE} does not write the tooltip's left — it is pinned to the pill's centre`)
  }
  if (
    dock.indexOf('offsetLeft + target.offsetWidth / 2') === -1 &&
    dock.indexOf('offsetLeft+target.offsetWidth/2') === -1
  ) {
    fail(
      `${DOCK_FILE} does not derive the tooltip's left from the shown target's centre (offsetLeft + offsetWidth / 2)`,
    )
  }
  if (dock.indexOf('left-1/2') !== -1) {
    fail(`${DOCK_FILE} still pins the tooltip with left-1/2 — the static centre fights the per-target write`)
  }
  if (dock.indexOf('aria-hidden="true"') === -1) {
    fail(`${DOCK_FILE} marks no decorative node aria-hidden — the capsule and the tooltip are (D-10)`)
  }
  if (dock.indexOf('backdrop-filter') !== -1) {
    fail(
      `${DOCK_FILE} declares a backdrop filter — the pill is the one glass element, so nothing double-filters (T-04-02)`,
    )
  }
  if (dock.indexOf('bg-[var(--pill-surface)]') !== -1) {
    fail(`${DOCK_FILE} paints the pill surface itself — the nav is the one surface node (D-01)`)
  }

  // ── 5. No progress surface survives (D-04) ────────────────────────────────────────────────
  let progressSites = 0
  for (const file of RETIREMENT_SCOPE) {
    const text = stripComments(read(file))
    for (const retired of [
      'data-dock-progress',
      'progressbar',
      'dock-progress',
      'PROGRESS_MIN',
      'PROGRESS_MAX',
      'DOCK_PROGRESS_WIDTH_PX',
    ]) {
      progressSites += count(text, retired)
    }
  }
  if (progressSites !== 0) {
    fail(`the retired progress surface still has ${progressSites} site(s) across the phase's files`)
  }

  // ── 6. `--p` has neither a writer nor a reader (D-04) ─────────────────────────────────────
  for (const file of RETIREMENT_SCOPE) {
    if (PROGRESS_VAR.test(stripComments(read(file)))) {
      fail(`${file} still names the retired --p custom property`)
    }
  }

  // ── 7. The pill's one surface rule, worn at every width and in every state (D-01, D-02) ──
  // The surface is unconditional, because the docked state is not: gating it on `min-width` left
  // the six icons with no glass at 375px. It used to carry one explicit exception — the below-md
  // top state, the spec's unfilled wrapping link row. That row is gone: below `md` the nav is a
  // bottom tab bar (the owner's request), and a tab bar that lost its glass would float as bare
  // icons over the page. The clause therefore asserts that no rule strips the surface, and then
  // pins the bar's own frame so "the mobile nav is a fixed bottom bar" remains a fact the suite
  // can fail on.
  const navBlocks = declarationBlocks(css, '[data-dock-nav]')
  const surfaceBlocks = navBlocks.filter((body) =>
    body.includes('background-color: var(--pill-surface)'),
  )
  if (surfaceBlocks.length !== 1) {
    fail(
      `${GLOBALS_FILE} declares ${surfaceBlocks.length} [data-dock-nav] surface rules, expected exactly one — the expanded pill and the dock read one surface, so a second rule would be a second material`,
    )
  }
  const carvedOut = navBlocks.filter((body) => body.includes('background-color: transparent'))
  if (carvedOut.length !== 0) {
    fail(
      `${GLOBALS_FILE} strips the surface in ${carvedOut.length} [data-dock-nav] rule(s) — the glass is unconditional now, because the state that wore none (the below-md link row) is the bottom tab bar and it needs it`,
    )
  }
  {
    const tabbar = css.match(
      /@media \(max-width: 767px\) \{\s*\[data-dock-state\] \[data-dock-nav\] \{([^}]*)\}/,
    )
    if (!tabbar) {
      fail(
        `${GLOBALS_FILE} declares no mobile tab bar — below md the nav must pin to the viewport bottom under [data-dock-state] [data-dock-nav]`,
      )
    }
    for (const needed of ['position: fixed', 'bottom: calc(var(--tabbar-inset)', 'height: var(--tabbar-height)']) {
      if (tabbar[1].indexOf(needed) === -1) {
        fail(`${GLOBALS_FILE}'s mobile tab bar does not declare ${needed}`)
      }
    }
  }
  const surfaceBlock = surfaceBlocks[0]
  for (const declaration of [
    'background-color: var(--pill-surface);',
    'color: var(--pill-content);',
    '-webkit-backdrop-filter: var(--glass-filter);',
    'backdrop-filter: var(--glass-filter);',
    'box-shadow: var(--glass-edge), var(--glass-lift);',
  ]) {
    if (surfaceBlock.indexOf(declaration) === -1) {
      fail(`${GLOBALS_FILE}'s one surface rule does not declare ${declaration}`)
    }
  }
  if (/@media \(min-width: 768px\) \{\s*\[data-dock-nav\]/.test(css)) {
    fail(
      `${GLOBALS_FILE} still wraps the pill's surface in @media (min-width: 768px) — the breakpoint may govern the morph, never the surface (the docked state exists at every width)`,
    )
  }
  const dockedNav = declarationBlocks(css, "[data-dock-state='docked'] [data-dock-nav]")[0] ?? ''
  if (dockedNav.indexOf('max-width: 100%') === -1) {
    fail(
      `${GLOBALS_FILE}'s docked pill does not cap its width at the space it sits in — a fixed clamp overflows the header's content box below ~360px`,
    )
  }
  if (!/(^|[^-])width: var\(--dock-width\)/.test(dockedNav)) {
    fail(
      `${GLOBALS_FILE}'s docked pill declares no measured width at all — --dock-width is the pre-hydration ceiling fitPill refines`,
    )
  }
  if (dock.indexOf('clientWidth') === -1 || dock.indexOf('Math.min(') === -1) {
    fail(
      `${DOCK_FILE}'s fitPill does not cap its measured width to the space the header gives the pill — a fixed clamp overflows the header's content box below ~360px`,
    )
  }
  if (count(css, 'gap: clamp(') !== 1) {
    fail(
      `${GLOBALS_FILE} carries ${count(css, 'gap: clamp(')} clamped row gaps, expected exactly one — the dock's gaps are what give way before a 44px target does`,
    )
  }

  // ── 8. No border on any pill rule span, and no colour on a docked rule (D-01, D-02) ───────
  for (const body of navBlocks) {
    if (/(^|[^-])border(-width)?\s*:/.test(body)) {
      fail(
        `${GLOBALS_FILE} declares a border on a [data-dock-nav] rule — the edge is the inset highlight and there is no border property (D-01)`,
      )
    }
  }
  const dockedBodies = ruleBodies(css, "[data-dock-state='docked']")
  if (dockedBodies.length === 0) {
    fail(`${GLOBALS_FILE} carries no [data-dock-state='docked'] rule — the morph has no docked state`)
  }
  for (const body of dockedBodies) {
    if (/(^|[^-])(background|background-color|color)\s*:/.test(body)) {
      fail(
        `${GLOBALS_FILE}'s docked-state rules declare a colour — the morph resizes the glass and must not recolour it (D-02)`,
      )
    }
    if (/--pill-(surface|content)/.test(body)) {
      fail(
        `${GLOBALS_FILE}'s docked-state rules re-declare a pill surface or content token — the morph is a size change over one material (D-02)`,
      )
    }
  }

  // ── 9. The capsule's table covers all six tracked sections (D-03) ─────────────────────────
  const capsuleTable = navModule.NAV_CAPSULE_SECTION_INDEX
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_CAPSULE_SECTION_INDEX keys vs ${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS ids`,
    Object.keys(capsuleTable).sort(),
    dockSections.map((entry) => entry.id).sort(),
  )
  for (const [sectionId, navIndex] of Object.entries(capsuleTable)) {
    if (!Number.isInteger(navIndex) || navIndex < 0 || navIndex >= navModule.NAV_ITEMS.length) {
      fail(
        `${HEADER_CONSTANTS_FILE}'s NAV_CAPSULE_SECTION_INDEX maps ${sectionId} to ${navIndex}, which is not a valid NAV_ITEMS index`,
      )
    }
  }
  /**
   * The expected mapping, **derived** from the spec rather than retyped.
   *
   * The rule the table encodes: a tracked section maps to the **last nav item at or before it** in
   * document order — the same rule that gives `hero` and `sobre` Início (both sit at or before
   * `#skills`), `skills`/`projetos`/`experiencia` their own labels, and `contato` Experiência (the
   * last item before it). Deriving it means a change to the spec's nav items or section order moves
   * the expectation with it, instead of leaving a literal that can only agree with itself.
   */
  const sectionOrder = (spec.sections ?? []).map((row) => row.anchor ?? '')
  const navHrefs = (spec.components?.header?.top?.navPill?.items ?? []).map((row) => row.href ?? '')
  if (sectionOrder.length === 0 || navHrefs.length === 0) {
    fail(
      `${SPEC_JSON} carries no sections[] anchors or no top.navPill.items[] hrefs — the capsule's mapping cannot be derived from it`,
    )
  }
  const derivedCapsule: Record<string, number> = {}
  for (const entry of dockSections) {
    const position = sectionOrder.indexOf(entry.anchor)
    if (position < 0) {
      fail(`${DOCK_CONSTANTS_FILE}'s ${entry.id} anchor is not a row in ${SPEC_JSON}'s sections[]`)
    }
    let resolved = 0
    for (let index = 0; index < navHrefs.length; index += 1) {
      const navPosition = sectionOrder.indexOf(navHrefs[index])
      if (navPosition >= 0 && navPosition <= position) resolved = index
    }
    derivedCapsule[entry.id] = resolved
  }
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s capsule table vs the mapping derived from ${SPEC_JSON}'s nav items and section order`,
    { ...capsuleTable },
    derivedCapsule,
  )

  // ── 10. Both current-marking sites write the same string (D-03, V2-NAV-01) ────────────────
  const currentNeedle = "aria-current={isActive ? 'true' : undefined}"
  const linkSource = stripComments(read(NAV_LINK_FILE))
  const currentSites: Record<string, number> = {
    dock: count(dock, currentNeedle),
    nav: count(linkSource, currentNeedle),
  }
  for (const [site, sites] of Object.entries(currentSites)) {
    if (sites !== 1) {
      fail(
        `${site} carries ${sites} aria-current sites written as ${currentNeedle}, expected exactly one — the dock and the expanded nav must mark the current section with the same string`,
      )
    }
  }

  // ── 11. One proximity model, one ticker entry, one override (D-05, D-06, D-08, D-09) ───────
  const magnifyRow = spec.components?.header?.hover?.magnify
  if (!magnifyRow) {
    fail(`${SPEC_JSON}'s components.header.hover carries no magnify row — the constants are asserted against nothing`)
  }
  const declaredMagnify = {
    amplitude: Number(declaredValue(proposal, MAGNIFY_RECIPE.amplitude, 'amplitude')),
    radiusPx: Number(declaredValue(proposal, MAGNIFY_RECIPE.radiusPx, 'influence radius')),
    liftPx: Number(declaredValue(proposal, MAGNIFY_RECIPE.liftPx, 'peak lift')),
    smoothing: Number(declaredValue(proposal, MAGNIFY_RECIPE.smoothing, 'lerp')),
  }
  if (Object.values(declaredMagnify).some((value) => !Number.isFinite(value))) {
    fail(`${PROPOSAL_FILE}'s magnify constants do not parse as numbers — the v11 model's shape moved`)
  }
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s MAGNIFY vs ${PROPOSAL_FILE}'s v11 model, the authority the spec row transcribes`,
    { ...navModule.MAGNIFY },
    declaredMagnify,
  )
  assertDeepEqual(
    `${SPEC_JSON}'s hover.magnify row vs ${PROPOSAL_FILE}'s constants`,
    {
      amplitude: magnifyRow.amplitude,
      radiusPx: magnifyRow.radiusPx,
      liftPx: magnifyRow.liftPx,
      smoothing: magnifyRow.smoothing,
    },
    declaredMagnify,
  )
  const hookSource = stripComments(read(MAGNIFY_HOOK_FILE))
  for (const needle of ['gsap.ticker.add(', 'gsap.ticker.remove(', 'Math.exp(', 'offsetWidth']) {
    if (hookSource.indexOf(needle) === -1) {
      fail(
        `${MAGNIFY_HOOK_FILE} does not carry ${needle} — the model, the one frame entry or its removal is missing`,
      )
    }
  }
  if (count(hookSource, 'gsap.ticker.add(') !== 1 || count(hookSource, 'gsap.ticker.remove(') !== 1) {
    fail(
      `${MAGNIFY_HOOK_FILE} carries ${count(hookSource, 'gsap.ticker.add(')} additions and ${count(hookSource, 'gsap.ticker.remove(')} removals — the loop must be one entry with one teardown (D-09)`,
    )
  }
  for (const banned of ['requestAnimationFrame(', 'will-change']) {
    if (hookSource.indexOf(banned) !== -1) {
      fail(`${MAGNIFY_HOOK_FILE} carries ${banned} — the frame source is the shared ticker, and no promotion hint is declared`)
    }
  }
  if (!MAGNIFY_HOOK_FILE.startsWith('src/hooks/')) {
    fail(`${MAGNIFY_HOOK_FILE} is not under src/hooks/ — the magnify must stay outside the charged motion layer`)
  }
  for (const charged of CHARGED_PATHS) {
    if (MAGNIFY_HOOK_FILE.startsWith(charged)) {
      fail(`${MAGNIFY_HOOK_FILE} sits on the charged path ${charged} — the motion budget line must stay unmoved (D-08)`)
    }
  }
  const magnifyCallers: Record<string, string> = {
    navbar: stripComments(read(NAVBAR_FILE)),
    dock,
  }
  for (const [caller, source] of Object.entries(magnifyCallers)) {
    if (source.indexOf('MAGNIFY') === -1) {
      fail(`${caller} keeps its own copy of the model instead of reading MAGNIFY — one model, both states (D-05)`)
    }
    for (const measured of ['offsetLeft', 'offsetWidth']) {
      if (source.indexOf(measured) === -1) {
        fail(
          `${caller} does not re-read ${measured} — its marker must be placed from the item's live rectangle, never from a fixed stride (D-06)`,
        )
      }
    }
  }
  const overrideAt = css.indexOf('[data-magnify]')
  const morphAt = css.indexOf('width var(--dock-morph-duration)')
  if (overrideAt === -1) {
    fail(`${GLOBALS_FILE} declares no [data-magnify] override — the frame writes would be smoothed a second time`)
  }
  if (morphAt === -1) {
    fail(`${GLOBALS_FILE} declares no morph width transition for the override to win against`)
  }
  if (overrideAt < morphAt) {
    fail(`${GLOBALS_FILE}'s magnify override precedes the morph rule it must win against`)
  }
  const overrideBody = css.slice(css.indexOf('{', overrideAt) + 1, css.indexOf('}', overrideAt))
  if (overrideBody.indexOf('!important') !== -1) {
    fail(`${GLOBALS_FILE}'s magnify override leans on an important flag instead of specificity`)
  }
  if (overrideBody.indexOf('width var(') !== -1) {
    fail(`${GLOBALS_FILE}'s magnify override still transitions the width it must drop`)
  }

  // ── 12. The accessible contract: the ring, the tooltip, the two decorative nodes (D-10, D-13) ──
  const ringWidth = cssValue(css, '--dock-focus-ring-width')
  if (ringWidth !== '2px') {
    fail(`${GLOBALS_FILE}'s --dock-focus-ring-width is "${ringWidth}", not the 2px ring D-10 asks for`)
  }
  const ringUtilities = {
    width: 'focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor]',
    inset: 'focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))]',
  }
  /**
   * Seven tab targets, three ring sites, two files.
   *
   * `dock.tsx` draws the ring twice — once inside the six-icon map site and once on the CV anchor,
   * which is a real `<a>` in the tab order while docked (the labelled `[data-cv-top]` button is
   * `display: none` there) — and `navbar-link.tsx` draws it once for the four expanded labels. The
   * retired stylesheet rule was removed on the grounds that "each anchor declares its own ring", so
   * this clause counts the declarations rather than trusting the claim: a target with no ring falls
   * back to the UA outline, which paints outside the 44px box at a different weight and colour.
   */
  const ringSites: Record<string, { source: string; expected: number }> = {
    [DOCK_FILE]: { source: dock, expected: 2 },
    [NAV_LINK_FILE]: { source: linkSource, expected: 1 },
  }
  for (const [file, { source, expected }] of Object.entries(ringSites)) {
    for (const [property, utility] of Object.entries(ringUtilities)) {
      const sites = count(source, utility)
      if (sites !== expected) {
        fail(
          `${file} ships ${sites} ${property} declaration(s) of the focus ring (${utility}), expected ${expected} — all seven tab targets keep a two-pixel inset ring in their own current colour (D-10)`,
        )
      }
    }
  }
  for (const trigger of ['onMouseEnter', 'onFocus']) {
    if (dock.indexOf(`${trigger}=`) === -1) {
      fail(
        `${DOCK_FILE} carries no ${trigger} on its anchors — the tooltip must open on hover and on keyboard focus alike (D-10)`,
      )
    }
  }
  if (dock.indexOf("data-active={shown === null ? 'false' : 'true'}") === -1) {
    fail(
      `${DOCK_FILE}'s tooltip is not driven by the one derived label — pointing and tabbing must paint the same name`,
    )
  }
  // Two sources, one label (D-10): the pointer and the keyboard each own their index, and the label
  // reads the pointer's first. A single shared state is the defect — leaving the pill erased the
  // tooltip an anchor still held by focus.
  for (const needle of ['hovered ?? focused', 'setFocused(index)', 'setFocused(null)']) {
    if (dock.indexOf(needle) === -1) {
      fail(
        `${DOCK_FILE} does not carry ${needle} — hover and focus must own separate indices, or one trigger erases the other's tooltip`,
      )
    }
  }
  const decorations: Record<string, boolean> = {
    'the capsule': openingTagAround(dock, 'data-dock-capsule').includes('aria-hidden'),
    'the tooltip': openingTagAround(dock, 'data-dock-tooltip').includes('aria-hidden'),
  }
  for (const [label, decorative] of Object.entries(decorations)) {
    if (!decorative) {
      fail(`${DOCK_FILE}'s ${label} is not aria-hidden — it repeats an announcement the anchor already makes (D-10)`)
    }
  }
  const anchorTargets: Record<string, string> = {}
  for (const entry of dockSections) {
    if (entry.anchor !== `#${entry.id}` && entry.anchor !== '#top') {
      fail(
        `${DOCK_CONSTANTS_FILE}'s ${entry.id} icon points at "${entry.anchor}", which is not the id the detector observes — every icon must resolve to a shipped section (D-10)`,
      )
    }
    if (anchorTargets[entry.anchor]) {
      fail(`${DOCK_CONSTANTS_FILE} points two icons at ${entry.anchor} — each icon names its own section`)
    }
    anchorTargets[entry.anchor] = entry.id
  }
  const beltHeads = (css.match(/^@media \(prefers-reduced-motion: reduce\)/gm) || []).length
  if (beltHeads !== 1) {
    fail(
      `${GLOBALS_FILE} carries ${beltHeads} bare reduced-motion heads, expected exactly one — a second head is the defect the belt's clauses exist to catch (D-11)`,
    )
  }
  const belt = css.slice(css.search(/^@media \(prefers-reduced-motion: reduce\)/m))
  for (const covered of ['[data-dock-capsule]', '[data-dock-tooltip]', '[data-dock-link]']) {
    if (belt.indexOf(covered) === -1) {
      fail(`${GLOBALS_FILE}'s belt does not cover ${covered} — the preference must remove those transitions, not the ring or the href (D-11)`)
    }
  }

  // ── The runner carries exactly one glass entry, appended ──────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-04-glass.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-04-glass.ts entry (append, never replace)`)
  }

  console.log(
    `phase-04-glass glass icons ${dockSections.length} capsule ${contents.capsule} progress ${progressSites} tooltip ${contents.tooltip} divider ${contents.divider} cv ${contents.cv} surfaces ${surfaceRules} recipe "${glassFilter}" pillSurfaceRules ${surfaceBlocks.length} navBlocks ${navBlocks.length} dockedRules ${dockedBodies.length} capsuleSections ${Object.keys(capsuleTable).length} currentSites ${currentSites.dock + currentSites.nav} magnify ${JSON.stringify({ ...navModule.MAGNIFY })} magnifyTicker 1 magnifyCallers ${Object.keys(magnifyCallers).length} magnifyOverride ${overrideAt > morphAt ? 'after-morph' : 'before-morph'} ring "${ringWidth}" inset 2 tooltipTriggers 2 decorative ${Object.keys(decorations).length} anchorTargets ${Object.keys(anchorTargets).length} beltHeads ${beltHeads}`,
  )
}
