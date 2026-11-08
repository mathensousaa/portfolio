/**
 * The 32-cell fallback ledger and the four-axis reduced-motion read — MOTION-06 (D-15).
 *
 * MOTION-06's requirement is that *every effect declares its reduced-motion / mobile / low-end /
 * no-JS behaviour and the matrix is honored*. The declaration half is already green and unamended in
 * `scripts/probe/phase-03-fallback.ts`, which compares all eight systems × four axes **full-text**
 * against `docs/mockup-spec.json`. That probe answers *is the promise the approved one*; it cannot
 * answer *does what happens match the promise*. This probe answers the second question, and it
 * answers it as a **ledger**: `08-RENDERED-EVIDENCE.md` carries 32 named observations, one per cell,
 * each with the axis, the spec's cell text verbatim and an observed behaviour, and this probe parses
 * them and asserts them.
 *
 * Six clause groups:
 *
 *    1. **The declaration is untouched and the comparison is unamended.** `src/lib/motion/fallback-
 *       matrix.ts` is a **charged** path, so D-15 forbids editing a cell: the phase adds an audit,
 *       never a change. The file is read as text and asserted to still carry its `FallbackRow` shape
 *       and its eight declared rows; `scripts/probe/phase-03-fallback.ts` carries **zero** `phase-08`
 *       occurrence (the verbatim comparison gains no clause); and `scripts/probe/run.cjs` still
 *       carries exactly one `phase-03-fallback.ts` entry (the earlier registration is not replaced).
 *    2. **The 32 cells are named.** The eight system names and the four axis names are declared here
 *       as literals and their cross product is asserted to be 32; the same eight systems are asserted
 *       to be the ones the spec's `fallbackMatrix` carries, and the same four axes to be the ones
 *       `FALLBACK_AXES` declares — both read at run time, so neither is transcribed.
 *    3. **The 32 named observations are present and complete.** For **each** of the 32
 *       `(system, axis)` pairs the ledger must carry a row naming the system, the axis, the spec's
 *       cell text **verbatim** and a **non-empty** observed behaviour. A missing pair fails **by
 *       name** (`the ledger carries no observation for sectionHandoff/reducedMotion`), and a row
 *       whose cell text does not match the spec fails by name with both strings. The row count is
 *       asserted to be exactly 32, so a cell cannot be skipped and the ledger cannot pad itself.
 *    4. **The four axes' behaviour is recorded.** The evidence file carries a machine-readable block
 *       of the four axes' observed values, and this clause asserts them: zero `[data-slot^="cursor-"]`
 *       nodes and no `cursor: none` under reduce; zero elements at inline `opacity: 0`; zero shells
 *       carrying an inline `position` / `top` / `transform` — with the pre-existing unconditional
 *       inline `zIndex` counted **separately** and **excluded** from that scoped clause (UI-SPEC
 *       conflict #21); the rail fill at `scaleY(1)`; the project image slots at the identity clip
 *       path and unit scale; and the hook's own artifact count of five `[data-handoff-darken]`
 *       children on the motion-on pass against zero under reduce — **not** a
 *       `ScrollTrigger.getAll().length` delta, because every trigger-creating site in the tree is
 *       reduced-motion-guarded, so the reduce pass creates zero triggers and that delta equals the
 *       whole motion-on population rather than the five this phase adds (D-12, conflict #13).
 *    5. **No display component imports the declaration.** `FALLBACK_MATRIX` is a probe-and-audit
 *       surface, never rendered. `src/` is walked, filtered to `.tsx` files (the declaration itself
 *       is `.ts`, so it is out of scope by extension), and **zero** of them may import
 *       `@/lib/motion/fallback-matrix` — a hit fails **by file name** (UI-Consideration row 32).
 *    6. **The runner check.** `run.cjs` carries exactly one `phase-08-fallback.ts` entry (append,
 *       never replace).
 *
 * **No cell is edited and no cell is skipped.** There is deliberately **no** skip route in this
 * probe: every one of the 32 pairs must carry an observation, so a cell cannot be parked as
 * unobservable and the ledger cannot silently shrink to the cells that were easy to read.
 *
 * It reads `docs/mockup-spec.json`, the evidence file and every source file as **text**, and requires
 * `handoff-constants.ts` in process for `HANDOFF_NEW_COUNT` and `HANDOFF_HOOK_ROWS`. That module is
 * directive-free and runtime-import-free, which is why `tsconfig.probe.json`'s `include` carries it.
 * The evidence file is resolved live-or-archived through `./planning-artifact`, because the milestone
 * close moved it under `.planning/milestones/`. The `react-server` condition it is registered under
 * is **inert** — no module it resolves differs between the two resolution modes.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { readPlanningArtifact } from './planning-artifact'

/** The committed spec, read as data at run time — never transcribed. */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The charged declaration this plan must not edit (D-15). */
const MATRIX_FILE = 'src/lib/motion/fallback-matrix.ts'
/** The earlier probe whose 32-cell comparison must stay green and unamended. */
const PHASE3_PROBE = 'scripts/probe/phase-03-fallback.ts'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/**
 * The file the 32 observations and the four axes' reads are recorded in. The milestone close moved
 * it under `.planning/milestones/v1.0-phases/`, so the read resolves live-or-archived at run time.
 */
const EVIDENCE_FILE =
  '.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md'
/** The rendered source tree walked by the no-display-import clause. */
const SRC_DIR = 'src'

/** The ledger's own section marker, so the row scan is region-scoped rather than file-wide. */
const LEDGER_HEADING = '## The 32-cell ledger'

/**
 * The eight motion systems, in the spec's own row order.
 *
 * Declared here as literals rather than imported, because the clause this feeds is *do the shipped
 * and spec-declared names agree with what this ledger observed* — importing them from the module
 * under audit would let a renamed system satisfy its own assertion.
 */
const SYSTEMS: readonly string[] = [
  'scrollEngine',
  'sectionHandoff',
  'entranceSequence',
  'textSystem',
  'cursorSystem',
  'dragSystem',
  'microInteractions',
  'dockMorph',
]

/** The four fallback axes, in the spec's own key order. */
const AXES: readonly string[] = ['reducedMotion', 'mobile', 'lowEnd', 'noJs']

/** The declared cell count: eight systems × four axes. */
const CELL_COUNT = 32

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

/** Every `.tsx` file under `dir`, as a POSIX-separated repo-relative path, sorted. */
function componentFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...componentFiles(full))
    else if (/\.tsx$/.test(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out.sort()
}

/** One parsed ledger row: the system, the axis, the spec's cell text and the observed behaviour. */
type LedgerRow = { system: string; axis: string; cellText: string; observed: string }

/**
 * The ledger rows, read out of the ledger's own section.
 *
 * The scan is **region-scoped** to `## The 32-cell ledger`: a file-wide row scan would be satisfied
 * by any other table in the file carrying a row whose first cell happens to name a system. The
 * section ends at the next top-level heading.
 */
function parseLedger(evidence: string): LedgerRow[] {
  const start = evidence.indexOf(LEDGER_HEADING)
  if (start < 0) fail(`${EVIDENCE_FILE} carries no "${LEDGER_HEADING}" section`)
  const end = evidence.indexOf('\n## ', start + LEDGER_HEADING.length)
  const section = evidence.slice(start, end < 0 ? evidence.length : end)

  const rows: LedgerRow[] = []
  for (const line of section.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('|')) continue
    const cells = trimmed.split('|')
    if (cells.length < 6) continue
    const system = cells[1].trim()
    const axis = cells[2].trim()
    if (!SYSTEMS.includes(system) || !AXES.includes(axis)) continue
    rows.push({ system, axis, cellText: cells[3].trim(), observed: cells[4].trim() })
  }
  return rows
}

/**
 * The machine-readable M-7 readings, parsed from `key: value` lines in the evidence file.
 *
 * The keys are prefixed `M7-` so a read cannot collide with the perf probe's `R1`–`R7` block, and the
 * values are kept verbatim — including an empty one, so a per-axis clause can fail by name rather
 * than treat the read as absent.
 */
function parseReadings(evidence: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const line of evidence.split('\n')) {
    const match = /^(M7-[A-Za-z0-9_.-]+):\s*(.*)$/.exec(line.trim())
    if (match) map.set(match[1], match[2].trim())
  }
  return map
}

/** A recorded reading, or a named failure when the key is absent or its value is empty. */
function reading(readings: Map<string, string>, key: string): string {
  if (!readings.has(key)) fail(`${EVIDENCE_FILE} carries no ${key} read`)
  const value = readings.get(key) ?? ''
  if (value === '') fail(`${key} is recorded with an empty value — every read carries an observed value`)
  return value
}

/** A recorded reading as a number, or a named failure. */
function numericReading(readings: Map<string, string>, key: string): number {
  const raw = reading(readings, key)
  const value = Number(raw)
  if (!Number.isFinite(value)) fail(`${key} is recorded as ${JSON.stringify(raw)}, which is not a number`)
  return value
}

/**
 * True when a computed `transform` is the **identity** — `none`, or a matrix whose scale factors are
 * both 1.
 *
 * `none` is the identity for a transform: an element with no transform is scaled by 1 in both axes.
 * Chromium reports `none` rather than `matrix(1, 0, 0, 1, 0, 0)` for an element the script never
 * touched, which is exactly the reduced-motion and no-JS state — so asserting the literal matrix form
 * would be RED on the correct tree.
 */
function isIdentityTransform(transform: string): boolean {
  if (transform === 'none') return true
  const match = /^matrix\(([^)]+)\)$/.exec(transform)
  if (!match) return false
  const parts = match[1].split(',').map((part) => Number(part.trim()))
  return parts.length === 6 && parts[0] === 1 && parts[3] === 1
}

export async function run(): Promise<void> {
  const constants =
    require('@/components/sections/handoff-constants') as typeof import('@/components/sections/handoff-constants')

  const spec = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: { fallbackMatrix: { system: string; [axis: string]: string }[] }
  }
  const specRows = spec.interactionArchitecture.fallbackMatrix
  const specBySystem = new Map(specRows.map((row) => [row.system, row]))

  // ── 1. The declaration is untouched and the comparison is unamended (D-15) ──────────────────
  // D-15 forbids editing a cell. The declaration lives in a CHARGED path, and the byte line is
  // asserted unchanged at every task and at the gate; so the phase adds an audit, never a change.
  const declaration = read(MATRIX_FILE)
  const audit = {
    declaresRowShape: count(declaration, 'FallbackRow') > 0,
    declaresAxisUnion: count(declaration, 'FallbackAxis') > 0,
    declaredRowKeys: SYSTEMS.filter((system) => count(declaration, `  ${system}: {`) === 1).length,
    phase3Phase8Clauses: count(read(PHASE3_PROBE), 'phase-08'),
    runnerPhase3Entries: count(read(RUNNER_FILE), 'phase-03-fallback.ts'),
  }

  if (!audit.declaresRowShape) {
    fail(`${MATRIX_FILE} no longer declares the FallbackRow shape — the declaration is byte-untouched (D-15)`)
  }
  if (!audit.declaresAxisUnion) {
    fail(`${MATRIX_FILE} no longer declares the FallbackAxis union — the declaration is byte-untouched (D-15)`)
  }
  if (audit.declaredRowKeys !== SYSTEMS.length) {
    fail(
      `${MATRIX_FILE} declares ${audit.declaredRowKeys} of ${SYSTEMS.length} system rows — every cell of the declaration is byte-untouched (D-15)`,
    )
  }
  if (audit.phase3Phase8Clauses !== 0) {
    fail(
      `${PHASE3_PROBE} carries ${audit.phase3Phase8Clauses} phase-08 occurrence(s) — the 32-cell full-text comparison must stay green and unamended (D-15)`,
    )
  }
  if (audit.runnerPhase3Entries !== 1) {
    fail(
      `${RUNNER_FILE} carries ${audit.runnerPhase3Entries} phase-03-fallback.ts entr(ies), expected exactly 1 — entries are appended, never replaced`,
    )
  }

  // ── 2. The 32 cells are named ──────────────────────────────────────────────────────────────
  const cells = SYSTEMS.flatMap((system) => AXES.map((axis) => ({ system, axis })))
  if (cells.length !== CELL_COUNT) {
    fail(
      `the declared cross product is ${cells.length} cells, not ${CELL_COUNT} — ${SYSTEMS.length} systems × ${AXES.length} axes`,
    )
  }

  const specSystems = specRows.map((row) => row.system)
  const specAxes = [
    ...new Set(specRows.flatMap((row) => Object.keys(row).filter((key) => key !== 'system'))),
  ]
  if (SYSTEMS.length !== specSystems.length || SYSTEMS.some((name) => !specSystems.includes(name))) {
    fail(
      `the eight systems named here are not the spec's fallbackMatrix systems: measured {${SYSTEMS.join(', ')}} against {${specSystems.join(', ')}}`,
    )
  }
  const declaredAxes = AXES.filter((axis) => count(declaration, `'${axis}'`) > 0)
  if (declaredAxes.length !== AXES.length || AXES.length !== specAxes.length) {
    fail(
      `the four axes named here (${AXES.join(', ')}) are not the four the declaration and the spec carry (${specAxes.join(', ')})`,
    )
  }

  // ── 3. The 32 named observations are present and complete ──────────────────────────────────
  const evidence = readPlanningArtifact(EVIDENCE_FILE)
  const ledger = parseLedger(evidence)
  const missing: string[] = []
  const mismatched: string[] = []

  for (const { system, axis } of cells) {
    const row = ledger.find((entry) => entry.system === system && entry.axis === axis)
    if (!row) {
      missing.push(`${system}/${axis}`)
      continue
    }
    const specRow = specBySystem.get(system)
    const expected = specRow ? specRow[axis] : undefined
    if (typeof expected !== 'string' || expected.trim() === '') {
      fail(`the spec declares no value for ${system}.${axis}`)
    }
    if (row.cellText !== expected) {
      mismatched.push(`${system}.${axis}: expected ${JSON.stringify(expected)}, measured ${JSON.stringify(row.cellText)}`)
    }
    if (row.observed === '') {
      missing.push(`${system}/${axis} (empty observation)`)
    }
  }

  if (missing.length > 0) {
    fail(
      `the ledger carries no observation for ${missing.join(', ')} — every one of the ${CELL_COUNT} cells carries a named observation`,
    )
  }
  if (mismatched.length > 0) {
    fail(
      `the ledger's cell text does not match the spec's own wording: ${mismatched.join(' | ')}`,
    )
  }
  if (ledger.length !== CELL_COUNT) {
    fail(
      `the ledger names ${ledger.length} of ${CELL_COUNT} cells — one row per (system, axis) pair, grouped by system`,
    )
  }

  // ── 4. The four axes' behaviour is recorded ────────────────────────────────────────────────
  const readings = parseReadings(evidence)

  const reduceCursorSlots = numericReading(readings, 'M7-cursor-slots-reduce')
  if (reduceCursorSlots !== 0) {
    fail(
      `M7-cursor-slots-reduce is ${reduceCursorSlots}, expected 0 — under reduced motion the whole cursor layer is absent (cursorSystem.reducedMotion: native cursor)`,
    )
  }
  const reduceDocCursor = reading(readings, 'M7-doc-cursor-reduce')
  if (reduceDocCursor !== 'auto') {
    fail(
      `M7-doc-cursor-reduce is ${JSON.stringify(reduceDocCursor)}, expected auto — no cursor: none may survive reduce, or the visitor is left with no pointer at all`,
    )
  }
  const reduceInlineOpacity = numericReading(readings, 'M7-inline-opacity-zero-reduce')
  if (reduceInlineOpacity !== 0) {
    fail(
      `M7-inline-opacity-zero-reduce is ${reduceInlineOpacity}, expected 0 — zero elements may sit at an inline opacity of exactly 0 under reduce`,
    )
  }
  const reduceScopedInline = numericReading(readings, 'M7-shells-inline-scoped-reduce')
  if (reduceScopedInline !== 0) {
    fail(
      `M7-shells-inline-scoped-reduce is ${reduceScopedInline}, expected 0 — the clause is scoped to the three properties the handoff adds (position / top / transform)`,
    )
  }
  const reduceInlineZIndex = numericReading(readings, 'M7-shells-inline-zindex-reduce')
  if (reduceInlineZIndex <= 0) {
    fail(
      `M7-shells-inline-zindex-reduce is ${reduceInlineZIndex} — the pre-existing unconditional inline zIndex from section.tsx must be observed and EXCLUDED from the scoped clause (conflict #21), so a read of 0 means the exclusion is not being exercised`,
    )
  }
  const reduceRail = reading(readings, 'M7-rail-fill-transform-reduce')
  if (!isIdentityTransform(reduceRail)) {
    fail(
      `M7-rail-fill-transform-reduce is ${JSON.stringify(reduceRail)}, expected the identity (scaleY(1)) — the rail renders fully filled under reduce`,
    )
  }
  const reduceClip = reading(readings, 'M7-slot-clip-path-reduce')
  if (reduceClip !== 'none' && reduceClip !== 'inset(0%)' && reduceClip !== 'inset(0px)') {
    fail(
      `M7-slot-clip-path-reduce is ${JSON.stringify(reduceClip)}, expected the identity clip path — nothing is left hidden under reduce`,
    )
  }
  const reduceSlotTransform = reading(readings, 'M7-slot-transform-reduce')
  if (!isIdentityTransform(reduceSlotTransform)) {
    fail(
      `M7-slot-transform-reduce is ${JSON.stringify(reduceSlotTransform)}, expected the identity (scale(1)) — the project image slots resolve to their resting scale under reduce`,
    )
  }

  const motionDarken = numericReading(readings, 'M7-darken-children-motion-on')
  if (motionDarken !== constants.HANDOFF_NEW_COUNT) {
    fail(
      `M7-darken-children-motion-on is ${motionDarken}, not HANDOFF_NEW_COUNT (${constants.HANDOFF_NEW_COUNT}) — the hook's own invocation count is the assertion, never a ScrollTrigger motion-on-vs-reduce delta (every trigger-creating site is reduced-motion-guarded, so that delta equals the whole motion-on population)`,
    )
  }
  const reduceDarken = numericReading(readings, 'M7-darken-children-reduce')
  if (reduceDarken !== 0) {
    fail(
      `M7-darken-children-reduce is ${reduceDarken}, expected 0 — the hook's callback returns before the loop under reduce, so zero [data-handoff-darken] children exist`,
    )
  }
  const reduceSticky = numericReading(readings, 'M7-sticky-shells-reduce')
  if (reduceSticky !== 0) {
    fail(
      `M7-sticky-shells-reduce is ${reduceSticky}, expected 0 — the hook writes no sticky position under reduce (sectionHandoff.reducedMotion)`,
    )
  }
  if (constants.HANDOFF_HOOK_ROWS.length !== constants.HANDOFF_NEW_COUNT) {
    fail(
      `HANDOFF_HOOK_ROWS carries ${constants.HANDOFF_HOOK_ROWS.length} rows, not HANDOFF_NEW_COUNT (${constants.HANDOFF_NEW_COUNT})`,
    )
  }
  // The trigger readouts are recorded as ABSOLUTES and are never the assertion: their
  // motion-on↔reduce delta is the whole motion-on population, because every trigger-creating site in
  // the tree is reduced-motion-guarded.
  const triggersReduce = numericReading(readings, 'M7-triggers-reduce')
  const triggersMotionOn = numericReading(readings, 'M7-triggers-motion-on')
  if (triggersReduce !== 0) {
    fail(
      `M7-triggers-reduce is ${triggersReduce}, expected 0 — every trigger-creating site is reduced-motion-guarded, so the reduce pass creates no trigger`,
    )
  }
  if (triggersMotionOn <= triggersReduce) {
    fail(
      `M7-triggers-motion-on is ${triggersMotionOn} against ${triggersReduce} under reduce — the absolute figures are recorded beside the hook's own count, not as the assertion`,
    )
  }

  const mobileCursorSlots = numericReading(readings, 'M7-cursor-slots-mobile')
  if (mobileCursorSlots !== 0) {
    fail(
      `M7-cursor-slots-mobile is ${mobileCursorSlots}, expected 0 — the cursor never mounts when POINTER_QUERY does not match (cursorSystem.mobile)`,
    )
  }
  if (reading(readings, 'M7-hover-row-changed-mobile') !== 'false') {
    fail(
      `M7-hover-row-changed-mobile is ${JSON.stringify(reading(readings, 'M7-hover-row-changed-mobile'))}, expected false — a coarse pointer has no hover state to read (microInteractions.mobile)`,
    )
  }
  if (reading(readings, 'M7-outgoing-filter-mobile') !== 'none') {
    fail(
      `M7-outgoing-filter-mobile is ${JSON.stringify(reading(readings, 'M7-outgoing-filter-mobile'))}, expected none — the blur is dropped on the mobile axis (sectionHandoff.mobile: drop blur, darken overlay only)`,
    )
  }
  if (numericReading(readings, 'M7-scrim-opacity-mobile') <= 0) {
    fail(
      `M7-scrim-opacity-mobile is ${reading(readings, 'M7-scrim-opacity-mobile')}, expected above zero — the darken overlay is the half of sectionHandoff.mobile that survives`,
    )
  }
  if (numericReading(readings, 'M7-highlight-tiles-tapped-mobile') <= 0) {
    fail(
      `M7-highlight-tiles-tapped-mobile is ${reading(readings, 'M7-highlight-tiles-tapped-mobile')}, expected above zero — the highlight is tap-driven, not hover-driven (dragSystem.mobile)`,
    )
  }
  if (numericReading(readings, 'M7-engine-requests-mobile') !== 1) {
    fail(
      `M7-engine-requests-mobile is ${reading(readings, 'M7-engine-requests-mobile')}, expected 1 — at 390px a tile renders at 55.0px, clears the 44px touch floor, and the pile loads; the static-pile reading belongs to the sub-360px axis (dragSystem.fallback.mobile), and a 0 here would mean the render gate stopped honouring the rendered tile edge`,
    )
  }

  if (reading(readings, 'M7-lowEnd-forced') !== 'true') {
    fail(
      `${EVIDENCE_FILE} does not state that the lowEnd observation was forced rather than natural — the gate is a mount decision sampled from the shared ticker, and a slow machine cannot be waited for`,
    )
  }
  const lowEndCursorSlots = numericReading(readings, 'M7-cursor-slots-lowEnd-forced')
  if (lowEndCursorSlots !== 0) {
    fail(
      `M7-cursor-slots-lowEnd-forced is ${lowEndCursorSlots}, expected 0 — the low-end branch of the mount gate leaves the layer absent (cursorSystem.lowEnd)`,
    )
  }
  if (reading(readings, 'M7-outgoing-filter-lowEnd') !== 'none') {
    fail(
      `M7-outgoing-filter-lowEnd is ${JSON.stringify(reading(readings, 'M7-outgoing-filter-lowEnd'))}, expected none — the low-end handoff is translate and darken only (sectionHandoff.lowEnd)`,
    )
  }

  const noJsShells = numericReading(readings, 'M7-shells-nojs')
  if (noJsShells !== 7) {
    fail(`M7-shells-nojs is ${noJsShells}, expected 7 — the seven shells are the document under no-JS`)
  }
  const noJsStacked = numericReading(readings, 'M7-shells-stacked-statically-nojs')
  if (noJsStacked !== noJsShells) {
    fail(
      `M7-shells-stacked-statically-nojs is ${noJsStacked} of ${noJsShells} — every shell stacks statically with no script (sectionHandoff.noJs: static stack)`,
    )
  }
  if (!isIdentityTransform(reading(readings, 'M7-rail-fill-transform-nojs'))) {
    fail(
      `M7-rail-fill-transform-nojs is ${JSON.stringify(reading(readings, 'M7-rail-fill-transform-nojs'))}, expected the identity (scaleY(1)) — the server renders the rail fully filled`,
    )
  }
  const noJsClip = reading(readings, 'M7-slot-clip-path-nojs')
  if (noJsClip !== 'none' && noJsClip !== 'inset(0%)' && noJsClip !== 'inset(0px)') {
    fail(
      `M7-slot-clip-path-nojs is ${JSON.stringify(noJsClip)}, expected the identity clip path — the images are unmasked with no script`,
    )
  }
  if (reading(readings, 'M7-doc-cursor-nojs') !== 'auto') {
    fail(
      `M7-doc-cursor-nojs is ${JSON.stringify(reading(readings, 'M7-doc-cursor-nojs'))}, expected auto — the native cursor is the only pointer affordance when the layer cannot mount (cursorSystem.noJs: native cursor)`,
    )
  }
  if (numericReading(readings, 'M7-darken-children-nojs') !== 0) {
    fail(
      `M7-darken-children-nojs is ${reading(readings, 'M7-darken-children-nojs')}, expected 0 — the darken scrims are created by the hook, which never runs without a script`,
    )
  }

  // ── 5. No display component imports the declaration ────────────────────────────────────────
  const importedBy: string[] = []
  let componentsWalked = 0
  for (const file of componentFiles(SRC_DIR)) {
    componentsWalked += 1
    if (read(file).includes('@/lib/motion/fallback-matrix')) importedBy.push(file)
  }
  if (importedBy.length > 0) {
    fail(
      `${importedBy.join(', ')} import(s) @/lib/motion/fallback-matrix — the declaration is a probe-and-audit surface and reaches no layout (UI-Consideration row 32)`,
    )
  }

  // ── 6. The runner check (append, never replace) ────────────────────────────────────────────
  const runnerEntries = count(read(RUNNER_FILE), 'phase-08-fallback.ts')
  if (runnerEntries !== 1) {
    fail(
      `${RUNNER_FILE} carries ${runnerEntries} phase-08-fallback.ts entr(ies), expected exactly 1 — entries are appended, never replaced`,
    )
  }

  console.log(
    `phase-08-fallback systems ${SYSTEMS.length} axes ${AXES.length} cells ${cells.length} ledgerRows ${ledger.length} audit ${JSON.stringify(audit)} reduce {cursorSlots:${reduceCursorSlots},docCursor:${reduceDocCursor},inlineOpacityZero:${reduceInlineOpacity},scopedInline:${reduceScopedInline},inlineZIndex:${reduceInlineZIndex},rail:${JSON.stringify(reduceRail)},clip:${JSON.stringify(reduceClip)},slotTransform:${JSON.stringify(reduceSlotTransform)},darken:${reduceDarken},sticky:${reduceSticky}} motionOn {darken:${motionDarken},triggers:${triggersMotionOn}} reduceTriggers ${triggersReduce} mobile {cursorSlots:${mobileCursorSlots}} lowEnd {forced:true,cursorSlots:${lowEndCursorSlots}} noJs {shells:${noJsShells},stacked:${noJsStacked},docCursor:${JSON.stringify(reading(readings, 'M7-doc-cursor-nojs'))},darken:${reading(readings, 'M7-darken-children-nojs')}} componentsWalked ${componentsWalked} runnerEntries ${runnerEntries} hookRows ${constants.HANDOFF_HOOK_ROWS.length} newCount ${constants.HANDOFF_NEW_COUNT}`,
  )
}
