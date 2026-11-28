import { ImageResponse } from 'next/og'

import {
  OG_BACKGROUND,
  OG_CONTENT_TYPE,
  OG_FOREGROUND,
  OG_SIZE,
  SITE_NAME,
  SITE_ROLE,
} from '@/lib/seo/metadata'

/**
 * The per-locale OG image (D-15, SEO-01) — the phase's one no-analog surface.
 *
 * ── Why it is a build-time route, not a binary asset ────────────────────────────────────────
 * `generateStaticParams` in `layout.tsx` covers both locales and `dynamic = 'force-static'` opts
 * this metadata route into prerendering, so the PNG is produced at build time: a failure is a
 * **build failure**, never a broken image at request time. There is zero binary asset and zero
 * `images.remotePatterns` — the composition renders no `<img>` (T-7-19, T-4-12's inherited
 * mitigation).
 *
 * ── Why the two colours are literals, never CSS variables ───────────────────────────────────
 * Satori never loads `src/globals.css`, and `next/og` 15.5 rejects a `var()` inside a CSS
 * shorthand (`Unexpected token type: function in CSS rule 'background: var(--og-bg)'`), which fails
 * the route with a 500. The two `src/lib/seo/metadata.ts` literals therefore go straight into
 * `backgroundColor` / `color`, which is also what keeps the share card and the site palette equal
 * by construction: the metadata probe reads both literals back out of the `.dark` block.
 *
 * ── The three facts, and the bounded box ────────────────────────────────────────────────────
 * The composition renders exactly three facts — the `ms` mark, the name and `SITE_ROLE` — so the
 * share preview and the tab agree. The role node carries a **bounded, wrapping text box**
 * (`maxWidth` plus centred text, no fixed `width`), so a longer localized string wraps inside the
 * 1200 × 630 canvas rather than overflowing it (rows 35, 40). No `fonts` option is passed, so
 * Satori's bundled Noto Sans applies (`next/font/google` self-hosts Inter as `woff2`, which Satori
 * does not support). The composition interpolates no `params` value into the canvas and reads no
 * `searchParams` (T-7-15). The name is a module constant (`SITE_NAME`, `meta.subject`) rather than a
 * message read, because a `getMessages`/`getTranslations` call here is a request-time API that would
 * force the route to render on demand instead of at build time (D-15).
 */
export const alt = SITE_ROLE
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

/**
 * Force static generation: without it Next.js renders this metadata route on demand, and the phase
 * requires the PNG to be emitted at build time (a failure is a build failure, never a broken image).
 */
export const dynamic = 'force-static'

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  await params

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          padding: '64px',
          backgroundColor: OG_BACKGROUND,
          color: OG_FOREGROUND,
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 96,
            fontWeight: 800,
            fontStyle: 'italic',
            letterSpacing: -6,
          }}
        >
          ms
        </div>
        <div style={{ display: 'flex', marginTop: 24, fontSize: 56, fontWeight: 600 }}>
          {SITE_NAME}
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 20,
            maxWidth: 900,
            textAlign: 'center',
            fontSize: 34,
            letterSpacing: 4,
            textTransform: 'uppercase',
          }}
        >
          {SITE_ROLE}
        </div>
      </div>
    ),
    { ...OG_SIZE },
  )
}
