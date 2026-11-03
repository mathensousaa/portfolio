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
  MAGNIFY_NAV_GLYPH_ATTR,
  MS_PER_SECOND,
  NAV_HOVER_QUERY,
  NAV_ITEMS,
} from '@/components/sections/header-constants'
import { readDocumentTop } from '@/components/sections/handoff-constants'
import { resolveLocalized } from '@/lib/i18n/localized'
import { EASES } from '@/lib/motion/eases'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { cn } from '@/lib/utils'
import { useLenis } from '@/providers/motion-provider'

/**
 * One nav item — a real anchor that scrolls through the one engine (HEADER-04, D-11, D-12).
 *
 * ── The box is the label's own width ────────────────────────────────────────────────────────
 * The item used to take a fixed per-item width from the spec's four-item measurement. With six
 * labels in the pill those widths no longer fit beside the wordmark, the CV affordance and the
 * toggle, and they exist only to size the sliding capsule — which now reads the active item's live
 * rectangle instead. So the box is `--nav-item-padding-x` on each side of the label plus the
 * label's own width, with `--nav-item-height` and `--touch-target` still the floor.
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
 * ── Three colour states, and one meaning (D-03) ─────────────────────────────────────────────
 * The item takes the `text-eyebrow` role (conflict #2: the spec asks 15px / 700 and the role is the
 * locked 13px / 500 with the role's own uppercase — the spec's `width` values are the item's **box**
 * measurement, so the resolution changes the glyph size and not the geometry).
 *
 * In the dark glass pill the idle label is the theme's muted content token (`--pill-content-muted`,
 * the measured 7.44:1 pair from the spec's v10 table), the current item is the capsule's own glyph
 * colour (`--dock-capsule-glyph`, ink on the cream capsule — the same pair the dock uses), and hover
 * moves the label from the muted token to the full content token (`--pill-content`, cream) over the
 * spec's 150ms. Below `md` there is no pill and the page surface is cream, so the idle token stays
 * `--muted-foreground`.
 *
 * ── The ring is drawn inside the target (D-10) ──────────────────────────────────────────────
 * The item owns its `:focus-visible` ring — two pixels of `currentColor` at a negative offset, both
 * read from `--dock-focus-ring-width`. It is inset so it sits **inside** the 44px box rather than
 * bleeding into the neighbouring label, and `currentColor` makes it read whichever of the three
 * colour states the item is in, so the ring inverts with the capsule and coins no token. The
 * reduced-motion belt removes the label's transition without touching the ring, so a keyboard
 * visitor always sees where they are (D-11).
 *
 * ── Why the hover is a capability-gated tint and nothing else ───────────────────────────────
 * `NAV_HOVER_QUERY` is the spec's `fallbackMatrix[microInteractions].mobile` verbatim: "no hover
 * states (tap = active)". Under it the tint utility is attached; without it the label simply has
 * the idle colour. The retired hover — a `1px` underline scaling from the left plus a `-1px` label
 * lift — is gone with its two variables, because hover no longer reports a position to the pill: the
 * capsule is fed by the active section, so a pointer cannot move the marker that says where the
 * reader is.
 *
 * ── Why the selector form is not the scroll target (the Skills landing) ─────────────────────
 * `lenis.scrollTo(selector)` resolves `rect.top + animatedScroll`, and a `getBoundingClientRect()`
 * is the **painted** box. Two shipped states make that box lie about the flow: `use-section-handoff`
 * writes `position: sticky; top: min(0, innerHeight − height)` onto the outgoing shell (Skills is a
 * viewport plus `--skills-exit-runway`, so its `top` is `-240px`, and its rect then reports `-288`
 * once its own `-48px` handoff translate lands), and every incoming shell carries a scroll-driven
 * `y` from the previous row (Skills starts `55vh` low). A selector target therefore lands at the
 * painted box: on a fresh load Skills overshot by its `55vh` translate and arrived with its handoff
 * already at 0.22 — scaled, blurred, content past its own top — and from a scrolled position it
 * resolved to `scrollY − 344`, a nudge that never leaves the pinned shell. The target is therefore
 * read from the layout (`readDocumentTop`, the same walk the handoff windows use) and handed to
 * Lenis as a number, for every item alike: the two whose painted box already sat on their layout top
 * (Início, Experiência) land on the identical number, and the four whose box was translated or stuck
 * (Sobre, Skills, Projetos, Contato) stop landing at the painted box and land where they live.
 *
 * ── Why the native event is stopped here ─────────────────────────────────────────────────────
 * `LENIS_CONFIG.anchors` installs Lenis's own window-level click handler, which runs after React's,
 * ignores `defaultPrevented`, and re-resolves the anchor against the painted rect — it would
 * overwrite the flow-derived number above with the selector's broken one. `stopPropagation()` on the
 * engine-handled branch keeps that second resolution out of the trip; the reduced-motion branch
 * returns before it, so the native jump still runs. With the override gone the React call's
 * `onComplete` fires again, but the timer below stays: it is the one mechanism that cannot be lost
 * to a swallowed tween.
 */

interface NavBarLinkProps {
  item: (typeof NAV_ITEMS)[number]
  isActive: boolean
}

/**
 * The flow top of one nav item's shell, in document coordinates — the number Lenis is given.
 *
 * `readDocumentTop` walks the `offsetTop` / preceding-sibling chain, so `position: sticky` and the
 * incoming `y` translate do not reach it. The `ANCHOR_NAV.offset` is **not** folded in here: the
 * call site still passes it as Lenis's `offset`, exactly as before, so the descriptor keeps its one
 * meaning (a target is the shell's top, the offset is the −56px landing). A missing node is the one
 * path back to Lenis's own selector resolution, which is what shipped before this read existed.
 */
function readAnchorTop(href: string): number | null {
  const node = document.getElementById(href.slice(1))
  if (!node) return null
  return readDocumentTop(node)
}

export const NavBarLink = ({ item, isActive }: NavBarLinkProps) => {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const lenis = useLenis()
  const pendingFocusRef = useRef<gsap.core.Tween | null>(null)
  const [hoverCapable, setHoverCapable] = useState(false)

  // The one pointer-capability read, paired with its `change` listener (the `hero-pointer-overlay`
  // shape). Only this read decides whether the tint utility exists at all.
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
    // The native bubble has to stop at this branch: Lenis's own window handler would re-resolve the
    // anchor below from the painted rect and replace this flow-derived number with it.
    event.stopPropagation()
    lenis.scrollTo(readAnchorTop(item.href) ?? item.href, {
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

  // The item's box is its label plus the item padding, so no per-item width is transcribed: the
  // capsule reads this item's own live rectangle instead of a measured constant (see the header).
  return (
    <li data-nav-item data-cursor="nav" className="group flex-none md:h-[var(--nav-item-height)]">
      <a
        data-nav-link
        href={item.href}
        onClick={onClick}
        aria-current={isActive ? 'true' : undefined}
        className={cn(
          'flex min-h-[var(--touch-target)] w-auto items-center justify-center px-2 text-eyebrow text-muted-foreground md:h-full md:min-h-0 md:px-[var(--nav-item-padding-x)]',
          'focus-visible:[outline:var(--dock-focus-ring-width)_solid_currentColor] focus-visible:[outline-offset:calc(-1*var(--dock-focus-ring-width))]',
          isActive
            ? 'md:text-[color:var(--dock-capsule-glyph)]'
            : 'md:text-[color:var(--pill-content-muted)]',
          hoverCapable && !isActive && 'md:group-hover:text-[color:var(--pill-content)]',
        )}
      >
        <span {...{ [MAGNIFY_NAV_GLYPH_ATTR]: '' }}>{resolveLocalized(item.label, locale)}</span>
      </a>
    </li>
  )
}
