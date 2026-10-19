'use client'

import { LanguageSwitcher } from '@/components/language-switcher'
import { PROGRESS_MIN, SECTION_BG_VALUES } from '@/components/sections/dock-constants'
import { DOCK_STATE_TOP } from '@/components/sections/header-constants'
import { NavBar } from '@/components/sections/navbar'
import { Logo } from '@/components/ui/logo'
import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'

/**
 * The header — **the one shared node** (D-01).
 *
 * ── One node, two states ────────────────────────────────────────────────────────────────────
 * The dock is not a second fixed chrome node: it is this root's second state. The `<header>`
 * carries the dock state, the section background, the dock theme and the `--p` progress variable,
 * and its `<nav>` child is the node that morphs (`data-dock-nav`). Because the state lives here,
 * the page's own surface is untouched — `src/app/[locale]/page.tsx` needs **no edit** and the
 * page-surface tuple stays at zero wraps.
 *
 * ── Why the split is CSS, not a React branch ────────────────────────────────────────────────
 * The `md+` pill and the below-`md` wrapping link row are one `<nav>` under two sets of utilities,
 * so there is exactly one nav landmark and one carrier of the entrance's stagger attribute per
 * element. A React branch would render two different navs and duplicate the carrier.
 *
 * ── The static values ───────────────────────────────────────────────────────────────────────
 * Every value below is a **server** value, so the prerendered document already carries the state
 * contract the stylesheet keys off: the top state, the first member of the closed background
 * alphabet, its matching theme and the progress minimum. The detector that follows the active
 * section replaces them at runtime (plan 07-02).
 */

export const Header = ({ className, ref, style, ...props }: ComponentProps<'header'>) => (
  <header
    ref={ref}
    data-nav-item
    data-dock-state={DOCK_STATE_TOP}
    data-bg={SECTION_BG_VALUES[0]}
    data-dock-theme={SECTION_BG_VALUES[0]}
    style={{ ...style, ['--p' as string]: PROGRESS_MIN }}
    className={cn(
      'fixed inset-x-0 z-70 mx-auto flex w-full flex-wrap items-center justify-between gap-[var(--dock-gap)] px-3 py-3',
      className,
    )}
    {...props}
  >
    <Logo />
    <NavBar />
    <LanguageSwitcher />
  </header>
)
