/**
 * The boot's contract — V12-BOOT-01 and V12-BOOT-02, the "every load" and "a real preload" halves.
 *
 * Nine clauses, each a property the phase's architecture depends on, and each able to fail on its
 * own:
 *
 *   1. **the gate has no memory.** `layout.tsx`'s `ENTRANCE_GATE_SCRIPT` writes `play`
 *      unconditionally, carries no storage read, and keeps the self-heal timer. The script is read as
 *      its own literal (the template between the backticks), so a storage read anywhere else in the
 *      file cannot hide behind it.
 *   2. **no storage on the boot surface.** The curtain leaf and the pre-paint gate carry zero
 *      `setItem(`, `getItem(`, `sessionStorage`, `localStorage` and no `portfolio_visited`. This is
 *      the clause `phase-04-entrance` also re-expresses; it lives here too because it is the phase's
 *      first requirement, not a corollary of the timeline's shape.
 *   3. **the session hooks are gone.** `src/hooks/use-first-visit.ts` and `use-first-visit-sync.ts`
 *      do not exist — the storage strategy was removed rather than left dormant.
 *   4. **the readiness set is measured, not assumed.** `boot-readiness.ts` reads
 *      `document.fonts.status`, the `[data-hero-layer]` nodes with an inline mask, and the engine's
 *      root class, and takes its counts and both timings from `ENTRANCE_HOLD`.
 *   5. **the ceiling is bounded and the self-heal is derived past it.** `ENTRANCE_HOLD.ceilingMs` is
 *      a positive number no larger than {@link MAX_HOLD_CEILING_MS}, the poll is shorter than it, and
 *      `ENTRANCE_GATE_SAFETY_MS` is an expression over the ceiling and the choreography rather than a
 *      transcribed number — so the self-heal can never cut a hold + wipe.
 *   6. **the timeline is built paused and released only by the wait.** `gsap.timeline(` carries
 *      `paused: true`, `awaitBootReadiness(` appears exactly once and its argument body contains the
 *      file's only `play()`.
 *   7. **reduced motion waits on nothing.** The `if (reducedMotion)` early return precedes the call to
 *      `awaitBootReadiness(` in the callback, so a reduce visitor never enters the hold.
 *   8. **the gate is released by the entrance.** No visit test survives, and
 *      `dataset.entrance = ENTRANCE_SKIP` is written from the function wired as `onComplete`.
 *   9. **the spec says every load.** `entranceSequence.rules[0]` states the every-load contract in the
 *      spec's own words (no `sessionStorage` in it), and `steps[0].what` names the readiness set while
 *      keeping the curtain duration as its first `NNNms` — the value `hero-constants.ts` must declare.
 *  10. **the exit is gated on both inputs.** The readiness module reads the counter's completion and
 *      the beat after it, and the leaf feeds the ticker's `onComplete` into that marker. The counter
 *      duration plus the beat is asserted not to exceed the ceiling, because a ceiling release that
 *      arrives mid-count is exactly the owner's "it leaves before 100" report.
 *
 * It reads files as **text** with `node:fs` and never imports anything under `src/` (Pitfall 10): the
 * readiness module touches `document`, and the leaf imports React and GSAP.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ENTRANCE_FILE = 'src/components/sections/entrance-screen.tsx'
const READINESS_FILE = 'src/components/sections/boot-readiness.ts'
const CONSTANTS_FILE = 'src/components/sections/hero-constants.ts'
const LAYOUT_FILE = 'src/app/[locale]/layout.tsx'
const SPEC_JSON = 'docs/mockup-spec.json'

/** The two hooks the gate used to live in. */
const SESSION_HOOK_FILES: readonly string[] = [
  'src/hooks/use-first-visit.ts',
  'src/hooks/use-first-visit-sync.ts',
]

/** The storage surface no boot file may carry. */
const STORAGE_NEEDLES: readonly string[] = [
  'setItem(',
  'getItem(',
  'sessionStorage',
  'localStorage',
  'portfolio_visited',
]

/**
 * The largest hold the phase accepts, in milliseconds. A ceiling is only a bound if it is *small*;
 * this pin is what stops a later edit turning "bounded" into "however long the network takes".
 */
const MAX_HOLD_CEILING_MS = 3000

/** The most a poll may wait between reads — beyond this the hold stops reading like a preload. */
const MAX_HOLD_POLL_MS = 100

/** How much of the constants file to read after the self-heal declaration when checking its terms. */
const SAFETY_EXPRESSION_WINDOW_CHARS = 200

/** The frame source the phase still forbids — phrased on the invocation form, not the bare name. */
const FRAME_SOURCE = 'requestAnimationFrame('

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

/** The backticked body of `const NAME = \`…\`` in a source text, or a named failure. */
function templateLiteral(source: string, name: string): string {
  const head = `const ${name} = \``
  const at = source.indexOf(head)
  if (at < 0) fail(`${LAYOUT_FILE} declares no ${name} template literal`)
  const start = at + head.length
  const end = source.indexOf('`', start)
  if (end < 0) fail(`${name}'s template literal is unterminated`)
  return source.slice(start, end)
}

/** The balanced argument body of the single `head` call in a source text. */
function singleCallArg(source: string, head: string): string {
  const at = source.indexOf(head)
  if (at < 0) fail(`no ${head} call found`)
  let depth = 0
  let i = at + head.length - 1
  const start = i
  while (i < source.length) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === '(') depth++
    if (ch === ')') {
      depth--
      if (depth === 0) return source.slice(start + 1, i)
    }
    i++
  }
  fail(`the ${head} call is unbalanced`)
}

export async function run(): Promise<void> {
  const entrance = stripComments(read(ENTRANCE_FILE))
  const layout = stripComments(read(LAYOUT_FILE))
  const readiness = stripComments(read(READINESS_FILE))
  const constants = stripComments(read(CONSTANTS_FILE))

  // 1. The gate has no memory.
  const gateScript = templateLiteral(layout, 'ENTRANCE_GATE_SCRIPT')
  if (!gateScript.includes("dataset.entrance='play'")) {
    fail(
      `the pre-paint gate does not write play unconditionally — every load must show the curtain (V12-BOOT-01)`,
    )
  }
  const gateStorage = STORAGE_NEEDLES.filter((needle) => gateScript.includes(needle))
  if (gateStorage.length > 0) {
    fail(
      `the pre-paint gate still reads storage (${gateStorage.join(', ')}) — no key may decide whether the boot runs (V12-BOOT-01)`,
    )
  }
  for (const needle of ['setTimeout', 'ENTRANCE_GATE_SAFETY_MS})']) {
    if (!gateScript.includes(needle)) {
      fail(
        `the pre-paint gate lost its self-heal needle ${needle} — a stalled client would stay covered (WR-02)`,
      )
    }
  }

  // 2. No storage on the boot surface.
  for (const file of [ENTRANCE_FILE, LAYOUT_FILE]) {
    const body = file === ENTRANCE_FILE ? entrance : layout
    const surviving = STORAGE_NEEDLES.filter((needle) => body.includes(needle))
    if (surviving.length > 0) {
      fail(
        `${file} still touches storage (${surviving.join(', ')}) — nothing is read from or written to storage to decide the boot (V12-BOOT-01)`,
      )
    }
  }

  // 3. The session hooks are gone.
  for (const file of SESSION_HOOK_FILES) {
    if (existsSync(join(process.cwd(), file))) {
      fail(
        `${file} still exists — the first-visit storage strategy must be removed, not left dormant (V12-BOOT-01)`,
      )
    }
  }

  // 4. The readiness set is measured, not assumed.
  for (const needle of [
    'document.fonts.status',
    "'[data-hero-layer]'",
    'maskImage',
    'classList.contains',
    'ENTRANCE_HOLD.ceilingMs',
    'ENTRANCE_HOLD.pollMs',
    'ENTRANCE_HOLD.layerCount',
    'ENTRANCE_HOLD.maskedLayerCount',
  ]) {
    if (!readiness.includes(needle)) {
      fail(
        `${READINESS_FILE} does not read ${needle} — the readiness set must be measured, member by member (V12-BOOT-02)`,
      )
    }
  }
  if (count(readiness, FRAME_SOURCE) !== 0) {
    fail(
      `${READINESS_FILE} starts a hand-rolled frame source (found "${FRAME_SOURCE}") — the wait polls with setTimeout`,
    )
  }

  // 5. The ceiling is bounded and the self-heal is derived past it.
  const ceilingMatch = /ceilingMs:\s*(\d+)/.exec(constants)
  const pollMatch = /pollMs:\s*(\d+)/.exec(constants)
  if (!ceilingMatch || !pollMatch) {
    fail(`${CONSTANTS_FILE} does not declare both \`ceilingMs\` and \`pollMs\` in ENTRANCE_HOLD`)
  }
  const ceilingMs = Number(ceilingMatch[1])
  const pollMs = Number(pollMatch[1])
  if (ceilingMs <= 0 || ceilingMs > MAX_HOLD_CEILING_MS) {
    fail(
      `the hold ceiling is ${ceilingMs}ms, outside 1..${MAX_HOLD_CEILING_MS} — the hold must be bounded, not "however long the network takes" (V12-BOOT-02)`,
    )
  }
  if (pollMs <= 0 || pollMs > MAX_HOLD_POLL_MS) {
    fail(
      `the hold poll is ${pollMs}ms, outside 1..${MAX_HOLD_POLL_MS} — a slow poll is a timer wearing a readiness costume`,
    )
  }
  const safetyAt = constants.indexOf('ENTRANCE_GATE_SAFETY_MS =')
  if (safetyAt < 0) fail(`${CONSTANTS_FILE} no longer declares ENTRANCE_GATE_SAFETY_MS`)
  const safetyExpression = constants.slice(safetyAt, safetyAt + SAFETY_EXPRESSION_WINDOW_CHARS)
  for (const needle of ['ENTRANCE_HOLD.ceilingMs', 'ENTRANCE_CHOREOGRAPHY_MS']) {
    if (!safetyExpression.includes(needle)) {
      fail(
        `ENTRANCE_GATE_SAFETY_MS does not derive from ${needle} — a transcribed bound can drift under a full hold (WR-02)`,
      )
    }
  }

  // 6. The timeline is built paused, and its only play() is inside the wait.
  const timelineArgs = singleCallArg(entrance, 'gsap.timeline(')
  if (!timelineArgs.includes('paused: true')) {
    fail(
      `${ENTRANCE_FILE}'s timeline is not built paused — the choreography would start before the readiness set holds (V12-BOOT-02)`,
    )
  }
  if (count(entrance, 'awaitBootReadiness(') !== 1) {
    fail(
      `${ENTRANCE_FILE} calls awaitBootReadiness( ${count(entrance, 'awaitBootReadiness(')} times, expected exactly one hold per build`,
    )
  }
  const releaseBody = singleCallArg(entrance, 'awaitBootReadiness(')
  if (!releaseBody.includes('timeline.play()')) {
    fail(
      `${ENTRANCE_FILE}'s readiness callback does not play the timeline — the curtain would hold until the self-heal`,
    )
  }
  if (count(entrance, 'timeline.play()') !== 1) {
    fail(
      `${ENTRANCE_FILE} plays the timeline ${count(entrance, 'timeline.play()')} times, expected one release site — a second play site bypasses the hold`,
    )
  }

  // 7. Reduced motion waits on nothing.
  const reduceAt = entrance.indexOf('if (reducedMotion)')
  const waitAt = entrance.indexOf('awaitBootReadiness(')
  if (reduceAt < 0) {
    fail(
      `${ENTRANCE_FILE} carries no reduced-motion branch — the fold must never wait on the readiness set`,
    )
  }
  if (reduceAt > waitAt) {
    fail(
      `${ENTRANCE_FILE} reaches awaitBootReadiness( before the reduced-motion branch — a reduce visitor would be held (V12-BOOT-03)`,
    )
  }

  // 8. The gate is released by the entrance, never by a visit.
  for (const needle of ['hasVisited', 'portfolio_visited', 'VISITED_KEY']) {
    if (entrance.includes(needle)) {
      fail(
        `${ENTRANCE_FILE} still carries ${needle} — no visit test may decide the boot (V12-BOOT-01)`,
      )
    }
  }
  if (!entrance.includes('onComplete: releaseGate')) {
    fail(
      `${ENTRANCE_FILE} does not wire releaseGate as an onComplete — the gate must be released by the entrance having played`,
    )
  }

  // 9. The spec says every load.
  const parsed = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture: {
      entranceSequence: { steps: { at: string; what: string }[]; rules: string[] }
    }
  }
  const sequence = parsed.interactionArchitecture.entranceSequence
  const everyLoadRule = sequence.rules[0]
  if (!/every load/i.test(everyLoadRule) || /sessionStorage/i.test(everyLoadRule)) {
    fail(
      `the spec's entranceSequence.rules[0] does not state the every-load contract: "${everyLoadRule}"`,
    )
  }
  const holdStep = sequence.steps[0].what
  if (!/readiness/i.test(holdStep)) {
    fail(
      `the spec's first entrance step does not name the readiness hold: "${holdStep}" — the spec and the code must move together`,
    )
  }
  const curtainMs = /(\d+)ms/.exec(holdStep)?.[1]
  if (curtainMs === undefined || !constants.includes(`curtainMs: ${curtainMs}`)) {
    fail(
      `the spec's first entrance step carries no curtain duration the constants declare (read "${curtainMs ?? 'none'}")`,
    )
  }

  // 10. The exit is gated on both inputs, and the counter's budget cannot outlive the ceiling.
  for (const needle of ['markBootProgressComplete', 'ENTRANCE_HOLD.progressBeatMs']) {
    if (!readiness.includes(needle)) {
      fail(
        `${READINESS_FILE} does not read ${needle} — the release is gated on the counter completing, not only on the readiness set`,
      )
    }
  }
  if (!entrance.includes('onComplete={markBootProgressComplete}')) {
    fail(
      `${ENTRANCE_FILE} does not feed the counter's completion into markBootProgressComplete — the percentage would never gate the exit`,
    )
  }
  if (!entrance.includes('ENTRANCE_HOLD.progressMs')) {
    fail(
      `${ENTRANCE_FILE} does not take the counter's duration from ENTRANCE_HOLD.progressMs — the number would drift from the release budget`,
    )
  }
  const progressMatch = /progressMs:\s*(\d+)/.exec(constants)
  const beatMatch = /progressBeatMs:\s*(\d+)/.exec(constants)
  if (!progressMatch || !beatMatch) {
    fail(
      `${CONSTANTS_FILE} does not declare both \`progressMs\` and \`progressBeatMs\` in ENTRANCE_HOLD — the counter's exit contract is unrecorded`,
    )
  }
  const progressBudgetMs = Number(progressMatch[1]) + Number(beatMatch[1])
  if (progressBudgetMs > ceilingMs) {
    fail(
      `the counter plus its beat is ${progressBudgetMs}ms, past the ${ceilingMs}ms ceiling — a ceiling release would cut the count before 100 is seen`,
    )
  }

  console.log(
    `phase-01-boot gate play-only storage 0 hooks 0 ceiling ${ceilingMs}ms poll ${pollMs}ms readiness 3/3 progress ${progressMatch[1]}+${beatMatch[1]}ms paused true spec every-load`,
  )
}
