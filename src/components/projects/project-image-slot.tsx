'use client'

import gsap from 'gsap'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import {
  IMAGE_UNMASK,
  IMAGE_UNMASK_INNER_ATTR,
  IMAGE_UNMASK_INNER_FROM,
  IMAGE_UNMASK_INNER_TO,
  IMAGE_UNMASK_TARGET_ATTR,
  IMAGE_UNMASK_WRAPPER_FROM,
  IMAGE_UNMASK_WRAPPER_TO,
} from '@/components/projects/projects-constants'
import { EASES } from '@/lib/motion/eases'

/**
 * The card's image slot — a client leaf that owns the placeholder/image swap (D-08, T-6-04).
 *
 * ── Why the placeholder is the shipped state ────────────────────────────────────────────────
 * Every `imageUrl` in `src/lib/mock/projects.ts` points at a screenshot shipped in
 * `public/projects/`, and `next.config.ts` declares no `images.remotePatterns`. A **remote** `src`
 * is not silently skipped: with no allow-listed host, `next/image` throws `Invalid src prop …
 * hostname not configured under images` *during render*, before any `onError` can fire — so the
 * `<Image>` is gated on a same-origin path (`startsWith('/')`), and every other source degrades to
 * the tinted placeholder rather than to the locale error boundary the render throw would trigger
 * (the WR-03 fix). The placeholder is therefore the **loading/error** state, not the normal state.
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
 *
 * ── Why the inner marker is PERSISTENT (conflict #24, RESEARCH Pitfall 10) ───────────────────
 * Before Phase 8 both `data-card-image` and `data-card-image-inner` sat on the **placeholder** div,
 * which unmounts the moment `onLoad` fires — so `image.unmask`'s `clip-path` and `image.hover`'s
 * `scale` would have lost their target as soon as the payload gained a real `imageUrl`. The two
 * markers now sit on the two nodes that survive **both** states: `data-card-image-inner` on the
 * outer wrapper (the `clip-path` and the hover `scale`) and `data-card-image-content` on the
 * always-mounted inner (the unmask's `scale 1.15 -> 1`). `data-card-image` keeps its shipped meaning
 * on the placeholder — the loading/error state — and the placeholder keeps its `aria-hidden="true"`
 * and its tint.
 *
 * **The Sobre portrait is deliberately not in scope** (UI-SPEC row 25): `image.unmask`'s scope is
 * the project image slot only.
 */

/**
 * The image unmask's two tweens, added to the projects section's **existing** timeline (row 5, C10).
 *
 * ── Why this is a function and not an effect ────────────────────────────────────────────────
 * `phase-06-projects.ts:370-377` locks the projects section's `ScrollTrigger.create(` count at
 * **exactly one**, so the unmask may not open a trigger of its own. `project-stack.tsx`'s `onEnter`
 * already builds the section's timeline, and the slot renders inside the server-built cards — so the
 * section's callback queries the slots and hands its own timeline in here. No trigger is created and
 * the section's count stays 1.
 *
 * ── The hoist-and-spread rule (D-04, T-08-18) ───────────────────────────────────────────────
 * The descriptor's own `clipFrom` / `clipTo` / `innerScaleFrom` / `innerScaleTo` keys are on neither
 * of `scripts/probe/phase-03-props.ts`'s lists, so they never reach a call: each vars object is
 * assembled **above** its `fromTo` from one of the four spread sources (`clipPath` and `scale` are
 * both allowlisted) and passed by name. No literal `clipPath` / `scale` / `duration` / `ease` key
 * appears inside a timeline-method argument list.
 *
 * ── Reduced motion ──────────────────────────────────────────────────────────────────────────
 * `project-stack.tsx`'s own `if (reducedMotion) return` guard runs before the trigger is created, so
 * under reduce this function is never reached and the server's `inset(0)` / `scale(1)` state stands.
 */
export function addImageUnmask(timeline: gsap.core.Timeline, root: HTMLElement): void {
  const wrapperVars = {
    ...IMAGE_UNMASK_WRAPPER_TO,
    duration: IMAGE_UNMASK.wrapperS,
    ease: EASES.entrance.gsap,
  }

  const innerVars = {
    ...IMAGE_UNMASK_INNER_TO,
    duration: IMAGE_UNMASK.innerS,
    ease: EASES.entrance.gsap,
  }

  for (const wrapper of root.querySelectorAll<HTMLElement>(`[${IMAGE_UNMASK_TARGET_ATTR}]`)) {
    timeline.fromTo(wrapper, IMAGE_UNMASK_WRAPPER_FROM, wrapperVars, '<')

    const inner = wrapper.querySelector<HTMLElement>(`[${IMAGE_UNMASK_INNER_ATTR}]`)
    if (inner === null) continue
    timeline.fromTo(inner, IMAGE_UNMASK_INNER_FROM, innerVars, '<')
  }
}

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
  const imageRef = useRef<HTMLImageElement | null>(null)

  // A cached image can finish loading before hydration attaches `onLoad`, leaving `loaded` false
  // and the placeholder stuck on top of a perfectly good screenshot. The ref check closes that gap
  // for the cached path; a fresh image still resolves through `onLoad` below.
  useEffect(() => {
    setLoaded(false)
    setFailed(false)

    const image = imageRef.current
    if (image?.complete && image.naturalWidth > 0) {
      setLoaded(true)
    }
  }, [imageUrl])

  // A remote host is not allow-listed, and `next/image` throws for one *during render*, before any
  // `onError` can fire. So only a same-origin path may reach the `Image` at all; every other source
  // degrades to the tinted placeholder rather than to the locale error boundary. A protocol-relative
  // `//host` path is rejected too: `startsWith('/')` alone would accept it, and the loader would
  // resolve it cross-origin (WR-04).
  const isServable = !imageUrl || imageUrl.startsWith('//') ? false : imageUrl.startsWith('/')
  const showPlaceholder = !isServable || failed || !loaded

  return (
    <div
      {...{ [IMAGE_UNMASK_TARGET_ATTR]: '' }}
      data-cursor="media"
      className="relative min-h-[var(--project-image-min-height)] w-full lg:aspect-[4/3] lg:h-auto lg:min-h-0 lg:w-full"
    >
      <div
        {...{ [IMAGE_UNMASK_INNER_ATTR]: '' }}
        className="relative h-full min-h-[var(--project-image-min-height)] w-full lg:aspect-[4/3] lg:h-auto lg:min-h-0 lg:w-full"
      >
        {showPlaceholder ? (
          <div
            data-card-image
            aria-hidden="true"
            className="flex min-h-[var(--project-image-min-height)] w-full items-center justify-center rounded-[var(--radius-project-image)] lg:aspect-[4/3] lg:h-auto lg:min-h-0 lg:w-full"
            style={{ background: tint }}
          >
            <span className="text-mono-tiny">{placeholderLabel}</span>
          </div>
        ) : null}

        {imageUrl && !failed && isServable ? (
          <Image
            ref={imageRef}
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
    </div>
  )
}
