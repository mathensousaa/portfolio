import { useTranslations } from 'next-intl'

import { SplitReveal } from '@/components/motion/split-reveal'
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
 * 3.88:1 and `text-muted-foreground` is prohibited there at 2.03:1 (CONVENTIONS (b)); the surface
 * token is the green panel's declared 5.03:1 text colour.
 *
 * The serif italic accent takes **no colour change**: `sections[5].heading` carries no `accent` key,
 * so permits #1 and #2 do not reach it (the `skills.tsx:76` precedent). Contato therefore writes
 * **zero** bare `text-tertiary` — this file's accent span is `font-serif italic` and nothing more.
 *
 * Plan 06-04 adds the actions row and the `Baixar CV` button; the email link below is this
 * boundary's whole interactive surface.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent (`about.tsx:33`'s precedent).
 */
export const EYEBROW_SEPARATOR = ' — '

export function Contact({ email }: { email: string; socialLinks: SocialLink[] }) {
  const t = useTranslations('contact')

  return (
    <>
      {/* The spec's `sections[5].index` literal, the locked separator, then the localized word. The
          eyebrow is a `<p>`, never a heading, so Contato carries exactly one heading (A2). */}
      <p className="text-eyebrow text-tertiary-foreground">{`05${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="contato-heading" className="text-section-display-xxl text-tertiary-foreground">
          {t('heading')} <span className="font-serif italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/*
        The address is the link's own visible text and its `href` is a literal `mailto:` prefix
        concatenated with `Profile.email` (D-06) — never a `<button>`, never a bare `<span>`, and
        never `dangerouslySetInnerHTML`.

        `overflow-wrap: anywhere` is mandatory: the address is a single 28-character token that cannot
        wrap at a word boundary, so without it the page gains horizontal scroll at 320px (UI-SPEC
        §The 320px Contract). The resting 3px underline belongs to the `text-email-link` role.
      */}
      <a
        href={`mailto:${email}`}
        data-email-link
        className="text-email-link [overflow-wrap:anywhere] text-tertiary-foreground"
      >
        {email}
      </a>
    </>
  )
}
