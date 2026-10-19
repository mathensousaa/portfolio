import { useTranslations } from 'next-intl'

import { SplitReveal } from '@/components/motion/split-reveal'
import { MagneticButton } from '@/components/magnetic-button'
import { ContactCvAction } from '@/components/sections/contact-cv-action'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { visibleSocialLinks } from '@/lib/presentation/social-links'
import type { SocialLink } from '@/types/entities'

/**
 * The Contato section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={6}>`, which is the single source of the −56px overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * **It never fetches.** The address and the social rows arrive as props from the route's existing
 * single `await getResume()` (D-05), so the phase adds no sixth accessor and no second call.
 *
 * The `<h2 id="contato-heading">` element is the one Phase 1 shipped, **moved out of `page.tsx` with
 * its class changed alongside it, never deleted** (D-09).
 *
 * **Every line here is `text-tertiary-foreground` or inherits it.** Ink on the green panel measures
 * 3.88:1 and the dark-surface muted token is prohibited there at 2.03:1 (CONVENTIONS (b)); the
 * surface token is the green panel's declared 5.03:1 text colour.
 *
 * The serif italic accent takes **no colour change**: `sections[5].heading` carries no `accent` key,
 * so permits #1 and #2 do not reach it (the `skills.tsx:76` precedent). This file's accent span is
 * `font-serif italic` and nothing more, so it writes zero bare tertiary text.
 *
 * **The actions row is data-driven for its social half.** The two outline anchors' `href` and labels
 * both come from `visibleSocialLinks(socialLinks)` — the pure, `displayOrder`-sorted, scheme-guarded
 * helper — so the spec's bare destination literals survive nowhere (D-07, T-6-02). The CV button is
 * appended unconditionally, so an empty helper result renders one action rather than an empty row
 * with a gap (UI-Consideration row 20).
 *
 * The four blocks sit in a `flex` column on the §3a `--contact-block-gap` rhythm — the variable's
 * declared consumer in the UI-SPEC's §3a table.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

export function Contact({ email, socialLinks }: { email: string; socialLinks: SocialLink[] }) {
  const t = useTranslations('contact')

  // The magnet's contact-actions target (Phase 8, row 3 / MOTION-05). The spec's target name is the
  // whole labelled actions **row**, so the wrapper sits around the row and never around an
  // individual action or the CV button inside it. This site does not opt into `cvTop`, so the
  // wrapper carries no `data-cv-top` and the docked-hide rule cannot reach it (conflict #25). The
  // row adds no competing transition utility of its own: the wrapper's own transform transition is
  // the only one on a magnet target, and a second one would fight it.
  return (
    <div className="flex flex-col gap-[var(--contact-block-gap)]">
      {/*
       * The spec's `sections[5].index` literal, the locked separator, then the localized word. The
       * eyebrow is a `<p>`, never a heading, so Contato carries exactly one heading (A2).
       */}
      <p className="text-eyebrow text-tertiary-foreground">{`05${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2
          id="contato-heading"
          tabIndex={ANCHOR_FOCUS_TABINDEX}
          className="text-section-display-xxl"
        >
          {t('heading')} <span className="font-serif italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/*
       * The address is the link's own visible text and its `href` is a literal `mailto:` prefix
       * concatenated with `Profile.email` (D-06) — never a `<button>`, never a bare `<span>`, and
       * never an HTML-injection API (T-6-03).
       *
       * `overflow-wrap: anywhere` is mandatory: the address is a single 28-character token that
       * cannot wrap at a word boundary, so without it the page gains horizontal scroll at 320px
       * (UI-SPEC §The 320px Contract). The resting 3px underline belongs to the `text-email-link`
       * role, and the hover that thickens it is CSS-only.
       */}
      <a
        href={`mailto:${email}`}
        data-email-link
        data-cursor="text"
        className="text-email-link [overflow-wrap:anywhere] text-tertiary-foreground"
      >
        {email}
      </a>

      {/*
       * The labelled group carries its accessible name from the chrome key, because a group with no
       * name is a WCAG 4.1.2 defect. Each outline anchor keeps the spec's outline shape and the
       * tabnabbing pair for its new browsing context (A7, T-6-09).
       *
       * The row is a `<span>` with `display: flex`, never a `<div>`: `MagneticButton`'s root is a
       * `<span>` (CONVENTIONS (a)'s wrapper shape), and a `div` is flow content while a `span` is
       * phrasing content — a block `<div>` nested in a `<span>` is an invalid content model that
       * only renders because the HTML parser does not auto-close spans.
       */}
      <MagneticButton>
        <span
          data-actions-row
          data-magnet-target="contact-actions"
          role="group"
          aria-label={t('actionsLabel')}
          className="flex flex-wrap gap-[var(--actions-row-gap)]"
        >
          {visibleSocialLinks(socialLinks).map((link) => {
            // One of the four enumerated `link.underline.reveal` carriers (Phase 8, row 4). The
            // bespoke CV `<button>` below is **not** a text link and is deliberately excluded, and the
            // email link above keeps its own `email.hover` border-bottom (Phase 6's, a different row),
            // so no element carries two underlines.
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                data-link-underline
                className="inline-flex min-h-[var(--touch-target)] items-center justify-center rounded-[var(--radius-pill)] border-[length:var(--border-width-strong)] border-current px-[var(--pad-btn-x)] text-body-compact text-tertiary-foreground"
              >
                {link.label}
              </a>
            )
          })}
          <ContactCvAction />
        </span>
      </MagneticButton>
    </div>
  )
}
