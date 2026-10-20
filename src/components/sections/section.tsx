import type { ReactNode } from 'react'

import { ANCHOR_FOCUS_TABINDEX } from '@/components/sections/header-constants'
import { cn } from '@/lib/utils'

const SURFACES = {
  dark: 'bg-background text-foreground',
  green: 'bg-tertiary text-tertiary-foreground',
  cream: 'bg-primary text-primary-foreground',
} as const

// index 1..7 -> spec z-index and the background sequence dark,dark,green,dark,cream,green,dark.
// The surface name is a closed union mapped through SURFACES by a literal lookup - the
// attribute value is never interpolated into a class name.
//
// `minHeight` is the shell's vertical-extent control: `'viewport'` keeps the full-height shell
// (every section that owns a scroll choreography), while `'content'` lets a shell take its natural
// height. The footer is the one `'content'` shell - it is a short landmark row, not a screenful
// (post-milestone polish, defect 4), so it must not be forced to `min-h-svh` like the six above it.
const SHELLS = [
  { index: 1, id: 'hero', surface: 'dark', anchor: '#top', pad: 'hero', minHeight: 'viewport' },
  {
    index: 2,
    id: 'sobre',
    surface: 'dark',
    anchor: '#sobre',
    pad: 'section',
    minHeight: 'viewport',
  },
  {
    index: 3,
    id: 'skills',
    surface: 'green',
    anchor: '#skills',
    pad: 'skills',
    minHeight: 'runway',
  },
  {
    index: 4,
    id: 'projetos',
    surface: 'dark',
    anchor: '#projetos',
    pad: 'section',
    minHeight: 'viewport',
  },
  {
    index: 5,
    id: 'experiencia',
    surface: 'cream',
    anchor: '#experiencia',
    pad: 'section',
    minHeight: 'viewport',
  },
  {
    index: 6,
    id: 'contato',
    surface: 'green',
    anchor: '#contato',
    pad: 'contact',
    minHeight: 'content',
  },
  {
    index: 7,
    id: 'footer',
    surface: 'dark',
    anchor: undefined,
    pad: 'footer',
    minHeight: 'content',
  },
] as const

// D-15 layout rhythm - the shell primitive is the single consumer of the published
// rhythm tokens (UI-SPEC "layout rhythm" table). Values are spec literals; no
// interpolation into class names.
//
// The hero shell carries no vertical padding: the hero is exactly one viewport tall (its own
// `min-h-svh` plus the inner flex child that fills it), so any top/bottom pad would push the
// shell past `100svh` and add a second screenful before Sobre. The two former hero pads and the
// `--hero-min-height` floor had no other consumer and were removed from `globals.css`.
const PADDING = {
  hero: 'px-[var(--gutter-hero)]',
  skills: 'px-[var(--gutter)] pt-[var(--pad-skills-top)] pb-[var(--pad-skills-bottom)]',
  section: 'px-[var(--gutter)] pt-[var(--pad-section-top)] pb-[var(--pad-section-bottom)]',
  contact: 'px-[var(--gutter)] pt-[var(--pad-section-top)] pb-[var(--pad-contact-bottom)]',
  footer: 'px-[var(--gutter)] pt-[var(--pad-footer-top)] pb-[var(--pad-footer-bottom)]',
} as const

/**
 * The shells' vertical extent.
 *
 * `viewport` is the full-height shell every scroll choreography owns. `runway` is Skills, one
 * viewport plus `--skills-exit-runway`: the section's own handoff starts when its bottom reaches the
 * viewport bottom, so a shell exactly one viewport tall begins scaling, blurring and darkening the
 * instant it fills the screen — the owner read that as the section leaving before it had been read.
 * The extra height is scroll the section owns, and with `centered` the content sits in the middle of
 * it rather than leaving a bare band at the bottom. `content` lets a shell take its natural height.
 */
const MIN_HEIGHT = {
  viewport: 'min-h-svh',
  runway: 'min-h-[calc(100svh+var(--skills-exit-runway))]',
  content: '',
} as const

export function Section({
  index,
  className,
  children,
}: {
  index: 1 | 2 | 3 | 4 | 5 | 6 | 7
  className?: string
  children: ReactNode
}) {
  const shell = SHELLS[index - 1]
  const isFirst = index === 1

  // The hero is its own anchor focus target — `#top` is this shell's own id and shell 1 has no
  // `-heading` id — so the first shell carries D-11's `tabindex` itself. A `<section>` is not
  // focusable without it, and `HTMLElement.focus()` on a non-focusable element is a silent no-op, so
  // without this the `Home` item's focus move would never run (WR-02). The six other shells keep no
  // tabindex: each of the five headed ones focuses its existing `<h2 id="…-heading">` instead, and
  // the footer has no anchor at all.
  return (
    <section
      id={shell.anchor?.slice(1)}
      data-bg={shell.surface}
      data-index={index}
      tabIndex={isFirst ? ANCHOR_FOCUS_TABINDEX : undefined}
      className={cn(
        'relative w-full',
        isFirst && 'flex flex-col',
        MIN_HEIGHT[shell.minHeight],
        !isFirst && 'mt-[var(--section-overlap)]',
        !isFirst && 'rounded-t-[var(--radius-section-top)]',
        PADDING[shell.pad],
        SURFACES[shell.surface],
        className,
      )}
      style={{ zIndex: shell.index }}
    >
      {children}
    </section>
  )
}
