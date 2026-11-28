import { SITE_ORIGIN } from '@/lib/seo/metadata'

export const GA_ID = process.env.GA_ID ?? ''
// The site's own origin, as `robots.txt` and `sitemap.xml` emit it. It defaults to the SEO
// module's one origin constant rather than to localhost: a deploy that forgets the env var would
// otherwise publish `http://localhost:3000` URLs to crawlers. `NEXT_PUBLIC_BASE_URL` still
// overrides it for preview deploys.
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? SITE_ORIGIN

// D-15 — the data layer's two named constants. NEXT_PUBLIC_USE_MOCK arrives as a string, so the
// string-to-boolean parse is itself a named decision (docs/CONVENTIONS.md (c)): only the exact
// literal 'false' selects the live branch, so an unset or malformed value can never point the app
// at the network by accident.
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'

// The API base URL the live branch requests. BASE_URL above is this site's own origin — a
// different concern, deliberately left alone.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
