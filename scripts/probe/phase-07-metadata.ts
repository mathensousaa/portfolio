/**
 * The metadata surface's committed evidence — SEO-01 (D-15, D-16, C15, T-7-14…T-7-20).
 *
 * Six clause groups, each an assertion the phase's metadata obligation depends on:
 *
 *   1. **The `meta.*` equalities.** `SITE_ROLE` is `meta.role`, `SITE_ORIGIN` is the spec domain
 *      with the scheme, `OG_SIZE`/`OG_CONTENT_TYPE` are the platform values, `LOCALE_ALTERNATES` is
 *      `meta.locales` and `DEFAULT_LOCALE` is `meta.defaultLocale` — every one read out of
 *      `docs/mockup-spec.json` at run time.
 *   2. **The Satori mirror.** `OG_BACKGROUND`/`OG_FOREGROUND` equal the `.dark` block's
 *      `--background`/`--primary` literals exactly, so the OG palette cannot drift from the site's.
 *   3. **The six facts per locale.** The layout composes `metadataBase`, `alternates`, `openGraph`,
 *      `twitter` and drives `<html lang>` off `LOCALE_LANG_CODES`, and the builders read
 *      `SITE_ORIGIN` — **never** a request header and **never** `routing.locales[0]`.
 *   4. **The layout pins.** One `dangerouslySetInnerHTML` (T-7-16), one `<MotionProvider`, one
 *      `<DebugOverlay`, one `<CustomCursor` (Phase 8 replaced the hero-only overlay with the global
 *      cursor at the same mount point), no client directive, the three gate needles and
 *      `generateStaticParams`.
 *   5. **The OG route.** The three exports, `ImageResponse`, `params` awaited, flexbox only, the two
 *      custom properties declared in-tree, no `fonts`, no `<img>`, no `searchParams`, a bounded box.
 *   6. **The inherited mitigation.** `next.config.ts` declares no `images.remotePatterns`
 *      (T-7-19) and `phase-04-about.ts` is unamended.
 *
 * It requires `@/lib/seo/metadata` **in process** — which is why `tsconfig.probe.json`'s `include`
 * gains it (the module is directive-free and runtime-import-light). Every file is read as text.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { Locale } from '@/i18n/locales'
import {
  DEFAULT_LOCALE,
  LOCALE_ALTERNATES,
  OG_BACKGROUND,
  OG_CONTENT_TYPE,
  OG_FOREGROUND,
  OG_SIZE,
  SITE_ORIGIN,
  SITE_ROLE,
  alternateLanguages,
  canonicalUrl,
} from '@/lib/seo/metadata'

/** The uncharged constants module — required in process (C9). */
const SEO_FILE = 'src/lib/seo/metadata.ts'
/** The per-locale metadata surface. */
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
/** The build-time OG route. */
const OG_FILE = 'src/app/[locale]/opengraph-image.tsx'
/** The stylesheet the Satori mirror is compared against. */
const GLOBALS_FILE = 'src/globals.css'
/** The Next config the inherited `remotePatterns` ban is read out of. */
const NEXT_CONFIG_FILE = 'next.config.ts'
/** The committed `remotePatterns` pin this phase must NOT amend. */
const ABOUT_PROBE_FILE = 'scripts/probe/phase-04-about.ts'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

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

/** @throws when the `.dark` block's two literals and the module's two do not match. */
function assertSatoriMirror(): void {
  const css = read(GLOBALS_FILE)
  const start = css.indexOf('.dark {')
  const block = css.slice(start, css.indexOf('}', start))
  const background = (block.match(/--background:\s*([^;]+);/) ?? [])[1]?.trim()
  const primary = (block.match(/--primary:\s*([^;]+);/) ?? [])[1]?.trim()
  if (OG_BACKGROUND !== background) {
    fail(
      `OG_BACKGROUND ${JSON.stringify(OG_BACKGROUND)} does not equal the .dark block's --background ${JSON.stringify(background)}`,
    )
  }
  if (OG_FOREGROUND !== primary) {
    fail(
      `OG_FOREGROUND ${JSON.stringify(OG_FOREGROUND)} does not equal the .dark block's --primary ${JSON.stringify(primary)}`,
    )
  }
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    meta: { role: string; domain: string; defaultLocale: string; locales: string[] }
  }

  // ── Group 1: the meta.* equalities ───────────────────────────────────────────────────────
  if (SITE_ROLE !== spec.meta.role) fail(`SITE_ROLE ${JSON.stringify(SITE_ROLE)} !== spec.meta.role`)
  if (SITE_ORIGIN !== `https://${spec.meta.domain}`) fail(`SITE_ORIGIN ${SITE_ORIGIN} !== https://${spec.meta.domain}`)
  if (OG_SIZE.width !== 1200 || OG_SIZE.height !== 630) fail('OG_SIZE is not 1200x630')
  if (OG_CONTENT_TYPE !== 'image/png') fail(`OG_CONTENT_TYPE ${OG_CONTENT_TYPE} !== image/png`)
  if (LOCALE_ALTERNATES.join('|') !== spec.meta.locales.join('|')) {
    fail(`LOCALE_ALTERNATES ${LOCALE_ALTERNATES.join(',')} !== spec.meta.locales ${spec.meta.locales.join(',')}`)
  }
  if (DEFAULT_LOCALE !== spec.meta.defaultLocale) {
    fail(`DEFAULT_LOCALE ${DEFAULT_LOCALE} !== spec.meta.defaultLocale ${spec.meta.defaultLocale}`)
  }
  // The x-default builder takes DEFAULT_LOCALE, never the first locale.
  const languages = alternateLanguages()
  if (languages['x-default'] !== canonicalUrl(DEFAULT_LOCALE)) {
    fail("alternateLanguages() does not build x-default from DEFAULT_LOCALE")
  }
  for (const locale of spec.meta.locales) {
    if (languages[locale] !== canonicalUrl(locale as Locale)) {
      fail(`alternateLanguages() is missing the ${locale} entry`)
    }
  }

  // ── Group 2: the Satori mirror ───────────────────────────────────────────────────────────
  assertSatoriMirror()

  // ── Group 3: the six facts per locale ────────────────────────────────────────────────────
  const seo = stripComments(read(SEO_FILE))
  if (seo.includes('headers()') || seo.includes('next/headers')) {
    fail(`${SEO_FILE} reads a request header — the canonical must come from SITE_ORIGIN alone`)
  }
  if (seo.includes('routing.locales[0]')) {
    fail(`${SEO_FILE} takes the first locale as the default instead of DEFAULT_LOCALE`)
  }
  if (seo.includes('metadataBase')) {
    fail(`${SEO_FILE} declares metadataBase — that belongs to generateMetadata in the layout`)
  }
  const layout = stripComments(read(LAYOUT_FILE))
  for (const needle of [
    'metadataBase',
    'alternates',
    'canonical',
    'languages',
    'openGraph',
    'twitter',
    'canonicalUrl(',
    'alternateLanguages()',
    'LOCALE_LANG_CODES',
    'getMessages({ locale })',
  ]) {
    if (!layout.includes(needle)) fail(`${LAYOUT_FILE} does not compose ${needle}`)
  }

  // ── Group 4: the layout pins ─────────────────────────────────────────────────────────────
  if (count(layout, 'dangerouslySetInnerHTML') !== 1) {
    fail(`${LAYOUT_FILE} carries ${count(layout, 'dangerouslySetInnerHTML')} dangerouslySetInnerHTML sinks, expected exactly 1 (T-7-16)`)
  }
  for (const needle of ['<MotionProvider', '<DebugOverlay', '<CustomCursor']) {
    if (count(layout, needle) !== 1) fail(`${LAYOUT_FILE} mounts ${needle} ${count(layout, needle)} times, expected exactly 1`)
  }
  if (layout.includes("'use client'")) fail(`${LAYOUT_FILE} carries a client directive`)
  for (const needle of ['dataset.entrance', 'setTimeout', 'ENTRANCE_GATE_SAFETY_MS})']) {
    if (!layout.includes(needle)) fail(`${LAYOUT_FILE} lost the gate needle ${needle}`)
  }
  if (!layout.includes('generateStaticParams') || !layout.includes('routing.locales.map')) {
    fail(`${LAYOUT_FILE}'s generateStaticParams no longer covers routing.locales`)
  }

  // ── Group 5: the OG route ────────────────────────────────────────────────────────────────
  const og = stripComments(read(OG_FILE))
  for (const needle of [
    'export const alt',
    'export const size',
    'export const contentType',
    'ImageResponse',
    'OG_SIZE',
    'OG_CONTENT_TYPE',
    'SITE_ROLE',
    'await params',
  ]) {
    if (!og.includes(needle)) fail(`${OG_FILE} is missing ${needle}`)
  }
  if (og.includes('display: grid')) fail(`${OG_FILE} uses display: grid — Satori is flexbox-only here`)
  // `next/og` 15.5 rejects a `var()` inside a CSS shorthand, so the two literals go straight into
  // `backgroundColor` / `color`; the colours stay the metadata module's own, never a stylesheet read.
  if (!og.includes('backgroundColor: OG_BACKGROUND') || !og.includes('color: OG_FOREGROUND')) {
    fail(`${OG_FILE} does not paint with OG_BACKGROUND / OG_FOREGROUND directly`)
  }
  if (og.includes('var(--og-') || og.includes('background: var(')) {
    fail(`${OG_FILE} reads a var(--og-*) — Satori refuses a function token in a CSS shorthand`)
  }
  if (og.includes('var(--background)') || og.includes('var(--primary)')) {
    fail(`${OG_FILE} reads var(--background)/var(--primary) directly — Satori never loads the stylesheet`)
  }
  if (og.includes('fonts')) fail(`${OG_FILE} passes a fonts option`)
  if (og.includes('<img')) fail(`${OG_FILE} renders an <img>`)
  if (og.includes('searchParams')) fail(`${OG_FILE} reads searchParams (T-7-15)`)
  if (!og.includes('maxWidth')) fail(`${OG_FILE} carries no maxWidth — the description node must be bounded`)

  // ── Group 6: the inherited mitigation ────────────────────────────────────────────────────
  if (read(NEXT_CONFIG_FILE).includes('remotePatterns')) {
    fail(`${NEXT_CONFIG_FILE} declares images.remotePatterns — T-4-12's mitigation is weakened`)
  }
  if (!read(ABOUT_PROBE_FILE).includes('remotePatterns')) {
    fail(`${ABOUT_PROBE_FILE} no longer asserts the remotePatterns ban — it was amended`)
  }

  // ── The runner carries exactly one metadata entry, appended ──────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-07-metadata.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-07-metadata.ts entry (append, never replace)`)
  }

  console.log(
    `phase-07-metadata role ${SITE_ROLE} origin ${SITE_ORIGIN} size ${OG_SIZE.width}x${OG_SIZE.height} type ${OG_CONTENT_TYPE} locales ${LOCALE_ALTERNATES.length} default ${DEFAULT_LOCALE} xdefault ${languages['x-default']} mirror true facts 6 sinks 1 mounts 3 staticParams true ogExports 3 flexOnly true searchParams 0 remotePatterns 0`,
  )
}
