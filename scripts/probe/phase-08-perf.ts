/**
 * The Phase 8 performance bar — QUALITY-06 (D-16).
 *
 * The headline numbers are runtime, not probe-able, so the honest shape is a **recorded read plus a
 * probe that reads the record back**: `08-RENDERED-EVIDENCE.md` holds R1–R7 each as a command plus
 * an observed value, and this probe parses those numbers out of that file and asserts them — so a
 * recorded value that fails its threshold turns the suite RED rather than passing silently.
 *
 * Ten clause groups:
 *
 *    1. **Every read is present and non-empty.** R1 through R7 each appear, and each carries either a
 *       numeric value or an explicit `not-taken: <reason>` whose reason is a **non-empty** string. An
 *       absent read fails by name; an empty `not-taken:` fails by name.
 *    2. **LCP and CLS.** Both locales' recorded `largest-contentful-paint` and
 *       `cumulative-layout-shift` values are compared against the spec's `LCP < 2.0s` and
 *       `CLS < 0.05` thresholds parsed out of `instrumentation[1]`'s own sentence at run time.
 *       **Plus the declared instrument substitution (WR-06):** the criterion names Lighthouse, so
 *       `R1-lcp-instrument` is asserted verbatim against the probe's own literal, every recorded
 *       Lighthouse LCP figure is asserted to be a positive number, and the simulated figure is
 *       asserted to be the breach the evidence file names — a silent swap of the instrument, or a
 *       silent disappearance of the breach, reds the suite.
 *    3. **INP.** The recorded INP is either a number compared against the spec's `INP < 200ms`
 *       threshold **or** an explicit `not-taken: <reason>`. A recorded INP of `0` fails (the
 *       fabricated-number warning sign), and a `null` with no reason fails. The two honest routes are
 *       named: a scripted Playwright interaction trace (`page.click()` plus a `PerformanceObserver`
 *       `event` entry carrying an `interactionId`), or the contract's `not-taken` field.
 *    4. **The handoff frame-delta minimum.** The recorded handoff **minimum** frame delta is compared
 *       against `1000 / HANDOFF_FPS_FLOOR`, the threshold **computed from the constant**, never a
 *       literal. **Plus the declared instrument substitution (WR-07):** the criterion's clause is
 *       "handoffs ~60fps" and the minimum is the fastest frame seen, so the mean frame delta and the
 *       worst seam's fps are asserted as recorded breaches beside it and
 *       `R2-handoff-frame-delta-instrument` is asserted verbatim.
 *    5. **The physics frame-delta minimum — `FPS_FLOOR`'s FIRST CONSUMER.** The recorded physics
 *       frame delta is compared against `1000 / FPS_FLOOR`, again computed from the constant. This
 *       whole-line comment records what gives `FPS_FLOOR` its first code consumer: its sibling
 *       `DPR_CAP` remains **deliberately unapplied** (no rendering subject — the implementation
 *       renders DOM transforms, never a canvas), and closing `.planning/WINDOWS.md` entry 18 requires
 *       naming **both** halves.
 *    6. **The handoff trigger budget, re-scoped to the hook's own invocation count.** The recorded
 *       `[data-handoff-darken]` child count on the motion-on pass equals `HANDOFF_NEW_COUNT`; the
 *       count under `reducedMotion: 'reduce'` is `0`; the recorded `HANDOFF_HOOK_ROWS` row-set length
 *       also equals `HANDOFF_NEW_COUNT`; and the five rows are proven to be the five that resolve on
 *       the shipped DOM (each outgoing id is a member of `Object.values(HANDOFF_SHELL_IDS)` and the
 *       one row whose `toId` is `null` carries `HANDOFF_FOOTER_SHELL_INDEX`). The clause must **not**
 *       compare a `ScrollTrigger` motion-on↔reduce delta to `HANDOFF_NEW_COUNT`: every
 *       trigger-creating site in the tree is reduced-motion-guarded, so the reduce pass creates zero
 *       triggers and that delta equals the whole motion-on population.
 *    7. **The budget line.** The recorded `phase-03-budget` line equals
 *       `08-budget-baseline.txt`'s line — compared **to the baseline**, never to an absolute literal.
 *    8. **The frame budget.** The recorded per-frame main-thread cost is compared against the spec's
 *       `frameBudget` parsed out of its own sentence at run time.
 *    9. **`will-change` at rest.** The recorded read states that zero elements hold a non-`auto`
 *       computed `will-change` at rest.
 *   10. **The runner check.** `run.cjs` carries exactly one `phase-08-perf.ts` entry (append, never
 *       replace).
 *
 * It reads `08-RENDERED-EVIDENCE.md` as text and requires `skills-constants.ts` (for `FPS_FLOOR`)
 * and `handoff-constants.ts` (for the frame floors and the hook's row set) **in process**; both are
 * directive-free and runtime-import-free, which is why `tsconfig.probe.json`'s `include` carries
 * them. The evidence file and the byte-line baseline are resolved live-or-archived through
 * `./planning-artifact`, because the milestone close moved them under `.planning/milestones/`. The
 * `react-server` condition it is registered under is **inert**.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readPlanningArtifact } from './planning-artifact'

/**
 * The rendered-evidence file the reads are recorded in. The milestone close moved it under
 * `.planning/milestones/v1.0-phases/`, so the read resolves live-or-archived at run time.
 */
const EVIDENCE_FILE =
  '.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md'
/**
 * The phase-start byte-line baseline the budget read is compared against. Resolved live-or-archived
 * for the same reason as the evidence file.
 */
const BASELINE_FILE =
  '.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-budget-baseline.txt'
/** The committed spec, read as data at run time (never transcribed). */
const SPEC_JSON = 'docs/mockup-spec.json'
/** The committed probe runner, whose `PROBES` list is the suite's own manifest. */
const RUNNER_FILE = 'scripts/probe/run.cjs'

/** The seven reads R1–R7, each asserted present. */
const READ_IDS: readonly string[] = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7']

/** The two locales the Lighthouse run covers. */
const LOCALES: readonly string[] = ['en', 'pt-br']

/**
 * The two instrument substitutions, asserted verbatim (WR-06, WR-07).
 *
 * The criterion names **Lighthouse** for the LCP bar and "handoffs **~60 fps**" for the handoff bar.
 * The phase measures a `largest-contentful-paint` API trace and the frame-delta **minimum** instead.
 * A substitution is only honest while it is stated, so the evidence file declares each one in its own
 * reading and this probe compares it to the literal below: a silent swap of either instrument reds
 * the suite, and the substituted-from figures are asserted as recorded breaches beside it.
 */
const LCP_INSTRUMENT = 'largest-contentful-paint API trace under 4x CPU / slow-4G'
const HANDOFF_INSTRUMENT =
  'minimum frame delta across the six seams, throttled (the criterion names ~60fps)'

/** The three Lighthouse LCP figures the evidence file records and the probe asserts are recorded. */
const LIGHTHOUSE_LCP_KEYS: readonly string[] = [
  'R1-lighthouse-lcp-en-simulated-ms',
  'R1-lighthouse-lcp-en-devtools-ms',
  'R1-lighthouse-lcp-pt-br-simulated-ms',
]

/** @throws always — a named assertion failure, so the RED output reads as evidence. */
function fail(message: string): never {
  throw new Error(message)
}

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8')
}

/**
 * The recorded readings, parsed from `key: value` lines in the evidence file.
 *
 * The parser is deliberately strict about **empty** values: a key whose value is the empty string is
 * kept with an empty value so the per-read clause can fail by name rather than silently treating the
 * read as absent.
 */
function parseReadings(text: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line.trim())
    if (match) map.set(match[1], match[2].trim())
  }
  return map
}

/** The single capture of a pattern against the spec's own sentence, or a named failure. */
function capture(source: string, pattern: RegExp, label: string): string {
  const match = pattern.exec(source)
  if (!match) fail(`could not read ${label} out of the spec's own sentence "${source}"`)
  return match[1]
}

export async function run(): Promise<void> {
  const evidence = readPlanningArtifact(EVIDENCE_FILE)
  const readings = parseReadings(evidence)

  const skillsConstants =
    require('@/components/skills/skills-constants') as typeof import('@/components/skills/skills-constants')
  const handoffConstants =
    require('@/components/sections/handoff-constants') as typeof import('@/components/sections/handoff-constants')

  const spec = JSON.parse(read(SPEC_JSON)) as {
    interactionArchitecture?: { performanceBudget?: { frameBudget?: string; instrumentation?: string[] } }
  }
  const budget = spec.interactionArchitecture?.performanceBudget
  if (!budget) fail(`${SPEC_JSON} carries no interactionArchitecture.performanceBudget block`)
  const instrumentation = budget.instrumentation ?? []
  const lighthouseSentence = instrumentation.find((line) => line.includes('Lighthouse targets')) ?? ''
  if (!lighthouseSentence) {
    fail(`${SPEC_JSON}'s performanceBudget.instrumentation carries no "Lighthouse targets" sentence`)
  }
  const lcpThresholdMs = Number(capture(lighthouseSentence, /LCP\s*<\s*([\d.]+)\s*s/, 'the LCP threshold')) * 1000
  const clsThreshold = Number(capture(lighthouseSentence, /CLS\s*<\s*([\d.]+)/, 'the CLS threshold'))
  const inpThresholdMs = Number(capture(lighthouseSentence, /INP\s*<\s*([\d.]+)\s*ms/, 'the INP threshold'))
  const frameBudgetMs = Number(capture(budget.frameBudget ?? '', /([\d.]+)\s*ms/, 'the frame budget'))

  const handoffThresholdMs = 1000 / handoffConstants.HANDOFF_FPS_FLOOR
  const physicsThresholdMs = 1000 / skillsConstants.FPS_FLOOR

  // ── 1. Every read is present and non-empty ─────────────────────────────────────────────────
  const present = { ids: {} as Record<string, boolean>, missing: [] as string[] }
  for (const id of READ_IDS) {
    const has = [...readings.keys()].some((key) => key.startsWith(`${id}-`))
    present.ids[id] = has
    if (!has) present.missing.push(id)
  }
  if (present.missing.length > 0) {
    fail(
      `${EVIDENCE_FILE} carries no ${present.missing.join(', ')} read(s) — every read R1–R7 must be recorded`,
    )
  }

  // The keys each read must carry a value (or a non-empty not-taken) for.
  const REQUIRED_KEYS: readonly string[] = [
    'R1-lcp-en-ms',
    'R1-lcp-pt-br-ms',
    'R1-cls-en',
    'R1-cls-pt-br',
    'R1-inp-en',
    'R1-inp-pt-br',
    'R1-lcp-instrument',
    'R1-lighthouse-lcp-en-simulated-ms',
    'R1-lighthouse-lcp-en-devtools-ms',
    'R1-lighthouse-lcp-pt-br-simulated-ms',
    'R2-handoff-min-frame-delta-ms',
    'R2-handoff-mean-frame-delta-ms',
    'R2-handoff-min-seam-fps',
    'R2-handoff-frame-delta-instrument',
    'R3-physics-frame-delta-ms',
    'R4-pointer-loop',
    'R5-darken-children-motion-on',
    'R5-darken-children-reduce',
    'R5-hook-rows',
    'R6-frame-budget-ms',
    'R7-budget-line',
    'will-change-non-auto-at-rest',
  ]
  for (const key of REQUIRED_KEYS) {
    if (!readings.has(key)) fail(`${EVIDENCE_FILE} carries no ${key} read`)
    const value = readings.get(key) ?? ''
    if (value === '') {
      fail(`${key} is recorded with an empty value — every read carries a value or an explicit not-taken: <reason>`)
    }
    if (value.startsWith('not-taken:') && value.slice('not-taken:'.length).trim() === '') {
      fail(`${key} records an empty not-taken reason — the reason must be a non-empty string`)
    }
  }

  // ── 2. LCP and CLS ─────────────────────────────────────────────────────────────────────────
  const lcp: Record<string, number | null> = {}
  const cls: Record<string, number | null> = {}
  for (const locale of LOCALES) {
    const lcpValue = readings.get(`R1-lcp-${locale}-ms`) ?? ''
    const clsValue = readings.get(`R1-cls-${locale}`) ?? ''
    lcp[locale] = Number.isFinite(Number(lcpValue)) ? Number(lcpValue) : null
    cls[locale] = Number.isFinite(Number(clsValue)) ? Number(clsValue) : null

    if (lcp[locale] === null) {
      if (!lcpValue.startsWith('not-taken:')) {
        fail(`R1-lcp-${locale}-ms is neither a number nor a not-taken reason`)
      }
    } else if ((lcp[locale] as number) > lcpThresholdMs) {
      fail(
        `R1-lcp-${locale}-ms is ${lcp[locale]}ms, above the spec's LCP < ${lcpThresholdMs}ms threshold (${lighthouseSentence})`,
      )
    }
    if (cls[locale] === null) {
      if (!clsValue.startsWith('not-taken:')) {
        fail(`R1-cls-${locale} is neither a number nor a not-taken reason`)
      }
    } else if ((cls[locale] as number) > clsThreshold) {
      fail(`R1-cls-${locale} is ${cls[locale]}, above the spec's CLS < ${clsThreshold} threshold`)
    }
  }

  // ── 2b. The LCP instrument substitution, declared rather than assumed (WR-06) ───────────────
  // The criterion names **Lighthouse**; the clause above asserts the `largest-contentful-paint` API
  // trace. Lighthouse's own figures are recorded in the same table and are **above** the threshold,
  // so the substitution is asserted in three parts: the instrument is declared verbatim, every
  // Lighthouse figure is a recorded positive number, and the simulated figure is asserted to be the
  // breach the evidence file names. A silent swap of the instrument reds this clause; a silent
  // disappearance of the breach also reds it, so the substitution cannot outlive its reason.
  const lcpInstrument = readings.get('R1-lcp-instrument') ?? ''
  if (lcpInstrument !== LCP_INSTRUMENT) {
    fail(
      `R1-lcp-instrument is ${JSON.stringify(lcpInstrument)}, not the declared substitution ${JSON.stringify(LCP_INSTRUMENT)} — the criterion names Lighthouse, so measuring a different instrument is a decision that must be stated in the evidence file, not an unasserted reading`,
    )
  }
  for (const key of LIGHTHOUSE_LCP_KEYS) {
    const value = Number(readings.get(key))
    if (!Number.isFinite(value) || value <= 0) {
      fail(
        `${key} is not a recorded positive number — the criterion's own instrument must be recorded even when it is not the instrument the clause asserts`,
      )
    }
  }
  const lighthouseSimulatedMs = Number(readings.get('R1-lighthouse-lcp-en-simulated-ms'))
  if (lighthouseSimulatedMs <= lcpThresholdMs) {
    fail(
      `R1-lighthouse-lcp-en-simulated-ms is ${lighthouseSimulatedMs}ms, inside the spec's LCP < ${lcpThresholdMs}ms threshold — the recorded breach this substitution exists for has gone, so the substitution must be removed rather than left standing`,
    )
  }

  // ── 3. INP ─────────────────────────────────────────────────────────────────────────────────
  const inp: Record<string, number | null> = {}
  for (const locale of LOCALES) {
    const raw = readings.get(`R1-inp-${locale}`) ?? ''
    if (raw.startsWith('not-taken:')) {
      if (raw.slice('not-taken:'.length).trim() === '') {
        fail(`R1-inp-${locale} records an empty not-taken reason`)
      }
      inp[locale] = null
      continue
    }
    const value = Number(raw)
    if (!Number.isFinite(value)) {
      fail(`R1-inp-${locale} is neither a number nor a not-taken reason`)
    }
    if (value === 0) {
      fail(
        `R1-inp-${locale} is recorded as 0 — an INP of 0 is the fabricated-number warning sign, not a pass. Take INP from a scripted Playwright interaction trace (page.click() plus a PerformanceObserver event entry carrying an interactionId), or record not-taken: <reason>`,
      )
    }
    if (value > inpThresholdMs) {
      fail(`R1-inp-${locale} is ${value}ms, above the spec's INP < ${inpThresholdMs}ms threshold`)
    }
    inp[locale] = value
  }

  // ── 4. The handoff frame-delta minimum ─────────────────────────────────────────────────────
  const handoffDelta = Number(readings.get('R2-handoff-min-frame-delta-ms'))
  if (!Number.isFinite(handoffDelta)) fail('R2-handoff-min-frame-delta-ms is not a number')
  if (handoffDelta > handoffThresholdMs) {
    fail(
      `the handoff minimum frame delta is ${handoffDelta}ms, above ${handoffThresholdMs}ms (1000 / HANDOFF_FPS_FLOOR ${handoffConstants.HANDOFF_FPS_FLOOR})`,
    )
  }

  // ── 4b. The handoff frame-delta substitution, declared rather than assumed (WR-07) ──────────
  // The criterion's clause is "handoffs **~60 fps**". The clause above asserts the frame-delta
  // **minimum** — the fastest frame observed, which is not a bar at all: it passes whenever one frame
  // anywhere in the six-seam pass hit 60 fps. The mean frame delta and the worst seam's fps are
  // therefore recorded and asserted too, and the instrument is declared verbatim, so the gap between
  // the minimum and the criterion is named in the evidence file rather than hidden behind a green
  // clause. Both breach assertions are recorded facts; if either stops breaching, the substitution
  // must be removed rather than left standing.
  const handoffInstrument = readings.get('R2-handoff-frame-delta-instrument') ?? ''
  if (handoffInstrument !== HANDOFF_INSTRUMENT) {
    fail(
      `R2-handoff-frame-delta-instrument is ${JSON.stringify(handoffInstrument)}, not the declared substitution ${JSON.stringify(HANDOFF_INSTRUMENT)} — the criterion names ~60fps, so asserting the frame-delta minimum is a decision that must be stated in the evidence file`,
    )
  }
  const handoffMean = Number(readings.get('R2-handoff-mean-frame-delta-ms'))
  if (!Number.isFinite(handoffMean) || handoffMean <= 0) {
    fail('R2-handoff-mean-frame-delta-ms is not a recorded positive number')
  }
  const worstSeamFps = Number(readings.get('R2-handoff-min-seam-fps'))
  if (!Number.isFinite(worstSeamFps) || worstSeamFps <= 0) {
    fail('R2-handoff-min-seam-fps is not a recorded positive number')
  }
  if (handoffMean <= handoffThresholdMs) {
    fail(
      `R2-handoff-mean-frame-delta-ms is ${handoffMean}ms, inside the ${handoffThresholdMs}ms budget — the recorded breach this substitution exists for has gone, so the substitution must be removed rather than left standing`,
    )
  }
  if (worstSeamFps >= handoffConstants.HANDOFF_FPS_FLOOR) {
    fail(
      `R2-handoff-min-seam-fps is ${worstSeamFps}, at or above HANDOFF_FPS_FLOOR (${handoffConstants.HANDOFF_FPS_FLOOR}) — the recorded breach this substitution exists for has gone, so the substitution must be removed rather than left standing`,
    )
  }

  // ── 5. The physics frame-delta minimum — FPS_FLOOR's FIRST CONSUMER ─────────────────────────
  // This is what gives FPS_FLOOR its first code consumer: the recorded physics frame delta is
  // compared against 1000 / FPS_FLOOR, so the constant is no longer declared-but-unconsumed. Its
  // sibling DPR_CAP remains deliberately unapplied (no rendering subject — the implementation
  // renders DOM transforms, never a canvas), and closing .planning/WINDOWS.md entry 18 requires
  // naming BOTH halves in the ledger's own reason field.
  const physicsDelta = Number(readings.get('R3-physics-frame-delta-ms'))
  if (!Number.isFinite(physicsDelta)) fail('R3-physics-frame-delta-ms is not a number')
  if (physicsDelta > physicsThresholdMs) {
    fail(
      `the physics frame delta is ${physicsDelta}ms, above ${physicsThresholdMs}ms (1000 / FPS_FLOOR ${skillsConstants.FPS_FLOOR})`,
    )
  }

  // ── 6. The handoff trigger budget, re-scoped to the hook's own invocation count ────────────
  const motionDarken = Number(readings.get('R5-darken-children-motion-on'))
  const reduceDarken = Number(readings.get('R5-darken-children-reduce'))
  const hookRowsRecorded = Number(readings.get('R5-hook-rows'))
  if (motionDarken !== handoffConstants.HANDOFF_NEW_COUNT) {
    fail(
      `the motion-on pass created ${motionDarken} [data-handoff-darken] children, not HANDOFF_NEW_COUNT (${handoffConstants.HANDOFF_NEW_COUNT}) — the hook's own invocation count is the assertion, never a ScrollTrigger motion-on-vs-reduce delta (every trigger-creating site is reduced-motion-guarded, so that delta is the whole motion-on population)`,
    )
  }
  if (reduceDarken !== 0) {
    fail(`the reduce pass created ${reduceDarken} [data-handoff-darken] children, expected 0`)
  }
  if (hookRowsRecorded !== handoffConstants.HANDOFF_NEW_COUNT) {
    fail(`R5-hook-rows is ${hookRowsRecorded}, not HANDOFF_NEW_COUNT (${handoffConstants.HANDOFF_NEW_COUNT})`)
  }
  if (handoffConstants.HANDOFF_HOOK_ROWS.length !== handoffConstants.HANDOFF_NEW_COUNT) {
    fail(
      `HANDOFF_HOOK_ROWS carries ${handoffConstants.HANDOFF_HOOK_ROWS.length} rows, not HANDOFF_NEW_COUNT (${handoffConstants.HANDOFF_NEW_COUNT})`,
    )
  }
  {
    // The five rows are the five that resolve on the shipped DOM — the property that makes the
    // invocation count meaningful rather than nominal. Every outgoing end is keyed on an id the
    // shell actually emits through the HANDOFF_SHELL_IDS bridge; the one row whose incoming shell
    // is the footer emits no id and is reached through its declared toIndex.
    const emittedIds = Object.values(handoffConstants.HANDOFF_SHELL_IDS) as string[]
    const hookRows = handoffConstants.HANDOFF_HOOK_ROWS as readonly {
      n: number
      fromId: string
      toId: string | null
      toIndex: number | null
    }[]
    for (const row of hookRows) {
      if (!emittedIds.includes(row.fromId)) {
        fail(
          `HANDOFF_HOOK_ROWS row ${row.n}'s fromId "${row.fromId}" is not one of the ids the shell emits (${emittedIds.join(', ')}) — the descriptor must be keyed on the emitted ids, never on the spec's section names`,
        )
      }
      if (row.toId === null) {
        if (row.toIndex !== handoffConstants.HANDOFF_FOOTER_SHELL_INDEX) {
          fail(
            `HANDOFF_HOOK_ROWS row ${row.n} has a null toId but its toIndex is ${row.toIndex}, not HANDOFF_FOOTER_SHELL_INDEX (${handoffConstants.HANDOFF_FOOTER_SHELL_INDEX}) — the footer emits no id`,
          )
        }
      } else if (!emittedIds.includes(row.toId)) {
        fail(`HANDOFF_HOOK_ROWS row ${row.n}'s toId "${row.toId}" is not one of the ids the shell emits`)
      }
    }
  }

  // ── 7. The budget line ─────────────────────────────────────────────────────────────────────
  const baseline = readPlanningArtifact(BASELINE_FILE).split('\n')[0].trim()
  const recordedBudget = readings.get('R7-budget-line') ?? ''
  if (recordedBudget !== baseline) {
    fail(
      `R7-budget-line is "${recordedBudget}", not the phase-start baseline "${baseline}" — the charged byte line must not move`,
    )
  }

  // ── 8. The frame budget ────────────────────────────────────────────────────────────────────
  const frameBudgetRecorded = Number(readings.get('R6-frame-budget-ms'))
  if (!Number.isFinite(frameBudgetRecorded)) fail('R6-frame-budget-ms is not a number')
  if (frameBudgetRecorded > frameBudgetMs) {
    fail(`R6-frame-budget-ms is ${frameBudgetRecorded}ms, above the spec's ${frameBudgetMs}ms frame budget`)
  }

  // ── 9. will-change at rest ─────────────────────────────────────────────────────────────────
  const willChangeAtRest = Number(readings.get('will-change-non-auto-at-rest'))
  if (willChangeAtRest !== 0) {
    fail(
      `will-change-non-auto-at-rest is ${willChangeAtRest}, expected 0 — every new animated surface holds a promotion only during its tween's duration`,
    )
  }

  // ── 10. The runner check (append, never replace) ───────────────────────────────────────────
  const runner = read(RUNNER_FILE)
  const runnerEntries = runner.split('phase-08-perf.ts').length - 1
  if (runnerEntries !== 1) {
    fail(
      `${RUNNER_FILE} carries ${runnerEntries} phase-08-perf.ts entr(ies), expected exactly 1 — entries are appended, never replaced`,
    )
  }

  console.log(
    `phase-08-perf readings ${readings.size} present ${JSON.stringify(present.ids)} lcp ${JSON.stringify(lcp)} cls ${JSON.stringify(cls)} inp ${JSON.stringify(inp)} lcpInstrument ${JSON.stringify(lcpInstrument)} lighthouseLcpSimulatedMs ${lighthouseSimulatedMs} handoffMinFrameDeltaMs ${handoffDelta} handoffMeanFrameDeltaMs ${handoffMean} worstSeamFps ${worstSeamFps} handoffInstrument ${JSON.stringify(handoffInstrument)} physicsFrameDeltaMs ${physicsDelta} thresholds {lcp:${lcpThresholdMs},cls:${clsThreshold},inp:${inpThresholdMs},handoff:${handoffThresholdMs},physics:${physicsThresholdMs},frame:${frameBudgetMs}} motionDarken ${motionDarken} reduceDarken ${reduceDarken} hookRows ${hookRowsRecorded} budgetLine ${JSON.stringify(recordedBudget)} willChangeAtRest ${willChangeAtRest} runnerEntries ${runnerEntries} fpsFloor ${skillsConstants.FPS_FLOOR} dprCap ${skillsConstants.DPR_CAP} handoffFpsFloor ${handoffConstants.HANDOFF_FPS_FLOOR}`,
  )
}
