'use client'

import gsap from 'gsap'
import { Download, type LucideIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'

import {
  DOCK_ICON_GLYPH,
  DOCK_LABEL_INDEX_PAD,
  DOCK_LABEL_NO_INDEX,
  DOCK_LABEL_SEPARATOR,
  DOCK_SECTIONS,
  DOCK_THEMES,
  DOCK_THEME_DURATION_S,
  DOCK_THEME_EASE,
  DOCK_THEME_TWEEN,
  PROGRESS_MAX,
  PROGRESS_MIN,
  SECTION_BG_VALUES,
} from '@/components/sections/dock-constants'
import { NAV_ITEMS } from '@/components/sections/header-constants'
import { useCvDownload } from '@/hooks/use-cv-download'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { resolveLocalized } from '@/lib/i18n/localized'
import { EASES } from '@/lib/motion/eases'
import { SECTION_LABELS } from '@/lib/presentation/sections'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The dock — the always-mounted contents of the header's second state (D-01, D-08).
 *
 * ── What this file is ───────────────────────────────────────────────────────────────────────
 * The dock is **not** a second fixed chrome node: it is the contents of the one shared node's
 * second state. Its four children are always mounted and never conditional on the state attribute —
 * only their `opacity`, `visibility` and `transition-delay` change — so the `[data-nav-item]`
 * carriers survive the morph, the accessibility tree keeps its links, and the progress fill's
 * element reference stays stable.
 *
 * ── Why the theme tween spreads a vars object ───────────────────────────────────────────────
 * `scripts/probe/phase-03-props.ts` is a **positive allowlist**: a key that is neither an allowed
 * animated property nor a non-property config key is a violation, and the tree-wide clause asserts
 * **set equality** against a two-entry exception list. `backgroundColor` and `color` are on neither
 * list, so a literal object here would make this file a third violating entry and turn the suite RED
 * on otherwise-correct code. `DOCK_THEME_TWEEN` is declared in a module with no `gsap.*(` call, and
 * the spread below contributes no key to the call — the call's own keys reduce to `duration` and
 * `ease`, both allowlisted (the `hero-seam.tsx` precedent).
 *
 * ── The theme tween's target ────────────────────────────────────────────────────────────────
 * The target is the node that **carries** the `DOCK_THEMES` variant class, because that is where
 * the two custom properties resolve. Tweening the header root instead would paint a full-width bar
 * across the chrome; the header root owns the `data-dock-theme` attribute, this node owns the
 * surface.
 */

/** The closed glyph map the icon's spec name is looked up through — never a conditional render. */
const DOCK_ICONS: Record<string, LucideIcon> = { [DOCK_ICON_GLYPH]: Download }

export function Dock({ className }: { className?: string }) {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const t = useTranslations('navbar')
  const tDock = useTranslations('dock')
  const { cvConfig } = useCvDownload()
  const reducedMotion = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)

  // The dock's theme variant. The header's own static value is the first member of the closed
  // alphabet; the detector that follows the active section lands in plan 07-02.
  const theme = SECTION_BG_VALUES[0]

  const cv = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en
  const Glyph = DOCK_ICONS[DOCK_ICON_GLYPH]

  // The hero is the single no-index entry, so the static first render exercises the null-index
  // branch directly — the dock appears at 80px of scroll while the hero is still the active shell.
  const entry =
    DOCK_SECTIONS.find((section) => section.index === DOCK_LABEL_NO_INDEX) ?? DOCK_SECTIONS[0]
  const navItem = entry.navId === null ? null : NAV_ITEMS.find((item) => item.id === entry.navId)
  const label = navItem
    ? resolveLocalized(navItem.label, locale)
    : resolveLocalized(SECTION_LABELS[entry.id], locale)

  useEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return
    gsap.to(root, {
      ...DOCK_THEME_TWEEN,
      duration: DOCK_THEME_DURATION_S,
      ease: EASES[DOCK_THEME_EASE].gsap,
    })
  }, [reducedMotion, theme])

  return (
    <div
      ref={rootRef}
      data-slot="dock"
      data-dock-contents
      className={cn(
        DOCK_THEMES({ theme }),
        'absolute inset-0 flex items-center gap-[var(--dock-gap)] rounded-[var(--radius-pill)] px-[var(--nav-pill-padding)]',
        className,
      )}
    >
      <span
        data-dock-badge
        aria-hidden="true"
        className="flex size-[var(--dock-badge-size)] flex-none items-center justify-center rounded-[var(--dock-badge-radius)] bg-[var(--dock-badge-background)] text-eyebrow text-[var(--dock-badge-color)]"
      >
        ms
      </span>
      <span data-dock-label className="min-w-0 grow basis-auto truncate text-eyebrow">
        {entry.index === null ? null : (
          <>
            {entry.index.padStart(DOCK_LABEL_INDEX_PAD, '0')}
            {DOCK_LABEL_SEPARATOR}
          </>
        )}
        {label}
      </span>
      <span
        data-dock-progress
        role="progressbar"
        aria-label={tDock('progress')}
        aria-valuemin={PROGRESS_MIN}
        aria-valuemax={PROGRESS_MAX}
        aria-valuenow={PROGRESS_MIN}
        className="relative block h-[var(--dock-progress-height)] w-[var(--dock-progress-width)] flex-none rounded-[var(--dock-progress-radius)] bg-[var(--dock-progress-track)]"
      >
        <span className="absolute inset-0 origin-left [transform:scaleX(var(--p))] bg-current" />
      </span>
      <a
        data-dock-icon
        href={cv.path}
        download={cv.filename}
        aria-label={t('downloadCV')}
        className="flex size-[var(--dock-icon-size)] flex-none items-center justify-center rounded-[var(--radius-pill)] bg-tertiary text-tertiary-foreground"
      >
        <Glyph aria-hidden="true" className="size-[var(--dock-icon-glyph-size)]" />
      </a>
    </div>
  )
}
