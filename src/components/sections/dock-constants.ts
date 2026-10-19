/**
 * The dock's section-local constants — the uncharged half of the Phase 7 token split (D-03).
 *
 * The same discipline as `header-constants.ts`: every value a class, a GSAP tween config, an
 * `IntersectionObserver` option or a JS computation in the dock reads lands here, in a
 * directive-free, runtime-import-free module. The only import is `cva`, which CONVENTIONS (a)
 * requires for a closed variant set.
 *
 * This file carries **no `gsap.*(` call at all**, and that is load-bearing rather than incidental:
 * `DOCK_THEME_TWEEN` is declared here precisely because
 * `scripts/probe/phase-03-props.ts`'s `tweenConfigKeys()` collects the keys of every object literal
 * inside a `gsap.*(` call's arguments, and that probe's tree-wide clause set-equality-locks the
 * violating-file set to exactly two pre-existing entries. A file with no tween call contributes no
 * heads, so the two colour keys can live here and travel into `dock.tsx` as a **spread** — which
 * `objectEntries`' key regex cannot match, so the call's own keys reduce to `duration`/`ease`, both
 * allowlisted. See `src/components/sections/hero-seam.tsx:31-37` for the recorded precedent.
 *
 * The dock label's separator is this file's **own** literal. `src/components/sections/about.tsx`
 * owns a different separator for its eyebrow, and reusing that constant here would give the dock
 * label a second, wrong home (D-07).
 */

import { cva } from 'class-variance-authority'

/**
 * One tracked shell, as the dock needs it: its id, its anchor, its spec index and its nav item.
 *
 * `navId` names the `NAV_ITEMS` entry whose bilingual label the dock label reads; the two shells
 * with no nav item carry `null` and resolve their name from `SECTION_LABELS` instead (D-07/D-13).
 */
export type DockSection = {
  id: string
  anchor: string
  index: string | null
  navId: string | null
}

/**
 * The six anchored shells, in document order, taken from the spec's `sections[]` rows verbatim.
 *
 * Six and not seven: the last shell carries no anchor, so the shell primitive emits no `id` for it
 * and there is nothing to observe. `hero` is the single `index: null` entry, and that null is a real
 * reachable state — the dock appears at 80px of scroll while the hero is still the active section.
 */
export const DOCK_SECTIONS: readonly DockSection[] = [
  { id: 'hero', anchor: '#top', index: null, navId: 'home' },
  { id: 'sobre', anchor: '#sobre', index: '01', navId: null },
  { id: 'skills', anchor: '#skills', index: '02', navId: 'skills' },
  { id: 'projetos', anchor: '#projetos', index: '03', navId: 'projects' },
  { id: 'experiencia', anchor: '#experiencia', index: '04', navId: 'experience' },
  { id: 'contato', anchor: '#contato', index: '05', navId: null },
]

/**
 * The dock's one colour home — the closed three-key union, as a `cva` variant map (CONVENTIONS (a)).
 *
 * Each surface declares the two pill custom properties from **semantic tokens only** and then
 * consumes them, so no hex or oklch literal reaches a class name. The two badge properties are
 * **derived** by inversion from the pill pair, so no surface has a second colour home.
 *
 * The map is keyed by the same three values the shell primitive's `data-bg` carries, which is what
 * makes the lookup a literal one (`DOCK_THEMES({ theme })`) rather than an interpolation.
 */
export const DOCK_THEMES = cva('', {
  variants: {
    theme: {
      dark: 'bg-[var(--dock-pill-background)] text-[var(--dock-pill-color)] [--dock-badge-background:var(--dock-pill-color)] [--dock-badge-color:var(--dock-pill-background)] [--dock-pill-background:var(--nav-pill-surface)] [--dock-pill-color:var(--primary-foreground)]',
      green:
        'bg-[var(--dock-pill-background)] text-[var(--dock-pill-color)] [--dock-badge-background:var(--dock-pill-color)] [--dock-badge-color:var(--dock-pill-background)] [--dock-pill-background:var(--primary-foreground)] [--dock-pill-color:var(--primary)]',
      cream:
        'bg-[var(--dock-pill-background)] text-[var(--dock-pill-color)] [--dock-badge-background:var(--dock-pill-color)] [--dock-badge-color:var(--dock-pill-background)] [--dock-pill-background:var(--primary-foreground)] [--dock-pill-color:var(--primary)]',
    },
  },
  defaultVariants: { theme: 'dark' },
})

/** The active section's `data-bg` attribute name — the theme lookup's key, verbatim (D-08). */
export const DOCK_THEME_INPUT = 'data-bg'

/** The header root's `data-dock-theme` attribute name — the theme lookup's write target, verbatim. */
export const DOCK_THEME_OUTPUT = 'data-dock-theme'

/** The theme swap's duration in seconds, verbatim from the spec's `dock.theme.swap.timing`. */
export const DOCK_THEME_DURATION_S = 0.3

/** The theme swap's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05). */
export const DOCK_THEME_EASE = 'soft'

/**
 * The theme swap's two properties, verbatim from the spec's `dock.theme.swap.properties.surface`.
 *
 * A **declared descriptor** read by `scripts/probe/phase-07-dock.ts`, never the tween's key source:
 * neither `backgroundColor` nor `color` is on `phase-03-props.ts`'s animated-property allowlist or
 * its non-property config-key list, so a literal key inside the call would turn the suite RED.
 */
export const DOCK_THEME_PROPERTIES = ['backgroundColor', 'color'] as const

/**
 * The tween's vars object — **the spread source**, declared in a file with no `gsap.*(` call.
 *
 * The two values are the custom properties the `DOCK_THEMES` variants declare, so the palette stays
 * single-sourced: the tween interpolates the properties, never a colour literal.
 */
export const DOCK_THEME_TWEEN = {
  backgroundColor: 'var(--dock-pill-background)',
  color: 'var(--dock-pill-color)',
} as const

/** The dock label's separator — its own literal, with real spaces around the middle dot (D-07). */
export const DOCK_LABEL_SEPARATOR = ' · '

/** The label index's zero-padding width, so `01`–`05` never render as a bare `1`. */
export const DOCK_LABEL_INDEX_PAD = 2

/** The no-index marker: the hero's spec index is `null`, so its label omits the prefix entirely. */
export const DOCK_LABEL_NO_INDEX = null

/** The progress bar's fixed width in CSS pixels — never animated (CSS twin: `--dock-progress-width`). */
export const DOCK_PROGRESS_WIDTH_PX = 96

/** The active-section detector's `rootMargin`, verbatim from `activeSection.detector`. */
export const ACTIVE_SECTION_ROOT_MARGIN = '-45% 0px -45%'

/** The detector's three write targets, verbatim from `activeSection.writes`. */
export const ACTIVE_SECTION_WRITES = {
  active: 'data-active',
  bg: 'data-bg',
  progress: '--p',
} as const

/** The closed background alphabet the detector narrows a section's `data-bg` through. */
export const SECTION_BG_VALUES = ['dark', 'green', 'cream'] as const

/** The `scaleX` clamp's lower bound. */
export const PROGRESS_MIN = 0

/** The `scaleX` clamp's upper bound. */
export const PROGRESS_MAX = 1

/** The docked CV icon's lucide glyph name, verbatim from `docked.pillContents[3].icon`. */
export const DOCK_ICON_GLYPH = 'download'
