import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'

export const Logo = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    data-nav-item
    className={cn('text-2xl font-semibold text-primary italic lg:text-2xl xl:text-4xl', className)}
    {...props}
  >
    ms
  </span>
)
