/**
 * The skills section's accessibility evidence — SKILLS-07's structural half (D-15) plus the
 * colour-token discipline CONVENTIONS (b) binds.
 *
 * Six clause groups:
 *
 *   1. `src/components/skills/skill-tile.tsx` carries `aria-hidden="true"` on its root, is a
 *      `<div>` (zero `<button`, zero `<a `, zero `tabIndex`), and renders its logo slot
 *      **conditionally** on `skill.icon`. A tile is never focusable, so `aria-hidden` on a
 *      focusable element is impossible by construction rather than by convention.
 *   2. `src/components/skills/gravity-box.tsx` carries `aria-hidden="true"` on the world layer
 *      node and no focusable descendant at all.
 *   3. `src/components/sections/skills.tsx` carries exactly **one** `<h2` and it keeps the
 *      `id="skills-heading"` element Phase 1 shipped — the eyebrow and the hint are `<p>`s, so the
 *      section can never carry a second heading.
 *   4. The visually-hidden list exists (`sr-only`, `id={HIDDEN_LIST_ID}`) and maps over the six
 *      categories, one nested `<ul` per group. The assertion is on the map site and the id
 *      reference, never on a literal count that a payload change would turn red.
 *   5. **No bare `text-tertiary` / `bg-tertiary` class** in `src/components/skills/` — matched with
 *      a trailing boundary so the permitted `text-tertiary-foreground` surface token cannot match
 *      (UI-SPEC A8: `--tertiary` is never a focus ring).
 *   6. The fill variants name only `--primary` / `--primary-foreground` / `--green-deep`, and the
 *      tile carries no hex and no oklch literal (CONVENTIONS (b)).
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10): `skill-tile.tsx` is directive-free but renders JSX, and `gravity-box.tsx` carries
 * `'use client'` and imports React and GSAP. It runs under `--conditions=react-server` for
 * consistency with the majority of the suite; the condition is inert here because no module it
 * resolves differs between the two resolution modes.
 *
 * The 6-pill / 6-`aria-pressed` / 6-`aria-controls` / 27-item clauses are plan 05-02's additions —
 * asserting them now would be RED on correct code.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'

/** One tile: the `cva` fill variants, the 96px box, the conditional logo slot. */
const TILE_FILE = 'src/components/skills/skill-tile.tsx'
/** The icon data module: the 22 monochrome Simple Icons paths and the prototype-safe lookup. */
const ICONS_FILE = 'src/components/skills/tile-icons.ts'
/** The client leaf: the box, the world layer and the static pile. */
const LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The Server Component section: the one `<h2>` and the visually-hidden list. */
const SECTION_FILE = 'src/components/sections/skills.tsx'
/** The directory the bare-colour-token clause is scoped to. */
const SKILLS_DIR = 'src/components/skills'

/** The 22 non-null `Skill.icon` slugs the spec's tiles carry (`data.skillTiles.tiles[].slug`). */
const ICON_SLUGS: readonly string[] = [
  'typescript',
  'python',
  'postgresql',
  'react',
  'nodedotjs',
  'docker',
  'nextdotjs',
  'mongodb',
  'nestjs',
  'terraform',
  'graphql',
  'fastapi',
  'django',
  'redis',
  'supabase',
  'tailwindcss',
  'express',
  'langchain',
  'rabbitmq',
  'javascript',
  'vuedotjs',
  'n8n',
]

/** The code forms that must appear nowhere in the icon module's code (T-5-09). */
const ABSENT_IN_ICONS: readonly string[] = [
  'fill="#',
  'http',
  'dangerouslySetInnerHTML',
  'innerHTML',
  '=== undefined',
]

/** The colour utilities a tile fill may name — the §3c token pairs, plus the two type roles. */
const ALLOWED_UTILITIES: readonly string[] = [
  'bg-primary',
  'text-primary-foreground',
  'bg-primary-foreground',
  'text-primary',
  'bg-green-deep',
  'text-mono-tiny',
  'text-eyebrow',
]

/** The code forms that must appear nowhere in the tile. */
const ABSENT_IN_TILE: readonly string[] = ['<button', '<a ', 'tabIndex']

/** The code forms that must appear nowhere in the world layer or the tile. */
const ABSENT_IN_LEAF: readonly string[] = ['<button', '<a ', 'tabIndex']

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

/** The opening tag that carries `anchor`, so a marker's own element is asserted rather than assumed. */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

/** Every `.ts`/`.tsx` file under a directory, with forward-slash paths, in sorted order. */
function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out.sort()
}

export async function run(): Promise<void> {
  // ── 1. The tile: aria-hidden on the root, no focusability, a conditional logo slot ───────
  const tile = stripComments(read(TILE_FILE))

  const tileRoot = openingTagAround(tile, 'data-slot="skill-tile"')
  if (!tileRoot.includes('aria-hidden="true"')) {
    fail(`${TILE_FILE}'s tile root does not carry aria-hidden="true"`)
  }
  for (const form of ABSENT_IN_TILE) {
    if (count(tile, form) !== 0) {
      fail(`${TILE_FILE} carries ${form} — a tile is never focusable (UI-SPEC A1)`)
    }
  }
  if (!tile.includes('logoPath === null')) {
    fail(`${TILE_FILE} does not render its logo slot conditionally on the resolved logo path (UI-SPEC conflict #4)`)
  }

  // ── 2. The world layer: aria-hidden on its own node, no focusable descendant ─────────────
  const leaf = stripComments(read(LEAF_FILE))

  const worldLayer = openingTagAround(leaf, 'data-skills-world')
  if (!worldLayer.includes('aria-hidden="true"')) {
    fail(`${LEAF_FILE}'s world layer does not carry aria-hidden="true"`)
  }
  for (const form of ABSENT_IN_LEAF) {
    if (count(leaf, form) !== 0) {
      fail(`${LEAF_FILE} carries ${form} — the world layer must hold no focusable node`)
    }
  }

  // ── 3. Exactly one <h2>, and it keeps the shipped id ─────────────────────────────────────
  const section = stripComments(read(SECTION_FILE))

  const headings = count(section, '<h2')
  if (headings !== 1) fail(`${SECTION_FILE} carries ${headings} <h2> element(s), expected exactly 1`)
  if (!section.includes('id="skills-heading"')) {
    fail(`${SECTION_FILE} no longer carries the id="skills-heading" element`)
  }

  // ── 4. The visually-hidden list: sr-only, the shared id, one nested <ul> per category ────
  if (!section.includes('sr-only')) fail(`${SECTION_FILE} carries no sr-only list`)
  if (!section.includes('id={HIDDEN_LIST_ID}')) {
    fail(`${SECTION_FILE}'s hidden list does not reference HIDDEN_LIST_ID`)
  }
  if (!section.includes('.map(') || !section.includes('skillCategories.map(')) {
    fail(`${SECTION_FILE} does not map over the categories to build the hidden list's groups`)
  }
  if (count(section, '<ul') < 2) {
    fail(`${SECTION_FILE} carries no nested <ul> per category group (expected the outer list plus one group)`)
  }

  // ── 5. No bare text-tertiary / bg-tertiary class under src/components/skills/ ────────────
  for (const file of sourceFiles(SKILLS_DIR)) {
    const source = stripComments(read(file))
    if (/\btext-tertiary(?!-)/.test(source) || /\bbg-tertiary(?!-)/.test(source)) {
      fail(`${file} carries a bare text-tertiary / bg-tertiary class — --tertiary is never a focus ring (UI-SPEC A8)`)
    }
  }

  // ── 6. The fill variants name only the three §3c tokens, and no colour literal ───────────
  const tokens = [...tile.matchAll(/\b(?:bg|text)-[a-z][a-z-]*/g)].map((match) => match[0])
  const offenders = [...new Set(tokens)].filter((token) => !ALLOWED_UTILITIES.includes(token))
  if (offenders.length > 0) {
    fail(`${TILE_FILE} names colour utilities outside the §3c set: ${offenders.join(', ')}`)
  }
  if (/#[0-9a-fA-F]{3,8}\b/.test(tile) || /oklch\(/.test(tile) || /rgb\(/.test(tile)) {
    fail(`${TILE_FILE} carries a hex / oklch / rgb literal — CONVENTIONS (b) requires semantic tokens only`)
  }

  // ── 7. The 22 monochrome logos and the prototype-safe lookup (SKILLS-02, criterion 8) ────
  const icons = stripComments(read(ICONS_FILE))

  for (const slug of ICON_SLUGS) {
    if (!icons.includes(slug)) fail(`${ICONS_FILE} carries no entry for the "${slug}" slug`)
  }
  if (!icons.includes('tileIconPath')) fail(`${ICONS_FILE} exports no tileIconPath`)
  if (!icons.includes('Object.hasOwn')) {
    fail(
      `${ICONS_FILE} does not resolve membership with Object.hasOwn — a prototype-named slug would pass a truthiness test and hand a function to React (T-5-08)`,
    )
  }
  for (const form of ABSENT_IN_ICONS) {
    if (count(icons, form) !== 0) {
      fail(`${ICONS_FILE} carries ${form} — the icon set is path data only (T-5-09)`)
    }
  }
  if (count(tile, 'tileIconPath(') !== 1) {
    fail(`${TILE_FILE} calls tileIconPath( ${count(tile, 'tileIconPath(')} time(s), expected exactly 1`)
  }
  if (!tile.includes('fill="currentColor"')) {
    fail(`${TILE_FILE}'s logo does not fill with currentColor (criterion 8)`)
  }
  if (!tile.includes('focusable="false"')) {
    fail(`${TILE_FILE}'s logo is not focusable="false" (UI-SPEC A9)`)
  }
  for (const form of ['<svg', '<path'] as const) {
    if (count(tile, form) !== 1) {
      fail(`${TILE_FILE} carries ${count(tile, form)} ${form} element(s), expected exactly 1`)
    }
  }

  console.log(
    `phase-05-a11y tile {ariaHidden:${tileRoot.includes('aria-hidden="true"')},focusable:0,conditionalLogo:${tile.includes('logoPath === null')}} world {ariaHidden:${worldLayer.includes('aria-hidden="true"')},focusable:0} section {h2:${headings},headingId:${section.includes('id="skills-heading"')},srOnly:${section.includes('sr-only')},groups:${count(section, '<ul') - 1}} icons {slugs:${ICON_SLUGS.filter((slug) => icons.includes(slug)).length},hasOwn:${icons.includes('Object.hasOwn')}} utilities ${JSON.stringify([...new Set(tokens)].sort())}`,
  )
}
