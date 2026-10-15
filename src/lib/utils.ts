import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const TYPE_ROLES = [
  'hero-display',
  'section-display-xxl',
  'section-display-xl',
  'section-display-lg',
  'section-display-md',
  'card-title-lg',
  'card-title-md',
  'email-link',
  'eyebrow',
  'serif-lead',
  'body',
  'body-compact',
  'mono-tiny',
] as const

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: [...TYPE_ROLES] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
