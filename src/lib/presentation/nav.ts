/**
 * The nav items, as frontend content (D-05's nav clause).
 *
 * These live in the presentation layer rather than in `src/lib/mock/` because the backend's
 * endpoint surface serves no nav resource — nav is not part of the `GET /resume` aggregate and
 * therefore has no accessor. They are also not next-intl message keys: D-06 keeps *chrome* in
 * `messages/*.json`, while D-05 classifies a nav `label` as bilingual *content*, so the two must
 * not be conflated.
 *
 * ── Six items, one per anchored shell ─────────────────────────────────────────────────────────
 * The list used to carry four. The dock carried all six, so the expanded pill named four of the
 * six sections and the two it omitted — Sobre and Contato — were reachable only from the icon
 * state. The owner's correction: both states must offer the same destinations. The order is the
 * document order the dock already uses (`DOCK_SECTIONS`), and `id` is the same id as the shell's,
 * so `#<id>` is the anchor for every item except the hero (`#top`, the shell's own id).
 *
 * ── Why there is no per-item `width` any more ─────────────────────────────────────────────────
 * The spec measured four pill items at 92 / 88 / 108 / 138. Six labels at those widths add up to
 * more than the header has beside the wordmark, the CV affordance and the toggle, and the box
 * widths were only ever a layout hint for the sliding capsule. The capsule is positioned from the
 * active item's **live** rectangle (`navbar.tsx`), so the item takes its own label's width plus
 * `--nav-item-padding-x` and no measurement needs to be transcribed here. That also means a
 * longer translation can never clip its own label.
 */

import type { Localized } from '@/types/localized'

export type NavItem = {
  id: string
  label: Localized<string>
  href: string
}

/** The six anchored shells, in document order, with the dock's own ids. */
export const NAV_ITEMS = [
  { id: 'hero', label: { 'pt-BR': 'Início', en: 'Start' }, href: '#top' },
  { id: 'sobre', label: { 'pt-BR': 'Sobre', en: 'About' }, href: '#sobre' },
  { id: 'skills', label: { 'pt-BR': 'Skills', en: 'Skills' }, href: '#skills' },
  { id: 'projetos', label: { 'pt-BR': 'Projetos', en: 'Projects' }, href: '#projetos' },
  {
    id: 'experiencia',
    label: { 'pt-BR': 'Experiência', en: 'Experience' },
    href: '#experiencia',
  },
  { id: 'contato', label: { 'pt-BR': 'Contato', en: 'Contact' }, href: '#contato' },
] as const satisfies NavItem[]
