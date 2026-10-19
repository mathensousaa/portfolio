/**
 * The header surface's committed evidence — HEADER-01/02/04's source clauses (D-01, D-07, D-09,
 * D-11, D-12).
 *
 * Seven clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The six `[data-nav-item]` carriers, per file.** `phase-04-entrance.ts` declares the same
 *       six files but only **logs** their total count, so a carrier that loses the attribute passes
 *       silently — the `WINDOWS.md` entry-14 defect class. This is the per-file assertion no
 *       existing probe carries (A16, C8).
 *    2. **The chrome layer.** `header.tsx` carries the bare-numeric `z-70` and **no other** `z-`
 *       utility, and `docs/CONVENTIONS.md` still closes the layer list at its six declared values
 *       (CONVENTIONS (e), C4).
 *    3. **The nav geometry's one derivation.** `NAV_ITEM_WIDTHS` is deep-equal to the spec's
 *       `data.nav[].width` read at run time, and `NAV_ITEM_COUNT` is both 4 and `NAV_ITEMS.length`.
 *    4. **The anchor constants are re-exported, never retyped.** `header-constants.ts` contains
 *       neither the offset nor the duration literal, reads both from `@/lib/motion/tokens`, and
 *       `ANCHOR_NAV.ease` is a **registry key** into `eases.ts`; no raw ease string appears in any
 *       file this phase touches (C3).
 *    5. **The handler shape.** `navbar-link.tsx` renders a real anchor with an unconditional `href`,
 *       guards **before** `preventDefault()`, calls `lenis.scrollTo(`, passes `preventScroll: true`,
 *       null-guards the focus lookup, schedules the focus move on `gsap.delayedCall(` and carries no
 *       queue guard (D-11, D-12).
 *    6. **The five focus targets.** Each headed shell carries `tabIndex={ANCHOR_FOCUS_TABINDEX}` on
 *       its existing `<h2 id="…-heading">`, the five ids are unchanged, and `about-cta.tsx`'s own
 *       two-constant pin stays satisfied **unamended** (D-11, `phase-04-about.ts:302-304`).
 *    7. **The `anchors` object form.** `tokens.ts` carries the two-key object with both constants
 *       declared above `LENIS_CONFIG`, and `motion-provider.tsx` still constructs exactly one engine
 *       (D-09, D-10).
 *
 * Every expectation about geometry is read out of `docs/mockup-spec.json` at run time. The spec's
 * `data.nav` is an **array of rows**, so it is walked with `find(row => row.id === …)` and never with
 * a dotted lookup.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10). The one module it *requires* in process — `header-constants.ts` — is directive-free
 * and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include` gains it (C9).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The one shared node — the header root (D-01). */
const HEADER_FILE = 'src/components/sections/header.tsx'
/** The morphing child — the nav pill. */
const NAVBAR_FILE = 'src/components/sections/navbar.tsx'
/** One nav item — the real anchor and its handler. */
const NAVBAR_LINK_FILE = 'src/components/sections/navbar-link.tsx'
/** The section-local constants module for the header — required in process (C9). */
const HEADER_CONSTANTS_FILE = 'src/components/sections/header-constants.ts'
/** The motion number registry — the charged amendment's home. */
const TOKENS_FILE = 'src/lib/motion/tokens.ts'
/** The one Lenis engine's construction site, which must stay byte-unchanged. */
const PROVIDER_FILE = 'src/providers/motion-provider.tsx'
/** The ease registry — the key set `ANCHOR_NAV.ease` is asserted against. */
const EASES_FILE = 'src/lib/motion/eases.ts'
/** The CTA leaf whose own two-constant pin must stay green unamended. */
const CTA_FILE = 'src/components/sections/about-cta.tsx'
/** The stylesheet the chrome layer and the belt are read out of. */
const GLOBALS_FILE = 'src/globals.css'
/** The closed layer list (CONVENTIONS (e)). */
const CONVENTIONS_FILE = 'docs/CONVENTIONS.md'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

/**
 * The six header files that carry the additive `data-nav-item` attribute.
 *
 * Mirrors `phase-04-entrance.ts:64-72` exactly; that probe's only use of the list is a
 * `console.log`, so this is where the attribute is actually asserted.
 */
const CARRIER_FILES: readonly string[] = [
  'src/components/ui/logo.tsx',
  NAVBAR_FILE,
  NAVBAR_LINK_FILE,
  'src/components/language-switcher.tsx',
  'src/components/download-cv-button.tsx',
  HEADER_FILE,
]

/** The five headed shells, paired with the heading id Phase 1 shipped for each. */
const ANCHOR_HEADINGS: readonly (readonly [string, string])[] = [
  ['src/components/sections/about.tsx', 'sobre-heading'],
  ['src/components/sections/skills.tsx', 'skills-heading'],
  ['src/components/sections/projects.tsx', 'projetos-heading'],
  ['src/components/sections/experience.tsx', 'experiencia-heading'],
  ['src/components/sections/contact.tsx', 'contato-heading'],
]

/** The files this phase's own source clauses are scoped to. */
const PHASE_FILES: readonly string[] = [
  HEADER_CONSTANTS_FILE,
  'src/components/sections/dock-constants.ts',
  'src/components/sections/dock.tsx',
  'src/lib/presentation/sections.ts',
  HEADER_FILE,
  NAVBAR_FILE,
  NAVBAR_LINK_FILE,
  ...ANCHOR_HEADINGS.map(([file]) => file),
  CTA_FILE,
]

/** The two anchor literals the constants module must never carry (C3). */
const ANCHOR_LITERALS: readonly string[] = ['-56', '1.2']

/** The raw ease strings no phase file may name — the ease is always a registry key (D-05). */
const RAW_EASE = /(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/

/** The six layer values `docs/CONVENTIONS.md` closes the z-index list at (CONVENTIONS (e)). */
const DECLARED_LAYERS: readonly string[] = ['1–7', '60', '70', '80', '85', '90']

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

/**
 * Drops **whole** comment lines — a trimmed prefix of the two slash characters, of the block-comment
 * opener, of a leading asterisk, or of the block-comment closer.
 *
 * Whole-line only, so a JSDoc line naming a banned form cannot turn a negative clause red — which is
 * why every comment this phase adds is written on its own line, never as a trailing comment.
 */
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

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    data?: { nav?: readonly { id?: string; width?: number }[] }
  }
  const specNav = spec.data?.nav ?? []
  if (specNav.length !== 4) {
    fail(`${SPEC_JSON}'s data.nav does not carry four rows, measured ${specNav.length}`)
  }

  const headerConstants =
    require('@/components/sections/header-constants') as typeof import('@/components/sections/header-constants')

  // ── 1. The six `[data-nav-item]` carriers, per file (A16, C8) ─────────────────────────────
  if (CARRIER_FILES.length !== 6) {
    fail(`the carrier list must hold exactly six files, declared ${CARRIER_FILES.length}`)
  }
  for (const file of CARRIER_FILES) {
    const stripped = stripComments(read(file))
    if (count(stripped, 'data-nav-item') < 1) {
      fail(
        `${file} carries no data-nav-item — a carrier that loses the attribute silently stops being a nav-stagger target (A16, the WINDOWS.md entry-14 class)`,
      )
    }
  }

  // ── 2. The chrome layer (CONVENTIONS (e), C4) ────────────────────────────────────────────
  const header = stripComments(read(HEADER_FILE))
  if (header.indexOf('z-70') === -1) {
    fail(`${HEADER_FILE} does not carry the bare-numeric z-70 chrome layer`)
  }
  const headerZLayers = matches(header, /(^|[^a-zA-Z-])z-\d+/g)
  if (headerZLayers !== 1) {
    fail(
      `${HEADER_FILE} carries ${headerZLayers} z- utilities — the root's chrome layer is z-70 and nothing else`,
    )
  }
  const conventions = read(CONVENTIONS_FILE)
  for (const layer of DECLARED_LAYERS) {
    if (conventions.indexOf(layer) === -1) {
      fail(`${CONVENTIONS_FILE} no longer declares the layer ${layer} — the closed list moved`)
    }
  }
  if (conventions.indexOf('No other value may sit between the shell range and 60') === -1) {
    fail(`${CONVENTIONS_FILE} no longer closes the gap between the shell range and 60`)
  }

  // ── 3. The nav geometry's one derivation (criterion 1) ────────────────────────────────────
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_ITEM_WIDTHS vs the spec's data.nav[].width`,
    [...headerConstants.NAV_ITEM_WIDTHS],
    specNav.map((row) => row.width),
  )
  if (headerConstants.NAV_ITEM_COUNT !== 4) {
    fail(`${HEADER_CONSTANTS_FILE}'s NAV_ITEM_COUNT is ${headerConstants.NAV_ITEM_COUNT}, expected 4`)
  }
  if (headerConstants.NAV_ITEM_COUNT !== headerConstants.NAV_ITEMS.length) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s NAV_ITEM_COUNT is ${headerConstants.NAV_ITEM_COUNT} but NAV_ITEMS carries ${headerConstants.NAV_ITEMS.length} entries`,
    )
  }
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_ITEMS ids vs the spec's data.nav[].id`,
    headerConstants.NAV_ITEMS.map((item: { id: string }) => item.id),
    specNav.map((row) => row.id),
  )

  // ── 4. The anchor constants are re-exported, never retyped (C3) ───────────────────────────
  const constants = stripComments(read(HEADER_CONSTANTS_FILE))
  if (constants.indexOf("from '@/lib/motion/tokens'") === -1) {
    fail(`${HEADER_CONSTANTS_FILE} does not read its anchor values from @/lib/motion/tokens`)
  }
  for (const literal of ANCHOR_LITERALS) {
    if (constants.indexOf(literal) !== -1) {
      fail(
        `${HEADER_CONSTANTS_FILE} carries the anchor literal ${literal} — the offset and duration are re-exported, never retyped (C3)`,
      )
    }
  }
  const tokens = stripComments(read(TOKENS_FILE))
  const tokenOffset = /LENIS_ANCHOR_OFFSET\s*=\s*(-?\d+)/.exec(tokens)
  const tokenDuration = /LENIS_ANCHOR_DURATION\s*=\s*([\d.]+)/.exec(tokens)
  if (!tokenOffset || !tokenDuration) {
    fail(`${TOKENS_FILE} no longer declares both anchor constants`)
  }
  if (headerConstants.ANCHOR_NAV.offset !== Number(tokenOffset[1])) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s ANCHOR_NAV.offset is ${headerConstants.ANCHOR_NAV.offset}, not the token's ${tokenOffset[1]}`,
    )
  }
  if (headerConstants.ANCHOR_NAV.durationS !== Number(tokenDuration[1])) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s ANCHOR_NAV.durationS is ${headerConstants.ANCHOR_NAV.durationS}, not the token's ${tokenDuration[1]}`,
    )
  }
  const easeRegistry = stripComments(read(EASES_FILE))
  const easeKeys = [...easeRegistry.matchAll(/^\s{2}([A-Za-z]+):\s*\{/gm)].map((match) => match[1])
  if (easeKeys.length === 0) {
    fail(`${EASES_FILE}'s ease keys could not be read — the registry-key clause would be vacuous`)
  }
  if (!easeKeys.includes(headerConstants.ANCHOR_NAV.ease)) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s ANCHOR_NAV.ease is ${JSON.stringify(headerConstants.ANCHOR_NAV.ease)}, which is not one of the registry's keys ${JSON.stringify(easeKeys)}`,
    )
  }
  for (const file of PHASE_FILES) {
    const stripped = stripComments(read(file))
    if (RAW_EASE.test(stripped)) {
      fail(`${file} names a raw ease string — the ease is always a registry key (D-05)`)
    }
  }

  // ── 5. The handler shape (D-11, D-12) ─────────────────────────────────────────────────────
  const link = stripComments(read(NAVBAR_LINK_FILE))
  if (link.indexOf('<a') === -1) {
    fail(`${NAVBAR_LINK_FILE} renders no anchor — the nav item is a real link (QUALITY-04)`)
  }
  if (link.indexOf('href={item.href}') === -1) {
    fail(`${NAVBAR_LINK_FILE} does not render an unconditional href from the item's own href`)
  }
  if (link.indexOf('<button') !== -1) {
    fail(`${NAVBAR_LINK_FILE} renders a button where a real anchor is required (QUALITY-04)`)
  }
  const guardAt = link.indexOf('if (!lenis)')
  const preventAt = link.indexOf('preventDefault()')
  if (guardAt === -1 || preventAt === -1 || preventAt < guardAt) {
    fail(
      `${NAVBAR_LINK_FILE} calls preventDefault() before the !lenis guard — the control would be dead under reduced motion and with no engine`,
    )
  }
  if (link.indexOf('focusHeading(') === -1) {
    fail(`${NAVBAR_LINK_FILE} does not define or call focusHeading(`)
  }
  if (link.indexOf('getElementById(') === -1 || link.indexOf('if (!node) return') === -1) {
    fail(`${NAVBAR_LINK_FILE} does not null-guard the focus lookup (UI-Consideration row 13)`)
  }
  if (link.indexOf('preventScroll: true') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} does not pass preventScroll: true to focus() — a bare focus() scrolls the heading into view and destroys the −56px landing`,
    )
  }
  if (link.indexOf('lenis.scrollTo(') === -1) {
    fail(`${NAVBAR_LINK_FILE} does not call lenis.scrollTo(`)
  }
  if (link.indexOf('gsap.delayedCall(') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} does not schedule the focus move on a timer — Lenis's own handler runs second and the React onComplete never fires`,
    )
  }
  for (const needle of ['isScrolling', 'queue', 'scrollIntoView']) {
    if (link.indexOf(needle) !== -1) {
      fail(`${NAVBAR_LINK_FILE} carries a ${needle} guard — a second click re-targets rather than queueing`)
    }
  }

  // ── 6. The five focus targets, and the CTA's own pin staying green (D-11) ─────────────────
  for (const [file, id] of ANCHOR_HEADINGS) {
    const source = stripComments(read(file))
    if (source.indexOf(`id="${id}"`) === -1) {
      fail(`${file} lost the heading id ${id}`)
    }
    if (source.indexOf('tabIndex={ANCHOR_FOCUS_TABINDEX}') === -1) {
      fail(`${file} does not carry the tabIndex focus target`)
    }
    if (count(source, '<h2') !== 1) {
      fail(`${file} carries ${count(source, '<h2')} headings, expected exactly one`)
    }
  }
  const cta = stripComments(read(CTA_FILE))
  for (const needle of ['LENIS_ANCHOR_OFFSET', 'LENIS_ANCHOR_DURATION', 'EASES.handoff.gsap']) {
    if (cta.indexOf(needle) === -1) {
      fail(
        `${CTA_FILE} no longer reads ${needle} — phase-04-about.ts:302-304's two-constant pin must stay green unamended`,
      )
    }
  }
  for (const literal of ANCHOR_LITERALS) {
    if (cta.indexOf(literal) !== -1) {
      fail(`${CTA_FILE} carries the anchor literal ${literal}`)
    }
  }

  // ── 7. The `anchors` object form (D-09, D-10) ─────────────────────────────────────────────
  const form = /anchors:\s*\{\s*offset:\s*LENIS_ANCHOR_OFFSET\s*,\s*duration:\s*LENIS_ANCHOR_DURATION\s*\}/
  if (!form.test(tokens)) {
    fail(
      `${TOKENS_FILE}'s LENIS_CONFIG.anchors is not the two-key object form { offset: LENIS_ANCHOR_OFFSET, duration: LENIS_ANCHOR_DURATION }`,
    )
  }
  if (tokens.indexOf('anchors: true') !== -1) {
    fail(`${TOKENS_FILE} still carries the bare anchors: true`)
  }
  const offsetAt = tokens.indexOf('export const LENIS_ANCHOR_OFFSET')
  const configAt = tokens.indexOf('export const LENIS_CONFIG')
  const durationAt = tokens.indexOf('export const LENIS_ANCHOR_DURATION')
  if (offsetAt === -1 || configAt === -1 || durationAt === -1) {
    fail(`${TOKENS_FILE} is missing one of LENIS_ANCHOR_OFFSET / LENIS_ANCHOR_DURATION / LENIS_CONFIG`)
  }
  if (offsetAt > configAt || durationAt > configAt) {
    fail(
      `${TOKENS_FILE} still declares an anchor constant below LENIS_CONFIG, which is a top-level literal evaluated at module load`,
    )
  }
  if (count(tokens, 'new Lenis(') !== 0) {
    fail(`${TOKENS_FILE} constructs an engine — the one engine is the provider's`)
  }
  const provider = stripComments(read(PROVIDER_FILE))
  if (count(provider, 'new Lenis(') !== 1) {
    fail(
      `${PROVIDER_FILE} constructs ${count(provider, 'new Lenis(')} engines, expected exactly one`,
    )
  }
  if (tokens.indexOf("export const NAV_STAGGER_SELECTOR = '[data-nav-item]'") === -1) {
    fail(`${TOKENS_FILE} is not byte-exact on NAV_STAGGER_SELECTOR (phase-04-entrance.ts:381-383 pins it)`)
  }

  // ── The runner carries exactly one header entry, appended ─────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-header.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-header.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-header carriers ${CARRIER_FILES.length} chrome z-70 widths ${JSON.stringify([...headerConstants.NAV_ITEM_WIDTHS])} count ${headerConstants.NAV_ITEM_COUNT} anchor offset ${headerConstants.ANCHOR_NAV.offset} duration ${headerConstants.ANCHOR_NAV.durationS} ease ${headerConstants.ANCHOR_NAV.ease} tabindex ${ANCHOR_HEADINGS.length} anchorsObjectForm true engines 1`,
  )
}
