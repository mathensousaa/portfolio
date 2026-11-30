/**
 * The Phase 8 accessibility floor and the 320px contract — QUALITY-04 and QUALITY-05 (D-13, D-14).
 *
 * The phase adds **no interactive element**: the cursor is decorative and `pointer-events: none`,
 * so the 44px floor, the keyboard order and the focus ring are asserted over the finished page
 * rather than built. This probe asserts the *source* half of that contract; the rendered half
 * (M-6, M-8) lives in `08-RENDERED-EVIDENCE.md` and is carried by the same task.
 *
 * Ten clause groups, each an assertion the phase's own architecture depends on:
 *
 *    1. **The cursor contributes nothing to the accessibility tree.** The two cursor files carry at
 *       least the UI-SPEC's five named decorative layers as `aria-hidden` (the root, the dot, the
 *       ring, the label and the glow), and `src/components/cursor/**` carries **zero** `tabIndex`,
 *       `<button`, `<a ` and `href` — the cursor adds no tab stop and no control (A1, D-13).
 *    2. **The decorative set.** Each of the eleven layer kinds is asserted `aria-hidden` **by file**:
 *       the cursor root and its dot/ring/label in `custom-cursor.tsx`, the glow in
 *       `cursor-glow.tsx`, the handoff scrim through the hook's own `setAttribute('aria-hidden')`,
 *       the project image slot's placeholder, the skills box's world layer, and the hero
 *       flashlight's two layer copies (rendered by `hero.tsx`, which owns them — the flashlight leaf
 *       receives them as `children`). A missing site fails **by name** (A6).
 *    3. **Every full-viewport scrim keeps pointer events disabled.** `HANDOFF_DARKEN_CLASS` carries
 *       `pointer-events-none`, the hook sets `aria-hidden` on each created scrim, and the cursor root
 *       carries `pointer-events-none` — the `CONVENTIONS.md:39` security property, asserted on each
 *       surface rather than once (A7, A13).
 *    4. **The focus-ring colour prohibition.** Zero `ring-tertiary` across the phase's files, with a
 *       positive control that the UI primitives still carry their `--ring` focus ring — so the clause
 *       cannot pass by the whole tree being silent (A11).
 *    5. **The muted-token prohibitions.** Zero `text-muted-foreground` and zero
 *       `text-muted-on-cream` in the phase's **new** files, every bare-token count using a
 *       trailing-boundary test so `text-tertiary-foreground` cannot satisfy a `text-tertiary` needle
 *       (CONVENTIONS (b)).
 *    6. **The belt's exactly-one head and the placement of the phase's overrides.** The bare
 *       `@media (prefers-reduced-motion: reduce)` head appears exactly once; the highlight's
 *       non-hover override falls **inside** that span; and the three-condition capability-first head
 *       exists with the hover rows' selectors inside **its** span. Asserted by character offset,
 *       never by a line number (C5, `phase-03-raf.ts:479-480`).
 *    7. **The 320px source twin.** `src/globals.css` carries **zero** `overflow-x: hidden`,
 *       `section.tsx`'s class string carries no `min-width` and no `overflow-hidden`, and any
 *       `overflow-x` declaration in the stylesheet is `visible` (D-14, QUALITY-05).
 *    8. **One real heading per section and no new heading.** The phase adds no `<h1`/`<h2` in its new
 *       files, and `page.tsx` is byte-untouched, so Phase 7's `1 h1` / `5 h2` counts cannot have moved
 *       (A5).
 *    9. **The three readouts stay three.** `debug-overlay.tsx` carries exactly one `debug-fps`, one
 *       `debug-triggers` and one `debug-bodies` slot (four `data-slot="debug-` occurrences including
 *       the root), and the phase's new files add no `data-slot="debug-` at all (A12, D-16).
 *   10. **The runner check.** `run.cjs` carries exactly one `phase-08-a11y.ts` entry (append, never
 *       replace).
 *
 * It reads every file as **text** with `node:fs` and requires `handoff-constants.ts` in process for
 * `HANDOFF_DARKEN_CLASS`. The module is directive-free and runtime-import-free, which is why
 * `tsconfig.probe.json`'s `include` gains it (C9). The `react-server` condition it is registered
 * under is **inert** — no module it resolves differs between the two resolution modes.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The cursor leaf directory — every file in it must be free of tab stops and controls. */
const CURSOR_DIR = 'src/components/cursor'
/** The cursor root — the one layer-80 owner and its dot, ring and label. */
const CUSTOM_CURSOR_FILE = 'src/components/cursor/custom-cursor.tsx'
/** The re-parented glow — a decorative child of the cursor root. */
const CURSOR_GLOW_FILE = 'src/components/cursor/cursor-glow.tsx'
/** The cursor's constants module — one of the phase's new files. */
const CURSOR_CONSTANTS_FILE = 'src/components/cursor/cursor-constants.ts'
/** The handoff hook — the created scrim's `aria-hidden` and its `pointer-events: none` class. */
const HANDOFF_HOOK_FILE = 'src/hooks/use-section-handoff.ts'
/** The handoff constants — the scrim class and attribute the hook reads. */
const HANDOFF_CONSTANTS_FILE = 'src/components/sections/handoff-constants.ts'
/** The handoff leaf — one of the phase's new files. */
const SECTION_HANDOFFS_FILE = 'src/components/sections/section-handoffs.tsx'
/** The project image slot — its tinted placeholder is a decorative layer. */
const IMAGE_SLOT_FILE = 'src/components/projects/project-image-slot.tsx'
/** The skills box — its world layer is decorative. */
const GRAVITY_BOX_FILE = 'src/components/skills/gravity-box.tsx'
/** The hero — the flashlight leaf's two layer copies are rendered here, `aria-hidden`. */
const HERO_FILE = 'src/components/sections/hero.tsx'
/** The docked state's contents — its capsule and its tooltip are this phase's two new decorative nodes. */
const DOCK_FILE = 'src/components/sections/dock.tsx'
/** The shell primitive — its class string must carry no `min-width` and no `overflow-hidden`. */
const SECTION_FILE = 'src/components/sections/section.tsx'
/** The `?debug=1` overlay — its three readouts are held at three. */
const DEBUG_OVERLAY_FILE = 'src/components/motion/debug-overlay.tsx'
/** The stylesheet — the belt, the three-condition block and every `overflow-x` occurrence. */
const GLOBALS_FILE = 'src/globals.css'
/** The page — byte-untouched, so Phase 7's heading counts cannot have moved. */
const PAGE_FILE = 'src/app/[locale]/page.tsx'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'
/** The shadcn primitives — the positive control for the `--ring` focus ring. */
const UI_DIR = 'src/components/ui'

/** The phase's six new source files — the scope of the muted-token prohibitions. */
const PHASE_NEW_FILES: readonly string[] = [
  CUSTOM_CURSOR_FILE,
  CURSOR_GLOW_FILE,
  CURSOR_CONSTANTS_FILE,
  HANDOFF_HOOK_FILE,
  HANDOFF_CONSTANTS_FILE,
  SECTION_HANDOFFS_FILE,
]

/**
 * The phase's edited source files — the scope of the `ring-tertiary` prohibition.
 *
 * The six new files plus every file the phase rewrote. None names a tertiary ring; the clause fails
 * by name if one appears.
 */
const PHASE_EDITED_FILES: readonly string[] = [
  ...PHASE_NEW_FILES,
  HERO_FILE,
  'src/components/sections/hero-flashlight.tsx',
  'src/components/sections/hero-constants.ts',
  IMAGE_SLOT_FILE,
  'src/components/projects/projects-constants.ts',
  'src/components/projects/card-arrow.tsx',
  'src/components/skills/category-pills.tsx',
  'src/components/skills/skill-tile.tsx',
  'src/components/skills/skills-constants.ts',
  'src/components/sections/contact.tsx',
  'src/components/sections/back-to-top.tsx',
  'src/components/sections/header-constants.ts',
  'src/components/magnetic-button.tsx',
  'src/components/download-cv-button.tsx',
  'src/app/[locale]/layout.tsx',
]

/** The bare reduced-motion head the belt owns, asserted exactly once. */
const BARE_HEAD = '@media (prefers-reduced-motion: reduce)'
/** The three-condition capability-first reduced head the phase's hover rows use. */
const THREE_CONDITION_HEAD =
  '@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce)'

/** The three readout slots the overlay holds, each asserted exactly once. */
const DEBUG_READOUT_SLOTS: readonly string[] = ['debug-fps', 'debug-triggers', 'debug-bodies']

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
 * The occurrences of `needle` whose next character is **not** a hyphen, a letter or a digit.
 *
 * The trailing boundary is what keeps a permitted `-foreground` form from matching a bare token
 * count and what stops an over-long token from counting as the token it starts with. An `indexOf`
 * walk rather than a regex, because the needles carry regex-significant characters.
 */
function bareOccurrences(text: string, needle: string): number {
  let at = 0
  let found = 0
  while ((at = text.indexOf(needle, at)) !== -1) {
    const next = text.charAt(at + needle.length)
    if (!/[A-Za-z0-9-]/.test(next)) found += 1
    at += needle.length
  }
  return found
}

/**
 * Drops **whole** comment lines — a trimmed prefix of the two slash characters, of the block-comment
 * opener, of a leading asterisk, or of the block-comment closer.
 *
 * Whole-line only, so a JSDoc line explaining why a token is banned cannot turn a negative clause
 * red. Re-implemented rather than imported (the `phase-06-a11y.ts` precedent).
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
 * Strips a stylesheet's block comments with a regex rather than the whole-line filter.
 *
 * A CSS block comment's continuation lines carry no code, so the whole-line filter would leave the
 * comment body in place and count a commented-out selector as a live one — the mechanism
 * `phase-06-contact.ts`'s `--ease-ui` clause uses.
 */
function stripCssComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Every `.ts` / `.tsx` file under `dir`, as a POSIX-separated repo-relative path, sorted. */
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
 * The opening tag that encloses `anchor`, so a marker's own element is asserted rather than assumed.
 *
 * A plain `indexOf(anchor)` finds the anchor wherever it sits; walking back to the nearest `<` and
 * forward to the next `>` gives the element's own attribute list, which is what carries (or fails to
 * carry) `aria-hidden`.
 */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

/**
 * The span of the block opened by `head`, located by brace counting from the head's own `{`.
 *
 * Never a line number: the belt's head and the three-condition block are found by content and
 * measured by character offset, so an inserted blank line cannot move an assertion's meaning.
 */
function blockSpan(css: string, head: string, label: string): string {
  const at = css.indexOf(head)
  if (at < 0) fail(`${GLOBALS_FILE} carries no ${label} block`)
  const open = css.indexOf('{', at)
  if (open < 0) fail(`the ${label} block has no opening brace`)
  let depth = 0
  let close = -1
  for (let index = open; index < css.length; index += 1) {
    const char = css.charAt(index)
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        close = index
        break
      }
    }
  }
  if (close < 0) fail(`the ${label} block is unbalanced`)
  return css.slice(open, close)
}

export async function run(): Promise<void> {
  const constants =
    require('@/components/sections/handoff-constants') as typeof import('@/components/sections/handoff-constants')

  const customCursor = stripComments(read(CUSTOM_CURSOR_FILE))
  const cursorGlow = stripComments(read(CURSOR_GLOW_FILE))
  const handoffHook = stripComments(read(HANDOFF_HOOK_FILE))

  // ── 1. The cursor contributes nothing to the accessibility tree ────────────────────────────
  const cursorAria = {
    customCursor: count(customCursor, 'aria-hidden'),
    cursorGlow: count(cursorGlow, 'aria-hidden'),
    total: 0,
    sites: {} as Record<string, boolean>,
  }
  cursorAria.total = cursorAria.customCursor + cursorAria.cursorGlow

  // The UI-SPEC names five decorative layers (A1, A6). The shipped layer carries two further
  // decorative nodes (the `cursor-view` disc and the label wrapper) inside the same `aria-hidden`
  // root, so the assertion is the five named layer kinds plus a floor of five occurrences — a
  // deletion of any named layer fails by site below, and the total catches a wholesale removal.
  if (cursorAria.total < 5) {
    fail(
      `the two cursor files carry ${cursorAria.total} aria-hidden occurrence(s), below the UI-SPEC's five named decorative layers (the root, the dot, the ring, the label and the glow) (A1)`,
    )
  }
  if (cursorAria.customCursor < 1 || cursorAria.cursorGlow < 1) {
    fail('one of the two cursor files carries no aria-hidden at all — the layer must be decorative throughout (A1)')
  }

  for (const [label, anchor, source] of [
    ['the cursor root', 'data-slot="custom-cursor"', customCursor],
    ['the cursor dot', 'data-slot="cursor-dot"', customCursor],
    ['the cursor ring', 'data-slot="cursor-ring"', customCursor],
    ['the cursor label', 'data-slot="cursor-label"', customCursor],
  ] as const) {
    const carries = openingTagAround(source, anchor).includes('aria-hidden')
    cursorAria.sites[label] = carries
    if (!carries) fail(`${label} is not aria-hidden — every node in the cursor layer is decorative (A1)`)
  }

  for (const file of sourceFiles(CURSOR_DIR)) {
    const source = stripComments(read(file))
    for (const needle of ['tabIndex', '<button', '<a ', 'href']) {
      const observed = count(source, needle)
      if (observed !== 0) {
        fail(`${file} carries ${observed} "${needle}" occurrence(s) — the cursor adds no tab stop and no control (A1, D-13)`)
      }
    }
  }

  // ── 2. The decorative set, by file ─────────────────────────────────────────────────────────
  const decorative = {
    cursorRootDotRingLabel: cursorAria.total,
    glow: count(cursorGlow, 'aria-hidden'),
    handoffScrimSetAttribute: count(handoffHook, "setAttribute('aria-hidden'"),
    handoffScrimClass: count(handoffHook, '= HANDOFF_DARKEN_CLASS'),
    imagePlaceholder: count(stripComments(read(IMAGE_SLOT_FILE)), 'aria-hidden'),
    skillsWorld: openingTagAround(stripComments(read(GRAVITY_BOX_FILE)), 'data-skills-world').includes(
      'aria-hidden',
    ),
    heroLayerMid: openingTagAround(stripComments(read(HERO_FILE)), 'data-hero-layer="mid"').includes(
      'aria-hidden',
    ),
    heroLayerCore: openingTagAround(stripComments(read(HERO_FILE)), 'data-hero-layer="core"').includes(
      'aria-hidden',
    ),
    dockCapsule: openingTagAround(stripComments(read(DOCK_FILE)), 'data-dock-capsule').includes(
      'aria-hidden',
    ),
    dockTooltip: openingTagAround(stripComments(read(DOCK_FILE)), 'data-dock-tooltip').includes(
      'aria-hidden',
    ),
  }

  if (decorative.glow < 1) fail(`${CURSOR_GLOW_FILE} is not aria-hidden — the glow is a decorative layer (A6)`)
  if (decorative.handoffScrimSetAttribute !== 1) {
    fail(
      `${HANDOFF_HOOK_FILE} sets aria-hidden on the created scrim ${decorative.handoffScrimSetAttribute} time(s), expected exactly 1 — a full-viewport scrim is decorative (A6)`,
    )
  }
  if (decorative.handoffScrimClass !== 1) {
    fail(`${HANDOFF_HOOK_FILE} does not apply HANDOFF_DARKEN_CLASS to the created scrim (A6, A7)`)
  }
  if (decorative.imagePlaceholder < 1) {
    fail(`${IMAGE_SLOT_FILE}'s placeholder is not aria-hidden — the tinted slot is a decorative layer (A6)`)
  }
  if (!decorative.skillsWorld) {
    fail(`${GRAVITY_BOX_FILE}'s world layer (data-skills-world) is not aria-hidden — the pile is decorative (A6)`)
  }
  if (!decorative.heroLayerMid || !decorative.heroLayerCore) {
    fail(
      `${HERO_FILE}'s hero flashlight layer copies (data-hero-layer mid/core) are not both aria-hidden — the two stacked copies are decorative (A6)`,
    )
  }
  if (!decorative.dockCapsule) {
    fail(
      `${DOCK_FILE}'s capsule (data-dock-capsule) is not aria-hidden — it repeats the active anchor's own aria-current, so a second announcement would duplicate it (D-10)`,
    )
  }
  if (!decorative.dockTooltip) {
    fail(
      `${DOCK_FILE}'s tooltip (data-dock-tooltip) is not aria-hidden — it repeats the anchor's accessible name, so it must stay decorative (D-10)`,
    )
  }

  // ── 3. Every full-viewport scrim keeps pointer events disabled ─────────────────────────────
  const scrimClass = constants.HANDOFF_DARKEN_CLASS as string
  if (!scrimClass.includes('pointer-events-none')) {
    fail(`HANDOFF_DARKEN_CLASS is "${scrimClass}", which does not keep pointer events disabled — a full-viewport scrim must never intercept a click (A7, CONVENTIONS.md:39)`)
  }
  if (!openingTagAround(customCursor, 'data-slot="custom-cursor"').includes('pointer-events-none')) {
    fail(`${CUSTOM_CURSOR_FILE}'s root does not keep pointer events disabled — the layer can never swallow a click (A13)`)
  }

  // ── 4. The focus-ring colour prohibition, with its positive control ────────────────────────
  const focus = { ringTertiary: 0, filesWalked: 0, uiRingControl: 0, globalsRingToken: 0 }
  for (const file of PHASE_EDITED_FILES) {
    const source = stripComments(read(file))
    const rings = bareOccurrences(source, 'ring-tertiary')
    focus.ringTertiary += rings
    focus.filesWalked += 1
    if (rings > 0) fail(`${file} carries a bare ring-tertiary — --tertiary is never a focus ring (A11)`)
  }

  {
    // The positive control: the UI primitives still carry their `--ring` focus ring, so the
    // negative clause above cannot pass by the whole tree being silent.
    const uiFiles = sourceFiles(UI_DIR)
    for (const file of uiFiles) {
      const source = stripComments(read(file))
      focus.uiRingControl += count(source, 'focus-visible:ring-ring') + count(source, 'focus-visible:border-ring')
    }
    focus.globalsRingToken = count(stripCssComments(read(GLOBALS_FILE)), '--ring')
    if (focus.uiRingControl < 1) {
      fail(`no UI primitive carries the --ring focus ring — the ring-tertiary prohibition would be vacuous (A11)`)
    }
    if (focus.globalsRingToken < 1) {
      fail(`${GLOBALS_FILE} defines no --ring token — the focus ring's colour has no home (A11)`)
    }
  }

  // ── 5. The muted-token prohibitions, trailing-boundary ─────────────────────────────────────
  const muted = { foreground: 0, onCream: 0, controls: {} as Record<string, number> }
  for (const file of PHASE_NEW_FILES) {
    const source = stripComments(read(file))
    const foreground = bareOccurrences(source, 'text-muted-foreground')
    const onCream = bareOccurrences(source, 'text-muted-on-cream')
    muted.foreground += foreground
    muted.onCream += onCream
    if (foreground > 0) {
      fail(`${file} names text-muted-foreground — the dark-surface muted token is not for this phase's surfaces (CONVENTIONS (b))`)
    }
    if (onCream > 0) {
      fail(`${file} names text-muted-on-cream — 1.76:1 on the green panel, prohibited (CONVENTIONS (b))`)
    }
  }

  {
    // The positive control that keeps the negative clause from being read as a tree-wide ban: the
    // hero's own lead legitimately names `text-muted-foreground` on `--background` (7.63:1), and
    // `text-tertiary-foreground` is a permitted token that must not satisfy a `text-tertiary` needle.
    const hero = stripComments(read(HERO_FILE))
    const contact = stripComments(read('src/components/sections/contact.tsx'))
    muted.controls = {
      'hero.tsx text-muted-foreground': bareOccurrences(hero, 'text-muted-foreground'),
      'contact.tsx text-tertiary-foreground': bareOccurrences(contact, 'text-tertiary-foreground'),
    }
    for (const [label, observed] of Object.entries(muted.controls)) {
      if (observed < 1) {
        fail(`the positive control ${label} reads ${observed} — the trailing-boundary prohibition would be vacuous (CONVENTIONS (b))`)
      }
    }
  }

  // ── 6. The belt's exactly-one head and the phase's override placement ──────────────────────
  const css = stripCssComments(read(GLOBALS_FILE))
  const belt = { bareHead: count(css, BARE_HEAD), highlightInside: false, threeCondition: count(css, THREE_CONDITION_HEAD) }

  if (belt.bareHead !== 1) {
    fail(`${GLOBALS_FILE} carries ${belt.bareHead} bare reduced-motion heads — exactly one is allowed (C5, phase-03-raf.ts:479-480)`)
  }
  {
    const span = blockSpan(css, BARE_HEAD, 'bare reduced-motion')
    belt.highlightInside = span.includes('[data-tile-highlight')
    if (!belt.highlightInside) {
      fail(
        `${GLOBALS_FILE}'s highlight overrides do not fall inside the bare reduced-motion block — a non-hover override must live in the belt (C5)`,
      )
    }
  }
  if (belt.threeCondition < 1) {
    fail(`${GLOBALS_FILE} carries no three-condition capability-first reduced block for its hover rows (C5)`)
  }
  {
    const span = blockSpan(css, THREE_CONDITION_HEAD, 'three-condition reduced')
    // The underline override used to live here too. The owner removed the hover bar outright, so the
    // rule is gone and the surviving member of the block is the image's scale reset — asserted, so
    // an empty block cannot pass.
    if (!span.includes('[data-card-image-inner]')) {
      fail(`${GLOBALS_FILE}'s image override does not fall inside the three-condition block (C5)`)
    }
  }

  // ── 7. The 320px source twin ───────────────────────────────────────────────────────────────
  const width = { overflowXHidden: count(css, 'overflow-x: hidden'), shellMinWidth: 0, shellClip: 0, nonVisible: 0 }
  if (width.overflowXHidden !== 0) {
    fail(`${GLOBALS_FILE} carries overflow-x: hidden ${width.overflowXHidden} time(s) — it is prohibited on html and body (QUALITY-05, D-14)`)
  }
  {
    // Any `overflow-x` declaration the stylesheet does carry must be a value that does not create a
    // scroll container: `visible` or `clip`. `clip` was added when the owner hit a horizontal scroll
    // in an Android in-app WebView — it clips painting without turning the body into a scroller, so
    // the pinned stage keeps its reference. `hidden`, `scroll` and `auto` stay prohibited.
    let at = 0
    while ((at = css.indexOf('overflow-x', at)) !== -1) {
      const after = css.slice(at, at + 40)
      if (!/^overflow-x\s*:\s*(?:visible|clip)\b/.test(after)) width.nonVisible += 1
      at += 'overflow-x'.length
    }
    if (width.nonVisible !== 0) {
      fail(`${GLOBALS_FILE} carries ${width.nonVisible} overflow-x declaration(s) that are neither visible nor clip (QUALITY-05, D-14)`)
    }
  }
  {
    const shell = stripComments(read(SECTION_FILE))
    width.shellMinWidth = count(shell, 'min-width')
    width.shellClip = count(shell, 'overflow-hidden')
    if (width.shellMinWidth !== 0) {
      fail(`${SECTION_FILE} carries ${width.shellMinWidth} min-width occurrence(s) — the shell must not set a fixed minimum width (QUALITY-05)`)
    }
    if (width.shellClip !== 0) {
      fail(`${SECTION_FILE} clips its overflow — the shell root must not clip its overflow (CONVENTIONS.md:40)`)
    }
  }

  // ── 8. One real heading per section and no new heading ─────────────────────────────────────
  const headings = { pageH1: 0, pageH2: 0, pageDirective: 0, pageSplitReveal: 0, newFileHeadings: 0 }
  {
    const page = stripComments(read(PAGE_FILE))
    headings.pageH1 = count(page, '<h1')
    headings.pageH2 = count(page, '<h2')
    headings.pageDirective = count(page, 'use client')
    headings.pageSplitReveal = count(page, 'SplitReveal')
    if (headings.pageH1 !== 0 || headings.pageH2 !== 0) {
      fail(`${PAGE_FILE} carries a heading — the page-surface tuple must stay 0/0/0/0 (A5)`)
    }
    if (headings.pageDirective !== 0) {
      fail(`${PAGE_FILE} carries a client directive — it stays a directive-free Server Component (A5)`)
    }
    if (headings.pageSplitReveal !== 0) {
      fail(`${PAGE_FILE} references SplitReveal — the page-surface tuple must stay 0/0/0/0 (A5)`)
    }
  }
  for (const file of PHASE_NEW_FILES) {
    const source = stripComments(read(file))
    headings.newFileHeadings += count(source, '<h1') + count(source, '<h2')
  }
  if (headings.newFileHeadings !== 0) {
    fail(`the phase's new files carry ${headings.newFileHeadings} heading element(s) — the phase adds no heading (A5)`)
  }

  // ── 9. The three readouts stay three ───────────────────────────────────────────────────────
  const debug = { slots: {} as Record<string, number>, total: 0, phaseNewSlots: 0 }
  {
    const overlay = stripComments(read(DEBUG_OVERLAY_FILE))
    for (const slot of DEBUG_READOUT_SLOTS) {
      debug.slots[slot] = count(overlay, `data-slot="${slot}"`)
      if (debug.slots[slot] !== 1) {
        fail(`${DEBUG_OVERLAY_FILE} carries ${debug.slots[slot]} ${slot} readout(s), expected exactly 1 (A12, D-16)`)
      }
    }
    debug.total = count(overlay, 'data-slot="debug-')
    if (debug.total !== 4) {
      fail(
        `${DEBUG_OVERLAY_FILE} carries ${debug.total} data-slot="debug- occurrence(s) — the root plus exactly three readouts is four (A12)`,
      )
    }
  }
  for (const file of PHASE_NEW_FILES) {
    debug.phaseNewSlots += count(stripComments(read(file)), 'data-slot="debug-')
  }
  if (debug.phaseNewSlots !== 0) {
    fail(`the phase's new files add ${debug.phaseNewSlots} data-slot="debug- occurrence(s) — the overlay's readouts stay at three (A12)`)
  }

  // ── 10. The runner check (append, never replace) ───────────────────────────────────────────
  const runner = read(RUNNER_FILE)
  const runnerEntries = count(runner, 'phase-08-a11y.ts')
  if (runnerEntries !== 1) {
    fail(`${RUNNER_FILE} carries ${runnerEntries} phase-08-a11y.ts entr(ies), expected exactly 1 — entries are appended, never replaced`)
  }

  console.log(
    `phase-08-a11y cursorAria ${JSON.stringify(cursorAria)} decorative ${JSON.stringify(decorative)} focus ${JSON.stringify(focus)} muted ${JSON.stringify(muted)} belt ${JSON.stringify(belt)} width ${JSON.stringify(width)} headings ${JSON.stringify(headings)} debug ${JSON.stringify(debug)} runnerEntries ${runnerEntries}`,
  )
}
