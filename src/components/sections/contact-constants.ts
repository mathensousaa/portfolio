/**
 * The Contato section's section-local constants — the uncharged half of the Phase 6 token split
 * (D-01, §3b).
 *
 * A value that exactly one section reads is a section-local named constant, even when a stylesheet
 * rule or a probe reads it too; `src/lib/motion/tokens.ts` holds only values shared across sections
 * or phases, and it gains nothing here. The budget probe sums exactly three motion-layer paths, so
 * `src/components/sections/` sits outside the charged set.
 *
 * Runtime-import-free and directive-free, exactly like `tokens.ts` and `eases.ts`: it holds plain
 * numbers and strings only, so a Server Component and a CommonJS probe can both read it without
 * dragging a runtime in. `tsconfig.probe.json`'s `include` gains this file (C9), so a runtime
 * import here would break every probe.
 *
 * The eyebrow separator is deliberately **not** declared here: it belongs to the section file, once,
 * and a copy in this module would be the drift the one-declaration rule exists to prevent (D-12).
 */

/** Milliseconds in one second — declared locally rather than imported across sections (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/** The shipped actions row's length: the two visible socials plus the CV button (D-07). */
export const CONTACT_ACTION_COUNT = 3

/**
 * The ordered action descriptors, matching `sections[5].content.actions`'s own order — the social
 * half first, the CV action last.
 *
 * `source` selects the data path (`visibleSocialLinks(...)` for the outline anchors, the existing
 * `useCvDownload()` hook for the solid button) and `variant` the shape, so the row is described once
 * rather than hard-coded per action. No destination is described here: the two anchors' `href` and
 * labels come from the payload, never from the spec's bare literals (D-07).
 */
export const CONTACT_ACTIONS = [
  { source: 'social', variant: 'outline' },
  { source: 'social', variant: 'outline' },
  { source: 'cv', variant: 'solid' },
] as const

/**
 * The email underline's hover geometry — the TypeScript twin of the stylesheet's §3a variables.
 *
 * The stylesheet is the hover's home; this object is the declared pair the probe compares against
 * it (`phase-06-contact.ts` clause 9), so the two cannot drift. `underlineFromPx` mirrors the
 * resting width the `text-email-link` role declares, `underlineToPx` mirrors
 * `--email-underline-hover-width`, `durationMs` mirrors `--email-hover-duration` and `reducedMs`
 * mirrors `--micro-hover-duration-reduced` — each is asserted equal to its stylesheet home, so
 * none of the four is a second, unguarded home (WR-05).
 */
export const EMAIL_HOVER = {
  underlineFromPx: 3,
  underlineToPx: 5,
  durationMs: 150,
  reducedMs: 120,
} as const

/** The email link's DOM-contract marker — the stylesheet's hover selector reads it. */
export const CONTACT_EMAIL_ATTR = 'data-email-link'

/** The actions row's DOM-contract marker. */
export const CONTACT_ACTIONS_ATTR = 'data-actions-row'
