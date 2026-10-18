'use client'

import { useTranslations } from 'next-intl'

import { useCvDownload } from '@/hooks/use-cv-download'

/**
 * The Contato section's `Baixar CV` action — a client leaf that owns the locale→PDF call (D-07).
 *
 * ── Why this is a bespoke button and not the nav's CV affordance ──────────────────────────────
 * `src/components/download-cv-button.tsx` is styled and labelled for the nav: it renders the shared
 * `Button` primitive with `variant="tertiary"` and the `navbar.downloadCV` key, and it is Phase 7's.
 * Reusing it here would drag a nav affordance into a section, put a `--tertiary` fill on the green
 * panel and label the control from the wrong namespace. This leaf therefore renders its own
 * `<button type="button">` with the spec's solid shape and its own `contact.downloadCv` key.
 *
 * The solid shape is ink on green (`bg-primary-foreground` + `text-primary`), which is why permit #4
 * stays unconsumed: the contact tree writes zero `bg-tertiary`.
 *
 * ── Why there is no pending state ─────────────────────────────────────────────────────────────
 * `useCvDownload()` builds a temporary anchor, clicks it and removes it synchronously, and its own
 * `catch` falls back to opening the PDF in a new tab. There is nothing to disable and nothing to
 * spin, so the control carries no `disabled` state and no label change (UI-Consideration rows 8, 12).
 */

export function ContactCvAction() {
  const t = useTranslations('contact')
  const { downloadCv } = useCvDownload()

  return (
    <button
      type="button"
      onClick={downloadCv}
      className="inline-flex min-h-[var(--touch-target)] items-center justify-center rounded-[var(--radius-pill)] bg-primary-foreground px-[var(--pad-btn-x)] text-body-compact text-primary"
    >
      {t('downloadCv')}
    </button>
  )
}
