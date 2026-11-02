#!/usr/bin/env node
/**
 * The boot's **rendered reads** — the browser half of V12-BOOT-01, -02 and -03.
 *
 * Why a committed reader (review WR-06 precedent): the phase asserts things only a real document can
 * show — that the curtain paints on two consecutive loads with no storage deciding it, that the hold
 * grows under a delayed font and still lifts on its ceiling, and that a reduced-motion document
 * enters no hold at all. A read taken in `$TEMP` proves nothing a reviewer can re-run; this file and
 * its JSON are the evidence.
 *
 * Usage — the production build must already be serving:
 *
 *   npx next start -p 3901 &
 *   node scripts/probe/render-reads-boot.cjs                       # READ_BASE defaults to :3901
 *   READ_BASE=http://localhost:3000 node scripts/probe/render-reads-boot.cjs
 *
 * What it records, per run: whether the curtain ever painted, how the hold ended
 * (`ready` / `ceiling` / `none`, from `data-boot-hold`), the hold's length (first `play` sample →
 * first clip movement), the wipe's length, the milestones (fonts, masked layers, engine class) and
 * the storage keys present at the end.
 *
 * Five runs: (1) a first load, (2) a reload in the **same** context — the requirement's two-reload
 * proof, (3) a fresh context with every `.woff2` delayed 1200 ms — the hold must grow, (4) a fresh
 * context with the delay past the 2500 ms ceiling — the hold must lift on the ceiling, and (5) a
 * reduced-motion context — no hold, the spec's 200 ms fade only.
 *
 * `playwright` is already the project's dev dependency (no NODE_PATH needed from the repo root); the
 * script writes nothing into the page beyond its own init script and the recorded JSON.
 */

const { mkdirSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:3901'
const OUT = resolve(process.cwd(), '.planning/phases/01-boot-on-every-visit/01-RENDERED-READS.json')
const SAMPLE_INTERVAL_MS = 16
const SETTLE_TIMEOUT_MS = 9000
const FONT_DELAY_MS = 1200
const STARVED_FONT_DELAY_MS = 4000
const WIPE_TIMEOUT_MS = 9000
const READY_POLL_MS = 100

/**
 * The in-page sampler. Installed with `addInitScript`, so it restarts on every navigation — which is
 * exactly what makes the two-reload run two independent records. It is serialised into the page, so
 * it takes its interval as an argument rather than reading this module's scope.
 */
function sampler(intervalMs) {
  window.__boot = { startedAt: 0, samples: [], error: null }
  const read = () => {
    if (!document.documentElement) return
    try {
      const curtain = document.querySelector('[data-curtain]')
      const style = curtain === null ? null : getComputedStyle(curtain)
      const layers = Array.from(document.querySelectorAll('[data-hero-layer]'))
      let sessionKeys = []
      let visitedKey = null
      try {
        sessionKeys = Object.keys(sessionStorage)
        visitedKey = sessionStorage.getItem('portfolio_visited')
      } catch (error) {
        sessionKeys = ['unreadable']
        visitedKey = String(error)
      }
      window.__boot.samples.push({
        t: Math.round(performance.now()),
        entrance: document.documentElement.dataset.entrance ?? null,
        hold: document.documentElement.dataset.bootHold ?? null,
        display: style === null ? null : style.display,
        clip: style === null ? null : style.clipPath,
        opacity: style === null ? null : Number(style.opacity),
        fonts: document.fonts.status,
        masked: layers.filter((layer) => (layer.style.maskImage || '').includes('radial-gradient'))
          .length,
        lenis: document.documentElement.classList.contains('lenis'),
        sessionKeys,
        visitedKey,
      })
    } catch (error) {
      window.__boot.error = String(error)
    }
  }
  window.__bootTimer = setInterval(read, intervalMs)
  read()
}

/** Polls the page until `predicate` is true over its samples, or the timeout elapses. */
async function waitFor(page, predicate, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const samples = await page.evaluate(() => (window.__boot ? window.__boot.samples : []))
    if (samples.length > 0 && predicate(samples)) return samples
    if (Date.now() > deadline) return samples
    await page.waitForTimeout(READY_POLL_MS)
  }
}

/** The last sample satisfying `predicate`, or null. */
function last(samples, predicate) {
  for (let index = samples.length - 1; index >= 0; index -= 1) {
    if (predicate(samples[index])) return samples[index]
  }
  return null
}

/** One run's record: the raw samples kept, the derived facts named. */
function summarise(samples) {
  const gateFirst = samples.find((sample) => sample.entrance === 'play') ?? null
  const baseline = samples.find((sample) => sample.entrance === 'play' && sample.clip !== null) ?? null
  const wipeStart =
    baseline === null
      ? null
      : samples.find((sample) => sample.t > baseline.t && sample.clip !== baseline.clip) ?? null
  const painted = samples.some((sample) => sample.display === 'block')
  const lastLoading = samples.map((sample) => sample.fonts).lastIndexOf('loading')
  const fontReady =
    lastLoading < 0
      ? samples.find((sample) => sample.fonts === 'loaded') ?? null
      : samples.find((sample, index) => index > lastLoading && sample.fonts === 'loaded') ?? null
  const masksReady = samples.find((sample) => sample.masked >= 2) ?? null
  const engineReady = samples.find((sample) => sample.lenis === true) ?? null
  const release = last(samples, (sample) => sample.hold === 'ready' || sample.hold === 'ceiling')
  const firstOpacity = samples.find((sample) => sample.opacity !== null) ?? null
  const fadedOut = samples.find((sample) => sample.opacity !== null && sample.opacity < 0.01) ?? null
  const end = samples[samples.length - 1] ?? null
  return {
    curtainPainted: painted,
    gateFirstAtMs: gateFirst === null ? null : gateFirst.t,
    holdRelease: release === null ? 'none' : release.hold,
    holdMs: wipeStart === null || gateFirst === null ? null : wipeStart.t - gateFirst.t,
    wipeStartAtMs: wipeStart === null ? null : wipeStart.t,
    wipeStarted: wipeStart !== null,
    wipeMs: wipeStart === null || end === null ? null : Math.max(0, end.t - wipeStart.t),
    fadeToHiddenMs:
      firstOpacity === null || fadedOut === null ? null : Math.max(0, fadedOut.t - firstOpacity.t),
    milestones: {
      fontsResolvedAtMs: fontReady === null ? null : fontReady.t,
      maskedLayersAtMs: masksReady === null ? null : masksReady.t,
      maskedLayers: masksReady === null ? 0 : masksReady.masked,
      engineAtMs: engineReady === null ? null : engineReady.t,
    },
    holdNeverSet: samples.every((sample) => sample.hold === null),
    sessionKeysAtEnd: end === null ? [] : end.sessionKeys,
    visitedKeyAtEnd: end === null ? null : end.visitedKey,
    gateAtEnd: end === null ? null : end.entrance,
    sampleCount: samples.length,
    samples,
  }
}

/** A fresh browser context with the sampler installed, optionally delaying `.woff2` responses. */
async function openRun(browser, { fontDelayMs = 0, reduce = false }) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  })
  if (fontDelayMs > 0) {
    await context.route('**/*.woff2', async (route) => {
      await new Promise((done) => setTimeout(done, fontDelayMs))
      await route.continue()
    })
  }
  const page = await context.newPage()
  await page.addInitScript(sampler, SAMPLE_INTERVAL_MS)
  return { context, page }
}

async function main() {
  const browser = await chromium.launch()
  const runs = []

  // Run 1 + run 2 — the two-reload proof, one context.
  const first = await openRun(browser, {})
  await first.page.goto(BASE, { waitUntil: 'commit' })
  const firstSamples = await waitFor(
    first.page,
    (samples) => samples.some((sample) => sample.hold === 'ready' || sample.hold === 'ceiling'),
    SETTLE_TIMEOUT_MS,
  )
  await first.page.waitForTimeout(WIPE_TIMEOUT_MS)
  runs.push({ name: 'first-load', ...summarise(firstSamples) })

  await first.page.reload({ waitUntil: 'commit' })
  const secondSamples = await waitFor(
    first.page,
    (samples) => samples.some((sample) => sample.hold === 'ready' || sample.hold === 'ceiling'),
    SETTLE_TIMEOUT_MS,
  )
  await first.page.waitForTimeout(WIPE_TIMEOUT_MS)
  runs.push({ name: 'second-load-same-context', ...summarise(secondSamples) })
  await first.context.close()

  // Run 3 — fonts delayed 1200 ms: the hold must grow, and must still release on readiness.
  const throttled = await openRun(browser, { fontDelayMs: FONT_DELAY_MS })
  await throttled.page.goto(BASE, { waitUntil: 'commit' })
  const throttledSamples = await waitFor(
    throttled.page,
    (samples) => samples.some((sample) => sample.hold === 'ready' || sample.hold === 'ceiling'),
    SETTLE_TIMEOUT_MS,
  )
  await throttled.page.waitForTimeout(WIPE_TIMEOUT_MS)
  runs.push({ name: 'font-delayed-1200ms', ...summarise(throttledSamples) })
  await throttled.context.close()

  // Run 4 — fonts past the ceiling: the hold must end on the ceiling, not hang.
  const starved = await openRun(browser, { fontDelayMs: STARVED_FONT_DELAY_MS })
  await starved.page.goto(BASE, { waitUntil: 'commit' })
  const starvedSamples = await waitFor(
    starved.page,
    (samples) => samples.some((sample) => sample.hold === 'ceiling'),
    SETTLE_TIMEOUT_MS,
  )
  await starved.page.waitForTimeout(WIPE_TIMEOUT_MS)
  runs.push({ name: 'font-starved-4000ms', ...summarise(starvedSamples) })
  await starved.context.close()

  // Run 5 — reduced motion: no hold, the spec's 200 ms fade, no choreography.
  const reduce = await openRun(browser, { reduce: true })
  await reduce.page.goto(BASE, { waitUntil: 'commit' })
  const reduceSamples = await waitFor(
    reduce.page,
    (samples) =>
      samples.some((sample) => sample.opacity !== null && sample.opacity < 0.01) ||
      samples.some((sample) => sample.entrance === 'skip'),
    SETTLE_TIMEOUT_MS,
  )
  await reduce.page.waitForTimeout(WIPE_TIMEOUT_MS)
  runs.push({ name: 'reduced-motion', ...summarise(reduceSamples) })
  await reduce.context.close()

  await browser.close()

  const payload = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    servedBy: process.env.READ_SERVED_BY || 'unspecified',
    viewport: { width: 1440, height: 900 },
    definitions: {
      holdMs: 'first sample with dataset.entrance=play to the first sample whose clipPath moved',
      fontsResolvedAtMs:
        'the first loaded sample after the last loading sample — document.fonts.status can read loaded before a preloaded face starts, so this is when it truly settled',
      holdRelease: 'the data-boot-hold value the boot wrote: ready, ceiling, or none',
      curtainPainted: 'any sample whose computed curtain display was block',
      wipeMs: 'first clip movement to the last recorded sample',
      fadeToHiddenMs:
        'first sampled curtain opacity to the first sample below 0.01 — the reduce fade plus the leaf mount delay, never the fade alone',
    },
    notes: [
      'Every timing is read from a 16 ms sampler inside the document, so a value carries that granularity.',
      'holdMs runs from the first sample whose dataset.entrance is play to the first sample whose clipPath moved: it is the whole pre-wipe window, not the readiness poll alone.',
      'The two-load proof is runs[0] and runs[1] in ONE browser context, so they share cookies and storage; neither leaves a session key.',
    ],
    runs,
  }

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`)

  for (const run of runs) {
    console.log(
      `boot-read ${run.name} painted ${run.curtainPainted} release ${run.holdRelease} holdMs ${run.holdMs} wipeMs ${run.wipeMs} fadeToHiddenMs ${run.fadeToHiddenMs} samples ${run.sampleCount} fonts ${run.milestones.fontsResolvedAtMs} masked ${run.milestones.maskedLayersAtMs} engine ${run.milestones.engineAtMs} sessionKeys ${JSON.stringify(run.sessionKeysAtEnd)} visited ${JSON.stringify(run.visitedKeyAtEnd)}`,
    )
  }
  console.log(`boot-read wrote ${OUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
