/**
 * The section chrome's committed evidence — V12-COPY-01, V12-COPY-02 and V12-COPY-03.
 *
 * This probe is the **whole-tree** half of the eyebrow's retirement. The three per-section probes
 * (`phase-04-about`, `phase-05-a11y`, `phase-06-a11y`) each read their own files; this one walks
 * `src/`, crosses the message trees and reads `docs/mockup-spec.json`, because the facts it pins are
 * not owned by one section:
 *
 *   1. **The constant is gone from `src/`.** `EYEBROW_SEPARATOR` occurs zero times in every file
 *      under `src/` — comments stripped, so the clause measures code rather than prose. A
 *      re-declared constant, a re-imported one or a second copy fails by file and by count.
 *   2. **No section renders the copy.** `t('eyebrow')` occurs zero times under `src/`.
 *   3. **One heading per section, ids intact.** The five headed section components each carry
 *      exactly one `<h2>` and exactly one `id="<section>-heading"` for the id `navbar-link.tsx`
 *      derives from `ANCHOR_HEADING_SUFFIX`, and `page.tsx` mounts all five. The eyebrow's removal
 *      must not have taken a heading with it (`V12-COPY-02`).
 *   4. **The spec still carries the index column, and no section eyebrow row.** `sections[]` still
 *      holds `01`…`05` for the five sections — `phase-07-dock` and `phase-07-glass` read that column
 *      as data — and no `sections[]` row carries an `eyebrow` property. The
 *      `interactionArchitecture.textSystem.primitives` row `eyebrow.reveal` is a different subject:
 *      it mirrors the `SplitReveal` variant union that `phase-03-primitives` compares by set
 *      equality, so it stays, and this clause does not read it.
 *   5. **The Projects heading reads in order.** pt-BR is `Projetos` + `selecionados`, English keeps
 *      `Selected` + `Projects`, and `projects.tsx` renders `t('heading')` before
 *      `t('headingAccent')` inside the one `<h2 id="projetos-heading">` (`V12-COPY-03`).
 *   6. **The message trees carry no eyebrow key.** No path under `about` / `skills` / `projects` /
 *      `experience` / `contact` ends in `.eyebrow`, in either locale.
 *
 * It reads every file as **text** with `node:fs` and imports nothing under `src/`, so the
 * `react-server` condition it is registered under is **inert** — no module it resolves differs
 * between the two resolution modes (the Phase 3/4/5 precedent).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The source root the whole-tree absence clauses walk. */
const SRC_DIR = 'src'

/** The page that mounts the sections. */
const PAGE_FILE = 'src/app/[locale]/page.tsx'

/** The nav's anchor suffix, the id the focus move appends to a section's href. */
const ANCHOR_SUFFIX = '-heading'

/** The Projetos section — the heading pair and the JSX order. */
const PROJECTS_FILE = 'src/components/sections/projects.tsx'

/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The two message trees, in the suite's order (`en`, `pt-BR`). */
const MESSAGE_FILES: readonly string[] = ['messages/en.json', 'messages/pt-BR.json']

/** The five headed sections: their component file, the spec's id and the heading id they must keep. */
const SECTIONS: readonly { file: string; specId: string }[] = [
  { file: 'src/components/sections/about.tsx', specId: 'sobre' },
  { file: 'src/components/sections/skills.tsx', specId: 'skills' },
  { file: 'src/components/sections/projects.tsx', specId: 'projetos' },
  { file: 'src/components/sections/experience.tsx', specId: 'experiencia' },
  { file: 'src/components/sections/contact.tsx', specId: 'contato' },
]

/** The spec's own index for each section id — the column the dock probe reads. */
const SPEC_INDEX: Readonly<Record<string, string>> = {
  sobre: '01',
  skills: '02',
  projetos: '03',
  experiencia: '04',
  contato: '05',
}

/** The two heading halves the Projects section must render, in this order, per locale. */
const PROJECTS_HEADING: Readonly<Record<string, { heading: string; headingAccent: string }>> = {
  en: { heading: 'Selected', headingAccent: 'Projects' },
  'pt-BR': { heading: 'Projetos', headingAccent: 'selecionados' },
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

/**
 * Every file under `src/`, as repository-relative paths.
 *
 * Recursive by hand rather than through a glob dependency: the probe suite adds none, and a
 * dependency would be a second thing to keep current.
 */
function walk(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(join(process.cwd(), dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`
    if (entry.isDirectory()) out.push(...walk(path))
    else out.push(path)
  }
  return out
}

/** Advances past a string literal so its contents are never read as comment syntax. */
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

/** Keeps string literals intact while dropping block and line comments (the phase-06 shape). */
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

/** Flattens a message tree to `[dottedPath, value]` pairs (the `phase-07-i18n` shape). */
function flatten(tree: Record<string, unknown>, prefix = ''): Array<[string, unknown]> {
  const out: Array<[string, unknown]> = []
  for (const key of Object.keys(tree)) {
    const value = tree[key]
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      out.push(...flatten(value as Record<string, unknown>, path))
    } else {
      out.push([path, value])
    }
  }
  return out
}

export async function run(): Promise<void> {
  const sourceFiles = walk(SRC_DIR)

  // ── 1. The separator constant is gone from `src/` ────────────────────────────────────────
  // This replaces the five per-section `EYEBROW_SEPARATOR = ' — '` declarations the sections used
  // to carry. The reading is whole-tree because the constant was duplicated per file: a re-declared
  // copy in a file no section probe reads would otherwise stay invisible.
  const separatorSites: string[] = []
  for (const file of sourceFiles) {
    const source = stripComments(read(file))
    const hits = count(source, 'EYEBROW_SEPARATOR')
    if (hits !== 0) separatorSites.push(`${file} (${hits})`)
  }
  if (separatorSites.length !== 0) {
    fail(
      `src/ still names the retired EYEBROW_SEPARATOR in ${separatorSites.length} file(s): ${separatorSites.join(', ')} — no section carries an eyebrow`,
    )
  }

  // ── 2. No section renders the eyebrow copy ───────────────────────────────────────────────
  const copySites: string[] = []
  for (const file of sourceFiles) {
    const source = stripComments(read(file))
    if (count(source, "t('eyebrow')") !== 0) copySites.push(file)
  }
  if (copySites.length !== 0) {
    fail(
      `src/ still renders t('eyebrow') in ${copySites.length} file(s): ${copySites.join(', ')} — the copy is retired in both locales`,
    )
  }

  // ── 3. One heading per section, and its shipped id survives ──────────────────────────────
  // `navbar-link.tsx` builds `#<section>-heading` from `ANCHOR_HEADING_SUFFIX`, so a deleted or
  // renamed `<h2>` breaks the nav's focus move without failing any other clause. The eyebrow's
  // removal is exactly the kind of edit that could take a heading with it.
  const headingIds: Record<string, string> = {}
  for (const section of SECTIONS) {
    const source = stripComments(read(section.file))
    const headings = count(source, '<h2')
    if (headings !== 1) {
      fail(`${section.file} carries ${headings} <h2> element(s), expected exactly 1 (V12-COPY-02)`)
    }
    const id = `${section.specId}${ANCHOR_SUFFIX}`
    const idSites = count(source, `id="${id}"`)
    if (idSites !== 1) {
      fail(
        `${section.file} carries ${idSites} id="${id}" element(s), expected exactly 1 — the nav derives that id from the anchor (V12-COPY-02)`,
      )
    }
    headingIds[section.specId] = id
  }
  const page = stripComments(read(PAGE_FILE))
  for (const mount of ['<About', '<Skills', '<Projects', '<Experience', '<Contact']) {
    if (count(page, mount) !== 1) {
      fail(`${PAGE_FILE} mounts ${mount} ${count(page, mount)} time(s), expected exactly 1 (V12-COPY-02)`)
    }
  }

  // ── 4. The spec keeps the index column and loses the section eyebrow rows ────────────────
  const spec = JSON.parse(read(SPEC_JSON)) as {
    sections?: Array<{ id?: string; index?: string | null; eyebrow?: unknown }>
  }
  if (!Array.isArray(spec.sections)) fail(`${SPEC_JSON}'s sections collection is not an array`)
  const specIndices: Record<string, string> = {}
  for (const [id, expected] of Object.entries(SPEC_INDEX)) {
    const row = spec.sections.find((candidate) => candidate.id === id)
    if (!row) fail(`${SPEC_JSON} carries no sections[] row with id "${id}"`)
    if (row.index !== expected) {
      fail(
        `${SPEC_JSON}'s ${id} index is ${JSON.stringify(row.index)}, expected ${JSON.stringify(expected)} — the index column is data the dock and capsule probes read`,
      )
    }
    if (row.eyebrow !== undefined) {
      fail(`${SPEC_JSON}'s ${id} row still carries an eyebrow property`)
    }
    specIndices[id] = String(row.index)
  }

  // ── 5. The Projects heading renders in order, in both locales ───────────────────────────
  // V12-COPY-03. The inversion was purely the two message values (the JSX already renders the
  // display half before the serif accent), so this clause pins both halves of both locales AND the
  // render order inside the section's one `<h2>` — a future JSX reorder then fails even though the
  // message pair is right.
  for (const file of MESSAGE_FILES) {
    const locale = file.replace('messages/', '').replace('.json', '')
    const expected = PROJECTS_HEADING[locale]
    if (!expected) fail(`no Projects heading expectation is declared for the locale ${locale}`)
    const tree = JSON.parse(read(file)) as {
      projects?: { heading?: string; headingAccent?: string }
    }
    const projects = tree.projects
    if (!projects) fail(`${file} carries no projects block`)
    if (projects.heading !== expected.heading) {
      fail(
        `${file}'s projects.heading is ${JSON.stringify(projects.heading)}, expected ${JSON.stringify(expected.heading)}`,
      )
    }
    if (projects.headingAccent !== expected.headingAccent) {
      fail(
        `${file}'s projects.headingAccent is ${JSON.stringify(projects.headingAccent)}, expected ${JSON.stringify(expected.headingAccent)}`,
      )
    }
  }
  const projectsSource = stripComments(read(PROJECTS_FILE))
  const headingAt = projectsSource.indexOf('id="projetos-heading"')
  if (headingAt < 0) fail(`${PROJECTS_FILE} carries no projetos-heading to scope the order clause to`)
  const headingClose = projectsSource.indexOf('</h2>', headingAt)
  if (headingClose < 0) fail(`${PROJECTS_FILE}'s projetos-heading is never closed`)
  const heading = projectsSource.slice(headingAt, headingClose)
  const plainAt = heading.indexOf("t('heading')")
  const accentAt = heading.indexOf("t('headingAccent')")
  if (plainAt < 0 || accentAt < 0) {
    fail(`${PROJECTS_FILE}'s projetos-heading does not render both heading halves`)
  }
  if (plainAt > accentAt) {
    fail(
      `${PROJECTS_FILE} renders headingAccent before heading inside projetos-heading — the display half must come first (V12-COPY-03)`,
    )
  }
  if (count(heading, 'font-serif') !== 1) {
    fail(`${PROJECTS_FILE}'s projetos-heading does not carry exactly one serif accent span`)
  }

  // ── 6. Neither message tree carries an eyebrow key ──────────────────────────────────────
  for (const file of MESSAGE_FILES) {
    const tree = JSON.parse(read(file)) as Record<string, unknown>
    const eyebrowPaths = flatten(tree)
      .map(([path]) => path)
      .filter((path) => path.endsWith('.eyebrow'))
    if (eyebrowPaths.length !== 0) {
      fail(`${file} still carries the retired eyebrow copy: ${eyebrowPaths.join(', ')}`)
    }
  }

  console.log(
    `phase-02-chrome eyebrow {separatorSites:${separatorSites.length},copySites:${copySites.length},messageKeys:0} headings ${JSON.stringify(headingIds)} indices ${JSON.stringify(specIndices)} projects ${JSON.stringify(PROJECTS_HEADING)}`,
  )
}
