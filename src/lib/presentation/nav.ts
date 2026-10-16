/**
 * The nav items, as frontend content (D-05's nav clause).
 *
 * These live in the presentation layer rather than in `src/lib/mock/` because the backend's
 * endpoint surface serves no nav resource — nav is not part of the `GET /resume` aggregate and
 * therefore has no accessor. They are also not next-intl message keys: D-06 keeps *chrome* in
 * `messages/*.json`, while D-05 classifies a nav `label` as bilingual *content*, so the two must
 * not be conflated.
 *
 * `width` is the spec's per-item pill measurement, consumed by Phase 7's sliding indicator. It is
 * layout, not API data, and because nav is outside `ResumeResponse` it is not the success
 * criterion 6 leak — no `fill`, `x`, `y` or `rotation` reaches a contract type.
 */

import type { Localized } from '@/types/localized'

export type NavItem = {
  id: string
  label: Localized<string>
  href: string
  width: number
}

/** The spec's `data.nav` entries verbatim, in the spec's order. */
export const NAV_ITEMS = [
  { id: 'home', label: { 'pt-BR': 'Início', en: 'Home' }, href: '#top', width: 92 },
  { id: 'skills', label: { 'pt-BR': 'Skills', en: 'Skills' }, href: '#skills', width: 88 },
  { id: 'projects', label: { 'pt-BR': 'Projetos', en: 'Projects' }, href: '#projetos', width: 108 },
  {
    id: 'experience',
    label: { 'pt-BR': 'Experiência', en: 'Experience' },
    href: '#experiencia',
    width: 138,
  },
] as const satisfies NavItem[]
