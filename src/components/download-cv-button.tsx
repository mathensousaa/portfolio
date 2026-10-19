'use client'

import { MagneticButton } from '@/components/magnetic-button'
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
 * (44px) below, with `padding: 0 var(--cv-button-padding-x)` and `--radius-pill`.
 *
 * ── Why the role and the colour ride a label span, and why the pseudo radius is re-asserted ──
 * The base carries `text-sm` and `font-medium`, and both are emitted **after** the
 * `text-body-compact` role in the built stylesheet — so composing the base onto the same element
 * leaves the role inert and the label renders at the base's 500 weight rather than the role's
 * locked 400 (measured in `.next/static/css/*.css`, WR-01). The role is therefore carried by the
 * label's own `<span>`, where a declaration on the element itself beats any inherited base utility,
 * and the spec's `text-primary` rides the same span so it cannot lose to the variant's
 * `text-tertiary-foreground` either (conflict #18: the spec's 600 rounds to the role's locked
 * weight). The base's gradient overlay is the `::before` pseudo-element at `before:rounded-md`, and
 * the built stylesheet emits that named value **after** an arbitrary `before:rounded-[…]` — so a
 * class on the element cannot win by source order; the stylesheet's
 * `[data-cv-top] [data-nav-item]::before` rule carries the pill's own `--radius-pill` instead,
 * rather than painting a 4px-rounded 16%-white patch inside a 999px pill.
 */

export const DownloadCvButton = () => {
  const t = useTranslations('navbar')
  const rawLocale = useLocale()
  const { cvConfig } = useCvDownload()
  const cv = cvConfig[rawLocale as keyof typeof cvConfig] || cvConfig.en

  return (
    // The magnet's CV target (Phase 8, row 3 / MOTION-05). The wrapper is the shipped section-local
    // component and this is the **only** site that opts into `cvTop`, so `data-cv-top` stays on the
    // CV affordance alone and the docked-hide rule cannot reach the other three targets
    // (conflict #25). The anchor adds no `transition-*` utility of its own: the wrapper's
    // `[transition:transform_…]` is the only transform transition on a magnet target, and a second
    // one would fight it.
    <MagneticButton cvTop data-cv-top>
      <a
        data-nav-item
        data-magnet-target="cv-button"
        href={cv.path}
        download={cv.filename}
        aria-label={t('downloadCV')}
        className={cn(
          buttonVariants({ variant: 'tertiary' }),
          'h-auto min-h-[var(--touch-target)] rounded-[var(--radius-pill)] px-[var(--cv-button-padding-x)] py-0 md:h-[var(--cv-button-height)]',
        )}
      >
        <span className="text-body-compact text-primary">{t('downloadCV')}</span>
      </a>
    </MagneticButton>
  )
}
