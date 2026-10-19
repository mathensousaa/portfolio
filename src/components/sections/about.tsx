import { useTranslations } from 'next-intl'

import { Reveal } from '@/components/motion/reveal'
import { SplitReveal } from '@/components/motion/split-reveal'
import { AboutCta } from '@/components/sections/about-cta'
import { AboutPortrait } from '@/components/sections/about-portrait'
import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { SOBRE_REVEAL } from '@/components/sections/hero-constants'

/**
 * The Sobre section's content — a directive-free Server Component that owns its own reveals.
 *
 * It renders the shell's *content*, not the shell: `src/app/[locale]/page.tsx` still wraps it in
 * `<Section index={2}>`, which is the single source of the `-56px` overlap, the 56px top radius and
 * the shell's z-index (do not re-implement that primitive here).
 *
 * The reveals live here rather than in `page.tsx` on purpose. `scripts/probe/phase-03-primitives.ts`
 * pins the page surface at zero generic `Reveal` wraps ("one ScrollTrigger per section"), so moving
 * Sobre's content into a section component is what lets the page keep that property while Sobre
 * still animates. The `heading` variant of `SplitReveal` stays a live consumer through the section
 * heading below, which is why the page's `heading` count drops by exactly one when this file lands.
 *
 * The portrait's only data input is `avatarUrl`, passed down from the route so the section never
 * fetches (D-01's spirit): `public/` ships no portrait and `next.config.ts` declares no
 * `images.remotePatterns`, so `AboutPortrait` renders its documented dashed placeholder.
 */

/**
 * The locked eyebrow separator: space, em dash, space.
 *
 * Declared once, never inline — the UI-SPEC §Copywriting Contract fixes the literal, and a second
 * copy would be the drift this constant exists to prevent.
 */
export const EYEBROW_SEPARATOR = ' — '

export function About({ avatarUrl }: { avatarUrl: string | null }) {
  const t = useTranslations('about')
  // A blind `as string[]` assertion would let a malformed payload through: a locale whose
  // `about.paragraphs` holds a non-string renders a broken node, and a one-element array leaves the
  // second paragraph silently empty. Filtering to strings degrades to fewer paragraphs instead of a
  // blank line. The four `Reveal` leaves stay explicit rather than a `.map` because
  // `scripts/probe/phase-04-about.ts` pins the count at exactly four.
  const paragraphs = (t.raw('paragraphs') as unknown[]).filter(
    (paragraph): paragraph is string => typeof paragraph === 'string',
  )

  return (
    <>
      {/* The spec's `sections[sobre].index` literal, the locked separator, then the localized word.
          The eyebrow is a `<p>`, never a heading, so Sobre carries exactly one heading (ABOUT-01). */}
      <p className="text-eyebrow text-muted-foreground">{`01${EYEBROW_SEPARATOR}${t('eyebrow')}`}</p>
      <SplitReveal variant="heading">
        <h2 id="sobre-heading" tabIndex={ANCHOR_FOCUS_TABINDEX} className="text-section-display-xl">
          {t('heading')}{' '}
          <span className="font-serif text-tertiary italic">{t('headingAccent')}</span>
        </h2>
      </SplitReveal>

      {/*
        The row. The spec's two-column geometry is `photo (flex 1.5, min 480px) + text column
        (flex 1, min 320px), gap 64px` — an 864px floor. Applied at `md` (768px) that overflows, so
        both columns and both `min-width`s apply only at `lg+` (>=1024px), where `--gutter` is
        51.2px and the available 921.6px clears the floor. Below `lg` this is a single centred
        column with the photo first. This is the phase's one real horizontal-overflow trap
        (QUALITY-05, spec conflict 5).
      */}
      <div className="mt-[var(--sobre-row-margin-top)] flex flex-col items-center gap-[var(--sobre-row-gap)] lg:flex-row lg:items-end">
        <div className="w-full lg:min-w-[var(--sobre-photo-min)] lg:flex-[1.5]">
          <Reveal
            duration={SOBRE_REVEAL.durationS}
            y={SOBRE_REVEAL.photoOffsetPx}
            delay={SOBRE_REVEAL.staggerS * 2}
          >
            <AboutPortrait avatarUrl={avatarUrl} />
          </Reveal>
        </div>

        <div className="flex w-full flex-col gap-[var(--sobre-text-gap)] lg:min-w-[var(--sobre-text-min)] lg:flex-1">
          <Reveal duration={SOBRE_REVEAL.durationS} y={SOBRE_REVEAL.paragraphOffsetPx}>
            <p className="text-body text-foreground">{paragraphs[0]}</p>
          </Reveal>
          <Reveal
            duration={SOBRE_REVEAL.durationS}
            y={SOBRE_REVEAL.paragraphOffsetPx}
            delay={SOBRE_REVEAL.staggerS}
          >
            <p className="text-body text-foreground">{paragraphs[1]}</p>
          </Reveal>
          <Reveal
            duration={SOBRE_REVEAL.durationS}
            y={SOBRE_REVEAL.paragraphOffsetPx}
            delay={SOBRE_REVEAL.staggerS * 3}
          >
            <AboutCta />
          </Reveal>
        </div>
      </div>
    </>
  )
}
