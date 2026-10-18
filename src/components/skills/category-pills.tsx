'use client'

import { useTranslations } from 'next-intl'

import { PILL_GROUP_LABEL_ID } from '@/components/skills/skills-constants'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

/**
 * One category pill's descriptor — the numeric contract id, the payload's own localized label and
 * the `aria-controls` target.
 *
 * The Server Component builds every entry once (it is the only place the group-id format is
 * written) and passes the array down, so the pill's `aria-controls` and the hidden list's group id
 * cannot drift (D-15, SKILLS-07).
 */
export type CategoryPill = {
  id: number
  label: string
  controlsId: string
}

export type CategoryPillsProps = {
  categories: readonly CategoryPill[]
  activeCategoryId: number | null
  onSelect: (categoryId: number | null) => void
}

/**
 * The six category pills — a controlled client leaf (`'use client'` is the first directive, never
 * inherited from a parent).
 *
 * **The primitive is composed, not forked.** Each pill is the **exported** `Badge` primitive with
 * `asChild`, so Radix's `Slot` merges the badge base onto a real `button` element and
 * `src/components/ui/badge.tsx` stays byte-untouched (CONVENTIONS (a); UI-SPEC §Design System).
 * The base already carries the focus ring (`focus-visible:border-ring focus-visible:ring-ring/50`
 * → `--ring`), so `--tertiary` is never a focus indicator (UI-SPEC A8).
 *
 * **The labels are data, not chrome.** `category.label` is the payload's own bilingual
 * `SkillCategory.label`, resolved server-side — no `messages` key names a category (UI-SPEC
 * §Copywriting Contract). The row's own accessible name *is* chrome, so it comes from `messages`.
 *
 * **The pressed state is a toggle and is instant.** Pressing the active pill passes `null`, so a
 * second press clears the highlight and every tile returns to `opacity: 1` — the control is never a
 * trap (D-15). There is no transition, so no axis needs a reduced-motion branch.
 *
 * **Tap-to-highlight below 768px is delivered here, not by per-tile handlers.** The pill is
 * `min-height: var(--touch-target)` (44px); a per-tile tap target would breach the 44px floor at
 * every width below the 768px boundary (UI-SPEC conflict #8, A6).
 */
export function CategoryPills({ categories, activeCategoryId, onSelect }: CategoryPillsProps) {
  const t = useTranslations('skills')

  return (
    <div
      role="group"
      aria-labelledby={PILL_GROUP_LABEL_ID}
      className="flex flex-wrap gap-[var(--pill-row-gap)]"
    >
      <span id={PILL_GROUP_LABEL_ID} className="sr-only">
        {t('categoriesLabel')}
      </span>
      {categories.map((category) => {
        const isActive = activeCategoryId === category.id

        return (
          <Badge asChild key={category.id} variant="outline">
            <button
              type="button"
              aria-pressed={isActive}
              aria-controls={category.controlsId}
              onClick={() => onSelect(isActive ? null : category.id)}
              className={cn(
                'min-h-[var(--touch-target)] rounded-[var(--radius-pill)] px-[var(--pill-padding-x)] py-[var(--pill-padding-y)] text-eyebrow',
                // The spec's `1px solid currentColor` (the width comes from the badge base's
                // `border`): the border follows the text token, so the pressed pill's border
                // follows it to ink.
                '[border-color:currentColor]',
                isActive ? 'bg-primary text-primary-foreground' : 'bg-transparent',
              )}
            >
              {category.label}
            </button>
          </Badge>
        )
      })}
    </div>
  )
}
