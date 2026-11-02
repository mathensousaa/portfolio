#!/usr/bin/env node
/**
 * Phase 3's **rendered read** — the per-frame width across both dock crossings (`V12-NAV-01`).
 *
 * Why this file exists: the phase's observable is not "a transition is declared" but "sampling the
 * pill's width across the 80px crossing yields intermediate values in both directions". No source
 * probe can see an intermediate value — the shipped tree declared the transition and stepped anyway —
 * so the phase owes a browser read, committed so it can be re-run (`render-reads-04.cjs` precedent).
 *
 * Usage — the production build must already be serving:
 *
 *   npx next start -p 3000 &
 *   node scripts/probe/render-reads-nav.cjs                  # READ_BASE defaults to :3000
 *   READ_BASE=http://localhost:4000 node scripts/probe/render-reads-nav.cjs
 *
 * `playwright` is already a dev dependency (no NODE_PATH needed when run from the repo root); this
 * script adds no dependency, touches no manifest and writes nothing into the page. It writes
 * `.planning/phases/03-nav-collapse-expand/03-RENDERED-READS.json`.
 *
 * What it records, in the order it takes the reads:
 *
 *   1. The **expanded** resting width at 1440x900, computed and painted, plus the header's three
 *      child rectangles — the grid's outer columns are what "nothing else moved" means.
 *   2. The **down** crossing (scrollY 0 -> 240) sampled on every animation frame for 900ms. Each
 *      sample carries the width it painted and the width transition's own `currentTime`, read off
 *      `nav.getAnimations()`, so a sample cannot be attributed to the wrong animation.
 *   3. The **docked** resting width, and the capsule's delta against its active item after settling.
 *   4. The **up** crossing (240 -> 0) sampled the same way, then the capsule delta again.
 *   5. The **magnify-suspended flip**: with the pointer on the row, the stylesheet drops the width
 *      from the transition list, so the same crossing must step. Recorded, not asserted here — the
 *      comparison is in the evidence document.
 *   6. The **reduced-motion** context (`reducedMotion: 'reduce'`, motion allowed otherwise): the belt
 *      removes the nav's transitions, so both crossings must step and no width animation may exist.
 *   7. The **390-wide tab bar** at both scroll positions — the stylesheet's insets, not `max-content`.
 *   8. `CSS.supports('interpolate-size', 'allow-keywords')` and any page error.
 *
 * Set `READ_ONLY=1` to print the summary without writing the JSON (the RED-proof run).
 */
const { mkdirSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:3000'
const OUT = resolve(
  process.cwd(),
  '.planning/phases/03-nav-collapse-expand/03-RENDERED-READS.json',
)
const VIEWPORT = { width: 1440, height: 900 }
const NARROW = { width: 390, height: 844 }
const DOCKED_SCROLL_Y = 240
const SAMPLE_MS = 900
const SETTLE_MS = 700
const BOOT_SETTLE_MS = 2200
const SUPPORT_PROBE = ['interpolate-size', 'allow-keywords']

const NAV = '[data-dock-nav]'
const ROOT = '[data-dock-state]'
const CAPSULE = '[data-dock-capsule]'
const ACTIVE_LINK = '[data-dock-link][aria-current="true"]'
const INDICATOR = '[data-nav-indicator]'
const ACTIVE_ITEM = '[data-nav-link][aria-current="true"]'

/** One frame, resolved after the browser has painted it. */
async function frame(page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
}

/** Scroll to a document position and wait for the boot's own choreography to settle. */
async function scrollTo(page, y) {
  await page.evaluate((value) => window.scrollTo(0, value), y)
  await page.waitForTimeout(SETTLE_MS)
}

/**
 * Sample the pill's width on every animation frame while the page scrolls from `fromY` to `toY`.
 * Every sample carries the width transition's `currentTime` (or `null` when none is running), which
 * is what makes a sample attributable: a stepped crossing reports `null` throughout.
 */
async function sampleCrossing(page, fromY, toY) {
  return page.evaluate(
    async ({ fromY, toY, duration, navSelector, rootSelector }) => {
      const nav = document.querySelector(navSelector)
      const root = document.querySelector(rootSelector)
      if (nav === null || root === null) throw new Error('the dock nav or its state root is missing')

      window.scrollTo(0, fromY)
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      const start = performance.now()
      const frames = []
      window.scrollTo(0, toY)

      await new Promise((done) => {
        const step = (now) => {
          const width = Number.parseFloat(getComputedStyle(nav).width)
          const animation = nav
            .getAnimations()
            .find((candidate) => candidate.transitionProperty === 'width')
          frames.push({
            t: Math.round(now - start),
            width: Math.round(width * 100) / 100,
            state: root.getAttribute('data-dock-state'),
            inline: nav.style.width,
            at: animation === undefined ? null : Math.round(animation.currentTime),
            progress:
              animation === undefined
                ? null
                : Math.round((animation.effect.getComputedTiming().progress ?? 0) * 1000) / 1000,
          })
          if (now - start < duration) requestAnimationFrame(step)
          else done()
        }
        requestAnimationFrame(step)
      })
      return frames
    },
    {
      fromY,
      toY,
      duration: SAMPLE_MS,
      navSelector: NAV,
      rootSelector: ROOT,
    },
  )
}

/** The distinct painted widths of a series, in order. */
function distinctWidths(frames) {
  return [...new Set(frames.map((frameRow) => frameRow.width))]
}

/** A settled read of the two resting widths and the capsule's delta against its active item. */
async function restingRead(page) {
  return page.evaluate(
    ({
      navSelector,
      rootSelector,
      capsuleSelector,
      activeSelector,
      indicatorSelector,
      activeItemSelector,
    }) => {
      const nav = document.querySelector(navSelector)
      const root = document.querySelector(rootSelector)
      // The marker the visitor reads is the one the state shows: the dock's capsule while docked,
      // the expanded indicator at the top — and the dock's again below `md`, where the indicator is
      // never mounted (the tab bar is the nav). A hidden pair still has boxes, so reading the wrong
      // one would report a delta against a marker that is not painted.
      const docked = root !== null && root.getAttribute('data-dock-state') === 'docked'
      const indicator = document.querySelector(indicatorSelector)
      const useDock = docked || indicator === null
      const capsule = useDock ? document.querySelector(capsuleSelector) : indicator
      // The expanded indicator is placed from the `<li>`'s own box (`items.children[index]`), so the
      // item it is measured against is that carrier, not the anchor inside it.
      const activeItem = document.querySelector(activeItemSelector)
      const active = useDock
        ? document.querySelector(activeSelector)
        : activeItem === null
          ? null
          : activeItem.closest('[data-nav-item]')
      if (nav === null || root === null || capsule === null || active === null) {
        throw new Error('a resting read is missing an element')
      }
      const navRect = nav.getBoundingClientRect()
      const capsuleRect = capsule.getBoundingClientRect()
      const activeRect = active.getBoundingClientRect()
      return {
        state: root.getAttribute('data-dock-state'),
        widthComputed: Math.round(Number.parseFloat(getComputedStyle(nav).width) * 100) / 100,
        widthPainted: Math.round(navRect.width * 100) / 100,
        inline: nav.style.width,
        interpolateSize: getComputedStyle(nav).getPropertyValue('interpolate-size').trim(),
        capsuleDelta: Math.round((capsuleRect.left - activeRect.left) * 100) / 100,
        capsuleWidthDelta: Math.round((capsuleRect.width - activeRect.width) * 100) / 100,
        headerChildren: Array.from(document.querySelector(rootSelector).children).map((child) => {
          const rect = child.getBoundingClientRect()
          return { left: Math.round(rect.left * 100) / 100, width: Math.round(rect.width * 100) / 100 }
        }),
      }
    },
    {
      navSelector: NAV,
      rootSelector: ROOT,
      capsuleSelector: CAPSULE,
      activeSelector: ACTIVE_LINK,
      indicatorSelector: INDICATOR,
      activeItemSelector: ACTIVE_ITEM,
    },
  )
}

/** A fresh document at one viewport, settled past the boot's own choreography. */
async function openPage(browser, viewport, contextOptions) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, ...contextOptions })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(`${BASE}/pt-BR`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(BOOT_SETTLE_MS)
  return { context, page, errors }
}

async function main() {
  const browser = await chromium.launch()
  try {
    await readAll(browser)
  } finally {
    await browser.close()
  }
}

async function readAll(browser) {
  const reads = { base: BASE, viewport: VIEWPORT, samples: SAMPLE_MS }

  // ── 1-4. The two crossings at 1440, with the resting widths and the capsule deltas ─────────
  const wide = await openPage(browser, VIEWPORT)
  reads.support = await wide.page.evaluate(
    ([property, value]) => CSS.supports(property, value),
    SUPPORT_PROBE,
  )
  reads.expanded = await restingRead(wide.page)

  // The expanded indicator has no box until the magnify tick places it — a pre-existing state on
  // load (`placeIndicator`'s effect runs on the commit that does not yet render the span), recorded
  // as `expanded` above and not caused by this phase. The delta that matters is the placed one, so
  // the pointer enters the row once — the visitor's own path to placing it — and leaves again before
  // the marker is read.
  const placeholder = await wide.page.locator(NAV).boundingBox()
  if (placeholder !== null) {
    await wide.page.mouse.move(
      placeholder.x + placeholder.width / 3,
      placeholder.y + placeholder.height / 2,
    )
    await wide.page.waitForTimeout(SETTLE_MS)
    await wide.page.mouse.move(4, 4)
    await wide.page.waitForTimeout(SETTLE_MS)
  }
  reads.expandedPlaced = await restingRead(wide.page)
  reads.down = await sampleCrossing(wide.page, 0, DOCKED_SCROLL_Y)
  await wide.page.waitForTimeout(SETTLE_MS)
  reads.docked = await restingRead(wide.page)
  reads.up = await sampleCrossing(wide.page, DOCKED_SCROLL_Y, 0)
  await wide.page.waitForTimeout(SETTLE_MS)
  reads.returned = await restingRead(wide.page)

  // ── 5. The magnify-suspended flip: the pointer on the row, then the same crossing ─────────
  const box = await wide.page.locator(NAV).boundingBox()
  if (box === null) throw new Error('the nav has no box to hover')
  await wide.page.mouse.move(box.x + box.width / 3, box.y + box.height / 2)
  await wide.page.waitForTimeout(SETTLE_MS)
  reads.magnify = {
    before: await restingRead(wide.page),
    magnifyMarker: await wide.page.evaluate(
      (navSelector) =>
        document.querySelector(navSelector).querySelector('[data-magnify]') !== null,
      NAV,
    ),
    crossing: await sampleCrossing(wide.page, 0, DOCKED_SCROLL_Y),
  }
  await wide.page.mouse.move(4, 4)
  reads.errors = wide.errors
  await wide.context.close()

  // ── 6. Reduced motion: the belt removes the transitions, so both crossings step ───────────
  const reduce = await openPage(browser, VIEWPORT, { reducedMotion: 'reduce' })
  reads.reduce = {
    expanded: await restingRead(reduce.page),
    down: await sampleCrossing(reduce.page, 0, DOCKED_SCROLL_Y),
    docked: await restingRead(reduce.page),
    up: await sampleCrossing(reduce.page, DOCKED_SCROLL_Y, 0),
    returned: await restingRead(reduce.page),
    errors: reduce.errors,
  }
  await reduce.context.close()

  // ── 7. The tab bar at 390: the stylesheet's insets, not the declared keyword ─────────────
  const narrow = await openPage(browser, NARROW)
  reads.narrow = { viewport: NARROW, expanded: await restingRead(narrow.page) }
  await scrollTo(narrow.page, DOCKED_SCROLL_Y)
  reads.narrow.docked = await restingRead(narrow.page)
  reads.narrow.errors = narrow.errors
  await narrow.context.close()

  const summary = {
    support: reads.support,
    expanded: reads.expanded.widthComputed,
    docked: reads.docked.widthComputed,
    returned: reads.returned.widthComputed,
    downDistinct: distinctWidths(reads.down).length,
    upDistinct: distinctWidths(reads.up).length,
    capsuleDelta: [
      reads.expandedPlaced.capsuleDelta,
      reads.docked.capsuleDelta,
      reads.returned.capsuleDelta,
    ],
    magnifyDistinct: distinctWidths(reads.magnify.crossing).length,
    reduceDistinct: [distinctWidths(reads.reduce.down).length, distinctWidths(reads.reduce.up).length],
    narrow: [reads.narrow.expanded.widthComputed, reads.narrow.docked.widthComputed],
    errors: [reads.errors.length, reads.reduce.errors.length, reads.narrow.errors.length],
  }
  console.log(`phase-nav-morph-read ${JSON.stringify(summary)}`)
  console.log(
    `phase-nav-morph-read down ${distinctWidths(reads.down).join(',')}`,
  )
  console.log(
    `phase-nav-morph-read up ${distinctWidths(reads.up).join(',')}`,
  )
  console.log(
    `phase-nav-morph-read reduce ${JSON.stringify({
      down: distinctWidths(reads.reduce.down),
      up: distinctWidths(reads.reduce.up),
    })}`,
  )

  if (process.env.READ_ONLY === '1') return

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, `${JSON.stringify(reads, null, 2)}\n`, 'utf8')
  console.log(`phase-nav-morph-read written ${OUT}`)
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error('phase-nav-morph-read FAILED', error)
    process.exit(1)
  },
)
