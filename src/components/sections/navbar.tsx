import { DownloadCvButton } from '@/components/download-cv-button'
import { Dock, type DockProps } from '@/components/sections/dock'
import { NAV_ITEMS } from '@/components/sections/header-constants'
import { NavBarLink } from '@/components/sections/navbar-link'
import { cn } from '@/lib/utils'
import { useTranslations } from 'next-intl'
import type { ComponentProps } from 'react'

/**
 * The nav pill — the one shared node's **morphing child** (D-01).
 *
 * ── One map site, no branch ─────────────────────────────────────────────────────────────────
 * The `<ul>` maps `NAV_ITEMS` once. There is no length conditional and no invented empty-state
 * copy: a short list renders fewer items, which is not an error state.
 *
 * ── The pill's surface is `md+` only ────────────────────────────────────────────────────────
 * Above `md` the node is the spec's pill — `--nav-pill-surface`, `--radius-pill` and the 6px inner
 * padding — and each item is `flex-none` at its own spec width. Below `md` the same node is a
 * wrapping link row with no fill and no fixed widths, which is what keeps the 320px contract
 * satisfiable without a single 320px-specific number.
 *
 * ── The morph ───────────────────────────────────────────────────────────────────────────────
 * `data-dock-nav` is the attribute the stylesheet's `transition` hangs off. The node is `relative`
 * because the dock's contents are its absolutely-positioned overlay, so the morph never leaves the
 * one node and nothing is unmounted.
 */

export const NavBar = ({
  className,
  dockProps,
  ...props
}: ComponentProps<'nav'> & { dockProps?: DockProps }) => {
  const t = useTranslations('navbar')

  return (
    <nav
      data-nav-item
      data-dock-nav
      aria-label={t('ariaLabel')}
      className={cn(
        'relative flex flex-wrap items-center justify-center gap-[var(--dock-gap)]',
        'md:gap-0 md:rounded-[var(--radius-pill)] md:bg-[var(--nav-pill-surface)] md:p-[var(--nav-pill-padding)]',
        className,
      )}
      {...props}
    >
      <ul data-dock-items className="flex flex-wrap items-center gap-[var(--dock-gap)] md:gap-0">
        {NAV_ITEMS.map((item) => (
          <NavBarLink key={item.id} item={item} />
        ))}
      </ul>
      <DownloadCvButton />
      <Dock {...dockProps} />
    </nav>
  )
}
