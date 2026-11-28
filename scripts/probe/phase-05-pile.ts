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
 *  13. **The one guarded dynamic import** (D-09) — the leaf carries exactly **one**
 *      `import('@/lib/physics/pile-engine')` call site, the literal appears **zero** times in every
 *      other file under `src/`, the guard text `if (shouldLoadEngine({ reducedMotion, tilePx, viewportPx }))`
 *      appears exactly once, and the import's character offset lies **between** the guard's opening
 *      brace and its matching brace — so "the engine is never loaded" on a non-physics axis is a
 *      structure rather than a claim. The same group asserts the gate is the **rendered tile edge**
 *      (`tilePx >= TOUCH_TARGET_MIN_PX`, 44) plus the cheap `TOUCH_MIN_VIEWPORT_PX` (360) floor
 *      rather than a viewport breakpoint, that the measurement
 *      (`renderedTilePx` = `readScale(...) * TILE_SIZE`) has exactly two callers, the one
 *      `IntersectionObserver` at `ENGINE_LOAD_MARGIN_PX` (200px), the one `observer.disconnect()`,
 *      the **one** `gsap.ticker.add(` / `gsap.ticker.remove(` pair, `setPhysicsBodyCount(BODY_COUNT)`
 *      when the engine starts, the absence of a leaf-owned `matchMedia`, and it re-asserts the
 *      tree-wide `requestAnimationFrame(` clause (D-10, SKILLS-04).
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

import type { BodySeed, EngineConfig } from '@/lib/physics/pile-engine'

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
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

/** The 19 §3a variables `globals.css` must carry, by name. */
const CSS_VARIABLES: readonly string[] = [
  '--box-width',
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

/**
 * The utilities the leaf must consume the box geometry through.
 *
 * `aspect-[var(--box-aspect)]` is **gone with the fixed ratio**: the box now takes the section's
 * remaining height (`flex-1`) at full width, which is the owner's correction — a fixed 1280/520
 * aspect left a band of empty green under the frame on any viewport taller than the ratio allowed.
 * The replacements are asserted instead: `flex-1` is the fill, and `select-none` is the other half
 * of the owner's report — dragging a tile used to select and copy its label.
 */
const BOX_UTILITIES: readonly string[] = [
  'flex-1',
  'select-none',
  '[border-radius:var(--box-radius)]',
  '[stroke:var(--stroke-box)]',
  '[stroke-width:var(--stroke-width-box)]',
  '[stroke-dasharray:var(--dash-box)]',
]

/** The code forms that must appear nowhere under `src/` (the one-RAF-loop rule). */
const ABSENT_ACROSS_SRC: readonly string[] = ['requestAnimationFrame(']

/** The rendering forms that must appear nowhere under the two uncharged skills paths. */
const ABSENT_RENDER_FORMS: readonly string[] = ['Matter.Render', 'Render.create', 'Render.', '<canvas']

/** The pure engine module — required in process (C4; its `include` landed in 05-03 Task 1). */
const ENGINE_FILE = 'src/lib/physics/pile-engine.ts'

/** The code forms the engine module must carry, by text (Task 2 clause f). */
const ENGINE_PRESENT: readonly string[] = [
  'Engine.create(',
  'enableSleeping',
  'Bodies.rectangle(',
  'isStatic: true',
  'MouseConstraint.create(',
  'Composite.add(',
  'Composite.remove(',
  'Composite.clear(',
  'Engine.clear(',
  'Body.applyForce(',
  'Body.getSpeed(',
  'Body.setSpeed(',
  'Sleeping.set(',
  'sourceEvents',
  'wheelDelta',
]

/** The code forms that must appear nowhere in the engine module (Task 2 clause f). */
const ENGINE_ABSENT: readonly string[] = [
  'Matter.Runner',
  'Runner.create',
  'Runner.run',
  'requestAnimationFrame(',
  'Matter.Render',
  'Render.create',
  'Render.',
  '<canvas',
  'devicePixelRatio',
  'Mouse.create(',
  '@/lib/motion',
]

/** The exactly-three static wall options the engine's bounds must carry (Task 2 clause f). */
const ENGINE_STATIC_WALLS = 3

/**
 * A 27-seed grid config built here in the probe, so the engine is exercised without the section.
 *
 * `aboveBox` lifts the first seed above the box (a negative `centreY`) — the wall/ceiling probe
 * clause, which asserts the drop can fall (no ceiling) and that no body escapes the floor or walls.
 */
function syntheticConfig(
  material: EngineConfig['material'],
  bodySize: number,
  floorInsetPx: number,
  aboveBox: boolean,
): EngineConfig {
  const seeds: BodySeed[] = []
  for (let index = 0; index < 27; index++) {
    const column = index % 9
    const row = Math.floor(index / 9)
    seeds.push({
      key: `seed-${index}`,
      centreX: 80 + column * 120,
      centreY: aboveBox && index === 0 ? -200 : 120 + row * 120,
      angleRadians: 0,
    })
  }
  return {
    bodySize,
    bodyCount: 27,
    material,
    bounds: { width: 1280, height: 520 },
    floorInsetPx,
    mouseStiffness: 0.1,
    enableSleeping: true,
    seeds,
  }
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
    ['BOX_STROKE_PX', constants.BOX_STROKE_PX, 2],
    ['BOX_DRAW_DURATION_S', constants.BOX_DRAW_DURATION_S, 1.2],
    ['BOX_DRAW_EASE', constants.BOX_DRAW_EASE, 'ui'],
    ['BODY_COUNT', constants.BODY_COUNT, 34],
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

  // The drawn box's own geometry must derive from the world constants rather than retyping them as
  // SVG literals (CONVENTIONS (c); §3b's "never retyped" rule). A changed `BOX_HEIGHT` has to move
  // the viewBox and the rects with it, or the drawn stroke silently desyncs from the world the
  // engine builds its walls from — the box would clip or float with the suite green.
  for (const derived of [
    'viewBox={`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`}',
    'width={BOX_WIDTH - BOX_STROKE_PX * 2}',
    'height={BOX_HEIGHT - BOX_STROKE_PX * 2}',
    'rx={BOX_RADIUS_PX}',
  ]) {
    if (!leaf.includes(derived)) {
      fail(`${LEAF_FILE}'s drawn box does not derive its geometry from the world constants (missing ${derived})`)
    }
  }
  for (const literal of ['viewBox="0 0 1280 520"', 'width="1280"', 'height="522"']) {
    if (leaf.includes(literal)) {
      fail(
        `${LEAF_FILE} retypes the world constants as the SVG literal ${literal} — BOX_WIDTH / BOX_HEIGHT / BOX_STROKE_PX must be the one home`,
      )
    }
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

  // ── 9. The injected engine configuration, and the spec's own engine values (e) ───────────
  // `MATTER_CONFIG` field-by-field and `BODY_COUNT` / `BODY_SIZE_PX` against the spec are
  // asserted in clause 2; the engine-half constants this plan adds are asserted here.
  const engineValues: readonly [string, unknown, unknown][] = [
    ['ENABLE_SLEEPING', constants.ENABLE_SLEEPING, true],
    ['ENGINE_LOAD_MARGIN_PX', constants.ENGINE_LOAD_MARGIN_PX, 200],
    ['TOUCH_TARGET_MIN_PX', constants.TOUCH_TARGET_MIN_PX, 44],
    ['TOUCH_MIN_VIEWPORT_PX', constants.TOUCH_MIN_VIEWPORT_PX, 360],
    ['DRAG_TOUCH_ACTION', constants.DRAG_TOUCH_ACTION, 'none'],
    ['MOUSE_STIFFNESS', constants.MOUSE_STIFFNESS, 0.1],
    ['IMPULSE_FORCE_Y', constants.IMPULSE_FORCE_Y, -0.06],
    ['IMPULSE_SESSION_KEY', constants.IMPULSE_SESSION_KEY, 'portfolio_pile_impulsed'],
    ['MAX_UPDATES_PER_FRAME', constants.MAX_UPDATES_PER_FRAME, 2],
    ['TIME_BUFFER_MARGIN', constants.TIME_BUFFER_MARGIN, 1.5],
  ]
  for (const [name, actual, want] of engineValues) {
    if (actual !== want) {
      fail(`${CONSTANTS_FILE}'s ${name} is ${JSON.stringify(actual)}, expected ${JSON.stringify(want)}`)
    }
  }
  if (Math.abs(constants.MATTER_BASE_DELTA_MS - 1000 / 60) > 1e-9) {
    fail(`${CONSTANTS_FILE}'s MATTER_BASE_DELTA_MS is ${constants.MATTER_BASE_DELTA_MS}, expected 1000/60`)
  }
  if (Math.abs(constants.MAX_FRAME_DELTA_MS - 1000 / 30) > 1e-9) {
    fail(`${CONSTANTS_FILE}'s MAX_FRAME_DELTA_MS is ${constants.MAX_FRAME_DELTA_MS}, expected 1000/30`)
  }

  const injected = constants.SKILLS_ENGINE_CONFIG
  if (injected.seeds.length !== 34) {
    fail(`${CONSTANTS_FILE}'s SKILLS_ENGINE_CONFIG carries ${injected.seeds.length} seeds, expected 34`)
  }
  if (injected.enableSleeping !== true || injected.enableSleeping !== constants.ENABLE_SLEEPING) {
    fail(`${CONSTANTS_FILE}'s SKILLS_ENGINE_CONFIG.enableSleeping is not the declared ENABLE_SLEEPING (true)`)
  }
  if (injected.bodySize !== constants.BODY_SIZE_PX || injected.bodyCount !== constants.BODY_COUNT) {
    fail(`${CONSTANTS_FILE}'s SKILLS_ENGINE_CONFIG does not carry BODY_SIZE_PX / BODY_COUNT`)
  }
  if (injected.bounds.width !== constants.BOX_WIDTH || injected.bounds.height !== constants.BOX_HEIGHT) {
    fail(`${CONSTANTS_FILE}'s SKILLS_ENGINE_CONFIG bounds are not the box's own width/height`)
  }

  // ── 10. The engine, constructed and exercised in process (b, c, d) ────────────────────────
  const { createEngine } = require('@/lib/physics/pile-engine') as typeof import('@/lib/physics/pile-engine')
  if (typeof createEngine !== 'function') {
    fail('the engine module does not export createEngine as a function')
  }

  const engineA = createEngine(
    syntheticConfig(constants.MATTER_CONFIG, constants.BODY_SIZE_PX, constants.FLOOR_INSET_PX, false),
  )
  const measuredBodies = engineA.getBodyCount()
  if (measuredBodies !== 27) {
    fail(`the engine built ${measuredBodies} bodies, expected 27`)
  }

  engineA.step(constants.MATTER_BASE_DELTA_MS)
  engineA.setBounds({ width: 800, height: 400 })
  if (engineA.getBodyCount() !== 27) {
    fail(`setBounds changed the body count to ${engineA.getBodyCount()} — a resize must not re-drop the bodies`)
  }

  engineA.impulse(constants.IMPULSE_FORCE_Y)
  const forced = engineA.getBodies().filter((body) => body.force.y !== 0)
  if (forced.length === 0) {
    fail('impulse left a zero force.y on every body — Body.applyForce did not reach them')
  }

  engineA.clampReleaseVelocities(constants.THROW_VELOCITY_CAP_MATTER_UNITS)
  engineA.destroy()

  // ── 11. The walls hold, and there is no ceiling (d2) ──────────────────────────────────────
  const engineB = createEngine(
    syntheticConfig(constants.MATTER_CONFIG, constants.BODY_SIZE_PX, constants.FLOOR_INSET_PX, true),
  )
  const startY = engineB.getBodies()[0].position.y
  if (!(startY < 0)) {
    fail(`the above-box seed did not start above the box (y ${startY})`)
  }

  for (let stepIndex = 0; stepIndex < 600; stepIndex++) {
    engineB.step(constants.MATTER_BASE_DELTA_MS)
  }

  const settled = engineB.getBodies()
  for (const body of settled) {
    if (body.position.y > constants.BOX_HEIGHT) {
      fail(`a body escaped the floor: y ${body.position.y} > ${constants.BOX_HEIGHT}`)
    }
    if (body.position.x < 0 || body.position.x > constants.BOX_WIDTH) {
      fail(`a body escaped a wall: x ${body.position.x} outside [0, ${constants.BOX_WIDTH}]`)
    }
  }
  if (!(settled[0].position.y > startY)) {
    fail(
      `the above-box seed did not fall (y ${settled[0].position.y} not greater than ${startY}) — a ceiling would trap it`,
    )
  }
  engineB.destroy()

  // ── 12. The engine's own source, by text (f) ──────────────────────────────────────────────
  const engineSource = stripComments(read(ENGINE_FILE))
  for (const needle of ENGINE_PRESENT) {
    if (!engineSource.includes(needle)) fail(`${ENGINE_FILE} is missing ${needle}`)
  }
  for (const needle of ENGINE_ABSENT) {
    if (engineSource.includes(needle)) fail(`${ENGINE_FILE} carries ${needle}`)
  }
  const staticWalls = count(engineSource, 'isStatic: true')
  if (staticWalls !== ENGINE_STATIC_WALLS) {
    fail(`${ENGINE_FILE} carries ${staticWalls} static wall options, expected exactly ${ENGINE_STATIC_WALLS}`)
  }
  if (count(engineSource, 'floorInsetPx') < 1) {
    fail(`${ENGINE_FILE} does not build its walls from floorInsetPx`)
  }
  if (!engineSource.includes("from 'matter-js'")) {
    fail(`${ENGINE_FILE} does not name matter-js as its import source`)
  }

  // ── 13. The one guarded dynamic import, the one observer and the one ticker pair (D-09/D-10) ─
  // "The engine is never loaded" on a non-physics axis is a **structure** here, not an observation:
  // one predicate, one call site, and the call site syntactically inside the predicate's braces.
  const ENGINE_IMPORT = "import('@/lib/physics/pile-engine')"
  const LOAD_GUARD = 'if (shouldLoadEngine({ reducedMotion, tilePx, viewportPx }))'

  const importSites = count(leaf, ENGINE_IMPORT)
  if (importSites !== 1) {
    fail(`${LEAF_FILE} carries ${importSites} engine dynamic-import call sites, expected exactly 1`)
  }

  for (const file of sourceFiles(SRC_DIR)) {
    if (file === LEAF_FILE) continue
    if (count(stripComments(read(file)), ENGINE_IMPORT) > 0) {
      fail(
        `${file} carries a second engine dynamic-import call site — the engine has exactly one loader (D-09)`,
      )
    }
  }

  const guards = count(leaf, LOAD_GUARD)
  if (guards !== 1) {
    fail(`${LEAF_FILE} carries ${guards} load guards, expected exactly 1 ("${LOAD_GUARD}")`)
  }

  const guardAt = leaf.indexOf(LOAD_GUARD)
  const guardOpen = leaf.indexOf('{', guardAt + LOAD_GUARD.length)
  if (guardOpen < 0) fail(`${LEAF_FILE}'s load guard carries no block`)
  const guardClose = matchingDelimiter(leaf, guardOpen, '{', '}')
  if (guardClose < 0) fail(`${LEAF_FILE}'s load guard has no matching closing brace`)

  const importAt = leaf.indexOf(ENGINE_IMPORT)
  if (!(importAt > guardOpen && importAt < guardClose)) {
    fail(
      `${LEAF_FILE}'s engine import is not inside the load guard's braces — the engine would load unconditionally`,
    )
  }

  const gateAt = leaf.indexOf('const shouldLoadEngine = ')
  if (gateAt < 0) fail(`${LEAF_FILE} does not declare shouldLoadEngine as a named constant`)
  const gateEnd = leaf.indexOf('\n\n', gateAt)
  const gate = leaf.slice(gateAt, gateEnd < 0 ? leaf.length : gateEnd)
  if (!gate.includes('!reducedMotion')) {
    fail(`${LEAF_FILE}'s shouldLoadEngine does not open with the !reducedMotion conjunct`)
  }
  if (count(gate, '&&') !== 2) {
    fail(
      `${LEAF_FILE}'s shouldLoadEngine is not the !reducedMotion && tile floor && viewport floor conjunction`,
    )
  }
  if (!gate.includes('tilePx >= TOUCH_TARGET_MIN_PX')) {
    fail(
      `${LEAF_FILE}'s shouldLoadEngine does not gate on the rendered tile edge (tilePx >= TOUCH_TARGET_MIN_PX) — the gate is the touch target, not a 768px breakpoint`,
    )
  }
  if (!gate.includes('viewportPx >= TOUCH_MIN_VIEWPORT_PX')) {
    fail(
      `${LEAF_FILE}'s shouldLoadEngine does not carry the cheap viewport floor (TOUCH_MIN_VIEWPORT_PX) that keeps 320px static`,
    )
  }
  if (count(leaf, 'usePrefersReducedMotion(') < 1) {
    fail(`${LEAF_FILE} does not read the provider's usePrefersReducedMotion()`)
  }

  // The measurement the gate reads, and its two callers: the observer's load decision and the
  // resize boundary. A gate with a measurement and no resize caller would keep a pile alive after
  // the tile shrank under the floor; a measurement derived from anything but the box's rendered
  // width and the world's own width would not describe the tile a finger touches.
  const measurement = 'const renderedTilePx = (box: HTMLElement, world: HTMLElement): number =>'
  if (!leaf.includes(measurement)) {
    fail(`${LEAF_FILE} does not declare renderedTilePx(box, world) — the gate has no measurement`)
  }
  if (!leaf.includes('readScale(box, world) * TILE_SIZE')) {
    fail(
      `${LEAF_FILE}'s renderedTilePx is not the world scale times TILE_SIZE — the rendered tile edge must come from the box and the world in use`,
    )
  }
  const tileCalls = count(leaf, 'renderedTilePx(box, world)')
  if (tileCalls !== 2) {
    fail(
      `${LEAF_FILE} measures the rendered tile ${tileCalls} time(s), expected 2 (the load gate and the resize boundary)`,
    )
  }

  const observers = count(leaf, 'new IntersectionObserver(')
  if (observers !== 1) {
    fail(`${LEAF_FILE} carries ${observers} IntersectionObserver constructions, expected exactly 1`)
  }
  if (!leaf.includes('rootMargin') || !leaf.includes('ENGINE_LOAD_MARGIN_PX')) {
    fail(`${LEAF_FILE}'s observer does not set its rootMargin from ENGINE_LOAD_MARGIN_PX (200px)`)
  }

  const disconnects = count(leaf, 'observer.disconnect()')
  if (disconnects !== 1) {
    fail(`${LEAF_FILE} disconnects its observer ${disconnects} time(s), expected exactly 1`)
  }

  const tickerAdds = count(leaf, 'gsap.ticker.add(')
  const tickerRemoves = count(leaf, 'gsap.ticker.remove(')
  if (tickerAdds !== 1 || tickerRemoves !== 1) {
    fail(
      `${LEAF_FILE}'s ticker pair is not exactly one add / one remove: add x${tickerAdds} remove x${tickerRemoves}`,
    )
  }

  if (count(leaf, 'setPhysicsBodyCount(BODY_COUNT)') < 1) {
    fail(`${LEAF_FILE} never registers the live body count (setPhysicsBodyCount(BODY_COUNT))`)
  }
  if (leaf.includes('matchMedia')) {
    fail(`${LEAF_FILE} opens its own matchMedia — the reduced-motion read is the provider's alone`)
  }

  for (const needle of ABSENT_ACROSS_SRC) {
    assertAbsent(`a hand-rolled frame source across ${SRC_DIR}/`, sourceFiles(SRC_DIR), needle)
  }

  // ── 14. The runner carries the three Phase-5 probes, with distinct labels ────────────────
  // The append (19 → 20) is otherwise observable only from the runner's stdout, and the runner
  // reports failures by label — so two entries sharing `fallback` make a Phase-5 fallback failure
  // print an ambiguous name and a label-based retention check prove nothing.
  const runner = read(RUNNER_FILE)
  for (const entry of ['phase-05-pile.ts', 'phase-05-a11y.ts', 'phase-05-fallback.ts']) {
    if (!runner.includes(entry)) {
      fail(`${RUNNER_FILE} does not list ${entry} — the Phase-5 append must be source-asserted`)
    }
  }
  const fallbackLabels = count(runner, "label: 'fallback'")
  if (fallbackLabels !== 1) {
    fail(
      `${RUNNER_FILE} carries ${fallbackLabels} 'fallback' labels, expected exactly 1 (the Phase-5 entry is 'pile-fallback')`,
    )
  }
  if (!runner.includes("label: 'pile-fallback'")) {
    fail(`${RUNNER_FILE} does not give the Phase-5 fallback probe a distinct label`)
  }

  console.log(
    `phase-05-pile constants {BOX_HEIGHT:${constants.BOX_HEIGHT},FLOOR_INSET_PX:${constants.FLOOR_INSET_PX},STROKE_PX:${constants.BOX_STROKE_PX},DRAW_S:${constants.BOX_DRAW_DURATION_S},EASE:${constants.BOX_DRAW_EASE},TRIGGER:"${constants.BOX_DRAW_TRIGGER.start}"} matter {restitution:${constants.MATTER_CONFIG.restitution},friction:${constants.MATTER_CONFIG.friction},frictionAir:${constants.MATTER_CONFIG.frictionAir},sleepThreshold:${constants.MATTER_CONFIG.sleepThreshold},gravityY:${constants.MATTER_CONFIG.gravityY}} bodies ${measuredBodies} cap ${constants.THROW_VELOCITY_CAP_MATTER_UNITS} sleeping ${constants.ENABLE_SLEEPING} walls ${staticWalls} fills ${JSON.stringify(fillKeys)} merges ${merges} triggers ${triggers} scales ${scales} cssVars ${CSS_VARIABLES.length}`,
  )
}
