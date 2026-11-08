/**
 * The skills pile's fallback evidence — SKILLS-04, SKILLS-06 and the ROADMAP criteria 4 and 5
 * observables, bound to the approved spec and to the tree the leaf actually ships.
 *
 * Eleven clause groups:
 *
 *   1. `FALLBACK_MATRIX.dragSystem`'s four cells are consumed **unchanged**: each is compared by
 *      exact equality against `docs/mockup-spec.json`'s
 *      `interactionArchitecture.fallbackMatrix` row for `dragSystem`, read as data at run time.
 *      `src/lib/motion/fallback-matrix.ts` and `src/lib/motion/physics-registry.ts` both carry
 *      **zero** import statements — the declaration surface stays a declaration.
 *   2. The SSR output **is** the static layer: the Server Component's one merge feeds the leaf, and
 *      the tile slot renders the seeded inline `left` / `bottom` / `rotate()` / `zIndex` from
 *      `TILE_PRESENTATION` with **no** `opacity` applied to it by the server path.
 *   3. `getPhysicsBodyCount()` reads **0** on every non-engine axis — required in process and read
 *      directly — with `PHASE_3_PHYSICS_BODY_COUNT` still the declared `0` and the module-scope count
 *      still seeded from it (the registry is **called, never edited**).
 *   4. The once-per-session impulse has exactly **one** `sessionStorage.setItem(` call site and its
 *      text order is **read → apply → write**: the `getItem` offset precedes the `setItem` offset
 *      and the `impulse(` call lies between them, so the flag is written only when the impulse
 *      actually fired (D-16, ROADMAP criterion 4).
 *   5. The static pile's identity with `TILE_PRESENTATION`: the table's key set equals `TILE_ORDER`
 *      and `LLMs` keeps its seeded `x: 330, y: 372, rotation: −14` on **every** static path
 *      (UI-SPEC conflict #6).
 *   6. Zero `requestAnimationFrame(` and zero `Matter.Runner` / `Runner.create` across all of
 *      `src/`, re-asserted so this phase cannot regress the one-RAF-loop rule.
 *   7. The reduced-motion axes write nothing: `shouldLoadEngine` is the leaf's only gate and the leaf
 *      opens **no** `matchMedia` for the preference — the provider's `usePrefersReducedMotion()` is
 *      the single reader.
 *   8. Drag and throw are the leaf's own pointer listeners over a mouse object it owns (D-13): five
 *      paired `attach*`/`detach*` closures (four pointer, one viewport), an equal
 *      `addEventListener(` / `removeEventListener(` count, `mouse.position` written from a
 *      `getBoundingClientRect()` origin divided by `k`, `mouse.button` and `sourceEvents` set, and
 *      `clampReleaseVelocities(THROW_VELOCITY_CAP_MATTER_UNITS)` called **exactly once** — on
 *      release. `Mouse.create(` and `MouseConstraint.update(` are asserted **absent**: the first
 *      would freeze Lenis and native touch scrolling, the second is registered by the engine itself.
 *  8b. The **touch gesture contract**: `touch-action: none` is written on the tile slot at the
 *      handover and cleared by `restoreTile`, so a finger drag that starts on a tile grips it while
 *      a drag that starts on the empty box still scrolls the page. The box itself carries no
 *      `touch-none` — a global `none` would trap the visitor's scroll, because the box fills the
 *      section.
 *   9. The hover lift is `TILE_HOVER_LIFT_PX`, composed into the per-frame transform, keyed off the
 *      tile's own `data-tile-key` through `closest(` — and the shadow does **not** change
 *      (conflict #7).
 *  10. The impulse's live-engine test is the effect-local `engineApi` handle: `count(leaf,
 *      'shouldLoadEngine(') === 1`, so the load predicate is provably never reused as a liveness
 *      gate.
 *  11. `TILE_Z.dragged` has a reader: written once on grab and restored to `TILE_Z.rest` on both
 *      release paths (`pointerup` and `pointercancel` share one release handler), without waiting for
 *      the teardown.
 *  12. The **pause / resume / destroy lifecycle** (SKILLS-04, ROADMAP criterion 6). Criterion 6 names
 *      three behaviours no clause above asserts: the loop pauses when the box leaves the viewport
 *      (the observer's `onScreen` else-branch), pauses when the **tab is hidden** (the `document`
 *      `visibilitychange` pair gating on `document.hidden`), and the engine is **destroyed when a
 *      rendered tile no longer clears the 44px touch floor** (`onEngineResize` measuring
 *      `renderedTilePx(box, world)` against `TOUCH_TARGET_MIN_PX`, plus the `TOUCH_MIN_VIEWPORT_PX`
 *      floor the load gate also carries). The teardown both paths run is
 *      asserted clause-by-clause (`stopLoop` / `detachViewport` / `observer.disconnect` /
 *      `engineApi?.destroy` / `setPhysicsBodyCount(0)` / `restoreTile`), and the effect cleanup is
 *      asserted to call `destroy()`. Without this group, deleting the `visibilitychange` pair at
 *      **both** ends — which leaves clause 8's add/remove symmetry intact — or deleting the
 *      below-768 destroy left every probe green.
 *
 * It reads every file as **text** with `node:fs` and never imports a React leaf under `src/`
 * (Pitfall 10): `gravity-box.tsx` carries `'use client'` and imports React and GSAP, so requiring it
 * fails under the CommonJS probe program. The two modules it *does* require —
 * `@/lib/motion/physics-registry` and `@/lib/presentation/tiles` — are directive-free and
 * import-free (the registry is in `tsconfig.probe.json`'s `include`; `tiles.ts` is emitted as a
 * dependency of `skills-constants.ts`, which is also in the include). It runs under
 * `--conditions=react-server` for consistency with the majority of the suite; the condition is
 * inert here because no module it resolves differs between the two resolution modes.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'

import { PHASE_3_PHYSICS_BODY_COUNT, getPhysicsBodyCount } from '@/lib/motion/physics-registry'
import { TILE_ORDER, TILE_PRESENTATION } from '@/lib/presentation/tiles'

/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The fallback declaration surface this phase consumes one row of. */
const FALLBACK_FILE = 'src/lib/motion/fallback-matrix.ts'
/** The physics-count registry: called by the leaf, never edited by this phase. */
const PHYSICS_FILE = 'src/lib/motion/physics-registry.ts'
/** The Server Component section: the one merge. */
const SECTION_FILE = 'src/components/sections/skills.tsx'
/** The phase's one client leaf: the static pile, the engine and the impulse. */
const LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The source tree the tree-wide negative checks are scoped to. */
const SRC_DIR = 'src'

/** The fallback row this phase consumes, and the four axes it must carry verbatim. */
const DRAG_SYSTEM = 'dragSystem'
const DRAG_AXES: readonly string[] = ['reducedMotion', 'mobile', 'lowEnd', 'noJs']

/** The code forms that must appear nowhere under `src/` (the one-RAF-loop rule). */
const ABSENT_ACROSS_SRC: readonly string[] = [
  'requestAnimationFrame(',
  'Matter.Runner',
  'Runner.create',
]

/** One row of the spec's `fallbackMatrix`. */
type SpecFallbackRow = { system: string; [axis: string]: string }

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
 * The source of one `const NAME = …` declaration up to its first blank-line boundary.
 *
 * The lifecycle clauses are asserted on the handler's **own body** rather than file-wide, so a
 * `stopLoop()` that exists only in the destroy path cannot satisfy "the hidden tab pauses".
 */
function declarationBody(source: string, declaration: string): string {
  const at = source.indexOf(declaration)
  if (at < 0) fail(`${LEAF_FILE} declares no ${declaration}`)
  const end = source.indexOf('\n\n', at)
  return source.slice(at, end < 0 ? source.length : end)
}

/** The cells of one row of the shipped `FALLBACK_MATRIX`, read out of the source text. */
function matrixRow(source: string, system: string): Record<string, string> {
  const head = `${system}: {`
  const start = source.indexOf(head)
  if (start < 0) fail(`${FALLBACK_FILE} declares no "${system}" row`)
  const end = source.indexOf('}', start)
  if (end < 0) fail(`${FALLBACK_FILE}'s "${system}" row has no closing brace`)
  const body = source.slice(start + head.length, end)

  const cells: Record<string, string> = {}
  for (const axis of DRAG_AXES) {
    const match = new RegExp(`${axis}:\\s*'([^']*)'`).exec(body)
    if (!match) fail(`${FALLBACK_FILE}'s "${system}" row carries no "${axis}" cell`)
    cells[axis] = match[1]
  }
  return cells
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture?: { fallbackMatrix?: SpecFallbackRow[] }
  }
  const specRow = spec.interactionArchitecture?.fallbackMatrix?.find(
    (row) => row.system === DRAG_SYSTEM,
  )
  if (!specRow) fail(`${SPEC_JSON} carries no fallbackMatrix row for "${DRAG_SYSTEM}"`)

  // ── 1. The dragSystem row, verbatim, and the declaration surface's import-freedom ────────────
  const fallbackSource = stripComments(read(FALLBACK_FILE))
  const shipped = matrixRow(fallbackSource, DRAG_SYSTEM)
  for (const axis of DRAG_AXES) {
    const expected = specRow[axis]
    if (typeof expected !== 'string' || expected.trim().length === 0) {
      fail(`the spec declares no value for ${DRAG_SYSTEM}.${axis}`)
    }
    if (shipped[axis] !== expected) {
      fail(
        `${DRAG_SYSTEM}.${axis}: expected the spec's "${expected}", measured ${JSON.stringify(shipped[axis])}`,
      )
    }
  }

  const registrySource = stripComments(read(PHYSICS_FILE))
  for (const [file, source] of [
    [FALLBACK_FILE, fallbackSource],
    [PHYSICS_FILE, registrySource],
  ] as const) {
    if (count(source, 'import ') > 0 || count(source, 'require(') > 0) {
      fail(`${file} carries an import — the declaration surface must stay import-free`)
    }
  }

  // ── 2. The SSR output is the static layer ───────────────────────────────────────────────────
  const section = stripComments(read(SECTION_FILE))
  if (count(section, 'mergeSkillsWithPresentation(') !== 1) {
    fail(`${SECTION_FILE} does not call mergeSkillsWithPresentation exactly once`)
  }

  const leaf = stripComments(read(LEAF_FILE))
  for (const needle of [
    'data-tile-slot',
    'left: tile.presentation.x',
    'bottom: tile.presentation.y',
    'transform: `rotate(${tile.presentation.rotation}deg)`',
    'zIndex: TILE_Z.rest',
  ]) {
    if (!leaf.includes(needle)) {
      fail(`${LEAF_FILE} does not render the static pile from TILE_PRESENTATION (missing ${needle})`)
    }
  }

  const slotAt = leaf.indexOf('data-tile-slot')
  const slotEnd = leaf.indexOf('>', slotAt)
  if (slotAt < 0 || slotEnd < 0) fail(`${LEAF_FILE} carries no tile-slot element`)
  if (leaf.slice(slotAt, slotEnd).includes('opacity')) {
    fail(`${LEAF_FILE}'s tile slot carries an opacity — the server path must render the pile visible`)
  }

  // ── 3. The registry reads 0 on every non-engine axis ───────────────────────────────────────
  if (PHASE_3_PHYSICS_BODY_COUNT !== 0) {
    fail(`the declared physics body count must stay 0, measured ${PHASE_3_PHYSICS_BODY_COUNT}`)
  }
  if (!registrySource.includes('= PHASE_3_PHYSICS_BODY_COUNT')) {
    fail(`${PHYSICS_FILE}'s module-scope count is not seeded from the declared constant`)
  }
  const before = getPhysicsBodyCount()
  if (before !== 0) {
    fail(`getPhysicsBodyCount() reads ${before} on a non-engine axis, expected 0`)
  }

  // ── 4. The impulse: one write site, and the read → apply → write order (D-16) ───────────────
  const setItem = count(leaf, 'sessionStorage.setItem(')
  if (setItem !== 1) {
    fail(`${LEAF_FILE} carries ${setItem} sessionStorage.setItem( call sites, expected exactly 1`)
  }
  const getAt = leaf.indexOf('sessionStorage.getItem(')
  const setAt = leaf.indexOf('sessionStorage.setItem(')
  const impulseAt = leaf.indexOf('impulse(')
  if (getAt < 0) fail(`${LEAF_FILE} never reads the impulse's session flag`)
  if (!(getAt < setAt)) fail(`${LEAF_FILE} writes the impulse flag before it reads it`)
  if (!(impulseAt > getAt && impulseAt < setAt)) {
    fail(`${LEAF_FILE} does not apply the impulse between the flag read and the flag write`)
  }
  for (const needle of ['IMPULSE_FORCE_Y', 'IMPULSE_SESSION_KEY']) {
    if (!leaf.includes(needle)) fail(`${LEAF_FILE} does not name ${needle}`)
  }

  // ── 5. The static pile's identity with TILE_PRESENTATION ───────────────────────────────────
  const tableKeys = Object.keys(TILE_PRESENTATION)
  if (JSON.stringify(tableKeys) !== JSON.stringify([...TILE_ORDER])) {
    fail(
      `TILE_PRESENTATION's key set does not equal TILE_ORDER (${tableKeys.length} vs ${TILE_ORDER.length})`,
    )
  }
  const llms = TILE_PRESENTATION.LLMs
  if (
    llms.fill !== 'cream' ||
    llms.x !== 330 ||
    llms.y !== 372 ||
    llms.rotation !== -14
  ) {
    fail(`TILE_PRESENTATION.LLMs is not the seeded mid-air tile: ${JSON.stringify(llms)}`)
  }

  // ── 6. No hand-rolled frame source and no Matter.Runner, tree-wide ──────────────────────────
  for (const needle of ABSENT_ACROSS_SRC) {
    const offenders = sourceFiles(SRC_DIR)
      .map((file) => ({ file, hits: count(stripComments(read(file)), needle) }))
      .filter((hit) => hit.hits > 0)
    if (offenders.length > 0) {
      fail(
        `expected zero occurrences of "${needle}" across ${SRC_DIR}/, found ${offenders
          .map((hit) => `${hit.file}:${hit.hits}`)
          .join(', ')}`,
      )
    }
  }

  // ── 7. The reduced-motion axes write nothing ───────────────────────────────────────────────
  if (!leaf.includes('shouldLoadEngine')) {
    fail(`${LEAF_FILE} does not carry the one load predicate`)
  }
  if (leaf.includes('matchMedia')) {
    fail(`${LEAF_FILE} opens its own matchMedia — the preference read is the provider's alone`)
  }

  // ── 8. Drag and throw through the leaf-owned mouse (D-13) ──────────────────────────────────
  for (const name of [
    'attachPointer',
    'detachPointer',
    'attachPointerMove',
    'detachPointerMove',
    'attachPointerUp',
    'detachPointerUp',
    'attachPointerCancel',
    'detachPointerCancel',
  ]) {
    if (!leaf.includes(name)) fail(`${LEAF_FILE} does not declare ${name}`)
  }

  const adds = count(leaf, 'addEventListener(')
  const removes = count(leaf, 'removeEventListener(')
  if (adds !== removes) {
    fail(
      `${LEAF_FILE}'s listener pairs are unpaired: addEventListener x${adds}, removeEventListener x${removes}`,
    )
  }

  for (const needle of ['mouse.position', 'mouse.button', 'sourceEvents', 'getBoundingClientRect()']) {
    if (!leaf.includes(needle)) fail(`${LEAF_FILE} does not drive the mouse object (missing ${needle})`)
  }
  if (!leaf.includes('/ k')) {
    fail(`${LEAF_FILE} does not divide the client point by the world scale (k)`)
  }

  const clamps = count(leaf, 'clampReleaseVelocities(')
  if (clamps !== 1) {
    fail(`${LEAF_FILE} calls clampReleaseVelocities ${clamps} time(s), expected exactly 1 (on release)`)
  }
  if (!leaf.includes('THROW_VELOCITY_CAP_MATTER_UNITS')) {
    fail(`${LEAF_FILE} does not clamp to THROW_VELOCITY_CAP_MATTER_UNITS`)
  }
  if (leaf.includes('Mouse.create(')) {
    fail(`${LEAF_FILE} calls Mouse.create( — that would freeze Lenis and native touch scrolling`)
  }
  if (leaf.includes('MouseConstraint.update(')) {
    fail(`${LEAF_FILE} updates the constraint manually — the engine registers that on beforeUpdate`)
  }

  // ── 8b. The touch gesture contract: the tile grips, the empty box still scrolls ──────────────
  // A Pointer Events drag only reaches matter-js if the browser does not claim the gesture. `auto`
  // everywhere (the pre-touch state) means a finger drag scrolls the page and fires `pointercancel`,
  // so the pile is inert on touch even with the engine running. `none` on the dragging element is
  // the fix; `none` on the whole box would trap the visitor's scroll, because the box fills the
  // section. So the write belongs on the tile slot and nowhere else, only while the engine is live,
  // and the teardown must restore `auto`.
  if (!leaf.includes('DRAG_TOUCH_ACTION')) {
    fail(`${LEAF_FILE} does not carry the drag surface's touch-action constant`)
  }
  const touchWrites = count(leaf, 'style.touchAction')
  if (touchWrites !== 2) {
    fail(
      `${LEAF_FILE} writes style.touchAction ${touchWrites} time(s), expected exactly 2 (set on the grab handover, cleared by restoreTile)`,
    )
  }
  const startAt = leaf.indexOf('const startEngine = ')
  const destroyAt = leaf.indexOf('const destroy = ')
  if (startAt < 0 || destroyAt < startAt) {
    fail(`${LEAF_FILE} does not declare startEngine before destroy`)
  }
  if (!leaf.slice(startAt, destroyAt).includes('pair.node.style.touchAction = DRAG_TOUCH_ACTION')) {
    fail(
      `${LEAF_FILE}'s handover does not put touch-action: none on the tile slot — a touch drag on the tile would scroll the page instead`,
    )
  }
  const restoreBody = declarationBody(leaf, 'function restoreTile(')
  if (!restoreBody.includes('node.style.touchAction =')) {
    fail(
      `${LEAF_FILE}'s restoreTile does not clear the tile's touch-action — a static pile must stay swipe-scrollable`,
    )
  }
  for (const globalNone of ['touch-none', 'touch-action: none']) {
    if (leaf.includes(globalNone)) {
      fail(
        `${LEAF_FILE} puts ${JSON.stringify(globalNone)} on the box — the drag surface is the tile, never the whole box, or the page stops scrolling`,
      )
    }
  }

  // ── 9. The hover lift, composed into the per-frame write (conflict #7) ─────────────────────
  if (!leaf.includes('TILE_HOVER_LIFT_PX')) fail(`${LEAF_FILE} does not reference the hover lift`)
  if (!leaf.includes('closest(')) fail(`${LEAF_FILE} does not resolve the hovered tile by its key`)
  if (leaf.includes('shadow-tile-hard')) {
    fail(`${LEAF_FILE} changes the shadow on hover — the lift is the translate only (conflict #7)`)
  }

  // ── 10. The impulse's liveness test is the handle, never a second predicate call ───────────
  const predicates = count(leaf, 'shouldLoadEngine(')
  if (predicates !== 1) {
    fail(
      `${LEAF_FILE} calls shouldLoadEngine( ${predicates} time(s) — the load predicate is pinned to exactly 1, so the impulse's live-engine test must be the engineApi handle`,
    )
  }

  // ── 11. The grabbed tile's stacking value has a reader (UI-SPEC §3b) ───────────────────────
  if (!leaf.includes('TILE_Z')) fail(`${LEAF_FILE} does not reference the box's stacking context`)
  const raised = count(leaf, 'String(TILE_Z.dragged)')
  if (raised !== 1) {
    fail(`${LEAF_FILE} writes TILE_Z.dragged ${raised} time(s), expected exactly 1 (on grab)`)
  }
  const restored = count(leaf, 'String(TILE_Z.rest)')
  if (restored < 2) {
    fail(
      `${LEAF_FILE} writes TILE_Z.rest ${restored} time(s) — the release path and the teardown must both restore it`,
    )
  }
  for (const literal of ["'pointerup', onPointerRelease", "'pointercancel', onPointerRelease"]) {
    if (!leaf.includes(literal)) {
      fail(`${LEAF_FILE} does not wire ${literal} — the release path must cover both ends`)
    }
  }

  // ── 12. The pause / resume / destroy lifecycle (SKILLS-04, criterion 6) ────────────────────
  // Criterion 6's three named behaviours — pause off-screen, pause on a hidden tab, destroy below
  // 768px — had no committed assertion: only the observer's *existence* was pinned, and the
  // `visibilitychange` pair could be deleted at both ends without breaking clause 8's symmetry.
  if (!leaf.includes('let onScreen = false')) {
    fail(`${LEAF_FILE} does not track the box's on-screen state`)
  }
  if (!leaf.includes('onScreen = entry.intersectionRatio > 0')) {
    fail(`${LEAF_FILE}'s on-screen state is not read from the observer's intersectionRatio`)
  }

  // The observer's off-screen branch: `onScreen` false must stop the loop (the pause half).
  const screenAt = leaf.indexOf('onScreen = entry.intersectionRatio > 0')
  const elseAt = leaf.indexOf('} else {', screenAt)
  if (elseAt < 0) fail(`${LEAF_FILE}'s observer carries no off-screen branch`)
  const pauseAt = leaf.indexOf('stopLoop()', elseAt)
  if (pauseAt < 0 || pauseAt - elseAt > 300) {
    fail(`${LEAF_FILE}'s off-screen branch does not stop the loop as its first statement`)
  }

  // The tab-hidden pair: one add, one symmetric remove, on `document`.
  for (const literal of [
    "document.addEventListener('visibilitychange', onVisibilityChange)",
    "document.removeEventListener('visibilitychange', onVisibilityChange)",
  ]) {
    if (count(leaf, literal) !== 1) {
      fail(`${LEAF_FILE} carries ${count(leaf, literal)} "${literal}" — expected exactly 1`)
    }
  }
  for (const name of ['attachViewport', 'detachViewport']) {
    if (!leaf.includes(`const ${name} = `)) fail(`${LEAF_FILE} does not declare ${name}`)
  }

  // The handler's own body — never a file-wide search, so a `stopLoop()` that exists only in the
  // destroy path cannot satisfy "a hidden tab pauses".
  const visibilityBody = declarationBody(leaf, 'const onVisibilityChange = ')
  for (const needle of ['if (document.hidden)', 'stopLoop()', 'if (onScreen) startLoop()']) {
    if (!visibilityBody.includes(needle)) {
      fail(
        `${LEAF_FILE}'s onVisibilityChange does not carry "${needle}" — a hidden tab must pause and a visible on-screen tab must resume`,
      )
    }
  }

  // The below-the-touch-floor destroy: the engine's own resize handler measures the tile, and keeps
  // the cheap viewport floor the load gate also carries.
  const resizeBody = declarationBody(leaf, 'const onEngineResize = ')
  for (const needle of [
    'renderedTilePx(box, world) < TOUCH_TARGET_MIN_PX',
    'window.innerWidth < TOUCH_MIN_VIEWPORT_PX',
    'destroy()',
  ]) {
    if (!resizeBody.includes(needle)) {
      fail(
        `${LEAF_FILE}'s onEngineResize is missing ${needle} — the destroy boundary must follow the gate's own floors`,
      )
    }
  }

  // The teardown both paths share, and the effect cleanup that makes "destroyed on unmount" true.
  const destroyBody = declarationBody(leaf, 'const destroy = ')
  for (const needle of [
    'stopLoop()',
    'detachViewport()',
    'observer.disconnect()',
    'engineApi?.destroy()',
    'setPhysicsBodyCount(0)',
    'restoreTile(',
  ]) {
    if (!destroyBody.includes(needle)) {
      fail(`${LEAF_FILE}'s destroy path is missing ${needle} — the teardown must be symmetric`)
    }
  }
  const cleanupAt = leaf.indexOf('return () => {', leaf.indexOf('observer.observe(box)'))
  if (cleanupAt < 0) fail(`${LEAF_FILE}'s engine effect carries no cleanup`)
  const cleanupCallAt = leaf.indexOf('destroy()', cleanupAt)
  if (cleanupCallAt < 0 || cleanupCallAt - cleanupAt > 60) {
    fail(`${LEAF_FILE}'s effect cleanup does not call destroy() — unmount must tear the engine down`)
  }

  console.log(
    `phase-05-fallback dragSystem ${JSON.stringify(shipped)} llms ${JSON.stringify(llms)} tiles ${tableKeys.length} registry ${before} setItem ${setItem} order ${JSON.stringify({ getAt, impulseAt, setAt })} listeners ${JSON.stringify({ adds, removes })} clamps ${clamps} predicates ${predicates} stacking ${JSON.stringify({ raised, restored })} lifecycle ${JSON.stringify({ onScreen: leaf.includes('onScreen = entry.intersectionRatio > 0'), visibilityPair: count(leaf, "document.addEventListener('visibilitychange', onVisibilityChange)") === 1 && count(leaf, "document.removeEventListener('visibilitychange', onVisibilityChange)") === 1, hiddenPause: visibilityBody.includes('if (document.hidden)') && visibilityBody.includes('stopLoop()'), belowBoundaryDestroy: resizeBody.includes('destroy()') })}`,
  )
}
