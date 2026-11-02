/**
 * Phase 5's committed evidence — V12-FOLDER-01…04, the folder's anatomy and the stack it sits in.
 *
 * The rendered read (`scripts/probe/render-reads-folder.cjs`) proves the shape at 1440 and at 390.
 * This probe proves the **mechanism** that shape rests on, so a later edit cannot undo it while the
 * browser read is not being run:
 *
 *    1. The spec's `components.projectCard.tab` row exists and agrees with the stylesheet — the tab's
 *       height, its radius token and its flush inset — and the body's top padding is the spec's.
 *    2. The four mobile offsets are the spec's, the first is `PROJECT_MOBILE_OFFSET_BASE`, and every
 *       step equals one tab height: that arithmetic *is* "no tab is covered by the folder in front".
 *       The desktop step is asserted to be greater than a tab, which is the same claim where the
 *       desktop band is 130px.
 *    3. The desktop offsets and the container height did not move — re-asserted at this phase's own
 *       boundary, because "the stack behaves exactly as today" is the constraint this phase is
 *       allowed to bend only by the mobile steps.
 *    4. The stack's mechanism is still on the **root**: `sticky`, the variant's `top`, the variant's
 *       z-class, the rising shadow and the reduced-motion reset — and the root carries no surface,
 *       because a painted sticky box would hide the notch.
 *    5. The body owns the fill (`cardVariants`) and the card's radius, the tab paints the surface
 *       once, and the body's four variant keys are the other carrier — the removed fillet's second
 *       paint has no replacement, and the tab cannot lose its own paint.
 *    6. The label is inside the tab: one tab marker before one body marker, the derived number and
 *       the project's name between them, and the name in the compact title role with `truncate`.
 *    7. The tab is not a control, a heading or a link, and the card is still one arrow.
 *    8. The reduced-motion reset is the shipped string, verbatim.
 *    9. The folder is CSS: no GSAP, no trigger, no frame source, no `will-change`, no client
 *       directive in the card.
 *   10. The runner carries exactly one `phase-folder.ts` entry and the label `folder` is unique.
 *
 * It reads every file as **text** and requires only `projects-constants.ts` in process — which is
 * directive-free and runtime-import-free, and already in `tsconfig.probe.json`'s `include`. The
 * `react-server` condition it is registered under is inert: no module it resolves differs.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The section-local constants module — required in process. */
const CONSTANTS_FILE = 'src/components/projects/projects-constants.ts'
/** The folder itself. */
const CARD_FILE = 'src/components/projects/project-card.tsx'
/** The token surface the tab's numbers are declared in. */
const GLOBALS_FILE = 'src/globals.css'
/** The approved spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed runner, whose `PROBES` list is the suite's manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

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

/** Drops **whole** comment lines, so prose about a banned form cannot red a negative clause. */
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

/** The declared value of a CSS custom property, read out of comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/** A pixel value's numeric part. */
function px(value: string): number {
  const match = /^(-?[0-9.]+)px$/.exec(value.trim())
  if (!match) fail(`expected a pixel value, measured "${value}"`)
  return Number(match[1])
}

/** The opening tag carrying `anchor`, so a marker's own element is asserted rather than assumed. */
function openingTagAround(source: string, anchor: string): string {
  const at = source.indexOf(anchor)
  if (at < 0) fail(`the source carries no ${anchor} to scope an assertion to`)
  const start = source.lastIndexOf('<', at)
  const end = source.indexOf('>', at)
  if (start < 0 || end < 0) fail(`the ${anchor} anchor is not inside an opening tag`)
  return source.slice(start, end + 1)
}

export async function run(): Promise<void> {
  const spec = JSON.parse(read(SPEC_JSON)) as {
    components?: {
      projectCard?: { padding?: string; tab?: Record<string, string>; radius?: string }
    }
    animations?: readonly { id?: string; params?: Record<string, unknown> }[]
  }
  const cardStack = spec.animations?.find((row) => row.id === 'projects.cardStack')
  if (!cardStack || !cardStack.params) {
    fail(`${SPEC_JSON} carries no animations row with id "projects.cardStack"`)
  }
  const params = cardStack.params
  const offsets = params.offsets as readonly string[]
  const mobileOffsets = params.mobileOffsets as readonly string[] | undefined
  const containerHeight = params.containerHeight as string

  const projectCard = spec.components?.projectCard
  if (!projectCard) fail(`${SPEC_JSON} carries no components.projectCard block`)
  const tabRow = projectCard.tab
  if (!tabRow) {
    fail(
      `${SPEC_JSON}'s components.projectCard carries no "tab" row — the folder's anatomy is unrecorded`,
    )
  }
  if (!mobileOffsets || mobileOffsets.length !== 4) {
    fail(
      `${SPEC_JSON}'s projects.cardStack.params carries no four-entry "mobileOffsets" — the mobile steps are unrecorded`,
    )
  }

  const constants =
    require('@/components/projects/projects-constants') as typeof import('@/components/projects/projects-constants')
  const card = stripComments(read(CARD_FILE))
  const css = stripComments(read(GLOBALS_FILE))
  const runner = read(RUNNER_FILE)

  // ── 1. The spec's tab row agrees with the stylesheet ─────────────────────────────────────
  const tabHeight = cssValue(css, '--project-card-tab-height')
  if (tabRow.height !== tabHeight) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.height is "${tabRow.height}", not ${GLOBALS_FILE}'s --project-card-tab-height "${tabHeight}"`,
    )
  }
  const tabRadius = cssValue(css, '--radius-project-card')
  if (tabRow.radius !== tabRadius) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.radius is "${tabRow.radius}", not ${GLOBALS_FILE}'s --radius-project-card "${tabRadius}"`,
    )
  }
  // The top-LEFT shares the body's radius (the corner is one continuous curve); the top-RIGHT is the
  // shoulder's own, because a folder's chamfer is wider than its body radius.
  // The shoulder's silhouette is the tab's own two radii. The concave fillet element that used to
  // turn it into the body's edge painted a floating square instead of a flare in the shipped card, so
  // it was removed rather than patched: the tab is flush, square at the bottom, and carries
  // --radius-project-card on the top-left plus --project-card-tab-shoulder on the top-right.
  for (const needed of [
    'rounded-tl-[var(--radius-project-card)]',
    'rounded-tr-[var(--project-card-tab-shoulder)]',
  ]) {
    if (!constants.PROJECT_CARD_TAB_CLASS.includes(needed)) {
      fail(`${CONSTANTS_FILE}'s PROJECT_CARD_TAB_CLASS is missing ${needed} — the shoulder has no silhouette without it`)
    }
  }
  if (card.includes('[data-project-shoulder')) {
    fail(`${CARD_FILE} still renders the removed shoulder/fillet pair`)
  }
  const bodyPaddingTop = cssValue(css, '--project-card-body-padding-top')
  const specPaddingTop = String(projectCard.padding ?? '').split(' ')[0]
  if (specPaddingTop !== bodyPaddingTop) {
    fail(
      `${SPEC_JSON}'s components.projectCard.padding starts "${specPaddingTop}", not ${GLOBALS_FILE}'s --project-card-body-padding-top "${bodyPaddingTop}"`,
    )
  }
  if (tabRow.carries !== 'number + name') {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.carries is "${tabRow.carries}", not "number + name"`,
    )
  }

  // ── 2. The mobile offsets are the spec's, one tab height apart ───────────────────────────
  const tabHeightPx = px(tabHeight)
  for (let index = 0; index < 4; index++) {
    const declared = cssValue(css, `--project-card-mobile-offset-${index}`)
    if (declared !== mobileOffsets[index]) {
      fail(
        `${GLOBALS_FILE}'s --project-card-mobile-offset-${index} is "${declared}", not the spec's mobileOffsets[${index}] "${mobileOffsets[index]}"`,
      )
    }
  }
  if (px(mobileOffsets[0]) !== constants.PROJECT_MOBILE_OFFSET_BASE) {
    fail(
      `the first mobile offset is ${mobileOffsets[0]}, not PROJECT_MOBILE_OFFSET_BASE (${constants.PROJECT_MOBILE_OFFSET_BASE}px) — the one value the folder did not move`,
    )
  }
  const mobileSteps = mobileOffsets.map((value, index) =>
    index === 0 ? null : px(value) - px(mobileOffsets[index - 1]),
  )
  for (let index = 1; index < mobileOffsets.length; index++) {
    if (mobileSteps[index] !== tabHeightPx) {
      fail(
        `mobile step ${index - 1} -> ${index} is ${mobileSteps[index]}px, not the tab's ${tabHeightPx}px — a shorter step leaves the tab covered by the folder in front`,
      )
    }
  }
  const desktopStep = px(offsets[1]) - px(offsets[0])
  if (desktopStep <= tabHeightPx) {
    fail(
      `the desktop step is ${desktopStep}px, not greater than the tab's ${tabHeightPx}px — the tab would be covered at rest`,
    )
  }

  // ── 3. The desktop stack did not move ────────────────────────────────────────────────────
  for (let index = 0; index < offsets.length; index++) {
    const declared = cssValue(css, `--project-card-offset-${index}`)
    if (declared !== offsets[index]) {
      fail(
        `${GLOBALS_FILE}'s --project-card-offset-${index} is "${declared}", not the spec's offsets[${index}] "${offsets[index]}" — the folder lives inside the card's box precisely so the desktop stack does not move`,
      )
    }
  }
  const declaredContainer = cssValue(css, '--projects-stack-height')
  if (declaredContainer !== containerHeight) {
    fail(
      `${GLOBALS_FILE}'s --projects-stack-height is "${declaredContainer}", not the spec's containerHeight "${containerHeight}"`,
    )
  }

  // ── 4. The stack's mechanism is still on the root ────────────────────────────────────────
  const rootTag = openingTagAround(card, 'data-project-card')
  for (const [label, needle] of [
    ['PROJECT_CARD_STICKY_CLASS', 'PROJECT_CARD_STICKY_CLASS'],
    ['PROJECT_CARD_TOP_CLASS[variant]', 'PROJECT_CARD_TOP_CLASS[variant]'],
    ['PROJECT_CARD_Z_CLASS[variant]', 'PROJECT_CARD_Z_CLASS[variant]'],
    ['PROJECT_CARD_RESET_CLASS', 'PROJECT_CARD_RESET_CLASS'],
    ['PROJECT_CARD_HEIGHT_CLASS', 'PROJECT_CARD_HEIGHT_CLASS'],
  ] as const) {
    if (count(rootTag, needle) !== 1) {
      fail(
        `${CARD_FILE}'s root does not carry ${label} exactly once — the sticky box owns the stack's mechanism`,
      )
    }
  }
  if (count(rootTag, 'cardVariants(') !== 0 || count(rootTag, 'tokens.surface') !== 0) {
    fail(
      `${CARD_FILE}'s root carries the fill — the folder's paint belongs to the tab and the body, and a painted sticky box hides the notch`,
    )
  }
  if (count(rootTag, 'PROJECT_CARD_SHADOW_CLASS') !== 1) {
    fail(`${CARD_FILE}'s root does not apply the rising cards' shadow`)
  }

  // ── 5. The body owns the fill and the card's radius ──────────────────────────────────────
  const bodyTag = openingTagAround(card, 'data-project-card-body')
  if (bodyTag.indexOf('cardVariants({ variant })') === -1) {
    fail(
      `${CARD_FILE}'s body does not compose the closed cardVariants set — the variant would be unapplied`,
    )
  }
  if (card.indexOf('cva(PROJECT_CARD_BODY_CLASS') === -1) {
    fail(
      `${CARD_FILE}'s variant set is not built on PROJECT_CARD_BODY_CLASS — the body's shape would drift from the constants module`,
    )
  }
  // The fillet element was removed, so the folder has exactly two paint carriers: the tab paints
  // `tokens.surface` once, and the body reaches the same class through the closed `cva`, one key per
  // variant (asserted below, key by key). The tab's own opening tag is scoped, so dropping the
  // surface from the shoulder cannot be masked by the body's four variant keys, and the single
  // in-file occurrence is what keeps the removed fillet from returning as a second paint.
  const tabTag = openingTagAround(card, 'data-project-tab')
  if (count(tabTag, 'tokens.surface') !== 1) {
    fail(
      `${CARD_FILE}'s tab paints tokens.surface ${count(tabTag, 'tokens.surface')} time(s), expected exactly 1 — the shoulder would lose the variant's surface`,
    )
  }
  if (count(card, 'tokens.surface') !== 1) {
    fail(
      `${CARD_FILE} paints tokens.surface ${count(card, 'tokens.surface')} time(s), expected exactly 1 (the tab) — the body's surface comes through cardVariants, and the removed fillet must not return as a second carrier`,
    )
  }
  for (const key of [0, 1, 2, 3]) {
    const needle = `PROJECT_CARD_VARIANTS[${key}].surface`
    if (count(card, needle) !== 1) {
      fail(
        `${CARD_FILE} does not carry ${needle} exactly once — the body's variant set would lose one of the four surfaces`,
      )
    }
  }
  for (const [label, needle] of [
    ['--radius-project-card', '--radius-project-card'],
    ['--project-card-padding-x', '--project-card-padding-x'],
    ['--project-card-body-padding-top', '--project-card-body-padding-top'],
    ['--project-card-padding-y', '--project-card-padding-y'],
  ] as const) {
    if (constants.PROJECT_CARD_BODY_CLASS.indexOf(needle) === -1) {
      fail(
        `${CONSTANTS_FILE}'s PROJECT_CARD_BODY_CLASS does not read ${label} — the body is the card's own shape`,
      )
    }
  }
  if (constants.PROJECT_CARD_TAB_CLASS.indexOf('h-[var(--project-card-tab-height)]') === -1) {
    fail(`${CONSTANTS_FILE}'s PROJECT_CARD_TAB_CLASS does not read --project-card-tab-height`)
  }

  // ── 6. The label is inside the tab ───────────────────────────────────────────────────────
  const tabAt = card.indexOf('data-project-tab')
  const bodyAt = card.indexOf('data-project-card-body')
  if (tabAt < 0) fail(`${CARD_FILE} carries no data-project-tab marker`)
  if (bodyAt < 0) fail(`${CARD_FILE} carries no data-project-card-body marker`)
  if (count(card, 'data-project-tab') !== 1) {
    fail(`${CARD_FILE} carries ${count(card, 'data-project-tab')} tab markers, expected exactly 1`)
  }
  if (tabAt > bodyAt) {
    fail(`${CARD_FILE} renders the body before the tab — the tab is the folder's top edge`)
  }
  const tabRegion = card.slice(tabAt, bodyAt)
  if (tabRegion.indexOf('{number}') === -1) {
    fail(`${CARD_FILE}'s tab does not render the card's number`)
  }
  if (card.indexOf('String(project.displayOrder') === -1) {
    fail(
      `${CARD_FILE} does not derive the number from displayOrder — the tab would render an authored one`,
    )
  }
  if (tabRegion.indexOf('project.name') === -1) {
    fail(`${CARD_FILE}'s tab does not carry the card's name`)
  }
  if (
    tabRegion.indexOf('PROJECT_CARD_TITLE_CLASS') === -1 ||
    tabRegion.indexOf('truncate') === -1
  ) {
    fail(
      `${CARD_FILE}'s tab label is not the compact title role with truncation — a long name would push the tab out of the folder`,
    )
  }
  if (constants.PROJECT_CARD_TITLE_CLASS !== 'text-card-title-sm') {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_TITLE_CLASS is "${constants.PROJECT_CARD_TITLE_CLASS}", not the small title role the 60px shoulder can hold`,
    )
  }

  // ── 7. The tab is not a control, a heading or a link ─────────────────────────────────────
  for (const needle of ['<h', '<a', '<button', 'tabIndex', 'href', 'onClick']) {
    if (count(card, needle) !== 0) {
      fail(`${CARD_FILE} carries ${needle} — the tab adds no focusable node and no heading (A9)`)
    }
  }
  const arrowAt = card.indexOf('<CardArrow')
  if (count(card, '<CardArrow') !== 1) {
    fail(
      `${CARD_FILE} mounts ${count(card, '<CardArrow')} arrows, expected exactly 1 — one link target per card`,
    )
  }
  if (arrowAt < bodyAt) {
    fail(
      `${CARD_FILE} renders the arrow before the body — the affordance sits on the card's own surface`,
    )
  }

  // ── 8. The reduced-motion reset, verbatim ────────────────────────────────────────────────
  const shippedReset =
    'motion-reduce:static motion-reduce:top-auto motion-reduce:z-auto motion-reduce:shadow-none'
  if (constants.PROJECT_CARD_RESET_CLASS !== shippedReset) {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_RESET_CLASS is "${constants.PROJECT_CARD_RESET_CLASS}", not the shipped "${shippedReset}"`,
    )
  }

  // ── 9. The folder is CSS ─────────────────────────────────────────────────────────────────
  for (const needle of [
    'ScrollTrigger',
    'gsap',
    'requestAnimationFrame(',
    'will-change',
    'use client',
  ]) {
    if (count(card, needle) !== 0) {
      fail(`${CARD_FILE} carries ${needle} — the folder is a static leaf (D-08)`)
    }
  }

  // ── 10. The runner registration and the label's uniqueness ───────────────────────────────
  if (count(runner, 'phase-folder.ts') !== 1) {
    fail(`${RUNNER_FILE} does not carry exactly one phase-folder.ts entry`)
  }
  if (count(runner, "label: 'folder'") !== 1) {
    fail(
      `${RUNNER_FILE} does not carry exactly one "label: 'folder'" — the phase's probe would print an ambiguous name`,
    )
  }

  console.log(
    `phase-folder tabHeight ${tabHeightPx} bodyPaddingTop ${bodyPaddingTop} mobileOffsets ${JSON.stringify(mobileOffsets)} steps ${JSON.stringify(mobileSteps.slice(1))} desktopStep ${desktopStep} offsets ${JSON.stringify(offsets)} surfaces tab:${count(tabTag, 'tokens.surface')} body:4 arrows ${count(card, '<CardArrow')} focusable ${count(card, 'tabIndex') + count(card, '<a') + count(card, '<button')} titleRole ${constants.PROJECT_CARD_TITLE_CLASS} radius ${tabRadius} reset ${constants.PROJECT_CARD_RESET_CLASS === shippedReset ? 'verbatim' : 'DRIFTED'}`,
  )
}
