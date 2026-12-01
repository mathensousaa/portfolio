import { cva } from 'class-variance-authority'

import { CardArrow } from '@/components/projects/card-arrow'
import { CardPill } from '@/components/projects/card-pill'
import { ProjectImageSlot } from '@/components/projects/project-image-slot'
import {
  PROJECT_CARD_BODY_CLASS,
  PROJECT_CARD_HEIGHT_CLASS,
  PROJECT_CARD_RESET_CLASS,
  PROJECT_CARD_SHADOW_CLASS,
  PROJECT_CARD_STICKY_CLASS,
  PROJECT_CARD_TAB_CLASS,
  PROJECT_CARD_TAB_LABEL_CLASS,
  PROJECT_CARD_TAB_PATH,
  PROJECT_CARD_TAB_SVG_CLASS,
  PROJECT_CARD_TAB_VIEWBOX,
  PROJECT_CARD_TITLE_CLASS,
  PROJECT_CARD_TOP_CLASS,
  PROJECT_CARD_VARIANTS,
  PROJECT_CARD_Z_CLASS,
  PROJECT_NUMBER_PAD,
  PROJECT_NUMBER_STRIDE,
} from '@/components/projects/projects-constants'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Locale } from '@/i18n/locales'
import type { SideProject } from '@/types/entities'

/**
 * One project card — a **folder**: a raised tab on its top edge carrying the card's number and name,
 * and a body under it at the card's own radius. A directive-free `cva` leaf (CONVENTIONS (a)).
 *
 * It carries no hooks, so it needs no `'use client'`: `project-stack.tsx` is the section's client
 * leaf, and the card renders identically on the server and in the browser.
 *
 * ── The three boxes, and why each class sits where it does ─────────────────────────────────────
 * The **root** is the sticky box: `position: sticky`, the variant's pinned `top`, the local z-index,
 * the rising cards' shadow, the reduced-motion reset and the 560px height. Nothing else is on it —
 * in particular no surface and no padding, because a shadow or a sticky box is the card's, while the
 * paint is the folder's two shapes.
 *
 * The **tab** is the raised shoulder: the variant's `tabFill` on the number, the name and the drawn
 * silhouette (one SVG profile filled with `currentColor`), at its own height and width, flush with
 * the card's left edge. The **body** is the shape under it: the variant's `surface`, the card's
 * four-corner radius, the card's horizontal padding, and the shipped description / pill / image row
 * untouched.
 *
 * ── What did not move ─────────────────────────────────────────────────────────────────────────
 * The tab lives **inside** the card's 560px box, so the desktop offsets (0 / 130 / 260 / 390), the
 * container's flow height, `--projects-stack-height` and the stack's one `ScrollTrigger` are all
 * byte-unchanged: the 130px band already holds a 60px tab plus 70px of body. The four mobile offsets
 * did move — one tab height apart — because below `lg` the shipped 10px steps would leave a 60px tab
 * 50px covered. The card stays **one link target**: the single `<CardArrow>` is the only focusable
 * node, and the tab adds none (`<div>` and `<p>` only).
 *
 * The arrow, the tech pill and the image slot are the plan's three leaves: the arrow's element type
 * is chosen by a servable `url`, the pill is a non-interactive `<span>`, and the image slot's tinted
 * placeholder is the shipped state.
 */

/** The closed 4-key card variant — the spec's `components.projectCard.variants` index. */
export type ProjectCardVariant = 0 | 1 | 2 | 3

/**
 * The body's fill — a closed `cva` variant set over the spec's four card variants, each resolving to
 * the `PROJECT_CARD_VARIANTS` semantic tokens. No hex and no oklch literal appears here
 * (CONVENTIONS (b)).
 *
 * The variant reaches the **body**, not the root: the body is the folder's painted shape, and the
 * tab paints the same colour through `tabFill` on a `currentColor` fill (the pair is asserted by
 * `phase-folder.ts`, `text-` mirror against `bg-`).
 */
const cardVariants = cva(PROJECT_CARD_BODY_CLASS, {
  variants: {
    variant: {
      0: PROJECT_CARD_VARIANTS[0].surface,
      1: PROJECT_CARD_VARIANTS[1].surface,
      2: PROJECT_CARD_VARIANTS[2].surface,
      3: PROJECT_CARD_VARIANTS[3].surface,
    },
  },
  defaultVariants: { variant: 0 },
})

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
  locale,
  openProjectLabel,
  imagePlaceholderLabel,
}: {
  project: SideProject
  variant: ProjectCardVariant
  locale: Locale
  openProjectLabel: string
  imagePlaceholderLabel: string
}) {
  const tokens = PROJECT_CARD_VARIANTS[variant]
  // The card renders the active locale's description, never a fallback to English: a missing PT-BR
  // string would be a content bug, and silently showing EN in the PT-BR page is exactly that bug.
  const description = project.description?.[locale] ?? null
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
        // The Card primitive's own paint is neutralised on the root — padding, gap, border,
        // surface and shadow all belong to the folder's two shapes, not to the sticky box. Without
        // this the primitive's `py-6 gap-6 border bg-card` would inset the tab by 24px and paint a
        // 1px frame around the whole folder.
        'relative flex flex-col gap-0 rounded-none border-0 bg-transparent p-0 shadow-none',
        PROJECT_CARD_HEIGHT_CLASS,
        PROJECT_CARD_STICKY_CLASS,
        PROJECT_CARD_TOP_CLASS[variant],
        PROJECT_CARD_Z_CLASS[variant],
        isRising ? PROJECT_CARD_SHADOW_CLASS : undefined,
        PROJECT_CARD_RESET_CLASS,
      )}
    >
      {/*
        The folder's shoulder: one raised tab, flush with the card's left edge, carrying this card's
        number and name. Its silhouette is a **drawn path** — straight left side, rounded top-left,
        flat top, a convex corner out of the top, then a straight diagonal chamfer that ends in a
        sharp point on the base line — filled with the tab's own `currentColor`. A box radius could
        not do this: it would fall into a vertical right edge. The SVG is decorative and out of the
        flex row, and the label stack sits above it. It is a plain `div` of `p`s and an `svg`: no
        heading, no control, no tab stop.
      */}
      <div data-project-tab={''} className={cn(PROJECT_CARD_TAB_CLASS, tokens.tabFill)}>
        <svg
          aria-hidden="true"
          viewBox={PROJECT_CARD_TAB_VIEWBOX}
          preserveAspectRatio="none"
          className={PROJECT_CARD_TAB_SVG_CLASS}
        >
          <path data-tab-silhouette={''} d={PROJECT_CARD_TAB_PATH} fill="currentColor" />
        </svg>
        <p className={cn(PROJECT_CARD_TAB_LABEL_CLASS, 'text-eyebrow', tokens.title)}>{number}</p>
        <p
          className={cn(
            PROJECT_CARD_TAB_LABEL_CLASS,
            'min-w-0 truncate',
            PROJECT_CARD_TITLE_CLASS,
            tokens.title,
          )}
        >
          {project.name}
        </p>
      </div>
      <div data-project-card-body={''} className={cardVariants({ variant })}>
        {/* The affordance keeps its shipped position — the folder's top-right — on the body's own
            surface, inside the band the next folder leaves uncovered. */}
        <div className="flex items-start justify-end">
          <CardArrow url={project.url} label={openProjectLabel} />
        </div>
        <div className={cn('flex flex-col gap-[var(--project-card-gap)] lg:flex-row', tokens.body)}>
          <div className="flex min-w-0 flex-1 flex-col gap-[var(--pill-row-gap)]">
            {description === null ? null : <p className="text-serif-lead">{description}</p>}
            <div className="flex flex-wrap gap-[var(--pill-row-gap)]">
              {project.techStack.map((tech, index) => (
                <CardPill key={index} label={tech} />
              ))}
            </div>
          </div>
          <div className="lg:w-[48%] lg:flex-none">
            <ProjectImageSlot
              imageUrl={project.imageUrl}
              tint={tokens.tint}
              placeholderLabel={imagePlaceholderLabel}
              alt={project.name}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}
