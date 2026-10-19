import { cva, type VariantProps } from 'class-variance-authority'

import { tileIconPath } from '@/components/skills/tile-icons'
import { TILE_LABEL_ATTR } from '@/components/skills/skills-constants'
import { TILE_SIZE, type TileViewModel } from '@/lib/presentation/tiles'
import { cn } from '@/lib/utils'

/**
 * One skill tile — a directive-free `cva` leaf (CONVENTIONS (a)).
 *
 * It carries no hooks, so it needs no `'use client'`: `gravity-box.tsx` is the phase's one client
 * leaf, and the tile renders identically on the server (the static pile) and in the browser.
 *
 * **The fill is a closed `cva` variant set** — exactly the three `TILE_FILLS` keys the spec's
 * `components.tile.fills` declares (`cream` 14 / `ink` 8 / `deep` 5), each resolving to the §3c
 * semantic tokens. No hex and no oklch literal appears here (CONVENTIONS (b)).
 *
 * **The tile is never focusable.** It is a `<div>` with no `tabindex` — never a `<button>`, never
 * an `<a>` — and its root carries `aria-hidden="true"`. That is the structural guarantee that
 * `aria-hidden` can never sit on a focusable element (UI-SPEC A1, D-15): the decorative pile is
 * removed from the accessibility tree, and the section's visually-hidden list carries the content.
 */
const skillTileVariants = cva(
  'flex flex-col items-center justify-center gap-[var(--tile-gap)] rounded-[var(--radius-tile)] p-[var(--tile-padding)] shadow-[var(--shadow-tile)]',
  {
    variants: {
      fill: {
        cream: 'bg-primary text-primary-foreground',
        ink: 'bg-primary-foreground text-primary',
        deep: 'bg-green-deep text-primary',
      },
    },
    defaultVariants: { fill: 'cream' },
  },
)

export type SkillTileProps = VariantProps<typeof skillTileVariants> & {
  tile: TileViewModel
}

/**
 * The label's DOM-contract attribute, as a JSX spread.
 *
 * The attribute **name** is the constant the stylesheet's `[data-tile-label]` rule and the leaf
 * cannot drift on, so `TILE_LABEL_ATTR` is the one home rather than a retyped literal.
 */
const LABEL_ATTR = { [TILE_LABEL_ATTR]: '' }

export function SkillTile({ tile, fill }: SkillTileProps) {
  const { skill, presentation } = tile
  // The logo is a **closed-set lookup**, resolved once: `tileIconPath` returns `null` for a `null`
  // icon and for any slug without an own entry, so the five `icon: null` tiles (`AWS`, `RAG`,
  // `Agents`, `CI/CD`, `LLMs`) render label-only — never an empty 40px box and never a fallback
  // glyph (UI-SPEC conflict #4, `04-UI-SPEC.md:558`; SKILLS-02).
  const logoPath = tileIconPath(skill.icon)

  return (
    <div
      aria-hidden="true"
      data-slot="skill-tile"
      data-tile-key={tile.key}
      data-category={skill.categoryId}
      className={cn(skillTileVariants({ fill: fill ?? presentation.fill }))}
      // The 96px square is the spec's `data.skillTiles.tileSize`, written inline from its single
      // home rather than as a literal inside a class string.
      style={{ width: TILE_SIZE, height: TILE_SIZE }}
    >
      {logoPath === null ? null : (
        // Monochrome by construction: `fill: currentColor` is the only colour the logo carries, so
        // it inherits its tile's own token and no brand colour ever enters the tree (criterion 8;
        // `currentColor` bars `--tertiary` too).
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          className="size-[var(--tile-logo-size)]"
          fill="currentColor"
        >
          <path d={logoPath} />
        </svg>
      )}
      {skill.icon === null ? (
        // The concept label — the five tiles the spec leaves without a slug (conflict #4). It carries
        // `TILE_LABEL_ATTR` too, so the stylesheet's hover rule addresses every label branch.
        <span {...LABEL_ATTR} className="text-eyebrow">
          {skill.name}
        </span>
      ) : (
        // The resting `--tile-label-opacity` stays the shipped value: row 10's hover target
        // (`TILE_HOVER_LABEL_OPACITY`) is the only new number, so each value has one home.
        <span {...LABEL_ATTR} className="text-mono-tiny opacity-[var(--tile-label-opacity)]">
          {skill.name}
        </span>
      )}
    </div>
  )
}
