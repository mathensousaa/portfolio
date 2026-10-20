#!/usr/bin/env node
/**
 * Phase 4's **rendered reads** — the browser half of the glass-chrome evidence.
 *
 * Three of the phase's eight roadmap criteria are properties of the painted page, not of the source:
 * a blurred backdrop, a row that widens, and two controls that do not move. No source probe can see
 * any of them, and a plausible-looking tree can ship a magnify that never widens anything. This is
 * the reader that measures them, committed so the reading is reproducible (the
 * `scripts/probe/render-reads.cjs` precedent).
 *
 * Usage — the production build must already be serving:
 *
 *   npx next start -p 4005 &
 *   node scripts/probe/render-reads-04.cjs                  # READ_BASE defaults to :4005
 *   READ_BASE=http://localhost:3000 node scripts/probe/render-reads-04.cjs
 *
 * `playwright` is already the project's dev dependency (no `NODE_PATH` needed when run from the repo
 * root); the script writes nothing into the page, adds no dependency and touches no package
 * manifest. It writes `.planning/phases/04-glass-chrome/04-RENDERED-READS.json`.
 *
 * What it reads, in the order it takes them:
 *
 *   1. The **docked** state: the pill's computed filter, surface, shadow and border width; the row's
 *      width and the free space beside the pointer at rest and while an icon is hovered; and the
 *      capsule against the active icon — then again while a **different** icon is hovered, which is
 *      where "the capsule marks the section, not the pointer" is either true or false.
 *   2. The **expanded** state at the top of the document: the same eight reads, the two label
 *      colours, the wordmark's and the toggle's rectangles while the nav magnifies, and — stepping
 *      the scroll through the six anchors — which label the capsule covers for each section.
 *   2b. The same six sections on the **wheel** path: a real wheel turn every 400px, sampled at each
 *      settled position, with the index the app marked read against an oracle this reader computes
 *      from live rectangles. The jump path above reads correctly even with an entry-time snapshot,
 *      so the wheel is what proves the continuous path.
 *   2c. The **dock cycle**, in one document: top → docked → top. Every other block opens a fresh
 *      document per state, so a width measured while docked and never cleared is invisible to all of
 *      them; only a document that was docked and then is not can see it. The recovered top width,
 *      the inline value left behind, and whether any labelled item crosses the pill's edge or
 *      reaches the CV affordance are what this read records.
 *   3. The **reduced-motion** context: the largest box delta and the gap delta with the pointer over
 *      an icon (both must be zero), whether the capsule still marks the section, and how many icons
 *      resolve to a shipped section.
 *   4. The page surface, the six carriers, the tooltip's two triggers, and the **two-owner
 *      sequence** — focus one anchor, hover another, leave the pill — which is the read that
 *      distinguishes "both triggers paint a tooltip" from "each trigger owns its own".
 *   5. The **docked pill at 375 x 812 and 320 x 568** — the same three surface properties the
 *      desktop read takes, plus whether the pill's box and its seven targets stay inside the
 *      viewport. Criterion 1 was only ever proved at 1440, which is exactly where "the dock has no
 *      surface below `md`" cannot appear; the docked state is width-independent, so these are the
 *      reads that can catch it.
 *
 * The capsule's `x` is measured **against the active icon** (`capsule.left - active.left`), because
 * that is the claim D-03 makes: the marker sits on the section's icon. The absolute lefts are
 * recorded beside it so a reader can see what was subtracted — the pill itself re-centres as it
 * grows, so the absolute value legitimately moves while the relative one must not.
 *
 * Every sample waits until the value in question is stable across two consecutive reads, so a
 * recorded number is a settled number and not a frame mid-tween.
 */

const { mkdirSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:4005'
const OUT = resolve(process.cwd(), '.planning/phases/04-glass-chrome/04-RENDERED-READS.json')
const VIEWPORT = { width: 1440, height: 900 }
/**
 * The two sizes criterion 1 has to be proved at. The phase's evidence was taken at 1440 only, which
 * is exactly where the "no surface below `md`" regression cannot appear — the docked state is
 * width-independent, so 375 is the device the bug was reported on and 320 is the narrowest width the
 * docked pill has to stay inside.
 */
const NARROW_VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 320, height: 568 },
]
const NARROW_SCROLL_Y = 400
const DEVICE_SCALE_FACTOR = 1
const DOCKED_SCROLL_Y = 240
const SETTLE_ATTEMPTS = 50
const SETTLE_INTERVAL_MS = 100
/** One wheel notch: far enough to be a real turn, small enough to land inside every section. */
const WHEEL_DELTA_PX = 400
/** A wheel pass reads at most this many settled positions before it gives up. */
const WHEEL_MAX_STEPS = 80
/** How long one wheel notch is allowed to keep scrolling before it is called settled. */
const WHEEL_SETTLE_MS = 80

/** The one shared node, in both states. */
const NAV = '[data-dock-nav]'
/** The dock's six anchors. */
const DOCK_LINK = '[data-dock-link]'
/** The two decorative nodes the tooltip and the marker are. */
const CAPSULE = '[data-dock-capsule]'
const TOOLTIP = '[data-dock-tooltip]'
/** The expanded state's marker and its labels. */
const INDICATOR = '[data-nav-indicator]'
const NAV_LINK = '[data-nav-link]'
const NAV_LABEL = '[data-nav-label]'
/** The wordmark — the one `[data-nav-item]` that is neither the nav, an item, a group nor an anchor. */
const LOGO = 'header [data-nav-item]:not([data-dock-nav]):not(li):not([role]):not(a)'
/** The language group. */
const TOGGLE = '[role="group"][aria-label]'
/** The labelled CV affordance — the sibling the four expanded labels must not reach when undocked. */
const CV_BUTTON = 'a[data-magnet-target="cv-button"]'
/**
 * The largest rounding one `getBoundingClientRect` takes — half a CSS pixel. Two boxes are "equal"
 * and "not crossing" within this, so the read is not decided by sub-pixel layout noise.
 */
const GEOMETRY_EPSILON_PX = 0.5

/**
 * The six carriers D-12 names, one selector per file in `phase-04-entrance.ts`'s list, so `carriers`
 * counts carriers that are *proven present* rather than nodes that happen to share an attribute.
 * The attribute itself is on nine elements (the header root and the four nav items included); the
 * evidence file records that total beside this count.
 */
const CARRIER_SELECTORS = {
  'header.tsx': 'header[data-nav-item]',
  'logo.tsx': LOGO,
  'navbar.tsx': '[data-dock-nav]',
  'navbar-link.tsx': 'li[data-nav-item]',
  'download-cv-button.tsx': 'a[data-magnet-target="cv-button"][data-nav-item]',
  'language-switcher.tsx': '[role="group"][aria-label][data-nav-item]',
}

/** The six sections, in document order, as the anchors name them (`hero` is the `#top` anchor). */
const SECTIONS = [
  { name: 'hero', anchor: '#top' },
  { name: 'sobre', anchor: '#sobre' },
  { name: 'skills', anchor: '#skills' },
  { name: 'projetos', anchor: '#projetos' },
  { name: 'experiencia', anchor: '#experiencia' },
  { name: 'contato', anchor: '#contato' },
]

const round = (value) => Math.round(value * 100) / 100

/** Read until the value stops changing across two consecutive samples. */
async function settle(page, read) {
  let previous = null
  for (let attempt = 0; attempt < SETTLE_ATTEMPTS; attempt += 1) {
    const current = JSON.stringify(await read())
    if (previous !== null && previous === current) return JSON.parse(current)
    previous = current
    await page.waitForTimeout(SETTLE_INTERVAL_MS)
  }
  return JSON.parse(previous)
}

/** Take the pointer off the header, then wait for the row to return to its base. */
async function restPointer(page) {
  await page.mouse.move(4, 460, { steps: 4 })
  await page.waitForTimeout(SETTLE_INTERVAL_MS)
}

/** Put the pointer in the middle of one element, without Playwright's own hover bookkeeping. */
async function hoverElement(page, selector, index) {
  const box = await page.locator(selector).nth(index).boundingBox()
  if (box === null) throw new Error(`no box for ${selector}[${index}] — the element is not laid out`)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 })
  await page.waitForTimeout(SETTLE_INTERVAL_MS)
}

/** The pill's measured surface and its box. */
function readPill(page) {
  return page.evaluate((selector) => {
    const nav = document.querySelector(selector)
    if (nav === null) return null
    const styles = window.getComputedStyle(nav)
    const rect = nav.getBoundingClientRect()
    const strip = (value) => value.replace(/"/g, '')
    return {
      width: Math.round(rect.width * 100) / 100,
      left: Math.round(rect.left * 100) / 100,
      backdropFilter: strip(styles.backdropFilter || styles.webkitBackdropFilter || 'none'),
      backgroundColor: strip(styles.backgroundColor),
      boxShadow: strip(styles.boxShadow),
      borderWidth: styles.borderTopWidth,
    }
  }, NAV)
}

/** The capsule, measured against the icon it marks, plus the two raw lefts. */
function readCapsule(page) {
  return page.evaluate(
    ({ capsuleSelector, linkSelector }) => {
      const capsule = document.querySelector(capsuleSelector)
      const icons = Array.from(document.querySelectorAll(linkSelector))
      if (capsule === null) return null
      const active = icons.find((icon) => icon.getAttribute('aria-current') === 'true') ?? icons[0]
      if (active === undefined) return null
      const c = capsule.getBoundingClientRect()
      const a = active.getBoundingClientRect()
      const round = (value) => Math.round(value * 100) / 100
      return {
        x: round(c.left - a.left),
        width: round(c.width),
        capsuleLeft: round(c.left),
        activeLeft: round(a.left),
      }
    },
    { capsuleSelector: CAPSULE, linkSelector: DOCK_LINK },
  )
}

/** The free space between two items' marks, edge to edge. */
function readGap(page, itemSelector, markSelector, first, second) {
  return page.evaluate(
    ({ itemSelector: items, markSelector: marks, firstIndex, secondIndex }) => {
      const nodes = Array.from(document.querySelectorAll(items))
      const markOf = (node) => (marks === null ? node : node.querySelector(marks))
      const a = markOf(nodes[firstIndex])
      const b = markOf(nodes[secondIndex])
      if (a === null || b === null) return null
      const aRect = a.getBoundingClientRect()
      const bRect = b.getBoundingClientRect()
      return Math.round((bRect.left - aRect.right) * 100) / 100
    },
    { itemSelector, markSelector, firstIndex: first, secondIndex: second },
  )
}

/** The widths of every item box, so a "did it move" answer is a number. */
function readItemWidths(page, itemSelector) {
  return page.evaluate((selector) => {
    return Array.from(document.querySelectorAll(selector)).map(
      (node) => Math.round(node.getBoundingClientRect().width * 100) / 100,
    )
  }, itemSelector)
}

/** The expanded marker's coverage: which label the capsule's own rectangle sits over. */
function readIndicatorCoverage(page) {
  return page.evaluate(
    ({ indicatorSelector, itemSelector }) => {
      const indicator = document.querySelector(indicatorSelector)
      const items = Array.from(document.querySelectorAll(itemSelector))
      if (indicator === null || items.length === 0) return null
      const i = indicator.getBoundingClientRect()
      const round = (value) => Math.round(value * 100) / 100
      const overlaps = items.map((item) => {
        const rect = item.getBoundingClientRect()
        return Math.max(0, Math.min(i.right, rect.right) - Math.max(i.left, rect.left))
      })
      let best = 0
      for (let index = 1; index < overlaps.length; index += 1) {
        if (overlaps[index] > overlaps[best]) best = index
      }
      return {
        index: overlaps[best] > 0 ? best : -1,
        indicatorLeft: round(i.left),
        indicatorWidth: round(i.width),
        itemLefts: items.map((item) => round(item.getBoundingClientRect().left)),
        overlaps: overlaps.map(round),
      }
    },
    { indicatorSelector: INDICATOR, itemSelector: NAV_LINK },
  )
}

/** Two rectangles, so a delta is a subtraction a reader can repeat. */
function readAnchors(page) {
  return page.evaluate(
    ({ logoSelector, toggleSelector }) => {
      const read = (selector) => {
        const node = document.querySelector(selector)
        if (node === null) return null
        const rect = node.getBoundingClientRect()
        const round = (value) => Math.round(value * 100) / 100
        return { x: round(rect.left), right: round(rect.right), width: round(rect.width) }
      }
      return { logo: read(logoSelector), toggle: read(toggleSelector) }
    },
    { logoSelector: LOGO, toggleSelector: TOGGLE },
  )
}

/** The two label colours, read from the same property the tint writes. */
function readLabelColors(page) {
  return page.evaluate((selector) => {
    return Array.from(document.querySelectorAll(selector)).map((node) => {
      return {
        text: node.textContent.trim(),
        color: window.getComputedStyle(node).color,
      }
    })
  }, NAV_LABEL)
}

/** The tooltip's painted state and its text. */
function readTooltip(page) {
  return page.evaluate((selector) => {
    const tooltip = document.querySelector(selector)
    if (tooltip === null) return null
    const styles = window.getComputedStyle(tooltip)
    return {
      opacity: Number(styles.opacity),
      visibility: styles.visibility,
      text: tooltip.textContent.trim(),
    }
  }, TOOLTIP)
}

/** Open a fresh document and let its first paint settle. */
async function openPage(browser, errors, extra = {}) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    ...extra,
  })
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector(DOCK_LINK, { state: 'attached', timeout: 30_000 })
  await page.waitForTimeout(700)
  return { context, page }
}

/** Scroll to the docked state and wait out the 380ms morph before reading anything. */
async function dock(page) {
  await page.evaluate((y) => window.scrollTo(0, y), DOCKED_SCROLL_Y)
  await page.waitForFunction(
    () => document.querySelector('[data-dock-state="docked"]') !== null,
    undefined,
    { timeout: 15_000 },
  )
  await page.waitForTimeout(700)
  await restPointer(page)
}

/**
 * The expanded pill's geometry as one snapshot: the pill's box, the width written on it inline, the
 * four labelled items and the labelled CV affordance beside it.
 *
 * The inline width is read from `style.width` rather than from the computed box on purpose — an
 * inline value and a box of the same number are indistinguishable in `getBoundingClientRect`, and
 * the difference between "the stylesheet sized this pill" and "a measurement left over from the
 * other state is still pinning it" is exactly what the dock cycle below has to tell apart.
 */
function readExpandedGeometry(page) {
  return page.evaluate(
    ({ navSelector, labelSelector, cvSelector }) => {
      const nav = document.querySelector(navSelector)
      if (nav === null) return null
      const round = (value) => Math.round(value * 100) / 100
      const box = (node) => {
        const rect = node.getBoundingClientRect()
        return { left: round(rect.left), right: round(rect.right), width: round(rect.width) }
      }
      const cv = document.querySelector(cvSelector)
      return {
        state: document.querySelector('[data-dock-state]').getAttribute('data-dock-state'),
        inlineWidth: nav.style.width,
        pill: box(nav),
        cv: cv === null ? null : box(cv),
        labels: Array.from(document.querySelectorAll(labelSelector)).map((node) => {
          return { text: node.textContent.trim(), ...box(node) }
        }),
      }
    },
    { navSelector: NAV, labelSelector: NAV_LINK, cvSelector: CV_BUTTON },
  )
}

/**
 * The **dock cycle**, in one document: top → docked → top.
 *
 * Every other block in this reader opens a fresh document per state, which is why the phase missed
 * this failure for two revisions: a measurement written while docked is indistinguishable from a
 * laid-out width in a document that was *born* in the top state. Only a document that was docked
 * and then is not can see it. The claim is D-02's and D-07's together — the morph resizes the glass,
 * and the expanded state keeps its own labelled geometry — so the cycle reads the pre-dock top
 * state, the docked state, and the top state again in the same page, then asserts three things:
 * the recovered width equals the width the top state had before the dock, nothing survives inline,
 * and no labelled item crosses the pill's edges or reaches the CV affordance beside it.
 */
async function dockCycle(page) {
  await restPointer(page)
  const before = await settle(page, () => readExpandedGeometry(page))
  await dock(page)
  const docked = await settle(page, () => readExpandedGeometry(page))
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForFunction(
    () => document.querySelector('[data-dock-state="top"]') !== null,
    undefined,
    { timeout: 15_000 },
  )
  await page.waitForTimeout(700)
  await restPointer(page)
  const after = await settle(page, () => readExpandedGeometry(page))
  const widthDelta = round(Math.abs(after.pill.width - before.pill.width))
  const crossing = after.labels.filter((label) => {
    return (
      label.left < after.pill.left - GEOMETRY_EPSILON_PX ||
      label.right > after.pill.right + GEOMETRY_EPSILON_PX
    )
  })
  const reachingCv =
    after.cv === null
      ? []
      : after.labels.filter((label) => {
          return label.right > after.cv.left + GEOMETRY_EPSILON_PX
        })
  return {
    state: after.state,
    inlineWidth: { top: before.inlineWidth, docked: docked.inlineWidth, after: after.inlineWidth },
    width: {
      top: before.pill.width,
      docked: docked.pill.width,
      after: after.pill.width,
      delta: widthDelta,
    },
    labels: after.labels,
    cv: after.cv,
    crossing,
    reachingCv,
    passes:
      after.state === 'top' &&
      after.inlineWidth === '' &&
      widthDelta <= GEOMETRY_EPSILON_PX &&
      crossing.length === 0 &&
      reachingCv.length === 0,
  }
}

/**
 * The docked pill at one narrow viewport — the read criterion 1 was never taken at.
 *
 * The docked state is not gated on width, so this is the state a phone actually shows; the read
 * records the same three surface properties the desktop read takes, plus whether the pill's box and
 * its seven targets stay inside the viewport. Nothing here touches the page: it opens its own
 * document, docks it, and closes it.
 */
async function readNarrow(browser, errors, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: DEVICE_SCALE_FACTOR })
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector(DOCK_LINK, { state: 'attached', timeout: 30_000 })
  await page.waitForTimeout(700)
  await page.evaluate((y) => window.scrollTo(0, y), NARROW_SCROLL_Y)
  await page.waitForFunction(
    () => document.querySelector('[data-dock-state="docked"]') !== null,
    undefined,
    { timeout: 15_000 },
  )
  await page.waitForTimeout(700)
  const read = await settle(page, () =>
    page.evaluate(
      ({ navSelector, linkSelector }) => {
        const nav = document.querySelector(navSelector)
        if (nav === null) return null
        const styles = window.getComputedStyle(nav)
        const rect = nav.getBoundingClientRect()
        const icons = Array.from(document.querySelectorAll(linkSelector))
        const boxes = icons.map((icon) => icon.getBoundingClientRect())
        const round = (value) => Math.round(value * 100) / 100
        return {
          width: round(rect.width),
          left: round(rect.left),
          right: round(rect.right),
          backdropFilter: styles.backdropFilter || styles.webkitBackdropFilter || 'none',
          backgroundColor: styles.backgroundColor,
          boxShadow: styles.boxShadow,
          borderWidth: styles.borderTopWidth,
          icons: icons.length,
          iconLeft: boxes.length === 0 ? null : round(Math.min(...boxes.map((box) => box.left))),
          iconRight: boxes.length === 0 ? null : round(Math.max(...boxes.map((box) => box.right))),
          iconsInsideViewport: boxes.every(
            (box) => box.left >= 0 && box.right <= window.innerWidth,
          ),
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }
      },
      { navSelector: NAV, linkSelector: DOCK_LINK },
    ),
  )
  await context.close()
  return { viewport: `${viewport.width}x${viewport.height}`, ...read }
}

/** The rendered focus ring on one of the two item sets. */
function readRing(page, selector, index) {
  return page.evaluate(
    ({ selector: target, index: at }) => {
      const node = document.querySelectorAll(target)[at]
      if (node === undefined) return null
      node.focus()
      const styles = window.getComputedStyle(node)
      return {
        style: styles.outlineStyle,
        width: styles.outlineWidth,
        offset: styles.outlineOffset,
        color: styles.outlineColor,
        textColor: styles.color,
        colorMatchesText: styles.outlineColor === styles.color,
      }
    },
    { selector, index },
  )
}

/**
 * One **wheel pass** down the whole page, sampled at every settled position.
 *
 * This is the path the verifier's second blocker lives on. A hash jump produces an
 * `IntersectionObserver` entry at full coverage, so the old entry-time snapshot read correctly at
 * every jump; continuous scrolling never re-fires, so the map stayed frozen at whatever share a
 * section held when it first entered the band. The wheel is therefore the instrument: the reader
 * turns the wheel, waits for the smooth scroll to settle, and records three things at each stop —
 * the section the band's centre is actually inside (**the oracle**, computed from live rectangles
 * by this reader and by nothing in the app), the index the app marked (`aria-current`), and the
 * capsule's offset from that icon.
 */
async function wheelPass(page) {
  const samples = []
  let previous = null
  for (let step = 0; step < WHEEL_MAX_STEPS; step += 1) {
    await page.mouse.move(VIEWPORT.width / 2, VIEWPORT.height / 2)
    await page.mouse.wheel(0, WHEEL_DELTA_PX)
    let lastY = -1
    let sample = null
    for (let attempt = 0; attempt < SETTLE_ATTEMPTS; attempt += 1) {
      await page.waitForTimeout(WHEEL_SETTLE_MS)
      sample = await page.evaluate(
        ({ ids, linkSelector }) => {
          const round = (value) => Math.round(value * 100) / 100
          const bandTop = window.innerHeight * 0.45
          const bandBottom = window.innerHeight * 0.55
          const centre = (bandTop + bandBottom) / 2
          let expectedIndex = 0
          ids.forEach((id, index) => {
            const node = document.getElementById(id)
            if (node === null) return
            const rect = node.getBoundingClientRect()
            if (rect.top <= centre && rect.bottom > centre) expectedIndex = index
          })
          const icons = Array.from(document.querySelectorAll(linkSelector))
          const activeIndex = icons.findIndex(
            (icon) => icon.getAttribute('aria-current') === 'true',
          )
          const capsule = document.querySelector('[data-dock-capsule]')
          const active = icons[activeIndex]
          return {
            scrollY: Math.round(window.scrollY),
            expectedIndex,
            activeIndex,
            capsuleDelta:
              capsule === null || active === undefined
                ? null
                : round(
                    capsule.getBoundingClientRect().left - active.getBoundingClientRect().left,
                  ),
            atBottom:
              Math.abs(
                window.scrollY + window.innerHeight - document.documentElement.scrollHeight,
              ) <= 2,
          }
        },
        { ids: SECTIONS.map((section) => section.name), linkSelector: DOCK_LINK },
      )
      if (sample.scrollY === lastY) break
      lastY = sample.scrollY
    }
    if (sample === null) break
    if (previous !== null && sample.scrollY === previous.scrollY) {
      samples.push(sample)
      if (sample.atBottom) break
      break
    }
    previous = sample
    samples.push(sample)
    if (sample.atBottom) break
  }
  const mismatches = samples.filter((sample) => sample.expectedIndex !== sample.activeIndex)
  return {
    samples,
    mismatches,
    settledPositions: samples.length,
    passes: mismatches.length === 0,
    endActive: samples.length === 0 ? null : samples[samples.length - 1].activeIndex,
    endExpected: samples.length === 0 ? null : samples[samples.length - 1].expectedIndex,
  }
}

async function main() {
  const browser = await chromium.launch()
  const pageErrors = []
  const reads = {
    viewport: `${VIEWPORT.width}x${VIEWPORT.height}`,
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    base: BASE,
  }

  try {
    // ── 1. The docked state, from a freshly loaded document ─────────────────────────────────────
    const dockRun = await openPage(browser, pageErrors)
    const dockPage = dockRun.page
    await dock(dockPage)

    const dockWidthRest = await settle(dockPage, () => readPill(dockPage).then((pill) => pill.width))
    const dockStyles = await readPill(dockPage)
    const dockCapsuleRest = await settle(dockPage, () => readCapsule(dockPage))
    const dockIcons = await dockPage.evaluate((s) => document.querySelectorAll(s).length, DOCK_LINK)
    const dockIconBox = await dockPage.evaluate((s) => {
      const rect = document.querySelector(s).getBoundingClientRect()
      const round = (value) => Math.round(value * 100) / 100
      return { width: round(rect.width), height: round(rect.height) }
    }, DOCK_LINK)
    const dockActiveIndex = await dockPage.evaluate((s) => {
      return Array.from(document.querySelectorAll(s)).findIndex(
        (icon) => icon.getAttribute('aria-current') === 'true',
      )
    }, DOCK_LINK)

    // The pointer lands on one icon; the free space is measured between it and its right neighbour.
    const dockHoverIndex = 2
    const dockGapPair = [dockHoverIndex, dockHoverIndex + 1]
    const dockGapRest = await settle(dockPage, () =>
      readGap(dockPage, DOCK_LINK, 'svg', ...dockGapPair),
    )
    const dockWidthsRest = await readItemWidths(dockPage, DOCK_LINK)
    await hoverElement(dockPage, DOCK_LINK, dockHoverIndex)
    const dockWidthHover = await settle(dockPage, () =>
      readPill(dockPage).then((pill) => pill.width),
    )
    const dockGapHover = await settle(dockPage, () =>
      readGap(dockPage, DOCK_LINK, 'svg', ...dockGapPair),
    )
    const dockWidthsHovered = await readItemWidths(dockPage, DOCK_LINK)

    // The tooltip, on hover and then on keyboard focus — the same name from both triggers.
    const tooltipHover = await settle(dockPage, () => readTooltip(dockPage))
    const dockRing = await readRing(dockPage, DOCK_LINK, dockHoverIndex)
    const tooltipFocus = await settle(dockPage, () => readTooltip(dockPage))
    await dockPage.evaluate(() => document.activeElement.blur())
    await restPointer(dockPage)

    // The two owners, in sequence (D-10): tab to the last anchor, hover a different one, then take
    // the pointer off the pill. A single shared hover/focus index erased the tooltip the focused
    // anchor still owned at the last step, so this read is the one each-trigger-in-isolation cannot
    // make. The last line proves the tooltip does clear when neither source holds an anchor.
    await dockPage.evaluate((selector) => {
      const last = document.querySelectorAll(selector)[5]
      if (last !== undefined) last.focus()
    }, DOCK_LINK)
    await dockPage.waitForTimeout(SETTLE_INTERVAL_MS * 2)
    const tooltipFocusedAlone = await readTooltip(dockPage)
    await hoverElement(dockPage, DOCK_LINK, 2)
    const tooltipHoverOverFocus = await readTooltip(dockPage)
    await restPointer(dockPage)
    await dockPage.waitForTimeout(SETTLE_INTERVAL_MS * 3)
    const tooltipAfterPointerLeaves = await readTooltip(dockPage)
    await dockPage.evaluate(() => document.activeElement.blur())
    await dockPage.waitForTimeout(SETTLE_INTERVAL_MS * 3)
    const tooltipCleared = await readTooltip(dockPage)

    // The capsule while a DIFFERENT icon is hovered: one to the right of the active icon, so a
    // neighbour's growth cannot displace the box the marker marks.
    const dockOtherIndex = dockActiveIndex === dockIcons - 1 ? 0 : dockIcons - 1
    await hoverElement(dockPage, DOCK_LINK, dockOtherIndex)
    const dockCapsuleOther = await settle(dockPage, () => readCapsule(dockPage))
    await restPointer(dockPage)
    const dockGapSettled = await settle(dockPage, () =>
      readGap(dockPage, DOCK_LINK, 'svg', ...dockGapPair),
    )
    await dockRun.context.close()

    // ── 2. The expanded state, from a freshly loaded document ───────────────────────────────────
    const expandedRun = await openPage(browser, pageErrors)
    const page = expandedRun.page
    await restPointer(page)
    const expandedWidthRest = await settle(page, () => readPill(page).then((pill) => pill.width))
    const expandedStyles = await readPill(page)
    const expandedLabelsRest = await readLabelColors(page)
    const expandedGapPair = [1, 2]
    const expandedGapRest = await settle(page, () =>
      readGap(page, NAV_LINK, NAV_LABEL, ...expandedGapPair),
    )
    const anchorsRest = await readAnchors(page)
    const indicatorRest = await settle(page, () => readIndicatorCoverage(page))

    await hoverElement(page, NAV_LINK, 1)
    const expandedWidthHover = await settle(page, () =>
      readPill(page).then((pill) => pill.width),
    )
    const expandedGapHover = await settle(page, () =>
      readGap(page, NAV_LINK, NAV_LABEL, ...expandedGapPair),
    )
    const expandedLabelsHovered = await readLabelColors(page)
    const anchorsMagnified = await readAnchors(page)
    const indicatorOther = await settle(page, () => readIndicatorCoverage(page))
    const expandedRing = await readRing(page, NAV_LINK, 1)
    await page.evaluate(() => document.activeElement.blur())
    await restPointer(page)

    const surface = await page.evaluate(
      ({ carrierSelectors, dockLinkSelector }) => {
        const present = Object.entries(carrierSelectors).filter(([, selector]) => {
          return document.querySelector(selector) !== null
        })
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          carriers: present.length,
          carriersMissing: Object.entries(carrierSelectors)
            .filter(([file]) => !present.some(([found]) => found === file))
            .map(([file, selector]) => `${file} (${selector})`),
          carriersTotal: document.querySelectorAll('[data-nav-item]').length,
          dockAnchors: document.querySelectorAll(dockLinkSelector).length,
        }
      },
      { carrierSelectors: CARRIER_SELECTORS, dockLinkSelector: DOCK_LINK },
    )
    await expandedRun.context.close()

    // ── 2c. The dock cycle, in ONE document: load → dock → undock ───────────────────────────────
    const cycleRun = await openPage(browser, pageErrors)
    reads.dockCycle = await dockCycle(cycleRun.page)
    await cycleRun.context.close()

    // ── 3. The capsule's index per section, stepped through the six anchors ─────────────────────
    const sweepRun = await openPage(browser, pageErrors)
    const sweepPage = sweepRun.page
    const capsuleIndexPerSection = []
    for (const section of SECTIONS) {
      await sweepPage.evaluate((target) => {
        if (target === '#top') {
          window.scrollTo(0, 0)
          return
        }
        window.location.hash = target
      }, section.anchor)
      await sweepPage.waitForTimeout(1000)
      const coverage = await settle(sweepPage, () => readIndicatorCoverage(sweepPage))
      const current = await sweepPage.evaluate((selector) => {
        return Array.from(document.querySelectorAll(selector)).findIndex(
          (item) => item.getAttribute('aria-current') === 'true',
        )
      }, NAV_LINK)
      const scrollY = await sweepPage.evaluate(() => Math.round(window.scrollY))
      capsuleIndexPerSection.push({
        section: section.name,
        scrollY,
        index: coverage === null ? -1 : coverage.index,
        currentIndex: current,
        indicatorLeft: coverage === null ? null : coverage.indicatorLeft,
        indicatorWidth: coverage === null ? null : coverage.indicatorWidth,
        itemLefts: coverage === null ? null : coverage.itemLefts,
      })
    }
    const dockCapsuleTrack = await sweepPage.evaluate((selector) => {
      const capsule = document.querySelector('[data-dock-capsule]')
      const icons = Array.from(document.querySelectorAll(selector))
      const active = icons.find((icon) => icon.getAttribute('aria-current') === 'true')
      if (capsule === null || active === undefined) return null
      const round = (value) => Math.round(value * 100) / 100
      const c = capsule.getBoundingClientRect()
      const a = active.getBoundingClientRect()
      return { capsuleLeft: round(c.left), activeLeft: round(a.left), delta: round(c.left - a.left) }
    }, DOCK_LINK)
    await sweepRun.context.close()

    // ── 3b. The same six sections on the wheel path — the one a visitor uses ─────────────────────
    const wheelRun = await openPage(browser, pageErrors)
    const wheelPage = wheelRun.page
    await restPointer(wheelPage)
    reads.wheel = await wheelPass(wheelPage)
    await wheelRun.context.close()

    // ── 4. The reduced-motion context ───────────────────────────────────────────────────────────
    const reduceRun = await openPage(browser, pageErrors, { reducedMotion: 'reduce' })
    const reducePage = reduceRun.page
    await dock(reducePage)
    const reduceWidthsRest = await settle(reducePage, () => readItemWidths(reducePage, DOCK_LINK))
    const reduceGapRest = await settle(reducePage, () => readGap(reducePage, DOCK_LINK, 'svg', 2, 3))
    await hoverElement(reducePage, DOCK_LINK, 2)
    await reducePage.waitForTimeout(500)
    const reduceWidthsHovered = await settle(reducePage, () => readItemWidths(reducePage, DOCK_LINK))
    const reduceGapHover = await settle(reducePage, () => readGap(reducePage, DOCK_LINK, 'svg', 2, 3))
    await reducePage.evaluate(() => {
      const node = document.querySelector('#skills')
      if (node !== null) node.scrollIntoView({ block: 'center' })
    })
    await reducePage.waitForTimeout(1000)
    await restPointer(reducePage)
    const reduceCapsule = await settle(reducePage, () => readCapsule(reducePage))
    const reduceIcons = await reducePage.evaluate((selector) => {
      const icons = Array.from(document.querySelectorAll(selector))
      const resolved = icons.filter((icon) => {
        const href = icon.getAttribute('href') ?? ''
        if (!href.startsWith('#')) return false
        return document.getElementById(href.slice(1)) !== null
      })
      return { total: icons.length, resolved: resolved.length }
    }, DOCK_LINK)
    await reduceRun.context.close()

    const boxDeltas = reduceWidthsRest.map((width, index) => {
      const hovered = reduceWidthsHovered[index]
      return hovered === undefined ? null : round(Math.abs(hovered - width))
    })

    // ── The record ─────────────────────────────────────────────────────────────────────────────
    reads.dock = {
      icons: dockIcons,
      iconBox: dockIconBox,
      widthRest: dockWidthRest,
      widthHover: dockWidthHover,
      gapRest: dockGapRest,
      gapHover: dockGapHover,
      gapSettled: dockGapSettled,
      widthsRest: dockWidthsRest,
      widthsHovered: dockWidthsHovered,
      backdropFilter: dockStyles.backdropFilter,
      backgroundColor: dockStyles.backgroundColor,
      boxShadow: dockStyles.boxShadow,
      borderWidth: dockStyles.borderWidth,
      capsuleRest: dockCapsuleRest,
      capsuleWhileHoveringOther: dockCapsuleOther,
      hoveredIndex: dockHoverIndex,
      activeIndexAtRest: dockActiveIndex,
      otherIndex: dockOtherIndex,
    }

    reads.expanded = {
      icons: dockIcons,
      widthRest: expandedWidthRest,
      widthHover: expandedWidthHover,
      gapRest: expandedGapRest,
      gapHover: expandedGapHover,
      backdropFilter: expandedStyles.backdropFilter,
      backgroundColor: expandedStyles.backgroundColor,
      boxShadow: expandedStyles.boxShadow,
      borderWidth: expandedStyles.borderWidth,
      idleLabelColor: expandedLabelsRest[2].color,
      hoveredLabelColor: expandedLabelsHovered[1].color,
      labelsRest: expandedLabelsRest,
      labelsHovered: expandedLabelsHovered,
      capsuleRest: {
        x:
          indicatorRest === null || indicatorRest.index < 0
            ? null
            : round(indicatorRest.indicatorLeft - indicatorRest.itemLefts[indicatorRest.index]),
        width: indicatorRest === null ? null : indicatorRest.indicatorWidth,
        indicatorLeft: indicatorRest === null ? null : indicatorRest.indicatorLeft,
        markedItemLeft:
          indicatorRest === null || indicatorRest.index < 0
            ? null
            : indicatorRest.itemLefts[indicatorRest.index],
        index: indicatorRest === null ? null : indicatorRest.index,
      },
      capsuleWhileHoveringOther: {
        x:
          indicatorOther === null || indicatorRest === null || indicatorRest.index < 0
            ? null
            : round(indicatorOther.indicatorLeft - indicatorOther.itemLefts[indicatorRest.index]),
        width: indicatorOther === null ? null : indicatorOther.indicatorWidth,
        indicatorLeft: indicatorOther === null ? null : indicatorOther.indicatorLeft,
        markedItemLeft:
          indicatorOther === null || indicatorRest === null || indicatorRest.index < 0
            ? null
            : indicatorOther.itemLefts[indicatorRest.index],
        index: indicatorOther === null ? null : indicatorOther.index,
      },
      capsuleIndexPerSection,
      dockCapsuleTrack,
    }

    reads.anchors = {
      logoDx:
        anchorsRest.logo === null || anchorsMagnified.logo === null
          ? null
          : round(Math.abs(anchorsMagnified.logo.x - anchorsRest.logo.x)),
      toggleDx:
        anchorsRest.toggle === null || anchorsMagnified.toggle === null
          ? null
          : round(Math.abs(anchorsMagnified.toggle.x - anchorsRest.toggle.x)),
      logoRestX: anchorsRest.logo === null ? null : anchorsRest.logo.x,
      logoMagnifiedX: anchorsMagnified.logo === null ? null : anchorsMagnified.logo.x,
      toggleRestX: anchorsRest.toggle === null ? null : anchorsRest.toggle.x,
      toggleMagnifiedX: anchorsMagnified.toggle === null ? null : anchorsMagnified.toggle.x,
      toggleRestRight: anchorsRest.toggle === null ? null : anchorsRest.toggle.right,
      toggleMagnifiedRight: anchorsMagnified.toggle === null ? null : anchorsMagnified.toggle.right,
    }

    reads.tooltip = {
      visibleOnHover: tooltipHover !== null && tooltipHover.opacity === 1,
      visibleOnFocus: tooltipFocus !== null && tooltipFocus.opacity === 1,
      text: tooltipFocus === null ? null : tooltipFocus.text,
      hoverOpacity: tooltipHover === null ? null : tooltipHover.opacity,
      hoverText: tooltipHover === null ? null : tooltipHover.text,
      focusText: tooltipFocus === null ? null : tooltipFocus.text,
      ownership: {
        focusedAlone: tooltipFocusedAlone,
        hoverOverFocus: tooltipHoverOverFocus,
        afterPointerLeaves: tooltipAfterPointerLeaves,
        cleared: tooltipCleared,
      },
    }

    reads.focusRing = { dock: dockRing, expanded: expandedRing }
    reads.surface = surface

    // ── 5. The docked pill below `md` — where criterion 1's regression lives ─────────────────────
    reads.narrow = []
    for (const viewport of NARROW_VIEWPORTS) {
      reads.narrow.push(await readNarrow(browser, pageErrors, viewport))
    }

    reads.reduce = {
      magnifyDelta: Math.max(...boxDeltas.filter((value) => value !== null)),
      gapDelta: round(Math.abs(reduceGapHover - reduceGapRest)),
      capsuleTracks:
        reduceCapsule === null
          ? false
          : Math.abs(reduceCapsule.capsuleLeft - reduceCapsule.activeLeft) <= 1,
      iconsNavigate: reduceIcons.resolved,
      iconsTotal: reduceIcons.total,
      widthsRest: reduceWidthsRest,
      widthsHovered: reduceWidthsHovered,
      gapRest: reduceGapRest,
      gapHover: reduceGapHover,
      capsule: reduceCapsule,
    }

    reads.pageErrors = pageErrors
  } finally {
    await browser.close()
  }

  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, `${JSON.stringify(reads, null, 2)}\n`, 'utf-8')
  console.log(`render-reads-04 wrote ${OUT}`)
  console.log(
    `render-reads-04 dock ${reads.dock.widthRest}->${reads.dock.widthHover} gap ${reads.dock.gapRest}->${reads.dock.gapHover} expanded ${reads.expanded.widthRest}->${reads.expanded.widthHover} gap ${reads.expanded.gapRest}->${reads.expanded.gapHover} anchors ${reads.anchors.logoDx}/${reads.anchors.toggleDx} reduce ${reads.reduce.magnifyDelta}/${reads.reduce.gapDelta} carriers ${reads.surface.carriers}/${reads.surface.carriersTotal} narrow ${reads.narrow
      .map(
        (read) =>
          `${read.viewport} ${read.width}w ${read.backdropFilter}/${read.backgroundColor}/${read.boxShadow === 'none' ? 'none' : 'shadow'} inside ${read.iconsInsideViewport}`,
      )
      .join(' · ')} wheel ${reads.wheel.settledPositions} settled ${reads.wheel.mismatches.length} mismatched end ${reads.wheel.endActive}/${reads.wheel.endExpected} cycle ${reads.dockCycle.width.top}->${reads.dockCycle.width.docked}->${reads.dockCycle.width.after} inline "${reads.dockCycle.inlineWidth.after}" crossing ${reads.dockCycle.crossing.length} cv ${reads.dockCycle.reachingCv.length} ${reads.dockCycle.passes ? 'PASS' : 'FAIL'}`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
