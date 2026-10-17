'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'

/**
 * The Sobre portrait slot — a client leaf that owns the placeholder/image swap (ABOUT-02).
 *
 * ── Why the placeholder is an SVG, not a CSS dashed border ──────────────────────────────────
 * The spec's mockup row asks for `stroke-dasharray: 6 6` on a 1px outline. CSS `border-style:
 * dashed` cannot express a dash pattern — the UA picks the dashes — so the outline is a `<rect>`
 * whose `stroke`, `stroke-dasharray` and `stroke-width` come from the declared variables
 * (`--border`, `--dash-photo`, `--border-width-hairline`). The label is a **text node inside
 * `<text>`**, never markup and never `innerHTML` (T-4-13).
 *
 * ── Why the placeholder is the shipped state ────────────────────────────────────────────────
 * `public/` ships no portrait and `next.config.ts` declares no `images.remotePatterns`, so
 * `next/image` can only ever resolve a local source. The populated path stays wired but
 * unexercised, and no `remotePatterns` entry is added for it.
 *
 * ── One box, one fallback node ──────────────────────────────────────────────────────────────
 * Placeholder and image share the same 16/10 box, so the swap produces zero layout shift.
 * `onLoad` unmounts the placeholder and `onError` returns to it, so the loading and error states
 * are visually identical by design: a broken source degrades to the honest empty state rather
 * than to a broken-image glyph.
 */

export function AboutPortrait({ avatarUrl }: { avatarUrl: string | null }) {
  const t = useTranslations('about')
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  const showPlaceholder = !avatarUrl || failed || !loaded

  return (
    <div className="relative aspect-[var(--sobre-photo-ratio)] w-full rounded-[var(--radius-photo)] bg-card">
      {showPlaceholder ? (
        <div
          data-slot="about-portrait-placeholder"
          className="absolute inset-0 flex items-center justify-center"
        >
          {/*
            `overflow-visible` lets the rect's 1px stroke straddle the box edge in full; the
            parent does not clip, so the hairline is not halved. `rx` takes the spec's 4px radius
            from the same token the box uses.
          */}
          <svg
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="none"
              stroke="var(--border)"
              className="[stroke-width:var(--border-width-hairline)] [rx:var(--radius-photo)] [stroke-dasharray:var(--dash-photo)]"
            />
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-current text-mono-tiny text-muted-foreground"
            >
              {t('portraitPlaceholder')}
            </text>
          </svg>
        </div>
      ) : null}

      {avatarUrl && !failed ? (
        <Image
          src={avatarUrl}
          alt={t('portraitPlaceholder')}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="rounded-[var(--radius-photo)] object-cover"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  )
}
