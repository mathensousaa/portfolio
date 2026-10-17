/**
 * The five-name ease library — the only ease source in the repo (D-05).
 *
 * Exactly the spec's five names, as a single `as const` registry, so the closed
 * union is greppable rather than conventional. Zero imports (not even a type-only
 * import): GSAP resolves every value below through `gsap.parseEase`, so nothing is
 * registered and nothing needs to be. The spec's `$comment` key is deliberately not
 * carried into the runtime object — it would be a sixth key.
 *
 * Only `entrance` and `ui` carry a `css` member, because the spec gives a CSS form
 * for exactly those two; inventing a bezier for the other three would be coining a
 * spec value (D-07).
 */
export const EASES = {
  entrance: { gsap: 'expo.out', css: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  ui: { gsap: 'power3.out', css: 'cubic-bezier(0.33, 1, 0.68, 1)' },
  handoff: { gsap: 'power2.inOut' },
  magnetic: { gsap: 'power3.out' },
  soft: { gsap: 'power1.out' },
} as const

/** The closed union of ease names: 'entrance' | 'ui' | 'handoff' | 'magnetic' | 'soft'. */
export type EaseName = keyof typeof EASES

/** One ease entry — a GSAP ease string, with a paired CSS form only where the spec gives one. */
export type Ease = (typeof EASES)[EaseName]
