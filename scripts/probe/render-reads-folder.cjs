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
 *
 * ── The silhouette is read as a drawn profile ─────────────────────────────────────────────────
 * The tab's shape is one SVG path, not a box radius, so this half reads the **painted** path: its
 * `d` attribute's command grammar (straight left side, rounded top-left, flat top, convex corner into
 * the ramp, straight diagonal chamfer ending in a sharp point on the base line, close), the
 * `preserveAspectRatio` that stretches it over the clamped tab, the SVG's box against the tab's own
 * box, the tab painting **no** background (a background would fill the notch above the ramp), and the
 * tab's `currentColor` resolving to the very colour the body paints — the folder's one surface.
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
const SILHOUETTE = '[data-tab-silhouette]'

/** The drawn profile's command grammar: move, left side, corner, flat top, convex corner, chamfer, close. */
const SILHOUETTE_COMMANDS = 'M L Q L Q L Z'

/**
 * Splits a path's `d` into command letters and arguments — the painted profile is read **by
 * geometry**, so a swapped command or a lost straight edge fails by name rather than by string diff.
 * The alphabet covers every curve form (`C`, `S`, `A`, `T`), so a base fillet reintroduced as a curve
 * becomes its own step and breaks the grammar instead of hiding inside a previous command's numbers.
 */
function pathSteps(d) {
  const steps = []
  const pattern = /([MLQCSATZ])([^MLQCSATZ]*)/g
  let match = pattern.exec(d || '')
  while (match !== null) {
    const args = match[2].trim()
    steps.push({ command: match[1], values: args === '' ? [] : args.split(/[\s,]+/).map(Number) })
    match = pattern.exec(d)
  }
  return steps
}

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
    ({ cardSelector, tabSelector, bodySelector, arrowSelector, silhouetteSelector }) => {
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
          const svg = tab ? tab.querySelector('svg') : null
          const silhouette = tab ? tab.querySelector(silhouetteSelector) : null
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
            // The tab paints no background: the drawn path is the folder's surface, and a background
            // on the tab's box would fill the notch above the ramp.
            tabSurface: tabStyle ? tabStyle.backgroundColor : null,
            // The colour the path's `currentColor` resolves to — the folder's surface, on the tab.
            tabFill: tabStyle ? tabStyle.color : null,
            bodySurface: body ? getComputedStyle(body).backgroundColor : null,
            silhouette: {
              steps: silhouette ? silhouette.getAttribute('d') || '' : null,
              hasSvg: Boolean(svg),
              svgs: tab ? tab.querySelectorAll('svg').length : 0,
              paths: tab ? tab.querySelectorAll(silhouetteSelector).length : 0,
              preserveAspectRatio: svg ? svg.getAttribute('preserveAspectRatio') : null,
              box: box(svg),
              fill: silhouette ? getComputedStyle(silhouette).fill : null,
            },
            labelColor: label ? getComputedStyle(label).color : null,
          }
        }),
      }
    },
    {
      cardSelector: CARD,
      tabSelector: TAB,
      bodySelector: BODY,
      arrowSelector: ARROW,
      silhouetteSelector: SILHOUETTE,
    },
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
 * ratio of every card's tab label against the colour the tab's silhouette actually paints.
 *
 * The silhouette's surface is the tab's own `color` (the `currentColor` its `<path>` fills with), not
 * a `background-color`: the tab paints no background, because a background on the tab's box would
 * fill the notch above the ramp. The body's background is read too, so "one surface" is an equality
 * between the two painted colours rather than an assumption.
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
      const body = card.querySelector('[data-project-card-body]')
      const surface = tab ? getComputedStyle(tab).color : null
      const ink = label ? getComputedStyle(label).color : null
      const bodySurface = body ? getComputedStyle(body).backgroundColor : null
      return {
        number: card.querySelector('p') ? card.querySelector('p').textContent.trim() : null,
        surface,
        ink,
        bodySurface,
        surfaceRgb: surface ? toRgb(surface) : null,
        inkRgb: ink ? toRgb(ink) : null,
        bodyRgb: bodySurface ? toRgb(bodySurface) : null,
      }
    })
  })
}

/**
 * The drawn profile's own defects, asserted **by geometry** in the paint.
 *
 * The same clauses the source probe pins on the constants, read here off the `d` that actually
 * reached the DOM: a straight vertical left side (`L`, x 0, rising from the base), a rounded
 * top-left `Q` joining the flat top, a flat `L` top, a convex `Q` out of the flat top (its control
 * point on the top line, its end tangent at 45°), a straight `L` chamfer at exactly 45° that ends on
 * the base line in a sharp point, and a bare `Z` closing flat along the base — no curve after the
 * chamfer, so no concave fillet and no S-bend.
 */
function silhouetteDefects(steps) {
  const commands = steps.map((step) => step.command).join(' ')
  if (commands !== SILHOUETTE_COMMANDS) {
    return [
      `the path's commands are "${commands}", not "${SILHOUETTE_COMMANDS}" — a curve after the chamfer is the concave S-bend the shape rejects`,
    ]
  }
  if (steps.some((step) => step.values.some((value) => !Number.isFinite(value)))) {
    return ['the path carries a non-numeric argument']
  }
  const defects = []
  const [origin, leftSide, corner, flatTop, rampEntry, ramp, close] = steps
  const baseY = origin.values[1]
  if (leftSide.values[0] !== 0) {
    defects.push(`the left side sits at x ${leftSide.values[0]}, not the card's flush edge`)
  }
  if (leftSide.values[1] >= baseY) defects.push('the left side does not rise from the base')
  if (corner.values[0] !== leftSide.values[0] || corner.values[3] !== flatTop.values[1]) {
    defects.push('the top-left corner does not join the left side to the flat top')
  }
  if (flatTop.values[1] !== corner.values[3]) defects.push('the top edge is not flat')
  if (flatTop.values[0] <= corner.values[2]) {
    defects.push('the flat top does not run right before the ramp')
  }
  if (rampEntry.values[1] !== flatTop.values[1] || rampEntry.values[3] <= flatTop.values[1]) {
    defects.push('the ramp entry is not the convex corner out of the flat top')
  }
  if (
    rampEntry.values[2] - rampEntry.values[0] !==
    rampEntry.values[3] - rampEntry.values[1]
  ) {
    defects.push('the convex corner does not leave the flat top at a 45° tangent')
  }
  if (ramp.values[0] <= rampEntry.values[2] || ramp.values[1] <= rampEntry.values[3]) {
    defects.push('the chamfer does not descend to the right')
  }
  if (ramp.values[0] - rampEntry.values[2] !== ramp.values[1] - rampEntry.values[3]) {
    defects.push('the chamfer is not a straight 45° diagonal')
  }
  if (ramp.values[1] !== baseY) {
    defects.push(`the chamfer ends at y ${ramp.values[1]}, not on the base line — the ramp has no sharp point`)
  }
  if (steps[steps.length - 2] !== ramp || steps[steps.length - 1] !== close) {
    defects.push('the base carries a step after the chamfer — no concave fillet may ease the ramp in')
  }
  if (close.command !== 'Z' || close.values.length !== 0) {
    defects.push('the profile does not close flat along the base with a bare Z')
  }
  return defects
}

/**
 * True when a computed colour paints nothing — `rgba(0, 0, 0, 0)` and the colour-space forms Chrome
 * may return. The tab must paint **no** background: the drawn path is its only surface, otherwise
 * the notch above the ramp would be filled with the variant's colour.
 */
function paintsNothing(colour) {
  if (!colour) return true
  if (colour === 'transparent') return true
  return /[,\s/]\s*(?:0|0?\.0+)\s*\)$/.test(colour)
}

/** The derived facts each criterion is read from. */
function analyse(sample, contrast) {
  const cards = sample.cards
  const ratios = contrast.map((entry) => ({
    number: entry.number,
    surface: entry.surface,
    ink: entry.ink,
    bodySurface: entry.bodySurface,
    surfaceRgb: entry.surfaceRgb,
    inkRgb: entry.inkRgb,
    bodyRgb: entry.bodyRgb,
    ratio: entry.surfaceRgb && entry.inkRgb ? contrastRatio(entry.inkRgb, entry.surfaceRgb) : null,
    // The tab and the body paint one surface: the tab's `currentColor` and the body's background
    // resolve to the same sRGB bytes, which is what makes the folder read as one shape.
    sameSurface:
      entry.surfaceRgb && entry.bodyRgb
        ? entry.surfaceRgb.every((channel, index) => channel === entry.bodyRgb[index])
        : false,
  }))

  return {
    cards: cards.map((card, index) => {
      const next = cards[index + 1]
      const tab = card.tab
      const silhouette = card.silhouette
      const steps = pathSteps(silhouette ? silhouette.steps : '')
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
        // The drawn profile: one SVG, one path, the expected command grammar, the non-uniform
        // stretch, the silhouette's box equal to the tab's own box, and no background on the tab.
        silhouette: silhouette
          ? {
              steps,
              commands: steps.map((step) => step.command).join(' '),
              defects: silhouetteDefects(steps),
              svgs: silhouette.svgs,
              paths: silhouette.paths,
              stretch: silhouette.preserveAspectRatio,
              box: silhouette.box,
              fill: silhouette.fill,
            }
          : null,
        silhouetteCoversTab:
          Boolean(tab && silhouette && silhouette.box) &&
          Math.abs(silhouette.box.top - tab.top) <= 0.5 &&
          Math.abs(silhouette.box.left - tab.left) <= 0.5 &&
          Math.abs(silhouette.box.width - tab.width) <= 0.5 &&
          Math.abs(silhouette.box.height - tab.height) <= 0.5,
        tabBackground: card.tabSurface,
        tabFill: card.tabFill,
        bodySurface: card.bodySurface,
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
    // The silhouette is a drawn path: present once, stretched over the tab's box, and shaped as the
    // profile (straight left, rounded top-left, flat top, convex corner, straight 45° chamfer, sharp
    // point on the base, bare close).
    if (!card.silhouette) {
      failures.push(`${card.number}: the tab carries no drawn silhouette`)
    } else {
      if (card.silhouette.svgs !== 1 || card.silhouette.paths !== 1) {
        failures.push(
          `${card.number}: the tab carries ${card.silhouette.svgs} svg(s) and ${card.silhouette.paths} silhouette path(s), expected exactly 1 of each`,
        )
      }
      if (card.silhouette.stretch !== 'none') {
        failures.push(
          `${card.number}: the silhouette's preserveAspectRatio is ${card.silhouette.stretch}, not none — it would not stretch over the clamped tab`,
        )
      }
      for (const defect of card.silhouette.defects) failures.push(`${card.number}: ${defect}`)
      if (!card.silhouetteCoversTab) {
        failures.push(
          `${card.number}: the silhouette does not span the tab's box (${JSON.stringify(card.silhouette.box)} vs ${JSON.stringify(card.tab)})`,
        )
      }
    }
    if (!paintsNothing(card.tabBackground)) {
      failures.push(
        `${card.number}: the tab paints a background (${card.tabBackground}) — a filled box would fill the notch above the ramp`,
      )
    }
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
    if (!ratio.sameSurface) {
      failures.push(
        `${ratio.number}: the tab's fill ${ratio.surface} and the body's background ${ratio.bodySurface} are not one surface`,
      )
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
        `${card.tabUncovered ? 'clear' : 'COVERED'} ` +
        `silhouette ${card.silhouette ? `"${card.silhouette.commands}" ${card.silhouette.defects.length === 0 ? 'ok' : 'BROKEN'}` : 'MISSING'}`,
    )
    .join(' | ')
  const ratios = read.ratios.map((ratio) => `${ratio.number} ${ratio.ratio}:1`).join(' ')
  const fills = read.ratios.map((ratio) => `${ratio.number} ${ratio.surface}`).join(' ')
  return (
    `folder@${width} scrollY ${read.scrollY} tops ${JSON.stringify(read.cards.map((card) => card.cardTop))} ` +
    `focusables ${JSON.stringify(read.cards.map((card) => card.focusableCount))} ` +
    `links ${JSON.stringify(read.cards.map((card) => card.links))} ${tabs} contrast ${ratios} fills ${fills}`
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
