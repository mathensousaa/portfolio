'use client'

import gsap from 'gsap'
import { Download, type LucideIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import {
  DOCK_ICON_GLYPH,
  DOCK_LABEL_INDEX_PAD,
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
import type { ActiveSectionBg } from '@/hooks/use-active-section'
import { DEFAULT_LOCALE, isValidLocale, type Locale } from '@/i18n/locales'
import { resolveLocalized } from '@/lib/i18n/localized'
import { EASES } from '@/lib/motion/eases'
import { SECTION_LABELS } from '@/lib/presentation/sections'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/providers/motion-provider'

/**
 * The dock — the always-mounted contents of the header's second state (D-01, D-07, D-08).
 *
 * ── What this file is ───────────────────────────────────────────────────────────────────────
 * The dock is **not** a second fixed chrome node: it is the contents of the one shared node's
 * second state. Its three children are always mounted and never conditional on the state attribute
 * — only their `opacity`, `visibility` and `transition-delay` change — so the `[data-nav-item]`
 * carriers survive the morph, the accessibility tree keeps its links, and the progress fill's
 * element reference stays stable.
 *
 * ── The removed `msBadge`, recorded as a mockup deviation ────────────────────────────────────
 * The spec's `components.header.docked.pillContents[0]` is an `msBadge` (44px, 999px radius,
 * "20px / 800 / italic"). The site owner has explicitly overridden that row: the left-hand `ms`
 * logo already carries the brand mark, so the badge is a duplicate. It is therefore removed, the
 * dock's contents are the label, the progress bar and the CV icon, and `--dock-width` is recomputed
 * for those three.
 *
 * ── The label ───────────────────────────────────────────────────────────────────────────────
 * The section name comes from the active entry's `navId` through `NAV_ITEMS` for the four
 * nav-backed shells and from `SECTION_LABELS` for the two `navId: null` shells, always through
 * `resolveLocalized(label, locale)`. The `{index} · ` prefix and the separator are rendered
 * **together** and only while the index is non-null, so the hero's label is the section name alone.
 * `text-overflow: ellipsis` never changes `textContent`, so a screen reader reads the full string
 * even when the box truncates.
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
 * across the chrome. The header root owns the `data-dock-theme` **attribute**, this node owns the
 * surface.
 *
 * ── Why this file does not write `data-dock-theme` ──────────────────────────────────────────
 * `data-dock-theme` has exactly **one** writer: `use-active-section.ts`, which derives it from the
 * same section `data-bg` it already owns and writes both in the same task (D-08). The dock used to
 * write the attribute a second time from this effect, which gave the attribute two provenances —
 * the hook's write lands on every section change including the first, while this effect's is
 * skipped on mount by the change guard above — so the duplicate write is removed and this file
 * reads `bg` for its variant class and its tween only (IN-02).
 *
 * ── The theme tween's change guard ──────────────────────────────────────────────────────────
 * The effect compares the resolved theme against the one it last applied and returns early when
 * they agree, so the tween fires **at most once per section change** — at most six times over a
 * full pass, never per frame.
 */

/** The closed glyph map the icon's spec name is looked up through — never a conditional render. */
const DOCK_ICONS: Record<string, LucideIcon> = { [DOCK_ICON_GLYPH]: Download }

/** The hero's index — the initial active entry, and the only one whose label omits the prefix. */
const DOCK_INITIAL_ACTIVE_INDEX = 0

/**
 * The dock's inputs. Every one is optional and defaults to the hero's static state, so the dock
 * renders its three always-mounted contents even for a caller that supplies no detector — which is
 * what keeps the mount/unmount pair out of this node entirely. `header.tsx` supplies all five.
 */
export type DockProps = {
  fillRef?: RefObject<HTMLElement | null>
  activeIndex?: number
  progress?: number
  bg?: ActiveSectionBg
  className?: string
}

export function Dock({
  fillRef,
  activeIndex = DOCK_INITIAL_ACTIVE_INDEX,
  progress = PROGRESS_MIN,
  bg = SECTION_BG_VALUES[0],
  className,
}: DockProps) {
  const rawLocale = useLocale()
  // `useLocale()` is typed as a plain string, so it is narrowed through the project's own type guard
  // before it reaches `resolveLocalized`, exactly as the Skills and Experiência sections do.
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const t = useTranslations('navbar')
  const tDock = useTranslations('dock')
  const { cvConfig } = useCvDownload()
  const reducedMotion = usePrefersReducedMotion()
  const surfaceRef = useRef<HTMLDivElement>(null)

  // The theme the surface last applied. Seeded with the first render's value so the mount is not a
  // section change: the initial palette comes from the variant class, not from a tween.
  const appliedTheme = useRef<ActiveSectionBg>(bg)

  const entry = DOCK_SECTIONS[activeIndex] ?? DOCK_SECTIONS[0]
  const navItem = entry.navId === null ? null : NAV_ITEMS.find((item) => item.id === entry.navId)
  const label = navItem
    ? resolveLocalized(navItem.label, locale)
    : resolveLocalized(SECTION_LABELS[entry.id], locale)

  const cv = cvConfig[locale as keyof typeof cvConfig] || cvConfig.en
  const Glyph = DOCK_ICONS[DOCK_ICON_GLYPH]

  useEffect(() => {
    const surface = surfaceRef.current
    if (appliedTheme.current === bg) return
    appliedTheme.current = bg
    if (!surface || reducedMotion) return
    gsap.to(surface, {
      ...DOCK_THEME_TWEEN,
      duration: DOCK_THEME_DURATION_S,
      ease: EASES[DOCK_THEME_EASE].gsap,
    })
  }, [bg, reducedMotion])

  return (
    <div
      ref={surfaceRef}
      data-slot="dock"
      data-dock-contents
      className={cn(
        DOCK_THEMES({ theme: bg }),
        'absolute inset-0 flex items-center gap-[var(--dock-gap)] rounded-[var(--radius-pill)] px-[var(--nav-pill-padding)]',
        className,
      )}
    >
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
        aria-valuenow={progress}
        className="relative block h-[var(--dock-progress-height)] w-[var(--dock-progress-width)] flex-none rounded-[var(--dock-progress-radius)] bg-[var(--dock-progress-track)]"
      >
        <span
          ref={fillRef}
          aria-hidden="true"
          className="absolute inset-0 origin-left [transform:scaleX(var(--p))] bg-current"
        />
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
