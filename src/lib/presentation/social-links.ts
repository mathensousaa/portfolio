import type { SocialLink } from '@/types/entities'

/**
 * The hero's socials, filtered and ordered for rendering (D-02).
 *
 * It lives in the presentation layer rather than in `src/lib/mock/` because the backend's endpoint
 * surface serves no `socialLinks` accessor — `src/lib/api/accessors.ts` projects only profile /
 * experiences / skills / projects, and that frozen five-accessor surface is a Phase 2 contract. A
 * consumer therefore reads the rows out of the aggregate payload (`ResumeResponse.socialLinks`) and
 * filters them here.
 *
 * Pure and directive-free: no IO, no React, no DOM. Returns a fresh array in `displayOrder` order
 * and never mutates the input array or any object inside it. An empty result is a valid outcome —
 * the UI-SPEC renders no row at all when nothing survives — so this never throws.
 *
 * The scheme guard is an input-validation boundary: a stored `javascript:` or `data:` row must never
 * reach an `href`, which is a real vector the moment the live backend is switched on (T-4-01).
 */
export function visibleSocialLinks(links: SocialLink[]): SocialLink[] {
  return links
    .filter((link) => link.isVisible)
    .filter((link) => link.url.startsWith('https:') || link.url.startsWith('mailto:'))
    .sort((a, b) => a.displayOrder - b.displayOrder)
}
