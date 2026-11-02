import { Github, Linkedin, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { HeroFlashlight } from '@/components/sections/hero-flashlight'
import { HeroSeam } from '@/components/sections/hero-seam'
import { visibleSocialLinks } from '@/lib/presentation/social-links'
import type { Profile, SocialLink } from '@/types/entities'

/**
 * The hero — a thin directive-free Server Component that renders the data it is handed (D-01).
 *
 * It never fetches: `src/app/[locale]/page.tsx` awaits the aggregate once and passes `profile` +
 * `socialLinks` down as props, so a payload change is a component-free change. The title is
 * `Profile.name` rendered `lowercase` (D-04) — the role class sets no transform, so the `lowercase`
 * utility is the only one applied. The lead is `messages.hero.description`, which is *chrome*, not
 * data (D-03): `Profile` has no lead column.
 *
 * The title renders as three stacked layers inside one shared box — a base `<h1>` at
 * `text-tertiary/50` carrying the accessible text, plus two `aria-hidden` absolutely-stacked copies
 * (`text-tertiary` mid, `text-primary` core). All three share one wrapping result, so exactly one
 * `<h1>` exists on the page and no layer can disagree with another (HERO-01).
 */

/** The closed icon lookup, keyed by `SocialLink.icon`. An unknown key renders label-only, never a glyph. */
const SOCIAL_ICONS: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
}

export default function Hero({
  profile,
  socialLinks,
}: {
  profile: Profile
  socialLinks: SocialLink[]
}) {
  const t = useTranslations('hero')
  const links = visibleSocialLinks(socialLinks)

  return (
    <section className="container flex w-full flex-1 flex-col items-center justify-center text-center">
      <HeroFlashlight>
        <h1 data-hero-layer="base" className="text-hero-display text-tertiary/50 lowercase">
          {profile.name}
        </h1>
        <span
          aria-hidden="true"
          data-hero-layer="mid"
          className="absolute inset-0 block text-hero-display text-tertiary lowercase"
        >
          {profile.name}
        </span>
        <span
          aria-hidden="true"
          data-hero-layer="core"
          className="absolute inset-0 block text-hero-display text-primary lowercase"
        >
          {profile.name}
        </span>
      </HeroFlashlight>
      {/* The role line — the one line the hero was missing. It sits under the name and above the
          lead, at a size between them (`--type-hero-role-size`), so the page says what the person
          does without repeating the section eyebrows' small uppercase register. The role is
          *chrome*, like the lead, so it lives in `messages/*` next to it rather than in `Profile`.
          `data-hero-role` is the entrance's third carrier: the 1.3s step staggers it before the
          lead, and reduced motion drops the tween so the line is simply present. */}
      <p data-hero-role className="mt-2 text-hero-role text-primary">
        {t('role')}
      </p>
      <p
        data-hero-lead
        className="mt-6 w-full max-w-[var(--hero-lead-max-width)] text-serif-lead text-muted-foreground md:mb-[var(--hero-lead-offset)]"
      >
        {t('description')}
      </p>
      {links.length > 0 && (
        <div data-hero-socials className="mt-6 flex flex-wrap justify-center gap-4">
          {links.map((link) => {
            const Icon = link.icon ? SOCIAL_ICONS[link.icon] : undefined

            // One of the four enumerated `link.underline.reveal` carriers (Phase 8, row 4). The row's
            // `::after` rule **is** the underline, so the Phase 4 `hover:underline` utility is
            // removed here: an element that kept it would carry two underlines — a native line at the
            // text and the animated one 4px below — and the reveal would read as a duplicate. The nav
            // items keep their own `nav.item.hover` underline (Phase 7's, a different row).
            return (
              <Link
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                data-link-underline
                className="flex items-center gap-2 px-[var(--pad-social-x)] py-[var(--pad-social-y)] text-body-compact text-muted-foreground"
              >
                {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
                {link.label}
              </Link>
            )
          })}
        </div>
      )}
      {/* The scroll cue was removed (the visitor knows the page scrolls). Its entrance step and the
          seam's first fade went with it. */}
      <HeroSeam />
      {/* The seam's darken child: full-strength ink, `opacity` tweened to `SEAM.darkenTo`.
          `opacity-0` is the off state, so no-JS and reduced motion both drop the darken rather
          than blacking the hero out; no alpha suffix is written on the colour itself. */}
      <div
        data-hero-darken
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-primary-foreground opacity-0"
      />
    </section>
  )
}
