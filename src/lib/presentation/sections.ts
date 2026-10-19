/**
 * The two non-nav shells' section names — their own data-layer home (D-07, D-13).
 *
 * Why this module exists. The dock label's section name is *content*, not chrome, so it resolves
 * through `resolveLocalized` rather than through `messages/*`. D-07 sources that name from
 * `NAV_ITEMS[i].label` — but the spec's `sections[]` rows carry no label field, and two of the six
 * tracked shells have **no** `NAV_ITEMS` entry at all (the nav carries four items and the dock
 * tracks six sections). `resolveLocalized` deliberately has no fallback, so an absent entry would
 * render `undefined` rather than quietly serving English.
 *
 * The two names below are therefore authored here as **content**, in the data layer, pt-BR first,
 * matching the About and Contact sections' own eyebrow vocabulary rather than inventing copy. Every
 * shell then has exactly one label home: `NAV_ITEMS` for the four nav-backed shells, this map for
 * the two that the nav does not carry.
 *
 * Directive-free and runtime-import-free: the only import is a type, so a CommonJS probe can
 * require it in process.
 */

import type { Localized } from '@/types/localized'

/** The two tracked shells with no nav item, keyed by the spec's own section ids. */
export const SECTION_LABELS: Record<string, Localized<string>> = {
  sobre: { 'pt-BR': 'Sobre', en: 'About' },
  contato: { 'pt-BR': 'Contato', en: 'Contact' },
}
