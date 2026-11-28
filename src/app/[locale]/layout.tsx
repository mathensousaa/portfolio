import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import '@/globals.css'
import 'lenis/dist/lenis.css'
import { GoogleAnalytics } from '@next/third-parties/google'
import { GA_ID } from '@/config/environment'
import { GrainOverlay } from '@/components/grain-overlay'
import { DebugOverlay } from '@/components/motion/debug-overlay'
import { CustomCursor } from '@/components/cursor/custom-cursor'
import { SectionHandoffs } from '@/components/sections/section-handoffs'
import { ENTRANCE_GATE_SAFETY_MS } from '@/components/sections/hero-constants'
import { routing } from '@/i18n/routing'
import { LOCALE_LANG_CODES, type Locale } from '@/i18n/locales'
import {
  alternateLanguages,
  canonicalUrl,
  OG_SIZE,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_ROLE,
} from '@/lib/seo/metadata'
import { ThemeProvider } from '@/components/theme-provider'
import { MotionProvider } from '@/providers/motion-provider'
import { Inter, Source_Serif_4, JetBrains_Mono } from 'next/font/google'
import { cn } from '@/lib/utils'

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

const serif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
})

/**
 * The pre-paint entrance gate (F1a) — unconditional since v1.2 (V12-BOOT-01).
 *
 * A module-level constant with **no interpolation of any request-derived value** — the only
 * interpolated value is the build-time numeric `ENTRANCE_GATE_SAFETY_MS`, and the only strings it
 * ever writes are the literals `play` and `skip`, so the `dangerouslySetInnerHTML` sink cannot be a
 * reflection surface (T-4-02). It runs before the rest of the body paints and writes `play` on
 * **every** document load: there is no storage read here and none anywhere else in the boot, so a
 * returning visitor gets the loader and the choreography exactly as a first-time visitor does.
 *
 * The trailing `setTimeout` is the gate's self-heal (WR-02): the gate is deliberately fail-open for
 * **no JavaScript at all** (no attribute → the curtain stays `display: none`), but it would fail
 * *dark* for JS that starts and never finishes — a hydration error, a failed chunk, a throw inside
 * `useGSAP`, or a readiness member that never arrives. The timer releases the gate after
 * `ENTRANCE_GATE_SAFETY_MS` regardless of whether the timeline ever ran, so the page can never be
 * permanently covered. The bound is derived in `hero-constants.ts` to sit past a full hold plus the
 * choreography, so a normal boot finishes long before it and the self-heal is a no-op. The normal
 * release path is the entrance itself: `entrance-screen.tsx` writes `skip` when its timeline
 * completes.
 */
const ENTRANCE_GATE_SCRIPT = `document.documentElement.dataset.entrance='play';setTimeout(function(){document.documentElement.dataset.entrance='skip'},${ENTRANCE_GATE_SAFETY_MS})`

// Generate static params for all supported locales
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

// Generate metadata for each locale
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params

  // Load messages for the locale
  const messages = await getMessages({ locale })
  const metadata = messages.metadata as {
    title: string
    description: string
    keywords: string
  }

  const canonical = canonicalUrl(locale as Locale)

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: metadata.title,
    description: metadata.description,
    keywords: metadata.keywords,
    alternates: {
      canonical,
      languages: alternateLanguages(),
    },
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      siteName: SITE_NAME,
      locale,
      type: 'website',
      url: canonical,
      images: [
        {
          url: '/opengraph-image',
          width: OG_SIZE.width,
          height: OG_SIZE.height,
          alt: SITE_ROLE,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: metadata.title,
      description: metadata.description,
      images: ['/opengraph-image'],
    },
  }
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params

  // Validate locale
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  // Enable static rendering
  setRequestLocale(locale)

  // Load messages for the locale
  const messages = await getMessages({ locale })

  return (
    <>
      <html lang={LOCALE_LANG_CODES[locale as Locale]} className="dark" suppressHydrationWarning>
        <body className={cn(sans.variable, serif.variable, mono.variable)}>
          <script dangerouslySetInnerHTML={{ __html: ENTRANCE_GATE_SCRIPT }} />
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            forcedTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <NextIntlClientProvider messages={messages}>
              {/*
                The custom cursor and the handoff orchestration both sit inside the motion provider
                and outside every section shell. Both halves matter for each: inside the provider so
                its reduced-motion read is the phase's one value (mounted beside the grain and debug
                overlays either would read the context default `false` and run under `reduce`), and
                outside the hero section so the seam's `scale` on the hero shell cannot turn the
                cursor's `fixed inset-0` root into a shell-relative one. The provider renders no DOM,
                so the placement costs no node.
                The cursor is the phase's one layer-80 element; the hero-only overlay it replaces
                is deleted, and the 520px glow is re-parented as a child of the cursor root. The
                handoff leaf renders nothing at all: it writes the inline sticky and creates the five
                scrubbed triggers from one call site, and every node it touches either already exists
                (the shells) or is created and removed by its own hook (the darken children).
              */}
              <MotionProvider>
                {children}
                <CustomCursor />
                <SectionHandoffs />
              </MotionProvider>
              <GrainOverlay />
              <DebugOverlay />
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
        {/* No measurement ID, no tag: an unset `GA_ID` must not emit a `gtag/js?id=` request. */}
        {GA_ID.length > 0 ? <GoogleAnalytics gaId={GA_ID} /> : null}
      </html>
    </>
  )
}
