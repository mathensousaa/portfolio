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
import { HeroPointerOverlay } from '@/components/sections/hero-pointer-overlay'
import { routing } from '@/i18n/routing'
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
 * The pre-paint entrance gate (F1a).
 *
 * A module-level constant literal with **no interpolation of any request-derived value** — the only
 * string it ever writes is the literal `play` or `skip`, so the `dangerouslySetInnerHTML` sink
 * cannot be a reflection surface (T-4-02). It runs before the rest of the body paints, so a first
 * visit has the curtain's `play` state and a repeat visit has `skip` before first paint — no flash
 * in either direction. The read is wrapped in `try/catch` because `sessionStorage` throws in some
 * privacy modes, and the catch defaults to `play` so a throwing storage API cannot abort first
 * paint (T-4-03).
 */
const ENTRANCE_GATE_SCRIPT =
  "try{document.documentElement.dataset.entrance=sessionStorage.getItem('portfolio_visited')?'skip':'play'}catch(_){document.documentElement.dataset.entrance='play'}"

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

  return {
    title: metadata.title,
    description: metadata.description,
    keywords: metadata.keywords,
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
      <html lang={locale} className="dark" suppressHydrationWarning>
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
                The cursor overlay sits inside the motion provider and outside every section shell.
                Both halves matter: inside the provider so its reduced-motion read is the phase's one
                value (mounted beside the grain and debug overlays it would read the context default
                `false` and mount under `reduce`), and outside the hero section so the seam's `scale`
                on the hero shell cannot turn its `fixed inset-0` root into a shell-relative one. The
                provider renders no DOM, so the placement costs no node.
              */}
              <MotionProvider>
                {children}
                <HeroPointerOverlay />
              </MotionProvider>
              <GrainOverlay />
              <DebugOverlay />
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={GA_ID} />
      </html>
    </>
  )
}
