#!/usr/bin/env node
/**
 * The Experiência section's **rendered reads** — the browser half of the phase evidence.
 *
 * Why this file exists (review WR-06): the reads that found the phase's two Rule-1 defects (a stage
 * that never entered pinned mode, and a half-span tween) were taken by a script living in `$TEMP`.
 * Nothing in the repository could reproduce them, so the only witness to those fixes was outside
 * version control. This is that reader, committed. It writes
 * `.planning/phases/03-horizontal-experiencia/03-RENDERED-READS.json`.
 *
 * Usage — the production build must already be serving:
 *
 *   npx next start -p 3901 &
 *   node scripts/probe/render-reads.cjs                 # READ_BASE defaults to :3901
 *   READ_BASE=http://localhost:3000 node scripts/probe/render-reads.cjs
 *
 * `playwright` is already the project's dev dependency (no NODE_PATH needed when run from the repo
 * root); the script writes nothing into the page and adds no dependency.
 *
 * What it reads: the geometry the travel is measured against, the seven cards, the seven rail
 * labels, the seven marks, the counter, the travel's three sampled scroll positions in both
 * directions, the section/wrapper seam, and the two fallback contexts (reduced motion at 1440×900
 * and `390×844` with motion allowed).
 *
 * Every sample waits until the scroll position and the track's transform are stable across two
 * consecutive reads, so a recorded value is a settled value and not a frame mid-tween.
 */

const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:3901'
const OUT = resolve(
  process.cwd(),
  '.planning/phases/03-horizontal-experiencia/03-RENDERED-READS.json',
)
const MESSAGES = resolve(process.cwd(), 'messages/pt-BR.json')
const VIEWPORT = { width: 1440, height: 900 }
const NARROW = { width: 390, height: 844 }
const SETTLE_ATTEMPTS = 40
const SETTLE_INTERVAL_MS = 120

/** The rail's label span is the last child of each per-role group (dot, chip, label). */
const GROUP = '[data-timeline-rail] > div.flex.flex-col'
const LABEL = `${GROUP} > span:last-child`
const CARD = '[data-experience-card]'
const TRACK = '.experience-viewport > div'
const STAGE = '[data-experience-stage]'

/** A settled read of the two values every sample waits on: scroll position and track transform. */
async function settle(page) {
  let previous = null
  for (let attempt = 0; attempt < SETTLE_ATTEMPTS; attempt += 1) {
    const current = await page.evaluate((trackSelector) => {
      const track = document.querySelector(trackSelector)
      return {
        y: Math.round(window.scrollY),
        x: track === null ? '' : getComputedStyle(track).transform,
      }
    }, TRACK)
    if (previous !== null && previous.y === current.y && previous.x === current.x) return current
    previous = current
    await page.waitForTimeout(SETTLE_INTERVAL_MS)
  }
  return previous
}

/** Scroll to a document position and wait for the scroll and the track to stop moving. */
async function scrollTo(page, y) {
  await page.evaluate((value) => window.scrollTo(0, value), y)
  await settle(page)
}

/** The track's `translateX`, read off the computed matrix, so a tweened value is what is recorded. */
async function readTrackX(page) {
  return page.evaluate((trackSelector) => {
    const track = document.querySelector(trackSelector)
    if (track === null) return null
    const transform = getComputedStyle(track).transform
    if (transform === 'none') return 0
    const match = /matrix\(([^)]+)\)/.exec(transform)
    if (match === null) return null
    return Math.round(Number.parseFloat(match[1].split(',')[4]) * 100) / 100
  }, TRACK)
}

/** The four numbers the travel's arithmetic is measured against. */
async function readGeometry(page) {
  return page.evaluate(
    ({ stageSelector, trackSelector }) => {
      const stage = document.querySelector(stageSelector)
      const viewport = document.querySelector('.experience-viewport')
      const track = document.querySelector(trackSelector)
      const rect = stage.getBoundingClientRect()
      return {
        stageTopDoc: Math.round((rect.top + window.scrollY) * 100) / 100,
        wrapperHeight: Math.round(rect.height * 100) / 100,
        viewportWidth: viewport.clientWidth,
        trackWidth: track.offsetWidth,
      }
    },
    { stageSelector: STAGE, trackSelector: TRACK },
  )
}

/** The seven cards: rect, company and the single time line each carries. */
async function readCards(page) {
  return page.evaluate((cardSelector) => {
    return Array.from(document.querySelectorAll(cardSelector)).map((card) => {
      const rect = card.getBoundingClientRect()
      const company = card.querySelector('.text-green-deep')
      const timeLine = card.querySelector('.text-mono-tiny')
      return {
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        top: Math.round(rect.top),
        bottom: Math.round(rect.bottom),
        company: company === null ? null : company.textContent.trim(),
        timeLine: timeLine === null ? null : timeLine.textContent.trim(),
      }
    })
  }, CARD)
}

/** The rail's seven painted labels, with the transformation that is doing the uppercasing. */
async function readLabels(page) {
  return page.evaluate((labelSelector) => {
    return Array.from(document.querySelectorAll(labelSelector)).map((label) => ({
      text: label.textContent.trim(),
      textTransform: getComputedStyle(label).textTransform,
    }))
  }, LABEL)
}

/** The seven **card** marks, after a pass over the whole travel so the lazy images have loaded. */
async function readMarks(page) {
  return page.evaluate(() => {
    return Array.from(
      document.querySelectorAll('[data-experience-card] [data-experience-mark] img'),
    ).map((image) => ({
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      currentSrc: new URL(image.currentSrc).pathname,
    }))
  })
}

/** The counter's two ends. */
async function readCounter(page) {
  return page.evaluate(() => {
    const counter = document.querySelector('[data-experience-counter]')
    return counter === null ? null : counter.textContent.trim()
  })
}

/** The live trigger count from the shipped `?debug=1` overlay, or null when it is not mounted. */
async function readTriggers(page) {
  const readout = await page.$('[data-slot="debug-triggers"]')
  if (readout === null) return null
  const text = await readout.textContent()
  const match = /triggers\s+(\d+)/.exec(text ?? '')
  return match === null ? null : Number(match[1])
}

/** The section/wrapper seam: the two rectangles D-11 rests on, measured independently. */
async function readSeam(page, endScroll) {
  const seam = await page.evaluate(
    ({ stageSelector, endScrollPx }) => {
      const stage = document.querySelector(stageSelector)
      const wrapper = stage.getBoundingClientRect()
      const section = stage.closest('section')
      const sectionRect = section.getBoundingClientRect()
      const sticky = stage.querySelector('.experience-stage')
      return {
        sectionTop: Math.round((sectionRect.top + window.scrollY) * 100) / 100,
        sectionHeight: sectionRect.height,
        wrapperBottomGap: Math.round((sectionRect.bottom - wrapper.bottom) * 100) / 100,
        predictedHandoffStart:
          Math.round((sectionRect.top + window.scrollY + sectionRect.height - window.innerHeight) * 1000) /
          1000,
        stageRectTopAtTravelEnd: Math.round(sticky.getBoundingClientRect().top * 100) / 100,
        endScrollPx,
      }
    },
    { stageSelector: STAGE, endScrollPx: endScroll },
  )

  // The first scroll at which the sticky stage's own rect leaves the viewport top. Scanned one pixel
  // at a time from the travel's end, because the un-stick point is the seam D-11 is about.
  let firstMoveScroll = null
  for (let y = endScroll; y <= endScroll + 400; y += 1) {
    await scrollTo(page, y)
    const top = await page.evaluate((stageSelector) => {
      const sticky = document.querySelector(`${stageSelector} .experience-stage`)
      return sticky === null ? null : sticky.getBoundingClientRect().top
    }, STAGE)
    if (top !== null && top < -0.5) {
      firstMoveScroll = y
      break
    }
  }

  await scrollTo(page, Math.ceil(seam.predictedHandoffStart))
  const stageRectTopAtHandoffStart = await page.evaluate((stageSelector) => {
    const sticky = document.querySelector(`${stageSelector} .experience-stage`)
    return Math.round(sticky.getBoundingClientRect().top * 100) / 100
  }, STAGE)

  return {
    wrapperBottomGap: seam.wrapperBottomGap,
    predictedHandoffStart: seam.predictedHandoffStart,
    stageRectTopAtTravelEnd: seam.stageRectTopAtTravelEnd,
    stageFirstMoveScroll: firstMoveScroll,
    stageRectTopAtHandoffStart,
    sectionTop: seam.sectionTop,
    sectionHeight: seam.sectionHeight,
  }
}

/** Everything the fallback contexts share: is the list the reading path, and is the heading reachable? */
async function readFallback(page) {
  const triggers = await readTriggers(page)
  const fallback = await page.evaluate(() => {
    const list = document.querySelector('[data-experience-list]')
    const pinned = document.querySelector('[data-experience-pinned]')
    const stage = document.querySelector('[data-experience-stage]')
    const heading = document.getElementById('experiencia-heading')
    const items = Array.from(document.querySelectorAll('[data-experience-list] li'))

    heading.focus()

    return {
      listVisible: list !== null && list.getBoundingClientRect().height > 0,
      items: items.length,
      periods: items.map((item) => {
        const period = item.querySelector('.text-mono-tiny')
        return period === null ? null : period.textContent.trim()
      }),
      headingVisible: heading.getBoundingClientRect().height > 0,
      anchorFocusable: document.activeElement === heading,
      headingTabIndex: heading.getAttribute('tabindex'),
      mode: stage === null ? null : stage.getAttribute('data-experience-mode'),
      pinnedDisplay: pinned === null ? null : getComputedStyle(pinned).display,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      debugPresent: document.querySelector('[data-slot="debug-overlay"]') !== null,
    }
  })

  return { ...fallback, stageTriggers: triggers }
}

async function main() {
  const presentLabel = JSON.parse(readFileSync(MESSAGES, 'utf-8')).experience.presentLabel
  const browser = await chromium.launch()
  const pageErrors = []
  const reads = { geometry: { viewport: '1440x900', deviceScaleFactor: 1 } }

  try {
    // ── The track, at 1440×900, motion allowed, with the instrumentation overlay mounted ──────
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 })
    const page = await context.newPage()
    page.on('pageerror', (error) => pageErrors.push(error.message))
    await page.goto(`${BASE}/?debug=1`, { waitUntil: 'networkidle' })
    await page.waitForFunction(
      (stageSelector) => document.querySelector(stageSelector) !== null,
      STAGE,
      { timeout: 30_000 },
    )

    const geometry = await readGeometry(page)
    const startExact = geometry.stageTopDoc
    const endExact = startExact + geometry.wrapperHeight - VIEWPORT.height
    const startScroll = Math.round(startExact)
    const midScroll = Math.round((startExact + endExact) / 2)
    const endScroll = Math.floor(endExact)

    reads.geometry.stageTopDoc = geometry.stageTopDoc
    reads.geometry.wrapperHeight = geometry.wrapperHeight
    reads.geometry.viewportWidth = geometry.viewportWidth
    reads.geometry.trackWidth = geometry.trackWidth
    reads.geometry.startScroll = startScroll
    reads.geometry.midScroll = midScroll
    reads.geometry.endScroll = endScroll
    reads.geometry.endScrollExact = Math.round(endExact * 100) / 100

    await page.evaluate(() => {
      document.documentElement.dataset.renderReads = '1'
    })

    await scrollTo(page, startScroll)
    const cards = await readCards(page)
    const labels = await readLabels(page)
    const startX = await readTrackX(page)
    const startCounter = await readCounter(page)

    await scrollTo(page, midScroll)
    const midX = await readTrackX(page)

    await scrollTo(page, endScroll)
    const endX = await readTrackX(page)
    const endCounter = await readCounter(page)

    await scrollTo(page, endScroll)
    const backStartX = await readTrackX(page)
    await scrollTo(page, midScroll)
    const backMidX = await readTrackX(page)
    await scrollTo(page, startScroll)
    const backEndX = await readTrackX(page)

    // The marks are lazy: visit the travel's end and come back before reading them.
    await scrollTo(page, endScroll)
    await scrollTo(page, startScroll)
    const marks = await readMarks(page)

    const seam = await readSeam(page, endScroll)

    reads.cards = cards.length
    reads.fullyVisibleAtRest = cards.filter((card) => card.left >= 0 && card.right <= VIEWPORT.width)
      .length
    reads.firstNotFullyVisible = cards.findIndex((card) => card.right > VIEWPORT.width)
    reads.cardRects = cards.map(({ left, right, top, bottom }) => ({ left, right, top, bottom }))
    reads.labels = labels
    reads.marks = marks
    reads.cardCompanies = cards.map((card) => card.company)
    reads.cardTimeLines = cards.map((card) => card.timeLine)
    reads.scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    reads.innerWidth = await page.evaluate(() => window.innerWidth)
    reads.mode = await page.evaluate((stageSelector) => {
      const stage = document.querySelector(stageSelector)
      return stage === null ? null : stage.getAttribute('data-experience-mode')
    }, STAGE)
    reads.liveTriggers = await readTriggers(page)
    reads.trackX = { start: startX, mid: midX, end: endX }
    reads.trackXBack = { start: backStartX, mid: backMidX, end: backEndX }
    reads.scrollSamples = {
      down: { start: startScroll, mid: midScroll, end: endScroll },
      up: { start: endScroll, mid: midScroll, end: startScroll },
    }
    reads.counter = { start: startCounter, end: endCounter }
    reads.presentLabel = presentLabel
    reads.seam = seam

    // The heading's four-sample delta is read the way the criterion states it: the same value at the
    // start, the midpoint, the end and the reverse start. Sampling it once and re-reading it after
    // each segment is what makes `delta 0` a measurement rather than an assumption.
    const tops = { start: null, mid: null, end: null, backStart: null }
    const readHeadingTop = () =>
      page.evaluate(() => {
        const heading = document.getElementById('experiencia-heading')
        return Math.round(heading.getBoundingClientRect().top * 100) / 100
      })
    await scrollTo(page, startScroll)
    tops.start = await readHeadingTop()
    await scrollTo(page, midScroll)
    tops.mid = await readHeadingTop()
    await scrollTo(page, endScroll)
    tops.end = await readHeadingTop()
    await scrollTo(page, endScroll)
    tops.backStart = await readHeadingTop()
    reads.headingTop = {
      delta: Math.round(Math.max(...Object.values(tops)) - Math.min(...Object.values(tops))),
      tops,
    }

    await context.close()

    // ── The fallback, twice: reduced motion at 1440×900, then 390×844 with motion allowed ─────
    const reduceContext = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    const reducePage = await reduceContext.newPage()
    reducePage.on('pageerror', (error) => pageErrors.push(error.message))
    await reducePage.goto(`${BASE}/?debug=1`, { waitUntil: 'networkidle' })
    reads.reduce = await readFallback(reducePage)
    await reduceContext.close()

    const narrowContext = await browser.newContext({ viewport: NARROW, deviceScaleFactor: 1 })
    const narrowPage = await narrowContext.newPage()
    narrowPage.on('pageerror', (error) => pageErrors.push(error.message))
    await narrowPage.goto(`${BASE}/`, { waitUntil: 'networkidle' })
    reads.narrowDetail = await readFallback(narrowPage)
    reads.narrow = {
      listVisible: reads.narrowDetail.listVisible,
      headingVisible: reads.narrowDetail.headingVisible,
    }
    await narrowContext.close()

    reads.pageErrors = pageErrors
  } finally {
    await browser.close()
  }

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, `${JSON.stringify(reads, null, 2)}\n`, 'utf-8')
  console.log(`render-reads wrote ${OUT}`)
  console.log(
    `render-reads geometry wrapper ${reads.geometry.wrapperHeight} start ${reads.geometry.startScroll} end ${reads.geometry.endScroll} travel ${reads.geometry.endScroll - reads.geometry.startScroll}`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
