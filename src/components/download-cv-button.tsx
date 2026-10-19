'use client'

import { buttonVariants } from '@/components/ui/button'
import { useCvDownload } from '@/hooks/use-cv-download'
import { cn } from '@/lib/utils'
import { useLocale, useTranslations } from 'next-intl'

/**
 * The top-state CV affordance — a real `<a href download>` (conflict #10, T-7-21).
 *
 * ── Why it is an anchor and not a button ────────────────────────────────────────────────────
 * `public/cv/` holds two real PDFs and QUALITY-05's no-JavaScript reachability cares about them. A
 * `<button>` driven by `useCvDownload()` is inert without JavaScript, so the control **is** the
 * anchor: `href={cvConfig[locale].path}` with `download={cvConfig[locale].filename}`, and the
 * browser starts the download itself. The hook stays the one config home — its `cvConfig` is read
 * here and never retyped.
 *
 * ── Why the hook's `onClick` is NOT layered on ──────────────────────────────────────────────
 * `useCvDownload()`'s own `downloadCv` builds a **temporary anchor** and clicks it. Layering it on
 * this element would therefore start **two** downloads. The hook is read for its config only, and
 * `src/hooks/use-cv-download.ts` is byte-unchanged — so the `catch` → `window.open` fallback stays
 * reachable through the Contact section's own CV button and `phase-06-contact.ts`'s clauses stay
 * green.
 *
 * ── No new tab, no in-flight state ─────────────────────────────────────────────────────────
 * The `download` attribute handles the download, so no `target` is set and T-7-21's tabnabbing
 * surface stays closed. `useCvDownload()` builds and clicks its anchor **synchronously**, so there
 * is no pending state: no spinner, no label change and no alternative state (UI-Consideration rows
 * 7 and 46).
 *
 * ── The box, and the one permitted `--tertiary` use ────────────────────────────────────────
 * The base shape **composes** the exported `buttonVariants({ variant: 'tertiary' })` through `cn` —
 * never forking or editing `src/components/ui/button.tsx` (57 files, byte-untouched). That variant
 * is permit #4's one name and is pre-assigned to this element; the docked CV icon is its second
 * state. The box is `--cv-button-height` (56px) at `md+` and `min-height: var(--touch-target)`
 * (44px) below, with `padding: 0 var(--cv-button-padding-x)` and `--radius-pill`; the label takes
 * `text-body-compact` (conflict #18: the spec's 600 rounds to the role's locked weight) in
 * `text-primary` on the `--tertiary` fill.
 */

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const rawLocale = useLocale()
  const { cvConfig } = useCvDownload()
  const cv = cvConfig[rawLocale as keyof typeof cvConfig] || cvConfig.en

  return (
    <a
      data-nav-item
      href={cv.path}
      download={cv.filename}
      aria-label={t('downloadCV')}
      className={cn(
        buttonVariants({ variant: 'tertiary' }),
        'h-auto min-h-[var(--touch-target)] rounded-[var(--radius-pill)] px-[var(--cv-button-padding-x)] py-0 text-body-compact text-primary md:h-[var(--cv-button-height)]',
      )}
    >
      {t('downloadCV')}
    </a>
  )
}
