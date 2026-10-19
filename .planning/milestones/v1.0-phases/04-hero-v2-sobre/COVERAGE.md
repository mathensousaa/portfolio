# Phase 4 — API Coverage Declaration

No external API integration: this phase touches no external API, SDK or third-party service. It composes the three layers already in the tree — the Phase 2 typed data layer read through the `cache()`-wrapped server-only `getResume()` accessor, the Phase 3 motion layer's single `gsap.ticker` loop and 5-name ease registry, and the Phase 1 token/type/shell surface — plus `next/image`, `next-intl`, `lucide-react` and `@radix-ui/react-aspect-ratio`, all of which are already installed dependencies reached through local imports.

The only network-adjacent surface the phase adds is the portrait slot's `next/image` element, and it is deliberately inert: `public/` ships no portrait asset and `next.config.ts` declares no `images.remotePatterns`, so the documented dashed placeholder is the shipped state and no remote fetch is possible (ABOUT-02). No capability rows are fabricated: there is no endpoint, no credential, no rate limit, no webhook and no response schema to enumerate.

The `NEXT_PUBLIC_USE_MOCK` seam that would point the data layer at a live backend is Phase 2's and is not flipped here; `LIVE-01` remains a v2 requirement outside this milestone.
