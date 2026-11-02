#!/usr/bin/env node
/**
 * Phase 5's **rendered read** — the browser half of the folder-tab evidence.
 *
 * Four of the phase's claims are properties of the painted page and cannot be read out of the
 * source: that each card really carries a tab above its body, that the tab carries that card's own
 * number and name, that **no tab is covered by the folder in front** when the stack is assembled,
 * and that the tab label is readable on every one of the four palette variants. A plausible tree can
 * ship a tab that the next folder hides by 2px, or a cream tab whose label is the surface colour.
 *
 * Usage — a build must already be serving:
 *
 *   npx next start -p 4007 &
 *   node scripts/probe/render-reads-folder.cjs                     # READ_BASE defaults to :3000
 *   READ_BASE=http://localhost:4007 node scripts/probe/render-reads-folder.cjs
 *   READ_ONLY=1 node scripts/probe/render-reads-folder.cjs          # prints, writes nothing
 *
 * `playwright` is the project's own dev dependency; the script adds none and touches no manifest. It
 * writes `.planning/phases/05-folder-tab-cards/05-RENDERED-READS.json` and **exits non-zero when a
 * claim fails**, so "the tab is missing" is a failure and never a zero.
 *
 * ── Why the rest state is searched rather than computed ────────────────────────────────────────
 * `position: sticky` clamps each card between two scroll positions and the section's handoff
 * transforms the shell while it is off screen, so a layout sum is not a scroll target. The reader
 * jumps near the stack from layout offsets (an `offsetTop` chain, which no transform touches), then
 * walks down in 2px steps until the **last** folder first reaches its own sticky `top`, and backs off
 * 2px. That is the assembled state: every folder has arrived at its offset and none is clamped yet.
 *
 * The un-covered test is `tab.bottom <= nextCard.top` — the tab's own bottom edge against the
 * painted top edge of the folder in front of it. Nothing weaker is recorded: "not fully occluded"
 * would pass a tab with 50 of its 60px hidden.
 */

const { mkdirSync, writeFileSync } = require('node:fs')
const { dirname, resolve } = require('node:path')
const { chromium } = require('playwright')

const BASE = process.env.READ_BASE || 'http://localhost:3000'
const READ_ONLY = process.env.READ_ONLY === '1'
const OUT = resolve(process.cwd(), '.planning/phases/05-folder-tab-cards/05-RENDERED-READS.json')
const LOCALE_PATH = '/pt-BR'
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]
const SCROLL_SETTLE_MS = 260
const SETTLE_MS = 700
const TAB = '[data-project-tab]'
const BODY = '[data-project-card-body]'
const CARD = '[data-project-card]'
const ARROW = '[data-card-arrow]'

/** One frame, resolved after the browser has painted it. */
async function frame(page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
}

/** Scrolls and waits until `scrollY` stops moving — Lenis animates, so a fixed wait is not enough. */
async function scrollTo(page, y) {
  await page.evaluate((value) => window.scrollTo(0, value), Math.max(0, y))
  await page.waitForTimeout(SCROLL_SETTLE_MS)
  let last = Number.NaN
  for (let pass = 0; pass < 12; pass += 1) {
    const now = await page.evaluate(() => window.scrollY)
    if (Math.abs(now - last) < 0.5) break
    last = now
    await page.waitForTimeout(60)
  }
}

/**
 * The four cards' painted boxes, their computed sticky offsets and the tab's own box and text — one
 * round trip, so every number belongs to the same frame.
 */
async function readStack(page) {
  return page.evaluate(
    ({ cardSelector, tabSelector, bodySelector, arrowSelector }) => {
      const round = (value) => Math.round(value * 100) / 100
      const box = (element) => {
        if (!element) return null
        const rect = element.getBoundingClientRect()
        return {
          top: round(rect.top),
          bottom: round(rect.bottom),
          left: round(rect.left),
          right: round(rect.right),
          width: round(rect.width),
          height: round(rect.height),
        }
      }
      const root = getComputedStyle(document.documentElement)
      const cards = [...document.querySelectorAll(cardSelector)]
      return {
        scrollY: round(window.scrollY),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        documentHeight: document.documentElement.scrollHeight,
        tabHeightToken: root.getPropertyValue('--project-card-tab-height').trim(),
        bodyPaddingTopToken: root.getPropertyValue('--project-card-body-padding-top').trim(),
        mobileOffsets: [0, 1, 2, 3].map((index) =>
          root.getPropertyValue(`--project-card-mobile-offset-${index}`).trim(),
        ),
        desktopOffsets: [0, 1, 2, 3].map((index) =>
          root.getPropertyValue(`--project-card-offset-${index}`).trim(),
        ),
        cards: cards.map((card) => {
          const style = getComputedStyle(card)
          const tab = card.querySelector(tabSelector)
          const body = card.querySelector(bodySelector)
          const arrow = card.querySelector(arrowSelector)
          const tabStyle = tab ? getComputedStyle(tab) : null
          const label = tab ? tab.querySelector('p:last-of-type') : null
          const focusables = [
            ...card.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'),
          ]
            .filter((element) => {
              const computed = getComputedStyle(element)
              return computed.display !== 'none' && computed.visibility !== 'hidden'
            })
            .map((element) => element.tagName.toLowerCase())
          return {
            number: card.querySelector('p') ? card.querySelector('p').textContent.trim() : null,
            tabText: tab ? tab.textContent.replace(/\s+/g, ' ').trim() : null,
            tabLabelText: label ? label.textContent.trim() : null,
            card: box(card),
            tab: box(tab),
            body: box(body),
            arrow: box(arrow),
            arrowTag: arrow ? arrow.tagName.toLowerCase() : null,
            focusables,
            links: card.querySelectorAll('a[href]').length,
            stickyTop: style.top,
            zIndex: style.zIndex,
            position: style.position,
            tabSurface: tabStyle ? tabStyle.backgroundColor : null,
            labelColor: label ? getComputedStyle(label).color : null,
          }
        }),
      }
    },
    { cardSelector: CARD, tabSelector: TAB, bodySelector: BODY, arrowSelector: ARROW },
  )
}

/**
 * The scroll position at which every folder has arrived at its own sticky `top`.
 *
 * `position: sticky` clamps each card between two scroll positions and the last card has **no
 * travel at all** in this stack (its bottom is the container's bottom in flow), so the assembled
 * state is the single scroll position where the last folder's top crosses its own offset. The reader
 * therefore brackets that crossing with a coarse walk, then samples the integer positions around it
 * and keeps the one with the largest worst-case clearance under a tab — the reachable "at rest",
 * not an ideal one.
 */
async function findRest(page) {
  const plan = await page.evaluate(
    ({ cardSelector }) => {
      const cards = [...document.querySelectorAll(cardSelector)]
      const layoutTop = (element) => {
        let y = 0
        let node = element
        while (node) {
          y += node.offsetTop
          node = node.offsetParent
        }
        return y
      }
      const last = cards[cards.length - 1]
      return {
        target: layoutTop(last) - parseFloat(getComputedStyle(last).top) - 220,
        offsets: cards.map((card) => parseFloat(getComputedStyle(card).top)),
      }
    },
    { cardSelector: CARD },
  )

  // Coarse: the last folder's top decreases 1:1 with the scroll until it reaches its offset.
  let bracket = plan.target
  for (let y = plan.target; y <= plan.target + 640; y += 4) {
    await scrollTo(page, y)
    const sample = await readStack(page)
    bracket = y
    if (
      sample.cards[sample.cards.length - 1].card.top <=
      plan.offsets[plan.offsets.length - 1] + 1
    ) {
      break
    }
  }

  // Fine: the assembled position is the first reachable one where the last folder has arrived at its
  // own offset. Picking a larger clearance instead would move the last folder 8px down the page and
  // record a stack that never assembles.
  let best = null
  for (let y = bracket - 8; y <= bracket + 4; y += 1) {
    await scrollTo(page, y)
    const sample = await readStack(page)
    const cards = sample.cards
    const last = cards[cards.length - 1]
    const lastOffset = plan.offsets[plan.offsets.length - 1]
    const arrival = last.card.top - lastOffset
    if (arrival < -0.5) continue
    if (!best || arrival < best.arrival) best = { y, arrival, sample }
  }

  await scrollTo(page, best.y)
  return readStack(page)
}

/** sRGB → WCAG relative luminance, and the ratio between two colours. */
function contrastRatio(foreground, background) {
  const channel = (value) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  const a = luminance(foreground)
  const b = luminance(background)
  return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100
}

/**
 * Resolves a computed colour to sRGB bytes through a canvas — the only place in the page that can
 * turn `oklch()`/`color-mix()` into numbers the WCAG formula can consume — and returns the measured
 * ratio of every card's tab label against its own tab surface.
 */
async function readContrast(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const toRgb = (colour) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = colour
      ctx.fillRect(0, 0, 1, 1)
      const data = ctx.getImageData(0, 0, 1, 1).data
      return [data[0], data[1], data[2]]
    }
    return [...document.querySelectorAll('[data-project-card]')].map((card) => {
      const tab = card.querySelector('[data-project-tab]')
      const label = tab ? tab.querySelector('p:last-of-type') : null
      const surface = tab ? getComputedStyle(tab).backgroundColor : null
      const ink = label ? getComputedStyle(label).color : null
      return {
        number: card.querySelector('p') ? card.querySelector('p').textContent.trim() : null,
        surface,
        ink,
        surfaceRgb: surface ? toRgb(surface) : null,
        inkRgb: ink ? toRgb(ink) : null,
      }
    })
  })
}

/** The derived facts each criterion is read from. */
function analyse(sample, contrast) {
  const cards = sample.cards
  const ratios = contrast.map((entry) => ({
    number: entry.number,
    surface: entry.surface,
    ink: entry.ink,
    surfaceRgb: entry.surfaceRgb,
    inkRgb: entry.inkRgb,
    ratio: entry.surfaceRgb && entry.inkRgb ? contrastRatio(entry.inkRgb, entry.surfaceRgb) : null,
  }))

  return {
    cards: cards.map((card, index) => {
      const next = cards[index + 1]
      const tab = card.tab
      return {
        number: card.number,
        tabText: card.tabText,
        tabLabelText: card.tabLabelText,
        cardTop: card.card.top,
        cardBottom: card.card.bottom,
        cardLeft: card.card.left,
        cardRight: card.card.right,
        tab: tab,
        body: card.body,
        arrow: card.arrow,
        nextCardTop: next ? next.card.top : null,
        stickyTop: card.stickyTop,
        zIndex: card.zIndex,
        position: card.position,
        labelInTab:
          Boolean(card.tabText) &&
          Boolean(card.number) &&
          card.tabText.includes(card.number) &&
          Boolean(card.tabLabelText) &&
          card.tabText.includes(card.tabLabelText),
        tabClearance: next && tab ? Math.round((next.card.top - tab.bottom) * 100) / 100 : null,
        tabUncovered: next
          ? tab
            ? tab.bottom <= next.card.top + 0.5
            : false
          : tab
            ? tab.bottom <= tab.top + tab.height + 0.5
            : false,
        bodyUnderTab: Boolean(tab && card.body) && Math.abs(card.body.top - tab.bottom) <= 0.5,
        tabInsideCard:
          Boolean(tab) && tab.top >= card.card.top - 0.5 && tab.right <= card.card.right + 0.5,
        // The folder is flush: the tab's left edge shares the card's, so the silhouette runs
        // straight from the shoulder's rounded top-left into the body with no notch.
        tabFlushLeft: Boolean(tab) && card.card && Math.abs(tab.left - card.card.left) <= 0.5,
        arrowVisible: Boolean(card.arrow) && card.arrow.width > 0,
        // The arrow can only be judged where the band under the folder shows body at all: below `lg`
        // the mobile step equals the tab's height, so a folder shows its tab and nothing else.
        arrowBand: next ? Math.round((next.card.top - card.card.top) * 100) / 100 : null,
        arrowUncovered: next
          ? Boolean(card.arrow) &&
            (next.card.top - card.card.top <= (tab ? tab.height : 0) + 0.5 ||
              card.arrow.bottom <= next.card.top + 0.5)
          : true,
        arrowTag: card.arrowTag,
        focusables: card.focusables,
        focusableCount: card.focusables.length,
        links: card.links,
      }
    }),
    ratios,
  }
}

/** The claims, each named so a failure reads as the claim it broke. */
function claimsOf(read) {
  const failures = []
  const { cards } = read

  if (cards.length !== 4) failures.push(`expected 4 cards, measured ${cards.length}`)
  for (const card of cards) {
    if (!card.tab) failures.push(`${card.number}: no ${TAB} element`)
    if (!card.body) failures.push(`${card.number}: no ${BODY} element`)
    if (!card.labelInTab) {
      failures.push(
        `${card.number}: the tab does not carry the card's number and name (tab "${card.tabText}")`,
      )
    }
    if (!card.tabUncovered) {
      failures.push(
        `${card.number}: the tab is covered by the folder in front — tab.bottom ${card.tab && card.tab.bottom} > nextCard.top ${card.nextCardTop}`,
      )
    }
    if (!card.bodyUnderTab) {
      failures.push(
        `${card.number}: the body does not start at the tab's bottom (${card.body && card.body.top} vs ${card.tab && card.tab.bottom})`,
      )
    }
    if (!card.tabInsideCard) failures.push(`${card.number}: the tab leaves the card's box`)
    if (!card.tabFlushLeft)
      failures.push(
        `${card.number}: the tab is not flush with the card's left edge (${card.tab && card.tab.left} vs ${card.cardLeft})`,
      )
    if (!card.arrowVisible) failures.push(`${card.number}: the arrow has no box`)
    if (!card.arrowUncovered) {
      failures.push(
        `${card.number}: the arrow is covered by the folder in front — ${card.arrow && card.arrow.bottom} > ${card.nextCardTop}`,
      )
    }
    if (card.focusableCount > 1) {
      failures.push(
        `${card.number}: ${card.focusableCount} focusable nodes (${card.focusables.join(', ')}) — the card is one link at most`,
      )
    }
    if (card.links > 1)
      failures.push(`${card.number}: ${card.links} links — one link target per card`)
    if (card.position !== 'sticky')
      failures.push(`${card.number}: position is ${card.position}, not sticky`)
  }

  const cream = read.ratios.filter((ratio) => ratio.number === '01' || ratio.number === '04')
  for (const ratio of read.ratios) {
    if (ratio.ratio === null) failures.push(`${ratio.number}: no tab label colour to measure`)
    else if (ratio.ratio < 4.5) {
      failures.push(`${ratio.number}: tab label contrast ${ratio.ratio}:1 is under 4.5:1`)
    }
  }
  if (cream.length !== 2) failures.push('the two cream variants were not identified by number')

  return failures
}

/** One line a human can read back. */
function summaryOf(width, read) {
  const tabs = read.cards
    .map(
      (card) =>
        `${card.number} tab ${card.tab ? `${card.tab.top}→${card.tab.bottom}` : 'MISSING'} ` +
        `next ${card.nextCardTop === null ? '—' : card.nextCardTop} ` +
        `${card.tabUncovered ? 'clear' : 'COVERED'}`,
    )
    .join(' | ')
  const ratios = read.ratios.map((ratio) => `${ratio.number} ${ratio.ratio}:1`).join(' ')
  return (
    `folder@${width} scrollY ${read.scrollY} tops ${JSON.stringify(read.cards.map((card) => card.cardTop))} ` +
    `focusables ${JSON.stringify(read.cards.map((card) => card.focusableCount))} ` +
    `links ${JSON.stringify(read.cards.map((card) => card.links))} ${tabs} contrast ${ratios}`
  )
}

async function main() {
  const browser = await chromium.launch()
  const report = {
    base: BASE,
    localePath: LOCALE_PATH,
    tabSelector: TAB,
    bodySelector: BODY,
    measuredAt: new Date().toISOString(),
    viewports: {},
    failures: [],
  }

  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({ viewport })
      const errors = []
      page.on('pageerror', (error) => errors.push(String(error)))
      await page.goto(BASE + LOCALE_PATH, { waitUntil: 'networkidle' })
      await page.waitForTimeout(SETTLE_MS)
      await frame(page)

      const sample = await findRest(page)
      const contrast = await readContrast(page)
      const read = {
        ...analyse(sample, contrast),
        scrollY: sample.scrollY,
        tokens: {
          tabHeight: sample.tabHeightToken,
          bodyPaddingTop: sample.bodyPaddingTopToken,
          mobileOffsets: sample.mobileOffsets,
          desktopOffsets: sample.desktopOffsets,
        },
      }

      const failures = claimsOf(read)
      report.viewports[viewport.width] = { viewport, read, failures, pageErrors: errors }
      report.failures.push(...failures.map((failure) => `${viewport.width}: ${failure}`))

      console.log(summaryOf(viewport.width, { ...read, scrollY: sample.scrollY }))
      if (failures.length > 0) {
        for (const failure of failures) console.error(`  ✗ ${viewport.width}: ${failure}`)
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }

  if (READ_ONLY) {
    console.log(
      report.failures.length === 0
        ? `✓ every claim holds in ${VIEWPORTS.map((viewport) => viewport.width).join(' and ')} (nothing written)`
        : `✗ ${report.failures.length} claim(s) failed`,
    )
  } else {
    mkdirSync(dirname(OUT), { recursive: true })
    writeFileSync(OUT, `${JSON.stringify(report, null, 2)}\n`)
    console.log(`wrote ${OUT}`)
  }

  if (report.failures.length > 0) process.exitCode = 1
}

if (require.main === module) {
  main().catch((error) => {
    console.error('FOLDER-READ-FAIL', error && error.message)
    process.exitCode = 1
  })
}

module.exports = { contrastRatio }
