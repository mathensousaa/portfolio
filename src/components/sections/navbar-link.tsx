'use client'

import gsap from 'gsap'
import { useLocale } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'

import {
  ANCHOR_FOCUS_OPTIONS,
  ANCHOR_HEADING_SUFFIX,
  ANCHOR_NAV,
  ANCHOR_SETTLE_FALLBACK_MS,
  ANCHOR_TOP_TARGET,
  MS_PER_SECOND,
  NAV_HOVER_QUERY,
  NAV_ITEMS,
  NAV_ITEM_WIDTHS,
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
 *
 * ── The item's states, and why the hover is capability-gated ────────────────────────────────
 * The item takes the `text-eyebrow` role (conflict #2: the spec asks 15px / 700 and the role is the
 * locked 13px / 500 with the role's own uppercase — the spec's `width` values are the item's **box**
 * measurement, so the resolution changes the glyph size and not the geometry). Idle is
 * `--nav-idle-text` on the pill and `--muted-foreground` below `md`, where the pill does not exist
 * and `--nav-idle-text` measures 1.45:1 on `--background`. The hover — a `1px` underline scaling
 * from the left plus a −1px label lift — is attached **only** when `NAV_HOVER_QUERY` matches, which
 * is the spec's `fallbackMatrix[microInteractions].mobile` verbatim: "no hover states
 * (tap = active)".
 *
 * ── The indicator report ────────────────────────────────────────────────────────────────────
 * `onHover(index)` lets the pill move its sliding indicator to the hovered item; `onLeave()` is what
 * returns it to `NAV_INDICATOR_REST_INDEX` when the pointer leaves the row. Both are plain state
 * writes — never a queued or throttled update, and never a write inside the scroll path.
 */

interface NavBarLinkProps {
  item: (typeof NAV_ITEMS)[number]
  index: number
  isActive: boolean
  isIndicatorTarget: boolean
  onHover: (index: number) => void
  onLeave: () => void
}

export const NavBarLink = ({
  item,
  index,
  isActive,
  isIndicatorTarget,
  onHover,
  onLeave,
}: NavBarLinkProps) => {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const lenis = useLenis()
  const pendingFocusRef = useRef<gsap.core.Tween | null>(null)
  const [hoverCapable, setHoverCapable] = useState(false)

  // The one pointer-capability read, paired with its `change` listener (the `hero-pointer-overlay`
  // shape). Only this read decides whether the hover utilities exist at all.
  useEffect(() => {
    const query = window.matchMedia(NAV_HOVER_QUERY)
    const onChange = () => setHoverCapable(query.matches)
    query.addEventListener('change', onChange)
    setHoverCapable(query.matches)
    return () => query.removeEventListener('change', onChange)
  }, [])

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

  // The item's `md+` box width is the spec's own measurement, read through `NAV_ITEM_WIDTHS` so the
  // pill's sliding indicator and the item it lands on derive from one list.
  const width = NAV_ITEM_WIDTHS[index]

  return (
    <li
      data-nav-item
      data-cursor="nav"
      className="flex-none"
      style={{ ['--nav-item-w' as string]: `${width}px` }}
    >
      <a
        data-nav-link
        href={item.href}
        onClick={onClick}
        onMouseEnter={() => onHover(index)}
        onMouseLeave={onLeave}
        aria-current={isActive ? 'page' : undefined}
        className={`group relative flex min-h-[var(--touch-target)] w-auto items-center justify-center px-[var(--nav-item-padding-x)] text-eyebrow text-muted-foreground md:h-[var(--nav-item-height)] md:min-h-0 md:w-[var(--nav-item-w)] md:px-0 ${
          isIndicatorTarget ? 'md:text-primary' : 'md:text-nav-idle-text'
        }`}
      >
        <span
          data-nav-label
          className={
            hoverCapable
              ? 'relative [transition:translate_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:translate-y-[var(--nav-label-lift)]'
              : 'relative'
          }
        >
          {resolveLocalized(item.label, locale)}
        </span>
        {hoverCapable ? (
          <span
            data-nav-underline
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[var(--nav-underline-height)] w-full origin-left scale-x-0 bg-[currentColor] [transition:scale_var(--nav-item-hover-duration)_var(--ease-ui)] md:group-hover:scale-x-100"
          />
        ) : null}
      </a>
    </li>
  )
}
