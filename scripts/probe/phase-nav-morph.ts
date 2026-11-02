/**
 * The pill's width interpolation — v1.2 Phase 3's source half (`V12-NAV-01`, `V12-NAV-02`).
 *
 * **What this probe can and cannot claim.** A source clause cannot see an intermediate width: the
 * phase's observable is a per-frame series, and that evidence lives in
 * `scripts/probe/render-reads-nav.cjs` and `03-RENDERED-READS.json`. What this probe asserts is the
 * **precondition** the rendered read depends on, by name, so the two failures are distinguishable:
 * if a clause here is red the mechanism is gone, and if the rendered read is red while this probe is
 * green the mechanism is present but the browser did not interpolate.
 *
 * Five clause groups, each of which fails when its behaviour is wrong:
 *
 *   1. **The expanded end is a stable, content-derived length.** The base `[data-dock-nav]` rule
 *      declares `width: max-content` and does not declare `width: auto`. This replaced the previous
 *      reading of the same block — "the transition covers the width" — which was true of the shipped
 *      tree and still let the pill snap in both directions, because `auto` has no interpolation
 *      value: its resolved size comes back from the element's own animating used width.
 *   2. **The interpolation switch is on that same rule.** `interpolate-size: allow-keywords`,
 *      declared exactly once in the stylesheet and on the pill — so a copy on `:root`, which would
 *      enable keyword↔length transitions site-wide, is red here.
 *   3. **The transition still owns the width.** The same rule names
 *      `var(--dock-morph-duration)` and `var(--dock-morph-ease)` in its own `transition`, and both
 *      variables are declared. `phase-07-dock` already pins the three properties and the ease mirror;
 *      this clause pins that the rule which declares the keyword end is the rule that animates it —
 *      a `width` promoted onto some other node would leave both ends dead.
 *   4. **The two overrides that must keep winning are asserted by source order *and* specificity.**
 *      The docked rule declares `width: var(--dock-width)` and appears after the base rule; the
 *      `<768px` block declares `width: auto` for `[data-dock-state] [data-dock-nav]` and appears
 *      after both. A `max-content` tab bar below `md` is the regression this clause exists for.
 *   5. **`fitPill` keeps its two-branch contract, and the phase adds no frame loop.** The top branch
 *      writes exactly `''` — the clearance that hands the width to the keyword — the docked branch
 *      writes one capped px, and no other `nav.style.width` write exists. `requestAnimationFrame(` is
 *      absent from `src/`, so the interpolation is the stylesheet's, not a second engine's.
 *
 * It reads files as text and loads no module, so the `react-server` condition is inert; it is recorded
 * for consistency with the majority of the suite (Phase 2 precedent).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'

/** The stylesheet the morph's declared ends live in. */
const GLOBALS_FILE = 'src/globals.css'

/** The dock's own module — `fitPill`'s two branches are the write contract. */
const DOCK_FILE = 'src/components/sections/dock.tsx'

/** The tree the one-loop rule bounds. */
const SRC_DIR = 'src'

/** The expanded end's declared keyword. */
const EXPANDED_END = 'max-content'

/** The property that lets a keyword interpolate against a length. */
const INTERPOLATION_PROPERTY = 'interpolate-size'

/** Its only supported value. */
const INTERPOLATION_VALUE = 'allow-keywords'

/** The docked end's declaration — a length, read from a named variable, never a literal here. */
const DOCKED_WIDTH_DECLARATION = 'width: var(--dock-width)'

/** The mobile tab bar's own width — the stylesheet's two insets, not the content's size. */
const MOBILE_WIDTH_DECLARATION = 'width: auto'

/** The `<768px` block's selector head, as the stylesheet spells it. */
const MOBILE_SELECTOR = '[data-dock-state] [data-dock-nav]'

/** The docked state's selector head. */
const DOCKED_SELECTOR = "[data-dock-state='docked'] [data-dock-nav]"

/** The base rule's selector head. */
const BASE_SELECTOR = '[data-dock-nav]'

/** The one frame-source needle the repo's one-loop rule bans under `src/`. */
const FRAME_SOURCE = 'requestAnimationFrame('

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

/** Drops **whole** comment lines — the `phase-06-contact.ts` precedent, re-implemented. */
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

function count(text: string, needle: string): number {
  return text.split(needle).length - 1
}

/** The declared value of a CSS custom property, from comment-stripped stylesheet text. */
function cssValue(css: string, name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(css)
  if (!match) fail(`${GLOBALS_FILE} does not declare ${name}`)
  return match[1].trim()
}

/**
 * Every declaration block whose **whole selector** is `selector`, brace-matched.
 *
 * Matching by substring is not enough: the reduce belt's selector *list* begins with
 * `[data-dock-nav],`, so a substring walk would read the belt as the base rule and report the width
 * missing on a correct stylesheet. The selector is therefore compared after trimming the text
 * between the last line/brace boundary and the opening brace, which also keeps a multi-line list out
 * (its last line carries a comma, not the selector).
 */
function exactBlocks(css: string, selector: string): { at: number; body: string }[] {
  const bodies: { at: number; body: string }[] = []
  let from = css.indexOf(selector)
  while (from !== -1) {
    const open = css.indexOf('{', from + selector.length)
    if (open === -1) break
    const before = css.slice(0, open)
    const boundary = Math.max(
      before.lastIndexOf('}'),
      before.lastIndexOf('{'),
      before.lastIndexOf('\n'),
    )
    const trimmed = before.slice(boundary + 1).trim()
    let depth = 0
    let end = -1
    for (let index = open; index < css.length; index += 1) {
      if (css[index] === '{') depth += 1
      else if (css[index] === '}') {
        depth -= 1
        if (depth === 0) {
          end = index
          break
        }
      }
    }
    if (end === -1) break
    if (trimmed === selector) bodies.push({ at: from, body: css.slice(open + 1, end) })
    from = css.indexOf(selector, end)
  }
  return bodies
}

/** The first declaration block of `selector` that carries `needle`, or a named failure. */
function blockCarrying(
  selector: string,
  bodies: { at: number; body: string }[],
  needle: string,
): { at: number; body: string } {
  const found = bodies.find((candidate) => candidate.body.includes(needle))
  if (found === undefined) {
    fail(
      `${GLOBALS_FILE} declares no ${selector} block carrying ${JSON.stringify(needle)} — the rule that must win has moved or lost its declaration`,
    )
  }
  return found
}

/** One function's body, brace-matched from its signature — the shrink-free slice a clause needs. */
function functionBody(source: string, signature: string): string {
  const at = source.indexOf(signature)
  if (at === -1) fail(`${DOCK_FILE} carries no ${signature} — the docked end's measurement is gone`)
  const open = source.indexOf('{', at)
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, index)
    }
  }
  fail(`${DOCK_FILE}'s ${signature} body is unbalanced — the clause cannot read its branches`)
}

/** Every `.ts`/`.tsx` file under `dir`, as `'/'`-joined paths. */
function walk(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full.split(sep).join('/'))
  }
  return out
}

export async function run(): Promise<void> {
  const css = stripComments(read(GLOBALS_FILE))
  const dock = stripComments(read(DOCK_FILE))

  // ── 1. The expanded end is a stable, content-derived length ────────────────────────────────
  const baseBodies = exactBlocks(css, BASE_SELECTOR)
  const morphBodies = baseBodies.filter((candidate) => candidate.body.includes('transition:'))
  if (morphBodies.length !== 1) {
    fail(
      `${GLOBALS_FILE} declares ${morphBodies.length} whole-selector ${BASE_SELECTOR} rules carrying a transition, expected exactly one — the rule that animates the pill is the rule that must declare its width`,
    )
  }
  const baseBody = morphBodies[0].body
  const baseAt = morphBodies[0].at
  const widthOwners = baseBodies.filter((candidate) => /(^|[^-\w])width:/.test(candidate.body))
  if (widthOwners.length !== 1) {
    fail(
      `${GLOBALS_FILE} declares width in ${widthOwners.length} whole-selector ${BASE_SELECTOR} rules, expected exactly one — the pill's width has one home`,
    )
  }
  if (!new RegExp(`(^|[^-])width:\\s*${EXPANDED_END}\\s*;`).test(baseBody)) {
    fail(
      `${GLOBALS_FILE}'s ${BASE_SELECTOR} rule does not declare width: ${EXPANDED_END} — a self-referential keyword end (auto) cannot interpolate, so the up crossing steps`,
    )
  }
  if (/(^|[^-])width:\s*auto\s*;/.test(baseBody)) {
    fail(
      `${GLOBALS_FILE}'s ${BASE_SELECTOR} rule declares width: auto — auto resolves from the element's own animating box, which is the step this phase removed`,
    )
  }

  // ── 2. The interpolation switch, once, on the pill ────────────────────────────────────────
  if (!new RegExp(`${INTERPOLATION_PROPERTY}:\\s*${INTERPOLATION_VALUE}\\s*;`).test(baseBody)) {
    fail(
      `${GLOBALS_FILE}'s ${BASE_SELECTOR} rule does not declare ${INTERPOLATION_PROPERTY}: ${INTERPOLATION_VALUE} — a keyword end still cannot interpolate against the docked length`,
    )
  }
  if (count(css, INTERPOLATION_PROPERTY) !== 1) {
    fail(
      `${GLOBALS_FILE} declares ${INTERPOLATION_PROPERTY} ${count(css, INTERPOLATION_PROPERTY)} times, expected exactly once and on ${BASE_SELECTOR} — a copy on :root would enable keyword transitions site-wide`,
    )
  }

  // ── 3. The rule that declares the keyword end is the rule that animates it ────────────────
  const transitionAt = baseBody.indexOf('transition:')
  if (transitionAt === -1) {
    fail(`${GLOBALS_FILE}'s ${BASE_SELECTOR} rule declares no transition — the declared ends would never animate`)
  }
  const transition = baseBody.slice(transitionAt)
  for (const variable of ['var(--dock-morph-duration)', 'var(--dock-morph-ease)']) {
    if (!transition.includes(variable)) {
      fail(
        `${GLOBALS_FILE}'s ${BASE_SELECTOR} transition does not read ${variable} — the morph's declared duration/ease must be the one animating the width`,
      )
    }
  }
  if (!/(^|[^-\w])width\s+var\(--dock-morph-duration\)/.test(transition)) {
    fail(
      `${GLOBALS_FILE}'s ${BASE_SELECTOR} transition does not name width — the interpolation would land on a node that does not animate it`,
    )
  }
  const declaredDuration = cssValue(css, '--dock-morph-duration')
  const declaredEase = cssValue(css, '--dock-morph-ease')

  // ── 4. The two overrides that must keep winning, by order and by specificity ──────────────
  const dockedBodies = exactBlocks(css, DOCKED_SELECTOR)
  if (dockedBodies.length !== 1) {
    fail(`${GLOBALS_FILE} declares ${dockedBodies.length} ${DOCKED_SELECTOR} rules, expected exactly one`)
  }
  if (!dockedBodies[0].body.includes(DOCKED_WIDTH_DECLARATION)) {
    fail(
      `${GLOBALS_FILE}'s docked rule does not declare ${DOCKED_WIDTH_DECLARATION} — the docked end must stay a length, or the width has no target`,
    )
  }
  const mobileBodies = exactBlocks(css, MOBILE_SELECTOR)
  const mobile = blockCarrying(MOBILE_SELECTOR, mobileBodies, MOBILE_WIDTH_DECLARATION)
  const mobileBody = mobile.body
  const dockedAt = dockedBodies[0].at
  const mobileAt = mobile.at
  if (!(baseAt < dockedAt && dockedAt < mobileAt)) {
    fail(
      `${GLOBALS_FILE}'s source order is base ${baseAt} / docked ${dockedAt} / mobile ${mobileAt} — the docked and mobile widths must come after the base width they override`,
    )
  }
  if (mobileBody.indexOf('position: fixed') === -1) {
    fail(
      `${GLOBALS_FILE}'s ${MOBILE_SELECTOR} block does not declare position: fixed — the tab bar is not the rule the mobile width belongs to`,
    )
  }

  // ── 5. `fitPill`'s two-branch contract, and no new frame source ───────────────────────────
  const fitBody = functionBody(dock, 'function fitPill(')
  const clears = count(fitBody, "nav.style.width = ''")
  if (clears !== 2) {
    fail(
      `${DOCK_FILE}'s fitPill writes nav.style.width = '' ${clears} times, expected 2 (the mobile bar and the top state) — the clearance is what hands the width to the declared keyword`,
    )
  }
  const dockedChecks = count(fitBody, 'DOCK_STATE_DOCKED')
  if (dockedChecks !== 1) {
    fail(
      `${DOCK_FILE}'s fitPill compares ${dockedChecks} times against DOCK_STATE_DOCKED, expected exactly one branch`,
    )
  }
  const cappedWrites = count(fitBody, 'Math.min(')
  if (cappedWrites !== 1) {
    fail(`${DOCK_FILE}'s fitPill caps its docked width ${cappedWrites} times, expected exactly one`)
  }
  const widthWrites = count(dock, 'nav.style.width')
  if (widthWrites !== 3) {
    fail(
      `${DOCK_FILE} writes nav.style.width ${widthWrites} times, expected 3 (two clearances and one capped measurement) — a fourth write is a second owner of the width`,
    )
  }
  const frameSources = walk(SRC_DIR).filter((file) => stripComments(readFileSync(file, 'utf8')).includes(FRAME_SOURCE))
  if (frameSources.length !== 0) {
    fail(
      `${frameSources.length} file(s) under ${SRC_DIR}/ call ${FRAME_SOURCE} — the interpolation is the stylesheet's, and the repo has one loop: ${frameSources.join(', ')}`,
    )
  }

  console.log(
    `phase-nav-morph expanded ${EXPANDED_END} interpolation ${INTERPOLATION_PROPERTY}:${INTERPOLATION_VALUE} docked ${DOCKED_WIDTH_DECLARATION} mobile ${MOBILE_WIDTH_DECLARATION} order base<docked<mobile ${baseAt < dockedAt && dockedAt < mobileAt} duration ${declaredDuration} ease ${JSON.stringify(declaredEase)} fitPill clears ${clears} capped ${cappedWrites} widthWrites ${widthWrites} frameSources ${frameSources.length}`,
  )
}
