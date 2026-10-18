/**
 * The footer's section-local constants — the uncharged half of the Phase 6 token split (D-01, §3b).
 *
 * Runtime-import-free and directive-free, exactly like `tokens.ts` and `eases.ts`: it holds plain
 * numbers and strings only, so a Server Component and a CommonJS probe can both read it without
 * dragging a runtime in. `tsconfig.probe.json`'s `include` gains this file (C9), so a runtime import
 * here would break every probe.
 *
 * The footer declares no eyebrow separator: it has no eyebrow, so a copy here would be the drift the
 * one-declaration rule exists to prevent (D-12).
 */

/** Milliseconds in one second — declared locally rather than imported across sections (CONVENTIONS (c)). */
export const MS_PER_SECOND = 1000

/**
 * The back-to-top scroll: the hero anchor's landing and the engine call's arguments.
 *
 * `ease` is a **registry key** into `eases.ts`, never a raw ease string. The object carries no
 * landing correction, because `#top`'s correct landing is exactly zero and the pre-existing
 * `LENIS_CONFIG.anchors` interception already agrees with it — unlike the `#experiencia` CTA, whose
 * −56px correction is inert (RESEARCH M5; `WINDOWS.md` entry 16 belongs to Phase 7). Recorded here
 * so the silence that was Phase 4's gap is not repeated.
 */
export const BACK_TO_TOP = {
  target: 0,
  durationS: 1.6,
  ease: 'handoff',
} as const

/** The footer row's DOM-contract marker. */
export const FOOTER_ROW_ATTR = 'data-footer-row'

/** The back-to-top anchor's DOM-contract marker. */
export const BACK_TO_TOP_ATTR = 'data-back-to-top'
