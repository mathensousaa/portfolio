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
 *
 * Every expectation about the spec is read out of `docs/mockup-spec.json` at run time. It reads
 * every file as **text** with `node:fs` and never imports a React leaf under `src/` (Pitfall 10).
 * The modules it *requires* in process — `projects-constants.ts` and `skills-constants.ts` — are
 * directive-free and runtime-import-free, which is exactly why `tsconfig.probe.json`'s `include`
 * carries both.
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
  properties?: Record<string, string>
  timing?: { duration?: number | string; ease?: string }
  answer?: string
}

/** The slice of `docs/mockup-spec.json` this probe reads, as data. */
type SpecShape = {
  interactionArchitecture?: { microInteractions?: readonly SpecMicroRow[] }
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

  // `email.copy` has no implementation site: the row is a copy-to-clipboard toast, so a build of it
  // would reach a clipboard API and the row's own id. Neither exists anywhere under `src/`.
  const clipboardSites = sourceFiles().filter((file) => /clipboard/i.test(codeOf(file)))
  if (clipboardSites.length > 0) {
    fail(
      `email.copy is out of scope (POLISH-04) but ${clipboardSites.join(', ')} reaches a clipboard API`,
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
    `phase-08-micro ids ${MICRO_IDS.length} ledger ${ledger.shipped}/${ledger.owed}/${ledger.outOfScope} owed ${JSON.stringify(OWED_IDS)} outOfScope ${JSON.stringify(OUT_OF_SCOPE_IDS)} carriers ${carriers.length} projectsTriggers ${projectsTriggers} skillsTriggers ${skillsTriggers} writeSites ${writeSites.length} backgroundUsers ${backgroundUsers.length} underlineEase ${JSON.stringify(underlineEase)} dockEase ${JSON.stringify(dockEase)} entranceCss ${JSON.stringify(entranceCss)} easeUi ${JSON.stringify(cssValue(css, '--ease-ui'))} underline {"thicknessPx":${projectsConstants.LINK_UNDERLINE.thicknessPx},"offsetPx":${projectsConstants.LINK_UNDERLINE.offsetPx},"durationMs":${projectsConstants.LINK_UNDERLINE.durationMs},"ease":${JSON.stringify(projectsConstants.LINK_UNDERLINE.ease)}} unmask ${JSON.stringify({ ...projectsConstants.IMAGE_UNMASK })} hover ${JSON.stringify({ ...projectsConstants.IMAGE_HOVER })} highlight ${JSON.stringify({ ...skillsConstants.TILE_HIGHLIGHT })} tileHover {"labelOpacity":${skillsConstants.TILE_HOVER_LABEL_OPACITY},"durationS":${skillsConstants.TILE_HOVER_DURATION_S}}`,
  )
}
