/**
 * The skills pile's committed evidence — SKILLS-01, SKILLS-02, SKILLS-06, plus the box geometry
 * and the motion-budget routing rule (D-01, D-04, D-05, D-06, D-07).
 *
 * Eight clause groups, each an assertion the phase's own architecture depends on:
 *
 *   1. `src/components/skills/skills-constants.ts` — required **in process** through the alias hook
 *      — exports the §3b values with the §3b values' own types: `BOX_HEIGHT` 520, `FLOOR_INSET_PX`
 *      2, `BOX_DRAW_DURATION_S` 1.2, `BOX_DRAW_EASE` `'ui'`, `BOX_DRAW_TRIGGER` (`'top 82%'`, once),
 *      `BODY_COUNT` 27, `BODY_SIZE_PX` 96, `MATTER_CONFIG`, `THROW_VELOCITY_CAP_MATTER_UNITS` 20,
 *      `TILE_Z`, and the closed three-key `TILE_FILLS`.
 *   2. `MATTER_CONFIG`'s values and the `TILE_FILLS` key set are the spec's own, read out of
 *      `docs/mockup-spec.json` `interactionArchitecture.dragSystem.matter` and
 *      `components.tile.fills` at run time rather than transcribed.
 *   3. `src/components/sections/skills.tsx` calls `mergeSkillsWithPresentation(` exactly once, and
 *      the merge is preceded by a `displayOrder` sort — so the merged key order equals `TILE_ORDER`.
 *   4. The box's geometry is the spec's: `src/globals.css` carries the §3a variables and
 *      `gravity-box.tsx` consumes them through the mandated arbitrary utilities, with a **zero**
 *      inline margin (UI-SPEC conflict #1).
 *   5. Exactly **one** `ScrollTrigger.create(` across the section and the leaf — the section's own
 *      new-trigger budget (UI-SPEC §The box draw-in).
 *   6. Exactly **one** `scale(` write site, on the world layer — never per-tile arithmetic.
 *   7. The draw tween's property keys come from the constants module: the leaf names
 *      `BOX_DRAW_ATTR_KEY` and `BOX_DRAW_ATTR_NAMES`, and no literal `attr:` /
 *      `'stroke-dasharray'` / `'stroke-dashoffset'` appears inside any `gsap.*(` call's arguments
 *      (D-06, UI-SPEC conflict #5).
 *   8. **Zero** `Matter.Render` / `Render.create` / `Render.` / `<canvas` under `src/lib/physics/`
 *      and `src/components/skills/`, so `DPR_CAP`'s non-application ("the cap has no rendering
 *      subject", UI-SPEC conflict #10) is a proven fact rather than a claim; and
 *      `requestAnimationFrame(` appears **zero** times across all of `src/`, re-asserted so this
 *      phase cannot regress the one-RAF-loop rule.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10): the section files carry `'use client'` and import React and GSAP, so requiring them
 * fails under the CommonJS probe program. The one module it *does* require —
 * `@/components/skills/skills-constants` — is directive-free and runtime-import-light, which is
 * exactly why `tsconfig.probe.json`'s `include` gains it (C4). It runs under
 * `--conditions=react-server` for consistency with the majority of the suite; the condition is
 * inert here because no module it resolves differs between the two resolution modes.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The section-local constants module — required in process (C4). */
const CONSTANTS_FILE = 'src/components/skills/skills-constants.ts'
/** The phase's one client leaf: the box, the world layer and the static pile. */
const LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The Server Component section: the one merge and the one `<h2>`. */
const SECTION_FILE = 'src/components/sections/skills.tsx'
/** The token surface the §3a variables are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The source tree the tree-wide negative checks are scoped to. */
const SRC_DIR = 'src'
/** The two paths that must carry no rendering surface at all. */
const NO_RENDER_PATHS: readonly string[] = ['src/lib/physics', 'src/components/skills']
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'

/** The 19 §3a variables `globals.css` must carry, by name. */
const CSS_VARIABLES: readonly string[] = [
  '--box-width',
  '--box-aspect',
  '--box-margin-top',
  '--box-radius',
  '--stroke-width-box',
  '--dash-box',
  '--stroke-box',
  '--floor-inset',
  '--floor-shadow-height',
  '--floor-shadow-inset',
  '--gradient-floor-shadow',
  '--tile-padding',
  '--tile-gap',
  '--tile-logo-size',
  '--tile-label-opacity',
  '--pill-padding-y',
  '--pill-padding-x',
  '--pill-row-gap',
  '--tile-dim-opacity',
]

/** The arbitrary utilities the leaf must consume the box geometry through. */
const BOX_UTILITIES: readonly string[] = [
  'max-w-[var(--box-width)]',
  'aspect-[var(--box-aspect)]',
  '[border-radius:var(--box-radius)]',
  '[stroke:var(--stroke-box)]',
  '[stroke-width:var(--stroke-width-box)]',
  '[stroke-dasharray:var(--dash-box)]',
]

/** The code forms that must appear nowhere under `src/` (the one-RAF-loop rule). */
const ABSENT_ACROSS_SRC: readonly string[] = ['requestAnimationFrame(']

/** The rendering forms that must appear nowhere under the two uncharged skills paths. */
const ABSENT_RENDER_FORMS: readonly string[] = ['Matter.Render', 'Render.create', 'Render.', '<canvas']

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

/** The index of the delimiter matching the one at `openIndex`, or -1. */
function matchingDelimiter(text: string, openIndex: number, open: string, close: string): number {
  let depth = 0
  let i = openIndex
  while (i < text.length) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i)
      continue
    }
    if (ch === open) depth++
    else if (ch === close) {
      depth--
      if (depth === 0) return i
    }
    i++
  }
  return -1
}

/** The argument text of every `gsap.*(` tween call in a source text. */
function gsapCallArgs(source: string): string[] {
  const heads: number[] = []
  const call = /\bgsap\s*\.\s*(?:to|from|fromTo|set|timeline)\s*\(/g
  let match: RegExpExecArray | null
  while ((match = call.exec(source)) !== null) heads.push(match.index + match[0].length - 1)

  const args: string[] = []
  for (const open of heads) {
    const close = matchingDelimiter(source, open, '(', ')')
    if (close > open) args.push(source.slice(open + 1, close))
  }
  return args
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

function assertAbsent(label: string, files: readonly string[], needle: string): void {
  const offenders = files
    .map((file) => ({ file, count: count(stripComments(read(file)), needle) }))
    .filter((hit) => hit.count > 0)

  if (offenders.length > 0) {
    fail(
      `${label}: expected zero occurrences of "${needle}", found ${offenders
        .map((hit) => `${hit.file}:${hit.count}`)
        .join(', ')}`,
    )
  }
}

function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) fail(`${label}: expected ${e}, measured ${a}`)
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture?: { dragSystem?: { matter?: Record<string, unknown> } }
    components?: { tile?: { fills?: Record<string, unknown> } }
  }

  // ── 1. The constants module, required in process ─────────────────────────────────────────
  const constants = require('@/components/skills/skills-constants') as typeof import('@/components/skills/skills-constants')

  const expected: readonly [string, unknown, unknown][] = [
    ['BOX_HEIGHT', constants.BOX_HEIGHT, 520],
    ['FLOOR_INSET_PX', constants.FLOOR_INSET_PX, 2],
    ['BOX_DRAW_DURATION_S', constants.BOX_DRAW_DURATION_S, 1.2],
    ['BOX_DRAW_EASE', constants.BOX_DRAW_EASE, 'ui'],
    ['BODY_COUNT', constants.BODY_COUNT, 27],
    ['BODY_SIZE_PX', constants.BODY_SIZE_PX, 96],
    ['THROW_VELOCITY_CAP_MATTER_UNITS', constants.THROW_VELOCITY_CAP_MATTER_UNITS, 20],
  ]
  for (const [name, actual, want] of expected) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }

  if (
    constants.BOX_DRAW_TRIGGER.start !== 'top 82%' ||
    constants.BOX_DRAW_TRIGGER.once !== true
  ) {
    fail(
      `${CONSTANTS_FILE}'s BOX_DRAW_TRIGGER is not the locked reveal trigger ('top 82%', once: true): ${JSON.stringify(constants.BOX_DRAW_TRIGGER)}`,
    )
  }

  assertDeepEqual(`${CONSTANTS_FILE}'s TILE_Z`, constants.TILE_Z, { rest: 1, dragged: 2 })

  const fillKeys = Object.keys(constants.TILE_FILLS).sort()
  assertDeepEqual(`${CONSTANTS_FILE}'s TILE_FILLS key set`, fillKeys, ['cream', 'deep', 'ink'])

  // ── 2. Those values are the spec's own, read as data ─────────────────────────────────────
  const matter = spec.interactionArchitecture?.dragSystem?.matter
  if (!matter) fail(`the spec carries no interactionArchitecture.dragSystem.matter block`)

  assertDeepEqual(`${CONSTANTS_FILE}'s MATTER_CONFIG`, constants.MATTER_CONFIG, {
    restitution: matter.restitution,
    friction: matter.friction,
    frictionAir: matter.frictionAir,
    sleepThreshold: matter.sleepThreshold,
    gravityY: matter.gravityY,
  })
  if (constants.BODY_COUNT !== matter.bodies) {
    fail(`${CONSTANTS_FILE}'s BODY_COUNT is not the spec's dragSystem.matter.bodies (${matter.bodies})`)
  }
  if (constants.BODY_SIZE_PX !== matter.bodySize) {
    fail(`${CONSTANTS_FILE}'s BODY_SIZE_PX is not the spec's dragSystem.matter.bodySize (${matter.bodySize})`)
  }

  const specFills = spec.components?.tile?.fills
  if (!specFills) fail(`the spec carries no components.tile.fills block`)
  assertDeepEqual(
    `${CONSTANTS_FILE}'s TILE_FILLS key set vs the spec's components.tile.fills`,
    fillKeys,
    Object.keys(specFills).sort(),
  )

  // ── 3. The one merge, preceded by the displayOrder sort ──────────────────────────────────
  const section = stripComments(read(SECTION_FILE))
  const merges = count(section, 'mergeSkillsWithPresentation(')
  if (merges !== 1) fail(`${SECTION_FILE} calls mergeSkillsWithPresentation ${merges} time(s), expected exactly 1`)

  const sortAt = section.indexOf('displayOrder')
  const mergeAt = section.indexOf('mergeSkillsWithPresentation(')
  if (sortAt < 0 || sortAt > mergeAt) {
    fail(`${SECTION_FILE} does not sort by displayOrder before the one merge`)
  }

  // ── 4. The box geometry, and the zero inline margin ──────────────────────────────────────
  const css = read(GLOBALS_FILE)
  const missingVars = CSS_VARIABLES.filter((name) => !new RegExp(`${name}\\s*:`).test(css))
  if (missingVars.length > 0) {
    fail(`${GLOBALS_FILE} is missing the §3a variables: ${missingVars.join(', ')}`)
  }

  const leaf = stripComments(read(LEAF_FILE))
  const missingUtilities = BOX_UTILITIES.filter((utility) => !leaf.includes(utility))
  if (missingUtilities.length > 0) {
    fail(`${LEAF_FILE} does not consume the box geometry through: ${missingUtilities.join(' | ')}`)
  }
  if (leaf.includes('mx-[') || leaf.includes('margin-inline')) {
    fail(`${LEAF_FILE}'s box wrapper carries a non-zero inline margin (UI-SPEC conflict #1 requires 0)`)
  }

  // ── 5. Exactly one ScrollTrigger across the section and the leaf ─────────────────────────
  const triggers = count(section, 'ScrollTrigger.create(') + count(leaf, 'ScrollTrigger.create(')
  if (triggers !== 1) {
    fail(`the section's new-ScrollTrigger budget is exactly one, measured ${triggers} across ${SECTION_FILE} + ${LEAF_FILE}`)
  }

  // ── 6. Exactly one world-layer scale write site ──────────────────────────────────────────
  const scales = count(leaf, 'scale(')
  if (scales !== 1) {
    fail(`${LEAF_FILE} carries ${scales} scale( write site(s), expected exactly 1 (the world layer)`)
  }

  // ── 7. The draw tween's keys come from the constants module ──────────────────────────────
  if (!leaf.includes('BOX_DRAW_ATTR_KEY') || !leaf.includes('BOX_DRAW_ATTR_NAMES')) {
    fail(`${LEAF_FILE} does not assemble the draw tween's keys from BOX_DRAW_ATTR_KEY / BOX_DRAW_ATTR_NAMES`)
  }
  const literalKeys = ['attr:', "'stroke-dasharray'", "'stroke-dashoffset'"]
  for (const args of gsapCallArgs(leaf)) {
    for (const literal of literalKeys) {
      if (args.includes(literal)) {
        fail(`${LEAF_FILE} carries the literal ${literal} inside a gsap.*( call's arguments — D-06 requires the constants module`)
      }
    }
  }

  // ── 8. No rendering surface, and no hand-rolled frame source ─────────────────────────────
  const renderFiles = NO_RENDER_PATHS.flatMap((path) => sourceFiles(path))
  for (const form of ABSENT_RENDER_FORMS) {
    assertAbsent('the skills paths carry no rendering surface', renderFiles, form)
  }
  for (const needle of ABSENT_ACROSS_SRC) {
    assertAbsent(`a hand-rolled frame source across ${SRC_DIR}/`, sourceFiles(SRC_DIR), needle)
  }

  console.log(
    `phase-05-pile constants {BOX_HEIGHT:${constants.BOX_HEIGHT},FLOOR_INSET_PX:${constants.FLOOR_INSET_PX},DRAW_S:${constants.BOX_DRAW_DURATION_S},EASE:${constants.BOX_DRAW_EASE},TRIGGER:"${constants.BOX_DRAW_TRIGGER.start}"} matter {restitution:${constants.MATTER_CONFIG.restitution},friction:${constants.MATTER_CONFIG.friction},frictionAir:${constants.MATTER_CONFIG.frictionAir},sleepThreshold:${constants.MATTER_CONFIG.sleepThreshold},gravityY:${constants.MATTER_CONFIG.gravityY}} bodies ${constants.BODY_COUNT} cap ${constants.THROW_VELOCITY_CAP_MATTER_UNITS} fills ${JSON.stringify(fillKeys)} merges ${merges} triggers ${triggers} scales ${scales} cssVars ${CSS_VARIABLES.length}`,
  )
}
