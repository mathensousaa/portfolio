import type { ReactNode } from 'react'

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
  { index: 1, id: 'hero', surface: 'dark', anchor: '#top' },
  { index: 2, id: 'sobre', surface: 'dark', anchor: '#sobre' },
  { index: 3, id: 'skills', surface: 'green', anchor: '#skills' },
  { index: 4, id: 'projetos', surface: 'dark', anchor: '#projetos' },
  { index: 5, id: 'experiencia', surface: 'cream', anchor: '#experiencia' },
  { index: 6, id: 'contato', surface: 'green', anchor: '#contato' },
  { index: 7, id: 'footer', surface: 'dark', anchor: undefined },
] as const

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

  return (
    <section
      id={shell.anchor?.slice(1)}
      data-bg={shell.surface}
      data-index={index}
      className={cn(
        'relative w-full',
        isFirst ? 'min-h-[max(var(--hero-min-height),100svh)]' : 'min-h-svh',
        !isFirst && 'mt-[var(--section-overlap)]',
        !isFirst && 'rounded-t-[var(--radius-section-top)]',
        SURFACES[shell.surface],
        className,
      )}
      style={{ zIndex: shell.index }}
    >
      {children}
    </section>
  )
}
