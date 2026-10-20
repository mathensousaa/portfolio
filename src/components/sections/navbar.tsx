'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'

import { DOCK_SECTIONS } from '@/components/sections/dock-constants'
import { Dock, type DockProps } from '@/components/sections/dock'
import {
  MAGNIFY_NAV_GLYPH_SELECTOR,
  MAGNIFY_NAV_ITEM_SELECTOR,
  NAV_CAPSULE_SECTION_INDEX,
  NAV_ITEMS,
  NAV_ITEM_WIDTHS,
} from '@/components/sections/header-constants'
import { NavBarLink } from '@/components/sections/navbar-link'
import { useIsMobile } from '@/hooks/use-mobile'
import { useProximityMagnify } from '@/hooks/use-proximity-magnify'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'

/**
 * The nav pill — the one shared node's **morphing child** (D-01).
 *
 * ── One map site, no branch ─────────────────────────────────────────────────────────────────
 * The `<ul>` maps `NAV_ITEMS` once. There is no length conditional and no invented empty-state
 * copy: a short list renders fewer items, which is not an error state.
 *
 * ── The pill's surface is `md+` only, and it is not painted here ────────────────────────────
 * Above `md` the node is the spec's pill — `--radius-pill` and the 6px inner padding — and each
 * item is `flex-none` at its own spec width. Below `md` the same node is a wrapping link row with
 * no fill and no fixed widths. The surface itself comes from the stylesheet's one `[data-dock-nav]`
 * rule, so the top state and the docked state wear the same glass and the 80px crossing resizes it
 * rather than recolouring it (D-01, D-02).
 *
 * ── Why `md:flex-nowrap` is load-bearing ────────────────────────────────────────────────────
 * In the docked state the stylesheet pins this node's width to `--dock-width`, which is narrower
 * than the four items' combined width. Without a nowrap the `<ul>` would break onto a second row,
 * the nav would grow from 56px to ~100px and the header would grow from 80px to 124px on the first
 * scroll. `md:flex-nowrap` keeps the items on one row at `md+` — they stay in the tree and keep
 * their `[data-nav-item]` carriers and their `visibility: hidden` docked state, they simply stop
 * contributing a second row. Below `md` the wrapping link row is unchanged.
 *
 * ── The capsule is a function of the SECTION, not of the pointer (D-03) ─────────────────────
 * `activeIndex` is the six-observer detector's section index. One declared table
 * (`NAV_CAPSULE_SECTION_INDEX`) resolves it to a nav index, and the indicator's `translateX` and
 * `width` are derived from `NAV_ITEM_WIDTHS` alone. There is no React state for the pointer and no
 * pointer callback anywhere in this file, which is what makes "the capsule never moves on hover"
 * structural rather than a rule someone has to remember: a hover cannot reach the expression that
 * positions it.
 *
 * ── The morph ───────────────────────────────────────────────────────────────────────────────
 * `data-dock-nav` is the attribute the stylesheet's `transition` and its one glass rule hang off.
 * The node is `relative` because the dock's contents are its absolutely-positioned overlay, so the
 * morph never leaves the one node and nothing is unmounted.
 *
 * ── Why the indicator's EXISTENCE is conditional, and why the gate has two halves ───────────
 * A2 and R-2 assert the indicator **does not exist** below `md`, and a `display: none` element is
 * still in the DOM — so its existence is conditional while the pill's surface and the fixed widths
 * stay CSS (`md:` utilities). The gate is two-part because the capability read alone is not
 * sufficient: `src/hooks/use-mobile.ts` seeds its state as `undefined` and returns `!!isMobile`, so
 * `useIsMobile()` is **`false` during SSR**. A render condition of `!isMobile` alone would therefore
 * mount the indicator into the prerendered document, which both the built-output clause and A2
 * forbid. The post-hydration `mounted` flag is what keeps it out of the prerendered document — the
 * client's first render also has `mounted` false, so there is no hydration mismatch — and the
 * consequence is produced by the mechanism rather than assumed from it: the indicator is absent from
 * the prerendered document and appears after hydration at `md+`.
 *
 * ── Why the CV affordance is NOT mounted here ───────────────────────────────────────────────
 * The morph animates this node's `width`, so a labelled CV button inside it would be scaled and
 * clipped by the pill's own width transition, and the docked state replaces the affordance with the
 * dock's own CV icon. The mount therefore lives one level up, in `header.tsx`, as a **sibling** of
 * this node — one affordance in two states, never two affordances (D-01).
 */

/** The offset the capsule travels to reach item `index`: the sum of the preceding items' widths. */
function capsuleOffset(index: number): number {
  return NAV_ITEM_WIDTHS.slice(0, index).reduce((total, width) => total + width, 0)
}

export const NavBar = ({
  className,
  dockProps,
  activeIndex,
  ...props
}: ComponentProps<'nav'> & { dockProps?: DockProps; activeIndex?: number }) => {
  const t = useTranslations('navbar')
  const isMobile = useIsMobile()
  const [mounted, setMounted] = useState(false)
  const itemsRef = useRef<HTMLUListElement | null>(null)
  const indicatorRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // One number — the active section — through one table, to one moving part. The section id is read
  // from the same ordered list the detector observes, so the index and the id cannot disagree.
  const activeSectionId = DOCK_SECTIONS[activeIndex ?? 0]?.id ?? DOCK_SECTIONS[0].id
  const capsuleIndex = NAV_CAPSULE_SECTION_INDEX[activeSectionId] ?? 0

  /**
   * Put the indicator on the box it marks, inside the frame that moved it (D-06).
   *
   * The position is read from the active item's **live** `offsetLeft`, so a widened left neighbour
   * really does move the marker with the item it belongs to. The size stays at the item's resting
   * width — `NAV_ITEM_WIDTHS`, the spec's own measurement — unless that item is itself under the
   * pointer, in which case the live box is adopted; a neighbour's growth can therefore never resize
   * the marker (v12's rule, stated as an expression). At rest nothing inline survives, so the
   * declared `h-[var(--nav-item-height)]` and the padding-anchored top own the resting geometry.
   */
  const placeIndicator = useCallback(() => {
    const indicator = indicatorRef.current
    const items = itemsRef.current
    if (!indicator || !items) return
    const active = items.children[capsuleIndex]
    if (!(active instanceof HTMLElement)) return
    const underPointer = active.matches(':hover')
    // The marker's containing block is the pill's padding box, so the row's own offset — not the
    // padding — is its left edge. While docked the row is wider than the pill and overflows it
    // symmetrically, and a marker pinned to the padding would paint one item to the right of the
    // label it marks. Written from `items.offsetLeft` so the marker travels with the row; at the top
    // state that value *is* the padding, so the painted position there is unchanged.
    indicator.style.left = `${items.offsetLeft}px`
    indicator.style.transform = `translateX(${active.offsetLeft}px)`
    indicator.style.width = `${underPointer ? active.offsetWidth : NAV_ITEM_WIDTHS[capsuleIndex]}px`
    if (underPointer) {
      indicator.style.top = `calc(var(--nav-pill-padding) + ${active.offsetTop}px)`
      indicator.style.height = `${active.offsetHeight}px`
    } else {
      indicator.style.top = ''
      indicator.style.height = ''
    }
  }, [capsuleIndex])

  // The expanded state's half of the shared model (D-05). The `<ul>` is the row the pointer listens
  // on and the four `<li>`s are the boxes that grow; the label inside each one is the mark that
  // scales with it. Nothing here reads or writes a geometry value — the hook owns the model, the
  // ticker entry and the teardown, and the numbers come from `MAGNIFY`. The tick's callback is the
  // seam the indicator is re-read on, in the same frame that moved its item.
  useProximityMagnify({
    containerRef: itemsRef,
    selector: MAGNIFY_NAV_ITEM_SELECTOR,
    glyphSelector: MAGNIFY_NAV_GLYPH_SELECTOR,
    onFrame: placeIndicator,
  })

  // The resting placement, re-applied when the section changes: the render's own `style` is the
  // first paint's value, and this pass covers a change of item after the first frame.
  useEffect(() => {
    placeIndicator()
  }, [placeIndicator])

  const showIndicator = mounted && !isMobile

  return (
    <nav
      data-nav-item
      data-dock-nav
      aria-label={t('ariaLabel')}
      className={cn(
        'relative flex flex-wrap items-center justify-center gap-[var(--dock-gap)] md:flex-nowrap',
        'md:gap-0 md:rounded-[var(--radius-pill)] md:p-[var(--nav-pill-padding)]',
        className,
      )}
      {...props}
    >
      {showIndicator ? (
        <span
          data-nav-indicator
          ref={indicatorRef}
          aria-hidden="true"
          style={{
            width: `${NAV_ITEM_WIDTHS[capsuleIndex]}px`,
            transform: `translateX(${capsuleOffset(capsuleIndex)}px)`,
          }}
          className="pointer-events-none absolute top-[var(--nav-pill-padding)] left-[var(--nav-pill-padding)] h-[var(--nav-item-height)] rounded-[var(--radius-pill)] bg-[var(--dock-capsule-fill)] transition-[transform,width] duration-[var(--nav-indicator-duration)] ease-[var(--nav-indicator-ease)]"
        />
      ) : null}
      <ul
        data-dock-items
        ref={itemsRef}
        className="relative flex flex-wrap items-center gap-[var(--dock-gap)] md:h-[var(--nav-item-height)] md:flex-nowrap md:gap-0"
      >
        {NAV_ITEMS.map((item, index) => (
          <NavBarLink key={item.id} item={item} index={index} isActive={index === capsuleIndex} />
        ))}
      </ul>
      <Dock {...dockProps} />
    </nav>
  )
}
