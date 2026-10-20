/**
 * The dock's section-local constants — the uncharged half of the Phase 7 token split (D-03).
 *
 * The same discipline as `header-constants.ts`: every value a class, an `IntersectionObserver`
 * option or a JS computation in the dock reads lands here, in a directive-free,
 * runtime-import-free module. It has **no import at all** since Phase 4: the theme map that used
 * `cva` is gone with the solid surface (D-01), because the three surface rules now live where the
 * `data-dock-theme` attribute lives — `src/globals.css`.
 *
 * Phase 4 moved the dock's surface, its capsule, its tooltip and its theme swap out of this file
 * and into the stylesheet (D-01, D-08). What remains is the *data* the component and the probes
 * read: the six tracked shells with their glyph names, the detector's contract and the one
 * background alphabet.
 */

/**
 * The six glyph names, verbatim from the spec's `docked.pillContents[0].anchors[].glyph` (D-04).
 *
 * The names stay **strings** here so this module keeps no runtime import: `dock.tsx` owns the
 * closed record that maps each name to its Lucide component, and the closed union below is what
 * makes an absent key a type error rather than a blank icon (D-08).
 */
export type DockGlyph = 'house' | 'user-round' | 'layers' | 'folder-open' | 'briefcase' | 'mail'

/**
 * One tracked shell, as the dock needs it: its id, its anchor, its spec index, its nav item and the
 * glyph that names it.
 *
 * `navId` names the `NAV_ITEMS` entry whose bilingual label the anchor and the tooltip read; the two
 * shells with no nav item carry `null` and resolve their name from `SECTION_LABELS` instead
 * (D-07/D-13). `index` is the spec's `sections[]` document number, still pinned by
 * `scripts/probe/phase-07-dock.ts` to the spec's own row.
 */
export type DockSection = {
  id: string
  anchor: string
  index: string | null
  navId: string | null
  glyph: DockGlyph
}

/**
 * The six anchored shells, in document order, taken from the spec's `sections[]` rows verbatim.
 *
 * Six and not seven: the last shell carries no anchor, so the shell primitive emits no `id` for it
 * and there is nothing to observe. `hero` is the single `index: null` entry, and that null is a real
 * reachable state — the dock appears at 80px of scroll while the hero is still the active section.
 *
 * The glyph column is document order as well, which is what makes the rendered anchors' order the
 * spec's order without a second list to drift from (D-04).
 */
export const DOCK_SECTIONS: readonly DockSection[] = [
  { id: 'hero', anchor: '#top', index: null, navId: 'home', glyph: 'house' },
  { id: 'sobre', anchor: '#sobre', index: '01', navId: null, glyph: 'user-round' },
  { id: 'skills', anchor: '#skills', index: '02', navId: 'skills', glyph: 'layers' },
  { id: 'projetos', anchor: '#projetos', index: '03', navId: 'projects', glyph: 'folder-open' },
  {
    id: 'experiencia',
    anchor: '#experiencia',
    index: '04',
    navId: 'experience',
    glyph: 'briefcase',
  },
  { id: 'contato', anchor: '#contato', index: '05', navId: null, glyph: 'mail' },
]

/** The active section's `data-bg` attribute name — the theme lookup's key, verbatim (D-08). */
export const DOCK_THEME_INPUT = 'data-bg'

/** The header root's `data-dock-theme` attribute name — the theme lookup's write target, verbatim. */
export const DOCK_THEME_OUTPUT = 'data-dock-theme'

/** The theme swap's duration in seconds, verbatim from the spec's `dock.theme.swap.timing`. */
export const DOCK_THEME_DURATION_S = 0.3

/**
 * The theme swap's ease — a **registry key** into `eases.ts`, never a raw ease string (D-05).
 *
 * Phase 7 named `soft` here because the swap was a GSAP tween. Phase 4 makes the swap a CSS
 * transition (D-01), and `soft` carries **no `css` member**, so the swap reads the registry's
 * `ui` entry — the one CSS-bearing bezier the spec already gives. The CSS twin is
 * `--dock-theme-ease`, and the two strings must stay equal (the `--dock-morph-ease` mechanism);
 * coining a bezier for `soft` is forbidden (D-07).
 */
export const DOCK_THEME_EASE = 'ui'

/** The active-section detector's `rootMargin`, verbatim from `activeSection.detector`. */
export const ACTIVE_SECTION_ROOT_MARGIN = '-45% 0px -45%'

/**
 * The detector's two write targets, verbatim from `activeSection.writes` — the custom property is
 * gone with the progress bar it fed (D-04).
 */
export const ACTIVE_SECTION_WRITES = {
  active: 'data-active',
  bg: 'data-bg',
} as const

/** The closed background alphabet the detector narrows a section's `data-bg` through. */
export const SECTION_BG_VALUES = ['dark', 'green', 'cream'] as const
