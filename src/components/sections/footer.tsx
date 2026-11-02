import { useTranslations } from 'next-intl'

import { Reveal } from '@/components/motion/reveal'
import { BackToTop } from '@/components/sections/back-to-top'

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
 * **It declares no separator and renders no eyebrow** — the footer has no eyebrow line, so a
 * per-file separator constant here would be the drift the one-declaration rule exists to prevent.
 *
 * The back-to-top anchor carries `href="#top"` **unconditionally**, because the hero shell renders
 * `id="top"` (`section.tsx:15,47`): the browser's own anchor jump is the no-JS and reduced-motion
 * behaviour, and `preventDefault()` is only ever called when the engine actually handled the scroll
 * (the `BackToTop` leaf, D-16).
 *
 * **The row is wrapped in one generic `Reveal`, never a `SplitReveal`.** A split over a row
 * containing the back-to-top link would break the link's own text into character spans, and the
 * placeholder the eyebrow wrap existed for was deleted with the page's four wraps (conflict #9).
 *
 * All three lines are `text-mono-tiny` / `text-muted-foreground` — 7.63:1 on `--background`.
 */
export function Footer() {
  const t = useTranslations('footer')

  return (
    <footer>
      <Reveal>
        <div
          data-footer-row
          className="flex items-center justify-between gap-[var(--footer-row-gap)]"
        >
          {/* One group on the left, the control on the right — a footer row, not a stack of three
              left-aligned lines. Below `md` the two credits sit on top of each other; from `md` they
              read as the row the desktop has always had. */}
          <div className="flex min-w-0 flex-col gap-1 md:flex-row md:items-center md:gap-[var(--footer-row-gap)]">
            <p className="text-mono-tiny text-muted-foreground">{t('copyright')}</p>
            <p className="text-mono-tiny text-muted-foreground">{t('domain')}</p>
          </div>
          <BackToTop />
        </div>
      </Reveal>
    </footer>
  )
}
