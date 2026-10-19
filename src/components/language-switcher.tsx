'use client'

/**
 * Language Switcher Component
 * Minimalist language selector following the design specification
 *
 * A labelled group of two real buttons with one shared active pill (I18N-03, D-14, A8). The pill
 * is a single absolutely-positioned element that slides between the two items through a `transform`
 * transition, and each label cross-fades its `opacity` on the active-state change.
 *
 * ── The D-14 substitution, recorded ─────────────────────────────────────────────────────────
 * The spec's `language.switch` asks for "Flip 250ms". `Flip` is not registered — it is 9,566 B gz
 * against the phase's measured headroom — so the active pill slides through one shared element's
 * `transform` transition at the same 250ms instead. The locale switch itself is unaffected.
 *
 * ── The mechanism that survives ─────────────────────────────────────────────────────────────
 * `router.push(pathname, { locale })` via `@/i18n/navigation` is the no-reload switch the spec's
 * own note names, and the `isPending || isChanging` guard survives as `disabled` plus `aria-busy` —
 * no spinner, no label change. The items iterate `routing.locales`, never a hardcoded pair, and the
 * divider is conditional on the index, so a single-locale config renders no divider at all.
 */

import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react'
import { routing } from '@/i18n/routing'
import { LOCALE_DISPLAY_NAMES } from '@/i18n/locales'
import { LANG_TOGGLE_RESET_MS } from '@/components/sections/header-constants'

export function LanguageSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('a11y')
  const [isPending, startTransition] = useTransition()
  const [isChanging, setIsChanging] = useState(false)

  // The reset timer's handle. `router.push` resolves before the new locale's document has swapped,
  // so the control's `disabled`/`aria-busy` state is released on a short timer rather than
  // immediately; the handle is held so the cleanup below can cancel it and no timer can outlive the
  // component or fire into a tree that has already re-rendered under the new locale (IN-05).
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (resetTimerRef.current !== null) clearTimeout(resetTimerRef.current)
    },
    [],
  )

  // The shared pill's geometry, measured from the active item so a longer localized label moves the
  // pill rather than a hardcoded width. The measure runs in a layout effect, so the pill lands
  // before paint; on the server the pill renders at zero width and is invisible.
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [pill, setPill] = useState({ left: 0, width: 0 })
  const activeIndex = Math.max(
    0,
    routing.locales.indexOf(locale as (typeof routing.locales)[number]),
  )

  useLayoutEffect(() => {
    const node = itemRefs.current[activeIndex]
    if (!node) return
    setPill({ left: node.offsetLeft, width: node.offsetWidth })
  }, [activeIndex, isPending])

  /**
   * Handle language change
   * Uses next-intl navigation APIs
   */
  const handleLanguageChange = (newLocale: string) => {
    if (newLocale === locale || isChanging) return

    setIsChanging(true)
    startTransition(() => {
      // Navigate to new locale using next-intl navigation
      router.push(pathname, { locale: newLocale })

      // Reset changing state after navigation
      resetTimerRef.current = setTimeout(() => setIsChanging(false), LANG_TOGGLE_RESET_MS)
    })
  }

  const busy = isPending || isChanging

  return (
    <div
      data-nav-item
      role="group"
      aria-label={t('languageGroup')}
      aria-busy={isPending || isChanging}
      className="relative flex items-center gap-[var(--lang-toggle-gap)]"
    >
      <span
        data-lang-pill
        aria-hidden="true"
        style={{ transform: `translateX(${pill.left}px)`, width: `${pill.width}px` }}
        className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-[var(--radius-pill)] bg-[var(--foreground)] [transition:transform_var(--lang-pill-duration)_var(--lang-pill-ease),width_var(--lang-pill-duration)_var(--lang-pill-ease)]"
      />
      {routing.locales.map((loc, index) => (
        <Fragment key={loc}>
          <button
            ref={(node) => {
              itemRefs.current[index] = node
            }}
            type="button"
            onClick={() => handleLanguageChange(loc)}
            disabled={isPending || isChanging}
            aria-pressed={locale === loc}
            aria-label={t('switchToLocale', { language: LOCALE_DISPLAY_NAMES[loc] })}
            className={`relative inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-[var(--radius-pill)] px-2 text-eyebrow [transition:color_var(--lang-content-duration)] focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none ${
              locale === loc ? 'text-background' : 'text-muted-foreground hover:text-foreground'
            } ${busy ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            <span data-lang-label className="[transition:opacity_var(--lang-content-duration)]">
              {LOCALE_DISPLAY_NAMES[loc]}
            </span>
          </button>
          {index < routing.locales.length - 1 && (
            <span
              data-lang-divider
              aria-hidden="true"
              className="h-[var(--lang-divider-height)] w-[var(--lang-divider-width)] bg-[var(--lang-divider-color)]"
            />
          )}
        </Fragment>
      ))}
    </div>
  )
}
