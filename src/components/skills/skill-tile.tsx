import { cva, type VariantProps } from 'class-variance-authority'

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

export function SkillTile({ tile, fill }: SkillTileProps) {
  const { skill, presentation } = tile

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
      {/*
        The logo slot is **conditionally rendered** and, at this boundary, deliberately absent:
        the 22 monochrome Simple Icons paths arrive in plan 05-02. Until then every tile renders
        its label, and the five `icon: null` tiles (`AWS`, `RAG`, `Agents`, `CI/CD`, `LLMs`) render
        the concept label instead — never an empty 40px box and never a fallback glyph (UI-SPEC
        conflict #4, `04-UI-SPEC.md:558`).
      */}
      {skill.icon ? (
        <span className="text-mono-tiny opacity-[var(--tile-label-opacity)]">{skill.name}</span>
      ) : (
        <span className="text-eyebrow">{skill.name}</span>
      )}
    </div>
  )
}
