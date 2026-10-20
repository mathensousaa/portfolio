import { cva } from 'class-variance-authority'

import { CardArrow } from '@/components/projects/card-arrow'
import { CardPill } from '@/components/projects/card-pill'
import { ProjectImageSlot } from '@/components/projects/project-image-slot'
import {
  PROJECT_CARD_HEIGHT_CLASS,
  PROJECT_CARD_RESET_CLASS,
  PROJECT_CARD_SHADOW_CLASS,
  PROJECT_CARD_STICKY_CLASS,
  PROJECT_CARD_TOP_CLASS,
  PROJECT_CARD_VARIANTS,
  PROJECT_CARD_Z_CLASS,
  PROJECT_NUMBER_PAD,
  PROJECT_NUMBER_STRIDE,
} from '@/components/projects/projects-constants'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { SideProject } from '@/types/entities'

/**
 * One project card — a directive-free `cva` leaf (CONVENTIONS (a)).
 *
 * It carries no hooks, so it needs no `'use client'`: `project-stack.tsx` is the section's client
 * leaf, and the card renders identically on the server and in the browser.
 *
 * **The primitive is composed, not forked.** The card is the `Card` primitive from
 * `@/components/ui/card`, and its own radius, padding, gap, border, height and shadow all win over
 * the base through `cn`'s last-merge (CONVENTIONS (a)); `src/components/ui/` stays byte-untouched.
 *
 * **The fill is a closed `cva` variant set** over the spec's four card variants, each resolving to
 * the `PROJECT_CARD_VARIANTS` semantic tokens. No hex and no oklch literal appears here
 * (CONVENTIONS (b)).
 *
 * The arrow, the tech pill and the image slot are the plan's three leaves: the arrow's element type
 * is chosen by a servable `url`, the pill is a non-interactive `<span>`, and the image slot's tinted
 * placeholder is the shipped state.
 */

/** The closed 4-key card variant — the spec's `components.projectCard.variants` index. */
export type ProjectCardVariant = 0 | 1 | 2 | 3

const cardVariants = cva(
  `relative flex flex-col gap-[var(--project-card-gap)] rounded-[var(--radius-project-card)] border-0 p-[var(--project-card-padding-y)_var(--project-card-padding-x)] shadow-none ${PROJECT_CARD_HEIGHT_CLASS}`,
  {
    variants: {
      variant: {
        0: PROJECT_CARD_VARIANTS[0].surface,
        1: PROJECT_CARD_VARIANTS[1].surface,
        2: PROJECT_CARD_VARIANTS[2].surface,
        3: PROJECT_CARD_VARIANTS[3].surface,
      },
    },
    defaultVariants: { variant: 0 },
  },
)

/**
 * The card's own geometry and anatomy.
 *
 * The number is **derived**, never authored: `displayOrder * PROJECT_NUMBER_STRIDE + 1`, zero-padded,
 * matches `data.projectCards[].n` exactly. The title is not a heading and not a link (A9), and the
 * description falls back to nothing when it is `null` — never an invented string.
 */
export function ProjectCard({
  project,
  variant,
  openProjectLabel,
  imagePlaceholderLabel,
}: {
  project: SideProject
  variant: ProjectCardVariant
  openProjectLabel: string
  imagePlaceholderLabel: string
}) {
  const tokens = PROJECT_CARD_VARIANTS[variant]
  // Cards 02–04 rise over a previous card and take `--shadow-project-card` at `lg+`.
  const isRising = variant > 0
  const number = String(project.displayOrder * PROJECT_NUMBER_STRIDE + 1).padStart(
    PROJECT_NUMBER_PAD,
    '0',
  )

  return (
    <Card
      data-project-card={''}
      data-cursor="view"
      className={cn(
        cardVariants({ variant }),
        PROJECT_CARD_STICKY_CLASS,
        PROJECT_CARD_TOP_CLASS[variant],
        PROJECT_CARD_Z_CLASS[variant],
        isRising ? PROJECT_CARD_SHADOW_CLASS : undefined,
        PROJECT_CARD_RESET_CLASS,
      )}
    >
      <div className={cn('flex items-start gap-[var(--project-card-gap)]', tokens.body)}>
        <p className="text-eyebrow">{number}</p>
        <p className={cn('min-w-0 flex-1 text-card-title-lg', tokens.title)}>{project.name}</p>
        <CardArrow url={project.url} label={openProjectLabel} />
      </div>
      <div className={cn('flex flex-col gap-[var(--project-card-gap)] lg:flex-row', tokens.body)}>
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--pill-row-gap)]">
          {project.description === null ? null : (
            <p className="text-serif-lead">{project.description}</p>
          )}
          <div className="flex flex-wrap gap-[var(--pill-row-gap)]">
            {project.techStack.map((tech, index) => (
              <CardPill key={index} label={tech} />
            ))}
          </div>
        </div>
        <div className="lg:flex-[2]">
          <ProjectImageSlot
            imageUrl={project.imageUrl}
            tint={tokens.tint}
            placeholderLabel={imagePlaceholderLabel}
            alt={project.name}
          />
        </div>
      </div>
    </Card>
  )
}
