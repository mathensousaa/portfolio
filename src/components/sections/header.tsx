'use client'

import { useCallback, useRef } from 'react'
import type { ComponentProps } from 'react'

import { LanguageSwitcher } from '@/components/language-switcher'
import { DownloadCvButton } from '@/components/download-cv-button'
import { SECTION_BG_VALUES } from '@/components/sections/dock-constants'
import { DOCK_STATE_TOP } from '@/components/sections/header-constants'
import { NavBar } from '@/components/sections/navbar'
import { Logo } from '@/components/ui/logo'
import { useActiveSection } from '@/hooks/use-active-section'
import { useScrollProgress } from '@/hooks/use-scroll-progress'
import { cn } from '@/lib/utils'

/**
 * The header — **the one shared node** (D-01).
 *
 * ── One node, two states ────────────────────────────────────────────────────────────────────
 * The dock is not a second fixed chrome node: it is this root's second state. The `<header>`
 * carries the dock state, the section background and the dock theme, and its `<nav>` child is the
 * node that morphs (`data-dock-nav`) **and** the node that wears the one glass surface, because
 * the `[data-dock-theme='…']` rules below land here and the nav reads them. Because the state lives
 * here, the page's own surface is untouched — `src/app/[locale]/page.tsx` needs **no edit** and the
 * page-surface tuple stays at zero wraps.
 *
 * ── Why the split is CSS, not a React branch ────────────────────────────────────────────────
 * The `md+` pill and the below-`md` wrapping link row are one `<nav>` under two sets of utilities,
 * so there is exactly one nav landmark and one carrier of the entrance's stagger attribute per
 * element. A React branch would render two different navs and duplicate the carrier.
 *
 * ── The static values, and the two hooks that replace them at runtime ────────────────────────
 * Every value below is a **server** value, so the prerendered document already carries the state
 * contract the stylesheet keys off: the top state and the first member of the closed background
 * alphabet, for both the section background and the dock theme. `useActiveSection()` (the
 * six-observer detector) and `useScrollProgress()` (the dock-state writer) take over from there;
 * both write imperatively, and the index the detector also returns drives this render — so the
 * attributes and the anchor marked current cannot drift. The static values stay constant across
 * renders, so React never re-writes the attributes the hooks own.
 *
 * ── The retired progress variable ───────────────────────────────────────────────────────────
 * Phase 7 wrote `--p` on this root's inline style for the dock's 96 × 3 fill. Phase 4 retires the
 * bar and the variable together (D-04): there is no writer here, none in the detector and none in
 * the state writer, so the root declares no custom property at all.
 *
 * ── Where the dock's values go ──────────────────────────────────────────────────────────────
 * The dock is mounted inside `<NavBar />` — it is the nav pill's absolutely-positioned overlay, so
 * it cannot be a direct child of this root without filling the whole header. The detector's index
 * is therefore forwarded through `NavBar` as one `dockProps` object.
 *
 * ── Why the CV affordance is a sibling of the nav, not a child of it ────────────────────────
 * The nav node is the one that morphs, and its morph animates `width` — so a labelled CV button
 * inside it would be scaled and clipped by the pill's own width transition. The affordance is
 * therefore mounted here, one level up — and the section-local magnet wraps it **inside**
 * `download-cv-button.tsx`, which is the one site that opts into `cvTop` (Phase 8, conflict #25).
 * The stylesheet's docked rule hides the labelled form while the dock's own CV icon replaces it.
 * **One mount of each control**: no duplicated landmark and no duplicated affordance.
 *
 * ── Why the nav and the CV affordance share one cluster ─────────────────────────────────────
 * The spec's `layout.header` reads "space-between row: ms logo · nav pill + CV button · language
 * toggle" — three groups, not four peers. The nav and the CV affordance are therefore wrapped in
 * one flex cluster so they read as a single unit and the language toggle owns the right edge. The
 * cluster carries no `data-nav-item` of its own: it is a layout wrapper, not a stagger carrier, so
 * the six carriers and the entrance's non-ancestor leaf filter are untouched.
 *
 * ── Why the centre is a three-column grid at md+ (D-12) ─────────────────────────────────────
 * A `space-between` flex row distributes free space between its children, so a nav that grows — the
 * shared magnify widens it on every hover — pushes the wordmark and the toggle outward by half the
 * growth each. The rule the owner set is the opposite: the `ms` mark and the `PT-BR | EN` toggle do
 * not move while the nav magnifies. At `md+` the root is therefore a grid of
 * `1fr auto 1fr`: the two outer columns are equal, the middle one is as wide as its contents, and
 * each group is justified to its own edge. Growth in the middle is absorbed by the two equal outer
 * columns, so neither edge can move. Below `md` the wrapping flex row is unchanged.
 */

export const Header = ({ className, ref, style, ...props }: ComponentProps<'header'>) => {
  const rootRef = useRef<HTMLElement | null>(null)
  const { activeIndex } = useActiveSection()

  useScrollProgress({ rootRef })

  // The root ref is the detector's write target, so it is attached through a callback that also
  // forwards any ref the caller passed, rather than letting one of the two silently win.
  const attachRoot = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  return (
    <header
      ref={attachRoot}
      data-nav-item
      data-dock-state={DOCK_STATE_TOP}
      data-bg={SECTION_BG_VALUES[0]}
      data-dock-theme={SECTION_BG_VALUES[0]}
      style={style}
      className={cn(
        'fixed inset-x-0 z-70 mx-auto flex w-full flex-wrap items-center justify-between gap-[var(--dock-gap)] px-3 py-3 md:grid md:grid-cols-[1fr_auto_1fr] md:px-4',
        className,
      )}
      {...props}
    >
      <Logo className="md:justify-self-start" />
      <div
        data-header-cluster
        className="flex max-w-full min-w-0 items-center gap-[var(--dock-gap)] md:[min-width:auto] md:justify-self-center"
      >
        <NavBar activeIndex={activeIndex} dockProps={{ activeIndex }} />
        <DownloadCvButton />
      </div>
      <LanguageSwitcher className="md:justify-self-end" />
    </header>
  )
}
