import { LOGO_SIZE_PX, LOGO_TRACKING, LOGO_WEIGHT } from '@/components/sections/header-constants'
import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'

/**
 * The `ms` logo — a project-local primitive, so it declares its own typography (conflict #1).
 *
 * No role provides the spec's 36px, and a role class may not be composed with a size, weight or
 * tracking utility. `logo.tsx` is classified "Project-local, not registry", so its three values live
 * as section-local constants and are written inline; it takes **no** `text-*` role class. The
 * `font-serif italic` pair is the one permitted composition, and it is neither a size, weight,
 * tracking nor leading utility.
 *
 * The two utilities are asserted by **co-presence**, never as an ordered literal:
 * `prettier-plugin-tailwindcss` sorts classes, so the shipped order is not the authored order.
 */

export const Logo = ({ className, style, ...props }: ComponentProps<'span'>) => (
  <span
    data-nav-item
    style={{
      ...style,
      fontSize: LOGO_SIZE_PX,
      fontWeight: LOGO_WEIGHT,
      letterSpacing: LOGO_TRACKING,
    }}
    className={cn('font-serif text-primary italic', className)}
    {...props}
  >
    ms
  </span>
)
