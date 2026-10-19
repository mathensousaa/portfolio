'use client'

import gsap from 'gsap'
import { useLocale } from 'next-intl'
import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'

import {
  ANCHOR_FOCUS_OPTIONS,
  ANCHOR_HEADING_SUFFIX,
  ANCHOR_NAV,
  ANCHOR_SETTLE_FALLBACK_MS,
  ANCHOR_TOP_TARGET,
  MS_PER_SECOND,
  NAV_ITEMS,
} from '@/components/sections/header-constants'
import { resolveLocalized } from '@/lib/i18n/localized'
import { EASES } from '@/lib/motion/eases'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { useLenis } from '@/providers/motion-provider'

/**
 * One nav item — a real anchor that scrolls through the one engine (HEADER-04, D-11, D-12).
 *
 * ── Why the `href` is always present, and `preventDefault()` is not ─────────────────────────
 * `fallbackMatrix.scrollEngine.reducedMotion` destroys Lenis, so under reduced motion — and with
 * JavaScript disabled, and before the engine has mounted — `useLenis()` returns `null`. The
 * browser's own anchor jump is then the correct fallback, so `preventDefault()` runs **only** in
 * the branch where the engine actually handled the scroll. This is the committed `about-cta.tsx`
 * shape with one deliberate divergence: under reduced motion the focus move still runs, because the
 * spec's accessibility clause requires it and the native jump does not move focus.
 *
 * ── Why the focus move is timer-driven, not `onComplete`-driven ─────────────────────────────
 * Lenis's own document-level `onClick` runs **after** React's, does **not** honour
 * `event.defaultPrevented`, and replaces the in-flight closure with its own `Animate.fromTo`. The
 * React call's `onComplete` therefore never fires. It is kept below only as an optimisation; the
 * timer is the mechanism.
 *
 * ── Why `preventScroll` is load-bearing ─────────────────────────────────────────────────────
 * A bare `focus()` scrolls the heading into view, which would destroy the −56px landing the same
 * click just produced.
 */

interface NavBarLinkProps {
  item: (typeof NAV_ITEMS)[number]
}

export const NavBarLink = ({ item }: NavBarLinkProps) => {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const lenis = useLenis()
  const pendingFocusRef = useRef<gsap.core.Tween | null>(null)

  const focusHeading = (href: string) => {
    const id =
      href === ANCHOR_TOP_TARGET ? href.slice(1) : `${href.slice(1)}${ANCHOR_HEADING_SUFFIX}`
    const node = document.getElementById(id)
    if (!node) return
    node.focus({ ...ANCHOR_FOCUS_OPTIONS, preventScroll: true })
  }

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!lenis) {
      focusHeading(item.href)
      return
    }
    event.preventDefault()
    lenis.scrollTo(item.href, {
      offset: ANCHOR_NAV.offset,
      duration: ANCHOR_NAV.durationS,
      easing: gsap.parseEase(EASES[ANCHOR_NAV.ease].gsap),
      onComplete: () => focusHeading(item.href),
    })
    pendingFocusRef.current?.kill()
    pendingFocusRef.current = gsap.delayedCall(ANCHOR_SETTLE_FALLBACK_MS / MS_PER_SECOND, () =>
      focusHeading(item.href),
    )
  }

  useEffect(
    () => () => {
      pendingFocusRef.current?.kill()
    },
    [],
  )

  return (
    <li
      data-nav-item
      className="flex-none"
      style={{ ['--nav-item-w' as string]: `${item.width}px` }}
    >
      <a
        href={item.href}
        onClick={onClick}
        className="flex h-[var(--nav-item-height)] items-center justify-center px-[var(--nav-item-padding-x)] text-eyebrow text-muted-foreground md:w-[var(--nav-item-w)] md:px-0 md:text-nav-idle-text"
      >
        {resolveLocalized(item.label, locale)}
      </a>
    </li>
  )
}
