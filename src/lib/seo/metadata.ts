/**
 * The site's SEO constants and the canonical/hreflang builders (D-15, SEO-01).
 *
 * ── Why this module is a plain constants module ─────────────────────────────────────────────
 * `src/lib/seo/` sits outside all three charged motion-layer paths
 * (`scripts/probe/phase-03-budget.ts` sums `src/lib/motion`, `src/components/motion` and
 * `src/providers/motion-provider.tsx`), so it is uncharged and free. It is directive-free and
 * runtime-import-free except for one re-export from the import-light `@/i18n/locales` (which itself
 * has zero imports) — which is why `tsconfig.probe.json`'s `include` gains it, so a probe can
 * `require` it in process.
 *
 * ── The origin is a named constant, not an env var ──────────────────────────────────────────
 * `SITE_ORIGIN` is the spec's own `meta.domain` with the scheme. A build-time origin has no reason
 * to vary per environment in this milestone, and an env var would be a larger change (`.env.example`
 * plus `@/config/environment`). Every canonical and every hreflang URL is built from this constant,
 * never from the request's `Host` header, so a spoofed host cannot inject an attacker-controlled
 * canonical (T-7-19).
 *
 * ── The two Satori literals are a declared MIRROR of the stylesheet ─────────────────────────
 * `OG_BACKGROUND` and `OG_FOREGROUND` mirror the `.dark` block's `--background` and `--primary`
 * literals. `phase-07-metadata.ts` reads both out of `src/globals.css` and asserts the two pairs are
 * **equal**, so the OG palette cannot drift from the site's (the `--ease-ui` mechanism). Satori does
 * support `oklch()` — it converts it — so the literals are usable as written.
 */

import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales'

/** The site origin — `meta.domain` with the scheme. Never the request's `Host` header. */
export const SITE_ORIGIN = 'https://matheusousa.dev'

/** The OG canvas — the platform's default, so the composition does not override it. */
export const OG_SIZE = { width: 1200, height: 630 } as const

/** The OG image's content type — the route's `contentType` export. */
export const OG_CONTENT_TYPE = 'image/png'

/** The subject's role — `meta.role` verbatim. The title, the OG image and the description all name it. */
export const SITE_ROLE = 'AI Full-Stack Engineer'

/** The subject's name — `meta.subject` verbatim. The OG composition's second fact, read statically. */
export const SITE_NAME = 'Matheus de Sousa'

/** The OG background — the `.dark` block's `--background` literal, asserted equal by the metadata probe. */
export const OG_BACKGROUND = 'oklch(0.147 0.004 49.25)'

/** The OG foreground — the `.dark` block's `--primary` literal, asserted equal by the metadata probe. */
export const OG_FOREGROUND = 'oklch(98.611% 0.03648 102.074)'

/**
 * The locale alternates — the order `meta.locales` names. Re-exported from `@/i18n/locales`, never
 * retyped, so the routing config is the one home.
 */
export { DEFAULT_LOCALE, LOCALES as LOCALE_ALTERNATES }

/** The locale-prefixed canonical URL, built from `SITE_ORIGIN` alone. */
export function canonicalUrl(locale: Locale): string {
  return `${SITE_ORIGIN}/${locale}`
}

/**
 * The `alternates.languages` map: one entry per locale plus `x-default`.
 *
 * `x-default` is built from `DEFAULT_LOCALE`, **never** from `LOCALES[0]` — the two would silently
 * diverge the moment either changed.
 */
export function alternateLanguages(): Record<string, string> {
  const languages: Record<string, string> = {}
  for (const locale of LOCALES) {
    languages[locale] = canonicalUrl(locale)
  }
  languages['x-default'] = canonicalUrl(DEFAULT_LOCALE)
  return languages
}
