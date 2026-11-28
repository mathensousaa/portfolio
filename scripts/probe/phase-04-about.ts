/**
 * The Sobre surface's committed evidence — ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04, plus the
 * hero→Sobre seam's structural shape (D-13, D-14).
 *
 * Six clause groups, each an assertion the phase's own architecture depends on:
 *
 *   1. `about.tsx` is a directive-free Server Component that renders **no eyebrow** — no
 *      `EYEBROW_SEPARATOR`, no `t('eyebrow')`, no `text-eyebrow` — and exactly one
 *      `<h2 id="sobre-heading">` with the serif italic accent, the `text-section-display-xl` role,
 *      and four `Reveal` leaves at `SOBRE_REVEAL.durationS`. (Re-expressed in v1.2 Phase 2, D-05:
 *      this group used to pin the spec's `index` literal *in the eyebrow*, and the eyebrow is
 *      retired from every section.)
 *   2. `about-portrait.tsx` imports `next/image`, guards on a null source, has both an `onLoad` and
 *      an `onError` path, and carries the SVG placeholder triple (`--border` stroke,
 *      `var(--dash-photo)` dasharray, `--border-width-hairline` stroke-width). `next.config.ts`
 *      declares **no** `images.remotePatterns`, so the placeholder is the shipped state (T-4-12).
 *      The `<Image>` is also gated on a same-origin source (`startsWith('/')`), because a remote
 *      `src` makes `next/image` throw *during render* before `onError` can fire, so the placeholder
 *      degradation would never run on the one path the config guarantees (WR-03).
 *   3. `about-cta.tsx` carries `href="#experiencia"` unconditionally, reads the two anchor tokens
 *      rather than their literals, and calls `preventDefault()` only after a truthiness check on the
 *      provider's engine handle (D-16, T-4-15).
 *   4. `hero-seam.tsx` carries exactly one scrubbed `ScrollTrigger`, zero `ScrollTrigger.refresh(`,
 *      zero `pin:`, zero `overflow-hidden`, and writes `HERO_COLLAPSE_VAR` through
 *      `style.setProperty` — a raw write, never a tween-config key (T-4-14).
 *   5. `tokens.ts`'s `SEAM.blurToPx` is the module's own `BLUR_CAP_PX` reference rather than a
 *      second `6` literal, and `SEAM.darkenTo` is 0.35 (D-14).
 *   6. `phase-03-primitives.ts`'s page-surface clause expects `0 / 0 / 0 / 0` — the assertion is
 *      kept, not loosened, so a fifth wrap still fails. Phase 5 moved the `[ skills ]` heading
 *      reveal out of `page.tsx` into `src/components/sections/skills.tsx`, amending both probes in
 *      one commit; Phase 6 then moved the remaining three headings and the footer out into the four
 *      new section components, amending both probes in one commit a second time (D-09).
 *   7. the `sobre.reveal.scroll` row's third param — its `80ms` stagger — and its two offsets have
 *      *consumers* in `about.tsx`, and the offsets lie inside the row's own declared range. The
 *      four leaves' delays are the spec's 0 / 80 / 160 / 240ms progression.
 *
 * Every expectation about copy and geometry is read out of `docs/mockup-spec.json` at run time. The
 * spec's `sections` and `animations` collections are **arrays of rows keyed by `id`**, so a dotted
 * lookup (`spec.sections.sobre`) is `undefined` and would make this probe RED on correct code;
 * `find(row => row.id === '…')` is the only correct read.
 *
 * It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10):
 * the section files carry `'use client'` and import React, GSAP and `next/image`, so requiring them
 * fails under the CommonJS probe program. It runs under `--conditions=react-server` for consistency
 * with the majority of the suite; the condition is inert here because no module it resolves differs
 * between the two resolution modes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The Sobre section — the surface ABOUT-01/03 assert on. */
const ABOUT_FILE = 'src/components/sections/about.tsx'
/** The portrait slot — ABOUT-02. */
const PORTRAIT_FILE = 'src/components/sections/about-portrait.tsx'
/** The CTA leaf — ABOUT-04. */
const CTA_FILE = 'src/components/sections/about-cta.tsx'
/** The hero→Sobre seam — D-13/D-14's one scrubbed trigger. */
const SEAM_FILE = 'src/components/sections/hero-seam.tsx'
/** The hero, which mounts the seam and declares the four attribute carriers. */
const HERO_FILE = 'src/components/sections/hero.tsx'
/** The motion number registry — the blur-cap and darken references. */
const TOKENS_FILE = 'src/lib/motion/tokens.ts'
/** The section-local constants module — `SOBRE_REVEAL`. */
const CONSTANTS_FILE = 'src/components/sections/hero-constants.ts'
/** The page-surface pin this plan amends. */
const PRIMITIVES_FILE = 'scripts/probe/phase-03-primitives.ts'
/** The token surface the placeholder's raw-SVG variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The Next config whose absent `images.remotePatterns` is the T-4-12 mitigation. */
const NEXT_CONFIG_FILE = 'next.config.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The two message files the `about.*` chrome copy lives in. */
const MESSAGES = ['messages/pt-BR.json', 'messages/en.json'] as const

/** The three `data-hero-*` carriers the seam queries. (The cue carrier was removed with the cue.) */
const HERO_CARRIERS: readonly string[] = [
  'data-hero-lead',
  'data-hero-socials',
  'data-hero-darken',
]

/** The three SVG placeholder declarations the outline is built from. */
const PLACEHOLDER_TRIPLE: readonly string[] = [
  'stroke="var(--border)"',
  '[stroke-dasharray:var(--dash-photo)]',
  '[stroke-width:var(--border-width-hairline)]',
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

/** The body of `globals.css`'s `@theme inline` block, so a token's home is asserted, not assumed. */
function themeBlock(css: string): string {
  const at = css.indexOf('@theme inline')
  if (at < 0) fail(`${GLOBALS_FILE} has no @theme inline block`)
  const open = css.indexOf('{', at)
  if (open < 0) fail(`${GLOBALS_FILE}'s @theme inline block has no body`)
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}') {
      depth--
      if (depth === 0) return css.slice(open + 1, i)
    }
  }
  return fail(`${GLOBALS_FILE}'s @theme inline block is unbalanced`)
}

/** One spec row out of an array keyed by `id` — never a dotted lookup. */
function rowById(rows: unknown, id: string, collection: string): Record<string, unknown> {
  if (!Array.isArray(rows)) {
    fail(`the spec's ${collection} collection is not an array of rows — resolve rows with find()`)
  }
  const row = (rows as { id?: string }[]).find((candidate) => candidate.id === id)
  if (!row) fail(`the spec's ${collection} collection carries no row with id "${id}"`)
  return row as Record<string, unknown>
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections: unknown
    animations: unknown
  }

  // ── The spec's own Sobre row and reveal row, read as data ────────────────────────────────
  const sobre = rowById(spec.sections, 'sobre', 'sections')
  const heading = sobre.heading as { plain: string; serifItalic: string; accent: string }
  const content = sobre.content as {
    paragraph1: string
    paragraph2: string
    cta: { label: string; href: string; icon: string }
    photo: { mockup: string }
  }
  const layout = sobre.layout as { row: string; textColumnGap: string }
  const revealRow = rowById(spec.animations, 'sobre.reveal.scroll', 'animations')
  const revealParams = (revealRow.params ?? {}) as Record<string, string>

  if (sobre.index !== '01') {
    fail(`the spec's Sobre index is not "01" — measured ${JSON.stringify(sobre.index)}`)
  }
  if (!String(content.photo.mockup).includes('6 6')) {
    fail(`the spec's photo mockup no longer declares the 6 6 dash pattern: ${content.photo.mockup}`)
  }
  if (!String(layout.row).includes('480px') || !String(layout.row).includes('320px')) {
    fail(`the spec's Sobre row no longer declares the 480px/320px floors: ${layout.row}`)
  }

  // ── 1. The Sobre section: copy, one heading, the accent, and its four reveals ─────────────
  const aboutSource = read(ABOUT_FILE)
  const about = stripComments(aboutSource)

  if (about.includes('use client')) {
    fail(`${ABOUT_FILE} carries a client directive — Sobre is a Server Component`)
  }
  // Re-expressed against the absence (v1.2 Phase 2, D-05). These clauses used to pin Sobre's
  // `01 — sobre` eyebrow: the spec's index literal, the single `EYEBROW_SEPARATOR` declaration and
  // the locked `' — '` literal. The eyebrow is retired from every section, so the same three
  // readings are now asserted at **zero** — a reintroduced node, constant or copy reds by name, and
  // the heading clauses below still pin the one `<h2>` the nav's anchor focus targets.
  if (count(about, 'EYEBROW_SEPARATOR') !== 0) {
    fail(
      `${ABOUT_FILE} still names the retired EYEBROW_SEPARATOR, measured ${count(about, 'EYEBROW_SEPARATOR')}`,
    )
  }
  if (count(about, "t('eyebrow')") !== 0) {
    fail(`${ABOUT_FILE} still renders the retired eyebrow copy — no section carries an eyebrow`)
  }
  if (count(about, 'text-eyebrow') !== 0) {
    fail(`${ABOUT_FILE} still carries the eyebrow node's text-eyebrow role class`)
  }
  if (count(about, '<h2') !== 1) {
    fail(`${ABOUT_FILE} must carry exactly one heading element, measured ${count(about, '<h2')}`)
  }
  if (count(about, '<h2 id="sobre-heading"') !== 1) {
    fail(`${ABOUT_FILE} must carry one <h2 id="sobre-heading">`)
  }
  if (!about.includes('text-section-display-xl')) {
    fail(`${ABOUT_FILE}'s heading does not carry the text-section-display-xl role`)
  }
  const accent = about.match(/className="([^"]*)"/g)?.find((match) => match.includes('font-serif'))
  if (!accent || !accent.includes('italic') || !accent.includes('text-tertiary')) {
    fail(
      `${ABOUT_FILE}'s accent span must carry font-serif, italic and text-tertiary together — measured ${accent}`,
    )
  }
  if (count(about, '<Reveal') !== 4) {
    fail(`${ABOUT_FILE} must own exactly four Reveal leaves, measured ${count(about, '<Reveal')}`)
  }
  if (count(about, 'duration={SOBRE_REVEAL.durationS}') !== 4) {
    fail(
      `${ABOUT_FILE}'s four reveals must each pass SOBRE_REVEAL.durationS, measured ${count(about, 'duration={SOBRE_REVEAL.durationS}')}`,
    )
  }
  if (!about.includes('AboutPortrait') || !about.includes('AboutCta')) {
    fail(`${ABOUT_FILE} must render the portrait slot and the CTA leaf`)
  }

  // ── 2. The portrait slot: the image behind the null check and the SVG placeholder ─────────
  const portraitSource = read(PORTRAIT_FILE)
  const portrait = stripComments(portraitSource)

  if (!portraitSource.includes("from 'next/image'")) {
    fail(`${PORTRAIT_FILE} does not import next/image`)
  }
  if (!portrait.includes('!avatarUrl')) {
    fail(`${PORTRAIT_FILE} does not guard on a null image source`)
  }
  if (!portrait.includes('onLoad') || !portrait.includes('onError')) {
    fail(`${PORTRAIT_FILE} must carry both an onLoad and an onError path`)
  }
  for (const declaration of PLACEHOLDER_TRIPLE) {
    if (!portrait.includes(declaration)) {
      fail(`${PORTRAIT_FILE}'s placeholder is missing ${declaration}`)
    }
  }
  if (portrait.includes('innerHTML')) {
    fail(`${PORTRAIT_FILE} renders the placeholder label through innerHTML (T-4-13)`)
  }
  if (!portrait.includes("t('portraitPlaceholder')")) {
    fail(`${PORTRAIT_FILE} does not read the placeholder label from chrome copy`)
  }
  // The remote-source hazard (WR-03): a remote `avatarUrl` makes `next/image` throw during render
  // (no `remotePatterns`), before `onError` can fire, so the documented placeholder degradation
  // would never run. The `<Image>` must be gated on a same-origin path.
  if (!portrait.includes("startsWith('/')")) {
    fail(
      `${PORTRAIT_FILE} does not gate the <Image> on a same-origin source — a remote avatarUrl would make next/image throw during render, bypassing the onError placeholder (WR-03)`,
    )
  }

  const theme = themeBlock(read(GLOBALS_FILE))
  for (const token of ['--border-width-hairline', '--dash-photo', '--sobre-photo-ratio']) {
    if (!theme.includes(token)) {
      fail(`${GLOBALS_FILE}'s @theme inline block no longer declares ${token}`)
    }
  }
  if (!/--dash-photo:\s*6 6/.test(theme)) {
    fail(`${GLOBALS_FILE}'s --dash-photo is not the spec's "6 6" dash pattern`)
  }
  if (read(NEXT_CONFIG_FILE).includes('remotePatterns')) {
    fail(
      `${NEXT_CONFIG_FILE} declares images.remotePatterns — T-4-12's mitigation is that no remote host is allow-listed`,
    )
  }

  // ── 3. The CTA: the anchor always present, the tokens not the literals ────────────────────
  const ctaSource = read(CTA_FILE)
  const cta = stripComments(ctaSource)

  if (!cta.includes(`href="${content.cta.href}"`)) {
    fail(`${CTA_FILE}'s anchor does not carry the spec's href ${content.cta.href}`)
  }
  if (!cta.includes('LENIS_ANCHOR_OFFSET') || !cta.includes('LENIS_ANCHOR_DURATION')) {
    fail(`${CTA_FILE} must read LENIS_ANCHOR_OFFSET and LENIS_ANCHOR_DURATION rather than the literals`)
  }
  if (cta.includes('-56') || cta.includes('1.2')) {
    fail(`${CTA_FILE} carries an anchor literal instead of the token (D-16)`)
  }
  const guardAt = cta.indexOf('if (!lenis) return')
  const preventAt = cta.indexOf('preventDefault()')
  if (guardAt < 0 || preventAt < 0 || guardAt > preventAt) {
    fail(
      `${CTA_FILE} must return before preventDefault() when the engine handle is null — measured guard ${guardAt}, preventDefault ${preventAt}`,
    )
  }
  if (!cta.includes('EASES.handoff.gsap')) {
    fail(`${CTA_FILE} does not take its ease from the registry's handoff name`)
  }
  if (/['"]power[0-9]/.test(cta)) {
    fail(`${CTA_FILE} writes a raw ease string instead of the registry's name`)
  }

  // ── 4. The seam: one scrubbed trigger, no refresh, no pin, no shell clip ──────────────────
  const seamSource = read(SEAM_FILE)
  const seam = stripComments(seamSource)

  const seamCounts: readonly [string, number][] = [
    ['scrollTrigger:', 1],
    ['scrub: SEAM.scrubS', 1],
    ['revertOnUpdate', 1],
    ['style.setProperty', 1],
    ['usePrefersReducedMotion(', 1],
    ['ScrollTrigger.refresh(', 0],
    ['pin:', 0],
    ['overflow-hidden', 0],
  ]
  for (const [needle, expected] of seamCounts) {
    const measured = count(seam, needle)
    if (measured !== expected) {
      fail(`${SEAM_FILE} must carry "${needle}" exactly ${expected} time(s), measured ${measured}`)
    }
  }
  if (!seam.includes('HERO_COLLAPSE_VAR')) {
    fail(`${SEAM_FILE} does not write HERO_COLLAPSE_VAR`)
  }
  const customPropertyKeys = seam.match(/'--[a-z-]+'\s*:/g) ?? []
  if (customPropertyKeys.length > 0) {
    fail(
      `${SEAM_FILE} carries a --custom-property tween-config key: ${customPropertyKeys.join(', ')} — the props probe's allowlist would turn RED`,
    )
  }
  if (!seam.includes('if (reducedMotion) return')) {
    fail(`${SEAM_FILE} does not return before creating anything under reduced motion`)
  }
  if (!/blurPermitted \?/.test(seam) || !seam.includes("'none'") || !seam.includes('SEAM.blurToPx')) {
    fail(`${SEAM_FILE}'s filter does not resolve to 'none' when blur is not permitted`)
  }
  if (!seam.includes('SEAM.incomingFromVh')) {
    fail(`${SEAM_FILE} does not lift Sobre from SEAM.incomingFromVh`)
  }

  const hero = stripComments(read(HERO_FILE))
  for (const carrier of HERO_CARRIERS) {
    if (count(hero, carrier) !== 1) {
      fail(`${HERO_FILE} must carry "${carrier}" exactly once, measured ${count(hero, carrier)}`)
    }
  }
  if (count(hero, '<HeroSeam') !== 1) {
    fail(`${HERO_FILE} must mount HeroSeam exactly once, measured ${count(hero, '<HeroSeam')}`)
  }
  if (hero.includes('use client')) {
    fail(`${HERO_FILE} gained a client directive`)
  }

  // ── 5. tokens.ts: the blur cap is a reference, and the darken value is the mechanics' one ──
  const tokens = stripComments(read(TOKENS_FILE))
  if (!/blurToPx:\s*BLUR_CAP_PX/.test(tokens)) {
    fail(`${TOKENS_FILE}'s SEAM.blurToPx is not a reference to the module's own BLUR_CAP_PX`)
  }
  if (!/darkenTo:\s*0\.35/.test(tokens)) {
    fail(`${TOKENS_FILE}'s SEAM.darkenTo is not 0.35`)
  }

  // ── 6. The page-surface pin is amended, not loosened ──────────────────────────────────────
  // `phase-03-primitives.ts`'s demo-surface clause now expects **zero** split wraps and zero generic
  // wraps, because Phase 6 moved the three remaining headings and the footer out of `page.tsx` into
  // the four new section components. The tuple is **kept as an equality**: all four literals read
  // `!== 0`, none is widened to a range and none of the captures is deleted, so a fifth wrap still
  // fails. This clause reads that file's own literals by regex, which is what makes the two pins
  // mutually constraining — amending one alone leaves the suite RED on a correct tree.
  const primitives = stripComments(read(PRIMITIVES_FILE))
  const amended: readonly [RegExp, string][] = [
    [/splitWraps\s*!==\s*0/, 'splitWraps !== 0'],
    [/headingWraps\s*!==\s*0/, 'headingWraps !== 0'],
    [/eyebrowWraps\s*!==\s*0/, 'eyebrowWraps !== 0'],
    [/revealWraps\s*!==\s*0/, 'revealWraps !== 0'],
  ]
  for (const [pattern, label] of amended) {
    if (!pattern.test(primitives)) {
      fail(`${PRIMITIVES_FILE}'s page-surface clause is missing ${label}`)
    }
  }

  // ── The chrome copy is the spec's own, in both locales ────────────────────────────────────
  const constants = stripComments(read(CONSTANTS_FILE))
  if (!/durationS:\s*0\.6/.test(constants) || !/staggerS:\s*0\.08/.test(constants)) {
    fail(`${CONSTANTS_FILE}'s SOBRE_REVEAL does not carry the spec's 0.6s / 80ms pair`)
  }
  if (!String(revealParams.duration).startsWith('600') || !String(revealParams.stagger).startsWith('80')) {
    fail(
      `the spec's sobre.reveal.scroll row no longer declares 600ms / 80ms: ${JSON.stringify(revealParams)}`,
    )
  }

  // The spec row's third param — the stagger — must have a *consumer*, not just a declaration.
  // `SOBRE_REVEAL.staggerS` is the spec's `80ms`; a declared spec value that no code reads is exactly
  // the failure class `phase-03-primitives.ts` clause 12 (`HEADING_REVEAL.trigger`) exists to catch,
  // and the seeded validation strategy claimed these per-element delays were asserted while nothing
  // pinned them. The four leaves' delays are the spec's implied 0 / 80 / 160 / 240ms progression: the
  // first leaf carries no delay and the other three step through the token. The two offset tokens are
  // bound to the row's own declared range rather than transcribed, so a spec change to that range
  // cannot leave the clause green.
  const offsetRange = String(revealParams.offset ?? '').match(/(\d+)\D+(\d+)/)
  if (!offsetRange) {
    fail(
      `the spec's sobre.reveal.scroll row no longer declares a numeric offset range: ${JSON.stringify(revealParams.offset)}`,
    )
  }
  const offsetFloor = Number(offsetRange[1])
  const offsetCeiling = Number(offsetRange[2])
  const staggerConsumers = count(about, 'SOBRE_REVEAL.staggerS')
  if (staggerConsumers !== 3) {
    fail(
      `${ABOUT_FILE} must consume SOBRE_REVEAL.staggerS on three of its four Reveal leaves (the spec's ${revealParams.stagger} stagger; the first leaf carries no delay), measured ${staggerConsumers}`,
    )
  }
  for (const expression of [
    'delay={SOBRE_REVEAL.staggerS}',
    'delay={SOBRE_REVEAL.staggerS * 2}',
    'delay={SOBRE_REVEAL.staggerS * 3}',
  ]) {
    if (!about.includes(expression)) {
      fail(
        `${ABOUT_FILE} does not carry "${expression}" — the Sobre reveals are no longer the spec's 0 / 80 / 160 / 240ms stagger progression`,
      )
    }
  }
  for (const token of ['paragraphOffsetPx', 'photoOffsetPx'] as const) {
    if (!about.includes(`SOBRE_REVEAL.${token}`)) {
      fail(
        `${ABOUT_FILE} declares no consumer for SOBRE_REVEAL.${token} — a spec-derived offset no code reads`,
      )
    }
    const declared = Number((constants.match(new RegExp(`${token}:\\s*(\\d+)`)) ?? [])[1])
    if (!(declared >= offsetFloor && declared <= offsetCeiling)) {
      fail(
        `${CONSTANTS_FILE}'s ${token} (${declared}) is outside the spec's declared "${revealParams.offset}" offset range`,
      )
    }
  }

  for (const file of MESSAGES) {
    const messages = JSON.parse(read(file)) as {
      about?: {
        heading?: string
        headingAccent?: string
        paragraphs?: string[]
        cta?: string
        portraitPlaceholder?: string
      }
    }
    const aboutCopy = messages.about
    if (!aboutCopy) fail(`${file} carries no about block`)
    for (const key of [
      'heading',
      'headingAccent',
      'paragraphs',
      'cta',
      'portraitPlaceholder',
    ] as const) {
      if (!(key in aboutCopy)) fail(`${file} carries no about.${key}`)
    }
    // Re-expressed against the absence (v1.2 Phase 2, D-05): this block used to require
    // `about.eyebrow` and compare it to the spec's `sections[sobre].eyebrow`, a row the spec no
    // longer carries. The copy is retired, so the positive form is that the key is gone — a
    // re-introduced `about.eyebrow` reds here, and `phase-07-i18n.ts` asserts the same absence
    // through its EXCLUDED list.
    if ('eyebrow' in aboutCopy) {
      fail(`${file} still carries the retired about.eyebrow key — no section renders an eyebrow`)
    }
    if (!Array.isArray(aboutCopy.paragraphs) || aboutCopy.paragraphs.length !== 2) {
      fail(`${file}'s about.paragraphs is not a two-element array`)
    }
    // The spec's own Sobre row is the pt-BR copy; `en` mirrors its shape rather than inventing a
    // biography, so only the pt-BR file is asserted against the spec verbatim.
    if (!file.startsWith('messages/pt-BR')) continue
    if (aboutCopy.heading !== heading.plain) {
      fail(`${file}'s about.heading is not the spec's ${JSON.stringify(heading.plain)}`)
    }
    if (aboutCopy.headingAccent !== heading.serifItalic) {
      fail(`${file}'s about.headingAccent is not the spec's ${JSON.stringify(heading.serifItalic)}`)
    }
    if (aboutCopy.cta !== content.cta.label) {
      fail(`${file}'s about.cta is not the spec's ${JSON.stringify(content.cta.label)}`)
    }
    // The about copy is authored now: the spec's bracketed Sobre row was the placeholder, so the
    // positive assertion is that neither paragraph carries a sentinel and each is a real sentence.
    for (const paragraph of aboutCopy.paragraphs as unknown[]) {
      if (typeof paragraph !== 'string' || paragraph.includes('[') || paragraph.length < 80) {
        fail(`${file}'s about.paragraphs still carries a placeholder or a stub-length line`)
      }
    }
  }

  console.log(
    `phase-04-about about {h2:${count(about, '<h2')},reveals:${count(about, '<Reveal')}} portrait {image:1,placeholder:3} cta {href:${content.cta.href}} stagger ${staggerConsumers}/3 offsets ${offsetFloor}-${offsetCeiling}`,
  )
  console.log(
    `phase-04-about seam {triggers:${count(seam, 'scrollTrigger:')},scrub:"SEAM.scrubS",refresh:${count(seam, 'ScrollTrigger.refresh(')},pin:${count(seam, 'pin:')}} carriers ${HERO_CARRIERS.length} blurCap ${/blurToPx:\s*BLUR_CAP_PX/.test(tokens)} darken 0.35 pageSurface 0/0/0/0`,
  )
}
