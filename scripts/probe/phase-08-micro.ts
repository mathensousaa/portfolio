/**
 * The owed micro-interaction sweep's committed evidence — MOTION-05's audit half (C1 … C11).
 *
 * Ten clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The 16-id closed set and the ledger.** The probe's own declared `MICRO_IDS` list is
 *       asserted **equal as a set** to `interactionArchitecture.microInteractions[].id` read out of
 *       `docs/mockup-spec.json` at run time, and the per-row ledger is declared as exactly three
 *       counts: 11 `shipped` (assert-only), 4 `owed` (implemented by plan 08-03 —
 *       `link.underline.reveal`, `image.unmask`, `image.hover`, `skillPill.highlight`, with
 *       `tile.hover` counted inside the 11 as *shipped-lift, owed-label*) and 1 `out-of-scope`
 *       (`email.copy`, POLISH-04 — a v2 requirement, and `email.copy` has no implementation site).
 *       The same ledger is declared **row by row** as `MICRO_LEDGER` — 16 ordered `{ id, status }`
 *       entries — and the three derived counts are checked against those rows as well as against the
 *       two lists, so MOTION-05 closes as 15 built/asserted + 1 explicitly deferred.
 *    2. **Each owed row's constants equal its spec row's values**, each captured out of the spec's
 *       own strings at run time: `LINK_UNDERLINE`'s `thicknessPx` / `offsetPx` / `durationMs` from
 *       the `backgroundSize` / `offset` / `duration` fields, `IMAGE_UNMASK`'s two insets and its
 *       `1.15` / `0.9` / `1.2`, `IMAGE_HOVER`'s `1.04` / `0.6`, `TILE_HIGHLIGHT`'s `2` / `4` / `1.06` /
 *       `0.35` and `TILE_HOVER_LABEL_OPACITY` / `TILE_HOVER_DURATION_S`.
 *    3. **`backgroundSize` appears zero times** in every tween config and zero times anywhere under
 *       `src/` — the preserved grep-verified absence (conflict #1). `background-size` is the same
 *       absence on the stylesheet side.
 *    4. **The three-way ease equality.** `--link-underline-ease` in the stylesheet equals
 *       `EASES.entrance.css` **and** equals `--dock-morph-ease`, so neither dock-free mirror can
 *       drift (C7, conflict #7) — while `--ease-ui` still equals `EASES.ui.css`, so
 *       `phase-06-contact.ts`'s own mirror clause stays green unamended.
 *    5. **The four `data-link-underline` carriers, by file.** Each of the four carries the attribute
 *       exactly once and **no other** file under `src/` carries it — an enumerated target set, never
 *       an unspecified one (RESEARCH A6; the `WINDOWS.md` entry-14 defect class).
 *    6. **The unmask creates no trigger.** `ScrollTrigger.create(` over `src/components/projects/**`
 *       plus the projects section file is exactly 1 (C10, `phase-06-projects.ts:370-377`).
 *    7. **The highlight's write site is single.** `setAttribute(TILE_HIGHLIGHT_ATTR` appears in
 *       exactly one file, and that file's text carries no `length ===` / `count(` / body-removal
 *       token — the write visits all 27 tiles with no count branch (T-08-16).
 *    8. **The inner marker is persistent.** `IMAGE_UNMASK_TARGET_ATTR` appears in
 *       `project-image-slot.tsx` and its JSX carrier sits **outside** the `showPlaceholder` branch
 *       (conflict #24, RESEARCH Pitfall 10).
 *    9. **The runner check.** `count(read('scripts/probe/run.cjs'), 'phase-08-micro.ts') === 1` —
 *       appended, never replacing an entry.
 *   10. **The two section trigger budgets** are each exactly 1: the projects section's and the
 *       skills section's (the section file resolved under `src/components/sections/`, never a
 *       same-named path under `src/components/skills/`).
 *   11. **The magnet applied site-wide** (MOTION-05 row 3, D-07, C9/C11, conflict #10/#25):
 *       `MAGNET_TARGETS` is the closed four-name set the spec's `targets` array names, every name
 *       resolves to **exactly one** `data-magnet-target` carrier across `src/`, `data-cv-top` is an
 *       **opt-in prop** present in exactly the wrapper and the CV instance, the magnet's own shape is
 *       HELD (one `matchMedia(`, the paired listeners, the raw transform write, the registry-keyed
 *       release, no field visual), none of the four carriers adds a competing transition utility, and
 *       the button primitive is composed rather than forked (`cva(` exactly once, nothing added under
 *       `src/components/ui/`).
 *
 * Every expectation about the spec is read out of `docs/mockup-spec.json` at run time. It reads
 * every file as **text** with `node:fs` and never imports a React leaf under `src/` (Pitfall 10).
 * The modules it *requires* in process — `projects-constants.ts`, `skills-constants.ts` and
 * `header-constants.ts` — are directive-free and runtime-import-free, which is exactly why
 * `tsconfig.probe.json`'s `include` carries all three.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The stylesheet — the four CSS rows' home. */
const GLOBALS_FILE = 'src/globals.css'
/** The closed five-name ease registry, whose `css` members the mirrors are asserted against. */
const EASES_FILE = 'src/lib/motion/eases.ts'
/** The projects constants module — required in process. */
const PROJECTS_CONSTANTS_FILE = 'src/components/projects/projects-constants.ts'
/** The skills constants module — required in process. */
const SKILLS_CONSTANTS_FILE = 'src/components/skills/skills-constants.ts'
/** The image slot — the persistent marker and the unmask's two spread sources. */
const IMAGE_SLOT_FILE = 'src/components/projects/project-image-slot.tsx'
/** The projects stack — the section's one trigger and the timeline the unmask rides. */
const STACK_FILE = 'src/components/projects/project-stack.tsx'
/** The projects Server Component section. */
const PROJECTS_SECTION_FILE = 'src/components/sections/projects.tsx'
/** The skills Server Component section. */
const SKILLS_SECTION_FILE = 'src/components/sections/skills.tsx'
/** The skills client leaf — the highlight's single write site. */
const SKILLS_LEAF_FILE = 'src/components/skills/gravity-box.tsx'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The projects component directory the trigger budget walks. */
const PROJECTS_DIR = 'src/components/projects'
/** The whole tree the `backgroundSize` absence and the carrier set are asserted over. */
const SRC_DIR = 'src'

/** The magnet wrapper — the one component all four magnet targets are wrapped by (row 3). */
const MAGNET_FILE = 'src/components/magnetic-button.tsx'
/** The CV instance — the **one** site that opts into the `cvTop` prop (conflict #25). */
const CV_FILE = 'src/components/download-cv-button.tsx'
/** The header's section-local constants — required in process, like the two below (C9). */
const HEADER_CONSTANTS_FILE = 'src/components/sections/header-constants.ts'
/** The button primitive — the composed-not-forked positive control (C11). */
const BUTTON_PRIMITIVE_FILE = 'src/components/ui/button.tsx'
/** The primitives directory this phase must not have added a file to (C11). */
const UI_DIR = 'src/components/ui'

/**
 * The magnet's closed four-name target set, in the spec's own order.
 *
 * The same four names `header-constants.ts` exports as `MAGNET_TARGETS`; the probe asserts the two
 * agree rather than trusting either alone, and asserts each name resolves to one DOM carrier.
 */
const MAGNET_TARGET_NAMES: readonly string[] = [
  'cv-button',
  'contact-actions',
  'project-arrow',
  'back-to-top',
]

/** The four magnet carriers, by file — the CV instance first, then the three non-CV sites. */
const MAGNET_CARRIER_FILES: readonly string[] = [
  CV_FILE,
  'src/components/projects/card-arrow.tsx',
  'src/components/sections/contact.tsx',
  'src/components/sections/back-to-top.tsx',
]

/** The magnet's held shape — the identifiers Phase 7's pin reads and this plan must not lose. */
const MAGNET_HELD_SHAPE: readonly string[] = [
  'matchMedia(',
  'NAV_HOVER_QUERY',
  'usePrefersReducedMotion()',
  'style.transform',
  'MAGNET_STRENGTH',
  'MAGNET_MAX_SHIFT_PX',
  'EASES[MAGNET_RELEASE_EASE]',
]

/** The field visual's three tokens — `cvButton.magnet.fieldVisual` is a spec-board annotation. */
const MAGNET_FIELD_VISUAL: readonly string[] = ['border-dashed', 'rounded-full', '<svg']

/** A transition utility a magnet carrier must not carry: it would fight the wrapper's own. */
const COMPETING_TRANSITION = /transition-(all|transform|colors|opacity)/

/** The spec's 16 micro-interaction ids, in the spec's own order. */
const MICRO_IDS: readonly string[] = [
  'nav.item.hover',
  'nav.indicator.slide',
  'magnetic.button',
  'link.underline.reveal',
  'image.unmask',
  'image.hover',
  'card.hover',
  'pills.stagger',
  'skillPill.highlight',
  'tile.hover',
  'timeline.node.focus',
  'email.hover',
  'email.copy',
  'backToTop',
  'language.switch',
  'dock.theme.swap',
]

/** The four rows plan 08-03 implements. */
const OWED_IDS: readonly string[] = [
  'link.underline.reveal',
  'image.unmask',
  'image.hover',
  'skillPill.highlight',
]

/** The one row that is deliberately **not** built: POLISH-04, a v2 requirement. */
const OUT_OF_SCOPE_IDS: readonly string[] = ['email.copy']

/** The ledger's shipped count — the 16 minus the four owed rows minus the one out-of-scope row. */
const SHIPPED_COUNT = 11

/**
 * The 16-row ledger as declared data, in the spec's own order, each row paired with its status.
 *
 * MOTION-05 closes as **15 built or asserted + 1 explicitly deferred**, not as 16 built and not as an
 * omission: 11 rows shipped by an earlier phase and asserted here, 4 rows this phase implements, and
 * `email.copy` — POLISH-04, a **v2** requirement — deliberately not built. The same framing closes
 * the UI-SPEC's §UI Considerations ledger row 25. Declaring every row rather than deriving the
 * statuses from two lists means a future row cannot be silently added to either set.
 */
const MICRO_LEDGER: readonly { id: string; status: 'shipped' | 'owed' | 'out-of-scope' }[] = [
  { id: 'nav.item.hover', status: 'shipped' },
  { id: 'nav.indicator.slide', status: 'shipped' },
  { id: 'magnetic.button', status: 'shipped' },
  { id: 'link.underline.reveal', status: 'owed' },
  { id: 'image.unmask', status: 'owed' },
  { id: 'image.hover', status: 'owed' },
  { id: 'card.hover', status: 'shipped' },
  { id: 'pills.stagger', status: 'shipped' },
  { id: 'skillPill.highlight', status: 'owed' },
  { id: 'tile.hover', status: 'shipped' },
  { id: 'timeline.node.focus', status: 'shipped' },
  { id: 'email.hover', status: 'shipped' },
  { id: 'email.copy', status: 'out-of-scope' },
  { id: 'backToTop', status: 'shipped' },
  { id: 'language.switch', status: 'shipped' },
  { id: 'dock.theme.swap', status: 'shipped' },
]

/** The four enumerated `link.underline.reveal` carriers, by file. */
const UNDERLINE_CARRIERS: readonly string[] = [
  'src/components/sections/hero.tsx',
  'src/components/sections/contact.tsx',
  'src/components/sections/back-to-top.tsx',
  'src/components/projects/card-arrow.tsx',
]

/** The raw ease strings no module may name — every ease is a registry key. */
const RAW_EASE = /(?:power\d|expo\.|circ\.|back\.|elastic|bounce)/

/** One row of the spec's `interactionArchitecture.microInteractions`. */
type SpecMicroRow = {
  id?: string
  trigger?: string
  targets?: readonly string[]
  properties?: Record<string, string>
  timing?: { duration?: number | string; ease?: string }
  answer?: string
}

/** The slice of `docs/mockup-spec.json` this probe reads, as data. */
type SpecShape = {
  interactionArchitecture?: { microInteractions?: readonly SpecMicroRow[] }
  components?: {
    header?: { top?: { cvButton?: { magnet?: { maxShiftPx?: number } } } }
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

/**
 * Drops **whole** comment lines — a trimmed prefix of the two slash characters, of the block-comment
 * opener, of a leading asterisk, or of the block-comment closer.
 *
 * Whole-line only, so a JSDoc line naming a banned form cannot turn a negative clause red — which is
 * why every comment this phase adds is written on its own line, never as a trailing comment.
 */
function stripComments(text: string): string {
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim()
      return (
        trimmed.slice(0, 2) !== '//' &&
        trimmed.slice(0, 2) !== '/*' &&
        trimmed.charAt(0) !== '*' &&
        trimmed.slice(0, 2) !== '*/'
      )
    })
    .join('\n')
}

/**
 * Drops a CSS file's block comments whole.
 *
 * A CSS block comment's continuation lines carry no code, so the whole-line filter above would leave
 * them in the text — and a continuation line that *explains* the substituted property would then
 * count as a use of it. The regex form is what `phase-06-contact.ts`'s own `--ease-ui` clause uses.
 */
function stripBlockComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** The comment-free form of a source file, by kind. */
function codeOf(relativePath: string): string {
  const raw = read(relativePath)
  return relativePath.endsWith('.css') ? stripBlockComments(raw) : stripComments(raw)
}

/** Every `.ts`/`.tsx`/`.css` file under `src/`, with forward-slash paths, in a stable sorted order. */
function sourceFiles(): string[] {
  const out: string[] = []
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full.split(sep).join('/'))
    }
  }
  walk(SRC_DIR)
  return out.sort()
}

/** The value of a `--name: …;` declaration in a comment-free stylesheet. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** The registry's `css` member for one ease name, captured out of `eases.ts` at run time. */
function registryCss(easesSource: string, name: string): string {
  const match = new RegExp(`${name}:\\s*\\{[^}]*css:\\s*'([^']+)'`).exec(easesSource)
  if (!match) fail(`${EASES_FILE} declares no css member for the ${name} ease`)
  return match[1]
}

/** The first capture of a pattern, or a named failure. */
function capture(label: string, pattern: RegExp, text: string, group = 1): string {
  const match = pattern.exec(text)
  if (!match) fail(`${label}: the spec string does not match ${String(pattern)} — "${text}"`)
  return match[group]
}

/** A named deep-equality assertion for the small declared structures this probe compares. */
function assertDeepEqual(label: string, actual: unknown, expected: unknown): void {
  const measured = JSON.stringify(actual)
  const declared = JSON.stringify(expected)
  if (measured !== declared) fail(`${label}: expected ${declared}, measured ${measured}`)
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as SpecShape
  const rows = spec.interactionArchitecture?.microInteractions
  if (!rows) fail(`${SPEC_JSON} carries no interactionArchitecture.microInteractions array`)

  const projectsConstants =
    require('@/components/projects/projects-constants') as typeof import('@/components/projects/projects-constants')
  const skillsConstants =
    require('@/components/skills/skills-constants') as typeof import('@/components/skills/skills-constants')

  // ── 1. The 16-id closed set and the 11/4/1 ledger ─────────────────────────────────────────
  const specIds = rows.map((row) => row.id ?? '')
  const missing = MICRO_IDS.filter((id) => !specIds.includes(id))
  const extra = specIds.filter((id) => !MICRO_IDS.includes(id))
  if (missing.length > 0 || extra.length > 0) {
    fail(
      `the micro-interaction id set drifted — missing ${missing.join(', ')}; unexpected ${extra.join(', ')}`,
    )
  }

  for (const id of OWED_IDS) {
    if (!MICRO_IDS.includes(id)) fail(`the owed row "${id}" is not one of the spec's 16 ids`)
  }
  if (OUT_OF_SCOPE_IDS.length !== 1 || OUT_OF_SCOPE_IDS[0] !== 'email.copy') {
    fail(
      `the out-of-scope set is ${JSON.stringify(OUT_OF_SCOPE_IDS)} — exactly one row (email.copy) is deliberately not built`,
    )
  }
  const ledger = {
    shipped: MICRO_IDS.length - OWED_IDS.length - OUT_OF_SCOPE_IDS.length,
    owed: OWED_IDS.length,
    outOfScope: OUT_OF_SCOPE_IDS.length,
  }
  if (ledger.shipped !== SHIPPED_COUNT || ledger.owed !== 4 || ledger.outOfScope !== 1) {
    fail(
      `the ledger reads ${ledger.shipped} shipped / ${ledger.owed} owed / ${ledger.outOfScope} out-of-scope, expected ${SHIPPED_COUNT} / 4 / 1`,
    )
  }

  // The declared 16-row list, checked against the same three sets: its length, its id set, the four
  // owed ids, the single out-of-scope id and the shipped count. A row added to the spec without a
  // status here fails by name, and a status changed in one place but not the other fails too.
  if (MICRO_LEDGER.length !== 16) {
    fail(`the declared ledger carries ${MICRO_LEDGER.length} rows, expected 16`)
  }
  const declaredIds = [...MICRO_LEDGER.map((row) => row.id)].sort()
  const specIdSet = [...specIds].sort()
  if (JSON.stringify(declaredIds) !== JSON.stringify(specIdSet)) {
    fail(
      `the declared ledger's id set drifted — ${JSON.stringify(declaredIds)} vs the spec's ${JSON.stringify(specIdSet)}`,
    )
  }
  const declaredOwed = MICRO_LEDGER.filter((row) => row.status === 'owed').map((row) => row.id)
  if (JSON.stringify(declaredOwed) !== JSON.stringify([...OWED_IDS])) {
    fail(
      `the declared owed rows are ${JSON.stringify(declaredOwed)}, expected ${JSON.stringify([...OWED_IDS])}`,
    )
  }
  const declaredOutOfScope = MICRO_LEDGER.filter((row) => row.status === 'out-of-scope').map(
    (row) => row.id,
  )
  if (JSON.stringify(declaredOutOfScope) !== JSON.stringify([...OUT_OF_SCOPE_IDS])) {
    fail(
      `the declared out-of-scope rows are ${JSON.stringify(declaredOutOfScope)}, expected exactly ${JSON.stringify([...OUT_OF_SCOPE_IDS])}`,
    )
  }
  const declaredShipped = MICRO_LEDGER.filter((row) => row.status === 'shipped').length
  if (declaredShipped !== SHIPPED_COUNT) {
    fail(`the declared ledger reads ${declaredShipped} shipped row(s), expected ${SHIPPED_COUNT}`)
  }

  // `email.copy` has no implementation site: the row is a copy-to-clipboard toast, so a build of it
  // would reach a clipboard API and the row's own id. Neither exists anywhere under `src/`.
  const clipboardSites = sourceFiles().filter((file) => /clipboard/i.test(codeOf(file)))
  if (clipboardSites.length > 0) {
    fail(
      `email.copy is out of scope (POLISH-04) but ${clipboardSites.join(', ')} reaches a clipboard API`,
    )
  }
  const emailCopySites = sourceFiles().filter((file) => codeOf(file).indexOf('email.copy') !== -1)
  if (emailCopySites.length > 0) {
    fail(
      `email.copy is out of scope (POLISH-04) but ${emailCopySites.join(', ')} names the row's id`,
    )
  }

  const rowOf = (id: string): SpecMicroRow => {
    const row = rows.find((candidate) => candidate.id === id)
    if (!row) fail(`${SPEC_JSON} carries no microInteractions row with id "${id}"`)
    return row
  }
  const propertiesOf = (id: string): Record<string, string> => rowOf(id).properties ?? {}

  // ── 2. Each owed row's constants equal its spec row ──────────────────────────────────────
  const underlineRow = propertiesOf('link.underline.reveal')
  const underlineTiming = rowOf('link.underline.reveal').timing ?? {}
  const backgroundSize = underlineRow.backgroundSize ?? ''
  const thickness = capture(
    'link.underline.reveal.properties.backgroundSize',
    /0%\s*([\d.]+)px\s*->\s*100%\s*([\d.]+)px/,
    backgroundSize,
  )
  const thicknessTo = capture(
    'link.underline.reveal.properties.backgroundSize',
    /0%\s*([\d.]+)px\s*->\s*100%\s*([\d.]+)px/,
    backgroundSize,
    2,
  )
  if (Number(thickness) !== Number(thicknessTo)) {
    fail(`the spec's underline thickness is not symmetric: "${backgroundSize}"`)
  }
  if (projectsConstants.LINK_UNDERLINE.thicknessPx !== Number(thickness)) {
    fail(
      `LINK_UNDERLINE.thicknessPx is ${projectsConstants.LINK_UNDERLINE.thicknessPx}, not the spec's ${thickness}`,
    )
  }
  const offset = capture(
    'link.underline.reveal.properties.offset',
    /^([\d.]+)px$/,
    underlineRow.offset ?? '',
  )
  if (projectsConstants.LINK_UNDERLINE.offsetPx !== Number(offset)) {
    fail(
      `LINK_UNDERLINE.offsetPx is ${projectsConstants.LINK_UNDERLINE.offsetPx}, not the spec's ${offset}`,
    )
  }
  if (projectsConstants.LINK_UNDERLINE.durationMs !== Number(underlineTiming.duration) * 1000) {
    fail(
      `LINK_UNDERLINE.durationMs is ${projectsConstants.LINK_UNDERLINE.durationMs}, not the spec's ${underlineTiming.duration}s`,
    )
  }
  if (projectsConstants.LINK_UNDERLINE.ease !== underlineTiming.ease) {
    fail(
      `LINK_UNDERLINE.ease is "${projectsConstants.LINK_UNDERLINE.ease}", not the spec's "${underlineTiming.ease}"`,
    )
  }

  const unmaskRow = propertiesOf('image.unmask')
  const unmaskTiming = rowOf('image.unmask').timing ?? {}
  const wrapperSpec = unmaskRow.wrapper ?? ''
  const clipFrom = capture(
    'image.unmask.properties.wrapper',
    /inset\(([^)]*)\)\s*->\s*inset\(([^)]*)\)/,
    wrapperSpec,
  )
  const clipTo = capture(
    'image.unmask.properties.wrapper',
    /inset\(([^)]*)\)\s*->\s*inset\(([^)]*)\)/,
    wrapperSpec,
    2,
  )
  if (projectsConstants.IMAGE_UNMASK.clipFrom !== `inset(${clipFrom})`) {
    fail(
      `IMAGE_UNMASK.clipFrom is "${projectsConstants.IMAGE_UNMASK.clipFrom}", not the spec's "inset(${clipFrom})"`,
    )
  }
  if (projectsConstants.IMAGE_UNMASK.clipTo !== `inset(${clipTo})`) {
    fail(
      `IMAGE_UNMASK.clipTo is "${projectsConstants.IMAGE_UNMASK.clipTo}", not the spec's "inset(${clipTo})"`,
    )
  }
  const innerScaleFrom = capture(
    'image.unmask.properties.inner',
    /scale\s*([\d.]+)\s*->\s*([\d.]+)/,
    unmaskRow.inner ?? '',
  )
  const innerScaleTo = capture(
    'image.unmask.properties.inner',
    /scale\s*([\d.]+)\s*->\s*([\d.]+)/,
    unmaskRow.inner ?? '',
    2,
  )
  if (projectsConstants.IMAGE_UNMASK.innerScaleFrom !== Number(innerScaleFrom)) {
    fail(
      `IMAGE_UNMASK.innerScaleFrom is ${projectsConstants.IMAGE_UNMASK.innerScaleFrom}, not the spec's ${innerScaleFrom}`,
    )
  }
  if (projectsConstants.IMAGE_UNMASK.innerScaleTo !== Number(innerScaleTo)) {
    fail(
      `IMAGE_UNMASK.innerScaleTo is ${projectsConstants.IMAGE_UNMASK.innerScaleTo}, not the spec's ${innerScaleTo}`,
    )
  }
  const durations = capture(
    'image.unmask.timing.duration',
    /^\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/,
    String(unmaskTiming.duration ?? ''),
  )
  const durationsInner = capture(
    'image.unmask.timing.duration',
    /^\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/,
    String(unmaskTiming.duration ?? ''),
    2,
  )
  if (projectsConstants.IMAGE_UNMASK.wrapperS !== Number(durations)) {
    fail(
      `IMAGE_UNMASK.wrapperS is ${projectsConstants.IMAGE_UNMASK.wrapperS}, not the spec's ${durations}`,
    )
  }
  if (projectsConstants.IMAGE_UNMASK.innerS !== Number(durationsInner)) {
    fail(
      `IMAGE_UNMASK.innerS is ${projectsConstants.IMAGE_UNMASK.innerS}, not the spec's ${durationsInner}`,
    )
  }

  const hoverScale = capture(
    'image.hover.properties.inner',
    /scale\s*[\d.]+\s*->\s*([\d.]+)/,
    propertiesOf('image.hover').inner ?? '',
  )
  if (projectsConstants.IMAGE_HOVER.scaleTo !== Number(hoverScale)) {
    fail(
      `IMAGE_HOVER.scaleTo is ${projectsConstants.IMAGE_HOVER.scaleTo}, not the spec's ${hoverScale}`,
    )
  }
  const hoverTiming = rowOf('image.hover').timing ?? {}
  if (projectsConstants.IMAGE_HOVER.durationS !== Number(hoverTiming.duration)) {
    fail(
      `IMAGE_HOVER.durationS is ${projectsConstants.IMAGE_HOVER.durationS}, not the spec's ${hoverTiming.duration}`,
    )
  }

  const highlightRow = propertiesOf('skillPill.highlight')
  const matching = highlightRow['matching tiles'] ?? ''
  const ringPx = capture('skillPill.highlight.properties.matching tiles', /ring\s*([\d.]+)px/, matching)
  if (skillsConstants.TILE_HIGHLIGHT.ringPx !== Number(ringPx)) {
    fail(
      `TILE_HIGHLIGHT.ringPx is ${skillsConstants.TILE_HIGHLIGHT.ringPx}, not the spec's ${ringPx}`,
    )
  }
  const liftPx = capture(
    'skillPill.highlight.properties.matching tiles',
    /lift\s*([\d.]+)px/,
    matching,
  )
  if (Math.abs(skillsConstants.TILE_HIGHLIGHT.liftPx) !== Number(liftPx)) {
    fail(
      `TILE_HIGHLIGHT.liftPx is ${skillsConstants.TILE_HIGHLIGHT.liftPx}, not the spec's -${liftPx}`,
    )
  }
  const highlightScale = capture(
    'skillPill.highlight.properties.matching tiles',
    /scale\s*([\d.]+)/,
    matching,
  )
  if (skillsConstants.TILE_HIGHLIGHT.scaleTo !== Number(highlightScale)) {
    fail(
      `TILE_HIGHLIGHT.scaleTo is ${skillsConstants.TILE_HIGHLIGHT.scaleTo}, not the spec's ${highlightScale}`,
    )
  }
  const othersDim = capture(
    'skillPill.highlight.properties.others',
    /opacity\s*([\d.]+)/,
    highlightRow.others ?? '',
  )
  if (skillsConstants.TILE_HIGHLIGHT.dimOpacity !== Number(othersDim)) {
    fail(
      `TILE_HIGHLIGHT.dimOpacity is ${skillsConstants.TILE_HIGHLIGHT.dimOpacity}, not the spec's ${othersDim}`,
    )
  }
  const highlightTiming = rowOf('skillPill.highlight').timing ?? {}
  if (skillsConstants.TILE_HIGHLIGHT.durationS !== Number(highlightTiming.duration)) {
    fail(
      `TILE_HIGHLIGHT.durationS is ${skillsConstants.TILE_HIGHLIGHT.durationS}, not the spec's ${highlightTiming.duration}`,
    )
  }

  const tileHover = propertiesOf('tile.hover')
  const labelOpacity = capture(
    'tile.hover.properties.label opacity',
    /[\d.]+\s*->\s*([\d.]+)/,
    tileHover['label opacity'] ?? '',
  )
  if (skillsConstants.TILE_HOVER_LABEL_OPACITY !== Number(labelOpacity)) {
    fail(
      `TILE_HOVER_LABEL_OPACITY is ${skillsConstants.TILE_HOVER_LABEL_OPACITY}, not the spec's ${labelOpacity}`,
    )
  }
  const tileHoverTiming = rowOf('tile.hover').timing ?? {}
  if (skillsConstants.TILE_HOVER_DURATION_S !== Number(tileHoverTiming.duration)) {
    fail(
      `TILE_HOVER_DURATION_S is ${skillsConstants.TILE_HOVER_DURATION_S}, not the spec's ${tileHoverTiming.duration}`,
    )
  }

  // ── 3. `backgroundSize` appears nowhere ──────────────────────────────────────────────────
  for (const file of [PROJECTS_CONSTANTS_FILE, SKILLS_CONSTANTS_FILE]) {
    const code = codeOf(file)
    if (code.indexOf('backgroundSize') !== -1) {
      fail(`${file} names backgroundSize — the underline is a scaleX rule (conflict #1)`)
    }
  }
  const backgroundUsers = sourceFiles().filter((file) => {
    const code = codeOf(file)
    return code.indexOf('backgroundSize') !== -1 || code.indexOf('background-size') !== -1
  })
  if (backgroundUsers.length > 0) {
    fail(
      `backgroundSize appears in ${backgroundUsers.join(', ')} — the grep-verified absence is preserved (conflict #1)`,
    )
  }

  // ── 4. The three-way ease equality, and the untouched `--ease-ui` mirror ─────────────────
  const css = stripBlockComments(read(GLOBALS_FILE))
  const eases = stripComments(read(EASES_FILE))
  const entranceCss = registryCss(eases, 'entrance')
  const uiCss = registryCss(eases, 'ui')
  const underlineEase = cssValue(css, '--link-underline-ease')
  const dockEase = cssValue(css, '--dock-morph-ease')
  if (underlineEase !== entranceCss) {
    fail(
      `${GLOBALS_FILE}'s --link-underline-ease is "${underlineEase}", not EASES.entrance.css "${entranceCss}"`,
    )
  }
  if (underlineEase !== dockEase) {
    fail(
      `--link-underline-ease ("${underlineEase}") and --dock-morph-ease ("${dockEase}") have drifted apart — both mirror EASES.entrance.css (conflict #7)`,
    )
  }
  if (cssValue(css, '--ease-ui') !== uiCss) {
    fail(
      `${GLOBALS_FILE}'s --ease-ui is "${cssValue(css, '--ease-ui')}", not EASES.ui.css "${uiCss}" — the Phase 6 mirror has drifted`,
    )
  }

  // ── 5. The four `data-link-underline` carriers, by file ──────────────────────────────────
  for (const file of UNDERLINE_CARRIERS) {
    const code = codeOf(file)
    const occurrences = count(code, 'data-link-underline')
    if (occurrences !== 1) {
      fail(`${file} carries ${occurrences} data-link-underline attributes, expected exactly one`)
    }
  }
  const carriers = sourceFiles()
    .filter((file) => /\.(ts|tsx)$/.test(file) && codeOf(file).indexOf('data-link-underline') !== -1)
    .map((file) => file.split(sep).join('/'))
  for (const file of carriers) {
    if (!UNDERLINE_CARRIERS.includes(file)) {
      fail(`${file} carries data-link-underline but is not one of the four enumerated carriers`)
    }
  }
  if (carriers.length !== UNDERLINE_CARRIERS.length) {
    fail(
      `the enumerated underline carrier set is ${carriers.length} files, expected ${UNDERLINE_CARRIERS.length}`,
    )
  }

  // ── 6. The unmask creates no trigger ─────────────────────────────────────────────────────
  const projectsTriggers =
    sourceFiles()
      .filter((file) => file.startsWith(`${PROJECTS_DIR}/`))
      .reduce((total, file) => total + count(codeOf(file), 'ScrollTrigger.create('), 0) +
    count(codeOf(PROJECTS_SECTION_FILE), 'ScrollTrigger.create(')
  if (projectsTriggers !== 1) {
    fail(
      `the projects section carries ${projectsTriggers} ScrollTrigger.create( calls across ${PROJECTS_DIR}/ + ${PROJECTS_SECTION_FILE}, expected exactly 1 — image.unmask creates no trigger (C10)`,
    )
  }
  const stackCode = codeOf(STACK_FILE)
  if (count(stackCode, 'IMAGE_UNMASK_WRAPPER_FROM') !== 0) {
    fail(
      `${STACK_FILE} reaches the unmask's spread sources directly — the hoisted vars live in the image slot (D-04)`,
    )
  }

  // ── 7. The highlight's write site is single, and removes no body ─────────────────────────
  const writeSites = sourceFiles().filter(
    (file) => codeOf(file).indexOf('setAttribute(TILE_HIGHLIGHT_ATTR') !== -1,
  )
  if (writeSites.length !== 1 || writeSites[0] !== SKILLS_LEAF_FILE) {
    fail(
      `the highlight's write site is ${JSON.stringify(writeSites)}, expected exactly ["${SKILLS_LEAF_FILE}"] — one write site, not two`,
    )
  }
  const leafCode = codeOf(SKILLS_LEAF_FILE)
  for (const token of ['length ===', 'count(', 'removeBody', 'Body.', 'Composite.remove']) {
    if (count(leafCode, token) !== 0) {
      fail(
        `${SKILLS_LEAF_FILE} carries "${token}" — the highlight's write visits all 27 tiles with no count branch and removes no body (T-08-16)`,
      )
    }
  }
  if (count(leafCode, 'style.opacity') < 1) {
    fail(`${SKILLS_LEAF_FILE} lost the shipped raw opacity write — the dim is still the same write site`)
  }
  const attrReaders = sourceFiles().filter((file) => count(codeOf(file), 'TILE_HIGHLIGHT_ATTR') !== 0)
  for (const file of attrReaders) {
    if (file !== SKILLS_LEAF_FILE && file !== SKILLS_CONSTANTS_FILE) {
      fail(`${file} names TILE_HIGHLIGHT_ATTR — the attribute has one writer and one declaration`)
    }
  }

  // ── 8. The inner marker is persistent ────────────────────────────────────────────────────
  const slotCode = codeOf(IMAGE_SLOT_FILE)
  if (slotCode.indexOf('IMAGE_UNMASK_TARGET_ATTR') === -1) {
    fail(`${IMAGE_SLOT_FILE} does not carry IMAGE_UNMASK_TARGET_ATTR on its inner node`)
  }
  const placeholderAt = slotCode.indexOf('showPlaceholder ?')
  const markerAt = slotCode.lastIndexOf('IMAGE_UNMASK_TARGET_ATTR')
  if (placeholderAt === -1) fail(`${IMAGE_SLOT_FILE} carries no showPlaceholder branch`)
  if (markerAt > placeholderAt) {
    fail(
      `${IMAGE_SLOT_FILE} places the inner marker inside the showPlaceholder branch — it must survive a loaded image (conflict #24)`,
    )
  }
  for (const name of [
    'IMAGE_UNMASK_WRAPPER_FROM',
    'IMAGE_UNMASK_WRAPPER_TO',
    'IMAGE_UNMASK_INNER_FROM',
    'IMAGE_UNMASK_INNER_TO',
  ]) {
    if (slotCode.indexOf(name) === -1) {
      fail(`${IMAGE_SLOT_FILE} does not spread ${name} — every unmask var is hoisted and spread (D-04)`)
    }
  }
  for (const literal of ['clipPath:', 'scale:']) {
    if (count(slotCode, literal) !== 0) {
      fail(
        `${IMAGE_SLOT_FILE} carries a literal "${literal}" key inside a call — the tween keys are hoisted (D-04, T-08-18)`,
      )
    }
  }

  // ── 9. The runner entry is appended, never replacing one ─────────────────────────────────
  const runner = read(RUNNER_FILE)
  if (count(runner, 'phase-08-micro.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-08-micro.ts entry (append, never replace)`)
  }
  for (const earlier of ['phase-08-cursor.ts', 'phase-08-handoff.ts']) {
    if (count(runner, earlier) !== 1) {
      fail(`${RUNNER_FILE} lost its ${earlier} entry — entries are appended, never replaced`)
    }
  }

  // ── 10. The two section trigger budgets ──────────────────────────────────────────────────
  const skillsTriggers =
    count(codeOf(SKILLS_SECTION_FILE), 'ScrollTrigger.create(') +
    count(codeOf(SKILLS_LEAF_FILE), 'ScrollTrigger.create(')
  if (skillsTriggers !== 1) {
    fail(
      `the skills section carries ${skillsTriggers} ScrollTrigger.create( calls across ${SKILLS_SECTION_FILE} + ${SKILLS_LEAF_FILE}, expected exactly 1`,
    )
  }

  // ── 11. The magnet applied site-wide: the closed set, its carriers, the opt-in and the hold ──
  const headerConstants =
    require('@/components/sections/header-constants') as typeof import('@/components/sections/header-constants')
  assertDeepEqual(
    `${HEADER_CONSTANTS_FILE}'s MAGNET_TARGETS vs the declared closed four-name set`,
    [...headerConstants.MAGNET_TARGETS],
    [...MAGNET_TARGET_NAMES],
  )
  const magnetTargetRow = rowOf('magnetic.button')
  const specTargetCount = (magnetTargetRow.targets ?? []).length
  if (headerConstants.MAGNET_TARGETS.length !== specTargetCount) {
    fail(
      `MAGNET_TARGETS names ${headerConstants.MAGNET_TARGETS.length} target(s) against the spec's ${specTargetCount} — the set must be non-empty and track the spec exactly (C9, conflict #10)`,
    )
  }
  if (headerConstants.MAGNET_TARGET_ATTR !== 'data-magnet-target') {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_TARGET_ATTR is ${JSON.stringify(headerConstants.MAGNET_TARGET_ATTR)}, not the literal data-magnet-target the carriers use`,
    )
  }

  // Every closed-set name resolves to exactly one carrier in the tree, counted per name so a zero
  // and a duplicate fail by name rather than as a single tree-wide total (T-08-22).
  const carrierCounts: Record<string, number> = {}
  const carrierFiles: Record<string, string[]> = {}
  for (const name of MAGNET_TARGET_NAMES) {
    carrierCounts[name] = 0
    carrierFiles[name] = []
  }
  for (const file of sourceFiles()) {
    if (!/\.(ts|tsx)$/.test(file)) continue
    const code = codeOf(file)
    for (const name of MAGNET_TARGET_NAMES) {
      const occurrences = count(code, `${headerConstants.MAGNET_TARGET_ATTR}="${name}"`)
      if (occurrences > 0) {
        carrierCounts[name] += occurrences
        carrierFiles[name].push(file)
      }
    }
  }
  for (const name of MAGNET_TARGET_NAMES) {
    if (carrierCounts[name] !== 1) {
      fail(
        `data-magnet-target="${name}" resolves to ${carrierCounts[name]} carrier(s) in ${JSON.stringify(carrierFiles[name])} — every MAGNET_TARGETS name must resolve to exactly one (T-08-22)`,
      )
    }
  }

  // `data-cv-top` is an opt-in prop: the literal lives in exactly ONE file — the wrapper, inside its
  // conditional spread — and the CV instance passes the prop, never the attribute (conflict #25).
  // The attribute is therefore expressed once on the source side, and the rendered documents still
  // carry exactly one wrapper (`phase-07-header.ts`'s built-output clause).
  const cvTopSites = sourceFiles()
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .filter((file) => codeOf(file).indexOf('data-cv-top') !== -1)
  if (cvTopSites.length !== 1 || cvTopSites[0] !== MAGNET_FILE) {
    fail(
      `the data-cv-top literal lives in ${JSON.stringify(cvTopSites)}, expected exactly ["${MAGNET_FILE}"] — the attribute is an opt-in prop rendered by the wrapper alone, so the docked rule cannot reach the three non-CV targets (conflict #25)`,
    )
  }
  const magnetCode = codeOf(MAGNET_FILE)
  if (magnetCode.indexOf('cvTop') === -1) {
    fail(`${MAGNET_FILE} has no cvTop prop — data-cv-top must be opt-in, never hardcoded`)
  }
  if (count(magnetCode, 'data-cv-top') !== 1 || count(magnetCode, "'data-cv-top'") !== 1) {
    fail(
      `${MAGNET_FILE} carries ${count(magnetCode, 'data-cv-top')} data-cv-top occurrence(s) and ${count(magnetCode, "'data-cv-top'")} quoted one(s) — exactly one, inside the conditional spread`,
    )
  }
  const cvCode = codeOf(CV_FILE)
  if (count(cvCode, 'cvTop') !== 1) {
    fail(`${CV_FILE} does not pass the cvTop prop exactly once — the CV instance is the only opt-in site`)
  }
  if (count(cvCode, 'data-cv-top') !== 0) {
    fail(
      `${CV_FILE} carries the data-cv-top literal ${count(cvCode, 'data-cv-top')} time(s) as well as the cvTop prop — the attribute is expressed once, by the wrapper, so the caller's literal cannot win over the wrapper's empty value`,
    )
  }

  // The magnet's own shape is HELD: Phase 7's pin reads the same identifiers and this plan may not
  // loosen any of them (Phase 7's committed clause, `phase-07-header.ts`'s magnet group).
  for (const needle of MAGNET_HELD_SHAPE) {
    if (magnetCode.indexOf(needle) === -1) {
      fail(`${MAGNET_FILE} lost ${needle} — the magnet's shape is HELD across the widening`)
    }
  }
  if (count(magnetCode, 'matchMedia(') !== 1) {
    fail(
      `${MAGNET_FILE} opens ${count(magnetCode, 'matchMedia(')} media queries — exactly one (the pointer gate) is permitted`,
    )
  }
  // The ceiling is applied per axis and agrees with the spec's numeric row. Two reads, one per
  // shift, so a single unclamped axis fails; the constant is compared to the spec's own number
  // rather than to itself.
  if (count(magnetCode, 'MAGNET_MAX_SHIFT_PX') < 2) {
    fail(
      `${MAGNET_FILE} reads MAGNET_MAX_SHIFT_PX ${count(magnetCode, 'MAGNET_MAX_SHIFT_PX')} time(s) — each axis must be clamped`,
    )
  }
  const specMaxShift = spec.components?.header?.top?.cvButton?.magnet?.maxShiftPx
  if (
    typeof specMaxShift !== 'number' ||
    headerConstants.MAGNET_MAX_SHIFT_PX !== specMaxShift
  ) {
    fail(
      `${HEADER_CONSTANTS_FILE}'s MAGNET_MAX_SHIFT_PX is ${headerConstants.MAGNET_MAX_SHIFT_PX}, not components.header.top.cvButton.magnet.maxShiftPx (${JSON.stringify(specMaxShift)})`,
    )
  }
  for (const eventName of ['pointermove', 'pointerleave']) {
    if (magnetCode.indexOf(`addEventListener('${eventName}'`) === -1) {
      fail(`${MAGNET_FILE} does not attach the ${eventName} listener`)
    }
    if (magnetCode.indexOf(`removeEventListener('${eventName}'`) === -1) {
      fail(`${MAGNET_FILE} does not remove the ${eventName} listener in the effect's cleanup`)
    }
  }
  for (const visual of MAGNET_FIELD_VISUAL) {
    if (magnetCode.indexOf(visual) !== -1) {
      fail(
        `${MAGNET_FILE} renders part of the field visual (${visual}) — it is a spec-board annotation, not a shipped layer`,
      )
    }
  }

  // No carrier adds its own transition utility: the wrapper's `[transition:transform_…]` is the only
  // transform transition on a magnet target, and a second one would make the lean stutter.
  for (const file of MAGNET_CARRIER_FILES) {
    const competing = COMPETING_TRANSITION.exec(codeOf(file))
    if (competing) {
      fail(
        `${file} carries its own ${competing[0]} utility — it would fight the wrapper's transform transition`,
      )
    }
  }

  // The CV affordance composes the primitive rather than forking it: the button primitive keeps
  // exactly one `cva(` call and no file under `src/components/ui/` names the magnet at all (C11).
  const buttonPrimitive = codeOf(BUTTON_PRIMITIVE_FILE)
  if (count(buttonPrimitive, 'cva(') !== 1) {
    fail(
      `${BUTTON_PRIMITIVE_FILE} carries ${count(buttonPrimitive, 'cva(')} cva( calls, expected exactly 1 — the primitive is composed, never forked (C11)`,
    )
  }
  const uiIntruders = sourceFiles().filter(
    (file) =>
      file.startsWith(`${UI_DIR}/`) &&
      ['data-magnet-target', 'data-cv-top', 'MagneticButton'].some(
        (needle) => codeOf(file).indexOf(needle) !== -1,
      ),
  )
  if (uiIntruders.length > 0) {
    fail(
      `${uiIntruders.join(', ')} under ${UI_DIR}/ names the magnet — this phase adds no primitive and forks none (C11)`,
    )
  }

  // The constants modules stay runtime-import-free and carry no raw ease string (the
  // `phase-08-handoff.ts` group-8 form, applied to this plan's two modules).
  for (const file of [PROJECTS_CONSTANTS_FILE, SKILLS_CONSTANTS_FILE]) {
    const code = codeOf(file)
    for (const banned of ['from gsap', 'from react', 'from next/']) {
      if (code.indexOf(banned) !== -1) {
        fail(`${file} carries a runtime import "${banned}" — the module must stay import-free`)
      }
    }
    if (code.indexOf('gsap.') !== -1) {
      fail(`${file} carries a gsap call, so tweenConfigKeys() finds a head in the constants module`)
    }
    if (RAW_EASE.test(code)) {
      fail(`${file} names a raw ease string — every ease is a registry key (D-05)`)
    }
  }

  console.log(
    `phase-08-micro ids ${MICRO_IDS.length} ledgerRows ${MICRO_LEDGER.length} ledger ${ledger.shipped}/${ledger.owed}/${ledger.outOfScope} owed ${JSON.stringify(OWED_IDS)} outOfScope ${JSON.stringify(OUT_OF_SCOPE_IDS)} carriers ${carriers.length} projectsTriggers ${projectsTriggers} skillsTriggers ${skillsTriggers} writeSites ${writeSites.length} backgroundUsers ${backgroundUsers.length} underlineEase ${JSON.stringify(underlineEase)} dockEase ${JSON.stringify(dockEase)} entranceCss ${JSON.stringify(entranceCss)} easeUi ${JSON.stringify(cssValue(css, '--ease-ui'))} underline {"thicknessPx":${projectsConstants.LINK_UNDERLINE.thicknessPx},"offsetPx":${projectsConstants.LINK_UNDERLINE.offsetPx},"durationMs":${projectsConstants.LINK_UNDERLINE.durationMs},"ease":${JSON.stringify(projectsConstants.LINK_UNDERLINE.ease)}} unmask ${JSON.stringify({ ...projectsConstants.IMAGE_UNMASK })} hover ${JSON.stringify({ ...projectsConstants.IMAGE_HOVER })} highlight ${JSON.stringify({ ...skillsConstants.TILE_HIGHLIGHT })} tileHover {"labelOpacity":${skillsConstants.TILE_HOVER_LABEL_OPACITY},"durationS":${skillsConstants.TILE_HOVER_DURATION_S}} magnetTargets ${JSON.stringify([...headerConstants.MAGNET_TARGETS])} magnetAttr ${JSON.stringify(headerConstants.MAGNET_TARGET_ATTR)} magnetCarriers ${JSON.stringify(carrierCounts)} cvTopSites ${JSON.stringify(cvTopSites)} magnetMediaQueries ${count(magnetCode, 'matchMedia(')}`,
  )
}
