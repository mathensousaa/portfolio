'use client'

/**
 * Language Switcher Component
 * Minimalist language selector following the design specification
 *
 * A labelled group of two real buttons separated by the spec's own divider (I18N-03, D-14, A8).
 * Each locale is a real `<button>` carrying its label: the active one is `text-foreground` and the
 * idle one `text-muted-foreground`, exactly as the spec's `languageToggle` row reads. There is **no
 * active pill** — the row declares `items`, `font`, `active`, `idle` and `divider`, and no pill
 * geometry at all.
 *
 * ── The D-14 substitution, superseded ───────────────────────────────────────────────────────
 * The spec's `language.switch` asks for "Flip 250ms". `Flip` is not registered — it is 9,566 B gz
 * against the phase's measured headroom — and the substitution recorded there was a single shared
 * pill sliding between the two items through a `transform` transition. The site owner has since
 * removed that pill, so the only surviving motion is the label's own colour transition; the locale
 * switch itself is unaffected.
 *
 * ── The mechanism that survives ─────────────────────────────────────────────────────────────
 * `router.push(pathname, { locale })` via `@/i18n/navigation` is the no-reload switch the spec's
 * own note names, and the `isPending || isChanging` guard survives as `disabled` plus `aria-busy` —
 * no spinner, no label change. The items iterate `routing.locales`, never a hardcoded pair, and the
 * divider is conditional on the index, so a single-locale config renders no divider at all.
 */

import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import { Fragment, useEffect, useRef, useState, useTransition } from 'react'
import { routing } from '@/i18n/routing'
import { LOCALE_DISPLAY_NAMES } from '@/i18n/locales'
import { LANG_TOGGLE_RESET_MS } from '@/components/sections/header-constants'
import { cn } from '@/lib/utils'

/**
 * The toggle's root takes the caller's `className` merged **last** through `cn` (CONVENTIONS (a)),
 * so the header owns the three-column placement — `md:justify-self-end` — rather than the component
 * carrying a second copy of the layout decision (D-12).
 */
export function LanguageSwitcher({ className }: { className?: string }) {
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
      className={cn('flex items-center gap-[var(--lang-toggle-gap)]', className)}
    >
      {routing.locales.map((loc, index) => (
        <Fragment key={loc}>
          <button
            type="button"
            onClick={() => handleLanguageChange(loc)}
            disabled={isPending || isChanging}
            aria-pressed={locale === loc}
            aria-label={t('switchToLocale', { language: LOCALE_DISPLAY_NAMES[loc] })}
            className={`inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-[var(--radius-pill)] px-2 text-eyebrow [transition:color_var(--lang-content-duration)] focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none ${
              locale === loc ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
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
