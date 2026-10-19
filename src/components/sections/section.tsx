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
const SHELLS = [
  { index: 1, id: 'hero', surface: 'dark', anchor: '#top', pad: 'hero' },
  { index: 2, id: 'sobre', surface: 'dark', anchor: '#sobre', pad: 'section' },
  { index: 3, id: 'skills', surface: 'green', anchor: '#skills', pad: 'skills' },
  { index: 4, id: 'projetos', surface: 'dark', anchor: '#projetos', pad: 'section' },
  { index: 5, id: 'experiencia', surface: 'cream', anchor: '#experiencia', pad: 'section' },
  { index: 6, id: 'contato', surface: 'green', anchor: '#contato', pad: 'section' },
  { index: 7, id: 'footer', surface: 'dark', anchor: undefined, pad: 'section' },
] as const

// D-15 layout rhythm - the shell primitive is the single consumer of the published
// rhythm tokens (UI-SPEC "layout rhythm" table). Values are spec literals; no
// interpolation into class names.
const PADDING = {
  hero: 'px-[var(--gutter-hero)] pt-[var(--pad-hero-top)] pb-[var(--pad-hero-bottom)]',
  skills: 'px-[var(--gutter)] pt-[var(--pad-skills-top)] pb-[var(--pad-skills-bottom)]',
  section: 'px-[var(--gutter)] pt-[var(--pad-section-top)] pb-[var(--pad-section-bottom)]',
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
        isFirst ? 'min-h-[max(var(--hero-min-height),100svh)]' : 'min-h-svh',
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
