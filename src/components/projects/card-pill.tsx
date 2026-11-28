import { badgeVariants } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

/**
 * One tech pill — a directive-free leaf.
 *
 * **The primitive is composed, not forked.** The pill composes the **exported**
 * `badgeVariants({ variant: 'outline' })` through `cn` plus its own radius, padding and type role;
 * `src/components/ui/badge.tsx` stays byte-untouched (CONVENTIONS (a)).
 *
 * **The pill is not interactive.** No filter exists on a card, so the pill is a `<span>` — never a
 * `<button>`, never an `onClick`, never a `tabIndex` — and no 44px floor applies to it (A10). This
 * is the one deliberate divergence from `category-pills.tsx`, whose pills *are* buttons.
 *
 * `variant="tertiary"` is used nowhere in this file: the pill's border follows the text token
 * through `[border-color:currentColor]`.
 *
 * ── `text-current` is what makes the pill surface-agnostic ────────────────────────────────────
 * `badgeVariants({ variant: 'outline' })` carries the dark theme's `text-foreground` — near-white,
 * which is invisible on the cream card surfaces (variants 0 and 3) and wrong on the green one. The
 * pill therefore defers to the card body's own text token by re-declaring the colour as
 * `currentColor`, so one pill reads correctly on every variant and neither the card nor the
 * experience row has to fork it.
 */
export function CardPill({ label }: { label: string }) {
  return (
    <span
      data-card-pill
      className={cn(
        badgeVariants({ variant: 'outline' }),
        'rounded-[var(--radius-pill)] [border-color:currentColor] p-[var(--pill-padding-y)_var(--pill-padding-x)] text-eyebrow text-current',
      )}
    >
      {label}
    </span>
  )
}
