/**
 * Phase 5's committed evidence — V12-FOLDER-01…04, the folder's anatomy and the stack it sits in.
 *
 * The rendered read (`scripts/probe/render-reads-folder.cjs`) proves the shape at 1440 and at 390.
 * This probe proves the **mechanism** that shape rests on, so a later edit cannot undo it while the
 * browser read is not being run:
 *
 *    1. The spec's `components.projectCard.tab` row exists and agrees with the stylesheet and with the
 *       drawn silhouette — the tab's height, its flush inset, the path's `viewBox`, and the path
 *       itself, asserted **by command**: a straight vertical left side, a rounded top-left `Q`, a flat
 *       top, a convex `Q` out of the top, the straight diagonal chamfer at 45° and its sharp point on
 *       the base line, closed by `Z`. No box radius is left on the tab. The body's top padding is the
 *       spec's.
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
 *       once — through `tokens.tabFill` on the `currentColor` fill, the `text-` mirror of the variant's
 *       `bg-` surface, with that colour token declared in the stylesheet — and the body's four variant
 *       keys are the other carrier: exactly one paint per shape, and the removed fillet's second paint
 *       has no replacement.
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

/** One command of a drawn SVG path, with its numeric arguments in order. */
type PathStep = { command: string; values: number[] }

/**
 * Splits an SVG path into its command letter/argument pairs.
 *
 * The silhouette is asserted **by geometry** — which segments exist, in which order, with which
 * numbers — rather than as one brittle string comparison: a swapped command or a lost straight edge
 * fails by name, and a malformed argument lands as a `NaN` that the caller rejects. The command
 * alphabet covers every curve a path can draw (`C`, `S`, `A`, `T`) so **no curve can hide inside a
 * previous command's arguments**: a base fillet reintroduced as `C`/`S` becomes its own step and
 * breaks the grammar by name.
 */
function pathSteps(d: string): PathStep[] {
  const steps: PathStep[] = []
  const pattern = /([MLQCSATZ])([^MLQCSATZ]*)/g
  let match: RegExpExecArray | null = pattern.exec(d)
  while (match !== null) {
    const args = match[2].trim()
    steps.push({
      command: match[1],
      values: args === '' ? [] : args.split(/[\s,]+/).map(Number),
    })
    match = pattern.exec(d)
  }
  return steps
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
  const tabHeightPx = px(tabHeight)
  if (tabRow.height !== tabHeight) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.height is "${tabRow.height}", not ${GLOBALS_FILE}'s --project-card-tab-height "${tabHeight}"`,
    )
  }
  const bodyRadius = cssValue(css, '--radius-project-card')
  if (tabRow.bodyRadius !== bodyRadius) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.bodyRadius is "${tabRow.bodyRadius}", not ${GLOBALS_FILE}'s --radius-project-card "${bodyRadius}" — the body keeps the card's radius on its three rounded corners`,
    )
  }
  if (tabRow.inset !== '0') {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.inset is "${tabRow.inset}", not "0" — the tab is flush with the card's left edge`,
    )
  }
  // The tab's silhouette is a **drawn profile**, not a box radius: a `border-radius` on the top-right
  // produces a quarter-ellipse falling into a vertical right edge, which is a cap on a box rather than
  // the folder's diagonal chamfer. The spec records the path and the probe pins the constants to it
  // byte for byte, then asserts its commands by geometry below.
  if (tabRow.silhouette !== 'svg path') {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.silhouette is "${tabRow.silhouette}", not "svg path" — the shoulder's shape is unrecorded`,
    )
  }
  if (tabRow.viewBox !== constants.PROJECT_CARD_TAB_VIEWBOX) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.viewBox is "${tabRow.viewBox}", not the constants module's "${constants.PROJECT_CARD_TAB_VIEWBOX}"`,
    )
  }
  if (tabRow.path !== constants.PROJECT_CARD_TAB_PATH) {
    fail(
      `${SPEC_JSON}'s components.projectCard.tab.path is "${tabRow.path}", not the constants module's "${constants.PROJECT_CARD_TAB_PATH}" — the drawn silhouette would drift from the approved shape`,
    )
  }
  // The user space is the tab's own band: 60 units of `y` for the 60px tab, so the base line can sit
  // exactly on the body's top edge.
  if (constants.PROJECT_CARD_TAB_VIEWBOX !== `0 0 300 ${tabHeightPx}`) {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_TAB_VIEWBOX is "${constants.PROJECT_CARD_TAB_VIEWBOX}", not "0 0 300 ${tabHeightPx}" — the profile must span the tab's full height`,
    )
  }
  const profile = pathSteps(constants.PROJECT_CARD_TAB_PATH)
  const profileCommands = profile.map((step) => step.command).join(' ')
  // The grammar is the shape's order in one line: move, straight left side, rounded top-left, flat
  // top, convex corner, straight chamfer, close. The seventh command is `Z`, so **no curve follows the
  // chamfer** — a base fillet would have to arrive as a `Q`/`C`/`S` step here and would be red.
  if (profileCommands !== 'M L Q L Q L Z') {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_TAB_PATH runs the command sequence "${profileCommands}", not "M L Q L Q L Z" — the profile is a move, a straight left side, a rounded top-left, a flat top, a convex corner, a straight diagonal chamfer that lands on the base line, and a close; any curve after the chamfer is the concave S-bend this shape rejects`,
    )
  }
  if (profile.some((step) => step.values.some((value) => !Number.isFinite(value)))) {
    fail(`${CONSTANTS_FILE}'s PROJECT_CARD_TAB_PATH carries a non-numeric argument`)
  }
  const [origin, leftSide, topLeftCorner, flatTop, rampEntry, ramp, closePath] = profile
  const numbers = (step: (typeof profile)[number]): string => step.values.join(' ')
  if (numbers(origin) !== '0 60') {
    fail(
      `${CONSTANTS_FILE}'s path starts with "M ${numbers(origin)}", not "M 0 60" — the profile does not begin on the base line's left end`,
    )
  }
  // The close walks the base line back to `M`'s own height, so the base is flat on the body's edge
  // without a drawn segment: the chamfer's foot *is* the other end of it.
  if (origin.values[1] !== tabHeightPx) {
    fail(
      `${CONSTANTS_FILE}'s path starts at y ${origin.values[1]}, not the tab's own ${tabHeightPx}px base — the close would not run flat along the body's top edge`,
    )
  }
  if (leftSide.command !== 'L' || numbers(leftSide) !== `0 16`) {
    fail(
      `${CONSTANTS_FILE}'s path's second step is "${leftSide.command} ${numbers(leftSide)}", not "L 0 16" — the left side is not one straight vertical line rising from the base`,
    )
  }
  if (
    topLeftCorner.command !== 'Q' ||
    numbers(topLeftCorner) !== '0 0 16 0' ||
    topLeftCorner.values[3] !== flatTop.values[1]
  ) {
    fail(
      `${CONSTANTS_FILE}'s top-left corner is "${topLeftCorner.command} ${numbers(topLeftCorner)}", not "Q 0 0 16 0" — the left side does not join the top edge through a rounded corner`,
    )
  }
  if (flatTop.command !== 'L' || flatTop.values[1] !== topLeftCorner.values[3]) {
    fail(
      `${CONSTANTS_FILE}'s top edge is "${flatTop.command} ${numbers(flatTop)}" — it is not a straight, flat line at the top-left corner's own height`,
    )
  }
  if (flatTop.values[0] <= topLeftCorner.values[2]) {
    fail(
      `${CONSTANTS_FILE}'s flat top ends at ${flatTop.values[0]}, not to the right of the corner's ${topLeftCorner.values[2]} — the top edge does not run flat before the ramp`,
    )
  }
  // The convex corner: a `Q` whose control point sits **on** the flat top (so the flat edge leaves it
  // horizontally) and whose end falls below that line and to its right. Its end tangent is the line
  // from the control point to the end, and that tangent is exactly 45° — the chamfer leaves the curve
  // in the same direction it continues.
  if (
    rampEntry.command !== 'Q' ||
    rampEntry.values[1] !== flatTop.values[1] ||
    rampEntry.values[0] <= flatTop.values[0] ||
    rampEntry.values[3] <= flatTop.values[1]
  ) {
    fail(
      `${CONSTANTS_FILE}'s ramp entry is "${rampEntry.command} ${numbers(rampEntry)}" — it is not the convex bend out of the flat top into the ramp`,
    )
  }
  const entryRun = rampEntry.values[2] - rampEntry.values[0]
  const entryRise = rampEntry.values[3] - rampEntry.values[1]
  if (entryRun !== entryRise) {
    fail(
      `${CONSTANTS_FILE}'s convex corner leaves the flat top at run ${entryRun} / rise ${entryRise}, not a 45° tangent — the chamfer would start on a kink`,
    )
  }
  // The chamfer is **one straight segment**: it descends to the right, its slope is exactly 45°, and
  // its end sits on the base line — a sharp point, since the `Z` then runs flat from it back to `M`.
  if (
    ramp.command !== 'L' ||
    ramp.values[0] <= rampEntry.values[2] ||
    ramp.values[1] <= rampEntry.values[3]
  ) {
    fail(
      `${CONSTANTS_FILE}'s chamfer is "${ramp.command} ${numbers(ramp)}" — it is not a straight diagonal descending to the right out of the convex corner`,
    )
  }
  const chamferRun = ramp.values[0] - rampEntry.values[2]
  const chamferRise = ramp.values[1] - rampEntry.values[3]
  if (chamferRun !== chamferRise) {
    fail(
      `${CONSTANTS_FILE}'s chamfer runs ${chamferRun} / rises ${chamferRise}, not a 45° diagonal — the ramp is not the approved straight segment`,
    )
  }
  if (ramp.values[1] !== tabHeightPx) {
    fail(
      `${CONSTANTS_FILE}'s chamfer ends at y ${ramp.values[1]}, not the tab's own ${tabHeightPx}px base — the ramp does not end in a sharp point on the base line`,
    )
  }
  // Nothing sits between the chamfer and the close: this is the clause the rejected S-bend broke. A
  // concave fillet would push the chamfer off the base line and insert a curve before `Z`.
  if (profile[profile.length - 2] !== ramp || profile[profile.length - 1] !== closePath) {
    fail(
      `${CONSTANTS_FILE}'s profile carries a step between the chamfer and the close — the base must be the bare closing line, with no concave fillet or reversed corner`,
    )
  }
  if (closePath.command !== 'Z' || closePath.values.length !== 0) {
    fail(`${CONSTANTS_FILE}'s PROJECT_CARD_TAB_PATH does not close with a bare "Z"`)
  }
  if (constants.PROJECT_CARD_TAB_CLASS.includes('rounded-')) {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_TAB_CLASS still carries a box radius — the tab's silhouette is the drawn path, and a radius would fill the notch above the ramp`,
    )
  }
  if (card.includes('[data-project-shoulder')) {
    fail(`${CARD_FILE} still renders the removed shoulder/fillet pair`)
  }
  // The path reaches the painted shape: the tab's own `<svg>` carries the constants, the box, the
  // non-uniform stretch and the `currentColor` fill, and the `<path>` carries the same `d`.
  const tabOpeningTag = openingTagAround(card, 'data-project-tab')
  for (const [label, needle] of [
    ['the drawn profile', 'd={PROJECT_CARD_TAB_PATH}'],
    ['the user space', 'viewBox={PROJECT_CARD_TAB_VIEWBOX}'],
    ['the non-uniform stretch', 'preserveAspectRatio="none"'],
    ['the currentColor fill', 'fill="currentColor"'],
    ['the decorative flag', 'aria-hidden="true"'],
  ] as const) {
    if (count(card, needle) !== 1) {
      fail(
        `${CARD_FILE} does not carry ${label} exactly once — the tab's silhouette would not be painted`,
      )
    }
  }
  if (constants.PROJECT_CARD_TAB_SVG_CLASS.indexOf('absolute inset-0') === -1) {
    fail(`${CONSTANTS_FILE}'s PROJECT_CARD_TAB_SVG_CLASS does not cover the tab's box`)
  }
  if (constants.PROJECT_CARD_TAB_LABEL_CLASS.indexOf('z-10') === -1) {
    fail(
      `${CONSTANTS_FILE}'s PROJECT_CARD_TAB_LABEL_CLASS does not lift the label above the silhouette — the drawn shape would paint over the number and the name`,
    )
  }
  if (count(card, `${constants.PROJECT_CARD_TAB_PATH_ATTR}={''}`) !== 1) {
    fail(
      `${CARD_FILE} does not paint the profile on exactly one ${constants.PROJECT_CARD_TAB_PATH_ATTR} node — the rendered read addresses the silhouette by it`,
    )
  }
  if (count(tabOpeningTag, 'PROJECT_CARD_TAB_LABEL_CLASS') !== 0) {
    fail(`${CARD_FILE}'s tab element carries the label class itself — the label's stack belongs to the label`)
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
  // The fillet element was removed, so the folder has exactly two paint carriers: the tab's drawn
  // silhouette, filled with `currentColor` from the variant's `tabFill`, and the body, which reaches
  // its own surface through the closed `cva`, one key per variant (asserted below, key by key). The
  // tab's own opening tag is scoped, so dropping the fill from the shoulder cannot be masked by the
  // body's four variant keys, and the single in-file occurrence is what keeps the removed fillet from
  // returning as a second paint. The tab reads **no** `tokens.surface`: a background behind the drawn
  // path would paint the notch above the ramp with the surface colour, which is the whole defect.
  const tabTag = openingTagAround(card, 'data-project-tab')
  if (count(tabTag, 'tokens.tabFill') !== 1) {
    fail(
      `${CARD_FILE}'s tab paints tokens.tabFill ${count(tabTag, 'tokens.tabFill')} time(s), expected exactly 1 — the drawn silhouette would lose the variant's surface`,
    )
  }
  if (count(card, 'tokens.tabFill') !== 1) {
    fail(
      `${CARD_FILE} reads tokens.tabFill ${count(card, 'tokens.tabFill')} time(s), expected exactly 1 (the tab) — the body's surface comes through cardVariants, and the removed fillet must not return as a second carrier`,
    )
  }
  if (count(card, 'tokens.surface') !== 0) {
    fail(
      `${CARD_FILE} reads tokens.surface ${count(card, 'tokens.surface')} time(s), expected 0 — the tab paints the drawn path, and a surface class behind it would fill the notch above the ramp`,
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
  // The tab's fill is the `text-` mirror of the same variant's `bg-` surface — that equality is what
  // keeps the tab and the body one continuous surface — and the token it names is declared, so a
  // renamed or absent colour cannot leave the silhouette unpainted.
  for (const key of [0, 1, 2, 3] as const) {
    const variant = constants.PROJECT_CARD_VARIANTS[key]
    const mirror = variant.surface.replace('bg-', 'text-')
    if (variant.tabFill !== mirror) {
      fail(
        `${CONSTANTS_FILE}'s PROJECT_CARD_VARIANTS[${key}].tabFill is "${variant.tabFill}", not "${mirror}" — the tab and the body would stop sharing one surface`,
      )
    }
    const token = `--color-${variant.tabFill.replace('text-', '')}`
    if (!new RegExp(`${token}\\s*:`).test(css)) {
      fail(
        `${GLOBALS_FILE} declares no ${token} — PROJECT_CARD_VARIANTS[${key}].tabFill would fill with nothing`,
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
    `phase-folder tabHeight ${tabHeightPx} bodyPaddingTop ${bodyPaddingTop} mobileOffsets ${JSON.stringify(mobileOffsets)} steps ${JSON.stringify(mobileSteps.slice(1))} desktopStep ${desktopStep} offsets ${JSON.stringify(offsets)} silhouette ${profileCommands} steps ${profile.length} tip ${numbers(ramp)} viewBox "${constants.PROJECT_CARD_TAB_VIEWBOX}" paint tab:${count(tabTag, 'tokens.tabFill')} body:4 arrows ${count(card, '<CardArrow')} focusable ${count(card, 'tabIndex') + count(card, '<a') + count(card, '<button')} titleRole ${constants.PROJECT_CARD_TITLE_CLASS} bodyRadius ${bodyRadius} reset ${constants.PROJECT_CARD_RESET_CLASS === shippedReset ? 'verbatim' : 'DRIFTED'}`,
  )
}
