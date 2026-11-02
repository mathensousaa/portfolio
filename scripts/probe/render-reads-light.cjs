#!/usr/bin/env node
/**
 * Phase 4's **rendered read** — the pointer light across the hero→Sobre boundary (`V12-LIGHT-01/02`).
 *
 * Why this file exists: the phase's observable is not "the gate names the pair" but "a pointer path
 * crossing the boundary yields one continuous light — no jump, no dip, no restart". No source probe
 * can see a painted opacity, and the shipped tree already had one glow node and one listener while
 * still dipping at the seam, so the phase owes a browser read, committed so it can be re-run
 * (`render-reads-nav.cjs` precedent).
 *
 * Usage — the production build must already be serving:
 *
 *   npx next start -p 3000 &
 *   node scripts/probe/render-reads-light.cjs                   # READ_BASE defaults to :3000
 *   READ_BASE=http://localhost:4000 node scripts/probe/render-reads-light.cjs
 *
 * `READ_ONLY=1` prints the summary without writing the JSON — the RED-proof run against the pre-fix
 * build.
 *
 * What it records, in the order it takes the reads:
 *
 *   1. **Geometry.** The two shells' rects, the pair container's rect and children, the band between
 *      the shells (the hero scales and lifts while Sobre rises, so the band is the same `--background`
 *      body), and the title box's rect — the last one is why the mask has nothing to light at the
 *      crossing.
 *   2. **The crossing.** A pointer path walked in 20px steps from inside the hero to inside Sobre,
 *      sampling per step: the glow's computed `opacity`, its box (the gradient's centre is the box's
 *      centre) and the element under the pointer (+ whether it is inside the declared pair).
 *   3. **A diagonal pass**, so the 1:1 mapping is proved on both axes.
 *   4. **The listener census.** `addEventListener`/`removeEventListener` are instrumented before any
 *      document script runs, counted by event type — "one listener" and "reduced motion attaches
 *      none" are measured numbers, not readings.
 *   5. **Reduced motion** (`reducedMotion: 'reduce'`): no cursor root, no glow, no `pointermove`
 *      added, and the hero's resting treatment (the base layer cream, the masked layers unpainted).
 *   6. **Touch** (`hasTouch: true, isMobile: true`): no cursor root, no glow, no `pointermove` added,
 *      and the masked layers still drifting (the title's own fallback).
 *   7. `CSS.supports('mix-blend-mode', 'difference')`, the document height and any page error.
 */
const { mkdirSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:3000'
const OUT = resolve(process.cwd(), '.planning/phases/04-one-pointer-light/04-RENDERED-READS.json')
const VIEWPORT = { width: 1440, height: 900 }
const TOUCH_VIEWPORT = { width: 390, height: 844 }
const BOOT_SETTLE_MS = 3200
const SETTLE_MS = 900
const SCROLL_SETTLE_MS = 600
/** The offset where both shells are on screen with the handoff band between them (measured). */
const CROSS_SCROLL_Y = 600
const CROSS_X = 720
const CROSS_FROM_Y = 120
const CROSS_TO_Y = 820
const CROSS_STEP_Y = 20
const DIAG_STEPS = 12
const DIAG_FROM = { x: 300, y: 120 }
const DIAG_TO = { x: 1140, y: 820 }
const DRIFT_SAMPLE_MS = 1200

const GLOW = '[data-slot="cursor-glow"]'
const CURSOR = '[data-slot="custom-cursor"]'
const PAIR = '[data-light-pair]'
const BASE_LAYER = '[data-hero-layer="base"]'
const MID_LAYER = '[data-hero-layer="mid"]'
const CORE_LAYER = '[data-hero-layer="core"]'

/**
 * Counts every listener registration the document makes, by event type. Installed with
 * `addInitScript`, so it is in place before the first document script and sees the cursor's and the
 * flashlight's registrations — including the ones a Strict Mode double-invoke would leave behind.
 */
const LISTENER_CENSUS = `(() => {
  const census = { adds: [], removes: [] }
  const protoAdd = EventTarget.prototype.addEventListener
  const protoRemove = EventTarget.prototype.removeEventListener
  const kindOf = (node) => (node === document ? 'document' : node === window ? 'window' : 'element')
  const labelOf = (node) => {
    if (node === document) return 'document'
    if (node === window) return 'window'
    if (node && node.nodeType === 1) {
      const slot = node.getAttribute && node.getAttribute('data-slot')
      return \`<\${node.tagName.toLowerCase()}\${node.id ? '#' + node.id : ''}\${slot ? '[' + slot + ']' : ''}>\`
    }
    return 'other'
  }
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    census.adds.push({ type: String(type), on: kindOf(this), at: labelOf(this) })
    return protoAdd.call(this, type, ...rest)
  }
  EventTarget.prototype.removeEventListener = function (type, ...rest) {
    census.removes.push({ type: String(type), on: kindOf(this), at: labelOf(this) })
    return protoRemove.call(this, type, ...rest)
  }
  window.__listenerCensus = census
})()`

/** One frame, resolved after the browser has painted it. */
async function frame(page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
}

/** Poll `scrollY` until it stops moving, then wait for the scrub to settle. */
async function scrollTo(page, y) {
  await page.evaluate((value) => window.scrollTo(0, value), y)
  await page.waitForTimeout(SCROLL_SETTLE_MS)
  let last = Number.NaN
  for (let pass = 0; pass < 30; pass += 1) {
    const now = await page.evaluate(() => window.scrollY)
    if (Math.abs(now - last) < 0.5) break
    last = now
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(SETTLE_MS)
}

/** The page's geometry, as the read needs it. */
async function geometry(page) {
  return page.evaluate(
    ({ pair, glow }) => {
      const rect = (element) => {
        if (!element) return null
        const box = element.getBoundingClientRect()
        return {
          top: Math.round(box.top * 100) / 100,
          bottom: Math.round(box.bottom * 100) / 100,
          left: Math.round(box.left * 100) / 100,
          right: Math.round(box.right * 100) / 100,
          width: Math.round(box.width * 100) / 100,
          height: Math.round(box.height * 100) / 100,
        }
      }
      const container = document.querySelector(pair)
      const hero = document.getElementById('top')
      const sobre = document.getElementById('sobre')
      return {
        scrollY: window.scrollY,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        hero: rect(hero),
        sobre: rect(sobre),
        titleBox: rect(document.querySelector('[data-hero-title-box]')),
        pair: rect(container),
        pairMarkers: document.querySelectorAll(pair).length,
        pairChildren: container
          ? [...container.children].map((child) => ({
              tag: child.tagName.toLowerCase(),
              id: child.id,
              index: child.getAttribute('data-index'),
              bg: child.getAttribute('data-bg'),
            }))
          : [],
        glowCount: document.querySelectorAll(glow).length,
        gapPx:
          hero && sobre
            ? Math.round((sobre.getBoundingClientRect().top - hero.getBoundingClientRect().bottom) * 100) / 100
            : null,
        titleBoxToGapPx:
          hero && sobre && document.querySelector('[data-hero-title-box]')
            ? Math.round(
                (hero.getBoundingClientRect().bottom -
                  document.querySelector('[data-hero-title-box]').getBoundingClientRect().bottom) *
                  100,
              ) / 100
            : null,
      }
    },
    { pair: PAIR, glow: GLOW },
  )
}

/**
 * One pointer step. The move is followed by two frames so the tick that publishes the flag and writes
 * the transform has run before the sample is taken.
 */
async function step(page, x, y) {
  await page.mouse.move(x, y)
  await frame(page)
  return page.evaluate(
    ({ glow, pair, point }) => {
      const node = document.querySelector(glow)
      const target = document.elementFromPoint(point.x, point.y)
      const box = node ? node.getBoundingClientRect() : null
      const style = node ? getComputedStyle(node) : null
      return {
        opacity: style ? Number(style.opacity) : null,
        centre: box
          ? {
              x: Math.round((box.left + box.width / 2) * 100) / 100,
              y: Math.round((box.top + box.height / 2) * 100) / 100,
            }
          : null,
        target: target
          ? `${target.tagName.toLowerCase()}${target.id ? `#${target.id}` : ''}` +
            `${target.getAttribute('data-slot') ? `[${target.getAttribute('data-slot')}]` : ''}`
          : null,
        inPair: target !== null && target.closest(pair) !== null,
      }
    },
    { glow: GLOW, pair: PAIR, point: { x, y } },
  )
}

/** Walks a pointer path, sampling after every move. */
async function walk(page, points) {
  const samples = []
  for (const point of points) {
    const sample = await step(page, point.x, point.y)
    samples.push({ pointer: point, ...sample })
  }
  return samples
}

/** The series' derived facts: the dip, the outside-field steps and the centre's deviation. */
function analyse(samples) {
  const dips = samples.filter((sample) => sample.opacity !== null && sample.opacity < 1)
  const outside = samples.filter((sample) => sample.inPair === false)
  let maxDeviationX = 0
  let maxDeviationY = 0
  for (let index = 1; index < samples.length; index += 1) {
    const previous = samples[index - 1]
    const current = samples[index]
    if (!previous.centre || !current.centre) continue
    const dx = current.centre.x - previous.centre.x - (current.pointer.x - previous.pointer.x)
    const dy = current.centre.y - previous.centre.y - (current.pointer.y - previous.pointer.y)
    maxDeviationX = Math.max(maxDeviationX, Math.abs(dx))
    maxDeviationY = Math.max(maxDeviationY, Math.abs(dy))
  }
  const distinctCentres = new Set(
    samples.filter((sample) => sample.centre).map((sample) => `${sample.centre.x},${sample.centre.y}`),
  ).size
  return {
    steps: samples.length,
    dips: dips.length,
    firstDip: dips[0] ? { pointer: dips[0].pointer, opacity: dips[0].opacity, target: dips[0].target } : null,
    outsideField: outside.length,
    firstOutsideField: outside[0]
      ? { pointer: outside[0].pointer, target: outside[0].target }
      : null,
    minOpacity: samples.reduce(
      (low, sample) => (sample.opacity === null ? low : Math.min(low, sample.opacity)),
      1,
    ),
    distinctCentres,
    maxDeviationX: Math.round(maxDeviationX * 100) / 100,
    maxDeviationY: Math.round(maxDeviationY * 100) / 100,
  }
}

/** The listener census, summarised for the two types this phase reasons about. */
async function listeners(page) {
  return page.evaluate(() => {
    const census = window.__listenerCensus || { adds: [], removes: [] }
    const summarise = (type) => {
      const byTarget = (entries) =>
        entries.reduce((totals, entry) => {
          const key = entry.on === 'element' ? entry.at : entry.on
          totals[key] = (totals[key] || 0) + 1
          return totals
        }, {})
      const adds = byTarget(census.adds.filter((entry) => entry.type === type))
      const removes = byTarget(census.removes.filter((entry) => entry.type === type))
      const net = { ...adds }
      for (const [key, count] of Object.entries(removes)) {
        net[key] = (net[key] || 0) - count
      }
      for (const key of Object.keys(net)) {
        if (net[key] === 0) delete net[key]
      }
      return { total: adds.length, adds, removes, net }
    }
    return {
      pointermove: summarise('pointermove'),
      pointerover: summarise('pointerover'),
      pointerout: summarise('pointerout'),
      allAdds: census.adds.length,
    }
  })
}

async function readDefault(browser) {
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  await page.addInitScript(LISTENER_CENSUS)
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(`${BASE}/pt-BR`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(BOOT_SETTLE_MS)

  const atRest = await geometry(page)
  await scrollTo(page, CROSS_SCROLL_Y)
  const atCrossing = await geometry(page)

  const verticalPoints = []
  for (let y = CROSS_FROM_Y; y <= CROSS_TO_Y; y += CROSS_STEP_Y) {
    verticalPoints.push({ x: CROSS_X, y })
  }
  const vertical = await walk(page, verticalPoints)

  const diagonalPoints = []
  for (let index = 0; index <= DIAG_STEPS; index += 1) {
    const ratio = index / DIAG_STEPS
    diagonalPoints.push({
      x: Math.round(DIAG_FROM.x + (DIAG_TO.x - DIAG_FROM.x) * ratio),
      y: Math.round(DIAG_FROM.y + (DIAG_TO.y - DIAG_FROM.y) * ratio),
    })
  }
  const diagonal = await walk(page, diagonalPoints)

  const census = await listeners(page)
  const supports = await page.evaluate(() => CSS.supports('mix-blend-mode', 'difference'))

  await context.close()
  return {
    geometryAtRest: atRest,
    geometryAtCrossing: atCrossing,
    vertical: { samples: vertical, ...analyse(vertical) },
    diagonal: { samples: diagonal, ...analyse(diagonal) },
    listeners: census,
    blendSupported: supports,
    errors,
  }
}

async function readReduced(browser) {
  const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.addInitScript(LISTENER_CENSUS)
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(`${BASE}/pt-BR`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(BOOT_SETTLE_MS)
  await page.mouse.move(CROSS_X, CROSS_FROM_Y)
  await frame(page)

  const read = await page.evaluate(
    ({ cursor, glow, base, mid, core }) => {
      const painted = (selector) => {
        const node = document.querySelector(selector)
        if (!node) return null
        const style = getComputedStyle(node)
        return { display: style.display, color: style.color, opacity: style.opacity }
      }
      return {
        cursorRoot: document.querySelectorAll(cursor).length,
        glowCount: document.querySelectorAll(glow).length,
        baseLayer: painted(base),
        midLayer: painted(mid),
        coreLayer: painted(core),
      }
    },
    { cursor: CURSOR, glow: GLOW, base: BASE_LAYER, mid: MID_LAYER, core: CORE_LAYER },
  )
  const census = await listeners(page)
  await context.close()
  return { ...read, listeners: census, errors }
}

async function readTouch(browser) {
  const context = await browser.newContext({
    viewport: TOUCH_VIEWPORT,
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  await page.addInitScript(LISTENER_CENSUS)
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(`${BASE}/pt-BR`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(BOOT_SETTLE_MS)

  const sampleDrift = () =>
    page.evaluate((mid) => {
      const node = document.querySelector(mid)
      return node ? getComputedStyle(node).transform : null
    }, MID_LAYER)

  const first = await sampleDrift()
  await page.waitForTimeout(DRIFT_SAMPLE_MS)
  const second = await sampleDrift()

  const read = await page.evaluate(
    ({ cursor, glow }) => ({
      cursorRoot: document.querySelectorAll(cursor).length,
      glowCount: document.querySelectorAll(glow).length,
      pointerFine: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    }),
    { cursor: CURSOR, glow: GLOW },
  )
  const census = await listeners(page)
  await context.close()
  return {
    ...read,
    drift: { first, second, moved: first !== second },
    listeners: census,
    errors,
  }
}

async function main() {
  const browser = await chromium.launch()
  let reads
  try {
    const defaultRead = await readDefault(browser)
    const reducedRead = await readReduced(browser)
    const touchRead = await readTouch(browser)
    reads = {
      base: BASE,
      viewport: VIEWPORT,
      crossScrollY: CROSS_SCROLL_Y,
      path: { x: CROSS_X, fromY: CROSS_FROM_Y, toY: CROSS_TO_Y, stepY: CROSS_STEP_Y },
      ...defaultRead,
      reduced: reducedRead,
      touch: touchRead,
    }
  } finally {
    await browser.close()
  }

  const summary = {
    vertical: {
      steps: reads.vertical.steps,
      dips: reads.vertical.dips,
      outsideField: reads.vertical.outsideField,
      minOpacity: reads.vertical.minOpacity,
      distinctCentres: reads.vertical.distinctCentres,
      maxDeviation: [reads.vertical.maxDeviationX, reads.vertical.maxDeviationY],
      firstDip: reads.vertical.firstDip,
      firstOutsideField: reads.vertical.firstOutsideField,
    },
    diagonal: {
      steps: reads.diagonal.steps,
      dips: reads.diagonal.dips,
      outsideField: reads.diagonal.outsideField,
      minOpacity: reads.diagonal.minOpacity,
      maxDeviation: [reads.diagonal.maxDeviationX, reads.diagonal.maxDeviationY],
    },
    gapAtCrossing: reads.geometryAtCrossing.gapPx,
    titleBoxToGapAtCrossing: reads.geometryAtCrossing.titleBoxToGapPx,
    pairMarkers: reads.geometryAtCrossing.pairMarkers,
    pairChildren: reads.geometryAtCrossing.pairChildren,
    pointermove: {
      default: reads.listeners.pointermove,
      reduced: reads.reduced.listeners.pointermove,
      touch: reads.touch.listeners.pointermove,
    },
    // The light's own registrations, measured as the difference against the reduced-motion context:
    // that context mounts neither the cursor nor the flashlight's effect, so whatever it still
    // registers (the framework's own devtools/route-announcer listeners) is the baseline.
    lightListeners: {
      fieldAdds:
        (reads.listeners.pointermove.net.document || 0) -
        (reads.reduced.listeners.pointermove.net.document || 0),
      maskAdds:
        (reads.listeners.pointermove.net['<section>'] || 0) -
        (reads.reduced.listeners.pointermove.net['<section>'] || 0),
      reducedSectionAdds: reads.reduced.listeners.pointermove.net['<section>'] || 0,
      touchAdds:
        (reads.touch.listeners.pointermove.net.document || 0) -
        (reads.reduced.listeners.pointermove.net.document || 0),
    },
    reduced: {
      cursorRoot: reads.reduced.cursorRoot,
      glowCount: reads.reduced.glowCount,
      baseColor: reads.reduced.baseLayer && reads.reduced.baseLayer.color,
      midDisplay: reads.reduced.midLayer && reads.reduced.midLayer.display,
    },
    touch: {
      cursorRoot: reads.touch.cursorRoot,
      glowCount: reads.touch.glowCount,
      pointerFine: reads.touch.pointerFine,
      drift: reads.touch.drift.moved,
    },
    errors: [
      ...reads.errors,
      ...reads.reduced.errors,
      ...reads.touch.errors,
    ],
  }
  console.log(JSON.stringify(summary, null, 2))

  if (process.env.READ_ONLY) {
    console.log('READ_ONLY — nothing written')
    return
  }

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, `${JSON.stringify(reads, null, 2)}\n`, 'utf8')
  console.log(`wrote ${OUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
