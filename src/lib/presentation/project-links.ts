/**
 * The project card's URL scheme guard — a pure, directive-free presentation-boundary helper
 * (T-6-01).
 *
 * ── Why this exists as its own helper ───────────────────────────────────────────────────────
 * `SideProject.url` is read directly by the card and is **not** a `SocialLink`, so
 * `visibleSocialLinks` does not apply to it: that helper filters a `SocialLink[]` and never sees a
 * card's own `url`. This module is therefore the sibling of `social-links.ts:19-24`'s scheme guard,
 * in the same presentation-boundary home, and it is the phase's one genuinely new input-validation
 * decision.
 *
 * A stored `javascript:` or `data:` URL is a real vector the moment the live backend is switched on
 * (`NEXT_PUBLIC_USE_MOCK=false`), so `servableProjectUrl` returns the URL only when it is non-null,
 * does **not** start with `//` (a protocol-relative URL, which a browser resolves cross-origin —
 * the exact thing the same-origin half of this guard exists to prevent), and starts with `https:`
 * or `/` (a same-origin path) — and `null` otherwise. `card-arrow.tsx` renders a link only when the
 * guarded result is non-null, so an unservable scheme degrades to the non-link ring rather than
 * ever reaching an `href` (T-6-01, WR-04).
 *
 * Pure and directive-free: no IO, no React, no DOM. It never throws.
 */
export function servableProjectUrl(url: string | null): string | null {
  if (url === null) return null
  if (url.startsWith('//')) return null
  if (url.startsWith('https:') || url.startsWith('/')) return url
  return null
}
