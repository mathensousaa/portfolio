'use client'

import Image from 'next/image'
import { useState } from 'react'

/**
 * The card's image slot — a client leaf that owns the placeholder/image swap (D-08, T-6-04).
 *
 * ── Why the placeholder is the shipped state ────────────────────────────────────────────────
 * Every `imageUrl` in `src/lib/mock/projects.ts` is `null`, `public/` holds no asset and
 * `next.config.ts` declares no `images.remotePatterns`. A **remote** `src` is not silently skipped:
 * with no allow-listed host, `next/image` throws `Invalid src prop … hostname not configured under
 * images` *during render*, before any `onError` can fire — so the `<Image>` is gated on a
 * same-origin path (`startsWith('/')`), and every other source degrades to the tinted placeholder
 * rather than to the locale error boundary the render throw would trigger (the WR-03 fix).
 *
 * ── One fallback node, one code path ────────────────────────────────────────────────────────
 * The placeholder **is** the loading state **and** the error state: `onLoad` unmounts it and
 * `onError` returns to it, so the loading and error states are visually identical by design — no
 * `Skeleton`, no spinner, no second affordance. The label is a **text node**, never
 * `dangerouslySetInnerHTML` and never `innerHTML` (T-6-05).
 *
 * **No ratio.** `components.projectCard.body` sizes the area by `flex 2` and states no aspect
 * ratio, so `AspectRatio` is deliberately not used; below `lg` the slot takes `width: 100%` with a
 * `min-height` floor.
 */
export function ProjectImageSlot({
  imageUrl,
  tint,
  placeholderLabel,
  alt,
}: {
  imageUrl: string | null
  tint: string
  placeholderLabel: string
  alt: string
}) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  // A remote host is not allow-listed, and `next/image` throws for one *during render*, before any
  // `onError` can fire. So only a same-origin path may reach the `Image` at all; every other source
  // degrades to the tinted placeholder rather than to the locale error boundary. A protocol-relative
  // `//host` path is rejected too: `startsWith('/')` alone would accept it, and the loader would
  // resolve it cross-origin (WR-04).
  const isServable = !imageUrl || imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')
  const showPlaceholder = !isServable || failed || !loaded

  return (
    <div className="relative min-h-[var(--project-image-min-height)] w-full lg:h-full lg:min-h-0">
      {showPlaceholder ? (
        <div
          data-card-image
          data-card-image-inner
          aria-hidden="true"
          className="flex min-h-[var(--project-image-min-height)] w-full items-center justify-center rounded-[var(--radius-project-image)] lg:h-full lg:min-h-0"
          style={{ background: tint }}
        >
          <span className="text-mono-tiny">{placeholderLabel}</span>
        </div>
      ) : null}

      {imageUrl && !failed && isServable ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="rounded-[var(--radius-project-image)] object-cover"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  )
}
