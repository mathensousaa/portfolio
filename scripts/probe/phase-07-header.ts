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
 *    3. **The nav's one derivation.** `NAV_ITEM_COUNT` is both derivations of `NAV_ITEMS.length`
 *       and 6, the six ids are the spec's `data.nav[].id` read at run time, and the retired
 *       per-item `width` field is asserted **absent** on both sides of the contract (the capsule
 *       is measured from the active item's live rectangle — `nav.ts` records why).
 *    4. **The anchor constants are re-exported, never retyped.** `header-constants.ts` contains
 *       neither the offset nor the duration literal, reads both from `@/lib/motion/tokens`, and
 *       `ANCHOR_NAV.ease` is a **registry key** into `eases.ts`; no raw ease string appears in any
 *       file this phase touches (C3).
 *    5. **The handler shape.** `navbar-link.tsx` renders a real anchor with an unconditional `href`,
 *       guards **before** `preventDefault()`, calls `lenis.scrollTo(`, passes `preventScroll: true`,
 *       null-guards the focus lookup, schedules the focus move on `gsap.delayedCall(` and carries no
 *       queue guard (D-11, D-12). Its scroll target is the shell's **flow** top
 *       (`readDocumentTop`) and not the selector form, which resolves a sticky shell's painted
 *       rect; the native bubble is stopped so Lenis's own handler cannot put the rect back.
 *    6. **The six focus targets.** Each headed shell carries `tabIndex={ANCHOR_FOCUS_TABINDEX}` on
 *       its existing `<h2 id="…-heading">`, the five ids are unchanged, and `about-cta.tsx`'s own
 *       two-constant pin stays satisfied **unamended** (D-11, `phase-04-about.ts:302-304`). The
 *       sixth target is the hero shell itself (`#top` has no `-heading` id), asserted against
 *       `section.tsx` separately because the shared primitive carries no `<h2>` (WR-02).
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
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The one shared node — the header root (D-01). */
const HEADER_FILE = 'src/components/sections/header.tsx'
/** The shell primitive — the hero's own anchor focus target (WR-02). */
const SECTION_FILE = 'src/components/sections/section.tsx'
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

/** The section-local magnet D-04 ships, and the charged-dir path the spec names instead. */
const MAGNET_FILE = 'src/components/magnetic-button.tsx'
const CHARGED_MAGNET_FILE = 'src/components/motion/magnetic.tsx'

/** The CV affordance leaf, and the dock's own second state of permit #4. */
const CV_FILE = 'src/components/download-cv-button.tsx'
const DOCK_FILE = 'src/components/sections/dock.tsx'
const DOCK_CONSTANTS_FILE = 'src/components/sections/dock-constants.ts'

/** The project-local logo primitive — the one `src/components/ui/` file this phase edits. */
const LOGO_FILE = 'src/components/ui/logo.tsx'

/** The toggle, whose two roles must survive the rework untouched. */
const TOGGLE_FILE = 'src/components/language-switcher.tsx'

/** The i18n surface the permit accounting is scoped over. */
const METADATA_FILE = 'src/lib/seo/metadata.ts'
const OG_FILE = 'src/app/[locale]/opengraph-image.tsx'
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'

/** The entrance probe whose `CARRIER_FILES` list this probe's own list must mirror. */
const ENTRANCE_PROBE_FILE = 'scripts/probe/phase-04-entrance.ts'

/** The two locale documents the built-output half of A2/R-2 reads. */
const PRERENDER_DIR = 'server/app'

/**
 * The live app the SSR half falls back to when no production build is present.
 *
 * The probe was written against `next build`'s prerendered documents, but the `.next` tree in the
 * working copy belongs to the running dev server (a build would clobber it), so `en.html` /
 * `pt-BR.html` do not exist until someone builds. The four properties this clause holds — no
 * `data-nav-indicator`, the locale-resolved nav landmark, six `data-nav-link`s and the CV
 * carrier — are SSR properties, and the dev server serves the same server-rendered markup. So the
 * document is read from the build when it exists and fetched from the live app otherwise. Both
 * branches are asserted identically, and a dead server reds the probe instead of skipping it.
 *
 * Two ports are tried because this working copy has had more than one `next dev` on the same
 * `.next`; `PROBE_APP_URL` overrides the list when neither is the one in use.
 */
const APP_URLS: readonly string[] = [
  process.env.PROBE_APP_URL ?? 'http://127.0.0.1:4055',
  'http://127.0.0.1:3000',
]
const APP_FETCH_TIMEOUT_MS = 30000

/** The phase's component files — the set the typography ban and the raw-ease rule are scoped to. */
const COMPONENT_FILES: readonly string[] = [
  HEADER_FILE,
  NAVBAR_FILE,
  NAVBAR_LINK_FILE,
  DOCK_FILE,
  TOGGLE_FILE,
  CV_FILE,
  MAGNET_FILE,
  HEADER_CONSTANTS_FILE,
  DOCK_CONSTANTS_FILE,
]

/** The files the `--tertiary` permit accounting is counted over. */
const PERMIT_FILES: readonly string[] = [
  ...COMPONENT_FILES,
  LOGO_FILE,
  METADATA_FILE,
  OG_FILE,
  LAYOUT_FILE,
]

/** The typography ban: a size, weight, tracking or leading utility in a section file. */
const BANNED_TYPOGRAPHY =
  /text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b|font-(thin|light|normal|medium|semibold|bold|extrabold|black)\b|tracking-(tighter|tight|normal|wide)\b|leading-/

/** The bare `--tertiary` token, matched with a trailing boundary so `text-tertiary-foreground` cannot satisfy it. */
const BARE_TERTIARY = /(?:^|[^-\w])(?:text|bg)-tertiary(?![-\w])/g

/** The locale documents' nav landmark names, resolved per locale (`t('ariaLabel')`). */
const NAV_LANDMARK_LABEL: Readonly<Record<string, string>> = {
  en: 'Main menu',
  'pt-BR': 'Menu principal',
}

/** The one-row lookup the spec's `microInteractions` is read through. */
type MicroRow = {
  id?: string
  timing?: { duration?: number; ease?: string; css?: string }
  properties?: { scale?: string; underline?: string; label?: string }
  targets?: readonly string[]
  supersededBy?: string
}

/** The slice of `docs/mockup-spec.json` this probe reads, as data. */
type SpecShape = {
  data?: { nav?: readonly { id?: string; width?: number }[] }
  sections?: readonly { id?: string; anchor?: string }[]
  components?: {
    header?: {
      top?: {
        navPill?: {
          indicator?: { transition?: string }
          hover?: { from?: string; to?: string; timing?: { duration?: number; ease?: string } }
        }
        cvButton?: {
          height?: string
          font?: string
          magnet?: { strength?: number; maxShiftPx?: number }
        }
      }
    }
  }
  interactionArchitecture?: { microInteractions?: readonly MicroRow[] }
}

function micro(spec: SpecShape, id: string): MicroRow {
  const row = (spec.interactionArchitecture?.microInteractions ?? []).find(
    (entry) => entry.id === id,
  )
  if (!row) fail(`${SPEC_JSON}'s microInteractions carries no ${id} row`)
  return row
}

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** The first capture of a pattern, or a named failure — never a silent `undefined`. */
function capture(label: string, pattern: RegExp, text: string): string {
  const match = pattern.exec(text)
  if (!match) fail(`${label}: the spec's own text ${JSON.stringify(text)} does not match ${pattern}`)
  return match[1]
}

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

/**
 * One locale's server-rendered document.
 *
 * A production build's prerender wins when it exists, so the clause keeps its original meaning on a
 * built tree; on the working copy — where `.next` belongs to the dev server and cannot be built —
 * the same markup is fetched from the live app. `fail()` on a non-200 keeps a dead server a red
 * result rather than a silent skip.
 */
async function serverDocument(locale: string): Promise<string> {
  const built = join(process.cwd(), '.next', PRERENDER_DIR, `${locale}.html`)
  if (existsSync(built)) return readFileSync(built, 'utf8')
  const attempts: string[] = []
  for (const base of APP_URLS) {
    const url = `${base}/${locale}`
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(APP_FETCH_TIMEOUT_MS) })
      if (response.ok) return response.text()
      attempts.push(`${url} → ${response.status}`)
    } catch (error) {
      attempts.push(`${url} → ${(error as Error).message}`)
    }
  }
  fail(
    `${built} does not exist and no app answered (${attempts.join('; ')}) — the SSR half needs a production build or a running dev server`,
  )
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
  const spec = JSON.parse(read(SPEC_JSON)) as SpecShape
  const specNav = spec.data?.nav ?? []
  if (specNav.length !== 6) {
    fail(`${SPEC_JSON}'s data.nav does not carry six rows, measured ${specNav.length}`)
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

  // ── 3. The nav's one derivation (criterion 1) ─────────────────────────────────────────────
  // The per-item widths are retired (`nav.ts` records why: the capsule reads the active item's
  // live rectangle), so the old deep-equal against the spec's `data.nav[].width` now asserts the
  // field's ABSENCE on both sides — a re-introduced constant would make the marker's geometry a
  // second source of truth, which is exactly the drift the clause exists to catch.
  if (Object.hasOwn(headerConstants, 'NAV_ITEM_WIDTHS')) {
    fail(
      `${HEADER_CONSTANTS_FILE} still exports NAV_ITEM_WIDTHS — the capsule is measured from the active item's live rectangle, so a per-item width is a second source of truth`,
    )
  }
  if (headerConstants.NAV_ITEM_COUNT !== 6) {
    fail(`${HEADER_CONSTANTS_FILE}'s NAV_ITEM_COUNT is ${headerConstants.NAV_ITEM_COUNT}, expected 6`)
  }
  for (const row of specNav) {
    if (Object.hasOwn(row, 'width')) {
      fail(
        `${SPEC_JSON}'s data.nav[${JSON.stringify(row.id)}] still carries a per-item width — the spec's six rows describe ids, labels and anchors, not boxes`,
      )
    }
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

  // ── 5b. The landing is read from the flow, never from a painted rect ──────────────────────
  // `lenis.scrollTo(selector)` resolves `rect.top + animatedScroll`, and the handoff writes
  // `position: sticky` (`top: innerHeight − height`, `−240px` on Skills) onto every outgoing shell
  // and a `vh`-sized `y` translate onto every incoming one. A selector target therefore describes
  // where the shell *paints*: on a fresh load Skills resolved to `flowTop + 495 − 56` and arrived at
  // handoff progress 0.22 — scaled, blurred, content past its own top — and from a scrolled state it
  // resolved to `scrollY − 344`, the stuck rect's `−288px` plus the offset, a nudge that leaves the
  // pinned shell in place. The target is the shell's flow top instead, read through the handoff's
  // own `readDocumentTop`, and Lenis's document-level handler — which re-resolves the same selector
  // against the same painted rect and ignores `defaultPrevented` — is kept out of the trip.
  if (link.indexOf('readDocumentTop(') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} does not resolve the anchor target from the flow — a selector target reports a sticky shell's painted rect, not where it lives (the Skills landing defect)`,
    )
  }
  if (link.indexOf("from '@/components/sections/handoff-constants'") === -1) {
    fail(
      `${NAVBAR_LINK_FILE} imports no readDocumentTop from handoff-constants — the flow walk must keep its one home`,
    )
  }
  if (!/lenis\.scrollTo\(\s*readAnchorTop\(\s*item\.href\s*\)/.test(link)) {
    fail(
      `${NAVBAR_LINK_FILE} hands lenis.scrollTo( something other than the flow-derived anchor top — item.href is the selector form, which resolves a sticky shell's painted rect`,
    )
  }
  if (link.indexOf('event.stopPropagation()') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} lets Lenis's document-level anchor handler re-resolve the target from the painted rect, replacing the flow-derived number with it`,
    )
  }
  const stopAt = link.indexOf('event.stopPropagation()')
  const scrollToAt = link.indexOf('lenis.scrollTo(')
  if (stopAt === -1 || scrollToAt === -1 || stopAt > scrollToAt) {
    fail(
      `${NAVBAR_LINK_FILE} stops the native bubble after calling lenis.scrollTo( — Lenis's overriding call lands between the two`,
    )
  }

  // ── 6. The six focus targets, and the CTA's own pin staying green (D-11) ──────────────────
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
  // The hero's own focus target (WR-02). `#top` is the hero `<section>` rather than a `-heading` id,
  // and a `<section>` is not focusable — so the shell primitive carries D-11's tabindex on the first
  // shell, or `focusHeading('#top')` is a silent no-op and the `Home` item delivers no focus move.
  // Asserted separately from the loop above because `section.tsx` is the shared shell primitive: it
  // carries `{children}` and no `<h2>` of its own, so the heading clause does not apply to it.
  const sectionSource = stripComments(read(SECTION_FILE))
  if (sectionSource.indexOf('tabIndex={isFirst ? ANCHOR_FOCUS_TABINDEX : undefined}') === -1) {
    fail(
      `${SECTION_FILE} does not make the hero shell focusable — the Home item's focus move would be a silent no-op (WR-02)`,
    )
  }
  if (sectionSource.indexOf('ANCHOR_FOCUS_TABINDEX') === -1) {
    fail(`${SECTION_FILE} inlines the hero's focus tabindex instead of reading ANCHOR_FOCUS_TABINDEX`)
  }
  const focusTargetCount = ANCHOR_HEADINGS.length + 1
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

  // ── 8. The nav's box, its one map site and the dock's matching six (criterion 1) ──────────
  const navbar = stripComments(read(NAVBAR_FILE))
  const linkSource = stripComments(read(NAVBAR_LINK_FILE))
  const constantsSource = stripComments(read(HEADER_CONSTANTS_FILE))
  const css = stripComments(read(GLOBALS_FILE))

  // Re-expressed against the live-rectangle contract: the count is derived from the shipped list
  // (never a second literal) and the retired NAV_ITEM_WIDTHS array has no declaration at all.
  if (constantsSource.indexOf('NAV_ITEM_COUNT = NAV_ITEMS.length') === -1) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s NAV_ITEM_COUNT is not derived from NAV_ITEMS.length — a second literal is exactly the drift the one-derivation rule forbids`,
    )
  }
  if (constantsSource.indexOf('NAV_ITEM_WIDTHS') !== -1) {
    fail(
      `${HEADER_CONSTANTS_FILE} still names NAV_ITEM_WIDTHS — the item's box is its label plus --nav-item-padding-x, and the capsule reads the live rectangle`,
    )
  }
  if (count(navbar, 'NAV_ITEMS.map(') !== 1) {
    fail(
      `${NAVBAR_FILE} maps NAV_ITEMS ${count(navbar, 'NAV_ITEMS.map(')} times — one map site, no branch (UI-Consideration row 1)`,
    )
  }
  if (matches(navbar, /\.length\s*(?:===|!==|>|<)/g) !== 0) {
    fail(
      `${NAVBAR_FILE} carries a length conditional — a short nav is not an error state and gets no branch (UI-Consideration rows 22, 27)`,
    )
  }
  if (count(navbar, 'No ') !== 0 || count(navbar, 'Nothing') !== 0) {
    fail(`${NAVBAR_FILE} carries invented empty-state copy — the list renders fewer items and says nothing`)
  }
  // The item no longer reads a width from any list: its box is its own label plus the section's
  // one padding step, and the capsule is measured from that box.
  if (linkSource.indexOf('md:px-[var(--nav-item-padding-x)]') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} does not size its md+ box with --nav-item-padding-x — the item's box must be its label plus the one padding step, not a transcribed width`,
    )
  }
  for (const needle of ['--nav-item-w', 'NAV_ITEM_WIDTHS', 'index:']) {
    if (linkSource.indexOf(needle) !== -1) {
      fail(
        `${NAVBAR_LINK_FILE} still carries ${needle} — the item takes no index prop and writes no per-item width variable`,
      )
    }
  }
  for (const file of [NAVBAR_FILE, NAVBAR_LINK_FILE]) {
    const source = stripComments(read(file))
    if (source.indexOf('whitespace-nowrap') !== -1) {
      fail(
        `${file} sets whitespace-nowrap — the item's box is its own label, and the <ul> owns horizontal overflow below md (UI-Consideration row 31)`,
      )
    }
    if (source.indexOf('438') !== -1) {
      fail(`${file} hardcodes the pill's 438px width instead of letting the row size from its labels`)
    }
  }
  const specSections = spec.sections ?? []
  const specAnchors = specSections.map((entry) => entry.anchor)
  for (const item of headerConstants.NAV_ITEMS) {
    const matchesForHref = specAnchors.filter((anchor) => anchor === item.href)
    if (matchesForHref.length !== 1) {
      fail(
        `NAV_ITEMS[${item.id}].href is ${item.href}, which matches ${matchesForHref.length} of the spec's sections[] anchors — each nav href must be exactly one spec section's own anchor (row 19)`,
      )
    }
  }
  const dockConstants =
    require('@/components/sections/dock-constants') as typeof import('@/components/sections/dock-constants')
  const dockAnchors = dockConstants.DOCK_SECTIONS.map((entry) => entry.anchor)
  if (dockAnchors.length !== 6) {
    fail(
      `${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS carries ${dockAnchors.length} entries, expected six (row 19)`,
    )
  }
  for (const item of headerConstants.NAV_ITEMS) {
    if (!dockAnchors.includes(item.href)) {
      fail(
        `the dock's six sections do not carry the nav href ${item.href} — every expanded-nav destination must also be a tracked shell (row 19)`,
      )
    }
  }
  // Both states now name the same six shells, so the relation is an equality and not a superset:
  // a dock entry with no nav item would be reachable only from the icon state, which is the
  // defect the six-item nav exists to close.
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_ITEMS ids vs ${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS ids`,
    headerConstants.NAV_ITEMS.map((item: { id: string }) => item.id),
    dockConstants.DOCK_SECTIONS.map((entry) => entry.id),
  )

  // ── 9. The capsule's table, its ease mirror and its conditional existence (A2, R-2, D-03) ──
  const capsuleTable = headerConstants.NAV_CAPSULE_SECTION_INDEX
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_CAPSULE_SECTION_INDEX keys vs ${DOCK_CONSTANTS_FILE}'s DOCK_SECTIONS ids`,
    Object.keys(capsuleTable).sort(),
    dockConstants.DOCK_SECTIONS.map((entry) => entry.id).sort(),
  )
  for (const [sectionId, navIndex] of Object.entries(capsuleTable)) {
    if (
      !Number.isInteger(navIndex) ||
      navIndex < 0 ||
      navIndex >= headerConstants.NAV_ITEMS.length
    ) {
      fail(
        `${HEADER_CONSTANTS_FILE}'s NAV_CAPSULE_SECTION_INDEX maps ${sectionId} to ${navIndex}, which is not a valid NAV_ITEMS index — the capsule would travel off the row`,
      )
    }
  }
  // The table is the identity map now that the nav carries all six shells: re-expressed from the
  // v12 compression (Sobre→Início, experiencia/contato→Experiência), which only existed because
  // four items had to name six sections.
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s section-to-capsule table vs the spec's six-shell identity mapping`,
    { ...capsuleTable },
    { hero: 0, sobre: 1, skills: 2, projetos: 3, experiencia: 4, contato: 5 },
  )
  const slide = micro(spec, 'nav.indicator.slide')
  if (headerConstants.NAV_INDICATOR_DURATION_S !== slide.timing?.duration) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s NAV_INDICATOR_DURATION_S is ${headerConstants.NAV_INDICATOR_DURATION_S}, not the spec row's ${slide.timing?.duration}`,
    )
  }
  if (headerConstants.NAV_INDICATOR_EASE_CSS !== slide.timing?.css) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s NAV_INDICATOR_EASE_CSS is ${headerConstants.NAV_INDICATOR_EASE_CSS}, not microInteractions[nav.indicator.slide].timing.css (${slide.timing?.css})`,
    )
  }
  const pillTransition = String(spec.components?.header?.top?.navPill?.indicator?.transition ?? '')
  const pillBezier = capture(
    'navPill.indicator.transition',
    /cubic-bezier\(([^)]+)\)/,
    pillTransition,
  )
  const normalised = (value: string) =>
    `cubic-bezier(${value
      .split(',')
      .map((part) => part.trim())
      .join(', ')})`
  if (normalised(pillBezier) !== headerConstants.NAV_INDICATOR_EASE_CSS) {
    fail(
      `navPill.indicator.transition carries ${normalised(pillBezier)}, not the constant's ${headerConstants.NAV_INDICATOR_EASE_CSS} — the mirror is asserted against BOTH spec rows`,
    )
  }
  const declaredIndicatorEase = cssValue(css, '--nav-indicator-ease')
  if (declaredIndicatorEase !== headerConstants.NAV_INDICATOR_EASE_CSS) {
    fail(
      `${GLOBALS_FILE}'s --nav-indicator-ease is ${declaredIndicatorEase}, not ${HEADER_CONSTANTS_FILE}'s NAV_INDICATOR_EASE_CSS — the mirror can drift`,
    )
  }
  const declaredUiEase = cssValue(css, '--ease-ui')
  if (declaredIndicatorEase === declaredUiEase) {
    fail(
      `--nav-indicator-ease equals --ease-ui (${declaredIndicatorEase}) — the spec gives this bezier and the two strings must stay distinct, so a future simplification cannot silently collapse them`,
    )
  }
  if (navbar.indexOf('data-nav-indicator') === -1) {
    fail(`${NAVBAR_FILE} does not render the indicator element`)
  }
  if (navbar.indexOf('aria-hidden') === -1) {
    fail(`the indicator is not aria-hidden — it is a decorative layer (A11)`)
  }
  // The indicator's placement contract is the active item's live rectangle: all four offsets are
  // read in `placeIndicator()`, the retired `capsuleOffset()` helper is gone with the per-item
  // widths, and the first placement stamps `NAV_INDICATOR_PLACED_ATTR` that the stylesheet hides
  // the marker until.
  for (const edge of ['offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight']) {
    if (navbar.indexOf(edge) === -1) {
      fail(
        `${NAVBAR_FILE} does not read the active item's ${edge} — the capsule's four edges come from the live rectangle, not from a per-item constant`,
      )
    }
  }
  if (navbar.indexOf('capsuleOffset(') !== -1) {
    fail(`${NAVBAR_FILE} still carries capsuleOffset() — the arithmetic placement helper is retired`)
  }
  if (navbar.indexOf('NAV_INDICATOR_PLACED_ATTR') === -1) {
    fail(
      `${NAVBAR_FILE} does not stamp NAV_INDICATOR_PLACED_ATTR on the first placement — the marker would animate out of a zero-width box on load`,
    )
  }
  if (css.indexOf('[data-nav-indicator]:not([data-nav-indicator-placed])') === -1) {
    fail(
      `${GLOBALS_FILE} does not hide the unplaced indicator — the first paint would show the marker at the origin`,
    )
  }
  if (navbar.indexOf('useIsMobile()') === -1) {
    fail(`${NAVBAR_FILE} does not make the indicator conditional on the md+ capability read`)
  }
  if (navbar.indexOf('useEffect(') === -1 || navbar.indexOf('setMounted(true)') === -1) {
    fail(
      `${NAVBAR_FILE} carries no post-hydration mounted flag (a useEffect that calls setMounted(true)), so useIsMobile() alone — false during SSR — would render the indicator into the prerendered document (A2, R-2)`,
    )
  }
  if (count(navbar, 'mounted') < 2) {
    fail(
      `the mounted flag is not both declared and read, so it is not gating the indicator render (this clause asserts the flag is present and read, not the operand order of the condition)`,
    )
  }
  for (const locale of ['en', 'pt-BR']) {
    const html = await serverDocument(locale)
    if (html.indexOf('data-nav-indicator') !== -1) {
      fail(
        `the ${locale} prerendered document carries data-nav-indicator — the indicator's existence is conditional on the post-hydration mounted flag AND the md+ capability read, and useIsMobile() is false during SSR (A2, R-2)`,
      )
    }
    if (html.indexOf(`aria-label="${NAV_LANDMARK_LABEL[locale]}"`) === -1) {
      fail(
        `the ${locale} prerendered document does not carry the nav landmark's locale-resolved accessible name aria-label="${NAV_LANDMARK_LABEL[locale]}"`,
      )
    }
    if (matches(html, /data-nav-link/g) !== 6) {
      fail(
        `the ${locale} prerendered document carries ${matches(html, /data-nav-link/g)} nav links, expected exactly six (A1)`,
      )
    }
    if (html.indexOf('data-cv-top') === -1) {
      fail(`the ${locale} prerendered document carries no data-cv-top wrapper`)
    }
  }

  // ── 10. The label tint, the pointer gate and the retired hover's marker (D-03) ─────────────
  const tintRow = spec.components?.header?.top?.navPill?.hover
  if (!tintRow) {
    fail(
      `${SPEC_JSON}'s components.header.top.navPill carries no hover row — the tint has no declared home`,
    )
  }
  const tintDurationMs = Math.round((tintRow.timing?.duration ?? 0) * 1000)
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s NAV_LABEL_TINT vs components.header.top.navPill.hover read at run time`,
    { ...headerConstants.NAV_LABEL_TINT },
    { durationMs: tintDurationMs, from: tintRow.from, to: tintRow.to },
  )
  if (
    cssValue(css, '--nav-label-tint-duration') !== `${headerConstants.NAV_LABEL_TINT.durationMs}ms`
  ) {
    fail(
      `${GLOBALS_FILE}'s --nav-label-tint-duration is not ${headerConstants.NAV_LABEL_TINT.durationMs}ms — the tint's one duration can drift from its constant`,
    )
  }
  const superseded = micro(spec, 'nav.item.hover')
  if (superseded.supersededBy !== 'components.header.top.navPill.hover') {
    fail(
      `microInteractions[nav.item.hover] is not marked as superseded by components.header.top.navPill.hover (measured ${JSON.stringify(superseded.supersededBy)}) — its values stay legible, so the marker is what stops a later edit restoring hover-driven movement (T-04-07)`,
    )
  }
  if (headerConstants.NAV_HOVER_QUERY !== '(hover: hover) and (pointer: fine)') {
    fail(
      `${HEADER_CONSTANTS_FILE}'s NAV_HOVER_QUERY is ${JSON.stringify(headerConstants.NAV_HOVER_QUERY)}, not the literal (hover: hover) and (pointer: fine)`,
    )
  }
  if (linkSource.indexOf('matchMedia(NAV_HOVER_QUERY)') === -1) {
    fail(
      `${NAVBAR_LINK_FILE} does not read NAV_HOVER_QUERY through a matchMedia gate — below md and on touch the tint must be absent`,
    )
  }
  for (const needle of [
    'md:text-[color:var(--pill-content-muted)]',
    'md:text-[color:var(--dock-capsule-glyph)]',
    'md:group-hover:text-[color:var(--pill-content)]',
  ]) {
    if (linkSource.indexOf(needle) === -1) {
      fail(
        `${NAVBAR_LINK_FILE} does not carry ${needle} — the tint starts at the theme's muted content token, ends at the full one, and the current item reads the capsule's own foreground`,
      )
    }
  }
  for (const retired of [
    '--nav-underline-height',
    '--nav-label-lift',
    'data-nav-underline',
    'underlineHeightPx',
  ]) {
    if (linkSource.indexOf(retired) !== -1) {
      fail(
        `${NAVBAR_LINK_FILE} still names ${retired} — the underline and the label lift are retired with their two variables, so a pointer cannot move anything but colour (D-03)`,
      )
    }
  }
  for (const file of COMPONENT_FILES) {
    if (RAW_EASE.test(stripComments(read(file)))) {
      fail(`${file} names a raw ease string — the ease is always a registry key (D-05)`)
    }
  }

  // ── 11. The magnet: section-local, gated, registry-keyed, and no field visual ─────────────
  const cvButton = spec.components?.header?.top?.cvButton
  const magnetRow = micro(spec, 'magnetic.button')
  if (headerConstants.MAGNET_STRENGTH !== 0.35) {
    fail(`${HEADER_CONSTANTS_FILE}'s MAGNET_STRENGTH is ${headerConstants.MAGNET_STRENGTH}, expected 0.35`)
  }
  if (headerConstants.MAGNET_STRENGTH !== cvButton?.magnet?.strength) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_STRENGTH is ${headerConstants.MAGNET_STRENGTH}, not cvButton.magnet.strength (${cvButton?.magnet?.strength})`,
    )
  }
  // The clamp is part of the contract, not an implementation detail: the spec records the ceiling
  // beside the strength, the constant carries it, and the leaf must actually apply it to BOTH axes
  // of the displacement.
  if (headerConstants.MAGNET_MAX_SHIFT_PX !== cvButton?.magnet?.maxShiftPx) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_MAX_SHIFT_PX is ${headerConstants.MAGNET_MAX_SHIFT_PX}, not cvButton.magnet.maxShiftPx (${cvButton?.magnet?.maxShiftPx}) — the spec's unclamped formula and the shipped ceiling must agree`,
    )
  }
  if (headerConstants.MAGNET_MAX_SHIFT_PX <= 0) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_MAX_SHIFT_PX is ${headerConstants.MAGNET_MAX_SHIFT_PX} — a non-positive ceiling either freezes the magnet or inverts the clamp`,
    )
  }
  const magnetScaleTarget = Number(
    capture('magnetic.button scale', /->\s*(-?[\d.]+)\s*$/, String(magnetRow.properties?.scale ?? '')),
  )
  if (headerConstants.MAGNET_SCALE !== magnetScaleTarget) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_SCALE is ${headerConstants.MAGNET_SCALE}, not microInteractions[magnetic.button].properties.scale's target (${magnetScaleTarget})`,
    )
  }
  if (headerConstants.MAGNET_RELEASE_EASE !== 'magnetic') {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_RELEASE_EASE is ${JSON.stringify(headerConstants.MAGNET_RELEASE_EASE)}, not the registry key 'magnetic'`,
    )
  }
  if (!easeKeys.includes(headerConstants.MAGNET_RELEASE_EASE)) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_RELEASE_EASE is ${JSON.stringify(headerConstants.MAGNET_RELEASE_EASE)}, which is not one of the registry's keys ${JSON.stringify(easeKeys)}`,
    )
  }
  if (magnetRow.timing?.ease !== headerConstants.MAGNET_RELEASE_EASE) {
    fail(
      `microInteractions[magnetic.button].timing.ease is ${JSON.stringify(magnetRow.timing?.ease)}, not the release key ${JSON.stringify(headerConstants.MAGNET_RELEASE_EASE)}`,
    )
  }
  // The B1 amendment (C9, conflict #10): Phase 7 pinned the CV-only narrowing so it could not be
  // silently narrowed; Phase 8 pays that deferral, so the pin becomes the spec's own closed
  // four-name set. The intent is unchanged — the set is still asserted against a declared list.
  assertDeepEqual(`${HEADER_CONSTANTS_FILE}'s MAGNET_TARGETS`, [...headerConstants.MAGNET_TARGETS], [
    'cv-button',
    'contact-actions',
    'project-arrow',
    'back-to-top',
  ])
  const specTargets = magnetRow.targets ?? []
  if (specTargets.length !== 4) {
    fail(
      `microInteractions[magnetic.button].targets no longer names four entries (measured ${specTargets.length}) — re-read the row`,
    )
  }
  // The B2 amendment (C9, RESEARCH §B): the strict-narrowing guard could not survive the widening —
  // with both sets at four the old `4 >= 4` was TRUE and the probe failed on a correct tree. The
  // property the clause actually holds is "the target set tracks the spec", which is an EQUALITY.
  const magnetTargetCount = headerConstants.MAGNET_TARGETS.length as number
  if (magnetTargetCount === 0 || magnetTargetCount !== specTargets.length) {
    fail(
      `MAGNET_TARGETS names ${magnetTargetCount} target(s) against the spec's ${specTargets.length} — the target set must be non-empty and must track the spec exactly (C9, conflict #10)`,
    )
  }
  if (existsSync(join(process.cwd(), CHARGED_MAGNET_FILE))) {
    fail(
      `${CHARGED_MAGNET_FILE} exists — D-04 ships the magnet section-local because that directory is charged against the phase's measured headroom`,
    )
  }
  if (!existsSync(join(process.cwd(), MAGNET_FILE))) {
    fail(`${MAGNET_FILE} does not exist — the CV affordance's wrapper is missing`)
  }
  const magnet = stripComments(read(MAGNET_FILE))
  if (count(magnet, 'matchMedia(') !== 1) {
    fail(
      `${MAGNET_FILE} opens ${count(magnet, 'matchMedia(')} matchMedia reads — exactly one (the pointer gate) is permitted, because the reduced-motion reader is the provider's`,
    )
  }
  if (magnet.indexOf('matchMedia(NAV_HOVER_QUERY)') === -1) {
    fail(`${MAGNET_FILE} does not gate on NAV_HOVER_QUERY through matchMedia`)
  }
  if (magnet.indexOf('usePrefersReducedMotion()') === -1) {
    fail(`${MAGNET_FILE} does not read the provider's reduced-motion hook`)
  }
  for (const eventName of ['pointermove', 'pointerleave']) {
    if (magnet.indexOf(`addEventListener('${eventName}'`) === -1) {
      fail(`${MAGNET_FILE} does not attach the ${eventName} listener`)
    }
    if (magnet.indexOf(`removeEventListener('${eventName}'`) === -1) {
      fail(
        `${MAGNET_FILE} does not remove the ${eventName} listener in the effect's cleanup — a listener that outlives the gate or the component is the T-7-23 defect class`,
      )
    }
  }
  if (magnet.indexOf('.style.transform') === -1) {
    fail(
      `${MAGNET_FILE} does not write the transform as a raw style write — a custom-property or transform key in a tween config would be a non-allowlisted animated property`,
    )
  }
  if (magnet.indexOf('MAGNET_STRENGTH') === -1) {
    fail(`${MAGNET_FILE} does not read MAGNET_STRENGTH`)
  }
  // Both axes are clamped: one `MAGNET_MAX_SHIFT_PX` read per shift, so a single read means one
  // axis escaped the ceiling.
  if (count(magnet, 'MAGNET_MAX_SHIFT_PX') < 2) {
    fail(
      `${MAGNET_FILE} reads MAGNET_MAX_SHIFT_PX ${count(magnet, 'MAGNET_MAX_SHIFT_PX')} time(s) — each axis of the displacement must be clamped to the ceiling`,
    )
  }
  if (magnet.indexOf('EASES[MAGNET_RELEASE_EASE]') === -1) {
    fail(`${MAGNET_FILE} does not read the release ease through the registry key MAGNET_RELEASE_EASE`)
  }
  for (const visual of ['border-dashed', 'rounded-full', '<svg']) {
    if (magnet.indexOf(visual) !== -1) {
      fail(
        `${MAGNET_FILE} renders part of the field visual (${visual}) — cvButton.magnet.fieldVisual is a spec-board annotation, not a shipped layer (T-7-25)`,
      )
    }
  }

  // ── 12. The permit accounting, the typography bans and the carriers' survival (A16, C8) ───
  let tertiaryVariantSites = 0
  for (const file of PERMIT_FILES) {
    const source = stripComments(read(file))
    tertiaryVariantSites += count(source, "variant: 'tertiary'")
    tertiaryVariantSites += count(source, 'variant="tertiary"')
  }
  if (tertiaryVariantSites !== 1) {
    fail(
      `variant="tertiary" appears ${tertiaryVariantSites} times across the phase's files — permit #4's one name is the top-state CV affordance (T-7-22)`,
    )
  }
  let dockTertiarySites = 0
  for (const file of PERMIT_FILES) {
    const hits = matches(stripComments(read(file)), BARE_TERTIARY)
    if (file === DOCK_FILE) dockTertiarySites = hits
    else if (hits !== 0) {
      fail(
        `${file} carries ${hits} bare text-tertiary/bg-tertiary use(s) — permit #4's second state is the dock's icon only, and no seventh use may be added`,
      )
    }
  }
  if (dockTertiarySites !== 1) {
    fail(
      `${DOCK_FILE} carries ${dockTertiarySites} bare bg-tertiary uses, expected exactly one (permit #4's docked state)`,
    )
  }
  for (const file of PERMIT_FILES) {
    if (stripComments(read(file)).indexOf('ring-tertiary') !== -1) {
      fail(`${file} carries ring-tertiary — every focus ring this phase touches uses --ring (A10)`)
    }
  }
  for (const file of COMPONENT_FILES) {
    const source = stripComments(read(file))
    if (BANNED_TYPOGRAPHY.test(source)) {
      fail(
        `${file} carries a size, weight, tracking or leading utility — the type roles carry those values and a section never declares one (CONVENTIONS (c))`,
      )
    }
  }
  const logo = stripComments(read(LOGO_FILE))
  for (const needle of ['font-serif', 'italic']) {
    if (logo.indexOf(needle) === -1) {
      fail(
        `${LOGO_FILE} does not carry ${needle} — the one permitted composition is asserted by token co-presence, never as an ordered literal`,
      )
    }
  }
  if (logo.indexOf('data-nav-item') === -1) {
    fail(`${LOGO_FILE} lost its data-nav-item carrier`)
  }
  if (count(navbar, 'text-muted-foreground') !== 0) {
    fail(
      `${NAVBAR_FILE} carries text-muted-foreground — the md+ pill's idle item is --nav-idle-text, and the below-md muted token lives on the item (A12, A13)`,
    )
  }
  if (count(linkSource, 'text-muted-foreground') !== 1) {
    fail(
      `${NAVBAR_LINK_FILE} carries ${count(linkSource, 'text-muted-foreground')} text-muted-foreground uses, expected exactly one — the below-md idle token`,
    )
  }
  if (count(linkSource, 'md:text-[color:var(--pill-content-muted)]') !== 1) {
    fail(
      `${NAVBAR_LINK_FILE} does not pair the below-md --muted-foreground token with the pill's own muted content token at md+ — one token below md, one theme pair at md+ (A12, A13)`,
    )
  }
  if (count(linkSource, 'md:text-[color:var(--dock-capsule-glyph)]') !== 1) {
    fail(
      `${NAVBAR_LINK_FILE} does not give the current item the capsule's own foreground token — the glyph must invert against the cream capsule the way the dock's does`,
    )
  }
  const conventionsText = read(CONVENTIONS_FILE)
  for (const token of ['--nav-', '--cv-', 'indicator', 'magnetic']) {
    if (conventionsText.indexOf(token) !== -1) {
      fail(
        `${CONVENTIONS_FILE} names ${token} — this phase adds no convention and edits no layer, so the file must be unmodified (C9, §3d)`,
      )
    }
  }
  const carrierBlock = /const CARRIER_FILES[^=]*=\s*\[([\s\S]*?)\]/.exec(read(ENTRANCE_PROBE_FILE))
  if (!carrierBlock) {
    fail(
      `${ENTRANCE_PROBE_FILE} no longer declares a CARRIER_FILES array — the mirror cannot be read, so the two lists could drift`,
    )
  }
  const entranceCarriers = [...carrierBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1])
  assertDeepEqual(
    `phase-07-header's carrier list vs ${ENTRANCE_PROBE_FILE}'s CARRIER_FILES read as text`,
    [...CARRIER_FILES],
    entranceCarriers,
  )

  // ── The runner carries exactly one header entry, appended ─────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-header.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-header.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-header carriers ${CARRIER_FILES.length} chrome z-70 widths retired count ${headerConstants.NAV_ITEM_COUNT} navItems ${headerConstants.NAV_ITEMS.length} anchor offset ${headerConstants.ANCHOR_NAV.offset} duration ${headerConstants.ANCHOR_NAV.durationS} ease ${headerConstants.ANCHOR_NAV.ease} tabindex ${focusTargetCount} anchorsObjectForm true engines 1 capsuleSections ${Object.keys(capsuleTable).length} durationS ${headerConstants.NAV_INDICATOR_DURATION_S} ease ${headerConstants.NAV_INDICATOR_EASE_CSS} tint ${JSON.stringify({ ...headerConstants.NAV_LABEL_TINT })} superseded ${superseded.supersededBy} query ${JSON.stringify(headerConstants.NAV_HOVER_QUERY)} magnetStrength ${headerConstants.MAGNET_STRENGTH} magnetScale ${headerConstants.MAGNET_SCALE} magnetRelease ${headerConstants.MAGNET_RELEASE_EASE} magnetTargets ${JSON.stringify([...headerConstants.MAGNET_TARGETS])} specTargets ${specTargets.length} tertiaryVariantSites ${tertiaryVariantSites} dockTertiarySites ${dockTertiarySites} indicatorInPrerender false`,
  )
}
