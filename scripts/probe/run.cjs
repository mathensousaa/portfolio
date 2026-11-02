/**
 * The committed probe runner (WR-03).
 *
 * Phase 2's durable evidence lives in `scripts/probe/phase-02-*.ts`. They are compiled to CommonJS
 * by `tsc -p tsconfig.probe.json` and executed by Node, directly against the real data layer — no
 * browser and no Next.js server, because the temporary scratch route that used to carry that
 * evidence was deleted (D-18).
 *
 * Two facts make a runner necessary rather than a convention:
 *
 *   1. `tsc` has no output-side `paths` support, so the compiled program still requires `@/...`
 *      specifiers. CommonJS has no notion of that alias, so the child process installs a
 *      `Module._resolveFilename` hook mapping `@/x` to `<out>/src/x`.
 *   2. `--conditions=react-server` is a *startup* flag — under it the `server-only` marker loads
 *      and every `react-dom/server` subpath throws, and without it the reverse holds — so each
 *      probe needs its own process.
 *
 * Before this file existed, both mechanisms were reconstructed by hand inside every plan's
 * `<verify>` block as an inline `node -e` string. That worked, but it meant the phase's evidence
 * could not be re-run from a clean clone (WR-03). Run it with `npm run probe`.
 *
 * The probe list below encodes the phase's measured split: every probe except the rendered-boundary
 * one runs under `--conditions=react-server`, and the failure probe supplies the switch and a dead
 * base URL as environment. Do not merge the boundary and failure probes into one file — each
 * process may only carry one of the two resolution modes.
 */
'use strict'

const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const Module = require('node:module')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..', '..')
const OUT_DIR = path.join(ROOT, '.next', 'gsd-probe')
const PROBE_SRC = path.join(OUT_DIR, 'src')
const PROBE_DIR = path.join(OUT_DIR, 'scripts', 'probe')
const TSC = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')

/** Sentinel argv marker: present only in the child that actually loads one probe. */
const CHILD_FLAG = '--run-probe'

/** A port nothing listens on — the connection-refused half of criterion 2. */
const DEAD_API_URL = 'http://127.0.0.1:9'

/**
 * `conditions` are passed to the child as `--conditions=` flags; `env` is merged over the parent
 * environment. Order is the phase's own narrative order, not alphabetical.
 */
const PROBES = [
  { file: 'phase-02-tracer.ts', label: 'tracer', conditions: ['react-server'] },
  { file: 'phase-02-career.ts', label: 'career', conditions: ['react-server'] },
  { file: 'phase-02-presentation.ts', label: 'presentation', conditions: ['react-server'] },
  { file: 'phase-02-content.ts', label: 'content', conditions: ['react-server'] },
  { file: 'phase-02-criteria.ts', label: 'criteria', conditions: ['react-server'] },
  {
    file: 'phase-02-failure.ts',
    label: 'failure',
    conditions: ['react-server'],
    env: { NEXT_PUBLIC_USE_MOCK: 'false', NEXT_PUBLIC_API_URL: DEAD_API_URL },
  },
  { file: 'phase-02-boundary.ts', label: 'boundary', conditions: [] },
  // v1.2 Phase 1's boot probe: the every-load gate, the deleted session hooks, and the readiness
  // hold's three measured members, its ceiling and the paused timeline it releases. It reads files
  // as text, so the `react-server` condition is inert — recorded for consistency with the suite.
  { file: 'phase-01-boot.ts', label: 'boot', conditions: ['react-server'] },
  // Phase 3 probes read files as text and never load the motion layer, so no module they resolve
  // differs between the two resolution modes: the condition is inert here. It is recorded as
  // `react-server` for consistency with the majority of the suite (Phase 2 precedent).
  { file: 'phase-03-raf.ts', label: 'raf', conditions: ['react-server'] },
  { file: 'phase-03-budget.ts', label: 'budget', conditions: ['react-server'] },
  { file: 'phase-03-props.ts', label: 'props', conditions: ['react-server'] },
  { file: 'phase-03-primitives.ts', label: 'primitives', conditions: ['react-server'] },
  { file: 'phase-03-fallback.ts', label: 'fallback', conditions: ['react-server'] },
  { file: 'phase-03-debug.ts', label: 'debug', conditions: ['react-server'] },
  // Phase 4 probes read files as text and never load the motion layer, so the `react-server`
  // condition is inert here — recorded for consistency with the majority of the suite.
  { file: 'phase-04-data.ts', label: 'data', conditions: ['react-server'] },
  { file: 'phase-04-hero.ts', label: 'hero', conditions: ['react-server'] },
  { file: 'phase-04-entrance.ts', label: 'entrance', conditions: ['react-server'] },
  { file: 'phase-04-about.ts', label: 'about', conditions: ['react-server'] },
  // Phase 5 probes read files as text and never load a React leaf, so the `react-server`
  // condition is inert here — recorded for consistency with the majority of the suite. The pile
  // probe additionally requires `src/components/skills/skills-constants.ts` in process, which is
  // directive-free and runtime-import-light, and is therefore in `tsconfig.probe.json`'s `include`.
  { file: 'phase-05-pile.ts', label: 'pile', conditions: ['react-server'] },
  { file: 'phase-05-a11y.ts', label: 'a11y', conditions: ['react-server'] },
  // The fallback probe re-asserts the row `phase-03-fallback` already compares full-text — but for
  // the pile's own axes (SKILLS-04/SKILLS-06): the engine is never loaded, the registry reads 0, the
  // impulse's guard order and the tree-wide frame-source bans. Appended, never replacing an entry.
  { file: 'phase-05-fallback.ts', label: 'pile-fallback', conditions: ['react-server'] },
  // Phase 6's shell shapes: the three moved headings with their shipped ids, the retired eyebrow
  // node's absence, the zero separator and zero eyebrow-copy counts, the page's identity invariants
  // and the pre-contract typography bans. It reads files as text and loads no module, so the
  // `react-server` condition is inert here.
  { file: 'phase-06-a11y.ts', label: 'a11y', conditions: ['react-server'] },
  // Phase 6's projects stack: the geometry against the spec read at run time, the closed 4-key
  // variant map, the `next/image` double guard's order, the trigger budget and the scoped token
  // rules. It additionally requires `src/components/projects/projects-constants.ts` in process,
  // which is directive-free and runtime-import-free, and is therefore in `tsconfig.probe.json`'s
  // `include`. The `react-server` condition is inert here (no module it resolves differs).
  { file: 'phase-06-projects.ts', label: 'projects', conditions: ['react-server'] },
  // Phase 6's cream timeline: the rail geometry against the spec read at run time, the fill's
  // `scaleY` mechanism and the absence of any `height` write, the closed 2-key node set against the
  // contract union, the two node-state facts staying distinct, the exactly-three tertiary
  // accounting and the colour-token rule. It additionally requires
  // `src/components/experience/experience-constants.ts` in process, which is directive-free and
  // runtime-import-free, and is therefore in `tsconfig.probe.json`'s `include`. The `react-server`
  // condition is inert here (no module it resolves differs).
  { file: 'phase-06-timeline.ts', label: 'timeline', conditions: ['react-server'] },
  // Phase 6's conversion surface: the email built from the payload with no placeholder surviving,
  // the data-driven actions row with its tabnabbing pair, the hook's unchanged failure path, the
  // back-to-top's three fallback properties, the `--ease-ui` mirror's equality and the zero
  // `bg-tertiary` accounting. It additionally requires both section-local constants modules in
  // process, which are directive-free and runtime-import-free, and are therefore in
  // `tsconfig.probe.json`'s `include`. The `react-server` condition is inert here (no module it
  // resolves differs). Appended, never replacing an entry.
  { file: 'phase-06-contact.ts', label: 'contact', conditions: ['react-server'] },
  // Phase 7's header surface: the six `data-nav-item` carriers asserted **per file** — the clause no
  // existing probe carries, and the one `WINDOWS.md` entry 14's defect class needs — plus the
  // `z-70`-only chrome layer, `NAV_ITEM_WIDTHS` against the spec read at run time, the re-exported
  // anchor constants with their registry-key ease, the anchor handler's guard order and its
  // timer-driven focus, the five `tabindex` focus targets and the `anchors` object form. It
  // additionally requires `src/components/sections/header-constants.ts` in process, which is
  // directive-free and runtime-import-free, and is therefore in `tsconfig.probe.json`'s `include`.
  { file: 'phase-07-header.ts', label: 'header', conditions: ['react-server'] },
  // Phase 7's dock: the morph as a CSS transition on one node, the `--dock-morph-ease` mirror's
  // equality with `EASES.entrance.css`, the closed 3-key `DOCK_THEMES` against **both** spec rows,
  // the six-entry `DOCK_SECTIONS` with its single null index, the `DOCK_THEME_TWEEN` spread that
  // keeps the props probe's positive allowlist green on correct code, the detector's verbatim
  // contract, the label's own separator and the tree-wide bans. It additionally requires both
  // section-local constants modules in process, which are directive-free and runtime-import-free,
  // and are therefore in `tsconfig.probe.json`'s `include`. Appended, never replacing an entry.
  { file: 'phase-07-dock.ts', label: 'dock', conditions: ['react-server'] },
  // Phase 7's copy surface: the recursive key-set/type walk over both message trees, the exhaustive
  // positive coverage list, the excluded Phase 8 / v2 / data-layer keys' absence, the metadata copy,
  // the toggle's labelled-group shape and conditional divider, the error boundary's three-literal
  // residual with `phase-02-boundary.ts` unamended, and the routing default. It reads files as text
  // and requires no module in process, so the `react-server` condition is inert here. Appended,
  // never replacing an entry.
  { file: 'phase-07-i18n.ts', label: 'i18n', conditions: ['react-server'] },
  // Phase 7's metadata surface: the `meta.*` equalities, the Satori mirror against `src/globals.css`,
  // the six facts per locale, the four `layout.tsx` pins, the OG route's shape and the inherited
  // `remotePatterns` ban. It additionally requires `src/lib/seo/metadata.ts` in process, which is
  // directive-free and runtime-import-light, and is therefore in `tsconfig.probe.json`'s `include`.
  // The `react-server` condition is inert here (no module it resolves differs). Appended, never
  // replacing an entry.
  { file: 'phase-07-metadata.ts', label: 'metadata', conditions: ['react-server'] },
  // Phase 8's custom cursor: the closed 7-state machine, the dot's and ring's geometry captured out
  // of the spec's `elements[]` strings, the low-end gate captured out of
  // `fallbackMatrix.cursorSystem.lowEnd`, the moved glow and pointer gate, the three `cursor.*`
  // labels in both message files, the declared-but-unapplied tracking, both inversion paths, the
  // delegated pair with its one shared ticker, the hoist-and-spread rule, the single `z-80` owner,
  // the retirement the move left in `hero-constants.ts` and the A1–A6 amendment of
  // `phase-04-hero.ts`. It additionally requires `src/components/cursor/cursor-constants.ts` in
  // process, which is directive-free and runtime-import-free, and is therefore in
  // `tsconfig.probe.json`'s `include`. Appended, never replacing an entry.
  { file: 'phase-08-cursor.ts', label: 'cursor', conditions: ['react-server'] },
  // Phase 8's handoff constants surface: the six per-transition rows deep-equal to the spec's
  // `sectionHandoff.transitions[]` with the two recorded clamps declared as constants, the
  // `HANDOFF_SHELL_IDS` / `HANDOFF_FOOTER_SHELL_INDEX` bridge proven against `section.tsx`'s own
  // `anchor:` literals and its `data-index={index}` emitter, the five-row `HANDOFF_HOOK_ROWS` the
  // hook builds (row 1 excluded), the shared mechanics, the one clip-path unmask, the `top top` /
  // `+=100%` trigger and the runtime-import-free module. It additionally requires
  // `src/components/sections/handoff-constants.ts` in process, which is directive-free and
  // runtime-import-free, and is therefore in `tsconfig.probe.json`'s `include`. Appended, never
  // replacing an entry.
  { file: 'phase-08-handoff.ts', label: 'handoff', conditions: ['react-server'] },
  // Phase 8's owed micro-interaction sweep: the 16-id closed set equal to the spec's
  // `microInteractions[].id` and the 11-shipped / 4-owed / 1-out-of-scope ledger, each owed row's
  // constants against its own spec row (captured out of the spec's strings at run time), the
  // preserved `backgroundSize` absence, the three-way `--link-underline-ease` mirror equality, the
  // four enumerated `data-link-underline` carriers by file, the unmask's zero new triggers, the
  // highlight's single write site with no count branch, and the persistent inner marker. It
  // additionally requires `projects-constants.ts` and `skills-constants.ts` in process, both
  // directive-free and runtime-import-free and therefore in `tsconfig.probe.json`'s `include`.
  // Appended, never replacing an entry.
  { file: 'phase-08-micro.ts', label: 'micro', conditions: ['react-server'] },
  // Phase 8's accessibility floor and the 320px source twin: the five named cursor layer kinds
  // `aria-hidden` with zero tab stops in `src/components/cursor/**`, the nine decorative layer kinds
  // asserted by file, every full-viewport scrim's `pointer-events: none`, the belt's exactly-one head
  // with the phase's overrides inside it, `overflow-x: visible` with no `overflow-x: hidden`, the
  // page-surface tuple held at 0/0/0/0, and the `?debug=1` overlay's three readouts held at three.
  // It reads files as text and requires `handoff-constants.ts` in process for `HANDOFF_DARKEN_CLASS`,
  // which is directive-free and runtime-import-free and therefore in `tsconfig.probe.json`'s
  // `include`. Appended, never replacing an entry.
  { file: 'phase-08-a11y.ts', label: 'a11y', conditions: ['react-server'] },
  // Phase 8's performance bar: it parses the numbers R1-R7 out of 08-RENDERED-EVIDENCE.md and
  // asserts them, so a recorded value that fails its threshold reds the suite. It requires
  // `FPS_FLOOR` from skills-constants (its FIRST code consumer, closing WINDOWS.md entry 18) and the
  // frame floors plus the hook's row set from handoff-constants, both directive-free and
  // runtime-import-free and therefore in `tsconfig.probe.json`'s `include`. Appended, never
  // replacing an entry.
  { file: 'phase-08-perf.ts', label: 'perf', conditions: ['react-server'] },
  // Phase 8's 32-cell fallback ledger: it parses the 32 named observations out of
  // 08-RENDERED-EVIDENCE.md — one per (system, axis) pair, each with the spec's cell text verbatim
  // and a non-empty observed behaviour — and asserts the four axes' recorded reads, so a missing or
  // misquoted cell fails BY NAME. It edits no cell: `src/lib/motion/fallback-matrix.ts` stays
  // byte-untouched and the Phase-3 probe's full-text comparison stays green and unamended (D-15).
  // The label is `fallback-ledger`, not `fallback`: the Phase-3 fallback entry already owns the bare
  // `fallback` label and `phase-05-pile.ts`'s clause 14 pins that label to exactly one occurrence, so
  // a second bare `fallback` would make a failure print an ambiguous name — the very thing that pin
  // exists to prevent (the `pile-fallback` precedent). It requires `handoff-constants.ts` in process
  // for HANDOFF_NEW_COUNT and HANDOFF_HOOK_ROWS, which is directive-free and runtime-import-free and
  // therefore in `tsconfig.probe.json`'s `include`. Appended, never replacing an entry.
  { file: 'phase-08-fallback.ts', label: 'fallback-ledger', conditions: ['react-server'] },
  // Phase 1's experience data contract: the six companies and seven roles, every retired company
  // field absent, each role's recorded employment type, the six local logo paths resolved on disk,
  // the derived span and inclusive duration with their localized strings, the spec parity by shape
  // **and** by bilingual value, the UTC-anchored month construction, the one `await getResume()`
  // and the `ExperienceRoles` non-empty-tuple gate. It requires `@/lib/api/accessors` and
  // `@/lib/experience/dates` in process, both of which load under `react-server`. Appended, never
  // replacing an entry.
  { file: 'phase-01-experience.ts', label: 'experience', conditions: ['react-server'] },
  // Phase 3's horizontal track: the seven-role order compared field by field, the two ABDOU rows'
  // adjacency and shared mark, the one date grammar in both locales (pattern built from the message
  // tree's own `presentLabel`), the derived durations, the six local logos and the one-scrubbed-
  // trigger budget. It requires `@/lib/api/accessors`, `@/lib/experience/dates` and
  // `@/lib/experience/roles` in process, all of which load under `react-server`. The label is
  // `experience-03`, not the bare `experience`: `phase-01-experience.ts` owns that label and a
  // second bare one would make a failure print an ambiguous name (the `pile-fallback` precedent).
  // Appended, never replacing an entry.
  { file: 'phase-03-experience.ts', label: 'experience-03', conditions: ['react-server'] },
  // Phase 4's glass dock: the one glass recipe declared once with the spec's literal numbers and
  // read by the pill through `--glass-filter`/`--glass-edge`/`--glass-lift` with no `border`
  // property, the three `[data-dock-theme='…']` surface pairs against the spec's variant rows, the
  // six glyph names and anchors in document order with their two label sources, one capsule whose
  // four edges come from the active anchor's measured box, one tooltip below the pill, one divider
  // and the CV behind it, and the absence of the retired progress surface and of `--p` itself. It
  // reads files as text and requires only `dock-constants.ts` in process, which is directive-free
  // and runtime-import-free and therefore in `tsconfig.probe.json`'s `include`. Appended, never
  // replacing an entry.
  { file: 'phase-04-glass.ts', label: 'glass', conditions: ['react-server'] },
  // v1.2 Phase 2's section chrome: the whole-tree absence of `EYEBROW_SEPARATOR` and of
  // `t('eyebrow')` under `src/`, the five headed section components' one `<h2>` with the id the nav
  // derives from `ANCHOR_HEADING_SUFFIX`, the five mounts in `page.tsx`, the spec's surviving
  // `sections[].index` column with no `eyebrow` property and no `eyebrow.reveal` row, the two
  // message trees' zero `*.eyebrow` paths, and the Projects heading pair with its render order in
  // both locales. It reads files as text and requires no module in process, so the `react-server`
  // condition is inert here. Appended, never replacing an entry.
  { file: 'phase-02-chrome.ts', label: 'chrome', conditions: ['react-server'] },
  // v1.2 Phase 3's width interpolation: the expanded end declared as the content keyword
  // `max-content` (never `auto`, whose resolved size comes back from the element's own animating box),
  // `interpolate-size: allow-keywords` declared once and on the pill, the width still animated by the
  // base rule's own transition, the docked and `<768px` overrides still winning by source order, and
  // `fitPill`'s two-branch write contract with no new frame source under `src/`. It reads files as
  // text and loads no module, so the `react-server` condition is inert here. Appended, never
  // replacing an entry — the per-frame proof lives in `scripts/probe/render-reads-nav.cjs`.
  { file: 'phase-nav-morph.ts', label: 'nav-morph', conditions: ['react-server'] },
  // v1.2 Phase 4's one pointer light: the pair's single source (the spec's leading dark run and the
  // one `data-light-pair` container in `page.tsx`), the gate's ancestry on that container, the one
  // tracked wash and the one mount, the closed `pointermove` owner set, the untouched title mask, the
  // disabled-guard's order, the spec's recorded extent and the append discipline. It reads files as
  // text and requires `cursor-constants.ts` in process (already in `tsconfig.probe.json`'s include
  // for the cursor probe), so the `react-server` condition is inert here. Appended, never replacing
  // an entry — the per-step proof lives in `scripts/probe/render-reads-light.cjs`.
  { file: 'phase-04-light.ts', label: 'light', conditions: ['react-server'] },
  // v1.2 Phase 5's folder card: the spec's `components.projectCard.tab` against the stylesheet, the
  // mobile offsets' step equalling one tab height (which is the arithmetic behind "no tab is covered
  // by the folder in front"), the desktop offsets and container height held still, the stack's
  // mechanism still on the card root, the body owning the fill, the label inside the tab, the
  // one-arrow/no-focusable floor, the reset verbatim and the CSS-only leaf. It additionally requires
  // `projects-constants.ts` in process (already in `tsconfig.probe.json`'s include for the projects
  // probe), so the `react-server` condition is inert here. Appended, never replacing an entry — the
  // browser half lives in `scripts/probe/render-reads-folder.cjs`.
  { file: 'phase-folder.ts', label: 'folder', conditions: ['react-server'] },
]

/**
 * Resolves `@/x` to the compiled output, not to `src/`: the TypeScript sources are not loadable by
 * Node, and the whole point of `tsconfig.probe.json` is to emit a CommonJS program under `.next`.
 */
function installAliasHook() {
  const original = Module._resolveFilename

  Module._resolveFilename = function (request, ...rest) {
    const specifier =
      typeof request === 'string' && request.startsWith('@/')
        ? path.join(PROBE_SRC, request.slice(2))
        : request

    return original.call(this, specifier, ...rest)
  }
}

/** Compiles the probe program. Returns true when `tsc` exited 0. */
function compile() {
  if (!fs.existsSync(TSC)) {
    console.error(`✗ typescript not installed — expected ${TSC}`)
    return false
  }

  const result = spawnSync(process.execPath, [TSC, '-p', 'tsconfig.probe.json'], {
    cwd: ROOT,
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    console.error('✗ probe compile failed — fix the type errors above first')
    return false
  }

  return true
}

function main() {
  if (!compile()) {
    process.exit(1)
  }

  const failed = []

  for (const probe of PROBES) {
    const target = path.join(PROBE_DIR, probe.file.replace(/\.ts$/, '.js'))

    if (!fs.existsSync(target)) {
      console.error(`✗ ${probe.label}: not compiled — expected ${target}`)
      failed.push(probe.label)
      continue
    }

    const result = spawnSync(
      process.execPath,
      [...probe.conditions.map((c) => `--conditions=${c}`), __filename, CHILD_FLAG, target, probe.label],
      { cwd: ROOT, env: { ...process.env, ...(probe.env || {}) }, stdio: 'inherit' },
    )

    if (result.status !== 0) {
      failed.push(probe.label)
    }
  }

  if (failed.length > 0) {
    console.error(`✗ ${failed.length}/${PROBES.length} probe(s) failed: ${failed.join(', ')}`)
    process.exit(1)
  }

  console.log(`✓ all ${PROBES.length} probes passed`)
}

if (process.argv[2] === CHILD_FLAG) {
  const target = process.argv[3]
  const label = process.argv[4] || 'probe'

  installAliasHook()

  Promise.resolve()
    .then(() => require(target).run())
    .then(() => console.log(`${label}-ok`))
    .catch((error) => {
      console.error(`${label.toUpperCase()}-FAIL`, error && error.message)
      process.exitCode = 1
    })
} else {
  main()
}
