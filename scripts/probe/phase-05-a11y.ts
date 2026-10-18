/**
 * The skills section's accessibility evidence — SKILLS-07's structural half (D-15) plus the
 * colour-token discipline CONVENTIONS (b) binds.
 *
 * Eleven clause groups:
 *
 *   1. `src/components/skills/skill-tile.tsx` carries `aria-hidden="true"` on its root, is a
 *      `<div>` (zero `<button`, zero `<a `, zero `tabIndex`), and renders its logo slot
 *      **conditionally** on the resolved logo path. A tile is never focusable, so `aria-hidden` on
 *      a focusable element is impossible by construction rather than by convention.
 *   2. `src/components/skills/gravity-box.tsx` carries `aria-hidden="true"` on the world layer
 *      node and no focusable descendant at all.
 *   3. `src/components/sections/skills.tsx` carries exactly **one** `<h2` and it keeps the
 *      `id="skills-heading"` element Phase 1 shipped — the eyebrow and the hint are `<p>`s, so the
 *      section can never carry a second heading.
 *   4. The visually-hidden list exists (`sr-only`, `id={HIDDEN_LIST_ID}`) and maps over the six
 *      categories, one nested `<ul` per group. The assertion is on the map site and the id
 *      reference, never on a literal count that a payload change would turn red.
 *   5. **No bare `text-tertiary` / `bg-tertiary` class** in `src/components/skills/` — counted with
 *      a trailing `-` boundary through an `indexOf` loop, so the permitted
 *      `text-tertiary-foreground` surface token cannot match (UI-SPEC A8: `--tertiary` is never a
 *      focus ring).
 *   6. The fill variants name only `--primary` / `--primary-foreground` / `--green-deep`, and the
 *      tile carries no hex and no oklch literal (CONVENTIONS (b)).
 *   7. `src/components/skills/tile-icons.ts` carries all 22 slugs, exports `tileIconPath`, resolves
 *      membership with **`Object.hasOwn`** (never an equality test on the indexed value), and is
 *      path data only — zero colour literal, zero remote reference, zero markup-injection form. The
 *      tile then calls the lookup once and renders exactly one logo element (SKILLS-02, criterion 8;
 *      T-5-08/T-5-09).
 *   8. `src/components/skills/category-pills.tsx` composes the **exported** `Badge` primitive from
 *      `@/components/ui/badge` (the import specifier and the component name — never the internal
 *      `badgeVariants` helper), renders exactly one real `button` in a `role="group"` named by
 *      `PILL_GROUP_LABEL_ID`, with one `aria-pressed` and one `aria-controls`, holds the 44px
 *      touch-target floor, and passes `null` on a second press so the highlight is reversible
 *      (SKILLS-01, SKILLS-07; A4/A5/A6).
 *   9. The hidden list is wired from the server-built group ids (`HIDDEN_LIST_ID`, `controlsId`,
 *      `sr-only`, `category.skills`, `t('hint')`) — the Server Component is the only place the id
 *      format is written, so the pills and the list cannot drift (SKILLS-07, D-15).
 *  10. The dim is a raw per-tile `style.opacity` write keyed off the tile's own `data-category`
 *      compared against `String(activeCategoryId)`, reading `TILE_DIM_OPACITY`; the leaf names no
 *      composite (so no body can be removed), and no `gsap.*(` call carries an `opacity` key
 *      (D-14, SKILLS-05; T-5-11).
 *  11. The hint bounce is one looping transform-only tween on `[data-hint]` assembled from
 *      `HINT_BOUNCE_PX` / `HINT_BOUNCE_DURATION_S` / `HINT_BOUNCE_EASE` through the registry
 *      lookup, `repeat: -1` / `yoyo: true`, created only inside the `reducedMotion`-guarded branch
 *      and reverted on cleanup (SKILLS-01; T-5-33).
 *  12. The section's **eyebrow** — SKILLS-01 names "eyebrow (02)" and no clause above asserted it:
 *      the eyebrow `<p>`'s text template starts with the spec's own `sections[skills].index`
 *      literal followed by the section's `EYEBROW_SEPARATOR` constant (declared once, the locked
 *      `' — '`), the node is a `<p>` carrying the eyebrow role classes (never a heading), and the
 *      copy arrives from the `skills` chrome namespace through `t('eyebrow')` / `t('heading')` /
 *      `t('headingAccent')` / `t('hint')` rather than inline. Without this group a section that
 *      rendered `03`, dropped the separator or inlined the copy left every probe green.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10): `skill-tile.tsx` is directive-free but renders JSX, and `gravity-box.tsx` carries
 * `'use client'` and imports React and GSAP. It runs under `--conditions=react-server` for
 * consistency with the majority of the suite; the condition is inert here because no module it
 * resolves differs between the two resolution modes.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'

/** One tile: the `cva` fill variants, the 96px box, the conditional logo slot. */
const TILE_FILE = 'src/components/skills/skill-tile.tsx'
/** The icon data module: the 22 monochrome Simple Icons paths and the prototype-safe lookup. */
const ICONS_FILE = 'src/components/skills/tile-icons.ts'
/** The pill row: six controlled buttons composing the exported `Badge` primitive. */
const PILLS_FILE = 'src/components/skills/category-pills.tsx'
/** The client leaf: the box, the world layer and the static pile. */
const LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The Server Component section: the one `<h2>` and the visually-hidden list. */
const SECTION_FILE = 'src/components/sections/skills.tsx'
/** The directory the bare-colour-token clause is scoped to. */
const SKILLS_DIR = 'src/components/skills'
/** The approved spec, read as data at run time (never transcribed) — the eyebrow's index home. */
const SPEC_JSON = 'docs/mockup-spec.json'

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

/**
 * The three `if (reducedMotion) return` guards the leaf carries — the engine effect, the box-draw
 * effect and the hint-bounce effect. Pinned by count so deleting the bounce effect's own guard (and
 * leaving the tween reachable under `reduce`) cannot pass.
 */
const REDUCED_MOTION_GUARDS = 3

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
 * Counts occurrences of `needle` that are **not** followed by `-`.
 *
 * The trailing boundary is what lets `text-tertiary` be counted while the permitted
 * `text-tertiary-foreground` surface token (UI-SPEC A8) is not. An `indexOf` loop rather than a
 * regex: the needle is a literal, so no escape has to be reasoned about.
 */
function bareOccurrences(text: string, needle: string): number {
  let at = 0
  let found = 0
  while ((at = text.indexOf(needle, at)) !== -1) {
    if (text[at + needle.length] !== '-') found++
    at += needle.length
  }
  return found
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

/**
 * The argument text of every `gsap.<method>(` call in a source, with balanced parentheses.
 *
 * A per-call read, never a whole-file grep: the phase asserts that no `gsap.*(` call carries an
 * `opacity` key, and a file-wide search for the word would go RED on the dim's own raw
 * `style.opacity` write.
 */
function gsapCallArguments(source: string): string[] {
  const out: string[] = []
  const head = /gsap\.[a-zA-Z]+\(/g
  let match = head.exec(source)

  while (match !== null) {
    let depth = 1
    let i = match.index + match[0].length
    const start = i

    while (i < source.length && depth > 0) {
      if (source[i] === '(') depth++
      else if (source[i] === ')') depth--
      i++
    }

    out.push(source.slice(start, i - 1))
    match = head.exec(source)
  }

  return out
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
    for (const needle of ['text-tertiary', 'bg-tertiary']) {
      if (bareOccurrences(source, needle) > 0) {
        fail(
          `${file} carries a bare ${needle} class — --tertiary is never a focus ring (UI-SPEC A8)`,
        )
      }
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

  // ── 8. The six pills: the exported Badge primitive, real buttons, a reversible toggle ────
  const pills = stripComments(read(PILLS_FILE))

  if (!pills.includes("'@/components/ui/badge'")) {
    fail(
      `${PILLS_FILE} does not import the exported Badge primitive from @/components/ui/badge (CONVENTIONS (a))`,
    )
  }
  if (!pills.includes('Badge')) fail(`${PILLS_FILE} does not compose the Badge primitive`)
  if (!pills.includes('outline')) fail(`${PILLS_FILE} does not use the outline variant`)
  if (!pills.includes('role="group"')) fail(`${PILLS_FILE}'s row is not a role="group" (UI-SPEC A4)`)
  if (!pills.includes('PILL_GROUP_LABEL_ID')) {
    fail(`${PILLS_FILE}'s group carries no accessible name (UI-SPEC A4)`)
  }
  if (!pills.includes('controlsId')) fail(`${PILLS_FILE} carries no aria-controls target`)
  if (!pills.includes('var(--touch-target)')) {
    fail(`${PILLS_FILE} does not hold the 44px touch-target floor (UI-SPEC A6)`)
  }
  if (!pills.includes('var(--radius-pill)')) fail(`${PILLS_FILE} is not the 999px pill shape`)
  if (!pills.includes('text-eyebrow')) fail(`${PILLS_FILE} does not carry the role-9 pill label`)
  if (!pills.includes('currentColor')) fail(`${PILLS_FILE} does not carry the currentColor border`)
  for (const form of ['<button', 'aria-pressed', 'aria-controls'] as const) {
    if (count(pills, form) !== 1) {
      fail(
        `${PILLS_FILE} carries ${count(pills, form)} ${form} — expected exactly 1 in a single map site`,
      )
    }
  }
  if (!pills.includes('use client')) fail(`${PILLS_FILE} is not a client leaf`)
  if (!pills.includes('? null :')) {
    fail(
      `${PILLS_FILE}'s pressed state is not reversible — a second press must clear the highlight (D-15)`,
    )
  }

  // ── 9. The hidden list, wired from the server-built group ids (SKILLS-07, D-15) ──────────
  for (const needle of ['HIDDEN_LIST_ID', 'controlsId', 'sr-only', 'category.skills', "t('hint')"]) {
    if (!section.includes(needle)) {
      fail(`${SECTION_FILE} does not wire ${needle} into the hidden list`)
    }
  }

  // ── 10. The dim: a raw per-tile opacity write, and never a body removal (D-14) ───────────
  if (count(leaf, 'TILE_DIM_OPACITY') < 1) fail(`${LEAF_FILE} never reads TILE_DIM_OPACITY`)
  if (!leaf.includes('dataset.category')) {
    fail(`${LEAF_FILE}'s dim does not read the tile's own data-category`)
  }
  if (!leaf.includes('String(activeCategoryId)')) {
    fail(`${LEAF_FILE}'s dim does not compare against the active id`)
  }
  if (leaf.includes('Composite')) {
    fail(`${LEAF_FILE} names the engine's composite — no body may ever be removed (D-14, T-5-11)`)
  }
  if (!leaf.includes('<CategoryPills')) fail(`${LEAF_FILE} does not render the pill row`)
  for (const args of gsapCallArguments(leaf)) {
    if (/\bopacity\b/.test(args)) {
      fail(
        `${LEAF_FILE} passes an opacity key into a gsap.*( call — the dim is a raw style write and the bounce is transform-only`,
      )
    }
  }

  // ── 11. The hint bounce: one looping transform-only tween, guarded and reverted ──────────
  if (!section.includes('data-hint')) {
    fail(`${SECTION_FILE}'s hint carries no data-hint hook`)
  }
  for (const needle of [
    'HINT_BOUNCE_PX',
    'HINT_BOUNCE_DURATION_S',
    'HINT_BOUNCE_EASE',
    "'[data-hint]'",
    'repeat: -1',
    'yoyo: true',
    '.revert()',
  ]) {
    if (!leaf.includes(needle)) fail(`${LEAF_FILE}'s hint bounce is missing ${needle}`)
  }
  if (!leaf.includes('EASES[HINT_BOUNCE_EASE]')) {
    fail(`${LEAF_FILE}'s bounce ease is not the registry lookup (D-05)`)
  }
  const bounceAt = leaf.indexOf('gsap.to(hint')
  if (bounceAt === -1) fail(`${LEAF_FILE} creates no hint tween`)
  // The bounce effect's **own** guard — the last `if (reducedMotion) return` at or before the tween
  // — not the first in the file. A file-wide `indexOf` finds the engine effect's guard, so deleting
  // the bounce effect's own guard left the clause green and the tween would start under reduce.
  const guardAt = leaf.lastIndexOf('if (reducedMotion) return', bounceAt)
  if (guardAt === -1) fail(`${LEAF_FILE}'s hint bounce is not guarded on reducedMotion`)
  if (guardAt > bounceAt) {
    fail(`${LEAF_FILE}'s reducedMotion guard does not precede the hint tween — it would start under reduce`)
  }
  const guards = count(leaf, 'if (reducedMotion) return')
  if (guards !== REDUCED_MOTION_GUARDS) {
    fail(
      `${LEAF_FILE} carries ${guards} reducedMotion guards, expected ${REDUCED_MOTION_GUARDS} — the hint bounce's own guard must exist`,
    )
  }

  // ── 12. The eyebrow: the spec's index literal, the locked separator and the chrome keys ────
  // SKILLS-01 names "eyebrow (02)" explicitly, and no clause above asserted it — the section's
  // heading is pinned but its eyebrow was not, so `02` → `03`, a dropped separator or an inlined
  // copy all left the suite green. The index is read out of the spec at run time, never transcribed
  // (the `phase-04-about.ts` eyebrow precedent).
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: Array<{ id?: string; index?: string }>
  }
  const skillsRow = spec.sections?.find((row) => row.id === 'skills')
  if (!skillsRow) fail(`${SPEC_JSON} carries no sections[] row with id "skills"`)
  const specIndex = skillsRow.index
  if (specIndex !== '02') {
    fail(`the spec's skills index is not "02" — measured ${JSON.stringify(specIndex)}`)
  }

  const eyebrowNeedle = '{`' + specIndex + '${EYEBROW_SEPARATOR}'
  if (!section.includes(eyebrowNeedle)) {
    fail(
      `${SECTION_FILE}'s eyebrow text does not start with the spec's index literal "${specIndex}" followed by the EYEBROW_SEPARATOR constant`,
    )
  }
  if (count(section, 'EYEBROW_SEPARATOR =') !== 1) {
    fail(
      `${SECTION_FILE} must declare EYEBROW_SEPARATOR exactly once, measured ${count(section, 'EYEBROW_SEPARATOR =')}`,
    )
  }
  if (!/EYEBROW_SEPARATOR = ' — '/.test(section)) {
    fail(`${SECTION_FILE}'s EYEBROW_SEPARATOR is not the locked literal ' — ' (space, em dash, space)`)
  }
  const eyebrowTag = openingTagAround(section, '${EYEBROW_SEPARATOR}')
  if (!eyebrowTag.startsWith('<p')) {
    fail(
      `${SECTION_FILE}'s eyebrow is not a <p> — the section may carry exactly one heading (SKILLS-07)`,
    )
  }
  for (const role of ['text-eyebrow', 'text-tertiary-foreground']) {
    if (!eyebrowTag.includes(role)) {
      fail(`${SECTION_FILE}'s eyebrow node does not carry the ${role} role class`)
    }
  }
  if (!section.includes("useTranslations('skills')")) {
    fail(`${SECTION_FILE} does not read the "skills" chrome namespace`)
  }
  for (const key of ["t('eyebrow')", "t('heading')", "t('headingAccent')", "t('hint')"]) {
    if (!section.includes(key)) fail(`${SECTION_FILE} does not render the ${key} chrome key`)
  }

  console.log(
    `phase-05-a11y tile {ariaHidden:${tileRoot.includes('aria-hidden="true"')},focusable:0,conditionalLogo:${tile.includes('logoPath === null')}} world {ariaHidden:${worldLayer.includes('aria-hidden="true"')},focusable:0} section {h2:${headings},headingId:${section.includes('id="skills-heading"')},srOnly:${section.includes('sr-only')},groups:${count(section, '<ul') - 1}} icons {slugs:${ICON_SLUGS.filter((slug) => icons.includes(slug)).length},hasOwn:${icons.includes('Object.hasOwn')}} pills {badge:${pills.includes("'@/components/ui/badge'")},group:${pills.includes('role="group"')},buttons:${count(pills, '<button')},pressed:${count(pills, 'aria-pressed')},controls:${count(pills, 'aria-controls')}} dim {dimOpacity:${count(leaf, 'TILE_DIM_OPACITY')},dataCategory:${leaf.includes('dataset.category')},composite:${leaf.includes('Composite')}} hint {hook:${section.includes('data-hint')},loop:${leaf.includes('repeat: -1') && leaf.includes('yoyo: true')},reverted:${leaf.includes('.revert()')},guards:${guards}} eyebrow {index:${specIndex},separator:${/EYEBROW_SEPARATOR = ' — '/.test(section)},p:${eyebrowTag.startsWith('<p')}} utilities ${JSON.stringify([...new Set(tokens)].sort())}`,
  )
}
