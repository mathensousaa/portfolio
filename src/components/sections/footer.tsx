import { useTranslations } from 'next-intl'

/**
 * The footer's content — a directive-free Server Component that **owns the `<footer>` landmark**.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={7}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here). It owns the `<footer>` element for
 * the same reason `about.tsx` and `skills.tsx` own their own content.
 *
 * **Shell 7 carries zero `<h2>`.** The three lines are `<p>` and `<a>` elements, never headings: the
 * footer is a landmark, not a headed section (A3).
 *
 * **It declares no `EYEBROW_SEPARATOR`** — the footer has no eyebrow, so a copy here would be the
 * drift `phase-04-about.ts:211-218` exists to prevent.
 *
 * The back-to-top anchor carries `href="#top"` **unconditionally**, because the hero shell renders
 * `id="top"` (`section.tsx:15,47`): the browser's own anchor jump is the no-JS and reduced-motion
 * behaviour, and `preventDefault()` is only ever called when the engine actually handled the scroll.
 * Plan 06-04 adds that `useLenis()` client leaf; at this boundary the anchor is a plain link.
 *
 * All three lines are `text-mono-tiny` / `text-muted-foreground` — 7.63:1 on `--background`.
 */
export function Footer() {
  const t = useTranslations('footer')

  return (
    <footer>
      <div
        data-footer-row
        className="flex flex-col gap-[var(--footer-row-gap)] md:flex-row md:items-center md:justify-between"
      >
        <p className="text-mono-tiny text-muted-foreground">{t('copyright')}</p>
        <p className="text-mono-tiny text-muted-foreground">{t('domain')}</p>
        <a
          href="#top"
          data-back-to-top
          className="inline-flex min-h-[var(--touch-target)] items-center text-mono-tiny text-muted-foreground"
        >
          {t('backToTop')}
        </a>
      </div>
    </footer>
  )
}
